import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { PackageCard } from "@/components/marketing/package-card";
import { PhotoGallery } from "@/components/marketing/photo-gallery";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { HeroBackdrop, HomeScene } from "./home-scene";
import styles from "./home.module.css";

const services = [
  {
    id: "dekorasi", title: "Dekorasi Bunga", cover: "dekorasi-bunga", image: "pelaminan",
    description: "Mulai dari bunga di meja akad hingga rangkaian di pelaminan, kami bantu memilih warna dan jenis bunga yang sesuai dengan tempat acara dan anggaran Anda.",
  },
  {
    id: "konsep", title: "Konsep Pernikahan", cover: "resepsi", image: "akad",
    description: "Ceritakan prosesi adat dan tradisi keluarga yang ingin Anda hadirkan. Bersama keluarga dan vendor, kami susun urutan acara dari akad hingga resepsi.",
  },
  {
    id: "fotografi", title: "Fotografi", cover: "pasangan", image: "melati",
    description: "Kami koordinasikan jadwal dengan fotografer agar setiap momen penting terekam, dari persiapan pengantin dan ijab kabul hingga sesi foto keluarga.",
  },
];

const inspiration = [
  ["taman", "Pengantin berhijab putih di taman"],
  ["potret", "Pasangan pengantin berbusana putih dengan roncean melati"],
  ["sunting", "Pengantin dengan busana merah dan hiasan kepala emas"],
  ["bunga", "Pengantin berhijab biru di antara rangkaian bunga"],
].map(([id, title]) => ({
  id, title, image: `/images/inspirasi-${id}.jpg`, description: title, location: "", demo: true,
}));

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
    <HomeScene>
      <section className={styles.hero} aria-labelledby="home-title">
        <HeroBackdrop>
          <Image src="/images/pelaminan-arsanala.png" fill
            alt="Pelaminan dengan tirai hijau, kursi rotan, dan rangkaian bunga putih"
            sizes="100vw" loading="eager" fetchPriority="high" />
        </HeroBackdrop>
        <div className={styles.heroCopy}>
          <h1 id="home-title">
            <span><span>Make your</span></span>{" "}
            <span><span>future life</span></span>
          </h1>
          <p>Rayakan pernikahan Anda bersama Arsanala. Kami mendampingi setiap langkah, dari merancang konsep hingga hari akad dan resepsi.</p>
          <Link href="#layanan" className={styles.discover}>Selengkapnya</Link>
        </div>
      </section>

      <div className={styles.botanical}>
        <section id="layanan" className={styles.services} aria-labelledby="service-title">
          <div className={styles.serviceTitle}>
            <h2 id="service-title"><Link href="/services">Layanan</Link></h2>
            <p>Untuk hari istimewa</p>
          </div>
          {services.map(s => (
            <Link key={s.id} href={`#${s.id}`} className={styles.serviceTile}>
              <span><Image src={`/images/inspirasi-${s.cover}.jpg`} alt="" fill sizes="(max-width: 650px) 28vw, 20vw" /></span>
              {s.title}
            </Link>
          ))}
        </section>

        <section id="perjalanan" className={styles.features} aria-label="Detail layanan Arsanala">
          {services.map(s => (
            <article key={s.id} id={s.id} data-reveal="" className={styles.feature}>
              <div className={styles.frame}>
                <Image src={`/images/inspirasi-${s.image}.jpg`} alt="" fill sizes="(max-width: 650px) 60vw, 25vw" />
              </div>
              <div>
                <h2><Link href="/services">{s.title}</Link></h2>
                <p>{s.description}</p>
              </div>
            </article>
          ))}
        </section>

        <div className={styles.divider} data-reveal="" aria-hidden="true">
          <svg width="122" height="42" viewBox="0 0 122 42" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            {[false, true].map(mirror => (
              <g key={String(mirror)} transform={mirror ? "translate(122 0) scale(-1 1)" : undefined}>
                <path pathLength={1} d="M43 21Q28 32 4 21M34 25Q28 10 13 12Q18 24 34 25M26 26Q21 34 10 32Q14 26 26 26" />
              </g>
            ))}
            <g className={styles.flower}>
              {[0, 72, 144, 216, 288].map(angle => (
                <path key={angle} transform={`rotate(${angle} 61 21)`} d="M61 18C47 4 61 1 61 4C61 1 75 4 61 18Z" />
              ))}
              <circle cx="61" cy="21" r="3" fill="currentColor" />
            </g>
          </svg>
        </div>
        <section className={styles.inspiration} aria-label="Inspirasi busana pengantin Indonesia">
          <PhotoGallery photos={inspiration} collage />
          <p>Inspirasi busana pengantin Indonesia</p>
        </section>
      </div>

      {packages.length > 0 && (
        <section id="paket" data-reveal="" className={styles.packages} aria-labelledby="packages-title">
          <div className="container">
            <div className={styles.heading}>
              <h2 id="packages-title">Paket pernikahan</h2>
              <Link className="marketing-text-link" href="/packages">Lihat semua paket <ArrowRight size={17} /></Link>
            </div>
            <div className="package-grid">
              {packages.map(pkg => <PackageCard key={pkg.id} pkg={{ ...pkg, price: pkg.price.toString() }} />)}
            </div>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section data-reveal="" className="container section" aria-labelledby="gallery-title">
          <div className={styles.heading}>
            <h2 id="gallery-title">Dokumentasi Arsanala</h2>
            <Link className="marketing-text-link" href="/portfolio">Lihat galeri <ArrowRight size={17} /></Link>
          </div>
          <PhotoGallery photos={photos} />
        </section>
      )}

      <section id="tentang" data-reveal="" className={`container ${styles.about}`} aria-labelledby="about-title">
        <div className={styles.team}>
          <Image src="/images/dokumentasi-4.jpg" alt="Tim Arsanala di lokasi pernikahan" fill sizes="(max-width: 760px) 92vw, 42vw" />
        </div>
        <div>
          <h2 id="about-title">Kenali tim Arsanala</h2>
          <p>Kami mendampingi Anda dari konsultasi awal, persiapan bersama keluarga dan vendor, hingga seluruh prosesi di hari pernikahan selesai.</p>
          <Link className="marketing-text-link" href="/services#contoh-rundown">Lihat contoh rundown <ArrowRight size={17} /></Link>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section data-reveal="" className="container section" aria-labelledby="testimonials-title">
          <h2 id="testimonials-title">Ulasan pasangan</h2>
          <div className={styles.reviews}>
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

      <section data-reveal="" className={`container ${styles.cta}`} aria-labelledby="cta-title">
        <h2 id="cta-title">Siap merencanakan pernikahan?</h2>
        <Button asChild><Link href="/dashboard/consultation">Mulai konsultasi <ArrowRight size={16} /></Link></Button>
      </section>
    </HomeScene>
  );
}
