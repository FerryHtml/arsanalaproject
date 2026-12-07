import { PrismaClient } from "@prisma/client";

const common = ["Rundown acara", "Konsultasi vendor", "Konsultasi konsep acara", "Meeting calon pengantin", "Meeting keluarga, panitia dan vendor", "Gratis 2 confetti ukuran standar", "Gratis 10 lembar rundown untuk meeting", "Tim menggunakan HT"];
const packages = [
  { name: "Paket Queen", price: 2500000, image: "/images/dokumentasi-6.jpg", description: "One Day Service dengan 1 leader dan 3 crew untuk mendampingi hari istimewa Anda.", features: ["1 leader & 3 crew", ...common] },
  { name: "Paket King", price: 3500000, image: "/images/dokumentasi-1.jpg", description: "One Day Service dengan 1 leader dan 5 crew untuk mendampingi hari istimewa Anda.", features: ["1 leader & 5 crew", ...common] },
];

export async function syncCatalog(db: PrismaClient) {
  await db.$transaction(async tx => {
    await tx.package.updateMany({ where: { name: { notIn: packages.map(p => p.name) }, active: true }, data: { active: false } });
    for (const { features, ...pkg } of packages) {
      const record = await tx.package.upsert({ where: { name: pkg.name }, create: { ...pkg, guests: 0, features: { create: features.map(name => ({ name })) } }, update: { ...pkg, guests: 0, active: true, deletedAt: null } });
      await tx.packageFeature.deleteMany({ where: { packageId: record.id, name: { notIn: features } } });
      for (const name of features) await tx.packageFeature.upsert({ where: { packageId_name: { packageId: record.id, name } }, create: { packageId: record.id, name }, update: {} });
    }
    await tx.portfolio.updateMany({ where: { demo: true, published: true }, data: { published: false } });
    for (let i = 1; i <= 8; i++) {
      const title = `Dokumentasi Arsanala ${String(i).padStart(2, "0")}`;
      const data = { concept: "Pernikahan", image: `/images/dokumentasi-${i}.jpg`, location: "", description: "Momen pernikahan bersama tim Arsanala Project.", published: true, demo: false };
      await tx.portfolio.upsert({ where: { title }, create: { title, ...data }, update: data });
    }
  });
}
