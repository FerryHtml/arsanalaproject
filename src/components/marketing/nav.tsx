"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/shared";
import { Button } from "@/components/ui/button";
const links = [["Beranda", "/"], ["Layanan", "/services"], ["Paket", "/packages"], ["Dokumentasi", "/portfolio"], ["Tentang", "/#tentang"]];
export function Navbar({ user }: { user?: { name?: string | null; role: string } }) {
  const [open, setOpen] = useState(false); const pathname = usePathname();
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);
  if (pathname === "/") return <header className={`home-header${open ? " menu-open" : ""}`}><div className="home-header-bar"><button type="button" className="home-menu-button" aria-expanded={open} aria-controls="home-navigation" onClick={() => setOpen(!open)}>{open ? "TUTUP" : "MENU"}<span>{open ? "×" : "+"}</span></button><Link className="home-header-cta" href="/dashboard/consultation"><em>Mulai</em> KONSULTASI <span>↗</span></Link></div>{open && <nav id="home-navigation" className="home-menu" aria-label="Navigasi utama"><div className="home-menu-inner"><span className="home-menu-label">EXPLORE ARSANALA</span>{links.map(([label, href], i) => <Link key={href} href={href} onClick={() => setOpen(false)}><small>0{i + 1}</small>{label}<span>↗</span></Link>)}<Link href={user ? user.role === "ADMIN" ? "/admin" : "/dashboard" : "/login"} onClick={() => setOpen(false)}><small>06</small>{user ? "Dashboard" : "Masuk"}<span>↗</span></Link><p>WEDDINGS, MOMENTS & EVERYTHING IN BETWEEN</p></div></nav>}</header>;
  return <header className="site-header"><div className="nav-inner"><Logo /><nav id="main-navigation" className={open ? "main-nav open" : "main-nav"} aria-label="Navigasi utama">{links.map(([label, href]) => <Link className={pathname === href ? "active" : ""} href={href} key={href} onClick={() => setOpen(false)}>{label}</Link>)}<Link className="mobile-consult" href="/dashboard/consultation" onClick={() => setOpen(false)}>Mulai konsultasi ↗</Link></nav><div className="nav-actions">{user && <Link href={user.role === "ADMIN" ? "/admin/payments" : "/dashboard/notifications"} className="notification-button" aria-label="Notifikasi"><Bell size={19} /></Link>}<Button asChild size="sm"><Link href={user ? user.role === "ADMIN" ? "/admin" : "/dashboard" : "/login"}>{user ? "Dashboard" : "Masuk"}</Link></Button><button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} aria-controls="main-navigation">{open ? <X /> : <Menu />}</button></div></div></header>;
}
