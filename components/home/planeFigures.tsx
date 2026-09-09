"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * One drawing per plane, in SVG.
 *
 * These replace a WebGL instrument, and the reason is the whole lesson of this
 * section. The object on stage was *generated* — thousands of line segments
 * falling out of shader maths — and generated line art has no editor. Every
 * stroke is a by-product of a formula, so nothing can be moved a pixel and
 * nothing can be left out, and the result reads as noise that happens to be
 * symmetrical. Four drawings, drawn on purpose, beat it every time.
 *
 * So each plane gets a figure with a fixed number of marks in fixed places,
 * authored to one set of rules: a 240-unit square, a 26-unit margin, two stroke
 * weights, round caps throughout, and the plane's own stop on the ramp as its
 * only colour. They are siblings, and they read as a set — which is the
 * section's argument.
 *
 * The transition is `pathLength`. A figure that draws itself on is a figure you
 * watch being *made*, and on a page about how something is built that is the
 * right verb. The outgoing one un-draws as the incoming one draws, so the two
 * are never both on the page finished. One slow accent per figure keeps it
 * alive afterwards; nothing else moves.
 */

/** the square every figure is drawn in */
export const BOX = 240;

const EASE = [0.16, 1, 0.3, 1] as const;

/** primary strokes and secondary ones, so the set has one hierarchy */
const W = { heavy: 1.5, light: 0.9 };

type FigureProps = {
  /** the plane's own stop on the ramp */
  color: string;
  /** whether this is the plane being read — drives the draw, not a fade */
  live: boolean;
  reduced: boolean;
};

/* ============================================================
   the marks every figure is built from
   ============================================================ */

/**
 * A stroke that draws itself on when its plane is being read, and takes itself
 * back off when it is not.
 *
 * `pathLength` is normalised by SVG to 1 whatever the path's real length, so
 * one duration draws a short tick and a long arc at the same *rate* rather than
 * in the same wall time — which is what keeps a figure assembling evenly
 * instead of finishing its small marks at once and its big ones late.
 *
 * `order` staggers the marks so the drawing builds in the order it would be
 * drawn by hand: structure first, then detail, then junctions.
 */
function Stroke({
  d,
  order = 0,
  width = W.light,
  live,
  reduced,
  ...rest
}: {
  d: string;
  order?: number;
  width?: number;
  live: boolean;
  reduced: boolean;
} & React.ComponentProps<typeof motion.path>) {
  const on = reduced || live;
  return (
    <motion.path
      d={d}
      fill="none"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
      transition={{
        pathLength: { duration: on ? 0.85 : 0.45, delay: on ? order * 0.045 : 0, ease: EASE },
        opacity: { duration: on ? 0.2 : 0.35, delay: on ? order * 0.045 : 0 },
      }}
      {...rest}
    />
  );
}

/** a junction: the same mark wherever one line meets another */
function Node({
  cx,
  cy,
  r = 3,
  order = 0,
  live,
  reduced,
  ...rest
}: {
  cx: number;
  cy: number;
  r?: number;
  order?: number;
  live: boolean;
  reduced: boolean;
} & React.ComponentProps<typeof motion.circle>) {
  const on = reduced || live;
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: on ? 1 : 0, opacity: on ? 1 : 0 }}
      transition={{ duration: on ? 0.45 : 0.3, delay: on ? 0.3 + order * 0.035 : 0, ease: EASE }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
      {...rest}
    />
  );
}

const polar = (a: number, r: number, cx = 120, cy = 120) => ({
  x: cx + Math.cos(a) * r,
  y: cy + Math.sin(a) * r,
});

const fixed = (n: number) => n.toFixed(1);

/* ============================================================
   01 — Veri5: a challenge dial
   ============================================================ */

/**
 * A hub that answers, over and over.
 *
 * A graduated rim with a five-point chord figure inscribed in it: every point
 * on the rim is reachable from every other, which is what a challenge and its
 * response are. The arm sweeps because the dial is *being asked*.
 */
