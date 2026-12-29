"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import styles from "./photo-gallery.module.css";

type Photo = { id: string; image: string; title: string; description: string; location: string; demo: boolean };

export function PhotoGallery({ photos, collage = false }: { photos: Photo[]; collage?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [direction, setDirection] = useState(0);
  const photo = selected === null ? null : photos[selected];

  function move(offset: number) {
    if (photos.length < 2) return;
    setDirection(offset);
    setSelected(current => current === null ? null : (current + offset + photos.length) % photos.length);
  }

  function expand(dialog: HTMLElement) {
    if (!trigger.current || !dialog.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = trigger.current.getBoundingClientRect();
    const to = dialog.getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    const zoom = Math.min(1, from.width / to.width, from.height / to.height);
    dialog.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, opacity: .45 },
      { transform: "none", opacity: 1 },
    ], { duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)" });
  }

  if (!photos.length) return <p>Dokumentasi akan segera hadir.</p>;

  return (
    <>
      <div className={collage ? styles.collage : styles.gallery}>
        {photos.map((item, index) => (
          <button
            type="button"
            className={styles.item}
            key={item.id}
            onClick={event => { trigger.current = event.currentTarget; setDirection(0); setSelected(index); }}
            aria-label={`Lihat foto ${item.title}`}
            aria-haspopup="dialog"
          >
            <img src={item.image} alt="" loading="lazy" decoding="async" />
            {item.demo && !collage && <span className={styles.inspiration}>Inspirasi</span>}
            {!collage && <span className={styles.expand}><Expand size={17} aria-hidden="true" /></span>}
          </button>
        ))}
      </div>
      <Dialog open={photo != null} onOpenChange={open => { if (!open) setSelected(null); }}>
        <DialogContent
          className={styles.dialog}
          data-photo-viewer=""
          onOpenAutoFocus={event => expand(event.target as HTMLElement)}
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
              <div className={styles.stage}
                onTouchStart={event => {
                  const first = event.touches[0];
                  touch.current = event.touches.length === 1 && first ? { x: first.clientX, y: first.clientY } : null;
                }}
                onTouchCancel={() => { touch.current = null; }}
                onTouchEnd={event => {
                  const start = touch.current;
                  touch.current = null;
                  if (!start || !event.changedTouches.length) return;
                  const end = event.changedTouches[0];
                  const dx = end.clientX - start.x;
                  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.5) {
                    move(dx < 0 ? 1 : -1);
                  }
                }}
              >
                <img key={photo.id} data-direction={direction} className={styles.fullPhoto} src={photo.image} alt={photo.title} />
              </div>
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
