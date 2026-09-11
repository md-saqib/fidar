import { scene } from "../platform/glsl";

const OPEN = /* glsl */ `
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 uv = vec2(vUv.x * aspect, vUv.y);
  float r = length(uv);
`;

// 01 · provision: access growing out from the new identity to each application
export const PROVISION = scene(/* glsl */ `
  void main() {
    ${OPEN}
    uv = rot(uPointer.x * 0.25) * uv;
    float cycle = fract(uTime * 0.09);
    float vis = 1.0 - smoothstep(0.86, 0.98, cycle);

    float ink = 0.0;
    float nodes = 0.0;
    float packets = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float a = 6.2831853 * fi / 12.0 + uTime * 0.04;
      float rad = 0.56 + 0.09 * sin(fi * 2.1);
      vec2 n = vec2(cos(a), sin(a)) * rad;
      float grow = clamp((cycle - fi / 12.0 * 0.66) / 0.1, 0.0, 1.0);
      float lit = step(0.999, grow) * vis;

      ink += glow(segDist(uv, vec2(0.0), n * grow), 0.006) * step(0.001, grow) * (0.35 + 0.65 * grow) * vis;
      float dn = length(uv - n);
      nodes += glow(dn, 0.028) * (0.22 + lit * 0.9);
      nodes += glow(dn - 0.055, 0.005) * lit;
      packets += glow(length(uv - n * fract(uTime * 0.45 + fi * 0.37)), 0.017) * lit;
    }

    float core = exp(-r * r * 30.0) * (0.85 + 0.25 * sin(uTime * 2.0));
    vec3 col = ramp(0.3) * ink + ramp(0.78) * nodes + ramp(0.95) * packets * 1.3 + ramp(0.05) * core * 1.8;
    gl_FragColor = finish(col, ink * 0.7 + nodes * 0.8 + packets * 0.8 + core * 0.8, r);
  }
`);

// 02 · request: three approval rings, each closed in turn as the request climbs
export const REQUEST = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float a = atan(uv.y, uv.x);
    float ang = fract(0.25 - a / 6.2831853);
    float t = fract(uTime * 0.11);
    float vis = 1.0 - smoothstep(0.9, 0.99, t);

    float ink = 0.0;
    float seal = 0.0;
    float head = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float R = 0.26 + fi * 0.2;
      float prog = clamp((t - fi * 0.24) / 0.22, 0.0, 1.0);
      float drawn = step(ang, prog) * vis;
      ink += glow(r - R, 0.005) * (0.16 + drawn * 0.95);
      ink += step(0.78, fract(ang * 48.0)) * glow(r - R - 0.035, 0.005) * (0.12 + drawn * 0.4);

      float moving = step(0.001, prog) * step(prog, 0.999);
      vec2 hp = R * vec2(sin(prog * 6.2831853), cos(prog * 6.2831853));
      head += glow(length(uv - hp), 0.022) * moving;

      float done = step(0.999, prog) * vis;
      vec2 sp = vec2(0.0, R);
      seal += (glow(length(uv - sp), 0.03) + glow(length(uv - sp) - 0.055, 0.004)) * done;
    }

    float spine = glow(segDist(uv, vec2(0.0, 0.0), vec2(0.0, 0.66)), 0.004) * 0.35;
    float core = exp(-r * r * 60.0);
    vec3 col = ramp(0.35) * ink + ramp(0.95) * head * 1.5 + VERIFY * seal * 1.2 + ramp(0.5) * spine + ramp(0.05) * core * 1.6;
    gl_FragColor = finish(col, ink * 0.75 + head + seal * 0.8 + spine + core * 0.7, r);
  }
`);

// 03 · review: a certification sweep; stale access flashes and is withdrawn
export const REVIEW = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float a = atan(uv.y, uv.x);
    float sweep = uTime * 0.85;
    float d = mod(sweep - a, 6.2831853);
    float wedge = exp(-d * 2.4) * smoothstep(0.92, 0.2, r);
    float beam = glow(d * r, 0.01) * smoothstep(0.92, 0.1, r);

    vec2 g = uv * 7.0;
    vec2 id = floor(g);
    vec2 off = (vec2(hash21(id + 3.1), hash21(id + 7.7)) - 0.5) * 0.5;
    float seed = hash21(id);
    vec2 cc = (id + 0.5 + off) / 7.0;
    float since = mod(sweep - atan(cc.y, cc.x), 6.2831853);
    float present = step(0.35, seed) * smoothstep(0.9, 0.7, length(cc));
    float stale = step(0.86, seed);
    float dotv = glow(length(fract(g) - 0.5 - off), 0.16) * present;
    float flash = exp(-since * 3.0);

    float okLit = (0.55 + flash * 1.5) * (1.0 - stale);
    float badLit = (flash * 1.8 + smoothstep(2.4, 6.0, since) * 0.45) * stale;
    vec3 col = ramp(0.2 + seed * 0.6) * dotv * okLit + DANGER * dotv * badLit;

    float rings = glow(r - 0.3, 0.004) + glow(r - 0.6, 0.004) + glow(r - 0.88, 0.004);
    col += ramp(0.7) * (wedge * 0.6 + beam * 1.1) + ramp(0.4) * rings * 0.6;
    gl_FragColor = finish(col, dotv * (okLit + badLit) * 0.8 + wedge * 0.3 + beam * 0.7 + rings * 0.2, r);
  }
`);