function Veri5({ color, live, reduced }: FigureProps) {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2 - Math.PI / 2;
    const from = polar(a, i % 4 === 0 ? 82 : 89);
    const to = polar(a, 95);
    return `M${fixed(from.x)},${fixed(from.y)} L${fixed(to.x)},${fixed(to.y)}`;
  }).join(" ");

  const star = Array.from({ length: 5 }, (_, i) => {
    const p0 = polar((i / 5) * Math.PI * 2 - Math.PI / 2, 76);
    const p1 = polar((((i + 2) % 5) / 5) * Math.PI * 2 - Math.PI / 2, 76);
    return `M${fixed(p0.x)},${fixed(p0.y)} L${fixed(p1.x)},${fixed(p1.y)}`;
  }).join(" ");

  return (
    <>
      <Stroke d={ticks} order={0} live={live} reduced={reduced} stroke={color} opacity={0.35} />
      <Stroke
        d="M120,25 A95,95 0 1,1 119.9,25"
        order={1}
        width={W.heavy}
        live={live}
        reduced={reduced}
        stroke={color}
      />
      <Stroke
        d="M120,64 A56,56 0 1,1 119.9,64"
        order={2}
        live={live}
        reduced={reduced}
        stroke={color}
        opacity={0.3}
        strokeDasharray="2 8"
      />
      <Stroke d={star} order={3} live={live} reduced={reduced} stroke={color} opacity={0.55} />

      {Array.from({ length: 5 }, (_, i) => {
        const p = polar((i / 5) * Math.PI * 2 - Math.PI / 2, 76);
        return (
          <Node key={i} cx={p.x} cy={p.y} r={3.2} order={i} live={live} reduced={reduced} fill={color} />
        );
      })}

      {/* the dial being asked */}
      {live && !reduced && (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "120px 120px" }}
        >
          <line x1="120" y1="120" x2="120" y2="32" stroke={color} strokeWidth={W.light} opacity={0.45} />
          <circle cx="120" cy="32" r="3.5" fill={color} />
        </motion.g>
      )}

      <Node cx={120} cy={120} r={4.5} order={6} live={live} reduced={reduced} fill={color} />
      <Node
        cx={120}
        cy={120}
        r={11}
        order={7}
        live={live}
        reduced={reduced}
        fill="none"
        stroke={color}
        strokeWidth={W.light}
        opacity={0.5}
      />
    </>
  );
}

/* ============================================================
   02 — Identi5: a braced structure
   ============================================================ */

/**
 * An ordered structure that has to carry weight.
 *
 * Two rails trussed together: entitlements are not a list, they are a frame
 * with load paths through it, and the diagonals are there to say that taking
 * one member out matters. The ring travels because a structure is certified
 * joint by joint rather than all at once.
 */
function Identi5({ color, live, reduced }: FigureProps) {
  const top = 76;
  const bot = 164;
  const xs = Array.from({ length: 7 }, (_, i) => 26 + (i * (214 - 26)) / 6);

  const posts = xs.map((x) => `M${fixed(x)},${top} L${fixed(x)},${bot}`).join(" ");
  const braces = xs
    .slice(0, -1)
    .map((x, i) =>
      i % 2 === 0
        ? `M${fixed(x)},${bot} L${fixed(xs[i + 1])},${top}`
        : `M${fixed(x)},${top} L${fixed(xs[i + 1])},${bot}`,
    )
    .join(" ");

  return (
    <>
      <Stroke
        d={`M26,${top} L214,${top}`}
        order={0}
        width={W.heavy}
        live={live}
        reduced={reduced}
        stroke={color}
      />
      <Stroke
        d={`M26,${bot} L214,${bot}`}
        order={1}
        width={W.heavy}
        live={live}
        reduced={reduced}
        stroke={color}
      />
      <Stroke d={posts} order={2} live={live} reduced={reduced} stroke={color} opacity={0.35} />
      <Stroke d={braces} order={3} live={live} reduced={reduced} stroke={color} opacity={0.6} />

      {xs.map((x, i) => (
        <g key={i}>
          <Node cx={x} cy={top} r={3} order={i} live={live} reduced={reduced} fill={color} />
          <Node cx={x} cy={bot} r={3} order={i + 7} live={live} reduced={reduced} fill={color} />
        </g>
      ))}

      {/* certification, travelling the span joint by joint */}
      {live && !reduced && (
        <motion.circle
          r="7"
          cy={top}
          fill="none"
          stroke={color}
          strokeWidth={W.light}
          animate={{ cx: xs, opacity: [0, 1, 1, 0] }}
          transition={{
            cx: { duration: 9, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 9, repeat: Infinity, times: [0, 0.08, 0.92, 1] },
          }}
        />
      )}
    </>
  );
}

