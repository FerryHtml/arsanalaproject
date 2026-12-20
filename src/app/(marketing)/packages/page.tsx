import { db } from "@/lib/db";
import { Catalog } from "@/components/marketing/catalog";

export const metadata = { title: "Paket Pernikahan" };

export default async function PackagesPage() {
  const packages = await db.package.findMany({ where: { active: true, deletedAt: null }, include: { features: true }, orderBy: { price: "asc" } });

  return (
    <>
      <header className="page-hero">
        <h1>Paket pernikahan</h1>
        <p>Bandingkan layanan dan harga pendampingan untuk hari pernikahan Anda.</p>
      </header>
      <section className="container section" aria-label="Katalog paket pernikahan">
        <Catalog packages={packages.map(({ id, name, price, description, image, guests, features }) => ({
          id, name, price: price.toString(), description, image, guests,
          features: features.map(({ name }) => ({ name })),
        }))} />
      </section>
    </>
  );
}
