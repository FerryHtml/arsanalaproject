"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./home.module.css";

export function HomeScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = root.current!;
    // Content stays visible without JS, on history restore and for deep links.
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (entry.boundingClientRect.top > window.innerHeight * .6) {
          entry.target.setAttribute("data-arrived", "");
        }
      }
    }, { rootMargin: "0px 0px 24px" });
    page.querySelectorAll("[data-reveal]").forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return <div className={styles.home} ref={root}>{children}</div>;
}

export function HeroBackdrop({ children }: { children: ReactNode }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = layer.current!;
    const hero = backdrop.parentElement!;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    function move(event: PointerEvent) {
      if (!finePointer.matches || event.pointerType !== "mouse") return;
      const { left, top, width, height } = hero.getBoundingClientRect();
      const x = .5 - (event.clientX - left) / width;
      const y = .5 - (event.clientY - top) / height;
      backdrop.style.translate = `${x * 1.8}% ${y * 1.8}%`;
    }
    function reset() { backdrop.style.removeProperty("translate"); }
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    finePointer.addEventListener("change", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      finePointer.removeEventListener("change", reset);
    };
  }, []);

  return <div ref={layer} className={styles.backdrop}>{children}</div>;
}
