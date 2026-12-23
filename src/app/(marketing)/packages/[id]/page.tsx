import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { money } from "@/lib/utils";

export default async function PackageDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pkg = await db.package.findFirst({ where: { id, active: true, deletedAt: null }, include: { features: true } });
  if (!pkg) notFound();

  return (
    <section className="container section">
      <Link href="/packages" className="marketing-text-link package-back"><ArrowLeft size={17} aria-hidden="true" /> Semua paket</Link>
      <div className="package-detail">
        <div>
          <ViewTransition name={`package-${pkg.id}`} default="none" share="package-zoom">
            <img className="detail-photo" src={pkg.image} alt={`Dokumentasi ${pkg.name}`} />
          </ViewTransition>
          <div className="detail-promises">
            <span><CalendarCheck aria-hidden="true" />Perencanaan acara</span>
            <span><ShieldCheck aria-hidden="true" />Pendampingan hari H</span>
          </div>
        </div>
        <div>
          <h1>{pkg.name}</h1>
          <p>{pkg.description}</p>
          <div className="detail-price">
            <small>Mulai dari</small>
            <strong>{money(pkg.price)}</strong>
          </div>
          {pkg.features.length > 0 && (
            <>
              <h2>Termasuk dalam paket</h2>
              <ul className="feature-list">{pkg.features.map(f => <li key={f.id}><Check size={18} aria-hidden="true" />{f.name}</li>)}</ul>
            </>
          )}
          <div className="package-detail-actions">
            <Button asChild><Link href={`/dashboard/wedding-planner?package=${pkg.id}`}>Pilih paket <ArrowRight size={17} aria-hidden="true" /></Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard/consultation">Konsultasikan paket</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
