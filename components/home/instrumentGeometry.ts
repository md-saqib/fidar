import * as THREE from "three";

/**
 * The instrument, as geometry.
 *
 * The section's claim is that the four planes are one architecture seen from
 * four sides, so there is one object on stage and scroll *transforms* it —
 * nothing is destroyed and rebuilt between states. That constraint decides the
 * whole representation: every element of a ring is described in the ring's own
 * polar terms, an angle and a fraction of the rim's radius, and never as a
 * fixed position. The shader turns that pair into a point through one function
 * whose parameters — radius, lobing, warp — are what scroll actually animates.
 * Move the radius and the rim, its graduations, its structure, its junctions
 * and the packets riding it all follow, because they were never separate
 * things in the first place.
 *
 *   Veri5    a challenge dial: chords crossing the rim in a star, because
 *            customer authentication is a hub answering, over and over.
 *   Identi5  a braced ring: two tracks trussed together, because entitlements
 *            are an ordered structure that has to hold weight.
 *   Gatei5   a woven membrane with one gate at its centre, because every
 *            request has to cross it.
 *   Agenti5  authority branching from the rim inward to a single root, because
 *            an agent acts under somebody's delegation.
 *
 * Orientation, scale and emphasis belong to the scene, not to the shape — see
 * PlaneInstrumentGL.
 */

export type Strut = [THREE.Vector3, THREE.Vector3];

/** a chord of a ring, both ends given in the ring's own polar terms */
export type RingChord = {
  a0: number;
  r0: number;
  a1: number;
  r1: number;
  /** 0→1 position in the order the figure draws itself in */
  order: number;
};

export type RingFigure = {
  /** the structure spanning the ring: chords, trusses, branches, feeders */
  chords: RingChord[];
  /** graduations cut inward from the rim */
  ticks: { a: number; depth: number }[];
  /** junctions where the structure meets itself */
  nodes: { a: number; rad: number; w: number }[];
  /** packets travelling the ring — an angular rate, not a position */
  riders: { a: number; rad: number; speed: number; w: number }[];
};

const TAU = Math.PI * 2;

/** deterministic noise, so the instrument is the same object on every load */
function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * A planar point, back in the ring's own terms.
 *
 * Figures are far easier to author in x/y — a star, a weave, a tree — and the
 * ring evaluates angle and radius, so everything is written the readable way
 * and converted once, here. The rim is the unit circle throughout: `rad` is a
 * fraction of whatever radius the ring happens to have scrolled to.
 */
const polar = (x: number, y: number) => ({ a: Math.atan2(y, x), rad: Math.hypot(x, y) });

const at = (a: number, rad = 1) => ({ a, rad });

const chord = (
  p: { a: number; rad: number },
  q: { a: number; rad: number },
  order: number,
): RingChord => ({ a0: p.a, r0: p.rad, a1: q.a, r1: q.rad, order });

/** graduations: long ones on the majors, short ones between */
function graduations(count: number, major: number, depth: number) {
  return Array.from({ length: count }, (_, i) => ({
    a: (i / count) * TAU,
    depth: depth * (i % major === 0 ? 1 : 0.42),
  }));
}

/**
 * The lines that reach the core.
 *
 * Every ring has some, because the point of the arrangement is that the four
 * are wired into one centre. They stop short of the origin so they land on the
 * surface of the core rather than vanishing into it.
 */
function feeders(count: number, offset: number, inner: number, from = 1): RingChord[] {
  return Array.from({ length: count }, (_, i) => {
    const a = offset + (i / count) * TAU;
    return chord(at(a, from), at(a, inner), i / count);
  });
}

function ridersAround(count: number, rad: number, speed: number, w: number, seed: number) {
  const rand = rng(seed);
  return Array.from({ length: count }, (_, i) => ({
    a: (i / count) * TAU + rand() * 0.3,
    rad: rad * (0.99 + rand() * 0.02),
    speed: speed * (0.86 + rand() * 0.28),
    w: w * (0.82 + rand() * 0.4),
  }));
}

/* ============================================================
   01 — the challenge dial
   ============================================================ */

