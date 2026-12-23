"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/shared";
import { uploadFile } from "@/lib/client-api";
export type Field = { key: string; label: string; type?: "text" | "number" | "textarea" | "select" | "checkbox" | "date" | "datetime-local" | "image" | "features" | "email"; options?: { value: string; label: string }[]; optional?: boolean; full?: boolean; placeholder?: string };
export function EditDialog({ open, onOpenChange, title, description = "Lengkapi data berikut. Perubahan akan disimpan ke database.", fields, initial, onSave }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; fields: Field[]; initial?: Record<string, unknown>; onSave: (values: Record<string, unknown>) => Promise<void> }) {
  const { register, handleSubmit, reset, setValue, watch, formState: { isSubmitting } } = useForm<Record<string, unknown>>();
  const [error, setError] = useState(""); const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (!open) return;
    const values: Record<string, unknown> = {};
    fields.forEach(f => {
      const v = initial?.[f.key];
      if (f.type === "select") {
        // A status change may only offer the next states. Show the prompt in that case.
        values[f.key] = f.options?.some(option => option.value === v) ? v : "";
        return;
      }
      values[f.key] = f.type === "checkbox" ? Boolean(v) : f.type === "features" && Array.isArray(v) ? v.map(x => typeof x === "string" ? x : (x as { name: string }).name).join("\n") : f.type === "datetime-local" && v ? new Date(String(v)).toLocaleString("sv-SE").replace(" ", "T").slice(0, 16) : f.type === "date" && v ? String(v).slice(0, 10) : v ?? (f.type === "number" ? 0 : "");
    });
    reset(values); setError("");
  }, [open, initial, fields, reset]);
  async function submit(values: Record<string, unknown>) {
    setError("");
    try {
      const data: Record<string, unknown> = {};
      for (const field of fields) {
        const value = values[field.key];
        if (field.type === "number") data[field.key] = z.coerce.number().finite().min(0).parse(value);
        else if (field.type === "checkbox") data[field.key] = Boolean(value);
        else if (field.type === "features") data[field.key] = String(value || "").split("\n").map(s => s.trim()).filter(Boolean);
        else if (field.type === "date" || field.type === "datetime-local") data[field.key] = value ? new Date(String(value)).toISOString() : null;
        else data[field.key] = field.optional ? String(value || "") : z.string().trim().min(1, `${field.label} wajib diisi`).parse(value);
      }
      await onSave(data); onOpenChange(false);
    } catch (e) { setError(e instanceof z.ZodError ? e.issues[0].message : (e as Error).message); }
  }
  async function upload(file: File | undefined, key: string) { if (!file) return; setUploading(true); try { const url = await uploadFile(file, "image"); setValue(key, url); toast.success("Foto berhasil diunggah."); } catch (e) { toast.error((e as Error).message); } finally { setUploading(false); } }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogTitle>{title}</DialogTitle><DialogDescription className="dialog-description">{description}</DialogDescription>{error && <div className="error-banner" role="alert">{error}</div>}<form onSubmit={handleSubmit(submit)}><div className="form-grid">{fields.map(field => <div className={`form-field ${field.full || ["textarea", "image", "features"].includes(field.type || "") ? "full" : ""}`} key={field.key}><label htmlFor={`field-${field.key}`}>{field.label}{!field.optional && field.type !== "checkbox" ? " *" : ""}</label>{field.type === "select" ? <select id={`field-${field.key}`} required={!field.optional} {...register(field.key)}><option value="">Pilih {field.label.toLowerCase()}</option>{field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : field.type === "textarea" || field.type === "features" ? <textarea id={`field-${field.key}`} required={!field.optional} {...register(field.key)} placeholder={field.type === "features" ? "Satu fasilitas per baris" : field.placeholder} /> : field.type === "image" ? <><input id={`field-${field.key}`} required={!field.optional} {...register(field.key)} placeholder="/images/inspirasi-pelaminan.jpg atau unggah foto" /><input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Unggah foto" disabled={uploading} onChange={e => upload(e.target.files?.[0], field.key)} />{uploading && <span className="form-hint">Mengunggah foto...</span>}{watch(field.key) ? <img src={String(watch(field.key))} alt="Pratinjau" style={{ height: 100, width: "100%", borderRadius: 9 }} /> : null}</> : <input id={`field-${field.key}`} type={field.type || "text"} required={!field.optional && field.type !== "checkbox"} min={field.type === "number" ? 0 : undefined} maxLength={field.type === "text" ? 300 : undefined} {...register(field.key)} placeholder={field.placeholder} />}</div>)}</div><div className="form-actions"><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Batal</Button><Button type="submit" disabled={isSubmitting || uploading}>{isSubmitting && <Spinner />}Simpan Perubahan</Button></div></form></DialogContent></Dialog>;
}
