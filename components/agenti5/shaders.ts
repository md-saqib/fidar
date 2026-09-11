import { scene } from "../platform/glsl";

const OPEN = /* glsl */ `
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 uv = vec2(vUv.x * aspect, vUv.y);
  float r = length(uv);
`;

// 01 · discover: a sonar ping that surfaces every agent, the unregistered ones in red
export const DISCOVER = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float p = fract(uTime * 0.3);
    float ringR = p * 1.25;
    float ping = glow(r - ringR, 0.02) * (1.0 - p) * smoothstep(0.95, 0.6, r);

    vec2 g = rot(0.3) * uv * 6.0;
    vec2 id = floor(g);
    vec2 off = (vec2(hash21(id + 1.3), hash21(id + 5.9)) - 0.5) * 0.55;
    float seed = hash21(id);
    vec2 cc = rot(-0.3) * ((id + 0.5 + off) / 6.0);
    float cd = length(cc);
    float present = step(0.55, seed) * smoothstep(0.9, 0.75, cd);
    float shadow = step(0.87, seed);
    float since = ringR - cd;
    float seen = step(0.0, since) * (0.45 + exp(-since * 7.0) * 1.3);
    float blip = glow(length(fract(g) - 0.5 - off), 0.12) * present * seen;
    float box = glow(max(abs(fract(g).x - 0.5 - off.x), abs(fract(g).y - 0.5 - off.y)) - 0.2, 0.02) * present * seen * shadow;

    float rings = glow(r - 0.3, 0.004) + glow(r - 0.6, 0.004) + glow(r - 0.88, 0.004);
    float cross = (glow(uv.x, 0.003) + glow(uv.y, 0.003)) * smoothstep(0.9, 0.2, r) * 0.5;

    vec3 col = mix(ramp(0.3 + seed * 0.5), DANGER, shadow) * blip * 1.2 + DANGER * box;
    col += ramp(0.75) * ping + ramp(0.4) * (rings * 0.8 + cross * 0.7);
    gl_FragColor = finish(col, blip + box + ping * 0.8 + rings * 0.2 + cross * 0.3, r);
  }
`);

// 02 · identify: every agent sealed into its own cryptographic cell
export const IDENTIFY = scene(/* glsl */ `
  void main() {
    ${OPEN}
    vec3 cell = hexInfo(rot(uTime * 0.03 + uPointer.x * 0.2) * uv * 4.6);
    float seed = hash21(cell.yz);
    float cycle = fract(uTime * 0.1) * 1.2;
    float lit = step(seed, cycle);
    float flash = exp(-(cycle - seed) * 22.0) * lit;
    float disc = smoothstep(0.92, 0.6, r);

    float edge = smoothstep(0.05, 0.0, cell.x) * disc;
    float badge = glow(cell.x - 0.3, 0.018) * lit * disc;
    float core = smoothstep(0.42, 0.47, cell.x) * lit * disc;
    float fill = smoothstep(0.05, 0.3, cell.x) * lit * disc * (0.08 + flash * 0.9);

    vec3 c = ramp(seed);
    vec3 col = ramp(0.4) * edge * (0.25 + lit * 0.5) + c * (badge * 0.9 + core * 1.2 + fill);
    gl_FragColor = finish(col, edge * (0.25 + lit * 0.4) + badge * 0.8 + core + fill, r);
  }
`);

// 03 · authenticate: nested rings turn until every gap lines up, then the key goes through
export const AUTHENTICATE = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float a = atan(uv.y, uv.x);
    float p = fract(uTime * 0.12);
    float align = smoothstep(0.25, 0.6, p) * (1.0 - smoothstep(0.88, 1.0, p));
    float held = smoothstep(0.58, 0.62, p) * (1.0 - smoothstep(0.84, 0.9, p));

    float ink = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float R = 0.24 + fi * 0.15;
      float dir = mod(fi, 2.0) * 2.0 - 1.0;
      float off = (1.0 - align) * (hash21(vec2(fi, 3.0)) * 6.2831853 + uTime * (0.4 + fi * 0.2) * dir);
      float rel = fract((a - off) / 6.2831853);
      float gap = step(0.04, rel) * step(rel, 0.96);
      ink += glow(r - R, 0.007) * gap;
      ink += step(0.85, fract(rel * 40.0)) * glow(r - R - 0.03, 0.005) * 0.3;
    }

    float key = glow(uv.y, 0.012) * step(0.0, uv.x) * step(uv.x, 0.8) * held;
    float core = exp(-r * r * 50.0);
    vec3 tint = mix(ramp(0.35), VERIFY, held * 0.7);
    vec3 col = tint * ink + mix(ramp(0.9), VERIFY, 0.5) * key * 1.5 + ramp(0.05) * core * (1.4 + held);
    col += VERIFY * glow(r - 0.8, 0.02) * held * 0.6;
    gl_FragColor = finish(col, ink * 0.8 + key + core * 0.7 + glow(r - 0.8, 0.02) * held * 0.5, r);
  }
`);

