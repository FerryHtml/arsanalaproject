import Link from "next/link";
import { Heart, LoaderCircle } from "lucide-react";
import { statusLabels, cn } from "@/lib/utils";
export function Logo() {
  return (
    <Link href="/" className="brand" aria-label="Arsanala Project — Beranda">
      <span>AR<strong>SA</strong>NALA</span>
    </Link>
  );
}
export function Badge({ status, children }: { status?: string; children?: React.ReactNode }) { return <span className={cn("badge", `badge-${status?.toLowerCase()}`)}>{children || statusLabels[status || ""] || status}</span>; }
export function Empty({ title = "Belum ada data", text = "Data akan muncul di sini setelah Anda menambahkannya.", action }: { title?: string; text?: string; action?: React.ReactNode }) { return <div className="empty-state"><span className="empty-icon"><Heart size={25} strokeWidth={1.3} /></span><h3>{title}</h3><p>{text}</p>{action}</div>; }
export function Spinner() { return <LoaderCircle className="animate-spin" size={18} />; }