/* ============================================================
   03 — Gatei5: a woven membrane
   ============================================================ */

/**
 * A surface every request has to cross.
 *
 * A real weave rather than a grid: each thread passes over at one crossing and
 * under at the next, drawn by laying the verticals down, then the horizontals
 * across them, then putting back the short pieces of vertical that belong on
 * top. The aperture is *cut out* of the fabric with a mask rather than drawn
 * over it — a gate is an absence in a membrane, which is exactly what a mask
 * makes.
 */
function Gatei5({ color, live, reduced }: FigureProps) {
  const lines = Array.from({ length: 7 }, (_, i) => 30 + i * 30);
  const verticals = lines.map((x) => `M${x},26 L${x},214`).join(" ");
  const horizontals = lines.map((y) => `M26,${y} L214,${y}`).join(" ");
  const overs = lines
    .flatMap((x, i) =>
      lines.filter((_, j) => (i + j) % 2 === 0).map((y) => `M${x},${y - 8} L${x},${y + 8}`),
    )
    .join(" ");

  return (
    <>
      <mask id="gatei5-aperture" maskUnits="userSpaceOnUse" x="0" y="0" width={BOX} height={BOX}>
        <rect x="0" y="0" width={BOX} height={BOX} fill="#fff" />
        <rect x="86" y="94" width="68" height="52" rx="14" fill="#000" />
      </mask>

      <g mask="url(#gatei5-aperture)">
        <Stroke d={verticals} order={0} live={live} reduced={reduced} stroke={color} opacity={0.4} />
        <Stroke d={horizontals} order={1} live={live} reduced={reduced} stroke={color} opacity={0.4} />
        <Stroke d={overs} order={2} width={W.heavy} live={live} reduced={reduced} stroke={color} />
      </g>

      {/* the gate: the one thing not made of thread */}
      <Stroke
        d="M100,94 H140 A14,14 0 0 1 154,108 V132 A14,14 0 0 1 140,146 H100 A14,14 0 0 1 86,132 V108 A14,14 0 0 1 100,94 Z"
        order={4}
        width={W.heavy}
        live={live}
        reduced={reduced}
        stroke={color}
      />

      {/* one request, crossing it */}
      {live && !reduced && (
        <>
          <line x1="26" y1="120" x2="214" y2="120" stroke={color} strokeWidth={W.light} opacity={0.2} />
          <motion.circle
            r="3.5"
            cy="120"
            fill={color}
            animate={{ cx: [26, 214], opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 4.4,
              repeat: Infinity,
              ease: "easeInOut",
              times: [0, 0.12, 0.88, 1],
            }}
          />
        </>
      )}
    </>
  );
}

/* ============================================================
   04 — Agenti5: authority, branching
   ============================================================ */

/**
 * Delegation, and what it answers to.
 *
 * Every leaf is an agent acting; every line back down the tree is the authority
 * it acted under; the ringed node at the foot is the root that signed for all
 * of it. Read upward it is autonomy and downward it is accountability, and the
 * figure is identical either way — which is the argument.
 */