// 04 · segregation of duties: two roles drift together, and the overlap is refused
export const SOD = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float p = fract(uTime * 0.1);
    float close = smoothstep(0.0, 0.5, p) * (1.0 - smoothstep(0.7, 0.8, p));
    float dx = mix(0.44, 0.19, close) + uPointer.x * 0.03;
    float R = 0.36;
    float d1 = length(uv - vec2(-dx, 0.0)) - R;
    float d2 = length(uv - vec2(dx, 0.0)) - R;
    float in1 = smoothstep(0.01, -0.01, d1);
    float in2 = smoothstep(0.01, -0.01, d2);
    float lens = in1 * in2;

    float alarm = smoothstep(0.42, 0.5, p) * (1.0 - smoothstep(0.7, 0.76, p));
    float pulse = 0.6 + 0.4 * sin(uTime * 9.0);
    float hatch1 = step(0.84, fract((uv.x + uv.y) * 22.0)) * in1 * (1.0 - lens);
    float hatch2 = step(0.84, fract((uv.x - uv.y) * 22.0)) * in2 * (1.0 - lens);

    vec3 col = ramp(0.1) * (glow(d1, 0.008) * 1.2 + hatch1 * 0.5) + ramp(0.92) * (glow(d2, 0.008) * 1.2 + hatch2 * 0.5);
    col += DANGER * lens * (0.2 + alarm * pulse * 0.9);
    col += DANGER * glow(max(d1, d2), 0.006) * alarm * 1.6;

    float push = smoothstep(0.7, 0.72, p) * (1.0 - smoothstep(0.72, 0.92, p));
    float wave = glow(r - (p - 0.7) * 4.0, 0.025) * push;
    col += ramp(0.6) * wave;

    float a = glow(d1, 0.006) + glow(d2, 0.006) + (hatch1 + hatch2) * 0.3 + lens * (0.2 + alarm * 0.7) + wave;
    gl_FragColor = finish(col, a, r);
  }
`);

// 05 · revoke: the leaver's access burning out from the centre
export const REVOKE = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float p = fract(uTime * 0.1);
    float front = smoothstep(0.14, 0.7, p) * 1.0;
    float rebuild = smoothstep(0.8, 0.98, p);

    vec3 cell = hexInfo(rot(uTime * 0.02) * uv * 4.2);
    float seed = hash21(cell.yz);
    float edge = smoothstep(0.08, 0.0, cell.x);
    float node = smoothstep(0.4, 0.47, cell.x) * step(0.7, seed);
    float intact = max(smoothstep(front - 0.06, front + 0.06, r), rebuild);
    float disc = smoothstep(0.95, 0.6, r);
    front *= 1.0 - rebuild;

    float lattice = (edge * 0.85 + node * 0.6) * intact * disc;
    float burn = glow(r - front, 0.018) * step(0.001, front) * disc;
    vec2 ember = floor(uv * 60.0);
    float embers = step(0.975, hash21(ember + floor(uTime * 6.0))) * (1.0 - intact) * exp(-(front - r) * 4.0) * disc;
    float core = exp(-r * r * 40.0) * (1.0 - smoothstep(0.1, 0.3, p));

    vec3 col = mix(ramp(0.15), ramp(0.8), seed) * lattice + mix(DANGER, ramp(1.0), 0.3) * burn * 0.9 + DANGER * embers + ramp(0.05) * core * 1.6;
    gl_FragColor = finish(col, lattice * 0.8 + burn + embers * 0.8 + core * 0.7, r);
  }
`);

// the hero: an identity whorl that forms on a joiner, re-flows on a move and breaks on a leaver
export const IDENTITY = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float k = clamp(uProgress, 0.0, 1.0);
    float mover = clamp(1.0 - abs(uMode - 1.0), 0.0, 1.0);
    float leave = clamp(uMode - 1.0, 0.0, 1.0);

    vec2 p = uv + uPointer * 0.05;
    vec2 w = vec2(fbm(p * 1.8 + uTime * 0.06), fbm(p.yx * 1.8 - uTime * 0.05 + 4.0)) - 0.5;
    p += w * mix(0.6, 0.16, k);
    p = rot(mover * (0.9 - length(p)) * 2.2 + sin(uTime * 0.3) * 0.06) * p;

    float e = length(p * vec2(1.0, 0.86));
    float ridge = abs(fract(e * 16.0 - uTime * 0.08) - 0.5);
    float line = smoothstep(0.2, 0.06, ridge);
    float keep = smoothstep(0.64 - k * 0.62, 0.72 - k * 0.62, valueNoise(p * 9.0 + uTime * 0.2));
    float disc = smoothstep(0.66 + leave * 0.3, 0.46, r) * smoothstep(0.14, 0.24, r);

    float scan = glow(uv.y - (fract(uTime * 0.16) * 2.4 - 1.2), 0.05);
    float lit = line * keep * disc;
    vec3 tint = mix(ramp(clamp(0.15 + e * 1.2, 0.0, 1.0)), DANGER, leave * 0.75);
    float dim = mix(1.0, 0.5, leave);

    float halo = exp(-r * r * 4.0) * mix(0.4, 0.16, uPaper);
    float ring = glow(r - 0.72, 0.004);
    vec3 col = tint * lit * (0.6 + scan * 1.6) * dim + ramp(0.4) * halo * 0.6 + ramp(0.7) * ring * 0.5;
    gl_FragColor = finish(col, lit * (0.7 + scan * 0.6) * dim + halo * 0.5 + ring * 0.3, r * 0.9);
  }
`);
