"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";

/** what each scene is showing, as the panel labels it */
export const SCENES = [
  { tag: "FOUNDATION", readout: "core integrity", value: "SEALED" },
  { tag: "SHELL ARRAY", readout: "layers online", value: "05 / 05" },
  { tag: "ARMOUR", readout: "strikes absorbed", value: "48,219" },
  { tag: "MESH", readout: "routes available", value: "REDUNDANT" },
  { tag: "ADAPTIVE", readout: "signature age", value: "LIVE" },
] as const;

/**
 * Small helpers, prepended per scene. Each scene ships as its own shader:
 * WebGL1 has to fully unroll these loops, and one program holding all five
 * blew past the driver's instruction limit and would not compile.
 */
const HELPERS = /* glsl */ `
  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  /** x: distance in from the cell edge, yz: the cell's own id */
  vec3 hexInfo(vec2 p) {
    vec2 s = vec2(1.0, 1.7320508);
    vec2 h = s * 0.5;
    vec2 a = mod(p, s) - h;
    vec2 b = mod(p - h, s) - h;
    float useA = step(dot(a, a), dot(b, b));
    vec2 g = mix(b, a, useA);
    vec2 id = mix(floor((p - h) / s) + 0.5, floor(p / s), useA);
    vec2 q = abs(g);
    return vec3(0.5 - max(dot(q, normalize(s)), q.x), id);
  }

  float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  /** one exit for every scene: vignette, then pigment rather than light on paper */
  vec4 finish(vec3 col, float a, float r) {
    a *= 1.0 - smoothstep(0.88, 1.35, r);
    col = mix(col, col * 0.82, uPaper);
    a *= mix(1.0, 0.88, uPaper);
    return vec4(col, clamp(a, 0.0, 1.0));
  }
`;

/** 01 · foundation: a crystal being cut */
const FOUNDATION = /* glsl */ `
  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);

    float r = length(uv);
    float a = atan(uv.y, uv.x) + uTime * 0.11 + uPointer.x * 0.3;
    float k = 6.2831853 / 6.0;
    float fa = abs(mod(a, k) - k * 0.5);
    vec2 q = vec2(cos(fa), sin(fa)) * r;

    float acc = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float R = 0.15 + fi * 0.125;
      float d = abs(max(q.x * 0.866 + q.y * 0.5, q.y) - R);
      float on = smoothstep(0.0, 0.35, fract(uTime * 0.13 + fi * 0.11));
      acc += smoothstep(0.014, 0.0, d) * (0.45 + 0.55 * on);
    }

    float strut = smoothstep(0.014, 0.0, fa * r) * smoothstep(0.78, 0.08, r);
    float core = exp(-r * r * 26.0);
    float spark = exp(-pow((r - fract(uTime * 0.3) * 0.8) * 22.0, 2.0)) * 0.6;

    vec3 col = ramp(clamp(r * 1.5, 0.0, 1.0)) * (acc * 0.9 + strut * 0.7 + spark * 0.8);
    col += ramp(0.05) * core * 1.9;
    gl_FragColor = finish(col, acc * 0.55 + strut * 0.4 + core * 0.8 + spark * 0.35, r);
  }
`;

