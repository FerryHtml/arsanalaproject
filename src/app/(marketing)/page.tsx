import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarHeart, ClipboardList, HeartHandshake, Star } from "lucide-react";
import { PackageCard } from "@/components/marketing/package-card";
import { PhotoGallery } from "@/components/marketing/photo-gallery";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import styles from "./home.module.css";

const steps = [
  { Icon: HeartHandshake, title: "Konsultasi", description: "Ceritakan konsep, kebutuhan, dan anggaran Anda." },
  { Icon: ClipboardList, title: "Persiapan", description: "Kami bantu susun rundown dan koordinasi dengan vendor." },
  { Icon: CalendarHeart, title: "Hari pernikahan", description: "Tim kami mendampingi Anda dari persiapan hingga acara selesai." },
];

export default async function HomePage() {
  const [packages, photos, testimonials] = await Promise.all([
    db.package.findMany({ where: { active: true, deletedAt: null }, include: { features: true }, orderBy: { price: "asc" }, take: 2 }),
    db.portfolio.findMany({
      where: { published: true, demo: false },
      orderBy: { createdAt: "asc" },
      take: 3,
      select: { id: true, title: true, image: true, description: true, location: true, demo: true },
    }),
    db.testimonial.findMany({ where: { published: true, user: { deletedAt: null } }, include: { user: { select: { name: true } } }, take: 3 }),
  ]);

  return (
    <div className={styles.home}>
      <section className={`container ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Wedding organizer &amp; planner</p>
          <h1 id="home-title">
            Nikmati hari <em>pernikahan Anda.</em>
          </h1>
          <p className={styles.heroDescription}>
            Dari menyusun rencana hingga hari H, tim Arsanala membantu Anda menikmati momen bersama orang terdekat.
          </p>
          <div className={styles.heroActions}>
            <Button asChild><Link href="/dashboard/consultation">Mulai konsultasi <ArrowUpRight size={17} aria-hidden="true" /></Link></Button>
            <Button asChild variant="outline"><Link href="/packages">Lihat paket</Link></Button>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src="/images/hero-stage.png"
            alt="Pelaminan dengan rangkaian bunga putih dan tirai bernuansa hangat"
            fill
            sizes="(max-width: 760px) 175vw, 1600px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </section>

      <section id="perjalanan" className={`container ${styles.steps}`} aria-labelledby="steps-title">
        <div id="layanan" className={styles.sectionHeading}>
          <h2 id="steps-title">Dari rencana hingga hari H</h2>
          <Link className="marketing-text-link" href="/services">Lihat layanan <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ol className={styles.stepGrid}>
          {steps.map(({ Icon, title, description }) => (
            <li className={styles.step} key={title}>
              <span className={styles.stepIcon}><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ol>
      </section>

      {packages.length > 0 && (
        <section id="paket" className={styles.packages} aria-labelledby="packages-title">
          <div className="container">
            <div className={styles.sectionHeading}>
              <div><h2 id="packages-title">Paket pernikahan</h2><p>Pilih pendampingan hari H yang sesuai dengan kebutuhan Anda.</p></div>
              <Link className="marketing-text-link" href="/packages">Lihat semua paket <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="package-grid">
              {packages.map(p => <PackageCard key={p.id} pkg={{ ...p, price: p.price.toString() }} />)}
            </div>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className={`container ${styles.gallery}`} aria-labelledby="gallery-title">
          <div className={styles.sectionHeading}>
            <h2 id="gallery-title">Dokumentasi pernikahan</h2>
            <Link className="marketing-text-link" href="/portfolio">Lihat galeri <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <PhotoGallery photos={photos} />
        </section>
      )}

      <section id="tentang" className={`container ${styles.about}`} aria-labelledby="about-title">
        <div className={styles.aboutPhoto}>
          <Image src="/images/dokumentasi-5.jpg" alt="Tim Arsanala di lokasi pernikahan" fill sizes="(max-width: 760px) 92vw, 50vw" />
        </div>
        <div className={styles.aboutCopy}>
          <h2 id="about-title">Kenali tim Arsanala</h2>
          <p>Kami membantu menyusun konsep, berkoordinasi dengan keluarga dan vendor, serta memastikan setiap prosesi berjalan sesuai rencana.</p>
          <Link className="marketing-text-link" href="/services#contoh-rundown">Lihat contoh rundown <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className={`container ${styles.testimonials}`} aria-labelledby="testimonials-title">
          <h2 id="testimonials-title">Ulasan pasangan</h2>
          <div className={styles.testimonialGrid}>
            {testimonials.map(t => (
              <figure key={t.id}>
                <div className={styles.stars} role="img" aria-label={`${t.rating} dari 5 bintang`}>
                  {Array.from({ length: t.rating }, (_, i) => <Star key={i} size={15} fill="currentColor" aria-hidden="true" />)}
                </div>
                <blockquote>{t.message}</blockquote>
                <figcaption>{t.user.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <section className={`container ${styles.cta}`} aria-labelledby="cta-title">
        <div><h2 id="cta-title">Siap merencanakan pernikahan?</h2><p>Ceritakan kebutuhan Anda kepada tim Arsanala.</p></div>
        <Button asChild><Link href="/dashboard/consultation">Mulai konsultasi <ArrowUpRight size={17} aria-hidden="true" /></Link></Button>
      </section>
    </div>
  );
}
