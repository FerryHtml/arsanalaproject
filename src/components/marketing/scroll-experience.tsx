"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollExperience({ children, className }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const title = element.querySelector("h1");
      if (title) gsap.from(title, { y: 42, opacity: 0, duration: 1.4, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("section h2", element).forEach(heading => {
        gsap.from(heading, { y: 32, opacity: 0, duration: 0.9, ease: "power2.out", scrollTrigger: { trigger: heading, start: "top 88%", once: true } });
      });
      const hero = element.querySelector<HTMLElement>('[data-parallax="hero"]');
      const story = element.querySelector<HTMLElement>('[data-parallax="story"]');
      const interlude = element.querySelector<HTMLElement>('[data-parallax="interlude"]');
      if (hero) gsap.to(hero, { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero.parentElement, start: "top top", end: "bottom top", scrub: true } });
      if (story) gsap.fromTo(story, { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: story.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      if (interlude) gsap.fromTo(interlude, { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: "none", scrollTrigger: { trigger: interlude.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    media.add("(min-width: 801px) and (prefers-reduced-motion: no-preference)", () => {
      const section = element.querySelector<HTMLElement>("[data-horizontal]");
      const viewport = element.querySelector<HTMLElement>("[data-horizontal-viewport]");
      const track = element.querySelector<HTMLElement>("[data-horizontal-track]");
      if (!section || !viewport || !track) return;
      section.dataset.enhanced = "true";
      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      const animation = gsap.to(track, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: section, start: "center center", end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
      const onFocus = (event: FocusEvent) => {
        const item = (event.target as HTMLElement).closest<HTMLElement>("a");
        const trigger = animation.scrollTrigger;
        if (!item || !trigger || !track.contains(item) || !distance()) return;
        const position = Math.max(0, Math.min(distance(), item.offsetLeft - viewport.clientWidth / 2 + item.offsetWidth / 2));
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * position / distance(), behavior: "smooth" });
      };
      track.addEventListener("focusin", onFocus);
      return () => { delete section.dataset.enhanced; track.removeEventListener("focusin", onFocus); };
    });
    const refresh = () => ScrollTrigger.refresh();
    element.querySelectorAll("img").forEach(img => img.addEventListener("load", refresh));
    return () => { element.querySelectorAll("img").forEach(img => img.removeEventListener("load", refresh)); media.revert(); };
  }, []);
  return <div ref={root} className={className}>{children}</div>;
}
