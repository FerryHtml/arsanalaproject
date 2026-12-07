"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LayoutDashboard, CalendarDays, UsersRound, Layers, UserRound, WalletCards, ChartNoAxesCombined, Settings, LogOut, House, ClipboardCheck, Handshake, MessageCircle, Bell, Menu, X, Heart, BookHeart, Images, Star } from "lucide-react";
import { Logo } from "@/components/ui/shared";
const adminLinks = [["Dashboard", "", LayoutDashboard], ["Pesanan", "/bookings", BookHeart], ["Pelanggan", "/customers", UsersRound], ["Paket & Layanan", "/packages", Layers], ["Vendor", "/vendors", Handshake], ["Jadwal Acara", "/events", CalendarDays], ["Pembayaran", "/payments", WalletCards], ["Tugas Persiapan", "/tasks", ClipboardCheck], ["Konsultasi", "/consultations", MessageCircle], ["Laporan", "/reports", ChartNoAxesCombined], ["Portofolio", "/portfolio", Images], ["Testimoni", "/testimonials", Star], ["Pengaturan", "/settings", Settings]] as const;
const customerLinks = [["Dashboard", "", LayoutDashboard], ["Wedding Planner", "/wedding-planner", Heart], ["Anggaran", "/budget", WalletCards], ["Checklist", "/checklist", ClipboardCheck], ["Timeline", "/timeline", CalendarDays], ["Pemesanan", "/bookings", BookHeart], ["Pembayaran", "/payments", Layers], ["Konsultasi", "/consultation", MessageCircle], ["Notifikasi", "/notifications", Bell], ["Ulasan Saya", "/review", Star], ["Profil Saya", "/profile", UserRound]] as const;
export function DashboardShell({ user, admin, children }: { user: { name?: string | null; email?: string | null }; admin: boolean; children: React.ReactNode }) {
  const path = usePathname(); const [open, setOpen] = useState(false); const prefix = admin ? "/admin" : "/dashboard"; const links = admin ? adminLinks : customerLinks;
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        document.getElementById("dashboard-menu-toggle")?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  const title = links.find(([, href]) => path === prefix + href)?.[0] || (path.endsWith("timeline") ? "Timeline Acara" : "Dashboard");
  return <div className="dashboard-shell">{open && <button className="dashboard-backdrop" onClick={() => setOpen(false)} aria-label="Tutup navigasi" />}<aside id="dashboard-sidebar" className={`sidebar ${open ? "open" : ""}`}><button className="mobile-sidebar-close" onClick={() => setOpen(false)} aria-label="Tutup menu"><X size={20} /></button><Logo light /><span className="sidebar-label">{admin ? "ADMIN WORKSPACE" : "YOUR WEDDING JOURNEY"}</span><nav className="sidebar-nav" aria-label="Navigasi dashboard">{links.map(([label, href, Icon]) => <Link href={prefix + href} aria-current={path === prefix + href ? "page" : undefined} className={path === prefix + href ? "active" : ""} key={href} onClick={() => setOpen(false)}><Icon />{label}</Link>)}</nav><div className="sidebar-bottom"><Link href="/"><House />Kembali ke Beranda</Link><button onClick={() => signOut({ callbackUrl: admin ? "/admin/login" : "/login" })}><LogOut />Keluar Akun</button></div></aside><div className="dashboard-main"><header className="dashboard-header"><div className="dashboard-title-wrap"><button id="dashboard-menu-toggle" className="mobile-toggle" aria-controls="dashboard-sidebar" aria-expanded={open} onClick={() => setOpen(true)} aria-label="Buka menu"><Menu size={21} /></button><div><h1>{path === prefix ? admin ? "Dashboard Admin" : "Dashboard Saya" : title}</h1><p>{admin ? "Kelola seluruh operasional Arsanala Project" : "Setiap langkah, semakin dekat dengan hari bahagia."}</p></div></div><div className="dashboard-user"><Link className="notification-button" href={admin ? "/admin/payments" : "/dashboard/notifications"} aria-label="Notifikasi"><Bell size={19} /><span /></Link><Link className="user-profile" href={admin ? "/admin/settings" : "/dashboard/profile"}><span className="avatar">{user.name?.slice(0, 1).toUpperCase()}</span><div><strong>{user.name}</strong><small>{admin ? "Administrator" : "Calon Pengantin"}</small></div></Link></div></header><main className="dashboard-content">{children}</main></div></div>;
}