function dial(): RingFigure {
  const chords: RingChord[] = [];
  const nodes: RingFigure["nodes"] = [];

  // An iris rather than a star. Every point on the rim answers a point on the
  // index track a couple of stops round, so the chords lean the same way and
  // close into a turbine — a mechanism being read. Chords straight across the
  // disc make the same claim and look like a scribble doing it, which is the
  // one thing this section cannot afford at its opening.
  const POINTS = 12;
  const LEAN = 3;
  const INDEX = 0.5;
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * TAU;
    const b = ((i + LEAN) / POINTS) * TAU;
    nodes.push({ a, rad: 1, w: i % 3 === 0 ? 1.3 : 0.7 });
    nodes.push({ a, rad: INDEX, w: 0.6 });
    chords.push(chord(at(a, 1), at(b, INDEX), i / POINTS));
    // the index track itself, drawn as structure rather than a second circle
    chords.push(chord(at(a, INDEX), at((i + 1) / POINTS * TAU, INDEX), i / POINTS));
  }

  return {
    chords: [...chords, ...feeders(4, 0.3, 0.17, INDEX)],
    ticks: graduations(36, 3, 0.12),
    nodes,
    riders: [
      ...ridersAround(6, 1, 0.3, 1.2, 11),
      ...ridersAround(4, INDEX, -0.46, 0.8, 12),
    ],
  };
}


/* ============================================================
   02 — the braced ring
   ============================================================ */

function braced(): RingFigure {
  const chords: RingChord[] = [];
  const nodes: RingFigure["nodes"] = [];
  const INNER = 0.7;
  const BAYS = 14;

  for (let i = 0; i < BAYS; i++) {
    const a = (i / BAYS) * TAU;
    const b = ((i + 1) / BAYS) * TAU;
    const order = i / BAYS;
    // the inner track, drawn as structure rather than as a second circle
    chords.push(chord(at(a, INNER), at(b, INNER), order));
    // rungs between the two tracks, and a diagonal every second bay — which is
    // what stops a ladder from being a hinge
    chords.push(chord(at(a, 1), at(a, INNER), order));
    if (i % 2 === 0) chords.push(chord(at(b, 1), at(a, INNER), order));
    nodes.push({ a, rad: INNER, w: i % 3 === 0 ? 1.15 : 0.62 });
    if (i % 2 === 0) nodes.push({ a, rad: 1, w: 0.9 });
  }

  return {
    chords: [...chords, ...feeders(4, 0.78, 0.18, INNER)],
    ticks: graduations(20, 5, 0.1),
    nodes,
    riders: [
      ...ridersAround(5, 1, 0.24, 1.1, 21),
      ...ridersAround(5, INNER, -0.33, 0.85, 22),
    ],
  };
}

/* ============================================================
   03 — the membrane
   ============================================================ */

function membrane(): RingFigure {
  const chords: RingChord[] = [];
  const nodes: RingFigure["nodes"] = [];

  // Parallel chords in two directions, clipped to the rim: a weave, so this
  // one is a surface you cross rather than a hoop you pass through. The second
  // direction is offset half a bay, so the crossings land on a diamond grid.
  const LINES = 5;
  const weave = (angle: number, shift: number, from: number) => {
    const dir = new THREE.Vector2(Math.cos(angle), Math.sin(angle));
    const nor = new THREE.Vector2(-Math.sin(angle), Math.cos(angle));
    for (let i = 0; i < LINES; i++) {
      const d = ((i + 0.5) / LINES - 0.5) * 2 * 0.92 + shift;
      const half = Math.sqrt(Math.max(1 - d * d, 0));
      if (half < 0.18) continue;
      const mid = nor.clone().multiplyScalar(d);
      const p = mid.clone().addScaledVector(dir, -half);
      const q = mid.clone().addScaledVector(dir, half);
      chords.push(chord(polar(p.x, p.y), polar(q.x, q.y), from + (i / LINES) * 0.4));
    }
  };
  weave(0, 0, 0);
  weave(Math.PI / 2, 1 / LINES, 0.35);

  // the gate itself: the one opening in the weave, marked out at the centre
  const GATE = 0.2;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    chords.push(chord(at(a, GATE), at(a + TAU / 4, GATE), 0.8 + i / 20));
    nodes.push({ a, rad: GATE, w: 1.45 });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    nodes.push({ a, rad: 1, w: i % 3 === 0 ? 1.05 : 0.55 });
  }

  return {
    chords: [...chords, ...feeders(4, 0, 0.17, GATE)],
    ticks: graduations(28, 7, 0.11),
    nodes,
    riders: [
      ...ridersAround(6, 1, 0.26, 1.05, 31),
      // and what is queued at the door, going the other way
      ...ridersAround(4, 0.78, -0.22, 0.75, 32),
    ],
  };
}

/* ============================================================
   04 — delegated authority
   ============================================================ */

