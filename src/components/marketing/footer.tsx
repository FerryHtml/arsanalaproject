import Link from "next/link";
import { Instagram, Mail, MapPin, MessageCircle } from "lucide-react";
import { Logo } from "@/components/ui/shared";

type Contact = { whatsapp: string; email: string; address: string } | null;

export function Footer({ contact }: { contact: Contact }) {
  return (
    <footer id="kontak" className="site-footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>Wedding organizer dan planner untuk persiapan hingga hari pernikahan Anda.</p>
        </div>
        <nav aria-label="Navigasi footer">
          <h3>Jelajahi</h3>
          <Link href="/services">Layanan</Link>
          <Link href="/packages">Paket pernikahan</Link>
          <Link href="/portfolio">Dokumentasi</Link>
          <Link href="/#tentang">Tentang Arsanala</Link>
          <Link href="/dashboard/wedding-planner">Wedding Planner</Link>
        </nav>
        <div className="footer-contact">
          <h3>Hubungi kami</h3>
          {contact?.whatsapp ? (
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">
              <MessageCircle size={17} aria-hidden="true" /> WhatsApp Arsanala
            </a>
          ) : (
            <Link href="/dashboard/consultation"><MessageCircle size={17} aria-hidden="true" /> Konsultasi online</Link>
          )}
          {contact?.email && <a href={`mailto:${contact.email}`}><Mail size={17} aria-hidden="true" /> {contact.email}</a>}
          <a href="https://www.instagram.com/arsanala_project/" target="_blank" rel="noreferrer">
            <Instagram size={17} aria-hidden="true" /> @arsanala_project
          </a>
          {contact?.address && <p><MapPin size={17} aria-hidden="true" /> {contact.address}</p>}
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} Arsanala Project</div>
    </footer>
  );
}
