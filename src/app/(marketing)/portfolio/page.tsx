import { db } from "@/lib/db";
import { PhotoGallery } from "@/components/marketing/photo-gallery";
export const metadata = { title: "Dokumentasi Arsanala" };
export default async function PortfolioPage() {
  const items = await db.portfolio.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, image: true, description: true, location: true, demo: true } });
  return (
    <>
      <header className="page-hero">
        <h1>Dokumentasi Arsanala</h1>
        <p>Momen dari pernikahan yang telah kami dampingi.</p>
      </header>
      <section className="container section" aria-label="Galeri foto">
        <PhotoGallery photos={items} />
      </section>
    </>
  );
}
