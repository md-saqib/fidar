import * as THREE from "three";

/**
 * The four rings of the instrument, as geometry.
 *
 * The section's claim is that the four planes are one architecture seen from
 * four sides, so the object on stage is one instrument with four rings rather
 * than four objects in a row. Every ring is built the same way — a rim, marks
 * cut into it, structure spanning its inside, junctions where that structure
 * meets, and nodes circulating around it — and the *structure* is what differs.
 *
 *   Veri5    a challenge dial: chords crossing the rim in a star, because
 *            customer authentication is a hub answering, over and over.
 *   Identi5  a girder ring: two rims braced together, because entitlements are
 *            an ordered structure that has to hold weight.
 *   Gatei5   a woven membrane filling the ring, because every request has to
 *            cross it.
 *   Agenti5  authority branching inward from the rim to a single root, because
 *            an agent acts under somebody's delegation.
 *
 * Everything is laid out flat in the ring's own XY plane. Orientation, spin and
 * scale belong to the scene, not to the shape — see PlaneOrbitGL.
 */

export type Strut = [THREE.Vector3, THREE.Vector3];

export type RingSpec = {
  radius: number;
  /** the rim, in order around the circle — the pulse travels this as one path */
  rim: THREE.Vector3[];
  /** structure spanning the inside of the ring: chords, braces, branches */
  web: Strut[];
  /** marks cut into the rim, and the feeders that reach the core */
  ticks: Strut[];
  /** where the structure meets itself */
  anchors: { p: THREE.Vector3; w: number }[];
  /** nodes that circulate, described as an orbit rather than as a position */
  riders: { radius: number; phase: number; speed: number; w: number }[];
};

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/** a point on a circle of radius r, at angle a */
const on = (r: number, a: number, z = 0) => V(Math.cos(a) * r, Math.sin(a) * r, z);

/** deterministic noise, so a ring is the same shape on every load */
function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * The rim, as an ordered ring of points.
 *
 * A little out-of-plane wobble, always: a mathematically perfect circle reads
 * as a shape drawn on the screen, and a hoop that leans a few hundredths of a
 * unit off its own plane reads as an object in the room.
 */
function rimPoints(radius: number, segments: number, wobble: number, seed: number) {
  const rand = rng(seed);
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push(on(radius, a, (rand() - 0.5) * wobble));
  }
  return points;
}

/** marks around the rim — long ones on the majors, short ones between */
function rimTicks(radius: number, count: number, major: number, inward: number): Strut[] {
  const ticks: Strut[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const long = i % major === 0;
    ticks.push([on(radius, a), on(radius - inward * (long ? 1 : 0.45), a)]);
  }
  return ticks;
}

/**
 * The lines that reach the core.
 *
 * Every ring has some, because the whole point of the arrangement is that the
 * four are wired into one centre. They stop short of the origin so they land on
 * the surface of the core rather than disappearing into it.
 */
function feeders(radius: number, count: number, offset: number, inner: number): Strut[] {
  const out: Strut[] = [];
  for (let i = 0; i < count; i++) {
    const a = offset + (i / count) * Math.PI * 2;
    out.push([on(radius, a), on(inner, a)]);
  }
  return out;
}

/** riders spread evenly with a little scatter, so a ring never pulses as a block */
function ridersAround(
  radius: number,
  count: number,
  speed: number,
  w: number,
  seed: number,
) {
  const rand = rng(seed);
  const riders: RingSpec["riders"] = [];
  for (let i = 0; i < count; i++) {
    riders.push({
      radius: radius * (0.985 + rand() * 0.03),
      phase: (i / count) * Math.PI * 2 + rand() * 0.2,
      speed: speed * (0.85 + rand() * 0.3),
      w: w * (0.8 + rand() * 0.5),
    });
  }
  return riders;
}

/* ============================================================
   01 — the challenge dial
   ============================================================ */

function dial(radius: number, seed: number): RingSpec {
  const rim = rimPoints(radius, 128, 0.05, seed);
  const ticks = [
    ...rimTicks(radius, 48, 4, 0.34),
    ...feeders(radius * 0.45, 6, 0.3, 1.28),
  ];

  // A star polygon: every point on the rim answers a point most of the way
  // round, so the chords cross near the centre without ever passing through it.
  const POINTS = 24;
  const STEP = 9;
  const anchors: RingSpec["anchors"] = [];
  const web: Strut[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2;
    anchors.push({ p: on(radius, a), w: i % 3 === 0 ? 1.35 : 0.85 });
  }
  for (let i = 0; i < POINTS; i++) {
    web.push([anchors[i].p, anchors[(i + STEP) % POINTS].p]);
  }

  // a second, smaller set of answers, turned against the first
  const inner = radius * 0.45;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    anchors.push({ p: on(inner, a), w: 0.75 });
    web.push([on(inner, a), on(inner, a + (Math.PI * 2 * 5) / 12)]);
  }

  return {
    radius,
    rim,
    web,
    ticks,
    anchors,
    riders: [
      ...ridersAround(radius, 9, 0.34, 1.25, seed + 1),
      ...ridersAround(inner, 5, -0.52, 0.9, seed + 2),
    ],
  };
}

