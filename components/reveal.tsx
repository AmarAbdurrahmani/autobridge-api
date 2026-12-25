"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades cards and section titles in while the visitor scrolls. The page is sent fully visible and only
 * what is still below the screen gets hidden here, so nothing is lost without JavaScript.
 */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("main .glass, main [data-reveal]")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    const show = (el: HTMLElement) => delete el.dataset.wait;
    const observer = new IntersectionObserver((entries) => {
      // Also true for what a jump link has skipped over.
      const seen = entries.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0);
      seen.forEach(({ target }, i) => {
        observer.unobserve(target);
        show(target as HTMLElement);
        target.animate([{ opacity: 0, translate: "0 16px" }, { opacity: 1, translate: "0 0" }], { duration: 500, delay: Math.min(i, 5) * 70, easing: "ease-out", fill: "backwards" });
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    waiting.forEach((el) => { el.dataset.wait = ""; observer.observe(el); });
    return () => { observer.disconnect(); waiting.forEach(show); };
  }, [path]);
  return null;
}
