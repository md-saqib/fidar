import { scene } from "../platform/glsl";

const OPEN = /* glsl */ `
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 uv = vec2(vUv.x * aspect, vUv.y);
  float r = length(uv);
`;

// 01 · identity: a biometric ridge print under a verifying scan
export const IDENTITY = scene(/* glsl */ `
  void main() {
    ${OPEN}
    vec2 p = uv + uPointer * 0.04;
    p += (vec2(fbm(p * 2.0 + 3.1), fbm(p * 2.0 + 8.7)) - 0.5) * 0.3;
    float e = length(p * vec2(1.0, 0.78) + vec2(0.0, 0.08));
    float line = smoothstep(0.16, 0.05, abs(fract(e * 13.0 - uTime * 0.05) - 0.5));
    float mask = smoothstep(0.8, 0.62, length(uv * vec2(1.0, 0.85)));
    float breaks = smoothstep(0.22, 0.38, valueNoise(p * 14.0));

    float scanY = fract(uTime * 0.22) * 2.2 - 1.1;
    float scan = glow(uv.y - scanY, 0.045);
    float passed = smoothstep(scanY + 0.03, scanY - 0.03, uv.y);
    float lit = line * mask * breaks;

    vec3 tint = mix(ramp(clamp(0.1 + e * 1.1, 0.0, 1.0)), mix(ramp(0.2), VERIFY, 0.35), passed * 0.6);
    vec3 col = tint * lit * (0.9 + scan * 1.9) + ramp(0.9) * scan * mask * 0.25;

    vec2 c = abs(uv) - 0.74;
    float bracket = glow(max(c.x, c.y), 0.005) * step(max(abs(uv.x), abs(uv.y)) - 0.74, 0.02) * step(0.6, min(abs(uv.x), abs(uv.y)));
    col += ramp(0.6) * bracket;
    gl_FragColor = finish(col, lit * (0.6 + scan) + scan * mask * 0.2 + bracket, r);
  }
`);

// 02 · posture: the device plate checked cell by cell; a failing cell is caught and healed
export const POSTURE = scene(/* glsl */ `
  void main() {
    ${OPEN}
    vec3 cell = hexInfo(uv * 6.0);
    float seed = hash21(cell.yz);
    float hx = max(abs(uv.x) * 0.866 + abs(uv.y) * 0.5, abs(uv.y));
    float plate = smoothstep(0.02, -0.02, hx - 0.7);

    float sx = fract(uTime * 0.18) * 2.4 - 1.2;
    float behind = sx - uv.x;
    float passed = smoothstep(-0.02, 0.02, behind);
    float beam = glow(uv.x - sx, 0.03) * plate;

    float edge = smoothstep(0.06, 0.0, cell.x) * plate;
    float fill = smoothstep(0.1, 0.4, cell.x) * plate * passed;
    float fail = step(0.92, seed);
    vec3 failCol = mix(DANGER, VERIFY, smoothstep(0.15, 0.55, behind));
    vec3 okCol = ramp(0.2 + seed * 0.6);

    vec3 col = okCol * (edge * (0.3 + passed * 0.6) + fill * (0.1 + seed * 0.18) * (1.0 - fail));
    col += failCol * fill * fail * (0.45 + 0.35 * sin(uTime * 10.0));
    col += ramp(0.9) * beam;
    float outline = glow(hx - 0.7, 0.006);
    col += ramp(0.5) * outline;
    gl_FragColor = finish(col, edge * (0.3 + passed * 0.5) + fill * 0.3 + beam * 0.8 + outline, r);
  }
`);