/** 02 · shell array: nested hex barriers */
const SHELLS = /* glsl */ `
  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);

    vec3 ro = vec3(0.0, 0.0, 3.2);
    vec3 rd = normalize(vec3(uv * 0.52, -1.0));
    float b = dot(ro, rd);
    float roro = dot(ro, ro);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // no continue anywhere: a skipped iteration is gated instead, because
    // unrolled nested loops miscompile with it on some drivers
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float rad = 0.46 + fi * 0.2;

      float disc = b * b - (roro - rad * rad);
      float ok = step(0.0, disc);
      float root = sqrt(max(disc, 0.0));

      vec3 tint = ramp(fi / 3.0);
      float t = -b - root;
      float valid = ok * step(0.0, t);

      vec3 p = ro + rd * max(t, 0.0);
      vec3 n = p / rad;

      vec3 nr = n;
      nr.xz = rot(uTime * 0.07 + fi * 0.5 + uPointer.x * 0.4) * nr.xz;
      vec2 suv = vec2(atan(nr.z, nr.x), asin(clamp(nr.y, -1.0, 1.0)));
      vec3 cell = hexInfo(suv * (6.0 + fi * 1.4));
      float seed = hash21(cell.yz + fi * 7.3);

      float edge = smoothstep(0.09, 0.0, cell.x);
      float fres = pow(1.0 - abs(dot(n, rd)), 2.4);
      float breathe = 0.55 + 0.45 * sin(uTime * 1.3 + seed * 6.2831);
      float panel = smoothstep(0.32, 0.5, cell.x) * breathe * (0.12 + seed * 0.2);

      float lit = (edge * (0.55 + fres * 0.8) + panel + fres * 0.6) * valid;
      col += tint * lit;
      alpha += lit * 0.6;
    }

    float core = exp(-dot(uv, uv) * 24.0);
    col += ramp(0.08) * core * 1.6;
    gl_FragColor = finish(col, alpha + core * 0.7, length(uv));
  }
`;

/** 03 · armour: plating that absorbs the hit */
const ARMOUR = /* glsl */ `
  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);

    vec2 p = rot(uTime * 0.03) * (uv * 5.0);
    vec3 cell = hexInfo(p);
    float seed = hash21(cell.yz);
    float r = length(uv);
    float disc = smoothstep(1.0, 0.55, r);

    float shock = 0.0;
    float heat = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      vec2 c = vec2(sin(fi * 2.3 + uTime * 0.19), cos(fi * 1.7 + uTime * 0.15)) * 0.52;
      float d = length(uv - c);
      float clock = fract(uTime * 0.3 + fi * 0.25);
      shock += exp(-pow((d - clock * 0.85) * 10.0, 2.0)) * (1.0 - clock);
      heat += exp(-d * d * 26.0) * max(0.0, 1.0 - clock * 3.0);
    }

    float edge = smoothstep(0.075, 0.0, cell.x);
    float plate = smoothstep(0.28, 0.5, cell.x) * (0.07 + seed * 0.16);
    float lit = (edge * 0.75 + plate + shock * (0.7 + edge * 2.2)) * disc;

    vec3 col = mix(ramp(0.15), ramp(0.95), seed) * lit;
    col += vec3(0.95, 0.22, 0.36) * (shock * 0.55 + heat * 0.8) * disc;
    gl_FragColor = finish(col, (lit + heat * 0.35) * 0.9, r);
  }
`;

/** 04 · mesh: routes that survive a lost node */
const MESH = /* glsl */ `
  vec2 meshNode(float i) {
    float a = 6.2831853 * i / 6.0 - 1.5707963 + uTime * 0.05;
    return vec2(cos(a), sin(a)) * 0.62;
  }

  float meshAlive(float i) {
    return step(0.18, fract(hash21(vec2(i, 3.1)) + uTime * 0.06));
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);

    float ink = 0.0;
    float packet = 0.0;
    float dead = 0.0;

    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      vec2 a = meshNode(fi);
      float aliveA = meshAlive(fi);

      float dn = length(uv - a);
      ink += exp(-dn * dn * 420.0) * (0.35 + 0.65 * aliveA);
      dead += exp(-dn * dn * 300.0) * (1.0 - aliveA);

      float fj = mod(fi + 2.0, 6.0);
      vec2 b = meshNode(fj);
      float live = aliveA * meshAlive(fj);
      ink += smoothstep(0.006, 0.0, segDist(uv, a, b)) * (0.12 + live * 0.55);

      float h = fract(uTime * 0.32 + fi * 0.19);
      vec2 pk = mix(a, b, h);
      packet += exp(-dot(uv - pk, uv - pk) * 900.0) * live;
    }

    vec3 col = ramp(0.35) * ink * 1.1 + ramp(0.95) * packet * 1.6;
    col += vec3(0.9, 0.22, 0.34) * dead * 0.9;

    float core = exp(-dot(uv, uv) * 40.0);
    col += ramp(0.05) * core * 1.4;
    gl_FragColor = finish(col, ink * 0.85 + packet * 0.9 + dead * 0.5 + core * 0.6, length(uv));
  }
`;

