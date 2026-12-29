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
    let rect: DOMRect | null = null;
    let rafId = 0;
    let nextX = 0;
    let nextY = 0;

    function measure() {
      rect = hero.getBoundingClientRect();
    }
    function apply() {
      rafId = 0;
      backdrop.style.translate = `${nextX * 1.8}% ${nextY * 1.8}%`;
    }
    function move(event: PointerEvent) {
      if (!finePointer.matches || event.pointerType !== "mouse") return;
      if (!rect) measure();
      const { left, top, width, height } = rect!;
      nextX = .5 - (event.clientX - left) / width;
      nextY = .5 - (event.clientY - top) / height;
      if (!rafId) rafId = window.requestAnimationFrame(apply);
    }
    function reset() {
      rect = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      backdrop.style.removeProperty("translate");
    }
    hero.addEventListener("pointerenter", measure, { passive: true });
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset, { passive: true });
    window.addEventListener("resize", reset, { passive: true });
    finePointer.addEventListener("change", reset);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      hero.removeEventListener("pointerenter", measure);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      window.removeEventListener("resize", reset);
      finePointer.removeEventListener("change", reset);
    };
  }, []);

  return <div ref={layer} className={styles.backdrop}>{children}</div>;
}
