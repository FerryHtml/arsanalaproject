"use client";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Notification } from "@/lib/types";
import { api } from "@/lib/client-api";
import { dateLabel } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/shared";
export function Notifications({ items }: { items: Notification[] }) { const router = useRouter(); return <><div className="dashboard-heading"><div><h2>Notifikasi</h2><p>Kabar terbaru untuk perjalanan pernikahan Anda.</p></div></div>{items.length ? items.map(n => <article key={n.id} className={`notification-card ${!n.read ? "unread" : ""}`}><Bell size={20} /><div><h3>{n.title}</h3><p>{n.message}</p><small>{dateLabel(n.createdAt)}</small></div>{!n.read && <Button variant="ghost" size="sm" onClick={async () => { try { await api(`/api/data/notifications?id=${n.id}`, "PATCH", {}); router.refresh(); } catch (e) { toast.error((e as Error).message); } }}>Tandai Dibaca</Button>}</article>) : <Empty title="Semua tenang di sini" text="Notifikasi booking dan pembayaran akan muncul di sini." />}</>; }
