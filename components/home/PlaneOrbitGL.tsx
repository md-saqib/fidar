"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  bezelLattice,
  coreLattice,
  DEFAULT_RING,
  RINGS,
  type Lattice,
  type RingSpec,
  type Strut,
} from "./orbitGeometry";

/** fallbacks, only used if the tokens cannot be read (they always can) */
const RAMP = ["#8870ff", "#a95cff", "#d34deb", "#e43cbb", "#e52f75"];

/* ---- the instrument, in world units ---- */
const RING_R = (i: number) => 3.5 + i * 0.5;
const CORE_R = 1;
const BEZEL_R = 7.6;
/** how much room the whole instrument needs, rings plus a little air */
const REACH = 5.9;
const FOV = 42;
const POLAR = { min: 0.62, max: 2.5 };

/** how far the ring being read is turned off dead-on, so it stays a solid */
const PRESENT = { tilt: 0.3, roll: 0.16 };

export type OrbitPlane = {
  id: string;
  name: string;
  plane: string;
  /** this plane's stop on the brand ramp, 0-indexed */
  ramp: number;
};

/* ============================================================
   the shaders
   ============================================================ */

/**
 * Every line in the instrument carries light travelling along it.
 *
 * One attribute does the work: each vertex knows how far along its own path it
 * is (`aT`), so a rim built as 128 segments with `aT` running 0→1 around the
 * whole circle carries a light that circulates the ring, while a web of chords
 * with `aT` running 0→1 *per chord* carries sparks that cross each one. Same
 * shader, same cost, two completely different behaviours — and the CPU does
 * nothing at all, which is the only way to have this much motion on screen and
 * still leave the page scrolling smoothly.
 *
 * `HEADS` is how many lights share a path, spaced evenly around it. `uLit` is
 * what selecting a plane actually means: its lines run brighter and faster and
 * everything else falls back.
 */
const LINE_VERT = /* glsl */ `
  attribute float aT;
  attribute float aSeed;
  attribute vec3 aColor;
  varying float vT;
  varying float vSeed;
  varying vec3 vColor;
  void main() {
    vT = aT;
    vSeed = aSeed;
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINE_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uLit;
  uniform float uBase;
  uniform float uSpeed;
  uniform float uSharp;
  uniform float uFade;
  varying float vT;
  varying float vSeed;
  varying vec3 vColor;
  void main() {
    float speed = uSpeed * (0.7 + vSeed * 0.6) * (1.0 + uLit * 0.9);
    float glow = 0.0;
    for (int k = 0; k < HEADS; k++) {
      float head = fract(uTime * speed + vSeed * 7.13 + float(k) / float(HEADS));
      float d = abs(vT - head);
      d = min(d, 1.0 - d);
      glow += exp(-d * d * uSharp);
    }
    float wire = uBase * (0.5 + uLit * 0.85);
    float lit = glow * (0.3 + uLit * 1.3);
    gl_FragColor = vec4(vColor * (0.62 + lit * 1.15), (wire + lit * 0.9) * uFade);
  }
`;

/**
 * The junctions, as camera-facing discs sized in world space.
 *
 * Points rather than instanced geometry: at this count the difference on screen
 * is a couple of pixels and the difference in cost is an order of magnitude.
 * Each one breathes on its own phase, so a ring never pulses as a block.
 */
