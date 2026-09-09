"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useTheme } from "@/lib/useTheme";
import {
  boundary,
  CAMERA_KEYS,
  convergence,
  coreLattice,
  CORE_KEYS,
  crossings,
  DEFAULT_FIGURE,
  emphasis,
  FIGURES,
  RING_KEYS,
  sample,
  shellLattice,
  type RingFigure,
} from "./instrumentGeometry";

/** fallbacks, only used if the tokens cannot be read (they always can) */
const RAMP = ["#8870ff", "#a95cff", "#d34deb", "#e43cbb", "#e52f75"];

/* ---- the instrument, in world units ---- */
const CORE_R = 0.78;
const SHELL_R = 5.9;
/**
 * How much room the framing assumes the instrument needs. Deliberately less
 * than its widest state: at full stretch the outermost ring is allowed to run
 * off the top and bottom of the frame, which is what stops a hero object from
 * reading as a diagram sitting politely inside a box.
 */
const REACH = 5.6;
const FOV = 42;

/* ---- how much of the depth cue each layer gets ---- */
const PARALLAX = { az: 0.055, pol: 0.04 };

/**
 * The part of the frame the words have, as fractions of it.
 *
 * The wide reading is a split: the copy is a column down the left and the rail
 * runs along the foot, so a label belongs to the right of the one and above the
 * other. There is deliberately no band across the middle any more — the plane's
 * name is in the column with the rest of its terms rather than set across the
 * object — and removing it is what stops a label being bounced back over the
 * reading to dodge a name that is no longer there.
 *
 * Only applies where the words share the frame, which is what `fade` says. In
 * the narrow reading the instrument has a box to itself and only the frame
 * constrains it. See `placeLabels`, the one thing that reads this.
 */
const KEEP = { column: 0.46, foot: 0.86 };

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
 * How a fragment leaves the shader, and the whole of the light theme.
 *
 * Every material in this scene is additively blended: the object is not lit,
 * it *is* the light, and each pass adds to what is already there. That is why
 * it needs a dark room — add light to white and you get white, so on paper the
 * entire instrument would render as a faint nothing.
 *
 * So on paper it stops adding light and starts laying down pigment. Every
 * fragment shader here already computes its result in two halves: a colour,
 * and a gain that says how hard this fragment is being driven. In the dark
 * room the gain multiplies the colour, which is brightness. On paper the same
 * gain multiplies the *alpha* instead, which is density — a rim being driven
 * twice as hard is twice as opaque rather than twice as bright — and the
 * material switches to normal blending to composite it. One number, read two
 * ways, and the geometry, the animation and the hierarchy are untouched.
 *
 * The colour is knocked back on paper because the ramp was chosen to glow in a
 * dark room, and a violet that reads as light against black reads as washed
 * out against white. 0.66 is where the ramp still says violet-through-rose
 * while holding contrast against `--canvas`, and the 1.9 on alpha is what
 * stops a wireframe tuned to accumulate additively from reading as a sketch
 * when each pass is composited once instead.
 */
const SHIP = /* glsl */ `
  uniform float uPaper;

  vec4 ship(vec3 col, float gain, float alpha) {
    if (uPaper < 0.5) return vec4(col * gain, alpha);
    return vec4(col * 0.66, clamp(alpha * gain * 1.9, 0.0, 1.0));
  }
`;

/**
 * One function turns a ring into geometry, and it is the only place in the
 * whole scene where a position is decided.
 *
 * A ring element is stored as an angle and a fraction of the rim's radius —
 * never as a point — so the radius, the lobing and the out-of-plane warp are
 * free to be animated by scroll without a single buffer ever being rewritten.
 * The rim, its graduations, the structure spanning it, its junctions and the
 * packets riding it all resolve through this, which is why they deform
 * together as one object instead of drifting apart into four.
 *
 * `uDrift` is the fourth state: past a certain point each element starts
 * wandering off its own seed, so the system stops being a mechanism and starts
 * behaving like a population. `aSpeed` is what makes a rider travel.
 */
const RING_POS = /* glsl */ `
  uniform float uRadius;
  uniform float uAmp;
  uniform float uLobes;
  uniform float uWarp;
  uniform float uPhase;
  uniform float uTime;
  uniform float uDrift;

  vec3 ringPos(float angle, float rad, float seed, float speed) {
    float a = angle + speed * uTime;
    float r = rad;
    if (uDrift > 0.0001) {
      a += uDrift * 0.10 * sin(uTime * (0.5 + seed * 0.9) + seed * 31.0);
      r *= 1.0 + uDrift * 0.06 * cos(uTime * (0.4 + seed * 0.6) + seed * 17.0);
    }
    float span = uRadius * r * (1.0 + uAmp * cos(uLobes * a + uPhase));
    return vec3(
      cos(a) * span,
      sin(a) * span,
      uWarp * sin(a * 2.0 + uPhase) * mix(0.3, 1.0, r)
    );
  }
`;

const RING_LINE_VERT = /* glsl */ `
  attribute float aAngle;
  attribute float aRad;
  attribute float aT;
  attribute float aSeed;
  attribute float aOrder;
  varying float vT;
  varying float vSeed;
  varying float vOrder;
  ${RING_POS}
  void main() {
    vT = aT;
    vSeed = aSeed;
    vOrder = aOrder;
    gl_Position = projectionMatrix * modelViewMatrix
      * vec4(ringPos(aAngle, aRad, aSeed, 0.0), 1.0);
  }
`;

/**
 * Light travelling a path.
 *
 * `aT` decides what that means and costs nothing either way: on a rim it runs
 * 0→1 around the whole circle, so one light circulates the ring; on a web of
 * chords it runs 0→1 per chord, so every chord gets a spark of its own. Same
 * shader, same draw call, two completely different behaviours, and the CPU
 * does none of it.
 *
 * `uForm` is how much of the figure exists yet, and `vOrder` staggers that
 * across the structure so a figure draws itself in a sweep and undraws the
 * same way as its state passes. `uChurn` is the fourth state only: paths there
 * form and dissolve on their own clock rather than holding still.
 */
