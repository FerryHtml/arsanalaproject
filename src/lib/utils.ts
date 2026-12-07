import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const money = (n: number | string | { toString(): string }) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n));
export const dateLabel = (s: string | Date) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(s));
export const statusLabels: Record<string, string> = { PENDING: "Menunggu", CONFIRMED: "Dikonfirmasi", IN_PROGRESS: "Dalam persiapan", COMPLETED: "Selesai", CANCELLED: "Dibatalkan", VERIFIED: "Terverifikasi", REJECTED: "Ditolak", PAID: "Lunas", TODO: "Belum dikerjakan", DONE: "Selesai", OPEN: "Terbuka", REPLIED: "Dibalas", CLOSED: "Ditutup" };
export const concepts = ["Modern", "Traditional", "Rustic", "Garden", "Luxury", "Minimalist", "Intimate", "Custom"];
export const defaultTasks = ["Menentukan tanggal pernikahan", "Menentukan venue", "Memilih dekorasi", "Memilih catering", "Memesan dokumentasi", "Menentukan makeup artist", "Menyusun daftar tamu", "Finalisasi acara"];
export function paymentSummary(total: number, payments: { amount: number | string; status: string }[]) {
  const paid = payments.filter(p => p.status === "VERIFIED").reduce((sum, p) => sum + Number(p.amount), 0);
  const pending = payments.filter(p => p.status === "PENDING").reduce((sum, p) => sum + Number(p.amount), 0);
  return { paid, pending, remaining: Math.max(0, total - paid), status: paid >= total ? "PAID" : pending > 0 ? "PENDING" : "UNPAID" };
}
