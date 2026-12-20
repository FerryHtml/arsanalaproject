"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/shared";

const links = [
  ["Beranda", "/"],
  ["Layanan", "/services"],
  ["Paket", "/packages"],
  ["Dokumentasi", "/portfolio"],
];

export function Navbar({ user }: { user?: { role: string } }) {
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const open = openOnPath === pathname;
  const admin = user?.role === "ADMIN";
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
            return <Link href={href} key={href} aria-current={active ? "page" : undefined} onClick={() => setOpenOnPath(null)}>{label}</Link>;
          })}
          <Button asChild className="market-mobile-consult">
            <Link href="/dashboard/consultation" onClick={() => setOpenOnPath(null)}>
              Konsultasi <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Button>
        </nav>
        <div className="market-actions">
          {user && <Link href={admin ? "/admin/payments" : "/dashboard/notifications"} className="market-notifications" aria-label="Notifikasi"><Bell size={19} /></Link>}
          <Link href={accountHref} className="market-account" onClick={() => setOpenOnPath(null)}>
            {user ? "Dashboard" : "Masuk"}
          </Link>
          <Button asChild className="market-desktop-consult">
            <Link href="/dashboard/consultation">Konsultasi <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