// 03 · context: where the request comes from, with one origin that does not fit
export const CONTEXT = scene(/* glsl */ `
  vec2 project(vec3 w, float ang, float R) {
    vec3 n = w;
    n.yz = rot(-0.35) * n.yz;
    n.xz = rot(-ang) * n.xz;
    return vec2(n.x, n.y) * R * step(0.0, n.z) + vec2(9.0) * (1.0 - step(0.0, n.z));
  }

  vec3 sphere(float lon, float lat) {
    return vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon));
  }

  void main() {
    ${OPEN}
    float R = 0.62;
    float ang = uTime * 0.18 + uPointer.x * 0.6;
    float inside = smoothstep(R + 0.005, R - 0.005, r);
    float z = sqrt(max(R * R - r * r, 0.0));
    vec3 q = vec3(uv, z) / R;
    q.xz = rot(ang) * q.xz;
    q.yz = rot(0.35) * q.yz;
    float lat = asin(clamp(q.y, -1.0, 1.0));
    float lon = atan(q.z, q.x);

    float grid = max(glow(fract(lat / 0.3927 + 0.5) - 0.5, 0.03), glow(fract(lon / 0.3927 + 0.5) - 0.5, 0.03)) * inside;
    float land = smoothstep(0.5, 0.56, fbm(vec2(lon * 1.4, lat * 2.4) + 4.0));
    float dots = glow(length(fract(vec2(lon, lat) * 9.0) - 0.5), 0.2) * land * inside;
    float shade = 0.35 + 0.65 * (z / R);
    float rim = glow(r - R, 0.012);

    vec3 col = ramp(0.3) * grid * 0.8 * shade + ramp(0.55) * dots * 1.4 * shade + ramp(0.8) * rim * 0.9;
    float a = grid * 0.3 + dots * 0.6 * shade + rim;

    vec2 hub = project(sphere(0.6, 0.42), ang, R);
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      vec2 pt = project(sphere(fi * 1.31 + 1.4, (hash21(vec2(fi, 2.0)) - 0.4) * 1.3), ang, R);
      float odd = step(3.5, fi);
      float pulse = fract(uTime * 0.6 + fi * 0.2);
      float pin = glow(length(uv - pt), 0.018) + glow(length(uv - pt) - pulse * 0.08, 0.005) * (1.0 - pulse);
      vec2 mid = (pt + hub) * 0.5 * 1.25;
      float arc = glow(min(segDist(uv, pt, mid), segDist(uv, mid, hub)), 0.004) * step(length(pt), 2.0) * step(length(hub), 2.0);
      float h = fract(uTime * 0.5 + fi * 0.3);
      vec2 pk = h < 0.5 ? mix(pt, mid, h * 2.0) : mix(mid, hub, h * 2.0 - 1.0);
      float packet = glow(length(uv - pk), 0.014) * step(length(pt), 2.0) * step(length(hub), 2.0);
      vec3 pc = mix(ramp(0.85), DANGER, odd);
      col += pc * (pin * 1.3 + arc * 0.6 + packet * 1.2);
      a += pin + arc * 0.5 + packet;
    }
    float hubGlow = glow(length(uv - hub), 0.03) * step(length(hub), 2.0);
    col += ramp(0.05) * hubGlow * 1.5;
    gl_FragColor = finish(col, a + hubGlow, r * 0.9);
  }
`);