function branching(): RingFigure {
  const rand = rng(4001);
  const chords: RingChord[] = [];
  const nodes: RingFigure["nodes"] = [{ a: 0, rad: 0, w: 1.7 }];

  // Four roots on the rim, each splitting inward and then converging on one
  // point. Read outward it is delegation; read inward it is the attribution
  // that has to survive it.
  //
  // The fan has to be wide and the tree has to sit well inside the rim, or at
  // this radius the limbs are near-radial hairlines a third of the frame long
  // and the figure reads as a starburst rather than as authority passing down.
  const ROOTS = 4;
  const stops = [1, 0.72, 0.46, 0.2];
  for (let r = 0; r < ROOTS; r++) {
    const base = (r / ROOTS) * TAU + 0.4;
    const spread = 0.46 + rand() * 0.14;
    const limbs = [base - spread, base + spread];

    chords.push(chord(at(base, stops[0]), at(limbs[0], stops[1]), r / ROOTS));
    chords.push(chord(at(base, stops[0]), at(limbs[1], stops[1]), r / ROOTS));
    // the crossbar that makes a split read as a split and not as two strays
    chords.push(chord(at(limbs[0], stops[1]), at(limbs[1], stops[1]), 0.2 + r / 8));
    nodes.push({ a: base, rad: stops[0], w: 1.4 });

    for (const limb of limbs) {
      const tip = limb + (limb - base) * 0.45;
      chords.push(chord(at(limb, stops[1]), at(tip, stops[2]), 0.4 + r / 10));
      chords.push(chord(at(tip, stops[2]), at(base, stops[3]), 0.62 + r / 10));
      nodes.push({ a: limb, rad: stops[1], w: 0.9 });
      nodes.push({ a: tip, rad: stops[2], w: 0.65 });
    }
    nodes.push({ a: base, rad: stops[3], w: 1.05 });
  }

  // and the leaves answer along the rim as well as inward — an agent's actions
  // are checked against its siblings, not only against whoever sent it
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    chords.push(chord(at(a), at(a + TAU / 8), 0.78 + i / 32));
  }

  return {
    chords,
    ticks: graduations(24, 3, 0.1),
    nodes,
    riders: [
      ...ridersAround(7, 1, 0.26, 1.05, 41),
      ...ridersAround(3, 0.46, 0.58, 0.8, 42),
    ],
  };
}

/** keyed by plane id, so the section stays the only place the order lives */
export const FIGURES: Record<string, () => RingFigure> = {
  veri5: dial,
  identi5: braced,
  gatei5: membrane,
  agenti5: branching,
};

/** what a plane the instrument has no figure for falls back to */
export const DEFAULT_FIGURE = dial;

/* ============================================================
   the keyframes scroll actually drives
   ============================================================ */

/**
 * Where each state sits on the section's 0→1.
 *
 * Five stops, not four: the fifth is the convergence, which is not a fifth
 * chapter but the place the whole system arrives at while the fourth is still
 * being read. Everything below is sampled against these, so one edit here
 * retimes the entire sequence — geometry, camera and core together.
 *
 * The middle three sit on the *centre* of the chapter they belong to rather
 * than its opening, so a plane's arrangement is at rest under the plane's own
 * name and is already travelling by the time the next name arrives. Put them on
 * the openings instead and the geometry runs a third of the way to the next
 * state while the current one is still being read, which is how a sequence
 * stops agreeing with itself. The first is early on purpose: the compact state
 * is what the section opens on, and it has no chapter before it to hand over
 * from.
 */
export const STOPS = [0.04, 0.375, 0.625, 0.86, 1] as const;

/** the point in the sequence at which each ring is the one being read */
export const PEAKS = [0.04, 0.375, 0.625, 0.86] as const;

type Keys = readonly [number, number, number, number, number];

export type RingKeys = {
  radius: Keys;
  yaw: Keys;
  tilt: Keys;
  lift: Keys;
  amp: Keys;
  warp: Keys;
  /** how many lobes the rim is allowed to take — fixed, so nothing pops */
  lobes: number;
  /** how fast the structure turns in its own plane */
  spin: number;
};

/**
 * The five arrangements, ring by ring.
 *
 * `yaw` and `tilt` are offsets from *facing the camera*, not world angles — see
 * the frame loop. Zero on both is a ring presented dead-on as a plate; a
 * radian or so on either is a ring turned away to a foreshortened hoop. Keying
 * them this way is what lets the camera travel a hundred degrees through the
 * section without the arrangement drifting into whatever that arc happened to
 * leave behind, and it is why the ring being read is always the one you are
 * looking through rather than the one edge-on to you.
 *
 *   A  compact    — four hoops nested tight around the core, barely fanned
 *   B  layered    — they expand and separate into distinct planes
 *   C  structured — they square up against each other, and a boundary arrives
 *   D  alive      — they break symmetry and start moving independently
 *   E  converged  — one axis, evenly stepped radii and tilts: an armillary
 *
 * E is the only state that is truly regular, and it is the last thing seen
 * before the section releases. That is the argument the whole sequence is
 * making — four problems, one architecture — arrived at rather than asserted.
 */
