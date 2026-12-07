import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { syncCatalog } from "../scripts/catalog-data";
const db = new PrismaClient();
async function main() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") throw new Error("Demo seed dinonaktifkan. Gunakan hanya database lokal atau staging dan set ALLOW_DEMO_SEED=true.");
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;
  if (!adminPassword || adminPassword.length < 12 || !customerPassword || customerPassword.length < 12) throw new Error("Set SEED_ADMIN_PASSWORD and SEED_CUSTOMER_PASSWORD (12+ characters) before seeding.");
  const admin = await db.user.upsert({ where: { email: process.env.SEED_ADMIN_EMAIL || "admin@arsanala.local" }, create: { name: "Admin Arsanala", email: process.env.SEED_ADMIN_EMAIL || "admin@arsanala.local", password: await hash(adminPassword, 12), role: "ADMIN", profile: { create: {} } }, update: {} });
  const customer = await db.user.upsert({ where: { email: process.env.SEED_CUSTOMER_EMAIL || "customer@arsanala.local" }, create: { name: "Pelanggan Demo", email: process.env.SEED_CUSTOMER_EMAIL || "customer@arsanala.local", password: await hash(customerPassword, 12), profile: { create: {} } }, update: {} });
  await syncCatalog(db);
  for (const name of ["Dekorasi", "Catering", "Fotografi", "Videografi", "Makeup Artist", "Entertainment", "Venue"]) await db.vendorCategory.upsert({ where: { name }, update: {}, create: { name } });
  await db.appSetting.upsert({ where: { id: "business" }, update: {}, create: { id: "business" } });
  if (!(await db.weddingEvent.count({ where: { userId: customer.id } }))) {
    const date = new Date(); date.setDate(date.getDate() + 120);
    const pkg = await db.package.findUniqueOrThrow({ where: { name: "Paket Queen" } });
    await db.$transaction(async tx => {
      const event = await tx.weddingEvent.create({ data: { userId: customer.id, coupleName: "Pasangan Demo", date, location: "Venue demo — belum ditentukan", guests: 500, concept: "Modern", notes: "Data demo untuk pengujian, bukan pemesanan pelanggan nyata.", budget: { create: { total: 100000000, items: { create: [{ category: "Dekorasi", estimated: 25000000 }, { category: "Catering", estimated: 30000000 }, { category: "Dokumentasi", estimated: 10000000 }, { category: "Makeup", estimated: 8000000 }, { category: "Venue", estimated: 20000000 }, { category: "Entertainment", estimated: 7000000 }] } } }, tasks: { create: ["Menentukan tanggal pernikahan", "Menentukan venue", "Memilih dekorasi", "Memilih catering", "Memesan dokumentasi", "Menentukan makeup artist", "Menyusun daftar tamu", "Finalisasi acara"].map((title, i) => ({ title, status: i === 0 ? "DONE" : "TODO", deadline: new Date(date.getTime() - (60 - i * 7) * 86400000) })) }, timelines: { create: [{ title: "Technical meeting", date: new Date(date.getTime() - 7 * 86400000), description: "Koordinasi akhir seluruh vendor" }, { title: "Hari Pernikahan", date, description: "Jadwal akan difinalisasi bersama tim" }] } } });
      await tx.booking.create({ data: { code: "ARS-DEMO-001", userId: customer.id, packageId: pkg.id, eventId: event.id, total: pkg.price, deposit: 750000, status: "CONFIRMED", items: { create: { name: pkg.name, price: pkg.price } } } });
      await tx.notification.create({ data: { userId: customer.id, title: "Selamat datang di akun demo", message: "Data planner ini disediakan untuk pengujian. Belum ada transaksi pembayaran." } });
      await tx.activityLog.create({ data: { userId: admin.id, action: "Menyiapkan data demo", entity: "Seed", entityId: event.id } });
    });
  }
  console.log("Seed complete: catalog, admin, demo customer, one demo booking. No payment transactions were created.");
}
main().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => db.$disconnect());
