import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/utils";

export type PackageCardData = {
  id: string;
  name: string;
  price: string | number;
  description: string;
  image: string;
  guests: number;
  features: { name: string }[];
};

export function PackageCard({ pkg }: { pkg: PackageCardData }) {
  return (
    <article className="package-card">
      <div className="package-photo">
        <ViewTransition name={`package-${pkg.id}`} default="none" share="package-zoom">
          <img src={pkg.image} alt="" loading="lazy" decoding="async" />
        </ViewTransition>
      </div>
      <div className="package-body">
        <div className="package-title">
          <h3>{pkg.name}</h3>
          {pkg.guests > 0 && <span><UsersRound size={15} aria-hidden="true" /> {pkg.guests} tamu</span>}
        </div>
        <p>{pkg.description}</p>
        <div className="package-price">
          <span>Mulai dari</span>
          <strong>{money(pkg.price)}</strong>
        </div>
        {pkg.features.length > 0 && (
          <ul>{pkg.features.slice(0, 4).map(f => <li key={f.name}><Check size={16} aria-hidden="true" />{f.name}</li>)}</ul>
        )}
        <Button asChild variant="outline">
          <Link href={`/packages/${pkg.id}`} aria-label={`Lihat detail ${pkg.name}`}>Lihat detail <ArrowRight size={16} aria-hidden="true" /></Link>
        </Button>
      </div>
    </article>
  );
}
