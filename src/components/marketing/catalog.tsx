"use client";
import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { PackageCard, type PackageCardData } from "./package-card";
import { Empty } from "@/components/ui/shared";
export function Catalog({ packages }: { packages: PackageCardData[] }) {
  const [search, setSearch] = useState(""); const [budget, setBudget] = useState("all");
  const visible = packages.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) && (budget === "all" || (budget === "small" ? Number(p.price) <= 3000000 : Number(p.price) > 3000000)));
  return <><div className="catalog-toolbar"><div className="search-input"><Search size={18} /><input aria-label="Cari paket" placeholder="Cari paket impian Anda..." value={search} onChange={e => setSearch(e.target.value)} /></div><div className="filter-select"><SlidersHorizontal size={17} /><select aria-label="Filter anggaran" value={budget} onChange={e => setBudget(e.target.value)}><option value="all">Semua anggaran</option><option value="small">Hingga Rp 3 juta</option><option value="large">Di atas Rp 3 juta</option></select></div></div>{visible.length ? <div className="package-grid">{visible.map(p => <PackageCard key={p.id} pkg={p} featured={p.name === "Paket King"} />)}</div> : <Empty title="Paket belum ditemukan" text="Coba kata kunci atau rentang anggaran lainnya." />}</>;
}