const LINE_FRAG = /* glsl */ `
  precision highp float;
  ${SHIP}
  uniform float uTime;
  uniform float uLit;
  uniform float uBase;
  uniform float uSpeed;
  uniform float uSharp;
  uniform float uForm;
  uniform float uChurn;
  uniform vec3 uColor;
  uniform vec3 uDim;
  varying float vT;
  varying float vSeed;
  varying float vOrder;
  void main() {
    float form = clamp((uForm - vOrder * 0.4) / 0.6, 0.0, 1.0);
    if (form <= 0.002) discard;

    // Paths that come and go, not paths that disappear: the floor stays high
    // enough that the figure is legible at every instant and it is the
    // *emphasis* travelling round it that reads as forming and dissolving.
    float churn = mix(
      1.0,
      0.58 + 0.42 * smoothstep(-0.35, 0.35, sin(uTime * 0.5 + vSeed * 24.0)),
      uChurn
    );

    float glow = 0.0;
    for (int k = 0; k < HEADS; k++) {
      float head = fract(uTime * uSpeed + vSeed * 7.13 + float(k) / float(HEADS));
      float d = abs(vT - head);
      d = min(d, 1.0 - d);
      glow += exp(-d * d * uSharp);
    }

    // Colour is the hierarchy: a plane that is not being read falls back to the
    // instrument's structural grey rather than to a dimmer version of its own
    // hue, so there is never more than one colour making a claim at a time.
    vec3 col = mix(uDim, uColor, uLit);
    float wire = uBase * (0.34 + uLit * 0.92);
    float lit = glow * (0.14 + uLit * 0.86);
    gl_FragColor = ship(col, 0.9 + uLit * 0.45 + lit * 1.1, (wire + lit * 0.62) * form * churn);
  }
`;

const RING_POINT_VERT = /* glsl */ `
  attribute float aAngle;
  attribute float aRad;
  attribute float aSeed;
  attribute float aSpeed;
  attribute float aScale;
  uniform float uSize;
  uniform float uLit;
  uniform float uForm;
  uniform vec3 uColor;
  uniform vec3 uDim;
  varying vec3 vColor;
  varying float vAlpha;
  ${RING_POS}
  void main() {
    vColor = mix(uDim, uColor, uLit);
    vAlpha = (0.42 + uLit * 0.58) * uForm;
    vec4 mv = modelViewMatrix * vec4(ringPos(aAngle, aRad, aSeed, aSpeed), 1.0);
    float breathe = 0.86 + 0.22 * sin(uTime * 1.2 + aSeed * 6.283);
    gl_PointSize = uSize * aScale * breathe * (0.75 + uLit * 0.45) / max(-mv.z, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

/**
 * The background layer.
 *
 * Position is derived rather than stored: each mote carries the two axes of
 * its own orbit, a phase and a rate, and the vertex shader puts it where it
 * should be at this instant. `uSpread` breathes the whole field with scroll,
 * so the depth behind the instrument moves with the sequence — slower than the
 * structure in front of it, which is the entire trick to depth.
 */
const MOTE_VERT = /* glsl */ `
  attribute vec3 aU;
  attribute vec3 aV;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aScale;
  attribute float aTint;
  uniform float uTime;
  uniform float uSize;
  uniform float uSpread;
  uniform vec3 uColor;
  uniform vec3 uDim;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = mix(uDim, uColor, aTint);
    float a = aPhase + uTime * aSpeed;
    vec4 mv = modelViewMatrix * vec4((aU * cos(a) + aV * sin(a)) * uSpread, 1.0);
    // far motes are dimmer as well as smaller, so the field has a back to it
    vAlpha = smoothstep(46.0, 12.0, -mv.z) * 0.55;
    gl_PointSize = uSize * aScale / max(-mv.z, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`;

const POINT_FRAG = /* glsl */ `
  precision highp float;
  ${SHIP}
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    // a hard centre inside a soft halo, so a node is a thing and not a smudge
    float core = smoothstep(0.18, 0.04, d);
    float halo = pow(smoothstep(0.5, 0.0, d), 2.6);
    gl_FragColor = ship(vColor, 0.72 + core * 1.5, (halo * 0.38 + core * 0.85) * vAlpha);
  }
`;

/**
 * The boundary, lit on its own grazing edge.
 *
 * A wire sphere drawn evenly is a globe, which is the one thing this section
 * must not look like. Weighting every line by how side-on it is turns the same
 * geometry into a surface seen edge-first: bright where it curves away, almost
 * gone where it faces you. So it reads as an enclosure the instrument sits
 * inside rather than as a ball drawn around it.
 */
const SHELL_VERT = /* glsl */ `
  attribute vec3 aNormal;
  varying float vRim;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vRim = 1.0 - abs(dot(normalize(normalMatrix * aNormal), normalize(-mv.xyz)));
    gl_Position = projectionMatrix * mv;
  }
`;

const SHELL_FRAG = /* glsl */ `
  precision highp float;
  ${SHIP}
  uniform vec3 uColor;
  uniform float uFade;
  varying float vRim;
  void main() {
    float a = (0.06 + vRim * vRim * 0.62) * uFade;
    if (a <= 0.002) discard;
    // the boundary is drawn flat — its grazing edge is already in the alpha,
    // so there is no gain to trade and the two themes differ only in blending
    gl_FragColor = ship(uColor, 1.0, a);
  }
