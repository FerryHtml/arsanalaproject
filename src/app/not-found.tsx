import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() { return <div className="loading-page"><span className="eyebrow">ARSANALA PROJECT</span><h1>Halaman tidak ditemukan</h1><p>Mari kembali ke awal kisah Anda.</p><Button asChild><Link href="/">Kembali ke Beranda</Link></Button></div>; }
