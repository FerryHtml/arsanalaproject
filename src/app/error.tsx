"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="loading-page"><h1>Halaman belum dapat dimuat</h1><p>Periksa koneksi dan konfigurasi database, lalu coba kembali.</p><Button onClick={reset}>Coba Lagi</Button></div>; }
