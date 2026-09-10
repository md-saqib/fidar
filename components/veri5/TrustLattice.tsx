"use client";

import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ShaderCanvas from "../motion/ShaderCanvas";

const EASE = [0.16, 1, 0.3, 1] as const;

/** the beats the volume narrates, in the order the factors are bound in */
export const BEATS = [
  { label: "Unresolved", note: "A credential arrives. On its own it proves nothing." },
  { label: "Customer", note: "A live biometric, bound to a person rather than a secret." },
  { label: "Device", note: "A hardware key that cannot be copied off the handset." },
  {
    label: "Behavior",
    note: "Behavioral biometrics — keystroke cadence, touch pressure and navigation rhythm, scored continuously.",
  },
  { label: "Application", note: "The binary you published, proven by its signature." },
  { label: "Lattice", note: "The factors resolve into one cryptographic structure." },
  { label: "Sealed", note: "A proof that stays verifiable long after the session." },
] as const;

/**
 * A raymarched minimal surface — scattered and unstable while the claim is
 * unproven, tightening into an ordered crystal as each factor is bound in.
 * Two slow drifts keep re-shaping it, so no two passes look the same.
 */
const FRAG = /* glsl */ `
  const int STEPS = 52;
  /** the drift can shove the shell this far out of true, so bound generously */
  const float BOUND = 1.6;

  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  /** how far the structure has resolved, eased so the last stretch is the crisp one */
  float coherence() {
    float p = clamp(uProgress, 0.0, 1.0);
    return p * p * (3.0 - 2.0 * p);
  }

  /** a thin-shell gyroid */
  float gyroid(vec3 p, float scale, float thin) {
    p *= scale;
    return (abs(dot(sin(p), cos(p.zxy))) - thin) / scale;
  }

  /** a Schwarz-P shell — the same family, a completely different silhouette */
  float schwarzP(vec3 p, float scale, float thin) {
    p *= scale;
    return (abs(cos(p.x) + cos(p.y) + cos(p.z)) - thin) / scale;
  }

  float map(vec3 p) {
    float k = coherence();

    // two slow drifts, so the structure is re-shaping the whole time
    float vary = 0.5 + 0.5 * sin(uTime * 0.037);
    float twist = 0.5 + 0.5 * sin(uTime * 0.023 + 1.7);

    p.xz = rot(uTime * 0.15 + uPointer.x * 0.55) * p.xz;
    p.xy = rot(uTime * 0.08 - uPointer.y * 0.4) * p.xy;
    // a shear that slowly winds and unwinds the whole body
    p.xy = rot(p.z * mix(-0.55, 0.75, twist) * (0.35 + k * 0.65)) * p.xy;

    // unproven, the field is broken up and drifting; it cannot close
    vec3 drift = vec3(
      sin(p.y * 3.1 + uTime * 1.1),
      sin(p.z * 2.7 - uTime * 0.9),
      sin(p.x * 3.4 + uTime * 1.3)
    );
    p += drift * (1.0 - k) * 0.3;

    // the boundary is lumpy and unstable early, and resolves to a clean ball
    float lump = sin(p.x * 3.6 + uTime * 0.8) * sin(p.y * 3.1 - uTime * 0.6);
    float shell = length(p) - mix(1.0, 0.82, k) + lump * (1.0 - k) * 0.12;

    float g = gyroid(p, mix(3.2, 4.8, vary), mix(1.5, 0.5, k));
    float s = schwarzP(p, mix(2.6, 3.9, vary), mix(1.9, 0.85, k));
    float lattice = mix(g, s, smoothstep(0.3, 0.8, vary));

    float fine = gyroid(p, 9.4, mix(1.9, 0.95, k));
    lattice = mix(lattice, max(lattice, -fine), k * 0.6);

    return max(shell, lattice);
  }

  vec3 normalAt(vec3 p) {
    vec2 e = vec2(0.0026, 0.0);
    return normalize(vec3(
      map(p + e.xyy) - map(p - e.xyy),
      map(p + e.yxy) - map(p - e.yxy),
      map(p + e.yyx) - map(p - e.yyx)
    ));
  }

  void main() {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 ndc = vec2(vUv.x * aspect, vUv.y);

    vec3 ro = vec3(0.0, 0.0, 3.25);
    vec3 rd = normalize(vec3(ndc * 0.55, -1.0));

    float k = coherence();

    // skip the march entirely for rays that never reach the volume
    float bh = dot(ro, rd);
    float bc = dot(ro, ro) - BOUND * BOUND;
    float bd = bh * bh - bc;

    float hit = 0.0;
    vec3 p = ro;
    if (bd > 0.0) {
      float root = sqrt(bd);
      float t = max(-bh - root, 0.0);
      float far = -bh + root;
      for (int i = 0; i < STEPS; i++) {
        p = ro + rd * t;
        float d = map(p);
        if (d < 0.0018) { hit = 1.0; break; }
        if (t > far) break;
        t += max(d * 0.72, 0.006);
      }
    }

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    if (hit > 0.5) {
      vec3 n = normalAt(p);
      float fres = pow(1.0 - max(dot(n, -rd), 0.0), 2.6);

      // the ramp reads across the body, so the crystal is never one flat colour
      float band = clamp(0.5 + 0.5 * (p.y * 0.8 + p.x * 0.35), 0.0, 1.0);
      vec3 body = ramp(band);

      float key = max(dot(n, normalize(vec3(0.6, 0.85, 0.5))), 0.0);
      col = body * (0.28 + key * 0.55) + body * fres * 1.5;

      // a scan plane climbing the volume, brightest where it cuts the lattice
      float scan = exp(-pow((p.y - (fract(uTime * 0.22) * 2.8 - 1.4)) * 12.0, 2.0));
      col += ramp(0.85) * scan * (0.5 + k * 0.7);

      alpha = mix(0.72, 0.95, k) * mix(1.0, 0.78, uPaper);
      col *= mix(1.15, 0.72, uPaper);
    }

    // the halo the structure sits in, tightening as it resolves
    float r = length(ndc);
    float halo = exp(-r * r * mix(3.4, 5.2, k));
    col += ramp(mix(0.15, 0.62, k)) * halo * mix(0.5, 0.22, uPaper);
    alpha += halo * mix(0.5, 0.18, uPaper);

    // unresolved noise, which clears as the factors are bound in
    float grit = fbm(ndc * 7.0 + uTime * 0.35);
    float haze = (1.0 - k) * smoothstep(0.5, 1.0, grit) * (1.0 - smoothstep(0.3, 0.78, r));
    col += ramp(0.3) * haze * 0.35;
    alpha += haze * 0.2;

    alpha *= 1.0 - smoothstep(0.78, 0.98, r);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

export default function TrustLattice({
  onBeat,
  className = "",
}: {
  onBeat?: (i: number) => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const phase = useMotionValue(0);
  const phaseRef = useRef(0);
  const [beat, setBeat] = useState(0);

  useMotionValueEvent(phase, "change", (p) => {
    phaseRef.current = p;
    const next = Math.min(BEATS.length - 1, Math.max(0, Math.floor(p * BEATS.length)));
    setBeat(next);
  });

  useEffect(() => {
    if (reduced) {
      phase.set(0.93);
      phaseRef.current = 0.93;
      setBeat(BEATS.length - 1);
      return;
    }
    const controls = animate(phase, [0, 1, 1, 0.04], {
      duration: 16,
      times: [0, 0.68, 0.9, 1],
      ease: [EASE, "linear", [0.6, 0, 0.9, 0.4]] as unknown as never,
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [reduced, phase]);

  useEffect(() => {
    onBeat?.(beat);
  }, [beat, onBeat]);

  return (
    <div className={`relative aspect-square ${className}`}>
      {/* structure that survives a machine with no WebGL */}
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full opacity-20"
        fill="none"
        stroke="var(--line-2)"
      >
        <circle cx="50" cy="50" r="34" />
        <circle cx="50" cy="50" r="22" strokeDasharray="1 4" />
      </svg>

      <ShaderCanvas
        frag={FRAG}
        progressRef={phaseRef}
        className="absolute inset-0 h-full w-full"
      />

    </div>
  );
}
