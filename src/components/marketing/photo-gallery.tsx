"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import styles from "./photo-gallery.module.css";

type Photo = { id: string; image: string; title: string; description: string; location: string; demo: boolean };

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const photo = selected === null ? null : photos[selected];

  function move(offset: number) {
    setSelected(current => current === null ? null : (current + offset + photos.length) % photos.length);
  }

  if (!photos.length) return <p>Dokumentasi akan segera hadir.</p>;

  return (
    <>
      <div className={styles.gallery}>
        {photos.map((item, index) => (
          <button
            type="button"
            className={styles.item}
            key={item.id}
            onClick={event => { trigger.current = event.currentTarget; setSelected(index); }}
            aria-label={`Lihat foto ${item.title}`}
            aria-haspopup="dialog"
          >
            <img src={item.image} alt="" loading="lazy" />
            {item.demo && <span className={styles.inspiration}>Inspirasi</span>}
            <span className={styles.expand}><Expand size={17} aria-hidden="true" /></span>
          </button>
        ))}
      </div>
      <Dialog open={photo != null} onOpenChange={open => { if (!open) setSelected(null); }}>
        <DialogContent
          className={styles.dialog}
          onCloseAutoFocus={event => { event.preventDefault(); trigger.current?.focus(); }}
          onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
        >
          <DialogTitle className={styles.dialogTitle}>{photo?.title ?? "Dokumentasi"}</DialogTitle>
          <DialogDescription className="sr-only">{photo?.description || "Galeri foto Arsanala"}</DialogDescription>
          {photo && (
            <>
              <img className={styles.fullPhoto} src={photo.image} alt={photo.title} />
              <div className={styles.dialogFooter}>
                <span aria-live="polite">Foto {(selected ?? 0) + 1} dari {photos.length}</span>
                {photos.length > 1 && (
                  <div className={styles.controls}>
                    <button type="button" aria-label="Foto sebelumnya" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
                    <button type="button" aria-label="Foto berikutnya" onClick={() => move(1)}><ArrowRight size={20} /></button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
