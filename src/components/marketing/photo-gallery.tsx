"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import styles from "./photo-gallery.module.css";
type Photo = { id: string; image: string; title: string; description: string; location: string; demo: boolean };
export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const photo = selected === null ? null : photos[selected];
  if (!photos.length) return <p>Dokumentasi akan segera hadir.</p>;
  return <><div className={styles.gallery}>{photos.map((item, index) => <button type="button" className={styles.item} key={item.id} onClick={() => setSelected(index)} aria-label={`Lihat foto ${item.title}`}><img src={item.image} alt={item.title} loading="lazy" /><span><span>{item.demo ? "INSPIRASI" : "DOKUMENTASI ARSANALA"}<strong>{item.title}</strong></span><Expand size={18} /></span></button>)}</div><Dialog open={photo !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className={styles.dialog}><DialogTitle className={styles.srOnly}>{photo?.title || "Dokumentasi"}</DialogTitle><DialogDescription className={styles.srOnly}>Foto dokumentasi Arsanala Project</DialogDescription>{photo && <><img className={styles.fullPhoto} src={photo.image} alt={photo.title} /><div className={styles.dialogFooter}><div><small>{String((selected ?? 0) + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</small><strong>{photo.title}</strong></div><div><button type="button" aria-label="Foto sebelumnya" onClick={() => setSelected(((selected ?? 0) - 1 + photos.length) % photos.length)}><ArrowLeft size={20} /></button><button type="button" aria-label="Foto berikutnya" onClick={() => setSelected(((selected ?? 0) + 1) % photos.length)}><ArrowRight size={20} /></button></div></div></>}</DialogContent></Dialog></>;
}
