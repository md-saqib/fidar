"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/useTheme";

/**
 * The room the section is read in: one full-frame fragment shader, and nothing
 * else.
 *
 * Deliberately flat. There is no geometry here, no camera and no library — a
 * single quad covering the canvas and one shader deciding the colour of every
 * pixel on it. That is the whole point: what this section needed was ground
 * for the drawing to sit on, and every attempt to make that ground an *object*
 * produced a tangle competing with the figure in front of it.
 *
 * What it does is drift. Four soft fields of brand colour move on their own
 * slow clocks, one of them carrying the plane currently being read, so the
 * room changes hue as the section is scrolled without anything in it appearing
 * to move. Underneath is a fine ruled grid, faded away from the centre, which
 * gives the wash something to be measured against — a lit surface rather than
 * a gradient.
 *
 * It costs one draw call and no allocations per frame, it stops the moment it
 * leaves the viewport, and a reduced-motion visitor gets a single still frame
 * of exactly the same image.
 */

const VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec2  uRes;
  uniform float uTime;
  uniform float uPaper;
  uniform vec3  uA;
  uniform vec3  uB;
  uniform vec3  uAccent;
  uniform float uDepth;
  varying vec2  vUv;

  /** a soft field falling off from a point, in aspect-corrected space */
  float field(vec2 p, vec2 c, float r) {
    float d = length(p - c) / r;
    return exp(-d * d * 1.7);
  }

  void main() {
    vec2 p = vUv;
    p.x *= uRes.x / max(uRes.y, 1.0);
    float ar = uRes.x / max(uRes.y, 1.0);

    float t = uTime;

    // Four fields on incommensurable periods, so the room never repeats a
    // state you have already seen. The accent one is bound to the reading
    // position rather than to the clock, which is what makes the room belong
    // to the plane being read instead of merely being pretty behind it.
    float f1 = field(p, vec2(ar * (0.24 + 0.05 * sin(t * 0.11)), 0.30 + 0.04 * cos(t * 0.09)), 0.62);
    float f2 = field(p, vec2(ar * (0.78 + 0.04 * cos(t * 0.07)), 0.68 + 0.05 * sin(t * 0.13)), 0.70);
    float f3 = field(p, vec2(ar * (0.52 + 0.07 * sin(t * 0.05)), 0.14 + 0.03 * cos(t * 0.10)), 0.48);
    float fa = field(p, vec2(ar * (0.62 + 0.10 * sin(t * 0.06)), mix(0.78, 0.26, uDepth)), 0.66);

    vec3 col = uA * f1 + uB * f2 + uA * f3 * 0.6 + uAccent * fa * 1.15;
    float a = (f1 * 0.5 + f2 * 0.5 + f3 * 0.3 + fa * 0.75);

    // ---- the ruled ground ----
    // A grid this faint is not decoration: it is what stops the wash reading
    // as a blurred photograph. It is scaled in pixels rather than in uv, so it
    // stays the same physical size at every viewport.
    vec2 g = vUv * uRes / 132.0;
    vec2 gd = abs(fract(g) - 0.5) / fwidth(g);
    float grid = 1.0 - min(min(gd.x, gd.y), 1.0);
    float vignette = 1.0 - smoothstep(0.15, 0.95, length(vUv - vec2(0.5, 0.46)) * 1.4);
    a += grid * 0.055 * vignette;
    col += uA * grid * 0.04 * vignette;

    // On paper the same wash has to be a stain rather than a light, so it is
    // carried at roughly a third of the strength and never allowed to darken
    // past the page.
    a *= mix(0.5, 0.34, uPaper);
    gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
  }
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** the ramp, read off the design tokens rather than repeated here */
function rampColour(css: CSSStyleDeclaration, i: number): [number, number, number] {
  const hex = css.getPropertyValue(`--brand-${i + 1}`).trim() || "#a95cff";
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function PlaneField({
  /** which stop on the ramp the room is currently tinted toward */
  accent,
  /** the section's own 0→1, read every frame — never a React re-render */
  progressRef,
  className = "",
}: {
  accent: number;
  progressRef: React.RefObject<number>;
  className?: string;
}) {
  const hostRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef(accent);
  accentRef.current = accent;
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

    // `fwidth` is an extension in WebGL 1, and the grid is drawn with it. Its
    // absence is not fatal — the shader still compiles and the grid simply
    // aliases — so it is asked for and not checked.
    gl.getExtension("OES_standard_derivatives");

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(
      gl,
      gl.FRAGMENT_SHADER,
      `#extension GL_OES_standard_derivatives : enable\n${FRAG}`,
    );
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
      a: gl.getUniformLocation(program, "uA"),
      b: gl.getUniformLocation(program, "uB"),
      accent: gl.getUniformLocation(program, "uAccent"),
      depth: gl.getUniformLocation(program, "uDepth"),
    };

    const css = getComputedStyle(document.documentElement);
    const ramp = [0, 1, 2, 3, 4].map((i) => rampColour(css, i));
    gl.uniform3fv(u.a, ramp[0]);
    gl.uniform3fv(u.b, ramp[2]);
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
      rootMargin: "150px",
    });
    io.observe(canvas);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // eased rather than snapped, so the room changes hue over the handover
    // instead of at it
    const tint: [number, number, number] = [...ramp[0]];
    let depth = 0;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const want = ramp[accentRef.current % ramp.length];
      const k = reduced ? 1 : 0.045;
      for (let i = 0; i < 3; i++) tint[i] += (want[i] - tint[i]) * k;
      depth += ((progressRef.current ?? 0) - depth) * (reduced ? 1 : 0.06);

      gl.uniform3fv(u.accent, tint);
      gl.uniform1f(u.depth, depth);
      gl.uniform1f(u.time, reduced ? 8 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduced) {
      // one still frame of the same image, and no loop at all
      resize();
      draw(start);
    } else {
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
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // Rebuilt on a theme change, because the wash's strength is compiled into
    // the draw rather than read from a variable. Scroll and selection reach
    // the loop through refs, so neither costs a render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper, progressRef]);

  return <canvas ref={hostRef} aria-hidden className={className} />;
}
