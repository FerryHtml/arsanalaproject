import Link from "next/link";
import { ArrowUpRight, CalendarHeart, Camera, ClipboardCheck, Flower2, Users, Utensils } from "lucide-react";
import { EventGuide } from "@/components/marketing/event-guide";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Layanan" };

const services = [
  { Icon: CalendarHeart, title: "Perencanaan pernikahan", description: "Pendampingan dari pemilihan konsep dan anggaran hingga hari pelaksanaan." },
  { Icon: Flower2, title: "Konsep & dekorasi", description: "Rancangan suasana dan detail dekorasi sesuai dengan gaya Anda." },
  { Icon: Users, title: "Koordinasi vendor", description: "Penyelarasan kebutuhan dan jadwal vendor dalam satu perencanaan." },
  { Icon: Camera, title: "Dokumentasi", description: "Perencanaan foto dan video untuk mengabadikan momen pernikahan Anda." },
  { Icon: Utensils, title: "Katering & tamu", description: "Koordinasi hidangan, kebutuhan tamu, dan kenyamanan selama acara." },
  { Icon: ClipboardCheck, title: "Koordinasi hari H", description: "Penyusunan rundown, technical meeting, dan koordinasi tim pada hari pernikahan." },
];

export default function ServicesPage() {
  return (
    <>
      <header className="page-hero">
        <h1>Layanan Arsanala</h1>
        <p>Pendampingan untuk merencanakan dan menjalankan acara Anda.</p>
      </header>
      <section className="container section service-grid" aria-label="Daftar layanan">
        {services.map(({ Icon, title, description }) => (
          <article className="service-card" key={title}>
            <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
      <EventGuide />
      <div className="container center-action">
        <Button asChild><Link href="/dashboard/consultation">Diskusikan kebutuhan Anda <ArrowUpRight size={17} aria-hidden="true" /></Link></Button>
      </div>
    </>
  );
}
