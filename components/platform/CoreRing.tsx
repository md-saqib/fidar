"use client";

import Logo from "../Logo";
import ShaderCanvas from "../motion/ShaderCanvas";
import { scene } from "./glsl";

/** the clear centre and the rim's outer edge, as fractions of the core's half-width */
export const HOLE = 0.46;
export const RIM = 0.6;

/** where plane i docks on the rim: left pair then right pair, top before bottom */
export const portDir = (i: number): [number, number] => [
  i < 2 ? -0.8660254 : 0.8660254,
  i % 2 === 0 ? 0.5 : -0.5,
];

const FRAG = scene(/* glsl */ `
  const float HOLE = ${HOLE.toFixed(3)};
  const float RIM = ${RIM.toFixed(3)};
  const float TAU = 6.2831853;

  vec2 portDir(float i) {
    return vec2(i < 1.5 ? -0.8660254 : 0.8660254, mod(i, 2.0) < 0.5 ? 0.5 : -0.5);
  }

  void main() {
    vec2 uv = vUv;
    float r = length(uv);
    float ang = atan(uv.y, uv.x);
    vec2 dir = uv / max(r, 0.0001);
    float p = uProgress;

    // the active plane holds the core for most of a cycle and lets go before the next
    float lit = smoothstep(0.02, 0.14, p) * (1.0 - smoothstep(0.88, 1.0, p));
    float lq = (p - 0.44) * 10.0;
    float land = exp(-lq * lq);
    float spread = smoothstep(0.42, 0.46, p) * (1.0 - smoothstep(0.7, 0.9, p));
    float waveR = HOLE + max(p - 0.44, 0.0) * 1.4;

    vec3 col = vec3(0.0);
    float a = 0.0;

    // the rim: a bevelled, hex-cut band turning slowly
    float t = clamp((r - HOLE) / (RIM - HOLE), 0.0, 1.0);
    float band = smoothstep(HOLE - 0.006, HOLE + 0.006, r) * (1.0 - smoothstep(RIM - 0.006, RIM + 0.006, r));
    float bevel = sin(t * 3.14159);
    vec3 cell = hexInfo(vec2((ang + uTime * 0.05) / TAU * 40.0, t * 3.0 + 0.25));
    float mesh = 1.0 - smoothstep(0.0, 0.08, cell.x);
    float flick = step(0.82, hash21(cell.yz + floor(uTime * 0.9)));

    vec3 n = vec3(-dir * cos(t * 3.14159), bevel);
    vec3 L = normalize(vec3(-0.5, 0.6, 0.62));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);
    vec3 tone = ramp(0.5 + 0.45 * sin(ang + uTime * 0.18));
    vec3 rim = tone * (0.1 + diff * 0.45) + ramp(0.75) * mesh * bevel * (0.3 + flick * 0.6);
    // on paper the gradient is pigment: pale cells, saturated hex edges
    vec3 inkRim = tone * (0.26 + diff * 0.3) + ramp(0.8) * mesh * bevel * (0.55 + flick * 0.35);
    rim = mix(rim, inkRim, uPaper);
    rim += vec3(1.0, 0.95, 1.0) * spec * mix(0.45, 0.22, uPaper);
    col += rim * band;
    a += band * mix(0.5 + diff * 0.3, 0.22 + bevel * 0.18, uPaper);

    float edges = glow(r - HOLE, 0.0045) + glow(r - RIM, 0.0045) * 0.6;
    col += ramp(0.9) * edges * 0.8;
    a += edges * 0.7;

    // the clear centre blooms as each event is sealed
    float inner = 1.0 - smoothstep(0.0, HOLE, r);
    col += ramp(0.35) * inner * (0.05 + land * 0.22);
    a += inner * (0.04 + land * 0.12);

    // the seal leaving the rim as a ring
    float wave = glow(r - waveR, 0.012) * spread * (1.0 - smoothstep(0.8, 0.98, waveR));
    col += mix(ramp(uMode * 0.25), VERIFY, 0.4) * wave * 1.2;
    a += wave;

    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      vec3 pc = ramp(fi * 0.25);
      float on = 1.0 - step(0.5, abs(uMode - fi));

      // the port its thread docks at, and the arc of rim it owns
      vec2 d = portDir(fi);
      float port = glow(length(uv - d * RIM), 0.022);
      float arc = smoothstep(0.9, 0.995, dot(dir, d)) * band;
      col += pc * (port * (0.5 + on * lit * 1.1) + arc * on * (lit * 0.45 + land * 1.6));
      a += port * 0.7 + arc * on * (lit * 0.35 + land);

      // its own orbit track, with a spark riding it
      float rr = 0.665 + fi * 0.058;
      float spin = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
      float ticks = step(0.5, fract(ang / TAU * (54.0 + fi * 12.0) + uTime * 0.02 * spin));
      float track = glow(r - rr, 0.0035) * (0.18 + 0.3 * ticks);
      float sa = uTime * (0.22 + fi * 0.06) * spin + fi * 1.9;
      float behind = mod((sa - ang) * spin, TAU);
      float trail = glow(r - rr, 0.0045) * exp(-behind * 2.4);
      float spark = glow(length(uv - vec2(cos(sa), sin(sa)) * rr), 0.016);
      float boost = 0.55 + on * lit * 0.9;
      col += pc * (track * 0.7 + (trail * 0.9 + spark * 1.3) * boost);
      a += track * 0.6 + (trail * 0.7 + spark) * boost;
    }

    float halo = exp(-r * r * 2.6) * mix(0.32, 0.12, uPaper) * (1.0 + land * 0.6);
    col += ramp(0.55) * halo;
    a += halo * 0.5;

    float fade = 1.0 - smoothstep(0.88, 0.995, r);
    gl_FragColor = finish(col * fade, a * fade, r * 0.6);
  }
`);

export default function CoreRing({
  phaseRef,
  modeRef,
  status,
  className = "",
}: {
  phaseRef: React.RefObject<number>;
  modeRef: React.RefObject<number>;
  status: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      {/* structure that survives a machine with no WebGL */}
      <svg aria-hidden viewBox="-1 -1 2 2" className="absolute inset-0 h-full w-full" fill="none">
        <circle r={HOLE} stroke="var(--line-2)" strokeWidth="0.006" />
        <circle r={RIM} stroke="var(--line-2)" strokeWidth="0.006" />
        <circle r="0.78" stroke="var(--line)" strokeWidth="0.005" strokeDasharray="0.01 0.03" />
      </svg>

      <ShaderCanvas
        frag={FRAG}
        progressRef={phaseRef}
        modeRef={modeRef}
        pointer={false}
        className="absolute inset-0 h-full w-full"
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <Logo className="h-auto w-[27%]" />
        <div className="mt-[3%] h-4">{status}</div>
      </div>
    </div>
  );
}
