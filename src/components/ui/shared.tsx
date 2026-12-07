import Link from "next/link";
import { Heart, LoaderCircle } from "lucide-react";
import { statusLabels, cn } from "@/lib/utils";
export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) { return <Link href="/" className={cn("brand", light && "brand-light")} aria-label="Arsanala Project — Beranda"><img src="/logo.svg" alt="Logo Arsanala" width={60} height={45} />{!compact && <span>ARSANALA<small>WEDDING ORGANIZER</small></span>}</Link>; }
export function Badge({ status, children }: { status?: string; children?: React.ReactNode }) { return <span className={cn("badge", `badge-${status?.toLowerCase()}`)}>{children || statusLabels[status || ""] || status}</span>; }
export function Empty({ title = "Belum ada data", text = "Data akan muncul di sini setelah Anda menambahkannya.", action }: { title?: string; text?: string; action?: React.ReactNode }) { return <div className="empty-state"><span className="empty-icon"><Heart size={25} strokeWidth={1.3} /></span><h3>{title}</h3><p>{text}</p>{action}</div>; }
export function Spinner() { return <LoaderCircle className="animate-spin" size={18} />; }