// 04 · gateway: one door in a wall; the backends behind it never face the requester
export const GATEWAY = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float wallBand = step(abs(uv.x), 0.06) * smoothstep(0.9, 0.78, abs(uv.y));
    float door = step(abs(uv.y), 0.15);
    vec3 cell = hexInfo(uv * 16.0);
    float wall = wallBand * (1.0 - door) * (smoothstep(0.08, 0.0, cell.x) * 0.8 + 0.18);
    float frame = glow(abs(uv.y) - 0.15, 0.007) * step(abs(uv.x), 0.075);

    vec3 col = ramp(0.35) * wall + ramp(0.9) * frame * 1.4;
    float a = wall * 0.9 + frame;

    float backends = 0.0;
    for (int b = 0; b < 3; b++) {
      vec2 q = abs(uv - vec2(0.74, (float(b) - 1.0) * 0.45)) - vec2(0.12, 0.08);
      float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.02;
      backends += glow(box, 0.005);
    }

    float arrivals = 0.0;
    for (int i = 0; i < 12; i++) {
      float fi = float(i);
      float seed = hash21(vec2(fi, 4.2));
      float y0 = (seed - 0.5) * 1.3;
      float y1 = (floor(hash21(vec2(fi, 6.6)) * 3.0) - 1.0) * 0.45;
      float allowed = step(0.38, hash21(vec2(fi, 8.1)));
      float s = fract(uTime * (0.14 + seed * 0.08) + seed * 3.0);
      float x = mix(-1.05, 0.62, s);

      vec2 pos;
      vec3 pc;
      float hot = 1.0;
      if (allowed > 0.5) {
        float y = x < 0.0 ? mix(y0, 0.0, smoothstep(-0.7, -0.08, x)) : mix(0.0, y1, smoothstep(0.08, 0.6, x));
        pos = vec2(x, y);
        pc = ramp(0.85);
        hot = 1.0 - smoothstep(0.55, 0.62, x);
        arrivals += smoothstep(0.5, 0.62, x) * (1.0 - smoothstep(0.62, 0.63, x));
      } else {
        float hit = clamp((x + 0.07) * 3.0, 0.0, 1.0);
        pos = vec2(min(x, -0.07), y0);
        pc = mix(ramp(0.3), DANGER, step(0.001, hit));
        hot = 1.0 - hit;
        float ring = glow(length(uv - pos) - hit * 0.14, 0.008) * (1.0 - hit) * step(0.001, hit);
        col += DANGER * ring * 1.3;
        a += ring;
      }
      float d = length(uv - pos);
      float dotv = (glow(d, 0.014) * 1.4 + glow(d, 0.04) * 0.3) * hot;
      col += pc * dotv;
      a += dotv;
    }

    col += ramp(0.6) * backends * (0.6 + arrivals * 0.6);
    a += backends * 0.3;
    gl_FragColor = finish(col, a, r * 0.85);
  }
`);

// 05 · session: brokered sessions re-checked continuously; one fails and is cut
export const SESSION = scene(/* glsl */ `
  void main() {
    ${OPEN}
    float cycle = floor(uTime * 0.14);
    float victim = floor(hash21(vec2(cycle, 1.0)) * 3.0);
    float cp = fract(uTime * 0.14);
    float span = smoothstep(0.9, 0.75, abs(uv.x));

    vec3 col = vec3(0.0);
    float a = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float y0 = 0.42 - fi * 0.42;
      float cut = step(0.55, cp) * step(abs(fi - victim), 0.1);
      float t = uTime * 0.6 + fi * 1.3;
      float ph = fract(uv.x * 1.2 - t);
      float spike = exp(-pow((ph - 0.5) * 18.0, 2.0)) * 0.16 - exp(-pow((ph - 0.56) * 22.0, 2.0)) * 0.07;
      spike += sin(uv.x * 30.0 + t * 4.0) * 0.004;
      float yv = y0 + spike * (1.0 - cut);
      float line = glow(uv.y - yv, 0.006) * span;
      float dash = mix(1.0, step(0.45, fract(uv.x * 12.0)), cut);
      vec3 lc = mix(ramp(0.2 + fi * 0.3), DANGER, cut);
      col += lc * line * dash * 1.1;
      a += line * dash;
      float badge = glow(length(uv - vec2(0.84, y0)), 0.022);
      col += mix(VERIFY, DANGER, cut) * badge * 1.4;
      a += badge;
    }

    float scanX = fract(uTime * 0.25) * 2.4 - 1.2;
    float scan = glow(uv.x - scanX, 0.012) * smoothstep(0.75, 0.5, abs(uv.y));
    col += ramp(0.9) * scan * 0.7;
    gl_FragColor = finish(col, a + scan * 0.5, r * 0.8);
  }
