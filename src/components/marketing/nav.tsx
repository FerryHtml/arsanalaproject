"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/shared";

const links = [
  ["Beranda", "/"],
  ["Layanan", "/services"],
  ["Galeri", "/portfolio"],
  ["Paket", "/packages"],
  ["Konsultasi", "/dashboard/consultation"],
];

export function Navbar({ user }: { user?: { role: string } }) {
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const open = openOnPath === pathname;
  const admin = user?.role === "ADMIN";
  const reservationHref = admin ? "/admin/bookings" : "/dashboard/wedding-planner";
  const accountHref = user ? admin ? "/admin" : "/dashboard" : "/login";

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenOnPath(null);
        toggle.current?.focus();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="market-header">
      <a className="market-skip-link" href="#main-content">Langsung ke konten</a>
      <div className="container market-header-inner">
        <Logo />
        <button
          ref={toggle}
          className="market-toggle"
          type="button"
          onClick={() => setOpenOnPath(open ? null : pathname)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="main-navigation"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="main-navigation" className={`market-nav${open ? " is-open" : ""}`} aria-label="Navigasi utama">
          {links.map(([label, href]) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return <Link href={admin && href === "/dashboard/consultation" ? "/admin/consultations" : href} key={href} aria-current={active ? "page" : undefined} onClick={() => setOpenOnPath(null)}>{label}</Link>;
          })}
          <Button asChild className="market-mobile-reserve">
            <Link href={reservationHref} onClick={() => setOpenOnPath(null)}>
              Reservasi
            </Link>
          </Button>
        </nav>
        <div className="market-actions">
          {user && <Link href={admin ? "/admin/payments" : "/dashboard/notifications"} className="notification-button" aria-label="Notifikasi"><Bell size={20} aria-hidden="true" /></Link>}
          <Link href={accountHref} className="market-account" onClick={() => setOpenOnPath(null)}>
            {user ? "Dashboard" : "Masuk"}
          </Link>
          <Button asChild className="market-desktop-reserve">
            <Link href={reservationHref}>Reservasi</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
