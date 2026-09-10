"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Easing,
  type MotionValue,
} from "motion/react";
import { useEffect } from "react";
import { useTheme } from "@/lib/useTheme";

export const BOX = 240;
const EASE = [0.16, 1, 0.3, 1] as const;
const S = { hair: 0.7, light: 1.1, heavy: 1.8 };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const PASS = "var(--verify)";
const FAIL = "var(--danger)";

type Pt = { x: number; y: number };

type FigureProps = {
  color: string;
  phase: MotionValue<number>;
  dark: boolean;
  live: boolean;
};

/* the kit — state changes rather than lines being drawn */

/** a shape that arrives at its point in the scroll and stays */
function Arrive({
  at,
  span = 0.06,
  ox,
  oy,
  dx = 0,
  dy = 6,
  phase,
  children,
}: {
  at: number;
  span?: number;
  /** the origin the pop scales about */
  ox: number;
  oy: number;
  dx?: number;
  dy?: number;
  phase: MotionValue<number>;
  children: React.ReactNode;
}) {
  const t = useTransform(phase, (p) => clamp01((p - at) / span));
  const x = useTransform(t, [0, 1], [dx, 0]);
  const y = useTransform(t, [0, 1], [dy, 0]);
  const scale = useTransform(t, [0, 1], [0.86, 1]);
  return (
    <motion.g
      style={{ opacity: t, x, y, scale, transformOrigin: `${ox}px ${oy}px` }}
    >
      {children}
    </motion.g>
  );
}

/** something that leaves again — a revoked grant, a cut session */
function Withdraw({
  at,
  span = 0.07,
  ox,
  oy,
  dx = 0,
  dy = 0,
  phase,
  children,
}: {
  at: number;
  span?: number;
  ox: number;
  oy: number;
  dx?: number;
  dy?: number;
  phase: MotionValue<number>;
  children: React.ReactNode;
}) {
  const t = useTransform(phase, (p) => clamp01((p - at) / span));
  const opacity = useTransform(t, [0, 1], [1, 0]);
  const x = useTransform(t, [0, 1], [0, dx]);
  const y = useTransform(t, [0, 1], [0, dy]);
  const scale = useTransform(t, [0, 1], [1, 0.7]);
  return (
    <motion.g
      style={{ opacity, x, y, scale, transformOrigin: `${ox}px ${oy}px` }}
    >
      {children}
    </motion.g>
  );
}

const along = (pts: Pt[], u: number): Pt => {
  if (pts.length === 1) return pts[0];
  const legs: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    legs.push(d);
    total += d;
  }
  let want = clamp01(u) * total;
  for (let i = 0; i < legs.length; i++) {
    if (want <= legs[i] || i === legs.length - 1) {
      const k = legs[i] === 0 ? 0 : want / legs[i];
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * k,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * k,
      };
    }
    want -= legs[i];
  }
  return pts[pts.length - 1];
};

/** a token carried along a route by the scroll */
function Traveller({
  pts,
  from,
  to,
  phase,
  keep = false,
  children,
}: {
  pts: Pt[];
  from: number;
  to: number;
  phase: MotionValue<number>;
  /** stay put at the end of the route rather than fading */
  keep?: boolean;
  children: React.ReactNode;
}) {
  const t = useTransform(phase, [from, to], [0, 1]);
  const x = useTransform(t, (u) => along(pts, u).x);
  const y = useTransform(t, (u) => along(pts, u).y);
  const opacity = useTransform(
    phase,
    keep ? [from - 0.03, from] : [from - 0.03, from, to - 0.02, to + 0.01],
    keep ? [0, 1] : [0, 1, 1, 0],
  );
  return <motion.g style={{ x, y, opacity }}>{children}</motion.g>;
}

/** a bar that fills left to right */
function Meter({
  x,
  y,
  w,
  h,
  at,
  span = 0.12,
  phase,
  color,
  track = true,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  span?: number;
  phase: MotionValue<number>;
  color: string;
  track?: boolean;
}) {
  const t = useTransform(phase, (p) => clamp01((p - at) / span));
  return (
    <>
      {track && (
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={h / 2}
          fill="var(--room-line)"
          opacity={0.18}
        />
      )}
      <motion.rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={h / 2}
        fill={color}
        style={{ scaleX: t, opacity: t, transformOrigin: `${x}px ${y}px` }}
      />
    </>
  );
}

