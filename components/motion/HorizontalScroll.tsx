"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { usePinnedMotion } from "@/lib/useMediaQuery";

/**
 * Pins a section and drags a horizontal track across it as you scroll down.
 *
 * The travel distance is measured from the track itself rather than assumed,
 * so the last card always lands flush against the right edge no matter how
 * many children are passed or how the type wraps at a given width. It is
 * re-measured on resize via ResizeObserver.
 *
 * Below that gate — a phone, or reduced motion — it degrades to a swipeable
 * overflow-x strip — the content stays reachable without the pin.
 */
export default function HorizontalScroll({
  children,
  className = "",
  trackClassName = "",
}: {
  children: React.ReactNode;
  className?: string;
  trackClassName?: string;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pinned = usePinnedMotion();
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !pinned) return;

    const measure = () => {
      // how far the track has to travel for its right edge to meet the
      // viewport's right edge
      setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // A spring here is what stops the track from feeling glued to the wheel;
  // Lenis already eased the input, this eases the response.
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.0005,
  });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  if (!pinned) {
    // A real swipe strip, not a broken pin: snap points give the same
    // one-link-at-a-time reading the pinned track gives on a laptop.
    return (
      <section className={className}>
        <div
          className={`flex snap-x snap-mandatory overflow-x-auto scrollbar-none ${trackClassName}`}
        >
          {children}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      // the pin lasts exactly as long as the horizontal travel, plus a screen
      // to enter and settle on
      style={{ height: `calc(100svh + ${distance}px)` }}
      className={`relative ${className}`}
    >
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <motion.div ref={trackRef} style={{ x }} className={`flex will-change-transform ${trackClassName}`}>
          {children}
        </motion.div>
      </div>
    </section>
  );
}
