import Link from "next/link";
import { Check } from "lucide-react";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
export type PackageCardData = { id: string; name: string; price: string | number; description: string; image: string; guests: number; features: { name: string }[] };
export function PackageCard({ pkg, featured = false }: { pkg: PackageCardData; featured?: boolean }) { return <article className={`package-card ${featured ? "featured" : ""}`}><div className="package-photo"><img src={pkg.image} alt={`Dokumentasi ${pkg.name}`} loading="lazy" />{featured && <span className="photo-badge">Pilihan King</span>}</div><div className="package-body"><div className="package-title"><h3>{pkg.name}</h3></div><p>{pkg.description}</p><div className="package-price"><span>Mulai dari</span><strong>{money(pkg.price)}</strong></div><ul>{pkg.features.slice(0, 4).map(f => <li key={f.name}><Check size={16} />{f.name}</li>)}</ul><Button asChild variant={featured ? "default" : "outline"} className="w-full"><Link href={`/packages/${pkg.id}`}>Lihat Detail Paket</Link></Button></div></article>; }