export const RING_KEYS: RingKeys[] = [
  {
    radius: [2.6, 2.75, 2.35, 2.05, 2.55],
    yaw: [0, 0.92, 0.1, -0.78, 0],
    tilt: [0.18, 0.98, 1.16, 0.86, -0.56],
    lift: [0, -0.55, 0.85, -0.85, 0],
    amp: [0, 0, 0, 0, 0],
    warp: [0.03, 0.05, 0.02, 0.09, 0.02],
    lobes: 3,
    spin: 0.075,
  },
  {
    radius: [3.35, 4.35, 3.7, 3.35, 3.75],
    yaw: [0.26, 0, 1.18, 0.86, 0],
    tilt: [0.4, 0.16, -0.2, -0.62, -0.19],
    lift: [0, 0.1, -0.35, 0.5, 0],
    amp: [0, 0, 0, 0, 0],
    warp: [0.03, 0.05, 0.02, 0.08, 0.02],
    lobes: 14,
    spin: -0.055,
  },
  {
    radius: [4.1, 5.05, 4.85, 4.6, 4.95],
    yaw: [0.52, -0.7, 0, 1.15, 0],
    tilt: [0.62, 0.86, 0.14, 0.95, 0.19],
    lift: [0, 0.45, 0, -0.4, 0],
    amp: [0, 0, 0, 0, 0],
    warp: [0.03, 0.04, 0.015, 0.07, 0.02],
    lobes: 24,
    spin: 0.045,
  },
  {
    radius: [4.85, 5.7, 5.75, 5.6, 6.05],
    yaw: [0.78, 1.3, 0.86, 0, 0],
    tilt: [0.84, -0.66, 0.9, 0.16, 0.56],
    lift: [0, -0.75, 0.55, 0.1, 0],
    amp: [0, 0, 0, 0.014, 0],
    warp: [0.03, 0.06, 0.02, 0.12, 0.02],
    lobes: 7,
    spin: -0.09,
  },
];


/**
 * The camera, on the same clock.
 *
 * A slow arc of about a hundred degrees across the whole section, with the
 * dolly breathing in and out under it and the widest, most symmetrical framing
 * saved for the convergence. It never spins: every value here is read off
 * scroll position, so stopping the scroll stops the camera too.
 */
export const CAMERA_KEYS = {
  azimuth: [0.62, 1.02, 1.44, 1.9, 2.36] as Keys,
  polar: [1.34, 1.18, 1.02, 1.14, 1] as Keys,
  /** multiplier on the distance that just contains the instrument */
  dolly: [0.92, 1.02, 0.96, 1.06, 1.24] as Keys,
  /** where the camera is looking, above or below the core */
  height: [0, 0.15, -0.1, 0.2, 0] as Keys,
};

/** the core tightens as the system opens out, and opens again at the end */
export const CORE_KEYS = {
  scale: [0.95, 0.84, 0.8, 0.88, 1.1] as Keys,
  glow: [0.72, 0.56, 0.52, 0.64, 0.95] as Keys,
};

/**
 * Sample a keyframe track at `p`.
 *
 * Smoothstep between stops rather than linear, so each state settles into
 * place instead of sliding through it — which is what makes four states
 * legible inside one continuous motion. Monotonic in `p`, so scrolling back up
 * runs the whole thing backwards exactly.
 */
export function sample(keys: Keys, p: number): number {
  const last = STOPS.length - 1;
  if (p <= STOPS[0]) return keys[0];
  if (p >= STOPS[last]) return keys[last];
  let i = 0;
  while (i < last - 1 && p > STOPS[i + 1]) i++;
  const t = (p - STOPS[i]) / (STOPS[i + 1] - STOPS[i]);
  return keys[i] + (keys[i + 1] - keys[i]) * t * t * (3 - 2 * t);
}

/**
 * How lit a ring is at `p`: a soft peak over its own state, reaching zero
 * exactly where its neighbours peak, so at any point in between two rings are
 * part-lit and nothing ever cuts. Zero here means "making no claim", not
 * "gone" — the scene floors the rim's own visibility well above it, because a
 * ring that is not being read is still part of the architecture.
 */
export function emphasis(index: number, p: number): number {
  const d = Math.min(1, Math.abs(p - PEAKS[index]) / 0.3);
  return 1 - d * d * (3 - 2 * d);
}

