"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/lib/client-api";
import styles from "./booking-calendar.module.css";

const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function BookingCalendar({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [booked, setBooked] = useState<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const refresh = useCallback(async () => {
    setStatus("loading");
    try { setBooked(await api<string[]>("/api/data/booked-dates")); setStatus("ready"); }
    catch { setStatus("error"); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const firstDay = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const title = month.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const previous = new Date(month.getFullYear(), month.getMonth() - 1, 1);
  const currentMonth = today.slice(0, 7);
  return <div className={styles.calendar}>
    <div className={styles.header}><button type="button" aria-label="Bulan sebelumnya" disabled={dayKey(previous).slice(0, 7) < currentMonth} onClick={() => setMonth(previous)}><ChevronLeft size={18} /></button><strong>{title}</strong><button type="button" aria-label="Bulan berikutnya" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button></div>
    <div className={styles.grid}>{["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(day => <span className={styles.weekday} key={day}>{day}</span>)}{Array.from({ length: firstDay }, (_, i) => <span key={`empty-${i}`} />)}{Array.from({ length: days }, (_, i) => { const day = i + 1; const key = dayKey(new Date(month.getFullYear(), month.getMonth(), day)); const taken = booked.includes(key); const disabled = key <= today || taken || status !== "ready"; return <button type="button" key={key} disabled={disabled} aria-label={`${day} ${title}${taken ? ", sudah dipesan" : ""}`} aria-pressed={value === key} className={`${styles.day} ${taken ? styles.taken : ""} ${value === key ? styles.selected : ""}`} onClick={() => onChange(key)}>{day}</button>; })}</div>
    <p className={styles.legend}><span /> Merah: tanggal sudah dipesan</p>
    {status === "loading" && <p>Memeriksa ketersediaan tanggal...</p>}
    {status === "error" && <p>Gagal memuat tanggal. <button type="button" className={styles.retry} onClick={refresh}>Coba lagi</button></p>}
    {value && booked.includes(value) && <p className={styles.error}>Tanggal yang dipilih sudah dipesan. Silakan pilih tanggal lain.</p>}
  </div>;
}