// 04 · govern: calls fanning out under policy; one is stopped at the line and every result sealed
export const GOVERN = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float victim = floor(hash21(vec2(floor(uTime * 0.25), 2.0)) * 8.0);
    vec3 col = vec3(0.0);
    float a = 0.0;

    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float th = 6.2831853 * fi / 8.0 + uTime * 0.03;
      vec2 dir = vec2(cos(th), sin(th));
      float blocked = step(abs(fi - victim), 0.1);
      float spoke = glow(segDist(uv, dir * 0.16, dir * mix(0.84, 0.5, blocked)), 0.006);
      float h = fract(uTime * 0.4 + hash21(vec2(fi, 7.0)));
      float reach = mix(0.84, 0.48, blocked);
      vec2 pk = dir * mix(0.16, reach, h);
      float packet = glow(length(uv - pk), 0.018) * (1.0 - blocked * smoothstep(0.85, 1.0, h));

      vec2 perp = vec2(-dir.y, dir.x);
      float bar = glow(segDist(uv, dir * 0.5 - perp * 0.07, dir * 0.5 + perp * 0.07), 0.006) * blocked;
      float seal = glow(length(uv - dir * 0.88) - 0.035 * fract(uTime * 0.4 + hash21(vec2(fi, 7.0))), 0.005) * (1.0 - blocked);

      vec3 sc = mix(ramp(0.2 + fi * 0.09), DANGER, blocked);
      col += sc * (spoke * 0.6 + packet * 1.3) + DANGER * bar * 1.4 + ramp(0.9) * seal;
      a += spoke * 0.5 + packet + bar + seal * 0.8;
    }

    float hx = max(abs(uv.x) * 0.866 + abs(uv.y) * 0.5, abs(uv.y));
    float gov = glow(hx - 0.13, 0.006) + smoothstep(0.13, 0.1, hx) * 0.25;
    float ring = glow(r - 0.5, 0.003) * 0.4;
    col += ramp(0.05) * gov * 1.4 + ramp(0.6) * ring;
    gl_FragColor = finish(col, a + gov + ring, r);
  }
`);

// 05 · optimize: a noisy token stream compressed to what the task needs
export const OPTIMIZE = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float n = 46.0;
    float x = uv.x - uTime * 0.12;
    float id = floor((x + 2.0) * n / 1.7);
    float f = fract((x + 2.0) * n / 1.7);
    float seed = hash21(vec2(id, 3.0));
    float after = smoothstep(-0.02, 0.02, uv.x);
    float h = mix(0.18 + 0.5 * seed * (0.7 + 0.3 * sin(uTime * 3.0 + id)), 0.08 + 0.1 * seed, after);
    float bar = step(abs(uv.y), h) * step(0.2, f) * step(f, 0.72) * step(abs(uv.x), 0.84);
    float cap = glow(abs(uv.y) - h, 0.006) * step(0.2, f) * step(f, 0.72) * step(abs(uv.x), 0.84);

    vec3 hot = mix(ramp(0.7), ramp(1.0), seed);
    vec3 lean = mix(ramp(0.05), VERIFY, 0.25);
    vec3 c = mix(hot, lean, after);
    float press = glow(uv.x, 0.012) * smoothstep(0.8, 0.6, abs(uv.y));
    float pulse = 0.7 + 0.3 * sin(uTime * 5.0);

    vec3 col = c * (bar * mix(0.32, 0.5, after) + cap * 0.9) + ramp(0.9) * press * pulse * 1.3;
    float guide = glow(abs(uv.y) - 0.26, 0.003) * after * step(uv.x, 0.84) * 0.5;
    col += ramp(0.3) * guide;
    gl_FragColor = finish(col, bar * 0.45 + cap * 0.8 + press * pulse + guide, r * 0.85);
  }
`);

