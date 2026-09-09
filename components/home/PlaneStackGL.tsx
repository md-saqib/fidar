"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/useTheme";

const VERT = /* glsl */ `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  #define N 4

  uniform vec2  uRes;
  uniform float uTime;
  /** 1 on the light theme: the same values become pigment rather than light */
  uniform float uPaper;
  uniform float uBias;
  /** panel angles, already sorted far-to-near on the CPU */
  uniform float uTheta[N];
  /** each panel's stop on the brand ramp, in the same sorted order */
  uniform vec3  uTint[N];
  /** how live each panel is, 0..1, same order */
  uniform float uLive[N];
  /** the ramp stop the core is currently burning */
  uniform vec3  uCore;

  varying vec2 vUv;

  /** carousel radius — how far back a panel swings as it turns away */
  const float RAD = 2.35;
  /** half-extent of a panel, and its corner radius */
  const vec2  HALF = vec2(0.60, 0.80);
  const float CORNER = 0.075;

  float roundedRect(vec2 p, vec2 h, float r) {
    vec2 q = abs(p) - h + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);

    vec2 ndc = vec2((vUv.x - uBias) * aspect, vUv.y);
    vec3 ro = vec3(0.0, 0.05, 3.05);
    vec3 rd = normalize(vec3(ndc * 0.62, -1.0));

    vec3  col = vec3(0.0);
    float alpha = 0.0;

    float cd = length(vec2(ndc.x, ndc.y - 0.02));
    float core = exp(-cd * cd * 5.5);
    float breathe = 0.86 + 0.14 * sin(uTime * 0.7);
    col += uCore * core * breathe * mix(1.15, 0.55, uPaper);
    alpha += core * mix(0.62, 0.30, uPaper);

    // a hard little centre, so the glow has a source rather than being fog
    float pip = exp(-cd * cd * 240.0);
    col += uCore * pip * mix(2.2, 1.1, uPaper);
    alpha += pip * 0.7;

    for (int i = 0; i < N; i++) {
      float th = uTheta[i];
      vec3  n  = vec3(sin(th), 0.0, cos(th));
      vec3  rt = vec3(cos(th), 0.0, -sin(th));
      vec3  c  = vec3(sin(th) * RAD, 0.0, cos(th) * RAD - RAD);

      float denom = dot(rd, n);
      if (abs(denom) < 0.02) continue;

      float t = dot(c - ro, n) / denom;
      if (t <= 0.0) continue;

      vec3  p = ro + rd * t;
      vec2  local = vec2(dot(p - c, rt), dot(p - c, vec3(0.0, 1.0, 0.0)));
      float d = roundedRect(local, HALF, CORNER);

      float aa = fwidth(d) * 1.2 + 0.0008;
      float inside = smoothstep(aa, -aa, d);
      if (inside < 0.001) continue;

      float rim = smoothstep(0.030, 0.0, abs(d));
      float live = uLive[i];
      float facing = abs(denom);
      // and how far back it has swung
      float depth = smoothstep(4.6, 2.6, t);

      float rule = smoothstep(0.86, 1.0, abs(sin(local.y * 46.0)));
      float weft = smoothstep(0.93, 1.0, abs(sin(local.x * 30.0)));
      float scanY = fract(uTime * 0.11 + th * 0.31) * 2.0 - 1.0;
      float sy = (local.y - scanY * 0.9) * 5.2;
      float scan = exp(-sy * sy);

      vec3 tint = uTint[i];
      vec3 panel =
          tint * (0.30 + 0.55 * live)
        + tint * rim * (1.25 + 1.35 * live)
        + tint * rule * (0.16 + 0.24 * live)
        + tint * weft * 0.10
        + tint * scan * (0.30 + 0.55 * live);

      float fill = (0.055 + 0.085 * live) * mix(0.45, 1.0, facing);
      float a = inside * (fill + rim * (0.35 + 0.45 * live) + scan * 0.10 * live);
      a *= mix(0.55, 1.0, depth);

      panel = mix(panel, tint * (0.55 + 0.9 * rim + 0.5 * live), uPaper);
      a = mix(a, inside * (0.030 + 0.045 * live) + rim * (0.55 + 0.35 * live), uPaper);

      // over, far to near — the sort happened on the CPU
      col = col * (1.0 - a) + panel * a;
      alpha = alpha * (1.0 - a) + a;
    }

    float vig = 1.0 - smoothstep(0.55, 1.35, length(ndc));
    alpha *= vig;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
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

/** how far apart the panels sit on the carousel, in radians */
const SPREAD = 0.72;

const PANELS = 4;

export default function PlaneStackGL({
  /** each plane's stop on the brand ramp, in the order they are read */
  ramps,
  /** the section's own 0→1, read every frame — never a React re-render */
  progressRef,
  /** where the object sits across the frame — see uBias. 0 is centred. */
  bias = 0,
  className = "",
}: {
  ramps: readonly number[];
  progressRef: React.RefObject<number>;
  bias?: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLCanvasElement>(null);
  const rampsRef = useRef(ramps);
  rampsRef.current = ramps;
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
      theta: gl.getUniformLocation(program, "uTheta[0]"),
      tint: gl.getUniformLocation(program, "uTint[0]"),
      live: gl.getUniformLocation(program, "uLive[0]"),
      core: gl.getUniformLocation(program, "uCore"),
      bias: gl.getUniformLocation(program, "uBias"),
    };

    const css = getComputedStyle(document.documentElement);
    const ramp = [0, 1, 2, 3, 4].map((i) => rampColour(css, i));
    gl.uniform1f(u.paper, paper ? 1 : 0);
    gl.uniform1f(u.bias, bias);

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

    const theta = new Float32Array(PANELS);
    const tint = new Float32Array(PANELS * 3);
    const live = new Float32Array(PANELS);
    const order = new Int32Array(PANELS);
    const coreTint: [number, number, number] = [...ramp[0]];

    /** eased, so the stack answers the scroll rather than snapping to it */
    let pos = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const n = PANELS;
      const want = (progressRef.current ?? 0) * n - 0.5;
      pos += (want - pos) * (reduced ? 1 : 0.09);

      for (let i = 0; i < n; i++) order[i] = i;
      for (let a = 1; a < n; a++) {
        const key = order[a];
        let b = a - 1;
        while (b >= 0 && Math.abs(order[b] - pos) < Math.abs(key - pos)) {
          order[b + 1] = order[b];
          b--;
        }
        order[b + 1] = key;
      }

      for (let s = 0; s < n; s++) {
        const i = order[s];
        theta[s] = (i - pos) * SPREAD;
        // 1 when square-on, falling away over roughly one neighbour
        live[s] = Math.max(0, 1 - Math.abs(i - pos) * 1.15);
        const c = ramp[(rampsRef.current[i] ?? i) % ramp.length];
        tint[s * 3] = c[0];
        tint[s * 3 + 1] = c[1];
        tint[s * 3 + 2] = c[2];
      }

      // the core burns whatever the nearest plane is, eased across handovers
      const near = Math.min(n - 1, Math.max(0, Math.round(pos)));
      const nearest = ramp[(rampsRef.current[near] ?? near) % ramp.length];
      const k = reduced ? 1 : 0.05;
      for (let i = 0; i < 3; i++) coreTint[i] += (nearest[i] - coreTint[i]) * k;

      gl.uniform1fv(u.theta, theta);
      gl.uniform3fv(u.tint, tint);
      gl.uniform1fv(u.live, live);
      gl.uniform3fv(u.core, coreTint);
      gl.uniform1f(u.time, reduced ? 6 : (now - start) / 1000);
      // the buffer is never implicitly cleared, so the wash would accumulate to opaque
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let raf = 0;
    if (reduced) {
      pos = (progressRef.current ?? 0) * PANELS - 0.5;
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
  }, [paper, bias, progressRef]);

  return <canvas ref={hostRef} aria-hidden className={className} />;
}
