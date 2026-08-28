"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scrollToTopNow, setLenis } from "@/lib/lenis";

/**
 * Lenis-driven smooth scrolling. Lenis scrolls the window for real, so
 * motion's useScroll and IntersectionObserver keep working untouched — which
 * is what lets every pinned and horizontal section on this site be built on
 * plain scroll progress. Disabled entirely under prefers-reduced-motion.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  // Every route starts at the top. This lives here rather than being left to
  // Next because Lenis outlives the navigation and would otherwise carry the
  // previous page's offset (and its in-flight fling) straight onto the new
  // one. A hash in the URL is a deliberate deep link, so leave that alone.
  useEffect(() => {
    if (window.location.hash) return;
    scrollToTopNow();
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });
    setLenis(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    // Route in-page anchors through Lenis so they ease instead of jumping.
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("a");
      if (!el) return;
      const href = el.getAttribute("href");
      if (!href || !href.startsWith("#") || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -80, duration: 1.2 });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
