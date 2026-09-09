"use client";

import { useReducedMotion, useScroll } from "motion/react";
import { useEffect, useRef } from "react";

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
      const k = 1 - Math.pow(1 - Math.min(tighten, 1), 2);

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

          const edge = Math.sin(q * Math.PI);

          const swing =
            Math.sin(q * Math.PI * 2 * s.frequency + s.phase + t * s.speed) *
            s.amplitude *
            h *
            edge;

          let y = midY + (s.offset * h + swing) * (1 - k * 0.92);

          if (p.on) {
            const dx = x - p.x;
            const dy = y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < RADIUS && dist > 0.001) {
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

    const repaint = () => {
      resize();
      if (reduced) draw(0);
    };
    resize();
    const ro = new ResizeObserver(repaint);
    ro.observe(wrap);

    if (reduced) {
      draw(0);
      return () => ro.disconnect();
    }

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.current.tx = e.clientX - rect.left;
      pointer.current.ty = e.clientY - rect.top;
      if (!pointer.current.on) {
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
