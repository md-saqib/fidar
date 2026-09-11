// shared by every scene shader; ShaderCanvas's PREAMBLE already supplies ramp, fbm and hash21
export const HELPERS = /* glsl */ `
  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  // x: distance in from the cell edge, yz: the cell's own id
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

  float glow(float d, float w) {
    return exp(-d * d / (w * w));
  }

  // col is emitted light: alpha is lifted to carry it, so dim ink is not dimmed twice by the blend
  vec4 finish(vec3 col, float a, float r) {
    float v = 1.0 - smoothstep(0.88, 1.35, r);
    col *= v;
    float alpha = clamp(max(a * v, max(max(col.r, col.g), col.b)), 0.0, 1.0);
    vec3 c = clamp(col / max(alpha, 0.001), 0.0, 1.0);
    c = mix(c, c * 0.82, uPaper);
    return vec4(c, alpha * mix(1.0, 0.9, uPaper));
  }

  const vec3 DANGER = vec3(0.95, 0.22, 0.36);
  const vec3 VERIFY = vec3(0.12, 0.78, 0.55);
`;

export const scene = (body: string) => HELPERS + body;
