"use client";

import { useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * The brand metaphor, drawn — and pushed around by the pointer.
 *
 * Two families of strands, indigo (human) and orange (agent), braid through
 * each other on a slow time loop. As the hero scrolls away, `tighten` runs
 * 0→1: the strands lose amplitude and converge on the centre line, resolving
 * from two weaves into a single cord. That is the whole Fidar story in one
 * gesture, so it earns the canvas.
 *
 * The pointer displaces the field. Every sample point within `RADIUS` of the
 * cursor is pushed away from it on a smooth falloff, so the weave parts around
 * the pointer and settles back as it leaves — the threads behave like a
 * physical fabric being touched rather than a video playing underneath.
 *
 * Cost control, in order of importance:
 *  - the rAF loop is stopped by an IntersectionObserver the moment the canvas
 *    leaves the viewport, so it never burns frames behind later sections;
 *  - scroll progress and pointer position are read from refs and MotionValues
 *    inside the loop, so neither scrolling nor moving the mouse renders React;
 *  - the backing store is capped at 2x DPR, which is the difference between
 *    smooth and not on a high-density laptop screen.
 */

/** how far the cursor's influence reaches, in px */
const RADIUS = 240;
/** how hard it pushes at the centre of that radius, in px */
const STRENGTH = 58;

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
        width: i === 0 ? 1.6 : 1,
        alpha: i === 0 ? 0.8 : 0.34 - i * 0.06,
      });
    }
  });

  return strands;
}

export default function ThreadWeave({
  className = "",
  /** multiplies every strand's alpha — lets a section dial the weave back */
  intensity = 1,
}: {
  className?: string;
  intensity?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  // Pointer state lives in refs: the draw loop reads it every frame, and
  // routing it through state would re-render React on every mouse move.
  const pointer = useRef({ x: -9999, y: -9999, tx: -9999, ty: -9999, on: false });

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

    const draw = (t: number) => {
      const tighten = scrollYProgress.get();
      // ease the collapse so most of the tightening happens early, while the
      // hero is still on screen and the change is actually visible
      const k = 1 - Math.pow(1 - Math.min(tighten, 1), 2);

      // chase the real cursor rather than snapping to it, so the fabric has
      // weight and keeps moving for a moment after the pointer stops
      const p = pointer.current;
      p.x += (p.tx - p.x) * 0.12;
      p.y += (p.ty - p.y) * 0.12;

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";

      const midY = h * 0.5;
      const steps = Math.max(64, Math.floor(w / 9));

      for (const s of strands) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const q = i / steps;
          let x = q * w;

          // the weave fades out at both edges so strands never terminate on a
          // hard vertical line
          const edge = Math.sin(q * Math.PI);

          const swing =
            Math.sin(q * Math.PI * 2 * s.frequency + s.phase + t * s.speed) *
            s.amplitude *
            h *
            edge;

          // (1 - k) collapses both the swing and the resting offset, so the
          // strands converge on one cord rather than merely flattening
          let y = midY + (s.offset * h + swing) * (1 - k * 0.92);

          if (p.on) {
            const dx = x - p.x;
            const dy = y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < RADIUS && dist > 0.001) {
              // cosine falloff: full push at the cursor, nothing at the rim,
              // and no seam where the influence ends
              const fall = 0.5 + 0.5 * Math.cos((dist / RADIUS) * Math.PI);
              const push = (fall * fall * STRENGTH) / dist;
              x += dx * push;
              y += dy * push;
            }
          }

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        // brightening as they tighten sells the two threads becoming one
        ctx.strokeStyle = `rgba(${s.color}, ${s.alpha * intensity * (0.55 + k * 0.45)})`;
        ctx.lineWidth = s.width;
        ctx.shadowColor = `rgba(${s.color}, ${0.4 * intensity})`;
        ctx.shadowBlur = 10 + k * 14;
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
    resize();
    const ro = new ResizeObserver(repaint);
    ro.observe(wrap);

    // A still frame under reduced motion: the weave is part of the brand, so
    // it is drawn once rather than removed entirely, and the pointer never
    // disturbs it.
    if (reduced) {
      draw(0);
      return () => ro.disconnect();
    }

    // Pointer is tracked on the window, not the canvas: the canvas sits behind
    // the hero copy and is pointer-events:none, so it would never see a move.
    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.current.tx = e.clientX - rect.left;
      pointer.current.ty = e.clientY - rect.top;
      if (!pointer.current.on) {
        // first sighting: start from the cursor rather than easing in from
        // the far corner, which would drag a visible wave across the canvas
        pointer.current.x = pointer.current.tx;
        pointer.current.y = pointer.current.ty;
        pointer.current.on = true;
      }
    };
    const onLeave = () => {
      pointer.current.on = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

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
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      ro.disconnect();
    };
  }, [reduced, scrollYProgress, intensity]);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