/* ============================================================
   02 — the girder ring
   ============================================================ */

function girder(radius: number, seed: number): RingSpec {
  const inner = radius * 0.68;
  const rim = rimPoints(radius, 128, 0.04, seed);
  const anchors: RingSpec["anchors"] = [];
  const web: Strut[] = [];

  const BAYS = 28;
  for (let i = 0; i < BAYS; i++) {
    const a = (i / BAYS) * Math.PI * 2;
    const b = ((i + 1) / BAYS) * Math.PI * 2;
    // the inner rim, drawn as structure rather than as a second circle
    web.push([on(inner, a), on(inner, b)]);
    // rungs between the two rims, and a diagonal every second bay, which is
    // what stops a ladder from being a hinge
    web.push([on(radius, a), on(inner, a)]);
    if (i % 2 === 0) web.push([on(radius, b), on(inner, a)]);
    anchors.push({ p: on(inner, a), w: i % 4 === 0 ? 1.2 : 0.7 });
    if (i % 2 === 0) anchors.push({ p: on(radius, a), w: 0.95 });
  }

  return {
    radius,
    rim,
    web,
    ticks: [...rimTicks(radius, 28, 7, 0.26), ...feeders(inner, 4, 0.78, 1.3)],
    anchors,
    riders: [
      ...ridersAround(radius, 7, 0.26, 1.15, seed + 1),
      ...ridersAround(inner, 7, -0.36, 0.95, seed + 2),
    ],
  };
}

/* ============================================================
   03 — the membrane
   ============================================================ */

function membrane(radius: number, seed: number): RingSpec {
  const rim = rimPoints(radius, 128, 0.04, seed);
  const web: Strut[] = [];
  const anchors: RingSpec["anchors"] = [];

  // Parallel chords in two directions, clipped to the circle: a weave that
  // fills the ring, so this one is a surface you cross rather than a hoop you
  // pass through. The second direction is offset half a bay, so the crossings
  // land on a diamond grid rather than a square one.
  const LINES = 9;
  const weave = (angle: number, shift: number) => {
    const dir = V(Math.cos(angle), Math.sin(angle));
    const nor = V(-Math.sin(angle), Math.cos(angle));
    for (let i = 0; i < LINES; i++) {
      const d = ((i + 0.5) / LINES - 0.5) * 2 * radius * 0.94 + shift;
      const half = Math.sqrt(Math.max(radius * radius - d * d, 0));
      if (half < 0.2) continue;
      const mid = nor.clone().multiplyScalar(d);
      web.push([
        mid.clone().addScaledVector(dir, -half),
        mid.clone().addScaledVector(dir, half),
      ]);
    }
  };
  weave(0, 0);
  weave(Math.PI / 2, radius / LINES);

  // the gate itself: the one opening in the weave, marked out at the centre
  const gate = radius * 0.2;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const b = ((i + 1) / 4) * Math.PI * 2 + Math.PI / 4;
    web.push([on(gate, a), on(gate, b)]);
    anchors.push({ p: on(gate, a), w: 1.5 });
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    anchors.push({ p: on(radius, a), w: i % 4 === 0 ? 1.1 : 0.65 });
  }

  return {
    radius,
    rim,
    web,
    ticks: [...rimTicks(radius, 64, 8, 0.3), ...feeders(gate, 4, 0, 1.25)],
    anchors,
    riders: [
      ...ridersAround(radius, 8, 0.3, 1.1, seed + 1),
      // and what is queued at the door, going the other way
      ...ridersAround(radius * 0.78, 6, -0.24, 0.8, seed + 2),
    ],
  };
}

/* ============================================================
   04 — delegated authority
   ============================================================ */

