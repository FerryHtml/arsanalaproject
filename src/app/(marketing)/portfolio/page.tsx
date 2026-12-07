import { db } from "@/lib/db";
import { PhotoGallery } from "@/components/marketing/photo-gallery";
export const metadata = { title: "Dokumentasi Arsanala" };
export default async function PortfolioPage() {
  const items = await db.portfolio.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, select: { id: true, title: true, image: true, description: true, location: true, demo: true } });
  return <><div className="page-hero"><span className="eyebrow">MOMENTS WITH ARSANALA</span><h1>Cerita dalam gambar.</h1><p>Momen kebersamaan dan perayaan yang telah kami dampingi. Pilih foto untuk melihat lebih dekat.</p></div><section className="container section"><PhotoGallery photos={items} /></section></>;
}
