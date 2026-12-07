import { db } from "@/lib/db";
import { jsonSafe } from "@/lib/queries";
import { Catalog } from "@/components/marketing/catalog";
import { PackageCardData } from "@/components/marketing/package-card";
export const metadata = { title: "Paket Pernikahan" };
export default async function PackagesPage() { const packages = await db.package.findMany({ where: { active: true, deletedAt: null }, include: { features: true }, orderBy: { price: "asc" } }); return <><div className="page-hero"><span className="eyebrow">A CELEBRATION MADE FOR YOU</span><h1>Paket Pernikahan</h1><p>Temukan rangkaian layanan yang tepat untuk hari bahagia Anda.</p></div><section className="container section"><Catalog packages={jsonSafe(packages) as unknown as PackageCardData[]} /></section></>; }