/** the verdict marks — the only two colours that are not the plane's own */
function Verdict({
  x,
  y,
  at,
  phase,
  ok,
  size = 5,
}: {
  x: number;
  y: number;
  at: number;
  phase: MotionValue<number>;
  ok: boolean;
  size?: number;
}) {
  const c = ok ? PASS : FAIL;
  return (
    <Arrive at={at} ox={x} oy={y} dy={0} phase={phase}>
      <circle cx={x} cy={y} r={size + 2.5} fill={c} opacity={0.14} />
      {ok ? (
        <path
          d={`M${x - size * 0.6},${y} L${x - size * 0.1},${y + size * 0.5} L${x + size * 0.65},${y - size * 0.55}`}
          fill="none"
          stroke={c}
          strokeWidth={S.light}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M${x - size * 0.5},${y - size * 0.5} L${x + size * 0.5},${y + size * 0.5} M${x + size * 0.5},${y - size * 0.5} L${x - size * 0.5},${y + size * 0.5}`}
          fill="none"
          stroke={c}
          strokeWidth={S.light}
          strokeLinecap="round"
        />
      )}
    </Arrive>
  );
}

/** the instrument panel each figure sits on */
function Panel({
  id,
  color,
  dark,
}: {
  id: string;
  color: string;
  dark: boolean;
}) {
  const b = 16;
  const k = 13;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-ramp`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-1)" />
          <stop offset="60%" stopColor={color} />
          <stop offset="100%" stopColor="var(--brand-5)" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop
            offset="0%"
            stopColor={color}
            stopOpacity={dark ? 0.42 : 0.17}
          />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${id}-dots`}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="1"
            cy="1"
            r="0.7"
            fill="var(--room-line)"
            opacity={dark ? 0.3 : 0.22}
          />
        </pattern>
      </defs>

      <circle cx={120} cy={120} r={104} fill={`url(#${id}-halo)`} />
      <rect
        x={b}
        y={b}
        width={BOX - b * 2}
        height={BOX - b * 2}
        fill={`url(#${id}-dots)`}
      />
      <g
        stroke="var(--room-line)"
        fill="none"
        strokeWidth={S.hair}
        opacity={dark ? 0.3 : 0.24}
      >
        <path d={`M${b},${b + k} V${b} H${b + k}`} />
        <path d={`M${BOX - b - k},${b} H${BOX - b} V${b + k}`} />
        <path d={`M${BOX - b},${BOX - b - k} V${BOX - b} H${BOX - b - k}`} />
        <path d={`M${b + k},${BOX - b} H${b} V${BOX - b - k}`} />
      </g>
    </>
  );
}

/* 01 Veri5 — the Triangle of Trust: user, device and app bound into one interaction */

function Veri5({ color, phase, dark, live }: FigureProps) {
  const id = "veri5";
  const user = { x: 120, y: 52 };
  const device = { x: 50, y: 172 };
  const app = { x: 190, y: 172 };
  const core = { x: 120, y: 132 };

  const corners: [Pt, number][] = [
    [user, 0.06],
    [device, 0.13],
    [app, 0.2],
  ];

  const edges: [Pt, Pt, number][] = [
    [user, device, 0.3],
    [device, app, 0.4],
    [app, user, 0.5],
  ];

  // the seal is a hexagon that closes a third at a time, one per bound edge
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: core.x + Math.cos(a) * 21, y: core.y + Math.sin(a) * 21 };
  });

  const bound = useTransform(phase, (p) => clamp01((p - 0.78) / 0.08));
  const riskSpin = useTransform(phase, [0, 1], [0, 200]);

  return (
    <>
      <Panel id={id} color={color} dark={dark} />

      {/* the three bindings */}
      {edges.map(([a, b], i) => (
        <EdgeBind
          key={i}
          a={a}
          b={b}
          at={0.28 + i * 0.1}
          phase={phase}
          color={color}
        />
      ))}

      {/* a reusable secret, refused at the boundary */}
      <Traveller
        pts={[
          { x: 14, y: 96 },
          { x: 62, y: 112 },
        ]}
        from={0.34}
        to={0.44}
        phase={phase}
      >
        <rect
          x={-7}
          y={-4}
          width={14}
          height={8}
          rx={4}
          fill="none"
          stroke={FAIL}
          strokeWidth={S.hair}
          opacity={0.8}
        />
      </Traveller>
      <Verdict x={70} y={112} at={0.45} phase={phase} ok={false} size={4} />

      {corners.map(([p, at], i) => (
        <Arrive key={i} at={at} ox={p.x} oy={p.y} phase={phase}>
          <rect
            x={p.x - 13}
            y={p.y - 13}
            width={26}
            height={26}
            rx={8}
            fill="var(--canvas-2)"
            stroke={`url(#${id}-ramp)`}
            strokeWidth={S.light}
          />
          <CornerGlyph kind={i} p={p} color={color} />
        </Arrive>
      ))}

      {/* the interaction, sealed once all three are bound */}
      {hex.map((_, i) => {
        if (i % 2) return null;
        const a = hex[i];
        const b = hex[(i + 1) % 6];
        const c = hex[(i + 2) % 6];
        return (
          <Arrive
            key={i}
            at={0.58 + (i / 2) * 0.07}
            ox={core.x}
            oy={core.y}
            dy={0}
            phase={phase}
          >
            <path
              d={`M${core.x},${core.y} L${a.x},${a.y} L${b.x},${b.y} L${c.x},${c.y} Z`}
              fill={color}
              fillOpacity={dark ? 0.24 : 0.14}
              stroke={color}
              strokeWidth={S.hair}
            />
          </Arrive>
        );
      })}

      <motion.g style={{ opacity: bound }}>
        <path
          d={
            hex.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ") + " Z"
          }
          fill="none"
          stroke={`url(#${id}-ramp)`}
          strokeWidth={S.heavy}
        />
      </motion.g>
      <Verdict x={core.x} y={core.y} at={0.86} phase={phase} ok size={6} />

      {/* risk, still being read after trust is granted */}
      <motion.g style={{ rotate: riskSpin, transformOrigin: "120px 120px" }}>
        <circle
          cx={120}
          cy={120}
          r={100}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
          opacity={0.2}
          strokeDasharray="2 9"
        />
      </motion.g>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 - Math.PI / 4;
        const p = { x: 120 + Math.cos(a) * 100, y: 120 + Math.sin(a) * 100 };
        return (
          <Arrive
            key={i}
            at={0.64 + i * 0.06}
            ox={p.x}
            oy={p.y}
            dy={0}
            phase={phase}
          >
            <circle cx={p.x} cy={p.y} r={3.4} fill={color} />
            <circle
              cx={p.x}
              cy={p.y}
              r={7}
              fill="none"
              stroke={color}
              strokeWidth={S.hair}
              opacity={0.4}
            />
          </Arrive>
        );
      })}

      {live && (
        <motion.circle
          cx={core.x}
          cy={core.y}
          r={21}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
          style={{ transformOrigin: `${core.x}px ${core.y}px` }}
          animate={{ scale: [1, 2.2], opacity: [0.45, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </>
  );
}

/** one side of the triangle: a token crosses it, and the binding holds */
function EdgeBind({
  a,
  b,
  at,
  phase,
  color,
}: {
  a: Pt;
  b: Pt;
  at: number;
  phase: MotionValue<number>;
  color: string;
}) {
  const held = useTransform(phase, (p) => clamp01((p - (at + 0.08)) / 0.05));
  const opacity = useTransform(held, [0, 1], [0.16, 0.75]);
  const width = useTransform(held, [0, 1], [S.hair, S.heavy]);
  return (
    <>
      <motion.line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={color}
        style={{ opacity, strokeWidth: width }}
        strokeLinecap="round"
      />
      <Traveller pts={[a, b]} from={at} to={at + 0.09} phase={phase}>
        <circle r={3.6} fill={color} />
      </Traveller>
    </>
  );
}

function CornerGlyph({
  kind,
  p,
  color,
}: {
  kind: number;
  p: Pt;
  color: string;
}) {
  if (kind === 0) {
    return (
      <g stroke={color} strokeWidth={S.light} fill="none" strokeLinecap="round">
        <circle cx={p.x} cy={p.y - 3} r={3.4} />
        <path d={`M${p.x - 5.5},${p.y + 6} a5.5,5 0 0 1 11,0`} />
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g stroke={color} strokeWidth={S.light} fill="none" strokeLinecap="round">
        <rect x={p.x - 4.5} y={p.y - 6.5} width={9} height={13} rx={2} />
        <path d={`M${p.x - 1.5},${p.y + 4} h3`} />
      </g>
    );
  }
  return (
    <g stroke={color} strokeWidth={S.light} fill="none" strokeLinecap="round">
      <rect x={p.x - 6.5} y={p.y - 5} width={13} height={10} rx={2} />
      <path d={`M${p.x - 6.5},${p.y - 1.5} h13`} />
    </g>
  );
}

/* 02 Identi5 — the entitlement ledger, and a certification that can revoke */

const LEDGER = [
  { grants: 3, revoke: -1, ok: true },
  { grants: 2, revoke: -1, ok: true },
  { grants: 3, revoke: 2, ok: false },
  { grants: 2, revoke: -1, ok: true },
  { grants: 3, revoke: 1, ok: false },
];

function Identi5({ color, phase, dark, live }: FigureProps) {
  const id = "identi5";
  const rowY = (i: number) => 62 + i * 30;
  const sweep = useTransform(phase, [0.52, 0.84], [46, 196]);
  const sweepOn = useTransform(phase, [0.5, 0.56, 0.84, 0.9], [0, 1, 1, 0]);

  return (
    <>
      <Panel id={id} color={color} dark={dark} />

      {/* joiner, mover, leaver — the lifecycle the grants hang off */}
      {[0, 1, 2].map((i) => (
        <Arrive
          key={i}
          at={0.04 + i * 0.04}
          ox={44 + i * 66}
          oy={34}
          phase={phase}
        >
          <rect
            x={30 + i * 66}
            y={28}
            width={54}
            height={12}
            rx={6}
            fill={color}
            opacity={0.16}
          />
          <circle cx={38 + i * 66} cy={34} r={3} fill={color} />
          <rect
            x={46 + i * 66}
            y={32.5}
            width={30}
            height={3}
            rx={1.5}
            fill={color}
            opacity={0.55}
          />
        </Arrive>
      ))}

      {LEDGER.map((row, i) => (
        <LedgerRow
          key={i}
          y={rowY(i)}
          index={i}
          row={row}
          phase={phase}
          color={color}
          dark={dark}
        />
      ))}

      {/* the certification pass, travelling the ledger */}
      <motion.g style={{ y: sweep, opacity: sweepOn }}>
        <rect
          x={20}
          y={-1.2}
          width={200}
          height={2.4}
          rx={1.2}
          fill={`url(#${id}-ramp)`}
        />
        <circle cx={20} cy={0} r={3.2} fill={color} />
        <circle cx={220} cy={0} r={3.2} fill={color} />
      </motion.g>

      {live && (
        <motion.rect
          x={20}
          y={206}
          width={200}
          height={2}
          rx={1}
          fill={color}
          opacity={0.25}
          animate={{ scaleX: [0.2, 1, 0.2] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "20px 207px" }}
        />
      )}
    </>
  );
}

function LedgerRow({
  y,
  index,
  row,
  phase,
  color,
  dark,
}: {
  y: number;
  index: number;
  row: (typeof LEDGER)[number];
  phase: MotionValue<number>;
  color: string;
  dark: boolean;
}) {
  const at = 0.14 + index * 0.05;
  const reviewed = 0.56 + index * 0.055;

  return (
    <>
      <Arrive at={at} ox={24} oy={y} dx={-10} dy={0} phase={phase}>
        <rect
          x={22}
          y={y - 8}
          width={46}
          height={16}
          rx={8}
          fill="var(--canvas-2)"
          stroke={color}
          strokeWidth={S.hair}
          opacity={0.95}
        />
        <circle cx={32} cy={y} r={4} fill={color} opacity={0.85} />
        <rect
          x={40}
          y={y - 2}
          width={22}
          height={4}
          rx={2}
          fill={color}
          opacity={0.4}
        />
      </Arrive>

      {Array.from({ length: row.grants }, (_, k) => {
        const gx = 80 + k * 28;
        const revoked = row.revoke === k;
        return (
          <g key={k}>
            <Arrive
              at={at + 0.06 + k * 0.02}
              ox={gx + 11}
              oy={y}
              dy={0}
              phase={phase}
            >
              <rect
                x={gx}
                y={y - 6}
                width={22}
                height={12}
                rx={3}
                fill={color}
                fillOpacity={dark ? 0.3 : 0.18}
                stroke={color}
                strokeWidth={S.hair}
              />
              <rect
                x={gx + 4}
                y={y - 1.5}
                width={14}
                height={3}
                rx={1.5}
                fill={color}
                opacity={0.7}
              />
            </Arrive>
            {revoked && (
              <Withdraw
                at={reviewed}
                ox={gx + 11}
                oy={y}
                dy={-14}
                phase={phase}
              >
                <rect
                  x={gx}
                  y={y - 6}
                  width={22}
                  height={12}
                  rx={3}
                  fill="var(--canvas-2)"
                  stroke={FAIL}
                  strokeWidth={S.hair}
                />
              </Withdraw>
            )}
          </g>
        );
      })}

      <Verdict
        x={186}
        y={y}
        at={reviewed + 0.02}
        phase={phase}
        ok={row.ok}
        size={5}
      />
    </>
  );
}

/* 03 Gatei5 — identity, posture and policy at the door; posture that fails ends the session */

function Gatei5({ color, phase, dark, live }: FigureProps) {
  const id = "gatei5";
  const lanes = [78, 120, 162];
  const gateX = 118;
  const backX = 176;

  return (
    <>
      <Panel id={id} color={color} dark={dark} />

      {/* the backend, never reached directly */}
      <Arrive at={0.08} ox={backX + 20} oy={120} dx={12} dy={0} phase={phase}>
        <rect
          x={backX}
          y={62}
          width={44}
          height={116}
          rx={9}
          fill={`url(#${id}-dots)`}
          stroke={color}
          strokeWidth={S.hair}
          opacity={0.85}
        />
        {lanes.map((y, i) => (
          <rect
            key={i}
            x={backX + 10}
            y={y - 5}
            width={24}
            height={10}
            rx={3}
            fill={color}
            opacity={0.22}
          />
        ))}
      </Arrive>

      {/* the gate itself */}
      <Arrive at={0.04} ox={gateX + 9} oy={120} dy={-14} phase={phase}>
        <rect
          x={gateX}
          y={48}
          width={18}
          height={144}
          rx={9}
          fill="var(--canvas-2)"
          stroke={`url(#${id}-ramp)`}
          strokeWidth={S.light}
        />
      </Arrive>

      {lanes.map((y, i) => (
        <AccessLane
          key={i}
          y={y}
          index={i}
          phase={phase}
          color={color}
          gateX={gateX}
          backX={backX}
        />
      ))}

      {live && (
        <motion.rect
          x={gateX + 3}
          y={52}
          width={12}
          height={26}
          rx={6}
          fill={color}
          opacity={0.18}
          animate={{ y: [52, 162, 52] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </>
  );
}

function AccessLane({
  y,
  index,
  phase,
  color,
  gateX,
  backX,
}: {
  y: number;
  index: number;
  phase: MotionValue<number>;
  color: string;
  gateX: number;
  backX: number;
}) {
  const start = 0.24 + index * 0.09;
  const denied = index === 1;
  // lane 0 is the established session whose posture later fails
  const cut = index === 0;

  const route: Pt[] = denied
    ? [
        { x: 34, y },
        { x: gateX - 12, y },
      ]
    : [
        { x: 34, y },
        { x: gateX - 12, y },
        { x: backX + 20, y },
      ];

  return (
    <>
      <line
        x1={30}
        y1={y}
        x2={gateX}
        y2={y}
        stroke={color}
        strokeWidth={S.hair}
        opacity={0.22}
        strokeDasharray="2 6"
      />

      <Arrive
        at={0.12 + index * 0.04}
        ox={24}
        oy={y}
        dx={-8}
        dy={0}
        phase={phase}
      >
        <rect
          x={16}
          y={y - 8}
          width={16}
          height={16}
          rx={5}
          fill="var(--canvas-2)"
          stroke={color}
          strokeWidth={S.hair}
        />
        <circle cx={24} cy={y - 2} r={2.6} fill={color} />
        <path
          d={`M${20},${y + 4.5} a4,3.4 0 0 1 8,0`}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
        />
      </Arrive>

      {/* the three signals read at the door */}
      {[0, 1, 2].map((k) => (
        <Meter
          key={k}
          x={44}
          y={y - 11 + k * 5}
          w={26}
          h={2.6}
          at={start + 0.03 + k * 0.02}
          span={0.06}
          phase={phase}
          color={denied && k === 1 ? FAIL : color}
        />
      ))}

      <Traveller
        pts={route}
        from={start}
        to={start + 0.2}
        phase={phase}
        keep={!denied}
      >
        <circle r={4.4} fill={color} />
        <circle
          r={8}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
          opacity={0.45}
        />
      </Traveller>

      {denied && (
        <>
          <Verdict
            x={gateX + 9}
            y={y}
            at={start + 0.2}
            phase={phase}
            ok={false}
            size={5}
          />
          <Traveller
            pts={[
              { x: gateX - 12, y },
              { x: 60, y: y + 44 },
            ]}
            from={start + 0.21}
            to={start + 0.32}
            phase={phase}
          >
            <circle r={3.6} fill={FAIL} opacity={0.75} />
          </Traveller>
        </>
      )}

      {cut && (
        <>
          {/* posture decays mid-session, so the session is ended */}
          <Meter
            x={44}
            y={y + 12}
            w={26}
            h={2.6}
            at={0.62}
            span={0.08}
            phase={phase}
            color={FAIL}
          />
          <Withdraw at={0.74} ox={backX + 20} oy={y} dx={-40} phase={phase}>
            <circle cx={backX + 20} cy={y} r={4.4} fill={color} />
          </Withdraw>
          <Verdict
            x={backX + 20}
            y={y}
            at={0.8}
            phase={phase}
            ok={false}
            size={5}
          />
        </>
      )}

      {!denied && !cut && (
        <Verdict
          x={backX + 38}
          y={y}
          at={start + 0.22}
          phase={phase}
          ok
          size={5}
        />
      )}
    </>
  );
}

/* 04 Agenti5 — a signed, attributable record of all five, chained to the one before */

const PROOF = ["identity", "authority", "policy", "action", "decision"];

function Agenti5({ color, phase, dark, live }: FigureProps) {
  const id = "agenti5";
  const bx = 74;
  const bw = 96;
  const top = 58;
  const rowH = 17;
  const gap = 3;

  const sealed = useTransform(phase, (p) => clamp01((p - 0.76) / 0.07));
  const chained = useTransform(phase, (p) => clamp01((p - 0.9) / 0.07));

  return (
    <>
      <Panel id={id} color={color} dark={dark} />

      {/* the agent, acting */}
      <Arrive at={0.04} ox={120} oy={32} dy={-10} phase={phase}>
        <rect
          x={104}
          y={22}
          width={32}
          height={20}
          rx={7}
          fill="var(--canvas-2)"
          stroke={`url(#${id}-ramp)`}
          strokeWidth={S.light}
        />
        <circle cx={114} cy={32} r={2.6} fill={color} />
        <circle cx={126} cy={32} r={2.6} fill={color} />
      </Arrive>

      {/* the five parts, each locking into the record */}
      {PROOF.map((_, i) => (
        <ProofRow
          key={i}
          x={bx}
          y={top + i * (rowH + gap)}
          w={bw}
          h={rowH}
          at={0.16 + i * 0.1}
          phase={phase}
          color={color}
          dark={dark}
          decision={i === 4}
        />
      ))}

      {/* the record, sealed */}
      <motion.rect
        x={bx - 6}
        y={top - 6}
        width={bw + 12}
        height={5 * (rowH + gap) + 6}
        rx={10}
        fill="none"
        stroke={`url(#${id}-ramp)`}
        strokeWidth={S.heavy}
        style={{ opacity: sealed }}
      />

      {/* the digest of all five */}
      {Array.from({ length: 14 }, (_, i) => (
        <Meter
          key={i}
          x={bx - 4 + i * 7.5}
          y={top + 5 * (rowH + gap) + 12}
          w={5.5}
          h={5.5}
          at={0.8 + i * 0.008}
          span={0.03}
          phase={phase}
          color={color}
          track={false}
        />
      ))}

      {/* chained to the record before it */}
      <motion.g style={{ opacity: chained }}>
        <rect
          x={22}
          y={top + 22}
          width={30}
          height={46}
          rx={7}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
          opacity={0.5}
          strokeDasharray="3 4"
        />
        <path
          d={`M52,${top + 45} H${bx - 6}`}
          stroke={color}
          strokeWidth={S.light}
          strokeLinecap="round"
        />
        <circle cx={bx - 6} cy={top + 45} r={3} fill={color} />
      </motion.g>

      <Verdict
        x={196}
        y={top + 5 * (rowH + gap) - 4}
        at={0.86}
        phase={phase}
        ok
        size={6}
      />

      {live && (
        <motion.rect
          x={bx - 6}
          y={top - 6}
          width={bw + 12}
          height={5 * (rowH + gap) + 6}
          rx={10}
          fill="none"
          stroke={color}
          strokeWidth={S.hair}
          style={{ transformOrigin: "120px 120px" }}
          animate={{ scale: [1, 1.12], opacity: [0.4, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </>
  );
}

function ProofRow({
  x,
  y,
  w,
  h,
  at,
  phase,
  color,
  dark,
  decision,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  phase: MotionValue<number>;
  color: string;
  dark: boolean;
  decision: boolean;
}) {
  return (
    <>
      <Arrive
        at={at}
        span={0.07}
        ox={x}
        oy={y + h / 2}
        dx={-26}
        dy={0}
        phase={phase}
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={4}
          fill={color}
          fillOpacity={dark ? 0.2 : 0.12}
          stroke={color}
          strokeWidth={S.hair}
        />
        <rect
          x={x + 6}
          y={y + h / 2 - 1.5}
          width={26}
          height={3}
          rx={1.5}
          fill={color}
          opacity={0.75}
        />
      </Arrive>

      {decision ? (
        <>
          {[0, 1, 2].map((k) => (
            <Arrive
              key={k}
              at={at + 0.06 + k * 0.02}
              ox={x + w - 30 + k * 10}
              oy={y + h / 2}
              dy={0}
              phase={phase}
            >
              <circle
                cx={x + w - 30 + k * 10}
                cy={y + h / 2}
                r={3.2}
                fill={k === 0 ? PASS : color}
                opacity={k === 0 ? 1 : 0.3}
              />
            </Arrive>
          ))}
        </>
      ) : (
        <Meter
          x={x + 40}
          y={y + h / 2 - 2}
          w={w - 50}
          h={4}
          at={at + 0.05}
          span={0.07}
          phase={phase}
          color={color}
        />
      )}
    </>
  );
}

/* ================= the set ================= */

const FIGURES: Record<string, (p: FigureProps) => React.JSX.Element> = {
  veri5: Veri5,
  identi5: Identi5,
  gatei5: Gatei5,
  agenti5: Agenti5,
};

/** draw, hold, unwind — the cycle a figure runs on where nothing scrubs it */
const CYCLE = {
  duration: 5.4,
  times: [0, 0.52, 0.88, 1],
  ease: [EASE, "linear", [0.55, 0, 1, 0.45]] as Easing[],
};

export default function PlaneFigure({
  id,
  color,
  live,
  phase,
  loop = false,
  className = "",
}: {
  id: string;
  color: string;
  live: boolean;
  phase?: MotionValue<number>;
  /** replay for as long as it is live, rather than settling on the last frame */
  loop?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const dark = useTheme() === "dark";
  const internal = useMotionValue(0);

  useEffect(() => {
    if (reduced) {
      internal.set(1);
      return;
    }
    if (phase) return;
    const controls =
      loop && live
        ? animate(internal, [0, 1, 1, 0], { ...CYCLE, repeat: Infinity })
        : animate(internal, live ? 1 : 0, {
            duration: live ? 1.5 : 0.45,
            ease: EASE,
          });
    return () => controls.stop();
  }, [live, loop, phase, reduced, internal]);

  const Figure = FIGURES[id] ?? Veri5;
  const value = phase && !reduced ? phase : internal;

  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} className={className} aria-hidden>
      <Figure color={color} phase={value} dark={dark} live={live && !reduced} />
    </svg>
  );
}
