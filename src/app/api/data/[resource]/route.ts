import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { apiError, checkOrigin, HttpError, requireUser, throttle } from "@/lib/security";
import { bookingSchema, schemas, positiveAmount, text, longText, dateInput } from "@/lib/validation";
import { defaultTasks } from "@/lib/utils";
import { dashboardData, resourceData } from "@/lib/queries";
import { revalidatePublicResource } from "@/lib/public-cache";
type Context = { params: Promise<{ resource: string }> };
const adminOnly = new Set(["customers", "settings", "reports"]);
const getId = (req: Request) => z.string().min(1).parse(new URL(req.url).searchParams.get("id"));
async function lockAndCheckDate(tx: Prisma.TransactionClient, date: string, excludeEventId?: string) {
  // Serialize all booking and rescheduling attempts for the same calendar day.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${date}))::text`;
  const start = new Date(`${date}T00:00:00.000Z`);
  const end = new Date(start.getTime() + 86400000);
  const existing = await tx.weddingEvent.findFirst({ where: { id: excludeEventId ? { not: excludeEventId } : undefined, date: { gte: start, lt: end }, booking: { is: { deletedAt: null, status: { not: "CANCELLED" } } } }, select: { id: true } });
  if (existing) throw new HttpError(409, "Tanggal ini sudah dipesan. Silakan pilih tanggal lain.");
}
async function ownEvent(id: string, userId: string, admin: boolean) {
  const event = await db.weddingEvent.findFirst({ where: { id, ...(admin ? {} : { userId }) } });
  if (!event) throw new HttpError(404, "Acara tidak ditemukan.");
  return event;
}
async function ownBooking(id: string, userId: string, admin: boolean) {
  const booking = await db.booking.findFirst({ where: { id, deletedAt: null, ...(admin ? {} : { userId }) } });
  if (!booking) throw new HttpError(404, "Booking tidak ditemukan.");
  return booking;
}
export async function GET(req: Request, ctx: Context) {
  try {
    const { resource } = await ctx.params;
    const user = await requireUser(adminOnly.has(resource));
    const admin = user.role === "ADMIN";
    if (resource === "booked-dates") {
      const events = await db.weddingEvent.findMany({ where: { booking: { is: { deletedAt: null, status: { not: "CANCELLED" } } } }, select: { date: true } });
      return NextResponse.json([...new Set(events.map(event => event.date.toISOString().slice(0, 10)))]);
    }
    if (resource === "dashboard") return NextResponse.json(await dashboardData(user.id, admin));
    if (resource === "options") return NextResponse.json({
      packages: await db.package.findMany({ where: { active: true, deletedAt: null }, include: { features: true }, orderBy: { price: "asc" } }),
      vendors: await db.vendor.findMany({ where: { available: true, deletedAt: null }, include: { category: true } }),
      categories: await db.vendorCategory.findMany(),
      events: await db.weddingEvent.findMany({ where: admin ? {} : { userId: user.id }, select: { id: true, coupleName: true } }),
      settings: await db.appSetting.findUnique({ where: { id: "business" } })
    });
    if (resource === "reports") {
      const params = new URL(req.url).searchParams;
      const from = params.get("from"), to = params.get("to");
      const createdAt: Prisma.DateTimeFilter = {};
      if (from) createdAt.gte = new Date(dateInput.parse(from));
      if (to) createdAt.lt = new Date(new Date(dateInput.parse(to)).getTime() + 86400000);
      const bookings = await db.booking.findMany({ where: { createdAt }, include: { package: true, event: true, payments: true, user: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 10000 });
      return NextResponse.json(bookings);
    }
    const page = Math.min(10000, Math.max(1, Number(new URL(req.url).searchParams.get("page")) || 1));
    const result = await resourceData(resource, user.id, admin, Math.floor(page));
    if (result === null) throw new HttpError(404, "Data tidak ditemukan.");
    return NextResponse.json(result);
  } catch (e) { return apiError(e); }
}
export async function POST(req: Request, ctx: Context) {
  try {
    checkOrigin(req);
    const { resource } = await ctx.params;
    const user = await requireUser();
    const admin = user.role === "ADMIN";
    const body = await req.json();
    await throttle(`write:${user.id}`, 150, 15);
    let result: unknown;
    if (resource === "consultation-messages") {
      const data = z.object({ consultationId: text, content: z.string().trim().min(1).max(5000) }).parse(body);
      result = await db.$transaction(async tx => {
        const consultation = await tx.consultation.findFirst({ where: { id: data.consultationId, ...(admin ? {} : { userId: user.id }) } });
        if (!consultation) throw new HttpError(404, "Konsultasi tidak ditemukan.");
        if (consultation.status === "CLOSED") throw new HttpError(400, "Konsultasi sudah ditutup.");
        const message = await tx.consultationMessage.create({ data: { consultationId: consultation.id, senderRole: admin ? "ADMIN" : "CUSTOMER", content: data.content } });
        await tx.consultation.update({ where: { id: consultation.id }, data: { status: admin ? "REPLIED" : "OPEN" } });
        if (admin) await tx.notification.create({ data: { userId: consultation.userId, title: "Balasan konsultasi", message: `Tim Arsanala membalas konsultasi: ${consultation.subject}` } });
        return message;
      });
    } else if (resource === "bookings") {
      const data = bookingSchema.parse(body);
      result = await db.$transaction(async tx => {
        await lockAndCheckDate(tx, data.date);
        const pkg = await tx.package.findFirst({ where: { id: data.packageId, active: true, deletedAt: null } });
        if (!pkg) throw new HttpError(400, "Paket sudah tidak tersedia.");
        const vendorIds = [...new Set(data.vendorIds)];
        const vendors = await tx.vendor.findMany({ where: { id: { in: vendorIds }, available: true, deletedAt: null } });
        if (vendors.length !== vendorIds.length) throw new HttpError(400, "Salah satu vendor tidak tersedia.");
        const total = Number(pkg.price) + vendors.reduce((sum, v) => sum + Number(v.price), 0);
        const event = await tx.weddingEvent.create({ data: { userId: user.id, coupleName: data.coupleName, date: new Date(data.date), location: data.location, guests: 0, concept: data.concept, eventType: data.eventType, notes: data.notes, budget: { create: { total: data.budget, items: { create: data.expenses.map(i => ({ category: i.category, estimated: i.estimated })) } } }, tasks: { create: defaultTasks.map((title, i) => ({ title, deadline: new Date(Math.max(Date.now(), new Date(data.date).getTime() - (60 - i * 7) * 86400000)) })) }, timelines: { create: { title: "Hari Pernikahan", date: new Date(data.date), description: data.location } } } });
        const booking = await tx.booking.create({ data: { code: `ARS-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`, userId: user.id, eventId: event.id, packageId: pkg.id, total, deposit: Math.ceil(total * 0.3), items: { create: [{ name: pkg.name, price: pkg.price }, ...vendors.map(v => ({ vendorId: v.id, name: v.name, price: v.price }))] } } });
        await tx.notification.create({ data: { userId: user.id, title: "Booking berhasil dikirim", message: `${booking.code} menunggu konfirmasi admin.` } });
        await tx.activityLog.create({ data: { userId: user.id, action: "Membuat booking", entity: "Booking", entityId: booking.id } });
        return booking;
      });
    } else if (resource === "payments") {
      const data = z.object({ bookingId: text, amount: positiveAmount, proof: text }).parse(body);
      result = await db.$transaction(async tx => {
        const booking = await tx.booking.findFirst({ where: { id: data.bookingId, userId: user.id, deletedAt: null }, include: { payments: true } });
        if (!booking) throw new HttpError(404, "Booking tidak ditemukan.");
        if (!["CONFIRMED", "IN_PROGRESS"].includes(booking.status)) throw new HttpError(400, "Pembayaran tersedia setelah booking dikonfirmasi admin.");
        const uploadId = /^\/api\/uploads\/([a-z0-9]+)$/.exec(data.proof)?.[1];
        const upload = uploadId ? await tx.upload.findFirst({ where: { id: uploadId, userId: user.id, purpose: "proof" } }) : null;
        if (!upload) throw new HttpError(400, "Unggah bukti pembayaran yang valid.");
        if (await tx.payment.findFirst({ where: { proof: data.proof } })) throw new HttpError(400, "Bukti pembayaran sudah digunakan.");
        const allocated = booking.payments.filter(p => p.status !== "REJECTED").reduce((s, p) => s + Number(p.amount), 0);
        if (allocated + data.amount > Number(booking.total)) throw new HttpError(400, "Nominal melebihi sisa tagihan, termasuk pembayaran yang sedang diverifikasi.");
        const payment = await tx.payment.create({ data });
        await tx.activityLog.create({ data: { userId: user.id, action: "Mengirim bukti pembayaran", entity: "Payment", entityId: payment.id } });
        return payment;
      }, { isolationLevel: "Serializable" });
    } else if (resource === "consultations") {
      result = await db.consultation.create({ data: { ...schemas.consultations.parse(body), userId: user.id } });
    } else if (resource === "budgetItems") {
      const data = schemas.budgetItems.parse(body);
      const budget = await db.budget.findFirst({ where: { id: data.budgetId, ...(admin ? {} : { event: { userId: user.id } }) } });
      if (!budget) throw new HttpError(404, "Anggaran tidak ditemukan.");
      result = await db.budgetItem.create({ data });
    } else if (resource === "testimonials") {
      const data = z.object({ message: longText.min(10), rating: z.coerce.number().int().min(1).max(5) }).parse(body);
      const completed = await db.booking.count({ where: { userId: user.id, status: "COMPLETED", deletedAt: null } });
      if (!completed) throw new HttpError(400, "Ulasan tersedia setelah acara selesai.");
      result = await db.testimonial.create({ data: { ...data, userId: user.id } });
    } else {
      if (!admin) throw new HttpError(403, "Akses admin diperlukan.");
      if (resource === "vendor-categories") {
        const { name } = z.object({ name: text }).parse(body);
        result = await db.vendorCategory.upsert({ where: { name }, create: { name }, update: {} });
      } else if (resource === "packages") {
        const { features, ...data } = schemas.packages.parse(body);
        result = await db.package.create({ data: { ...data, guests: 0, features: { create: [...new Set(features)].map(name => ({ name })) } } });
      } else if (resource === "vendors") result = await db.vendor.create({ data: schemas.vendors.parse(body) });
      else if (resource === "tasks") { const data = schemas.tasks.parse(body); await ownEvent(data.eventId, user.id, admin); result = await db.weddingTask.create({ data: { ...data, deadline: data.deadline ? new Date(data.deadline) : null } }); }
      else if (resource === "timelines") { const data = schemas.timelines.parse(body); await ownEvent(data.eventId, user.id, admin); result = await db.timeline.create({ data: { ...data, date: new Date(data.date) } }); }
      else if (resource === "portfolio") result = await db.portfolio.create({ data: schemas.portfolio.parse(body) });
      else throw new HttpError(400, "Operasi tidak tersedia.");
    }
    revalidatePublicResource(resource);
    return NextResponse.json(result, { status: 201 });
  } catch (e) { return apiError(e); }
}
export async function PATCH(req: Request, ctx: Context) {
  try {
    checkOrigin(req);
    const { resource } = await ctx.params;
    const user = await requireUser();
    const admin = user.role === "ADMIN";
    const body = await req.json();
    const id = resource === "profile" || resource === "settings" ? "" : getId(req);
    let result: unknown;
    if (resource === "profile") {
      const { phone, address, name } = schemas.profile.parse(body);
      result = await db.user.update({ where: { id: user.id }, data: { name, profile: { upsert: { create: { phone, address }, update: { phone, address } } } }, select: { name: true } });
    } else if (resource === "tasks") {
      const task = await db.weddingTask.findFirst({ where: { id, ...(admin ? {} : { event: { userId: user.id } }) } });
      if (!task) throw new HttpError(404, "Tugas tidak ditemukan.");
      const data = admin ? schemas.tasks.partial().parse(body) : z.object({ status: z.enum(["TODO", "IN_PROGRESS", "DONE"]) }).parse(body);
      result = await db.weddingTask.update({ where: { id }, data: { ...data, ...("deadline" in data ? { deadline: data.deadline ? new Date(data.deadline) : null } : {}) } });
    } else if (resource === "budget") {
      const budget = await db.budget.findFirst({ where: { id, ...(admin ? {} : { event: { userId: user.id } }) } });
      if (!budget) throw new HttpError(404, "Anggaran tidak ditemukan.");
      result = await db.budget.update({ where: { id }, data: z.object({ total: positiveAmount }).parse(body) });
    } else if (resource === "budgetItems") {
      const item = await db.budgetItem.findFirst({ where: { id, ...(admin ? {} : { budget: { event: { userId: user.id } } }) } });
      if (!item) throw new HttpError(404, "Pengeluaran tidak ditemukan.");
      const data = schemas.budgetItems.omit({ budgetId: true }).parse(body);
      result = await db.budgetItem.update({ where: { id }, data });
    } else if (resource === "notifications") {
      const notification = await db.notification.findFirst({ where: { id, userId: user.id } });
      if (!notification) throw new HttpError(404, "Notifikasi tidak ditemukan.");
      result = await db.notification.update({ where: { id }, data: { read: true } });
    } else if (resource === "bookings" && !admin) {
      const booking = await ownBooking(id, user.id, false);
      if (body.status !== "CANCELLED" || booking.status !== "PENDING") throw new HttpError(400, "Hanya permintaan yang belum dikonfirmasi dapat dibatalkan.");
      result = await db.booking.update({ where: { id, status: "PENDING" }, data: { status: "CANCELLED" } });
    } else {
      if (!admin) throw new HttpError(403, "Akses admin diperlukan.");
      if (resource === "bookings") {
        const data = z.object({ status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]) }).parse(body);
        result = await db.$transaction(async tx => {
          const booking = await tx.booking.findUnique({ where: { id, deletedAt: null }, include: { payments: true } });
          if (!booking) throw new HttpError(404, "Booking tidak ditemukan.");
          const transitions: Record<string, string[]> = { PENDING: ["CONFIRMED", "CANCELLED"], CONFIRMED: ["IN_PROGRESS", "CANCELLED"], IN_PROGRESS: ["COMPLETED", "CANCELLED"], COMPLETED: [], CANCELLED: [] };
          if (!transitions[booking.status].includes(data.status)) throw new HttpError(400, "Perubahan status tidak valid.");
          if (data.status === "COMPLETED" && booking.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0) < Number(booking.total)) throw new HttpError(400, "Selesaikan verifikasi pelunasan terlebih dahulu.");
          const updated = await tx.booking.update({ where: { id }, data });
          await tx.notification.create({ data: { userId: booking.userId, title: "Status booking diperbarui", message: `${booking.code}: ${data.status}` } });
          await tx.activityLog.create({ data: { userId: user.id, action: `Status booking: ${data.status}`, entity: "Booking", entityId: id } });
          return updated;
        }, { isolationLevel: "Serializable" });
      } else if (resource === "payments") {
        const data = z.object({ status: z.enum(["VERIFIED", "REJECTED"]), note: longText.default("") }).parse(body);
        result = await db.$transaction(async tx => {
          const payment = await tx.payment.findUnique({ where: { id }, include: { booking: { include: { payments: true } } } });
          if (!payment || payment.status !== "PENDING") throw new HttpError(400, "Pembayaran sudah diproses atau tidak ditemukan.");
          if (data.status === "VERIFIED" && payment.booking.status === "CANCELLED") throw new HttpError(400, "Booking telah dibatalkan.");
          const paid = payment.booking.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0);
          if (data.status === "VERIFIED" && paid + Number(payment.amount) > Number(payment.booking.total)) throw new HttpError(400, "Pembayaran melebihi tagihan.");
          const updated = await tx.payment.update({ where: { id }, data: { ...data, verifiedAt: data.status === "VERIFIED" ? new Date() : null } });
          await tx.notification.create({ data: { userId: payment.booking.userId, title: "Hasil verifikasi pembayaran", message: `${payment.booking.code}: ${data.status}. ${data.note}` } });
          await tx.activityLog.create({ data: { userId: user.id, action: `Pembayaran ${data.status}`, entity: "Payment", entityId: id } });
          return updated;
        }, { isolationLevel: "Serializable" });
      } else if (resource === "packages") {
        const { features, ...data } = schemas.packages.parse(body);
        result = await db.package.update({ where: { id, deletedAt: null }, data: { ...data, features: { deleteMany: {}, create: [...new Set(features)].map(name => ({ name })) } } });
      } else if (resource === "vendors") result = await db.vendor.update({ where: { id, deletedAt: null }, data: schemas.vendors.parse(body) });
      else if (resource === "events") {
        const data = schemas.events.parse(body);
        const date = new Date(data.date).toISOString().slice(0, 10);
        result = await db.$transaction(async tx => {
          const event = await tx.weddingEvent.findUnique({ where: { id }, include: { booking: true } });
          if (!event) throw new HttpError(404, "Acara tidak ditemukan.");
          if (event.booking && !event.booking.deletedAt && event.booking.status !== "CANCELLED") await lockAndCheckDate(tx, date, id);
          return tx.weddingEvent.update({ where: { id }, data: { ...data, date: new Date(date) } });
        });
      }
      else if (resource === "timelines") { const data = schemas.timelines.parse(body); result = await db.timeline.update({ where: { id }, data: { ...data, date: new Date(data.date) } }); }
      else if (resource === "consultations") { const data = z.object({ reply: longText, status: z.enum(["OPEN", "REPLIED", "CLOSED"]), scheduledAt: dateInput.nullable().optional() }).parse(body); result = await db.consultation.update({ where: { id }, data: { ...data, scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null } }); }
      else if (resource === "portfolio") result = await db.portfolio.update({ where: { id }, data: schemas.portfolio.parse(body) });
      else if (resource === "testimonials") result = await db.testimonial.update({ where: { id }, data: z.object({ published: z.boolean() }).parse(body) });
      else if (resource === "customers") {
        const data = schemas.profile.extend({ email: z.email().transform(s => s.toLowerCase()) }).parse(body);
        result = await db.user.update({ where: { id, role: "CUSTOMER", deletedAt: null }, data: { name: data.name, email: data.email, profile: { upsert: { create: { phone: data.phone, address: data.address }, update: { phone: data.phone, address: data.address } } } }, select: { id: true } });
      } else if (resource === "settings") { const data = schemas.settings.parse(body); result = await db.appSetting.upsert({ where: { id: "business" }, create: { id: "business", ...data }, update: data }); }
      else throw new HttpError(400, "Operasi tidak tersedia.");
    }
    revalidatePublicResource(resource);
    return NextResponse.json(result);
  } catch (e) { return apiError(e); }
}
export async function DELETE(req: Request, ctx: Context) {
  try {
    checkOrigin(req);
    const { resource } = await ctx.params;
    const user = await requireUser();
    const id = getId(req);
    if (resource === "budgetItems") {
      const item = await db.budgetItem.findFirst({ where: { id, ...(user.role === "ADMIN" ? {} : { budget: { event: { userId: user.id } } }) } });
      if (!item) throw new HttpError(404, "Pengeluaran tidak ditemukan.");
      await db.budgetItem.delete({ where: { id } });
    } else {
      if (user.role !== "ADMIN") throw new HttpError(403, "Akses admin diperlukan.");
      if (resource === "packages") await db.package.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
      else if (resource === "vendors") await db.vendor.update({ where: { id }, data: { deletedAt: new Date(), available: false } });
      else if (resource === "customers") await db.user.update({ where: { id, role: "CUSTOMER" }, data: { deletedAt: new Date(), sessionVersion: { increment: 1 } } });
      else if (resource === "bookings") { const booking = await ownBooking(id, user.id, true); if (!["CANCELLED", "COMPLETED"].includes(booking.status)) throw new HttpError(400, "Arsipkan hanya booking selesai atau dibatalkan."); await db.booking.update({ where: { id }, data: { deletedAt: new Date() } }); }
      else if (resource === "tasks") await db.weddingTask.delete({ where: { id } });
      else if (resource === "timelines") await db.timeline.delete({ where: { id } });
      else if (resource === "portfolio") await db.portfolio.delete({ where: { id } });
      else if (resource === "testimonials") await db.testimonial.delete({ where: { id } });
      else throw new HttpError(400, "Data ini tidak dapat dihapus.");
    }
    revalidatePublicResource(resource);
    return NextResponse.json({ message: "Data berhasil dihapus." });
  } catch (e) { return apiError(e); }
}
