"use client";

import { useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * The brand metaphor, drawn.
 *
 * Two families of strands — indigo (human) and orange (agent) — braid through
 * each other on a slow time loop. As the hero scrolls away, `tighten` runs
 * 0→1: the strands lose amplitude and converge on the centre line, resolving
 * from two separate weaves into a single cord. That is the whole Fidar story
 * in one gesture, so it earns the canvas.
 *
 * Cost control, in order of importance:
 *  - the rAF loop is stopped by an IntersectionObserver the moment the canvas
 *    leaves the viewport, so it never burns frames behind later sections;
 *  - scroll progress is read off a MotionValue inside the loop rather than
 *    through state, so scrolling causes zero React renders;
 *  - the backing store is capped at 2x DPR, which is the difference between
 *    smooth and not on a high-density laptop screen.
 */

type Strand = {
  /** vertical offset of this strand's rest position, in fractions of height */
  offset: number;
  amplitude: number;
  frequency: number;
  phase: number;
  speed: number;
  color: string;
  width: number;
  alpha: number;
};

function buildStrands(): Strand[] {
  const strands: Strand[] = [];
  const families = [
    { color: "114, 116, 244", dir: 1 }, // --human
    { color: "255, 146, 87", dir: -1 }, // --agent
  ];

  families.forEach((family, fi) => {
    for (let i = 0; i < 4; i++) {
      strands.push({
        offset: family.dir * (0.045 + i * 0.035),
        // outer strands swing wider, so the weave has depth instead of
        // reading as four parallel copies of one line
        amplitude: 0.1 + i * 0.045,
        frequency: 1.15 + i * 0.22,
        phase: fi * Math.PI + i * 0.55,
        speed: 0.16 + i * 0.035,
        color: family.color,
        width: i === 0 ? 1.9 : 1.15,
        alpha: i === 0 ? 0.95 : 0.42 - i * 0.07,
      });
    }
  });

  return strands;
}

export default function ThreadWeave({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  // 0 while the hero is at rest, 1 once it has scrolled a full viewport away
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start start", "end start"],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const strands = buildStrands();
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = (t: number) => {
      const tighten = scrollYProgress.get();
      // ease the collapse so most of the tightening happens early, while the
      // hero is still on screen and the change is actually visible
      const k = 1 - Math.pow(1 - Math.min(tighten, 1), 2);

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";

      const midY = h * 0.5;
      const steps = Math.max(48, Math.floor(w / 12));

      for (const s of strands) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const p = i / steps;
          const x = p * w;

          // the weave fades out at both edges so strands never terminate on a
          // hard vertical line
          const edge = Math.sin(p * Math.PI);

          const swing =
            Math.sin(p * Math.PI * 2 * s.frequency + s.phase + t * s.speed) *
            s.amplitude *
            h *
            edge;

          // (1 - k) collapses both the swing and the resting offset, so the
          // strands converge on one cord rather than merely flattening
          const y = midY + (s.offset * h + swing) * (1 - k * 0.92);

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        // brightening as they tighten sells the two threads becoming one
        ctx.strokeStyle = `rgba(${s.color}, ${s.alpha * (0.55 + k * 0.45)})`;
        ctx.lineWidth = s.width;
        ctx.shadowColor = `rgba(${s.color}, 0.5)`;
        ctx.shadowBlur = 12 + k * 16;
        ctx.stroke();
      }

      ctx.shadowBlur = 0;
    };

    // Assigning canvas.width to resize the backing store also clears it, so
    // the observer has to repaint — not just re-measure. Under reduced motion
    // nothing else ever repaints, and a bare `resize` here left the canvas
    // permanently blank: ResizeObserver fires once on observe, wiping the
    // first frame immediately after it was drawn.
    const repaint = () => {
      resize();
      if (reduced) draw(0);
    };
    const ro = new ResizeObserver(repaint);
    ro.observe(wrap);

    // A still frame under reduced motion: the weave is part of the brand, so
    // it is drawn once rather than removed entirely.
    if (reduced) {
      draw(0);
      return () => ro.disconnect();
    }

    let frame = 0;
    let running = true;
    const loop = (ms: number) => {
      if (!running) return;
      draw(ms / 1000);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    // stop burning frames the moment the hero is off screen
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          frame = requestAnimationFrame(loop);
        } else if (!entry.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(frame);
        }
      },
      { threshold: 0 },
    );
    io.observe(wrap);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduced, scrollYProgress]);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