`);

// the hero: requests converging on the gate; lanes open or close with the signals the viewer sets
export const GATE = scene(/* glsl */ `
  float bit(float m, float i) {
    return mod(floor(m / pow(2.0, i) + 0.01), 2.0);
  }
  float srcY(float i) { return 0.5 - i * 0.5; }
  float laneY(float j) { return 0.54 - j * 0.36; }
  float srcCurve(float x, float y0) { return mix(y0, y0 * 0.18, smoothstep(-0.56, -0.08, x)); }
  float laneCurve(float x, float y1) { return mix(y1 * 0.18, y1, smoothstep(0.08, 0.56, x)); }

  void main() {
    ${OPEN}
    vec3 col = vec3(0.0);
    float a = 0.0;

    float dots = glow(length(fract(uv * 10.0) - 0.5), 0.05) * 0.12 * smoothstep(1.1, 0.4, r);
    col += ramp(0.4) * dots;
    a += dots;

    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float g = glow(uv.y - srcCurve(uv.x, srcY(fi)), 0.008) * step(-0.56, uv.x) * step(uv.x, -0.07);
      col += ramp(0.15 + fi * 0.1) * g * 0.55;
      a += g * 0.45;
    }

    for (int j = 0; j < 4; j++) {
      float fj = float(j);
      float open = bit(uMode, fj);
      float dash = mix(step(0.45, fract(uv.x * 22.0)), 1.0, open);
      float g = glow(uv.y - laneCurve(uv.x, laneY(fj)), 0.008) * step(0.07, uv.x) * step(uv.x, 0.56) * dash;
      col += mix(DANGER * 0.8, ramp(0.55 + fj * 0.13), open) * g * mix(0.45, 0.75, open);
      a += g * 0.5;
    }

    vec2 q = abs(uv) - vec2(0.03, 0.64);
    float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.02;
    float edge = glow(box, 0.006);
    float body = smoothstep(0.005, -0.005, box);
    float sheen = exp(-pow((uv.y - uPointer.y * 0.64) * 4.0, 2.0));
    float flow = smoothstep(0.75, 1.0, fract(uv.y * 5.0 - uTime * 0.9)) * glow(uv.x, 0.006);
    col += ramp(0.5 + uv.y * 0.45) * (edge * 1.2 + body * (0.1 + sheen * 0.45) + flow * body * 0.8);
    a += edge + body * 0.5;
    float halo = exp(-(uv.x * uv.x * 20.0 + uv.y * uv.y * 1.8)) * 0.35;
    col += ramp(0.6) * halo;
    a += halo * 0.5;

    for (int k = 0; k < 14; k++) {
      float fk = float(k);
      float seed = hash21(vec2(fk, 1.7));
      float src = floor(hash21(vec2(fk, 5.3)) * 3.0);
      float lane = floor(hash21(vec2(fk, 9.1)) * 4.0);
      float open = bit(uMode, lane);
      float s = fract(uTime * (0.11 + seed * 0.07) + seed * 5.0);
      float y0 = srcY(src);

      vec2 pos;
      vec3 pc = ramp(0.25 + src * 0.15);
      float hot = 1.0;
      if (s < 0.5) {
        float x = mix(-0.56, -0.07, s * 2.0);
        pos = vec2(x, srcCurve(x, y0));
      } else if (open > 0.5) {
        float u = (s - 0.5) * 2.0;
        float x = mix(0.07, 0.56, u);
        pos = vec2(x, laneCurve(x, laneY(lane)));
        pc = ramp(0.85);
        hot = 1.0 - smoothstep(0.85, 1.0, u);
      } else {
        float u = (s - 0.5) * 2.0;
        pos = vec2(-0.07, y0 * 0.18);
        pc = DANGER;
        hot = 1.0 - smoothstep(0.0, 0.35, u);
        float ring = glow(length(uv - pos) - u * 0.25, 0.01) * (1.0 - smoothstep(0.0, 0.5, u));
        col += DANGER * ring * 1.2;
        a += ring;
      }
      float d = length(uv - pos);
      float dotv = (glow(d, 0.014) * 1.4 + glow(d, 0.04) * 0.35) * hot;
      col += pc * dotv;
      a += dotv;
    }

    gl_FragColor = finish(col, a, r * 0.8);
  }
`);
