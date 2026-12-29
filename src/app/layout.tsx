import { Suspense } from "react";
import type { Metadata } from "next";
import { Toaster } from "sonner";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import { NavigationProgress } from "@/components/ui/navigation-progress";
import "./globals.css";
export const metadata: Metadata = { title: { default: "Arsanala Project — Wujudkan Pernikahan Impian Anda", template: "%s | Arsanala Project" }, description: "Wedding organizer profesional. Rencanakan pernikahan, pilih paket, kelola anggaran, dan pantau persiapan bersama Arsanala Project.", icons: { icon: "/logo.svg" } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <Suspense fallback={null}><NavigationProgress /></Suspense>
        {children}
        <Toaster richColors position="top-right" closeButton />
      </body>
    </html>
  );
}