function Agenti5({ color, live, reduced }: FigureProps) {
  const root = { x: 120, y: 204 };
  const trunk = { x: 120, y: 152 };
  const forks = [
    { x: 66, y: 112 },
    { x: 174, y: 112 },
  ];
  const leaves = [
    { x: 38, y: 56 },
    { x: 94, y: 56 },
    { x: 146, y: 56 },
    { x: 202, y: 56 },
  ];

  const limbs = [
    `M${root.x},${root.y} L${trunk.x},${trunk.y}`,
    ...forks.map((f) => `M${trunk.x},${trunk.y} L${f.x},${f.y}`),
    ...leaves.map((l, i) => {
      const f = forks[i < 2 ? 0 : 1];
      return `M${f.x},${f.y} L${l.x},${l.y}`;
    }),
  ].join(" ");

  return (
    <>
      <Stroke d={limbs} order={0} width={W.heavy} live={live} reduced={reduced} stroke={color} />

      {/* what each fork is answerable for */}
      <Stroke
        d={`M${leaves[0].x},34 L${leaves[1].x},34 M${leaves[2].x},34 L${leaves[3].x},34`}
        order={2}
        live={live}
        reduced={reduced}
        stroke={color}
        opacity={0.3}
        strokeDasharray="2 7"
      />

      {leaves.map((l, i) => (
        <g key={i}>
          <Stroke
            d={`M${l.x},${l.y} L${l.x},34`}
            order={3 + i * 0.4}
            live={live}
            reduced={reduced}
            stroke={color}
            opacity={0.3}
          />
          <Node cx={l.x} cy={l.y} r={3.6} order={i} live={live} reduced={reduced} fill={color} />
        </g>
      ))}

      {forks.map((f, i) => (
        <Node key={i} cx={f.x} cy={f.y} r={3.6} order={4 + i} live={live} reduced={reduced} fill={color} />
      ))}

      {/* the root: signed for, so it is the only mark drawn twice */}
      <Node cx={root.x} cy={root.y} r={5} order={7} live={live} reduced={reduced} fill={color} />
      <Node
        cx={root.x}
        cy={root.y}
        r={12}
        order={8}
        live={live}
        reduced={reduced}
        fill="none"
        stroke={color}
        strokeWidth={W.light}
        opacity={0.55}
      />

      {/* proof, travelling back down to the root it answers to */}
      {live &&
        !reduced &&
        leaves.map((l, i) => {
          const f = forks[i < 2 ? 0 : 1];
          return (
            <motion.path
              key={i}
              d={`M${l.x},${l.y} L${f.x},${f.y} L${trunk.x},${trunk.y} L${root.x},${root.y}`}
              fill="none"
              stroke={color}
              strokeWidth={W.heavy}
              strokeLinecap="round"
              initial={{ pathLength: 0.16, pathOffset: 0 }}
              animate={{ pathOffset: [0, 0.84] }}
              transition={{ duration: 3.6, repeat: Infinity, delay: i * 0.9, ease: "easeInOut" }}
            />
          );
        })}
    </>
  );
}

/* ============================================================
   the set
   ============================================================ */

const FIGURES: Record<string, (p: FigureProps) => React.JSX.Element> = {
  veri5: Veri5,
  identi5: Identi5,
  gatei5: Gatei5,
  agenti5: Agenti5,
};

/**
 * The figure for one plane.
 *
 * All four are mounted at once and stacked in the same cell, and `live` is what
 * decides which one is drawn — so the handover is one figure taking itself
 * apart while the next assembles, on the same scroll that hands the words over
 * above it. Nothing is unmounted, so nothing has to be re-measured, and
 * scrolling back up runs the drawing backwards.
 */
export default function PlaneFigure({
  id,
  color,
  live,
  className = "",
}: {
  id: string;
  color: string;
  live: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const Figure = FIGURES[id] ?? Veri5;
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className={className} aria-hidden>
      <Figure color={color} live={live} reduced={reduced} />
    </svg>
  );
}
