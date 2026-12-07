import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, CalendarCheck, ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
export default async function PackageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const pkg = await db.package.findFirst({ where: { id, active: true, deletedAt: null }, include: { features: true } }); if (!pkg) notFound();
  return <section className="container section"><div className="breadcrumb"><Link href="/packages">Paket Pernikahan</Link><span>/</span>{pkg.name}</div><div className="package-detail"><div><img className="detail-photo" src={pkg.image} alt={pkg.name} /><div className="detail-promises"><span><CalendarCheck />Perencanaan menyeluruh</span><span><ShieldCheck />Pendampingan profesional</span></div></div><div><span className="eyebrow">YOUR BEAUTIFUL BEGINNING</span><h1>{pkg.name}</h1><p>{pkg.description}</p><div className="detail-price"><small>Harga mulai dari</small><strong>{money(pkg.price)}</strong><p>Hubungi tim untuk informasi lebih lanjut mengenai paket ini.</p></div><h3>Yang sudah termasuk</h3><ul className="feature-list">{pkg.features.map(f => <li key={f.id}><Check size={18} />{f.name}</li>)}</ul><Button asChild className="w-full"><Link href={`/dashboard/wedding-planner?package=${pkg.id}`}>Pilih Paket & Rencanakan</Link></Button><Button asChild variant="outline" className="w-full mt-3"><Link href="/dashboard/consultation">Konsultasikan Paket Ini</Link></Button></div></div></section>;
}
