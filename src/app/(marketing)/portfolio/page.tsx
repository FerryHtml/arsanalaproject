import { getPublicPortfolio } from "@/lib/public-cache";
import { PhotoGallery } from "@/components/marketing/photo-gallery";
export const metadata = { title: "Dokumentasi Arsanala" };
export default async function PortfolioPage() {
  const items = await getPublicPortfolio();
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