function branch(radius: number, seed: number): RingSpec {
  const rand = rng(seed);
  const rim = rimPoints(radius, 128, 0.06, seed);
  const web: Strut[] = [];
  const anchors: RingSpec["anchors"] = [{ p: V(0, 0), w: 1.8 }];

  // Three roots on the rim, each branching inward and inward again until the
  // paths converge on one point. Read outward it is delegation; read inward it
  // is the attribution that has to survive it.
  const ROOTS = 3;
  const stops = [radius, radius * 0.66, radius * 0.36, 0];
  for (let r = 0; r < ROOTS; r++) {
    const base = (r / ROOTS) * Math.PI * 2 + 0.4;
    let level = [base];

    for (let depth = 0; depth < stops.length - 1; depth++) {
      const next: number[] = [];
      for (const a of level) {
        const spread = (0.34 / (depth + 1)) * (0.7 + rand() * 0.6);
        for (const side of [-1, 1]) {
          const b = a + side * spread;
          web.push([on(stops[depth], a), on(stops[depth + 1], b)]);
          anchors.push({
            p: on(stops[depth + 1], b),
            w: depth === stops.length - 2 ? 0.6 : 1 - depth * 0.2,
          });
          next.push(b);
        }
      }
      level = next;
    }

    anchors.push({ p: on(radius, base), w: 1.5 });
  }

  // and the leaves answer along the rim as well as upward — an agent's actions
  // are checked against its siblings, not only against whoever sent it
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    web.push([on(radius, a), on(radius, a + (Math.PI * 2) / 12)]);
  }

  return {
    radius,
    rim,
    web,
    ticks: rimTicks(radius, 36, 3, 0.32),
    anchors,
    riders: [
      ...ridersAround(radius, 10, 0.28, 1.1, seed + 1),
      ...ridersAround(radius * 0.36, 4, 0.62, 0.85, seed + 2),
    ],
  };
}

/** keyed by plane id, so the section stays the only place the order lives */
export const RINGS: Record<string, (radius: number, seed: number) => RingSpec> = {
  veri5: dial,
  identi5: girder,
  gatei5: membrane,
  agenti5: branch,
};

/** what a plane the instrument has no ring for falls back to */
export const DEFAULT_RING = dial;

/* ============================================================
   the core, and the room around it
   ============================================================ */

export type Lattice = {
  points: { p: THREE.Vector3; w: number }[];
  lines: Strut[];
};

/**
 * The cryptographic core the four rings are wired into.
 *
 * A dodecahedron inside an octahedron inside a point: three regular solids
 * sharing one centre, drawn as edges only. Regular on purpose — everything else
 * on stage is a structure that had to be designed, and the thing at the middle
 * of it should look like something that was always true.
 */
export function coreLattice(radius: number): Lattice {
  const points: Lattice["points"] = [{ p: V(0, 0, 0), w: 3.2 }];
  const lines: Strut[] = [];

  const shells: [THREE.BufferGeometry, number, number][] = [
    [new THREE.DodecahedronGeometry(radius, 0), 1.15, 1],
    [new THREE.OctahedronGeometry(radius * 0.58, 0), 0.9, 1],
  ];

  for (const [geometry, weight, scale] of shells) {
    const edges = new THREE.EdgesGeometry(geometry);
    const position = edges.getAttribute("position");
    for (let i = 0; i < position.count; i += 2) {
      lines.push([
        V(position.getX(i), position.getY(i), position.getZ(i)).multiplyScalar(scale),
        V(
          position.getX(i + 1),
          position.getY(i + 1),
          position.getZ(i + 1),
        ).multiplyScalar(scale),
      ]);
    }

    // fold the repeated per-face vertices back together, so a corner is one node
    const source = geometry.getAttribute("position");
    for (let i = 0; i < source.count; i++) {
      const p = V(source.getX(i), source.getY(i), source.getZ(i)).multiplyScalar(scale);
      if (!points.some((q) => q.p.distanceToSquared(p) < 1e-6)) points.push({ p, w: weight });
    }

    edges.dispose();
    geometry.dispose();
  }

  return { points, lines };
}

/**
 * The bezel: one large graduated hoop the whole instrument sits inside.
 *
 * It carries no meaning at all. Its job is to give the four rings an edge to be
 * measured against, so they read as parts of an instrument rather than as hoops
 * floating in the dark, and to hold the frame while a ring is swinging.
 */
export function bezelLattice(radius: number, count: number, major: number): Lattice {
  const lines: Strut[] = [];
  const points: Lattice["points"] = [];

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const b = ((i + 1) / count) * Math.PI * 2;
    lines.push([on(radius, a), on(radius, b)]);
    const long = i % major === 0;
    lines.push([on(radius, a), on(radius - (long ? 0.5 : 0.2), a)]);
    if (long) points.push({ p: on(radius, a), w: 0.8 });
  }

  return { points, lines };
}