// the hero: a trust gateway with its agents in orbit; the sweep and the beams follow the DOM ring exactly
export const CORE = scene(/* glsl */ `
  // the orbit in stage fractions: 40% across and 26% down from the centre, as the chips are placed
  const float RX = 0.8;
  const float RY = 0.52;

  void main() {
    ${OPEN}
    vec2 e = vec2(vUv.x / RX, -vUv.y / RY);
    float er = length(e);
    float ea = atan(e.y, e.x);

    float sweep = uProgress * 6.2831853;
    float since = mod(sweep - ea, 6.2831853);
    float floorMask = smoothstep(1.06, 0.98, er) * smoothstep(0.3, 0.55, er);
    float wedge = exp(-since * 2.6) * floorMask;
    float edge = glow(since * er, 0.03) * floorMask;
    float ring = glow((er - 1.0) * 0.5, 0.004) * 0.55 + glow((er - 0.66) * 0.5, 0.003) * 0.3;

    vec3 col = ramp(0.75) * (wedge * 0.35 + edge * 0.6) + ramp(0.4) * ring;
    float a = wedge * 0.3 + edge * 0.5 + ring * 0.6;

    for (int k = 0; k < 8; k++) {
      float fk = float(k);
      float th = uMode + fk * 6.2831853 / 8.0;
      vec2 end = vec2(RX * cos(th) * aspect, -RY * sin(th)) * 0.93;
      float near = 0.5 + 0.5 * sin(th);
      float on = step(0.5, hash21(vec2(fk, floor(uTime * 0.7 + fk * 0.31))));
      float beam = glow(segDist(uv, vec2(0.0), end), 0.005) * (0.1 + on * 0.5) * mix(0.35, 1.0, near);
      float packet = glow(length(uv - end * fract(uTime * 0.9 + fk * 0.13)), 0.018) * on * mix(0.4, 1.0, near);
      col += ramp(0.25 + fk * 0.09) * (beam + packet * 1.3);
      a += beam + packet;
    }

    float R = 0.25;
    float z = sqrt(max(R * R - r * r, 0.0));
    vec3 n = normalize(vec3(uv, z + 0.0001));
    float body = smoothstep(R + 0.004, R - 0.004, r);
    vec3 L = normalize(vec3(-0.5, 0.6, 0.62));
    float light = max(dot(n, L), 0.0);
    float fres = pow(1.0 - n.z, 2.4);
    vec3 sn = n;
    sn.xz = rot(uTime * 0.3) * sn.xz;
    vec3 cell = hexInfo(vec2(atan(sn.z, sn.x), asin(clamp(sn.y, -1.0, 1.0))) * 3.2);
    float mesh = smoothstep(0.08, 0.0, cell.x) * (0.4 + 0.6 * n.z);
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);
    float scanline = glow(uv.y - (fract(uTime * 0.4) * 2.0 - 1.0) * R, 0.01);
    vec3 orb = ramp(0.15) * (0.1 + light * 0.35) + ramp(0.6 + uv.y) * mesh * 0.9 + ramp(0.9) * fres * 1.3;
    orb += vec3(1.0, 0.95, 1.0) * spec * 0.7 + ramp(0.95) * scanline * 0.9;
    col = mix(col, orb, body);
    a = mix(a, 0.9, body);

    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 q = rot(uTime * (0.25 + fi * 0.12) + fi * 2.1) * uv;
      float squash = 0.2 + 0.8 * abs(sin(uTime * 0.35 + fi * 1.3));
      float rr = R * 1.55 + fi * 0.05;
      float d = abs(length(q / vec2(1.0, squash)) - rr) * squash;
      float ticks = 0.55 + 0.45 * step(0.5, fract(atan(q.y / squash, q.x) * 3.8197));
      float back = step(0.0, q.y) * step(r, R);
      float gy = glow(d, 0.005) * ticks * (1.0 - back);
      col += ramp(0.2 + fi * 0.3) * gy * 1.1;
      a += gy;
    }

    float halo = exp(-r * r * 3.5) * mix(0.45, 0.18, uPaper);
    col += ramp(0.55) * halo;
    a += halo * 0.6;
    gl_FragColor = finish(col, a, length(vUv) * 0.72);
  }
`);