/** 0 until the run-out, then 1: the four layers coming together */
export function convergence(p: number): number {
  const t = Math.min(1, Math.max(0, (p - 0.87) / 0.13));
  return t * t * (3 - 2 * t);
}

/** 0 until the boundary is introduced, then 1 */
export function boundary(p: number): number {
  const t = Math.min(1, Math.max(0, (p - 0.42) / 0.18));
  return t * t * (3 - 2 * t);
}

/* ============================================================
   the core, and the shell around everything
   ============================================================ */

export type Lattice = {
  points: { p: THREE.Vector3; w: number }[];
  lines: Strut[];
};

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/**
 * The cryptographic core the four rings are wired into.
 *
 * A dodecahedron inside an octahedron inside a point: regular solids sharing
 * one centre, drawn as edges only. Regular on purpose — everything else on
 * stage is a structure that had to be designed, and the thing at the middle of
 * it should look like something that was always true. It is the one fixed
 * focal point in a section where everything else moves.
 */
export function coreLattice(radius: number): Lattice {
  const points: Lattice["points"] = [{ p: V(0, 0, 0), w: 3 }];
  const lines: Strut[] = [];

  const shells: [THREE.BufferGeometry, number][] = [
    [new THREE.DodecahedronGeometry(radius, 0), 1.05],
    [new THREE.OctahedronGeometry(radius * 0.56, 0), 0.85],
  ];

  for (const [geometry, weight] of shells) {
    const edges = new THREE.EdgesGeometry(geometry);
    const position = edges.getAttribute("position");
    for (let i = 0; i < position.count; i += 2) {
      lines.push([
        V(position.getX(i), position.getY(i), position.getZ(i)),
        V(position.getX(i + 1), position.getY(i + 1), position.getZ(i + 1)),
      ]);
    }
    // fold the repeated per-face vertices together, so a corner is one node
    const source = geometry.getAttribute("position");
    for (let i = 0; i < source.count; i++) {
      const p = V(source.getX(i), source.getY(i), source.getZ(i));
      if (!points.some((q) => q.p.distanceToSquared(p) < 1e-6)) points.push({ p, w: weight });
    }
    edges.dispose();
    geometry.dispose();
  }

  return { points, lines };
}

/**
 * The boundary the third state introduces.
 *
 * A few latitudes and meridians, and nothing else: enough to read as a closed
 * surface with volume, far too little to read as a globe. The edge that makes
 * it legible is a single circle drawn facing the camera — see the scene — so
 * the boundary is one crisp rim with a suggestion of depth behind it rather
 * than a wireframe sphere, which is the thing this section is trying not to be.
 */
export function shellLattice(radius: number, lite: boolean): Strut[] {
  const lines: Strut[] = [];
  const seg = lite ? 40 : 72;

  // Three latitudes and nothing else. Meridians all converge at the poles, and
  // once the silhouette weighting lights them the surface reads as a ball of
  // scribble rather than as an enclosure — so the volume is suggested by a few
  // parallels and the edge is left to the rim that faces the camera.
  for (const f of [-0.62, 0, 0.62]) {
    const y = radius * f;
    const r = Math.sqrt(Math.max(radius * radius - y * y, 0));
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU;
      const b = ((i + 1) / seg) * TAU;
      lines.push([
        V(Math.cos(a) * r, y, Math.sin(a) * r),
        V(Math.cos(b) * r, y, Math.sin(b) * r),
      ]);
    }
  }

  return lines;
}


/**
 * What happens where the system meets its boundary.
 *
 * A handful of paths run outward from inside the instrument. Two in three
 * carry through the surface and the rest stop dead on it, which is the whole
 * idea of the third state stated in ten lines rather than a thousand. Each
 * carries its own `aT`, so the light travelling it arrives at the surface and
 * either halts there or keeps going.
 */
export function crossings(radius: number, count = 10) {
  const rand = rng(7331);
  const out: { line: Strut; crosses: boolean; stop: THREE.Vector3 }[] = [];

  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + rand() * 0.3;
    const dir = V(Math.cos(a), (rand() - 0.5) * 1.3, Math.sin(a)).normalize();
    const crosses = i % 3 !== 0;
    out.push({
      // Kept short and tight to the surface. Run them in from the middle of the
      // instrument and they stop being paths meeting a boundary and start being
      // rays crossing the frame, which is the visual language of a starburst.
      line: [
        dir.clone().multiplyScalar(radius * 0.82),
        dir.clone().multiplyScalar(radius * (crosses ? 1.13 : 1)),
      ],
      crosses,
      stop: dir.clone().multiplyScalar(radius),
    });
  }

  return out;
}
