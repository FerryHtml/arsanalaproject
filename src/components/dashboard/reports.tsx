"use client";
import { DataTable } from "./data-table";
import { useEffect, useMemo, useState } from "react";
import { FileSpreadsheet, FileText, Filter } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { money, dateLabel, statusLabels } from "@/lib/utils";
import { Booking } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge, Empty, Spinner } from "@/components/ui/shared";
import { TrendChart } from "./lazy-charts";
type ReportBooking = Pick<Booking, "id" | "code" | "createdAt" | "status" | "total" | "package" | "event" | "user" | "payments">;
export function Reports() {
  const [rows, setRows] = useState<ReportBooking[]>([]); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [loading, setLoading] = useState(true); const [exporting, setExporting] = useState(false);
  async function load() { setLoading(true); try { if (from && to && from > to) throw new Error("Tanggal awal harus sebelum tanggal akhir."); setRows(await api<ReportBooking[]>(`/api/data/reports?from=${from}&to=${to}`)); } catch (e) { toast.error((e as Error).message); } finally { setLoading(false); } }
  useEffect(() => { let mounted = true; api<ReportBooking[]>("/api/data/reports").then(data => { if (mounted) setRows(data); }).catch(e => toast.error(e.message)).finally(() => { if (mounted) setLoading(false); }); return () => { mounted = false; }; }, []);
  const revenue = rows.reduce((s, b) => s + b.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0), 0);
  const packageRows = useMemo(() => { const counts = new Map<string, { name: string; bookings: number; revenue: number }>(); for (const b of rows) { const previous = counts.get(b.package.name) || { name: b.package.name, bookings: 0, revenue: 0 }; previous.bookings++; previous.revenue += b.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0); counts.set(b.package.name, previous); } return [...counts.values()].sort((a, b) => b.bookings - a.bookings); }, [rows]);
  const monthly = useMemo(() => { const buckets = new Map<string, { month: string; bookings: number; revenue: number }>(); for (const b of rows) { const date = new Date(b.createdAt); const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; const bucket = buckets.get(key) || { month: date.toLocaleDateString("id-ID", { month: "short", year: "2-digit" }), bookings: 0, revenue: 0 }; bucket.bookings++; bucket.revenue += b.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0); buckets.set(key, bucket); } return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, value]) => value); }, [rows]);
  async function exportExcel() {
    setExporting(true); try {
      const ExcelJS = await import("exceljs"); const workbook = new ExcelJS.Workbook(); workbook.creator = "Arsanala Project";
      const addSheet = (name: string, headers: string[], data: (string | number)[][]) => { const sheet = workbook.addWorksheet(name); sheet.addRow(headers); sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } }; sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F3D3E" } }; sheet.addRows(data); sheet.columns.forEach(c => { c.width = 26; }); sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } }; };
      addSheet("Booking", ["Kode", "Pelanggan", "Email", "Pasangan", "Paket", "Tanggal Acara", "Status", "Total", "Dibayar", "Sisa"], rows.map(b => { const paid = b.payments.filter(p => p.status === "VERIFIED").reduce((s, p) => s + Number(p.amount), 0); return [b.code, b.user.name, b.user.email, b.event.coupleName, b.package.name, dateLabel(b.event.date), statusLabels[b.status], Number(b.total), paid, Number(b.total) - paid]; }));
      addSheet("Pembayaran", ["Booking", "Tanggal", "Nominal", "Status", "Catatan"], rows.flatMap(b => b.payments.map(p => [b.code, dateLabel(p.createdAt), Number(p.amount), statusLabels[p.status], p.note])));
      addSheet("Paket Populer", ["Paket", "Jumlah Booking", "Pendapatan Terverifikasi"], packageRows.map(p => [p.name, p.bookings, p.revenue]));
      addSheet("Performa Bulanan", ["Bulan Booking", "Jumlah Booking", "Pendapatan Booking Terkait"], monthly.map(m => [m.month, m.bookings, m.revenue]));
      const customerMap = new Map(rows.map(b => [b.user.id, b.user]));
      addSheet("Pelanggan", ["Nama", "Email", "Jumlah Booking"], [...customerMap.values()].map(u => [u.name, u.email, rows.filter(b => b.user.id === u.id).length]));
      const buffer = await workbook.xlsx.writeBuffer(); const url = URL.createObjectURL(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); const a = document.createElement("a"); a.href = url; a.download = `arsanala-laporan-${new Date().toISOString().slice(0, 10)}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); toast.success("Laporan Excel berhasil diekspor.");
    } catch (e) { toast.error((e as Error).message); } finally { setExporting(false); }
  }
  async function exportPDF() {
    setExporting(true); try { const { jsPDF } = await import("jspdf"); const doc = new jsPDF(); let y = 25;
      const line = (text: string, size = 10) => { doc.setFontSize(size); const lines = doc.splitTextToSize(text, 172) as string[]; for (const l of lines) { if (y > 274) { doc.addPage(); y = 22; } doc.text(l, 20, y); y += size > 12 ? 10 : 6; } };
      doc.setTextColor(15, 61, 62); line("ARSANALA PROJECT", 20); line("Laporan Pemesanan & Pendapatan", 14); line(`Periode booking: ${from || "Semua"} - ${to || "Sekarang"}`); line(`Total booking: ${rows.length} | Pelanggan: ${new Set(rows.map(b => b.user.id)).size}`); line(`Pendapatan terverifikasi: ${money(revenue)}`); y += 8;
      line("PAKET TERPOPULER", 13); packageRows.forEach(p => line(`${p.name}: ${p.bookings} booking | ${money(p.revenue)}`)); y += 8;
      line("RINCIAN BOOKING", 13); rows.forEach(b => { line(`${b.code} | ${b.user.name} | ${statusLabels[b.status]}`); line(`${b.package.name} | ${dateLabel(b.event.date)} | ${money(b.total)}`); y += 4; });
      y += 8; line("RIWAYAT PEMBAYARAN", 13); rows.forEach(b => b.payments.forEach(p => line(`${b.code} | ${dateLabel(p.createdAt)} | ${money(p.amount)} | ${statusLabels[p.status]}`)));
      y += 8; line("PERFORMA BULANAN BERDASARKAN TANGGAL BOOKING", 13); monthly.forEach(m => line(`${m.month} | ${m.bookings} booking | ${money(m.revenue)}`));
      y += 8; line("PELANGGAN", 13); [...new Map(rows.map(b => [b.user.id, b.user])).values()].forEach(u => line(`${u.name} | ${u.email}`));
      doc.save(`arsanala-laporan-${new Date().toISOString().slice(0, 10)}.pdf`); toast.success("Laporan PDF berhasil diekspor.");
    } catch (e) { toast.error((e as Error).message); } finally { setExporting(false); }
  }
  return <><div className="dashboard-heading"><div><h2>Laporan & Analitik</h2><p>Ringkasan performa berdasarkan tanggal pembuatan booking.</p></div></div><section className="panel"><div className="report-filters"><div className="form-field"><label htmlFor="reportFrom">Dari tanggal</label><input id="reportFrom" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div><div className="form-field"><label htmlFor="reportTo">Sampai tanggal</label><input id="reportTo" type="date" value={to} onChange={e => setTo(e.target.value)} /></div><Button disabled={loading} onClick={load}>{loading ? <Spinner /> : <Filter size={15} />}Terapkan</Button><Button variant="outline" disabled={exporting || loading || !rows.length} onClick={exportExcel}><FileSpreadsheet size={15} />Excel</Button><Button variant="outline" disabled={exporting || loading || !rows.length} onClick={exportPDF}><FileText size={15} />PDF</Button></div><div className="budget-overview"><div><p>Total Booking</p><strong>{rows.length}</strong></div><div><p>Total Pelanggan</p><strong>{new Set(rows.map(b => b.user.id)).size}</strong></div><div><p>Pendapatan Terverifikasi</p><strong>{money(revenue)}</strong></div></div><p className="form-hint mb-5">Pendapatan mencakup pembayaran terverifikasi untuk booking dalam periode terpilih. Maksimal 10.000 booking per ekspor.</p></section><div className="dashboard-grid mt-5"><section className="panel"><div className="panel-header"><h2>Performa Booking Bulanan</h2></div><TrendChart data={monthly} /></section><section className="panel"><div className="panel-header"><h2>Paket Terpopuler</h2></div>{packageRows.map(p => <div className="event-row" key={p.name}><div className="event-info"><h3>{p.name}</h3><p>{money(p.revenue)} terverifikasi</p></div><Badge>{p.bookings} booking</Badge></div>)}</section></div><section className="panel mt-5"><div className="panel-header"><h2>Rincian Pemesanan</h2></div>{rows.length ? <DataTable rows={rows} columns={[
        { label: "Booking", render: b => b.code },
        { label: "Pelanggan", render: b => b.user.name },
        { label: "Paket", render: b => b.package.name },
        { label: "Tanggal", render: b => dateLabel(b.createdAt) },
        { label: "Total", render: b => money(b.total) },
        { label: "Status", render: b => <Badge status={b.status} /> },
      ]} /> : <Empty title={loading ? "Memuat laporan..." : "Tidak ada booking pada periode ini"} />}</section></>;
}
