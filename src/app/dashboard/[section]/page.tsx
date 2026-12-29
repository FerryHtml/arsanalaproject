import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { jsonSafe, resourceData } from "@/lib/queries";
import { Booking, Budget, Consultation, Notification, Options, Settings } from "@/lib/types";
import { dateLabel } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/shared";
import { Planner } from "@/components/dashboard/planner";
import { CustomerBookings } from "@/components/dashboard/customer-bookings";
import { BudgetPlanner } from "@/components/dashboard/budget";
import { Payments } from "@/components/dashboard/payments";
import { Consultations } from "@/components/dashboard/consultation";
import { ProfileForm } from "@/components/dashboard/settings-form";
import { Notifications } from "@/components/dashboard/notifications";
import { ChecklistRows } from "@/components/dashboard/tasks";
import { ReviewForm } from "@/components/dashboard/review";
export default async function CustomerSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params; const session = await getSession(); if (!session?.user) redirect("/login"); const userId = session.user.id;
  if (section === "wedding-planner") { const [packages, vendors, settings] = await Promise.all([db.package.findMany({ where: { active: true, deletedAt: null }, include: { features: true }, orderBy: { price: "asc" } }), db.vendor.findMany({ where: { available: true, deletedAt: null }, include: { category: true } }), db.appSetting.findUnique({ where: { id: "business" } })]); return <Suspense><Planner options={jsonSafe({ packages, vendors, settings, categories: [], events: [] }) as unknown as Options} /></Suspense>; }
  if (section === "bookings") return <CustomerBookings bookings={jsonSafe(await resourceData("bookings", userId, false)) as unknown as Booking[]} />;
  if (section === "budget") return <BudgetPlanner budgets={jsonSafe(await resourceData("budget", userId, false)) as unknown as Budget[]} />;
  if (section === "payments") { const [bookings, settings] = await Promise.all([resourceData("bookings", userId, false), db.appSetting.findUnique({ where: { id: "business" } })]); return <Payments bookings={jsonSafe(bookings) as unknown as Booking[]} settings={jsonSafe(settings) as Settings | null} />; }
  if (section === "consultation") { const [items, settings] = await Promise.all([resourceData("consultations", userId, false), db.appSetting.findUnique({ where: { id: "business" } })]); return <Consultations items={jsonSafe(items) as unknown as Consultation[]} whatsapp={settings?.whatsapp || ""} />; }
  if (section === "notifications") return <Notifications items={jsonSafe(await resourceData("notifications", userId, false)) as unknown as Notification[]} />;
  if (section === "profile") { const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true, email: true, profile: true } }); return <ProfileForm initial={user} />; }
  if (section === "review") {
    const [completed, reviews] = await Promise.all([
      db.booking.count({ where: { userId, deletedAt: null, status: "COMPLETED" } }),
      db.testimonial.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { id: true, rating: true, message: true, published: true, createdAt: true } }),
    ]);
    return <>
      {completed > 0 ? <ReviewForm /> : <Empty title="Ulasan tersedia setelah acara selesai" text="Anda bisa berbagi pengalaman setelah tim menandai pesanan selesai."
        action={<Button asChild><Link href="/dashboard/bookings">Lihat pemesanan</Link></Button>} />}
      {reviews.length > 0 && <section className="panel mt-5"><div className="panel-header"><h2>Riwayat ulasan saya</h2></div>
        {reviews.map(review => <article key={review.id} className="event-row"><div className="event-info">
          <h3>{review.rating} dari 5 bintang</h3><p>{dateLabel(review.createdAt)} · {review.published ? "Dipublikasikan" : "Belum dipublikasikan"}</p>
          <p className="detail-notes">{review.message}</p>
        </div></article>)}
      </section>}
    </>;
  }
  if (section === "checklist" || section === "timeline") {
    const events = await db.weddingEvent.findMany({ where: { userId, booking: { deletedAt: null, status: { not: "CANCELLED" } } }, include: { tasks: { orderBy: { createdAt: "asc" } }, timelines: { orderBy: { date: "asc" } } }, orderBy: { date: "asc" } });
    return <><div className="dashboard-heading"><div><h2>{section === "checklist" ? "Wedding Checklist" : "Wedding Timeline"}</h2><p>{section === "checklist" ? "Langkah demi langkah, siapkan hari paling istimewa." : "Jadwal persiapan dan rangkaian acara pernikahan Anda."}</p></div></div>{events.length ? events.map(event => { const progress = event.tasks.length ? Math.round(event.tasks.filter(t => t.status === "DONE").length / event.tasks.length * 100) : 0; return <section className="panel mb-5" key={event.id}><div className="panel-header"><h2>{event.coupleName}</h2><span style={{ fontSize: 11, color: "var(--green)" }}>{dateLabel(event.date)}</span></div>{section === "checklist" ? <><div className="progress-label"><span>Progress persiapan</span><strong>{progress}%</strong></div><div className="progress-bar mb-5"><span style={{ width: `${progress}%` }} /></div><ChecklistRows tasks={jsonSafe(event.tasks) as unknown as import("@/lib/types").Task[]} /></> : event.timelines.length === 0 ? <Empty title="Tim sedang menyusun jadwal acara ini" /> : event.timelines.map(t => <div className="timeline-item" key={t.id}><small>{dateLabel(t.date)} · {new Date(t.date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB</small><h3>{t.title}</h3><p>{t.description}</p></div>)}</section>; }) : <Empty title="Perjalanan Anda menunggu" text="Buat rancangan pernikahan untuk menampilkan checklist dan timeline." action={<Button asChild><Link href="/dashboard/wedding-planner">Mulai Merencanakan</Link></Button>} />}</>;
  }
  notFound();
}