/** 05 · adaptive: a signature that keeps rewriting */
const ADAPTIVE = /* glsl */ `
  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);

    float t = uTime * 0.14;
    vec2 p = uv * 2.1;
    vec2 w = vec2(fbm(p + t), fbm(p.yx - t * 0.8));
    float f = fbm(p + w * 2.6 + uPointer * 0.3);

    float band = sin((f * 7.0 + t * 2.4) * 3.14159);
    float line = smoothstep(0.82, 1.0, abs(band));
    float scan = exp(-pow((uv.y - (fract(uTime * 0.19) * 2.0 - 1.0)) * 9.0, 2.0));

    float r = length(uv);
    float disc = smoothstep(1.05, 0.35, r);

    vec3 col = ramp(clamp(f * 1.3, 0.0, 1.0)) * (line * 1.35 + 0.12) * disc;
    col += ramp(0.9) * scan * line * disc * 1.4;
    gl_FragColor = finish(col, (line * 0.8 + 0.1 + scan * 0.25) * disc, r);
  }
`;

const FRAGS = [FOUNDATION, SHELLS, ARMOUR, MESH, ADAPTIVE].map((f) => HELPERS + f);

export default function DefenceScene({
  active,
  total,
  className = "",
}: {
  active: number;
  total: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [flash, setFlash] = useState(0);

  const tally = useMotionValue(0);
  const [count, setCount] = useState(0);
  useMotionValueEvent(tally, "change", (v) => setCount(Math.round(v)));

  // the scene swap is covered by a channel-change flash rather than a cross-fade
  useEffect(() => setFlash((f) => f + 1), [active]);

  useEffect(() => {
    if (reduced) {
      setCount(48219);
      return;
    }
    const controls = animate(tally, 48219, {
      duration: 9,
      ease: [0.12, 0.7, 0.2, 1],
      repeat: Infinity,
      repeatType: "reverse",
      repeatDelay: 3,
    });
    return () => controls.stop();
  }, [reduced, tally]);

  const index = Math.min(Math.max(active, 0), SCENES.length - 1);
  const scene = SCENES[index];
  const value = index === 2 ? count.toLocaleString("en-US") : scene.value;

  return (
    <div className={`relative aspect-square ${className}`}>
      {/* structure that survives a machine with no WebGL */}
      <div aria-hidden className="absolute inset-0 grid place-items-center opacity-15">
        <span className="col-start-1 row-start-1 block aspect-square w-[62%] rounded-full border border-line" />
        <span className="col-start-1 row-start-1 block aspect-square w-[38%] rounded-full border border-line" />
      </div>

      <ShaderCanvas frag={FRAGS[index]} className="absolute inset-0 h-full w-full" />

      <motion.span
        key={flash}
        aria-hidden
        initial={reduced ? false : { opacity: 0.5 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(to bottom, color-mix(in srgb, var(--brand) 22%, transparent) 0 1px, transparent 1px 4px)",
        }}
      />

      <span className="pointer-events-none absolute left-4 top-4 font-mono text-[9.5px] uppercase tracking-[0.2em] text-ink">
        {String(index + 1).padStart(2, "0")}
        <span className="text-faint"> / {String(total).padStart(2, "0")} · </span>
        {scene.tag}
      </span>

      <span className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-baseline justify-between gap-3 font-mono text-[9.5px] uppercase tracking-[0.16em]">
        <span className="text-faint">{scene.readout}</span>
        <span className="tabular-nums text-ink">{value}</span>
      </span>
    </div>
  );
}
