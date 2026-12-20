"use client";

import { useRef, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/shared";
import { PackageCard, type PackageCardData } from "./package-card";

export function Catalog({ packages }: { packages: PackageCardData[] }) {
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState("all");
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim().toLowerCase();
  const visible = packages.filter(p => {
    const price = Number(p.price);
    const matchesBudget = budget === "all" || (budget === "small" ? price <= 3_000_000 : price > 3_000_000);
    return p.name.toLowerCase().includes(query) && matchesBudget;
  });

  if (!packages.length) return <Empty title="Paket belum tersedia" text="Hubungi tim Arsanala untuk membahas kebutuhan pernikahan Anda." />;

  return (
    <>
      <div className="catalog-toolbar">
        <label className="search-input">
          <Search size={18} aria-hidden="true" />
          <input ref={searchInput} type="search" aria-label="Cari nama paket" placeholder="Cari nama paket" value={search} onChange={e => setSearch(e.target.value)} />
        </label>
        <label className="filter-select">
          <SlidersHorizontal size={17} aria-hidden="true" />
          <select aria-label="Filter anggaran" value={budget} onChange={e => setBudget(e.target.value)}>
            <option value="all">Semua anggaran</option>
            <option value="small">Hingga Rp 3 juta</option>
            <option value="large">Di atas Rp 3 juta</option>
          </select>
        </label>
      </div>
      <p className="sr-only" role="status">{visible.length} paket ditemukan</p>
      {visible.length ? (
        <div className="package-grid">{visible.map(p => <PackageCard key={p.id} pkg={p} />)}</div>
      ) : (
        <Empty
          title="Paket tidak ditemukan"
          text="Coba kata kunci atau rentang anggaran lain."
          action={
            <Button type="button" variant="outline" onClick={() => {
              setSearch("");
              setBudget("all");
              searchInput.current?.focus();
            }}>Hapus filter</Button>
          }
        />
      )}
    </>
  );
}