`;

/* ============================================================
   the instrument
   ============================================================ */

/**
 * The four planes, as one instrument that scroll rebuilds.
 *
 * A grid of four cards cannot make the section's argument — that these are not
 * four products but four faces of one architecture — so the argument is built
 * rather than illustrated, and then it is *moved through*. There is one object
 * on stage for the entire section. It never cuts, never dissolves, and is
 * never rebuilt: scroll drives five arrangements of the same rings, the same
 * core and the same structure, and every frame is an interpolation between two
 * of them.
 *
 *   compact     four hoops nested tight, the dial resolving out of them
 *   layered     they expand into separate planes, the braced ring trussing up
 *   structured  they square up, a boundary arrives, paths cross it or stop
 *   alive       symmetry breaks, nodes wander, connections form and dissolve
 *   converged   one axis, evenly stepped: everything lit at once, and released
 *
 * Nothing here runs on a timer that scroll does not own. The camera arc, the
 * radii, the tilts, the emphasis, the boundary and the core are all read off
 * one number, so scrolling up runs the entire transformation backwards and
 * stopping stops it exactly where it stands. The only free-running clock is
 * the light travelling the paths, which is texture rather than sequence.
 *
 * Everything moves and the CPU animates almost none of it: four scalar
 * uniforms per ring per frame, and the shaders do the rest.
 */
export default function PlaneInstrumentGL({
  planes,
  progressRef,
  active,
  onSelect,
  bias = 0,
  lift = 0,
  fade = false,
  smooth = false,
  className = "",
}: {
  planes: readonly OrbitPlane[];
  /** the section's own 0→1, read every frame — never a React re-render */
  progressRef: RefObject<number>;
  active: number;
  onSelect: (index: number) => void;
  /** world units to push the instrument right of centre, clearing the copy */
  bias?: number;
  /** world units to lift it above centre, clearing the rail */
  lift?: number;
  /** fade it out to the left, so it never competes with the words */
  fade?: boolean;
  /** ease toward the incoming progress instead of tracking it directly */
  smooth?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * Light theme, from the instrument's point of view.
   *
   * Everything else on the site themes itself in CSS. This cannot: its palette
   * is compiled into shaders and its blending is set on materials, neither of
   * which a custom property reaches. So the scene is torn down and rebuilt on
   * a theme change — which is what the effect's dependency on this is for, and
   * is affordable precisely because flipping the switch is a deliberate act
   * that happens once, not something scroll does sixty times a second.
   */
  const paper = useTheme() === "light";

  const activeRef = useRef(active);
  activeRef.current = active;
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const biasRef = useRef(bias);
  biasRef.current = bias;
  const liftRef = useRef(lift);
  liftRef.current = lift;
  const smoothRef = useRef(smooth);
  smoothRef.current = smooth;
  const fadeRef = useRef(fade);
  fadeRef.current = fade;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /** the narrow reading gets the same sequence with less of everything in it */
    const lite = window.innerWidth < 1024;

    // ---- palette, straight from the design tokens ----
    const css = getComputedStyle(document.documentElement);
    const ramp = RAMP.map(
      (fallback, i) =>
        new THREE.Color(css.getPropertyValue(`--brand-${i + 1}`).trim() || fallback),
    );
    /**
     * What a plane looks like when it is not the one being read. A cool grey
     * with the faintest violet in it: still the instrument, but making no
     * claim. Every ring falls back to this, which is what leaves exactly one
     * colour on stage at a time.
     */
    const DIM = new THREE.Color(paper ? "#4d5273" : "#7c88b4");
    const colourOf = (i: number) => ramp[planes[i].ramp % ramp.length];

    /**
     * The two decisions the theme actually makes, shared by every material so
     * neither can be made twice. See SHIP for what `uPaper` does inside a
     * shader; the blending is the other half of the same idea — add light in
     * the dark room, composite pigment on paper.
     */
    const uPaper = { value: paper ? 1 : 0 };
    const BLEND = paper ? THREE.NormalBlending : THREE.AdditiveBlending;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !lite,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 1.75));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: "100%",
      height: "100%",
      display: "block",
      touchAction: "pan-y",
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);

    /** everything hangs off this, so the instrument can be framed off-centre */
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

    /** the shape uniforms one ring shares across every material it owns */
    type Shape = Record<string, { value: number }>;

    const makeShape = (lobes: number): Shape => ({
      uRadius: { value: 1 },
      uAmp: { value: 0 },
      uLobes: { value: lobes },
      uWarp: { value: 0 },
      uPhase: { value: 0 },
      uTime: { value: 0 },
      uDrift: { value: 0 },
    });

    type LineOpts = {
      colour: THREE.Color;
      /** how visible the wire is when nothing is travelling it */
      base: number;
      /** lights sharing the path */
      heads?: number;
      speed?: number;
      /** how tight each light is — a long path needs a tighter one */
      sharp?: number;
    };

    /**
     * Lines of a ring, as one draw call.
     *
     * `path` decides what `aT` means, and so what the light does: along a path
     * it runs 0→1 across the whole list of segments, so one light circulates
     * the entire rim; otherwise it runs 0→1 on each segment, so every chord
     * gets a spark of its own.
     */
    const buildRingLines = (
      segments: { a: number; rad: number; order: number }[][],
      path: boolean,
      shape: Shape,
      opts: LineOpts,
    ) => {
      const n = segments.length;
      const position = new Float32Array(n * 6);
      const angle = new Float32Array(n * 2);
      const rad = new Float32Array(n * 2);
      const t = new Float32Array(n * 2);
      const seed = new Float32Array(n * 2);
      const order = new Float32Array(n * 2);
      const shared = Math.random();

      segments.forEach(([a, b], i) => {
        // the shader derives the real position; these only have to exist, so
        // three has something to compute a bounding sphere from
        position.set([0, 0, 0, 0, 0, 0], i * 6);
        angle[i * 2] = a.a;
        angle[i * 2 + 1] = b.a;
        rad[i * 2] = a.rad;
        rad[i * 2 + 1] = b.rad;
        t[i * 2] = path ? i / n : 0;
        t[i * 2 + 1] = path ? (i + 1) / n : 1;
        const s = path ? shared : Math.random();
        seed[i * 2] = s;
        seed[i * 2 + 1] = s;
        order[i * 2] = a.order;
        order[i * 2 + 1] = a.order;
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1));
      geo.setAttribute("aRad", new THREE.BufferAttribute(rad, 1));
      geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: RING_LINE_VERT,
          fragmentShader: LINE_FRAG,
          defines: { HEADS: Math.max(1, Math.round(opts.heads ?? 1)) },
          uniforms: {
            ...shape,
            uLit: { value: 0 },
            uBase: { value: opts.base },
            uSpeed: { value: opts.speed ?? 0.2 },
            uSharp: { value: opts.sharp ?? 900 },
            uForm: { value: 0 },
            uChurn: { value: 0 },
            uColor: { value: opts.colour },
            uDim: { value: DIM },
            uPaper,
          },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );

      const object = new THREE.LineSegments(geo, material);
      object.frustumCulled = false;
      return { object, material };
    };

    /** the junctions and the packets of a ring, as camera-facing discs */
    const buildRingPoints = (
      points: { a: number; rad: number; w: number; speed?: number }[],
      shape: Shape,
      colour: THREE.Color,
    ) => {
      const n = points.length;
      const position = new Float32Array(n * 3);
      const angle = new Float32Array(n);
      const rad = new Float32Array(n);
      const seed = new Float32Array(n);
      const speed = new Float32Array(n);
      const scale = new Float32Array(n);

      points.forEach((point, i) => {
        angle[i] = point.a;
        rad[i] = point.rad;
        seed[i] = Math.random();
        speed[i] = point.speed ?? 0;
        scale[i] = point.w;
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1));
      geo.setAttribute("aRad", new THREE.BufferAttribute(rad, 1));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: RING_POINT_VERT,
          fragmentShader: POINT_FRAG,
          uniforms: {
            ...shape,
            uSize: { value: 1 },
            uLit: { value: 0 },
            uForm: { value: 1 },
            uColor: { value: colour },
            uDim: { value: DIM },
            uPaper,
          },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );

      const object = new THREE.Points(geo, material);
      object.frustumCulled = false;
      return { object, material };
    };

    /** plain world-space lines: the core, and what crosses the boundary */
    const buildLines = (
      segments: [THREE.Vector3, THREE.Vector3][],
      path: boolean,
      opts: LineOpts & { time: { value: number } },
    ) => {
      const n = segments.length;
      const position = new Float32Array(n * 6);
      const t = new Float32Array(n * 2);
      const seed = new Float32Array(n * 2);
      const order = new Float32Array(n * 2);
      const shared = Math.random();

      segments.forEach(([a, b], i) => {
        position.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
        t[i * 2] = path ? i / n : 0;
        t[i * 2 + 1] = path ? (i + 1) / n : 1;
        const s = path ? shared : Math.random();
        seed[i * 2] = s;
        seed[i * 2 + 1] = s;
      });

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: /* glsl */ `
            attribute float aT;
            attribute float aSeed;
            attribute float aOrder;
            varying float vT;
            varying float vSeed;
            varying float vOrder;
            void main() {
              vT = aT;
              vSeed = aSeed;
              vOrder = aOrder;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: LINE_FRAG,
          defines: { HEADS: Math.max(1, Math.round(opts.heads ?? 1)) },
          uniforms: {
            uTime: opts.time,
            uLit: { value: 0 },
            uBase: { value: opts.base },
            uSpeed: { value: opts.speed ?? 0.2 },
            uSharp: { value: opts.sharp ?? 900 },
            uForm: { value: 1 },
            uChurn: { value: 0 },
            uColor: { value: opts.colour },
            uDim: { value: DIM },
            uPaper,
          },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );

      return { object: new THREE.LineSegments(geo, material), material };
    };

    /** one clock for everything that is texture rather than sequence */
    const clock = { value: 0 };

    /* ============================================================
       the core — the one thing that never moves
       ============================================================ */

    const core = new THREE.Group();
    root.add(core);

    const lattice = coreLattice(CORE_R);
    const coreLines = buildLines(lattice.lines, false, {
      colour: ramp[2],
      base: 0.66,
      heads: 1,
      speed: 0.28,
      sharp: 420,
      time: clock,
    });
    core.add(coreLines.object);

    // the core's nodes are the one set that is genuinely fixed in space, so
    // they use the plain vertex path rather than the ring one
    const coreNodeMat = (() => {
      const n = lattice.points.length;
      const position = new Float32Array(n * 3);
      const seed = new Float32Array(n);
      const scale = new Float32Array(n);
      lattice.points.forEach(({ p, w }, i) => {
        position.set([p.x, p.y, p.z], i * 3);
        seed[i] = Math.random();
        scale[i] = w;
      });
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));

      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: /* glsl */ `
            attribute float aSeed;
            attribute float aScale;
            uniform float uTime;
            uniform float uSize;
            uniform float uLit;
            uniform vec3 uColor;
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vColor = uColor;
              vAlpha = 0.4 + uLit * 0.6;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              float breathe = 0.85 + 0.25 * sin(uTime * 1.5 + aSeed * 6.283);
              gl_PointSize = uSize * aScale * breathe * (0.8 + uLit * 0.7) / max(-mv.z, 0.001);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: POINT_FRAG,
          uniforms: {
            uTime: clock,
            uSize: { value: 1 },
            uLit: { value: 0.5 },
            // The core's nodes are the brightest thing in the scene, so in the
            // dark room they are lifted toward white. On paper that is exactly
            // backwards — the brightest thing has to be the *densest* — so the
            // same lift goes the other way, into the ink.
            uColor: {
              value: ramp[2]
                .clone()
                .lerp(new THREE.Color(paper ? "#2a1f4a" : "#ffffff"), 0.35),
            },
            uPaper,
          },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );
      const object = new THREE.Points(geo, material);
      object.frustumCulled = false;
      core.add(object);
      return material;
    })();

    /**
     * The glow that makes the core a source rather than a wireframe.
     *
     * Kept deliberately tight — a large soft halo is how a technical object
     * turns into a screensaver. It is the only bloom in the scene, and it is
     * the focal point, so it is the only thing allowed one.
     */
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 128;
    {
      const ctx = glowCanvas.getContext("2d")!;
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      // White, always: the sprite is tinted by its material's `color`, so this
      // texture is a falloff rather than a colour. What changes with the theme
      // is how hard it is laid down — added as bloom in the dark room, and on
      // paper composited as a soft violet ground under the core, which is much
      // weaker because a bloom on white is a smudge.
      const peak = paper ? 0.5 : 0.85;
      g.addColorStop(0, `rgba(255,255,255,${peak})`);
      g.addColorStop(0.18, `rgba(255,255,255,${peak * 0.35})`);
      g.addColorStop(0.5, `rgba(255,255,255,${peak * 0.07})`);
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
          opacity: paper ? 0.22 : 0.4,
          blending: BLEND,
          depthWrite: false,
        }),
      ),
    );
    // the sprite is a billboard, so it must not turn with the solid inside it
    root.add(halo);

    /* ============================================================
       the four rings
       ============================================================ */

    type Ring = {
      /** carries the arrangement: which way the ring faces, and where it sits */
      pivot: THREE.Group;
      /** turns inside it, so the arrangement and the spin never fight */
      spin: THREE.Group;
      shape: Shape;
      rimMat: THREE.ShaderMaterial;
      webMat: THREE.ShaderMaterial;
      tickMat: THREE.ShaderMaterial;
      nodeMat: THREE.ShaderMaterial;
      riderMat: THREE.ShaderMaterial;
      hit: THREE.Mesh;
      /** live values, mirrored on the CPU so labels can find the rim */
      live: { radius: number; amp: number; warp: number; phase: number; lobes: number };
    };

    const RIM_SEG = lite ? 72 : 132;

    const rings: Ring[] = planes.map((plane, i) => {
      const colour = colourOf(i);
      const keys = RING_KEYS[i % RING_KEYS.length];
      const figure: RingFigure = (FIGURES[plane.id] ?? DEFAULT_FIGURE)();
      const shape = makeShape(keys.lobes);

      const pivot = new THREE.Group();
      const spin = new THREE.Group();
      pivot.add(spin);
      root.add(pivot);

      // the rim, as the closed path one light circulates
      const rim = buildRingLines(
        Array.from({ length: RIM_SEG }, (_, k) => [
          { a: (k / RIM_SEG) * Math.PI * 2, rad: 1, order: 0 },
          { a: ((k + 1) / RIM_SEG) * Math.PI * 2, rad: 1, order: 0 },
        ]),
        true,
        shape,
        { colour, base: 0.78, heads: 3, speed: 0.075, sharp: 2200 },
      );

      // a narrow reading gets a thinner figure; the shape of the claim
      // survives, the density that would turn it into a thicket does not
      const chords = lite
        ? figure.chords.filter((_, k) => k % 3 !== 2)
        : figure.chords;
      const web = buildRingLines(
        chords.map((c) => [
          { a: c.a0, rad: c.r0, order: c.order },
          { a: c.a1, rad: c.r1, order: c.order },
        ]),
        false,
        shape,
        { colour, base: 0.5, heads: 1, speed: 0.17, sharp: 1400 },
      );

      const ticks = buildRingLines(
        figure.ticks.map((t) => [
          { a: t.a, rad: 1, order: 0 },
          { a: t.a, rad: 1 - t.depth, order: 0 },
        ]),
        false,
        shape,
        { colour: colour.clone().lerp(ramp[0], 0.4), base: 0.38, heads: 1, speed: 0.3, sharp: 1100 },
      );

      const nodes = buildRingPoints(figure.nodes, shape, colour);
      const riders = buildRingPoints(
        figure.riders.map((r) => ({ a: r.a, rad: r.rad, w: r.w, speed: r.speed })),
        shape,
        colour.clone().lerp(ramp[4], 0.15),
      );

      spin.add(rim.object, ticks.object, web.object, nodes.object, riders.object);

      /** a generous invisible target, so the whole hoop can be pointed at */
      const hit = new THREE.Mesh(
        track(new THREE.TorusGeometry(1, 0.14, 5, 44)),
        track(new THREE.MeshBasicMaterial({ visible: false })),
      );
      hit.userData.plane = i;
      pivot.add(hit);

      return {
        pivot,
        spin,
        shape,
        rimMat: rim.material,
        webMat: web.material,
        tickMat: ticks.material,
        nodeMat: nodes.material,
        riderMat: riders.material,
        hit,
        live: { radius: 1, amp: 0, warp: 0, phase: 0, lobes: keys.lobes },
      };
    });

    /* ============================================================
       the boundary, and what happens at it
       ============================================================ */

    const shell = new THREE.Group();
    root.add(shell);

    const shellMat = (() => {
      const shellLines = shellLattice(SHELL_R, lite);
      const n = shellLines.length;
      const position = new Float32Array(n * 6);
      const normal = new Float32Array(n * 6);
      shellLines.forEach(([a, b], i) => {
        position.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
        const na = a.clone().normalize();
        const nb = b.clone().normalize();
        normal.set([na.x, na.y, na.z, nb.x, nb.y, nb.z], i * 6);
      });
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aNormal", new THREE.BufferAttribute(normal, 3));
      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: SHELL_VERT,
          fragmentShader: SHELL_FRAG,
          uniforms: { uColor: { value: ramp[1] }, uFade: { value: 0 }, uPaper },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );
      shell.add(new THREE.LineSegments(geo, material));
      return material;
    })();

    /**
     * The edge of the boundary, as one circle turned to face the camera.
     *
     * This is what actually makes the surface legible. The latitudes behind it
     * give it volume; this gives it an edge, and an edge is the difference
     * between an enclosure and a haze.
     */
    const shellRim = new THREE.LineLoop(
      track(
        new THREE.BufferGeometry().setFromPoints(
          Array.from({ length: 96 }, (_, i) => {
            const a = (i / 96) * Math.PI * 2;
            return new THREE.Vector3(Math.cos(a) * SHELL_R, Math.sin(a) * SHELL_R, 0);
          }),
        ),
      ),
      track(
        new THREE.LineBasicMaterial({
          // knocked back on paper for the same reason SHIP knocks the ramp
          // back: a violet that reads as light against black is washed out
          // against white
          color: paper ? ramp[1].clone().multiplyScalar(0.72) : ramp[1],
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: BLEND,
        }),
      ),
    );
    root.add(shellRim);

    const crossPaths = crossings(SHELL_R, lite ? 6 : 10);
    const crossLines = buildLines(
      crossPaths.map((c) => c.line),
      false,
      { colour: ramp[3], base: 0.26, heads: 1, speed: 0.34, sharp: 700, time: clock },
    );
    crossLines.material.uniforms.uForm.value = 0;
    root.add(crossLines.object);

    /** where a path that does not cross stops dead */
    const stopMat = (() => {
      const stops = crossPaths.filter((c) => !c.crosses);
      const n = stops.length;
      const position = new Float32Array(n * 3);
      const seed = new Float32Array(n);
      const scale = new Float32Array(n);
      stops.forEach((c, i) => {
        position.set([c.stop.x, c.stop.y, c.stop.z], i * 3);
        seed[i] = Math.random();
        scale[i] = 1.1;
      });
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
      const material = track(
        new THREE.ShaderMaterial({
          vertexShader: /* glsl */ `
            attribute float aSeed;
            attribute float aScale;
            uniform float uTime;
            uniform float uSize;
            uniform float uLit;
            uniform vec3 uColor;
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vColor = uColor;
              // a node held at a boundary pulses; one that got through does not
              vAlpha = uLit * (0.45 + 0.55 * sin(uTime * 2.0 + aSeed * 6.283));
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_PointSize = uSize * aScale / max(-mv.z, 0.001);
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: POINT_FRAG,
          uniforms: {
            uTime: clock,
            uSize: { value: 1 },
            uLit: { value: 0 },
            uColor: { value: ramp[4] },
            uPaper,
          },
          transparent: true,
          depthWrite: false,
          blending: BLEND,
        }),
      );
      const object = new THREE.Points(geo, material);
      object.frustumCulled = false;
      root.add(object);
      return material;
    })();

    /* ============================================================
       the field behind everything
       ============================================================ */

    const MOTES = lite ? 60 : 150;
    const moteMat = track(
      new THREE.ShaderMaterial({
        vertexShader: MOTE_VERT,
        fragmentShader: POINT_FRAG,
        uniforms: {
          uTime: clock,
          uSize: { value: 1 },
          uSpread: { value: 1 },
          uColor: { value: ramp[1] },
          uDim: { value: DIM },
          uPaper,
        },
        transparent: true,
        depthWrite: false,
        blending: BLEND,
      }),
    );
    {
      const position = new Float32Array(MOTES * 3);
      const u = new Float32Array(MOTES * 3);
      const v = new Float32Array(MOTES * 3);
      const phase = new Float32Array(MOTES);
      const speed = new Float32Array(MOTES);
      const scale = new Float32Array(MOTES);
      const tint = new Float32Array(MOTES);

      for (let i = 0; i < MOTES; i++) {
        const radius = 8 + Math.random() * 9;
        // a random plane through the origin, as the two axes that span it
        const a = new THREE.Vector3().randomDirection().multiplyScalar(radius);
        const b = new THREE.Vector3().randomDirection().cross(a).normalize().multiplyScalar(radius);
        u.set([a.x, a.y, a.z], i * 3);
        v.set([b.x, b.y, b.z], i * 3);
        phase[i] = Math.random() * Math.PI * 2;
        // slower than anything in front of them, which is the whole depth cue
        speed[i] = (Math.random() > 0.5 ? 1 : -1) * (0.008 + Math.random() * 0.022);
        scale[i] = 0.25 + Math.random() * 0.4;
        // mostly structural, a few carrying the brand — colour as an accent
        tint[i] = Math.random() < 0.22 ? 0.55 + Math.random() * 0.45 : 0;
      }

      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
      geo.setAttribute("aU", new THREE.BufferAttribute(u, 3));
      geo.setAttribute("aV", new THREE.BufferAttribute(v, 3));
      geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
      geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
      geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
      geo.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));
      const object = new THREE.Points(geo, moteMat);
      object.frustumCulled = false;
      root.add(object);
    }

    /* ============================================================
       the pointer — depth only, never the sequence
       ============================================================ */

    const el = renderer.domElement;
    const pointer = new THREE.Vector2();
    const parallax = { x: 0, y: 0 };
    const wantParallax = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    let pointerInside = false;
    let hovered = -1;
    let downAt = { x: 0, y: 0 };

    const setHover = (next: number) => {
      if (next === hovered) return;
      hovered = next;
      el.style.cursor = next >= 0 ? "pointer" : "default";
      labelsRef.current.forEach((label, i) => {
        if (label) label.dataset.hover = i === next ? "true" : "false";
      });
    };

    const pick = () => {
      if (!pointerInside) return setHover(-1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(rings.map((r) => r.hit), false)[0];
      setHover(hit ? (hit.object.userData.plane as number) : -1);
    };

    const trackPointer = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
      wantParallax.x = pointer.x;
      wantParallax.y = pointer.y;
    };

    // No dragging. Scroll owns the sequence outright — a camera the visitor can
    // also throw around is a camera that fights the thing it is telling.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      trackPointer(e);
    };
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) return;
      trackPointer(e);
      pick();
      if (hovered >= 0) selectRef.current(hovered);
    };
    const onLeave = () => {
      pointerInside = false;
      wantParallax.x = 0;
      wantParallax.y = 0;
      setHover(-1);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    /* ---- sizing ---- */
    let fitDist = 16;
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
      // Fit rather than guess: the instrument is a sphere of known reach sitting
      // `bias` to one side and `lift` above centre, so the distance that just
      // contains it is a calculation, not a magic number — and the same one
      // holds a phone's near-square frame and a desktop's wide one.
      const half = Math.tan((FOV * Math.PI) / 360);
      fitDist = Math.max(
        (REACH + Math.abs(liftRef.current)) / half,
        (REACH + Math.abs(biasRef.current)) / (half * camera.aspect),
      );
      camera.updateProjectionMatrix();
      projScale = (h * renderer.getPixelRatio()) / (2 * half);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
      rootMargin: "160px",
    });
    io.observe(host);

    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
    };
    el.addEventListener("webglcontextlost", onLost);
    el.addEventListener("webglcontextrestored", onRestored);

    /* ============================================================
       the loop
       ============================================================ */

    const Y = new THREE.Vector3(0, 1, 0);
    const X = new THREE.Vector3(1, 0, 0);
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const focus = new THREE.Vector3();
    const worldAnchor = new THREE.Vector3();
    const centre = new THREE.Vector3();
    const qYaw = new THREE.Quaternion();
    const qTilt = new THREE.Quaternion();

    /** every disc field, and how wide one of its discs is in world units */
    const pointSizes = new Map<THREE.ShaderMaterial, number>([
      [coreNodeMat, 0.085],
      [stopMat, 0.11],
      [moteMat, 0.035],
      ...rings.flatMap(
        (r) =>
          [
            [r.nodeMat, 0.062],
            [r.riderMat, 0.115],
          ] as [THREE.ShaderMaterial, number][],
      ),
    ]);

    const ease = (from: number, to: number, k: number) => from + (to - from) * k;

    /** the scroll position the scene is actually drawn at, this frame */
    let p = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
    let raf = 0;
    let lastFrame = performance.now();
    let elapsed = 0;
    const spins = rings.map(() => 0);

    /**
     * Where a ring's label goes.
     *
     * Not a fixed point on the rim: a hoop seen edge-on projects almost onto
     * its own centre, and four labels then pile up on the core. So the live rim
     * is sampled — through the same maths the shader uses, against this frame's
     * radius — and the label takes the point that lands furthest from the
     * centre on screen, biased to the outward side so it never drifts back over
     * the words.
     */
    const SAMPLES = 14;
    const placed = rings.map(() => ({ x: 0, y: 0, near: 0 }));

    /**
     * The quarter of the frame each ring's label prefers, in screen radians
     * with zero pointing right and negative pointing up.
     *
     * Without this every label picks whichever edge of its own hoop is furthest
     * out, all four agree, and they stack in one corner — which is what the
     * separation pass then spends its whole budget undoing. Fanning the
     * preferences instead means the labels arrive apart and the pass only has
     * to settle the overlaps the geometry genuinely creates.
     *
     * One per corner, and deliberately none near the horizontal: a label that
     * drifts in along the middle is one heading straight for the reading
     * column, and the clamp below can then only shove it back out again.
     */
    const LABEL_DIR = [-2.24, -0.9, 2.24, 0.9];

    const placeLabels = () => {
      const { clientWidth: w, clientHeight: h } = host;
      const live = activeRef.current;
      /** true where the words share the frame with the object — see KEEP */
      const shared = fadeRef.current;
      const leftEdge = shared ? w * KEEP.column : 0;
      const footEdge = shared ? h * KEEP.foot : h;

      centre.set(0, 0, 0);
      root.localToWorld(centre);
      centre.project(camera);
      const cx = (centre.x * 0.5 + 0.5) * w;
      const cy = (-centre.y * 0.5 + 0.5) * h;

      rings.forEach((ring, i) => {
        const { radius, amp, warp, phase, lobes } = ring.live;
        let bestX = cx;
        let bestY = cy;
        let bestD = -Infinity;
        let bestNear = 0;

        for (let k = 0; k < SAMPLES; k++) {
          const a = (k / SAMPLES) * Math.PI * 2;
          const span = radius * (1 + amp * Math.cos(lobes * a + phase));
          worldAnchor.set(Math.cos(a) * span, Math.sin(a) * span, warp * Math.sin(a * 2 + phase));
          ring.spin.localToWorld(worldAnchor);
          const depth = camera.position.distanceTo(worldAnchor);
          worldAnchor.project(camera);
          const x = (worldAnchor.x * 0.5 + 0.5) * w;
          const y = (-worldAnchor.y * 0.5 + 0.5) * h;
          // furthest from the core, weighted toward this ring's own quarter of
          // the frame: labels belong out on the open side, and apart
          const want = LABEL_DIR[i % LABEL_DIR.length];
          const d =
            Math.hypot(x - cx, y - cy) *
            (0.38 + 0.62 * Math.max(0, Math.cos(Math.atan2(y - cy, x - cx) - want)));
          if (d > bestD) {
            bestD = d;
            bestX = x;
            bestY = y;
            bestNear = THREE.MathUtils.clamp(
              (camera.position.length() + radius - depth) / (2 * Math.max(radius, 0.5)),
              0,
              1,
            );
          }
        }

        placed[i] = { x: bestX, y: bestY, near: bestNear };
      });

      // The live plane's label does not wander.
      //
      // Every other one rides the outermost point of its own ring, which is
      // what makes the set feel attached to the geometry rather than printed
      // over it. But the plane being read is a readout, not a tag, and a
      // readout that is out at the rim — in a different corner every time the
      // instrument turns, because the rim it is riding is turning — is one you
      // have to find before you can read it. So it is pinned to the object's
      // own centre, just clear of the core, and holds there for the whole
      // chapter: the one label that is always in the same place is the one
      // saying which plane you are on.
      placed[live] = {
        x: cx,
        y: cy + Math.min(64, Math.max(26, h * 0.055)),
        near: 1,
      };

      // Two hoops can present their outer edge in nearly the same place, and
      // two labels on top of each other are worse than one in the wrong place.
      // A couple of passes push the overlapping ones apart vertically, live one
      // first so it keeps the spot it earned — and now, so that nothing is ever
      // pushed onto the centred readout.
      const order = [live, ...placed.map((_, i) => i).filter((i) => i !== live)];
      for (let pass = 0; pass < 3; pass++) {
        for (let a = 0; a < order.length; a++) {
          for (let b = a + 1; b < order.length; b++) {
            const q = placed[order[a]];
            const r = placed[order[b]];
            if (Math.abs(q.x - r.x) > 96) continue;
            const dy = r.y - q.y;
            if (Math.abs(dy) > 26) continue;
            r.y += (dy >= 0 ? 1 : -1) * ((26 - Math.abs(dy)) * 0.5 + 1);
          }
        }
      }

      rings.forEach((ring, i) => {
        const label = labelsRef.current[i];
        if (!label) return;
        const { x, y, near } = placed[i];
        // A label that has run off the edge of the frame is a label with half
        // its name missing, so the frame wins over the geometry — and the
        // reading wins over both. `pad` is half the pill, so clamping to
        // `leftEdge + pad` keeps the whole of it clear of the column rather
        // than just its centre. The lower bound is itself held under the upper
        // one, because on a frame too narrow to have a gutter at all the two
        // cross, and a min above its max would post the label off to the right.
        const pad = label.offsetWidth / 2 + 8;
        const hi = Math.max(pad, w - pad);
        const lo = Math.min(Math.max(pad, leftEdge + pad), hi);
        const lx = THREE.MathUtils.clamp(x, lo, hi);
        const ly = THREE.MathUtils.clamp(
          Math.min(y, footEdge),
          16,
          Math.max(16, h - 16),
        );
        label.style.transform = `translate3d(${lx}px, ${ly}px, 0) translate(-50%, -50%)`;
        // The label rides its own ring's emphasis, so the type on the object
        // brightens and fades on exactly the clock the geometry does — except
        // for the live one, which is held at full and put on top of everything.
        // Which plane is being read is the one thing the object has to say
        // outright, and saying it by degree leaves it to be guessed at.
        const lit = ring.rimMat.uniforms.uLit.value as number;
        const isLive = i === live;
        // A resting label is held back so the live one reads first, and how
        // far back it can go depends on what it is drawn on. Light text at
        // 0.2 on near-black is a legible whisper; dark text at 0.2 on paper is
        // a smudge. So the floor lifts and the range narrows on paper — the
        // hierarchy is the same, it is just spoken more quietly.
        label.style.opacity = isLive
          ? "1"
          : paper
            ? String(0.44 + near * 0.16 + lit * 0.4)
            : String(0.2 + near * 0.2 + lit * 0.6);
        label.style.zIndex = String(isLive ? 40 : Math.round(near * 20));
      });
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!onScreen || lost) return;

      const now = performance.now();
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      if (!reduced) elapsed += dt;
      clock.value = elapsed;

      /* ---- one number drives everything below ---- */
      const target = THREE.MathUtils.clamp(progressRef.current ?? 0, 0, 1);
      // Tracked, not animated: a light damp takes the stair-step out of a
      // wheel without ever letting the scene run on past where scroll left it.
      p = reduced ? target : ease(p, target, 1 - Math.exp(-(smoothRef.current ? 4.5 : 14) * dt));

      const conv = convergence(p);
      const bound = boundary(p);
      // the fourth state, as one number: what makes the system stop behaving
      // like a mechanism and start behaving like a population
      const alive = THREE.MathUtils.clamp((p - 0.68) / 0.18, 0, 1) * (1 - conv * 0.55);

      /* ---- the camera ---- */
      const az = sample(CAMERA_KEYS.azimuth, p);
      const pol = sample(CAMERA_KEYS.polar, p);
      const dist = fitDist * sample(CAMERA_KEYS.dolly, p);

      if (!reduced) {
        const k = 1 - Math.exp(-3.2 * dt);
        parallax.x = ease(parallax.x, wantParallax.x, k);
        parallax.y = ease(parallax.y, wantParallax.y, k);
      }
      // a breath, not a spin: an instrument that has stopped dead looks broken,
      // one that drifts a fraction of a degree looks still
      const drift = reduced ? 0 : Math.sin(elapsed * 0.09) * 0.014;
      const camAz = az + parallax.x * PARALLAX.az + drift;
      const camPol = THREE.MathUtils.clamp(pol + parallax.y * PARALLAX.pol, 0.5, 2.6);

      camera.position.set(
        Math.sin(camPol) * Math.sin(camAz),
        Math.cos(camPol),
        Math.sin(camPol) * Math.cos(camAz),
      );
      camera.position.multiplyScalar(dist);
      focus.set(0, sample(CAMERA_KEYS.height, p), 0);
      camera.lookAt(focus);
      camera.updateMatrixWorld();

      // push the instrument off-centre, so it clears the copy at every angle
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      root.position.copy(right).multiplyScalar(biasRef.current).addScaledVector(up, liftRef.current);
      root.updateMatrixWorld(true);

      /* ---- the rings ---- */
      // The orientation the camera would see dead-on from where it currently
      // is. Every ring is keyed as an offset from this rather than in world
      // terms, which is the difference between an arrangement that was
      // designed and one that happens to be whatever the camera arc left it:
      // "presenting" stays presenting for the whole hundred degrees the camera
      // travels, and "turned ninety degrees away" stays turned ninety degrees
      // away. What the camera move then shows is the dolly, the core and the
      // field behind — all of which are fixed in the world and do not follow.
      const faceYaw = camAz;
      const faceTilt = -Math.asin(THREE.MathUtils.clamp(Math.cos(camPol), -1, 1));

      rings.forEach((ring, i) => {
        const keys = RING_KEYS[i % RING_KEYS.length];
        const radius = sample(keys.radius, p);
        const amp = sample(keys.amp, p);
        const warp = sample(keys.warp, p);

        qYaw.setFromAxisAngle(Y, faceYaw + sample(keys.yaw, p));
        qTilt.setFromAxisAngle(X, faceTilt + sample(keys.tilt, p));
        ring.pivot.quaternion.copy(qYaw).multiply(qTilt);
        ring.pivot.position.set(0, sample(keys.lift, p), 0);
        ring.hit.scale.setScalar(radius);

        if (!reduced) spins[i] += dt * keys.spin * (1 + alive * 0.6);
        ring.spin.rotation.z = spins[i];

        const shape = ring.shape;
        shape.uRadius.value = radius;
        shape.uAmp.value = amp;
        shape.uWarp.value = warp;
        shape.uPhase.value = reduced ? 0 : elapsed * keys.spin * 0.5;
        shape.uTime.value = elapsed;
        // only the junctions and the packets wander; the rim they belong to
        // stays a rim, or the whole object dissolves into noise
        shape.uDrift.value = 0;

        ring.live.radius = radius;
        ring.live.amp = amp;
        ring.live.warp = warp;
        ring.live.phase = shape.uPhase.value;

        // ---- emphasis ----
        // A soft peak over this ring's own state, floored by the convergence so
        // that all four come up together at the end. Hover lifts it a little,
        // because a thing you can point at should answer.
        const own = emphasis(i, p);
        const want = Math.max(own, conv * 0.9) + (i === hovered ? 0.18 : 0);
        const k = 1 - Math.exp(-6 * dt);
        const lit = ease(ring.rimMat.uniforms.uLit.value as number, Math.min(1, want), k);

        for (const m of [ring.rimMat, ring.webMat, ring.tickMat, ring.nodeMat, ring.riderMat]) {
          m.uniforms.uLit.value = lit;
        }
        // The rim is the architecture and stays legible whoever is talking; the
        // structure inside it is the argument, and only the plane being read
        // gets to make one. During the convergence every figure comes part way
        // up — enough to see all four at once, not enough to be a thicket.
        ring.rimMat.uniforms.uForm.value = 0.62 + lit * 0.38;
        ring.tickMat.uniforms.uForm.value = 0.35 + lit * 0.65;
        const form = Math.max(own, conv * 0.55);
        ring.webMat.uniforms.uForm.value = ease(
          ring.webMat.uniforms.uForm.value as number,
          form,
          k,
        );
        ring.nodeMat.uniforms.uForm.value = 0.5 + lit * 0.5;
        ring.riderMat.uniforms.uForm.value = 0.45 + lit * 0.55;
        // paths that form and dissolve, but only once the system is alive and
        // only on the ring whose argument that is
        ring.webMat.uniforms.uChurn.value = i === 3 ? alive : alive * 0.25;
      });

      // the junctions and packets are what wander, so drift is set on their
      // materials alone rather than on the shape the whole ring shares
      rings.forEach((ring) => {
        ring.nodeMat.uniforms.uDrift.value = alive;
        ring.riderMat.uniforms.uDrift.value = alive * 0.6;
      });

      /* ---- the boundary ---- */
      shellMat.uniforms.uFade.value = bound;
      shellRim.material.opacity = bound * 0.34;
      shellRim.quaternion.copy(camera.quaternion);
      shell.rotation.y = reduced ? 0 : elapsed * 0.014;
      crossLines.material.uniforms.uForm.value = bound;
      crossLines.material.uniforms.uLit.value = bound * (0.5 + conv * 0.5);
      stopMat.uniforms.uLit.value = bound;

      /* ---- the core ---- */
      const scale = sample(CORE_KEYS.scale, p);
      core.scale.setScalar(scale);
      if (!reduced) {
        core.rotation.y = elapsed * 0.1;
        core.rotation.x = Math.sin(elapsed * 0.17) * 0.26;
      }
      const beat = sample(CORE_KEYS.glow, p) + (reduced ? 0 : Math.sin(elapsed * 1.2) * 0.06);
      coreLines.material.uniforms.uLit.value = beat;
      coreNodeMat.uniforms.uLit.value = beat;
      halo.material.opacity = 0.24 + beat * 0.5;
      halo.scale.setScalar(CORE_R * scale * (3 + conv * 1.6));

      /* ---- the field ---- */
      moteMat.uniforms.uSpread.value = 0.86 + p * 0.28;

      /* ---- one clock, everywhere ---- */
      pointSizes.forEach((size, material) => {
        material.uniforms.uSize.value = size * projScale;
      });

      if (pointerInside) pick();

      renderer.render(scene, camera);
      placeLabels();
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("webglcontextlost", onLost);
      el.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      io.disconnect();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Built once per theme. Scroll reaches the loop through `progressRef` and
    // selection through `activeRef`, because rebuilding a WebGL context on
    // every scroll step is not a thing to do — but the palette is compiled
    // into shaders and the blending is fixed on materials, so a theme change
    // genuinely is a rebuild, and it happens when someone presses a button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planes, progressRef, paper]);

  return (
    <div className={`relative ${className}`} data-active={active}>
      <div
        ref={hostRef}
        className="absolute inset-0"
        style={
          fade
            ? {
                maskImage:
                  "linear-gradient(90deg, transparent 4%, rgba(0,0,0,0.28) 22%, #000 48%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent 4%, rgba(0,0,0,0.28) 22%, #000 48%)",
              }
            : undefined
        }
      />

      {/* ---- the labels ----
          Real buttons, positioned from the projected rim each frame. They are
          the keyboard path into the scene as well as its type: everything the
          raycaster does with a pointer, Tab and Enter do without one.

          The live one is a different size, not a different shade. Four pills
          separated only by brightness leave the object saying "one of these is
          the one you are reading" — so the plane being read is set larger, on
          its own colour, with a lit node and its discipline spelled out, and
          the other three sit back as the set it belongs to. The size is a real
          layout change rather than a scale, so the text stays sharp and
          `placeLabels` measures the width it actually has. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {planes.map((plane, i) => {
          const colour = `var(--brand-${plane.ramp + 1})`;
          const live = i === active;
          return (
            <button
              key={plane.id}
              type="button"
              ref={(node) => {
                labelsRef.current[i] = node;
              }}
              onClick={() => onSelect(i)}
              aria-current={live ? "true" : undefined}
              data-hover="false"
              data-live={live}
              style={{
                borderColor: live ? colour : "var(--line)",
                boxShadow: live
                  ? `0 0 0 3px color-mix(in srgb, ${colour} 14%, transparent), 0 10px 30px -10px ${colour}`
                  : undefined,
              }}
              // The pills sit on the room, not on the object, so they are
              // painted from the room's own tokens and follow the theme with
              // everything else in the section. Only the plane's colour is
              // fixed — it is the ramp, and the ramp reads on both.
              className="group pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full border bg-canvas/60 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-mute backdrop-blur-sm transition-[border-color,color,background-color,padding,font-size,letter-spacing,box-shadow] duration-500 will-change-transform data-[hover=true]:border-line-2 data-[hover=true]:text-ink data-[live=true]:gap-2.5 data-[live=true]:bg-canvas/85 data-[live=true]:px-3.5 data-[live=true]:py-[0.4rem] data-[live=true]:text-[11px] data-[live=true]:font-medium data-[live=true]:tracking-[0.22em] data-[live=true]:text-ink"
            >
              <span
                aria-hidden
                className="h-[5px] w-[5px] shrink-0 rounded-full transition-all duration-500 group-data-[live=true]:h-2 group-data-[live=true]:w-2"
                style={{
                  background: colour,
                  boxShadow: live ? `0 0 10px 1px ${colour}` : undefined,
                }}
              />
              {plane.name}
              {/* the discipline, only on the live one: it is the difference
                  between a name floating by the object and a readout of what
                  the object is currently turned to */}
              <span
                aria-hidden
                className="hidden items-center gap-2.5 text-mute group-data-[live=true]:flex"
              >
                <span className="h-2.5 w-px bg-line-2" />
                {plane.plane}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