const NODE_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aScale;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uSize;
  uniform float uLit;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float breathe = 0.82 + 0.3 * sin(uTime * 1.4 + aSeed * 6.283);
    gl_PointSize = uSize * aScale * breathe * (1.0 + uLit * 0.8) / max(-mv.z, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * The nodes that circulate.
 *
 * Their position is not stored, it is *derived*: each one carries the two axes
 * of its own orbit (`aU`, `aV`, whose length is the radius), a phase and a
 * speed, and the vertex shader puts it where it should be at this instant. So
 * hundreds of packets travel hundreds of independent orbits for the cost of one
 * draw call and zero per-frame maths on the main thread — which is what lets
 * the riders on the rings and the satellites around the whole instrument run
 * off exactly the same shader.
 */
const ORBIT_VERT = /* glsl */ `
  attribute vec3 aU;
  attribute vec3 aV;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aScale;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uSize;
  uniform float uLit;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    float a = aPhase + uTime * aSpeed;
    vec3 p = aU * cos(a) + aV * sin(a);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * aScale * (1.0 + uLit * 1.1) / max(-mv.z, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * The face of the ring being read: a wash of its own colour inside the rim.
 *
 * Without it a ring is an outline with things drawn across it, and outlines
 * have no front or back. A breath of fill gives the live ring a surface, so it
 * reads as a plate turned toward you rather than a circle drawn on the dark.
 */
const FACE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FACE_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uFade;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float centre = pow(max(1.0 - d, 0.0), 2.0) * 0.035;
    float edge = smoothstep(0.8, 0.985, d) * (1.0 - smoothstep(0.985, 1.0, d)) * 0.1;
    float breathe = 0.85 + 0.15 * sin(uTime * 0.9);
    gl_FragColor = vec4(uColor, (centre + edge) * uFade * breathe);
  }
`;

const POINT_FRAG = /* glsl */ `
  precision highp float;
  uniform float uLit;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    // a hard centre inside a soft halo, so a node is a thing and not a smudge
    float core = smoothstep(0.2, 0.05, d);
    float halo = pow(smoothstep(0.5, 0.0, d), 2.4);
    float a = (halo * 0.5 + core) * (0.4 + uLit * 0.6);
    gl_FragColor = vec4(vColor * (0.7 + core * 1.6), a);
  }
`;

/* ============================================================
   the instrument
   ============================================================ */

/**
 * The four planes, as four rings of one instrument.
 *
 * A grid of four cards cannot make the section's argument — that these are not
 * four products but four faces of one architecture — so the argument is built
 * instead of illustrated. There is one instrument. It has a core, and four
 * rings turning around it, and each ring is wired into the core by feeders that
 * carry traffic inward. Choosing a plane swings its ring round to face you
 * while the other three fall back to edge-on hoops, so at any moment you are
 * looking *through* the structure you are reading about, held inside the
 * structure you are not.
 *
 * Each ring is built to its own geometry — a challenge dial, a braced girder, a
 * woven membrane, a branching delegation (see orbitGeometry.ts) — because four
 * identical hoops in four colours would have said the opposite of what the
 * section is for.
 *
 * Everything moves and nothing is animated by the CPU: lights circulate the
 * rims, sparks cross the webs, riders orbit each ring, satellites orbit the
 * whole instrument, and all of it is a function of one clock inside a shader.
 *
 * Drag to turn the instrument, click a ring to choose it. Scroll still drives
 * the sequence, so it reads on its own for anyone who never touches it, and a
 * click drives the scroll rather than fighting it.
 */
export default function PlaneOrbitGL({
  planes,
  active,
  onSelect,
  bias = 0,
  fade = false,
  className = "",
}: {
  planes: readonly OrbitPlane[];
  active: number;
  onSelect: (index: number) => void;
  /** world units to push the instrument right of centre, clearing the copy */
  bias?: number;
  /** fade it out to the left, so it never competes with the words */
  fade?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const hintRef = useRef<HTMLDivElement>(null);
  const [touch, setTouch] = useState(false);

  const activeRef = useRef(active);
  activeRef.current = active;
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const biasRef = useRef(bias);
  biasRef.current = bias;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // there is no dragging on a touch screen — a vertical swipe there belongs to
    // the page, so the hint must not promise something the surface will not do
    setTouch(window.matchMedia("(hover: none)").matches);

    // ---- palette, straight from the design tokens ----
    const css = getComputedStyle(document.documentElement);
    const ramp = RAMP.map(
      (fallback, i) =>
        new THREE.Color(css.getPropertyValue(`--brand-${i + 1}`).trim() || fallback),
    );
    const colourOf = (i: number) => ramp[planes[i].ramp % ramp.length];

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: "100%",
      height: "100%",
      display: "block",
      touchAction: "pan-y",
      cursor: "grab",
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

    /** everything hangs off this, so the instrument can be pushed off-centre */
    const root = new THREE.Group();
    scene.add(root);

    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    /* ============================================================
       builders
       ============================================================ */

    type LineOpts = {
      colour: THREE.Color;
      /** how visible the wire is when nothing is travelling it */
      base: number;
      /** lights sharing the path */
      heads?: number;
      speed?: number;
      /** how tight each light is — a long path needs a tighter one */
      sharp?: number;
      /** the far end's colour, if the path should travel between two */
      to?: THREE.Color;
    };

    /**
     * Lines, as one draw call.
     *
     * `path` decides what `aT` means, and therefore what the light does: along
     * a path it runs 0→1 across the *whole* list of segments, so one light
     * circulates the entire rim; otherwise it runs 0→1 on each segment, so
     * every chord gets a spark of its own.
     */
    const buildLines = (segments: Strut[], path: boolean, opts: LineOpts) => {
      const n = segments.length;
      const position = new Float32Array(n * 6);
      const t = new Float32Array(n * 2);
      const seed = new Float32Array(n * 2);
      const colours = new Float32Array(n * 6);
      const shared = Math.random();

      segments.forEach(([a, b], i) => {
        position.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
        t[i * 2] = path ? i / n : 0;
        t[i * 2 + 1] = path ? (i + 1) / n : 1;
        const s = path ? shared : Math.random();
        seed[i * 2] = s;
        seed[i * 2 + 1] = s;
        const from = opts.to ? opts.colour.clone().lerp(opts.to, i / n) : opts.colour;
        const to = opts.to
          ? opts.colour.clone().lerp(opts.to, (i + 1) / n)
          : opts.colour;
        colours.set([from.r, from.g, from.b, to.r, to.g, to.b], i * 6);
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aColor", new THREE.BufferAttribute(colours, 3));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: LINE_VERT,
          fragmentShader: LINE_FRAG,
          defines: { HEADS: Math.max(1, Math.round(opts.heads ?? 1)) },
          uniforms: {
            uTime: { value: 0 },
            uLit: { value: 0 },
            uBase: { value: opts.base },
            uSpeed: { value: opts.speed ?? 0.22 },
            uSharp: { value: opts.sharp ?? 620 },
            uFade: { value: 1 },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );

      return { object: new THREE.LineSegments(geo, material), material };
    };

    /** the junctions of a structure, as breathing discs */
    const buildNodes = (
      points: { p: THREE.Vector3; w: number }[],
      colour: THREE.Color,
    ) => {
      const n = points.length;
      const position = new Float32Array(n * 3);
      const seed = new Float32Array(n);
      const scale = new Float32Array(n);
      const colours = new Float32Array(n * 3);

      points.forEach(({ p, w }, i) => {
        position.set([p.x, p.y, p.z], i * 3);
        seed[i] = Math.random();
        scale[i] = w;
        // a little variation off the plane's own stop, so a ring has depth
        const tint = colour.clone().lerp(ramp[(i * 3) % ramp.length], 0.14);
        colours.set([tint.r, tint.g, tint.b], i * 3);
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
      geo.setAttribute("aColor", new THREE.BufferAttribute(colours, 3));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: NODE_VERT,
          fragmentShader: POINT_FRAG,
          uniforms: {
            uTime: { value: 0 },
            uSize: { value: 1 },
            uLit: { value: 0 },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );

      return { object: new THREE.Points(geo, material), material };
    };

    type Orbiter = {
      u: THREE.Vector3;
      v: THREE.Vector3;
      phase: number;
      speed: number;
      w: number;
      colour: THREE.Color;
    };

    /** anything that goes round: riders on a ring, satellites round the lot */
    const buildOrbiters = (orbiters: Orbiter[]) => {
      const n = orbiters.length;
      const position = new Float32Array(n * 3);
      const u = new Float32Array(n * 3);
      const v = new Float32Array(n * 3);
      const phase = new Float32Array(n);
      const speed = new Float32Array(n);
      const scale = new Float32Array(n);
      const colours = new Float32Array(n * 3);

      orbiters.forEach((o, i) => {
        // the shader derives the real position; this one only has to exist, so
        // three has something to compute a bounding sphere from
        position.set([o.u.x, o.u.y, o.u.z], i * 3);
        u.set([o.u.x, o.u.y, o.u.z], i * 3);
        v.set([o.v.x, o.v.y, o.v.z], i * 3);
        phase[i] = o.phase;
        speed[i] = o.speed;
        scale[i] = o.w;
        colours.set([o.colour.r, o.colour.g, o.colour.b], i * 3);
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aU", new THREE.BufferAttribute(u, 3));
      geo.setAttribute("aV", new THREE.BufferAttribute(v, 3));
      geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
      geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
      geo.setAttribute("aColor", new THREE.BufferAttribute(colours, 3));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: ORBIT_VERT,
          fragmentShader: POINT_FRAG,
          uniforms: {
            uTime: { value: 0 },
            uSize: { value: 1 },
            uLit: { value: 0 },
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );

      const points = new THREE.Points(geo, material);
      // the vertices are nowhere near where the shader draws them
      points.frustumCulled = false;
      return { object: points, material };
    };

    /** an ordered ring of points, as the closed path the light travels */
    const closedPath = (points: THREE.Vector3[]): Strut[] =>
      points.map((p, i) => [p, points[(i + 1) % points.length]] as Strut);

    /** a fragment of arc, for the markers that orbit outside the live ring */
    const arcPath = (radius: number, from: number, to: number, steps: number) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= steps; i++) {
        const a = from + ((to - from) * i) / steps;
        points.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      const segments: Strut[] = [];
      for (let i = 0; i < points.length - 1; i++) segments.push([points[i], points[i + 1]]);
      return segments;
    };

    /* ============================================================
       the core
       ============================================================ */

    const core = new THREE.Group();
    root.add(core);

    const coreShape: Lattice = coreLattice(CORE_R);
    const coreLines = buildLines(coreShape.lines, false, {
      colour: ramp[2],
      base: 0.62,
      heads: 1,
      speed: 0.3,
      sharp: 420,
    });
    const coreNodes = buildNodes(coreShape.points, ramp[2]);
    core.add(coreLines.object, coreNodes.object);

    /** the glow that makes the core a source rather than a wireframe */
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 128;
    {
      const ctx = glowCanvas.getContext("2d")!;
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,255,255,0.9)");
      g.addColorStop(0.22, "rgba(255,255,255,0.35)");
      g.addColorStop(0.55, "rgba(255,255,255,0.08)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    const halo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: track(new THREE.CanvasTexture(glowCanvas)),
          color: ramp[2],
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    halo.scale.setScalar(CORE_R * 3.4);
    // the sprite is a billboard, so it must not turn with the solid inside it
    root.add(halo);

    /* ============================================================
       the bezel
       ============================================================ */

    const bezel = new THREE.Group();
    // laid back rather than flat, so it reads as the table the instrument
    // stands on instead of a fifth ring competing with the four
    bezel.rotation.x = -Math.PI * 0.42;
    root.add(bezel);

    const bezelShape = bezelLattice(BEZEL_R, 72, 6);
    const bezelLines = buildLines(bezelShape.lines, false, {
      colour: ramp[1],
      base: 0.1,
      heads: 1,
      speed: 0.1,
      sharp: 300,
    });
    const bezelNodes = buildNodes(bezelShape.points, ramp[1]);
    bezelNodes.material.uniforms.uLit.value = 0.1;
    bezel.add(bezelLines.object, bezelNodes.object);

    /* ============================================================
       the four rings
       ============================================================ */

    type Ring = {
      /** carries the orientation the ring is swung to */
      pivot: THREE.Group;
      /** turns inside it, so the swing and the spin never fight */
      spin: THREE.Group;
      arcs: { group: THREE.Group; rate: number; material: THREE.ShaderMaterial }[];
      /** the wash inside the rim, which only the live ring gets */
      faceMat: THREE.ShaderMaterial;
      materials: THREE.ShaderMaterial[];
      /** the web fades right back when the ring is not the one being read */
      webMat: THREE.ShaderMaterial;
      nodeMat: THREE.ShaderMaterial;
      riderMat: THREE.ShaderMaterial;
      hit: THREE.Mesh;
      radius: number;
      rate: number;
      /** the rim, sampled, so a label can find the edge that is furthest out */
      samples: THREE.Vector3[];
    };

    const rings: Ring[] = planes.map((plane, i) => {
      const radius = RING_R(i);
      const colour = colourOf(i);
      const spec: RingSpec = (RINGS[plane.id] ?? DEFAULT_RING)(radius, i * 977 + 13);

      const pivot = new THREE.Group();
      const spin = new THREE.Group();
      pivot.add(spin);
      root.add(pivot);

      const rim = buildLines(closedPath(spec.rim), true, {
        colour,
        base: 0.42,
        heads: 3,
        speed: 0.085,
        sharp: 2000,
      });
      const web = buildLines(spec.web, false, {
        colour,
        base: 0.24,
        heads: 1,
        speed: 0.19,
        sharp: 1500,
      });
      // the marks and the feeders share a material: both are the instrument's
      // own scale rather than its structure, and both read fainter for it
      const ticks = buildLines(spec.ticks, false, {
        colour: colour.clone().lerp(ramp[2], 0.35),
        base: 0.22,
        heads: 1,
        speed: 0.32,
        sharp: 1100,
      });
      const nodes = buildNodes(spec.anchors, colour);

      const U = new THREE.Vector3(1, 0, 0);
      const W = new THREE.Vector3(0, 1, 0);
      const riders = buildOrbiters(
        spec.riders.map((r) => ({
          u: U.clone().multiplyScalar(r.radius),
          v: W.clone().multiplyScalar(r.radius),
          phase: r.phase,
          speed: r.speed,
          w: r.w,
          colour: colour.clone().lerp(ramp[4], 0.12),
        })),
      );

      const face = new THREE.Mesh(
        track(new THREE.CircleGeometry(radius, 64)),
        track(
          new THREE.ShaderMaterial({
            vertexShader: FACE_VERT,
            fragmentShader: FACE_FRAG,
            uniforms: {
              uColor: { value: colour },
              uFade: { value: 0 },
              uTime: { value: 0 },
            },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
          }),
        ),
      );
      pivot.add(face);

      spin.add(rim.object, web.object, ticks.object, nodes.object, riders.object);

      /* ---- the markers ----
         Three fragments of arc outside the rim, turning at their own rates.
         They carry no information, and that is exactly their job: an
         instrument that is being read should look like it is doing something
         other than being looked at. They belong to the ring being read, so
         they fade out with it. */
      const arcs = [
        { r: 1.07, from: 0.2, to: 1.5, rate: 0.24 },
        { r: 1.13, from: 2.4, to: 3.1, rate: -0.35 },
        { r: 1.19, from: 4.1, to: 5.6, rate: 0.16 },
      ].map(({ r, from, to, rate }) => {
        const group = new THREE.Group();
        const line = buildLines(arcPath(radius * r, from, to, 26), true, {
          colour: colour.clone().lerp(ramp[0], 0.3),
          base: 0.75,
          heads: 2,
          speed: 0.5,
          sharp: 900,
        });
        line.material.uniforms.uFade.value = 0;
        group.add(line.object);
        pivot.add(group);
        return { group, rate, material: line.material };
      });

      /** a generous invisible target, so the whole hoop can be pointed at */
      const hit = new THREE.Mesh(
        track(new THREE.TorusGeometry(radius, 0.62, 6, 60)),
        track(new THREE.MeshBasicMaterial({ visible: false })),
      );
      hit.userData.plane = i;
      pivot.add(hit);

      return {
        pivot,
        spin,
        faceMat: face.material as THREE.ShaderMaterial,
        arcs,
        materials: [rim.material, web.material, ticks.material],
        webMat: web.material,
        nodeMat: nodes.material,
        riderMat: riders.material,
        hit,
        radius,
        rate: 0.075 + i * 0.02,
        samples: Array.from(
          { length: 18 },
          (_, k) =>
            new THREE.Vector3(
              Math.cos((k / 18) * Math.PI * 2) * radius,
              Math.sin((k / 18) * Math.PI * 2) * radius,
              0,
            ),
        ),
      };
    });

    /* ============================================================
       what is orbiting the whole thing
       ============================================================ */

    const satellites = buildOrbiters(
      Array.from({ length: 150 }, () => {
        const radius = 6 + Math.random() * 8;
        // a random plane through the origin, as the two axes that span it
        const u = new THREE.Vector3()
          .randomDirection()
          .multiplyScalar(radius);
        const v = new THREE.Vector3()
          .randomDirection()
          .cross(u)
          .normalize()
          .multiplyScalar(radius);
        return {
          u,
          v,
          phase: Math.random() * Math.PI * 2,
          speed: (Math.random() > 0.5 ? 1 : -1) * (0.02 + Math.random() * 0.06),
          w: 0.3 + Math.random() * 0.5,
          colour: ramp[Math.floor(Math.random() * ramp.length)],
        };
      }),
    );
    satellites.material.uniforms.uLit.value = 0.06;
    root.add(satellites.object);

    /* ============================================================
       the camera, and who is driving it
       ============================================================ */

    const cam = { az: 0.55, pol: 1.15 };
    const want = { az: 0.55, pol: 1.15 };
    const vel = { az: 0, pol: 0 };

    let dragging = false;
    let pointerId = -1;
    let moved = 0;
    let last = { x: 0, y: 0 };
    let touchedAt = -1e4;
    let hovered = -1;
    let pointerInside = false;

    const el = renderer.domElement;
    const pointer = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();

    const setHover = (next: number) => {
      if (next === hovered) return;
      hovered = next;
      el.style.cursor = dragging ? "grabbing" : next >= 0 ? "pointer" : "grab";
      labelsRef.current.forEach((label, i) => {
        if (label) label.dataset.hover = i === next ? "true" : "false";
      });
    };

    const pick = () => {
      if (!pointerInside) return setHover(-1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(
        rings.map((r) => r.hit),
        false,
      )[0];
      setHover(hit ? (hit.object.userData.plane as number) : -1);
    };

    const trackPointer = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
    };

    const onDown = (e: PointerEvent) => {
      trackPointer(e);
      // Touch keeps the page scrollable: a vertical swipe inside a pinned
      // section has to reach the scroller. Taps still choose a ring.
      if (e.pointerType === "touch") return;
      dragging = true;
      pointerId = e.pointerId;
      last = { x: e.clientX, y: e.clientY };
      moved = 0;
      vel.az = 0;
      vel.pol = 0;
      touchedAt = performance.now();
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
      hintRef.current?.setAttribute("data-used", "true");
    };

    const onMove = (e: PointerEvent) => {
      trackPointer(e);
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      moved += Math.abs(dx) + Math.abs(dy);
      vel.az = -dx * 0.0055;
      vel.pol = -dy * 0.0045;
      want.az += vel.az;
      want.pol = THREE.MathUtils.clamp(want.pol + vel.pol, POLAR.min, POLAR.max);
      touchedAt = performance.now();
    };

    const onUp = (e: PointerEvent) => {
      const wasDragging = dragging;
      if (dragging && e.pointerId === pointerId) {
        dragging = false;
        pointerId = -1;
        el.releasePointerCapture?.(e.pointerId);
        el.style.cursor = hovered >= 0 ? "pointer" : "grab";
      }
      if (!wasDragging || moved < 6) {
        trackPointer(e);
        pick();
        if (hovered >= 0) {
          selectRef.current(hovered);
          hintRef.current?.setAttribute("data-used", "true");
        }
      }
      touchedAt = performance.now();
    };

    const onLeave = () => {
      pointerInside = false;
      setHover(-1);
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);

    /* ---- sizing ---- */
    let camDist = 16;
    /**
     * Turns a node's size in world units into `gl_PointSize`, which is in
     * device pixels. Without it a node is a fixed number of pixels however far
     * away it is, and the instrument loses all its depth the moment it turns.
     */
    let projScale = 1;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Fit rather than guess: the instrument is a sphere of known radius sitting
      // `bias` units to one side, so the distance that just contains it is a
      // calculation, not a magic number — and the same one holds a phone's
      // near-square frame and a desktop's wide one without a breakpoint.
      const half = Math.tan((FOV * Math.PI) / 360);
      camDist = Math.max(
        REACH / half,
        (REACH + Math.abs(biasRef.current)) / (half * camera.aspect),
      );
      camera.updateProjectionMatrix();
      projScale = (h * renderer.getPixelRatio()) / (2 * Math.tan((FOV * Math.PI) / 360));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
      rootMargin: "180px",
    });
    io.observe(host);

    /* ============================================================
       the loop
       ============================================================ */

    const Z = new THREE.Vector3(0, 0, 1);
    const X = new THREE.Vector3(1, 0, 0);
    const right = new THREE.Vector3();
    const camLocal = new THREE.Vector3();
    const worldAnchor = new THREE.Vector3();
    const centre = new THREE.Vector3();
    const qFace = new THREE.Quaternion();
    const qRoll = new THREE.Quaternion();
    const qTilt = new THREE.Quaternion();
    const qTarget = new THREE.Quaternion();

    let raf = 0;
    let lastFrame = performance.now();
    let elapsed = 0;
    /** spikes when the choice changes, and decays — the instrument reacting */
    let flash = 0;
    let flashedOn = -1;

    /** every disc field, and how wide one of its discs is in world units */
    const pointSizes = new Map<THREE.ShaderMaterial, number>([
      [coreNodes.material, 0.1],
      [bezelNodes.material, 0.05],
      [satellites.material, 0.04],
      ...rings.flatMap(
        (r) =>
          [
            [r.nodeMat, 0.075],
            [r.riderMat, 0.135],
          ] as [THREE.ShaderMaterial, number][],
      ),
    ]);

    const lineMaterials = [
      coreLines.material,
      bezelLines.material,
      ...rings.flatMap((r) => [...r.materials, ...r.arcs.map((a) => a.material)]),
    ];

    const ease = (from: number, to: number, k: number) => from + (to - from) * k;

    /**
     * Where a ring's label goes.
     *
     * Not a fixed point on the rim: a hoop seen edge-on projects almost onto
     * its own centre, and four labels then pile up on top of the core. So each
     * ring's rim is sampled and the label takes the point that lands furthest
     * from the centre on screen — the outer edge of the hoop, wherever that has
     * swung to. The labels separate themselves, because the rings are rolled to
     * different clock positions in the first place.
     */
    const placed = rings.map(() => ({ x: 0, y: 0, depth: 0 }));

    const placeLabels = () => {
      const { clientWidth: w, clientHeight: h } = host;
      const live = activeRef.current;

      centre.set(0, 0, 0);
      root.localToWorld(centre);
      centre.project(camera);
      const cx = (centre.x * 0.5 + 0.5) * w;
      const cy = (-centre.y * 0.5 + 0.5) * h;

      rings.forEach((ring, i) => {
        let bestX = cx;
        let bestY = cy;
        let bestD = -1;
        let bestDepth = camDist;
        for (const sample of ring.samples) {
          worldAnchor.copy(sample);
          ring.pivot.localToWorld(worldAnchor);
          const depth = camera.position.distanceTo(worldAnchor);
          worldAnchor.project(camera);
          const x = (worldAnchor.x * 0.5 + 0.5) * w;
          const y = (-worldAnchor.y * 0.5 + 0.5) * h;
          // furthest from the core, and biased upward so labels sit above the
          // structure rather than under it where the rail is
          const d = Math.hypot(x - cx, y - cy) - (y - cy) * 0.35;
          if (d > bestD) {
            bestD = d;
            bestX = x;
            bestY = y;
            bestDepth = depth;
          }
        }

        placed[i] = { x: bestX, y: bestY, depth: bestDepth };
      });

      // Two hoops can present their outer edge in nearly the same place, and
      // two labels on top of each other are worse than one in the wrong place.
      // A couple of passes push the overlapping ones apart vertically, live one
      // first so it keeps the spot it earned.
      const order = [live, ...placed.map((_, i) => i).filter((i) => i !== live)];
      for (let pass = 0; pass < 3; pass++) {
        for (let a = 0; a < order.length; a++) {
          for (let b = a + 1; b < order.length; b++) {
            const p = placed[order[a]];
            const q = placed[order[b]];
            if (Math.abs(p.x - q.x) > 96) continue;
            const dy = q.y - p.y;
            if (Math.abs(dy) > 26) continue;
            const push = (26 - Math.abs(dy)) * 0.5 + 1;
            q.y += dy >= 0 ? push : -push;
          }
        }
      }

      rings.forEach((ring, i) => {
        const label = labelsRef.current[i];
        if (!label) return;
        const { x, y, depth } = placed[i];
        // a label that has run off the edge of a phone-width frame is a label
        // with half its name missing, so the frame wins over the geometry
        const pad = label.offsetWidth / 2 + 8;
        const clampedX = THREE.MathUtils.clamp(x, pad, Math.max(pad, w - pad));
        const clampedY = THREE.MathUtils.clamp(y, 16, Math.max(16, h - 16));
        label.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -50%)`;
        const near = THREE.MathUtils.clamp(
          (camDist + ring.radius - depth) / (2 * ring.radius),
          0,
          1,
        );
        label.style.opacity = String(i === live ? 1 : 0.25 + near * 0.45);
        label.style.zIndex = String(Math.round(near * 20));
      });
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!onScreen) return;

      const now = performance.now();
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      if (!reduced) elapsed += dt;
      const t = elapsed;
      const live = activeRef.current;

      if (live !== flashedOn) {
        flashedOn = live;
        flash = 1;
      }
      flash = Math.max(0, flash - dt * 1.6);

      // ---- camera ----
      if (!reduced) {
        if (!dragging) {
          want.az += vel.az;
          vel.az *= 0.93;
          want.pol = THREE.MathUtils.clamp(want.pol + vel.pol, POLAR.min, POLAR.max);
          vel.pol *= 0.93;
          // left alone, it keeps turning — an instrument that has stopped
          // looks broken rather than still
          if (now - touchedAt > 2400) want.az += dt * 0.05;
        }
        cam.az += (want.az - cam.az) * 0.11;
        cam.pol += (want.pol - cam.pol) * 0.11;
      } else {
        cam.az = want.az;
        cam.pol = want.pol;
      }

      camera.position.set(
        Math.sin(cam.pol) * Math.sin(cam.az),
        Math.cos(cam.pol),
        Math.sin(cam.pol) * Math.cos(cam.az),
      );
      camera.position.multiplyScalar(camDist);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      // push the instrument off-centre, so it clears the copy at every angle
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      root.position.copy(right).multiplyScalar(biasRef.current);
      root.updateMatrixWorld(true);

      // ---- the rings swing ----
      // The ring being read turns to face the camera; the other three fall
      // back to steep hoops, each rolled to its own clock position so they
      // stay four objects rather than collapsing into one line. All of it is
      // computed against where the camera *is*, so it survives being dragged.
      camLocal.copy(camera.position);
      root.worldToLocal(camLocal);
      camLocal.normalize();
      qFace.setFromUnitVectors(Z, camLocal);

      rings.forEach((ring, i) => {
        const isLive = i === live;
        const drift = reduced ? 0 : Math.sin(t * 0.24 + i * 1.7) * 0.09;
        const roll = isLive
          ? PRESENT.roll
          : i * 1.05 + (reduced ? 0 : t * 0.05) + (i === hovered ? 0.2 : 0);
        const tilt = isLive
          ? PRESENT.tilt + drift
          : 1.16 + i * 0.09 + drift + (i === hovered ? -0.22 : 0);

        qRoll.setFromAxisAngle(Z, roll);
        qTilt.setFromAxisAngle(X, tilt);
        qTarget.copy(qFace).multiply(qRoll).multiply(qTilt);
        if (reduced) ring.pivot.quaternion.copy(qTarget);
        else ring.pivot.quaternion.slerp(qTarget, 1 - Math.pow(0.001, dt * 0.9));

        if (!reduced) {
          ring.spin.rotation.z += dt * ring.rate * (isLive ? 1.9 : 1);
          ring.arcs.forEach((arc) => (arc.group.rotation.z += dt * arc.rate));
        }

        const lit = isLive ? 1 : i === hovered ? 0.4 : 0;
        const k = 1 - Math.pow(0.001, dt * 1.6);
        const level = ease(ring.nodeMat.uniforms.uLit.value, lit, k);
        ring.nodeMat.uniforms.uLit.value = level;
        ring.riderMat.uniforms.uLit.value = level;
        for (const m of ring.materials) m.uniforms.uLit.value = level;
        // the web is the ring's argument, and only the live one gets to make
        // it — four structures at once is a thicket, one is a diagram
        ring.webMat.uniforms.uFade.value = ease(
          ring.webMat.uniforms.uFade.value,
          isLive ? 1 : 0.09,
          k,
        );
        ring.faceMat.uniforms.uTime.value = t;
        ring.faceMat.uniforms.uFade.value = ease(
          ring.faceMat.uniforms.uFade.value,
          isLive ? 1 : 0,
          k,
        );
        for (const arc of ring.arcs) {
          arc.material.uniforms.uFade.value = ease(
            arc.material.uniforms.uFade.value,
            isLive ? 1 : 0,
            k,
          );
        }
      });

      // ---- the core ----
      if (!reduced) {
        core.rotation.y = t * 0.11;
        core.rotation.x = Math.sin(t * 0.19) * 0.3;
        bezel.rotation.z = t * 0.03;
        satellites.object.rotation.y = t * 0.012;
      }
      const beat = 0.5 + Math.sin(t * 1.3) * 0.12 + flash * 0.7;
      coreLines.material.uniforms.uLit.value = beat;
      coreNodes.material.uniforms.uLit.value = beat;
      halo.material.opacity = 0.4 + Math.sin(t * 1.3) * 0.07 + flash * 0.35;
      halo.scale.setScalar(CORE_R * (3.4 + flash * 1.3));

      // ---- one clock, everywhere ----
      pointSizes.forEach((size, material) => {
        material.uniforms.uTime.value = t;
        material.uniforms.uSize.value = size * projScale;
      });
      for (const m of lineMaterials) m.uniforms.uTime.value = t;

      if (pointerInside && !dragging) pick();

      renderer.render(scene, camera);
      placeLabels();
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      io.disconnect();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Built once. Choosing a plane reaches the loop through `activeRef`,
    // because rebuilding a WebGL context on every scroll step is not a thing
    // to do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planes]);

  return (
    <div className={`relative ${className}`} data-active={active}>
      <div
        ref={hostRef}
        className="absolute inset-0"
        style={
          fade
            ? {
                maskImage:
                  "linear-gradient(90deg, transparent 1%, rgba(0,0,0,0.35) 18%, #000 42%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent 1%, rgba(0,0,0,0.35) 18%, #000 42%)",
              }
            : undefined
        }
      />

      {/* ---- the labels ----
          Real buttons, positioned from the projected rim each frame. They are
          the keyboard path into the scene as well as its type: everything the
          raycaster does with a pointer, Tab and Enter do without one. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {planes.map((plane, i) => (
          <button
            key={plane.id}
            type="button"
            ref={(node) => {
              labelsRef.current[i] = node;
            }}
            onClick={() => onSelect(i)}
            aria-current={i === active ? "true" : undefined}
            data-hover="false"
            style={{
              borderColor:
                i === active ? `var(--brand-${plane.ramp + 1})` : "rgba(255,255,255,0.14)",
            }}
            className="pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full border bg-[#0a0612]/70 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-sm transition-[border-color,color] duration-300 will-change-transform data-[hover=true]:border-white/60 data-[hover=true]:text-white"
          >
            <span
              aria-hidden
              className="h-[5px] w-[5px] shrink-0 rounded-full"
              style={{ background: `var(--brand-${plane.ramp + 1})` }}
            />
            {plane.name}
          </button>
        ))}
      </div>

      {/* ---- the invitation ----
          An instrument you can turn looks exactly like one you cannot until
          somebody tries. It says so once, and leaves when it is acted on. */}
      <div
        ref={hintRef}
        aria-hidden
        data-used="false"
        className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-[#0a0612]/60 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/45 backdrop-blur-sm transition-opacity duration-700 data-[used=true]:opacity-0"
      >
        <span className="text-white/70">⌖</span>
        {touch ? "Tap a ring to read it" : "Drag to turn · pick a ring"}
      </div>
    </div>
  );
}
