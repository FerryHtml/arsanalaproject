import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
export const metadata: Metadata = { title: { default: "Arsanala Project — Wujudkan Pernikahan Impian Anda", template: "%s | Arsanala Project" }, description: "Wedding organizer profesional. Rencanakan pernikahan, pilih paket, kelola anggaran, dan pantau persiapan bersama Arsanala Project.", icons: { icon: "/logo.svg" } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="id"><body>{children}<Toaster richColors position="top-right" closeButton /></body></html>; }
