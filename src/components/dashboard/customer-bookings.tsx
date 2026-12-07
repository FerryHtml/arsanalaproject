"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Booking } from "@/lib/types";
import { dateLabel, money } from "@/lib/utils";
import { api } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Badge, Empty } from "@/components/ui/shared";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BookingDetail } from "./booking-detail";
export function CustomerBookings({ bookings }: { bookings: Booking[] }) {
  const router = useRouter(); const [detail, setDetail] = useState<Booking | null>(null); const [cancel, setCancel] = useState<Booking | null>(null); const [busy, setBusy] = useState(false);
  return <><div className="dashboard-heading"><div><h2>Pemesanan Saya</h2><p>Semua rancangan dan status booking pernikahan Anda.</p></div><Button asChild><Link href="/dashboard/wedding-planner">Buat Booking</Link></Button></div>{bookings.length ? <div className="booking-cards">{bookings.map(b => <article className="panel booking-card" key={b.id}><div className="panel-header"><div><h2>{b.event.coupleName}</h2><p style={{ fontSize: 10, marginTop: 4 }}>{b.code}</p></div><Badge status={b.status} /></div><div className="booking-details">{[["Paket", b.package.name], ["Tanggal", dateLabel(b.event.date)], ["Lokasi", b.event.location], ["Konsep", b.event.concept], ["Total layanan", money(b.total)]].map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div><div className="booking-card-footer"><p>Dibuat {dateLabel(b.createdAt)}</p><div className="row-actions"><Button variant="outline" onClick={() => setDetail(b)}>Detail</Button>{b.status === "PENDING" && <Button variant="ghost" onClick={() => setCancel(b)}>Batalkan</Button>}{["CONFIRMED", "IN_PROGRESS"].includes(b.status) && <Button asChild><Link href="/dashboard/payments">Pembayaran</Link></Button>}</div></div></article>)}</div> : <Empty title="Belum ada booking" text="Mulai dengan memilih paket dan membuat rancangan pernikahan Anda." action={<Button asChild><Link href="/dashboard/wedding-planner">Mulai Merencanakan</Link></Button>} />}<BookingDetail booking={detail} open={Boolean(detail)} onOpenChange={v => { if (!v) setDetail(null); }} /><Dialog open={Boolean(cancel)} onOpenChange={v => { if (!v) setCancel(null); }}><DialogContent><DialogTitle>Batalkan permintaan booking?</DialogTitle><DialogDescription className="dialog-description">{cancel?.code} akan dibatalkan. Anda dapat membuat rancangan baru kapan saja.</DialogDescription><div className="form-actions"><Button variant="ghost" onClick={() => setCancel(null)}>Kembali</Button><Button variant="destructive" disabled={busy} onClick={async () => { setBusy(true); try { await api(`/api/data/bookings?id=${cancel?.id}`, "PATCH", { status: "CANCELLED" }); toast.success("Booking dibatalkan."); setCancel(null); router.refresh(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); } }}>Batalkan Booking</Button></div></DialogContent></Dialog></>;
}
