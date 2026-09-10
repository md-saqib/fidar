"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/useTheme";

/** one big triangle — vUv lands in NDC, so shaders think in -1..1 */
const VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

/** every shader gets these, so the fragment source can open straight into main() */
export const PREAMBLE = /* glsl */ `
  precision highp float;

  uniform vec2  uRes;
  uniform float uTime;
  /** 1 on the light theme — the same values become pigment rather than light */
  uniform float uPaper;
  /** whatever the caller is scrubbing: a scroll position or a looping phase */
  uniform float uProgress;
  uniform vec2  uPointer;
  /** which scene the caller wants drawn — scenes branch on this, not on progress */
  uniform float uMode;
  /** the brand ramp, read off the design tokens rather than hard-coded */
  uniform vec3  uRamp[5];

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * valueNoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  /** the ramp as one continuous gradient, sampled 0..1 */
  vec3 ramp(float t) {
    t = clamp(t, 0.0, 1.0) * 4.0;
    if (t < 1.0) return mix(uRamp[0], uRamp[1], t);
    if (t < 2.0) return mix(uRamp[1], uRamp[2], t - 1.0);
    if (t < 3.0) return mix(uRamp[2], uRamp[3], t - 2.0);
    return mix(uRamp[3], uRamp[4], t - 3.0);
  }
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (process.env.NODE_ENV !== "production") {
      const kind = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
      // a null log means the context went away rather than the source being bad
      const log = gl.getShaderInfoLog(shader) || "(driver returned no log)";
      const lost = gl.isContextLost() ? " - context lost" : "";
      const listing = src
        .split("\n")
        .map((line, i) => String(i + 1).padStart(3) + " | " + line)
        .join("\n");
      console.error(
        "[ShaderCanvas] " + kind + " shader failed" + lost + "\n" + log + "\n" + listing,
      );
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function rampColour(css: CSSStyleDeclaration, i: number): [number, number, number] {
  const hex = css.getPropertyValue(`--brand-${i + 1}`).trim() || "#a95cff";
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function ShaderCanvas({
  frag,
  progressRef,
  modeRef,
  pointer = true,
  /** where the still frame sits, for anyone who asked not to see motion */
  staticProgress = 0.72,
  className = "",
}: {
  /** fragment source; PREAMBLE is prepended, so start at your own helpers */
  frag: string;
  /** read every frame, never through React — a scroll position or a phase */
  progressRef?: React.RefObject<number>;
  /** the scene index, likewise read every frame */
  modeRef?: React.RefObject<number>;
  pointer?: boolean;
  staticProgress?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLCanvasElement>(null);
  const paper = useTheme() === "light";

  useEffect(() => {
    const canvas = hostRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, `${PREAMBLE}\n${frag}`);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      time: gl.getUniformLocation(program, "uTime"),
      paper: gl.getUniformLocation(program, "uPaper"),
      progress: gl.getUniformLocation(program, "uProgress"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      mode: gl.getUniformLocation(program, "uMode"),
      ramp: gl.getUniformLocation(program, "uRamp[0]"),
    };

    const css = getComputedStyle(document.documentElement);
    const flat = new Float32Array(15);
    for (let i = 0; i < 5; i += 1) {
      const c = rampColour(css, i);
      flat[i * 3] = c[0];
      flat[i * 3 + 1] = c[1];
      flat[i * 3 + 2] = c[2];
    }
    gl.uniform3fv(u.ramp, flat);
    gl.uniform1f(u.paper, paper ? 1 : 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const dpr = () => Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr()));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr()));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.res, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), {
      rootMargin: "160px",
    });
    io.observe(canvas);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // the pointer is eased so the field leans toward the cursor rather than snapping
    const want = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      want.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      want.y = 1 - ((e.clientY - r.top) / r.height) * 2;
    };
    const onLeave = () => {
      want.x = 0;
      want.y = 0;
    };
    if (pointer && !reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    const start = performance.now();

    const draw = (now: number) => {
      at.x += (want.x - at.x) * 0.06;
      at.y += (want.y - at.y) * 0.06;
      gl.uniform2f(u.pointer, at.x, at.y);
      gl.uniform1f(u.progress, progressRef?.current ?? staticProgress);
      gl.uniform1f(u.mode, modeRef?.current ?? 0);
      gl.uniform1f(u.time, reduced ? 8 : (now - start) / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // always paint once, so a mis-firing observer can never leave it blank
    draw(start);

    let raf = 0;
    if (!reduced) {
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (!onScreen) return;
        draw(now);
      };
      raf = requestAnimationFrame(loop);
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [frag, paper, pointer, progressRef, modeRef, staticProgress]);

  return <canvas ref={hostRef} aria-hidden className={className} />;
}
