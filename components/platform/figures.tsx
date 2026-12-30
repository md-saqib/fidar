"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

export const BOX = 400;

/** shared paint: the ramp, the glow, and the soft shadow under a lit node */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-ramp`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="var(--brand-1)" />
        <stop offset="45%" stopColor="var(--brand-3)" />
        <stop offset="100%" stopColor="var(--brand-5)" />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.42" />
        <stop offset="60%" stopColor="var(--brand-2)" stopOpacity="0.10" />
        <stop offset="100%" stopColor="var(--brand-1)" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-soft`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  );
}

function Wire({
  d,
  on,
  id,
  delay = 0,
  dashed = false,
  reduced,
}: {
  d: string;
  on: boolean;
  id: string;
  delay?: number;
  dashed?: boolean;
  reduced?: boolean | null;
}) {
  return (
    <>
      <path d={d} stroke="var(--line-2)" strokeWidth="1" fill="none" opacity="0.5" />
      <motion.path
        d={d}
        stroke={`url(#${id}-ramp)`}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={dashed ? "4 6" : undefined}
        initial={false}
        animate={
          reduced
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }
        }
        transition={{ duration: 0.75, delay: on ? delay : 0, ease: EASE }}
      />
    </>
  );
}

/** a labelled terminal — the thing at the end of a wire */
function Chip({
  x,
  y,
  label,
  sub,
  on,
  reduced,
  w = 118,
}: {
  x: number;
  y: number;
  label: string;
  sub?: string;
  on: boolean;
  reduced?: boolean | null;
  w?: number;
}) {
  const h = sub ? 42 : 30;
  return (
    <motion.g
      initial={false}
      animate={reduced ? { opacity: 1 } : { opacity: on ? 1 : 0.42 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={9}
        fill="var(--canvas-2)"
        stroke={on ? "var(--brand)" : "var(--line-2)"}
        strokeWidth="1"
      />
      <text
        x={x}
        y={sub ? y - 3 : y + 3.5}
        textAnchor="middle"
        className="font-mono"
        fontSize="9"
        letterSpacing="1"
        fill="var(--ink)"
      >
        {label}
      </text>
      {sub && (
        <text
          x={x}
          y={y + 11}
          textAnchor="middle"
          className="font-mono"
          fontSize="7.5"
          letterSpacing="0.8"
          fill="var(--faint)"
        >
          {sub}
        </text>
      )}
    </motion.g>
  );
}

/** the halo that marks whatever the figure's centre of gravity currently is */
function Halo({ cx, cy, r, id }: { cx: number; cy: number; r: number; id: string }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill={`url(#${id}-glow)`}
      className="mark-layer mark-pulse"
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    />
  );
}

/** every figure sits in the same square, so the pinned stage never resizes */
function Frame({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${BOX} ${BOX}`}
      fill="none"
      aria-hidden
      className="h-full w-full"
    >
      <Defs id={id} />
      {children}
    </svg>
  );
}

const V_VERTS = [
  { x: 200, y: 66, label: "USER", sub: "BIOMETRIC" },
  { x: 66, y: 292, label: "DEVICE", sub: "ATTESTED" },
  { x: 334, y: 292, label: "APP", sub: "VERIFIED" },
];

function Veri5Figure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-veri5";
  const bound = active >= 2;
  return (
    <Frame id={id}>
      <Halo cx={200} cy={200} r={150} id={id} />

      {/* continuous risk, arriving last and then never stopping */}
      <motion.g
        initial={false}
        animate={reduced ? { opacity: 1 } : { opacity: active >= 3 ? 1 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <g className="mark-layer mark-spin-rev" style={{ transformOrigin: "200px 200px" }}>
          <circle
            cx="200"
            cy="200"
            r="150"
            stroke="var(--brand)"
            strokeOpacity="0.3"
            strokeWidth="1"
            strokeDasharray="2 10"
            strokeLinecap="round"
          />
          <circle cx="200" cy="50" r="3" fill="var(--brand)" />
        </g>
        <text
          x="200"
          y="378"
          textAnchor="middle"
          className="font-mono"
          fontSize="8"
          letterSpacing="2"
          fill="var(--faint)"
        >
          RISK · CONTEXT · CONTINUOUS
        </text>
      </motion.g>

      {/* each vertex wired to the core, in turn */}
      {V_VERTS.map((v, i) => (
        <Wire
          key={v.label}
          id={id}
          reduced={reduced}
          on={active >= i}
          delay={0.05}
          d={`M${v.x} ${v.y + (i === 0 ? 22 : -22)} L200 200`}
        />
      ))}

      {/* the triangle only closes once all three are in — that *is* the bind */}
      <motion.path
        d="M200 90 L88 280 L312 280 Z"
        stroke={`url(#${id}-ramp)`}
        strokeWidth="1.2"
        strokeDasharray="3 5"
        fill="none"
        initial={false}
        animate={
          reduced ? { pathLength: 1, opacity: 0.65 } : { pathLength: bound ? 1 : 0, opacity: bound ? 0.65 : 0 }
        }
        transition={{ duration: 1, ease: EASE }}
      />

      {/* the core */}
      <motion.g
        initial={false}
        animate={reduced ? { scale: 1 } : { scale: bound ? 1 : 0.9 }}
        transition={{ duration: 0.6, ease: EASE }}
        style={{ transformOrigin: "200px 200px" }}
      >
        <circle
          cx="200"
          cy="200"
          r="46"
          fill="var(--canvas-2)"
          stroke={bound ? "var(--brand)" : "var(--line-2)"}
          strokeWidth="1.4"
        />
        <text
          x="200"
          y="196"
          textAnchor="middle"
          className="font-mono"
          fontSize="10"
          letterSpacing="1.4"
          fill="var(--ink)"
        >
          TRUST
        </text>
        <text
          x="200"
          y="210"
          textAnchor="middle"
          className="font-mono"
          fontSize="10"
          letterSpacing="1.4"
          fill={bound ? "var(--brand)" : "var(--faint)"}
        >
          {bound ? "BOUND" : "OPEN"}
        </text>
      </motion.g>

      {V_VERTS.map((v, i) => (
        <Chip
          key={v.label}
          x={v.x}
          y={v.y}
          label={v.label}
          sub={v.sub}
          on={active >= i}
          reduced={reduced}
        />
      ))}
    </Frame>
  );
}

const I_ROWS = [
  { label: "PAYMENTS · APPROVER", state: "GRANTED" },
  { label: "CORE BANKING · READ", state: "GRANTED" },
  { label: "VENDOR PORTAL · ADMIN", state: "REVOKED" },
  { label: "TREASURY · SIGNER", state: "GRANTED" },
];

function Identi5Figure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-identi5";
  const reviewing = active >= 3;
  return (
    <Frame id={id}>
      <Halo cx={200} cy={96} r={120} id={id} />

      {/* the identity this record belongs to */}
      <motion.g
        initial={false}
        animate={reduced ? { opacity: 1, y: 0 } : { opacity: active >= 0 ? 1 : 0, y: active >= 0 ? 0 : -10 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <rect
          x="112"
          y="42"
          width="176"
          height="58"
          rx="14"
          fill="var(--canvas-2)"
          stroke="var(--brand)"
          strokeWidth="1.2"
        />
        <circle cx="142" cy="71" r="13" fill={`url(#${id}-ramp)`} opacity="0.9" />
        <text x="166" y="66" className="font-mono" fontSize="9.5" letterSpacing="1" fill="var(--ink)">
          EMP-20417
        </text>
        <text x="166" y="80" className="font-mono" fontSize="7.5" letterSpacing="0.8" fill="var(--faint)">
          FINANCE · JOINER
        </text>
      </motion.g>

      {/* the spine the entitlements hang off */}
      <Wire id={id} reduced={reduced} on={active >= 1} d="M200 100 L200 322" />

      {I_ROWS.map((row, i) => {
        const y = 136 + i * 52;
        const shown = active >= 1 + Math.floor(i / 2);
        const revoked = reviewing && row.state === "REVOKED";
        return (
          <motion.g
            key={row.label}
            initial={false}
            animate={
              reduced
                ? { opacity: 1, x: 0 }
                : { opacity: shown ? 1 : 0, x: shown ? 0 : -14 }
            }
            transition={{ duration: 0.55, delay: shown ? (i % 2) * 0.09 : 0, ease: EASE }}
          >
            <path d={`M200 ${y} L238 ${y}`} stroke="var(--line-2)" strokeWidth="1" />
            <rect
              x="238"
              y={y - 17}
              width="140"
              height="34"
              rx="9"
              fill="var(--canvas-2)"
              stroke={revoked ? "var(--danger)" : "var(--line-2)"}
              strokeWidth="1"
            />
            <text x="250" y={y - 3} className="font-mono" fontSize="7.5" letterSpacing="0.6" fill="var(--ink)">
              {row.label}
            </text>
            <text
              x="250"
              y={y + 9}
              className="font-mono"
              fontSize="7"
              letterSpacing="1"
              fill={revoked ? "var(--danger)" : "var(--verify)"}
            >
              {revoked ? "REVOKED · SOD CONFLICT" : "GRANTED · POLICY"}
            </text>
            <circle
              cx="200"
              cy={y}
              r="4"
              fill={revoked ? "var(--danger)" : "var(--brand)"}
            />
          </motion.g>
        );
      })}

      {/* the certification pass, sweeping the ledger */}
      <motion.rect
        x="188"
        y="112"
        width="200"
        height="2"
        fill={`url(#${id}-ramp)`}
        initial={false}
        animate={
          reduced || !reviewing
            ? { opacity: 0 }
            : { opacity: [0, 1, 1, 0], y: [112, 112, 322, 322] }
        }
        transition={{ duration: 1.8, ease: "easeInOut" }}
      />

      <text
        x="200"
        y="360"
        textAnchor="middle"
        className="font-mono"
        fontSize="8"
        letterSpacing="2"
        fill={reviewing ? "var(--brand)" : "var(--faint)"}
      >
        {reviewing ? "ACCESS REVIEW · CERTIFIED" : "LIFECYCLE · CONTINUOUS"}
      </text>
    </Frame>
  );
}

const G_LEFT = [
  { y: 92, label: "USER + DEVICE" },
  { y: 200, label: "VENDOR" },
  { y: 308, label: "CONTRACTOR" },
];
const G_RIGHT = [
  { y: 92, label: "SAAS" },
  { y: 200, label: "LEGACY" },
  { y: 308, label: "OT · RDP · SSH" },
];

function GatewayFigure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-gateway";
  const denied = active >= 3;
  return (
    <Frame id={id}>
      <Halo cx={200} cy={200} r={130} id={id} />

      {G_LEFT.map((l, i) => (
        <Wire
          key={l.label}
          id={id}
          reduced={reduced}
          on={active >= i}
          d={`M120 ${l.y} C160 ${l.y}, 160 200, 172 200`}
        />
      ))}

      {G_RIGHT.map((r, i) => (
        <Wire
          key={r.label}
          id={id}
          reduced={reduced}
          // the third path is the one the gate refuses, so its wire never draws
          on={active >= i && !(denied && i === 2)}
          delay={0.25}
          dashed={i === 2}
          d={`M228 200 C240 200, 240 ${r.y}, 280 ${r.y}`}
        />
      ))}

      {G_LEFT.map((l, i) => (
        <Chip key={l.label} x={62} y={l.y} label={l.label} on={active >= i} reduced={reduced} w={112} />
      ))}
      {G_RIGHT.map((r, i) => (
        <Chip
          key={r.label}
          x={338}
          y={r.y}
          label={r.label}
          on={active >= i && !(denied && i === 2)}
          reduced={reduced}
          w={112}
        />
      ))}

      {/* the gate */}
      <motion.g
        initial={false}
        animate={reduced ? { scale: 1 } : { scale: active >= 0 ? 1 : 0.92 }}
        transition={{ duration: 0.6, ease: EASE }}
        style={{ transformOrigin: "200px 200px" }}
      >
        <rect
          x="172"
          y="120"
          width="56"
          height="160"
          rx="18"
          fill={`url(#${id}-ramp)`}
          opacity="0.92"
        />
        <text
          x="200"
          y="190"
          textAnchor="middle"
          className="font-mono"
          fontSize="9"
          letterSpacing="1.4"
          fill="#fff"
        >
          IDENT
        </text>
        <text
          x="200"
          y="204"
          textAnchor="middle"
          className="font-mono"
          fontSize="9"
          letterSpacing="1.4"
          fill="#fff"
        >
          i5
        </text>

        {/* the posture readout — the gate is visibly still checking */}
        <motion.rect
          x="182"
          y="238"
          width="36"
          height="3"
          rx="1.5"
          fill="#fff"
          opacity="0.5"
          animate={reduced ? undefined : { scaleX: [0.3, 1, 0.3] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "182px 240px" }}
        />
      </motion.g>

      {/* the verdict */}
      <motion.text
        x="200"
        y="356"
        textAnchor="middle"
        className="font-mono"
        fontSize="8.5"
        letterSpacing="2"
        initial={false}
        animate={{ opacity: 1 }}
        fill={denied ? "var(--danger)" : "var(--verify)"}
      >
        {denied ? "POSTURE FAILED · SESSION DENIED" : "IDENTITY · DEVICE · POLICY · OK"}
      </motion.text>
    </Frame>
  );
}

const Q_TOP = [
  { x: 76, label: "USER + DEVICE" },
  { x: 200, label: "VENDOR" },
  { x: 324, label: "CONTRACTOR" },
];
const Q_BOTTOM = [
  { x: 76, label: "SAAS" },
  { x: 200, label: "LEGACY" },
  { x: 324, label: "OT · RDP · SSH" },
];
const Q_HEX = Array.from({ length: 6 }, (_, k) => {
  const a = Math.PI / 6 + (k * Math.PI) / 3;
  return `${200 + Math.cos(a) * 40},${200 + Math.sin(a) * 40}`;
}).join(" ");
const Q_VERDICT = ["ONE DOOR · EVERY BACKEND HIDDEN", "VENDOR · TIME-BOUND · NO VPN", "HYBRID ML-KEM · APP UNCHANGED"];

// lattice beads ride a leg once its connection is quantum-safe
function Beads({ d, on, reduced }: { d: string; on: boolean; reduced?: boolean | null }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="var(--brand)"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeDasharray="0.1 8"
      initial={false}
      animate={{ opacity: on ? 1 : 0, strokeDashoffset: reduced ? 0 : [0, -8.1] }}
      transition={{
        opacity: { duration: 0.5, delay: on ? 0.55 : 0 },
        strokeDashoffset: { duration: 0.85, repeat: Infinity, ease: "linear" },
      }}
    />
  );
}

// stages follow the legacy cards: gateway, vendors, crypto
function Quanti5Figure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-quanti5";
  const stage = Math.max(0, Math.min(2, active));
  const vendor = active >= 1;
  const safe = active >= 2;
  return (
    <Frame id={id}>
      <defs>
        <pattern id={`${id}-lattice`} width="12" height="20.785" patternUnits="userSpaceOnUse">
          {[
            [0, 0],
            [12, 0],
            [6, 10.392],
            [0, 20.785],
            [12, 20.785],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.15" fill="var(--brand)" />
          ))}
        </pattern>
      </defs>

      <Halo cx={200} cy={200} r={118} id={id} />

      {/* the network boundary: one lattice wall, one door through it */}
      <rect x="24" y="178" width="134" height="44" rx="10" fill={`url(#${id}-lattice)`} opacity="0.45" />
      <rect x="242" y="178" width="134" height="44" rx="10" fill={`url(#${id}-lattice)`} opacity="0.45" />
      <text x="28" y="170" className="font-mono" fontSize="7" letterSpacing="1.2" fill="var(--faint)">
        LATTICE · ML-KEM-768
      </text>

      {Q_TOP.map((t, i) => (
        <Wire
          key={t.label}
          id={id}
          reduced={reduced}
          on={i === 0 ? active >= 0 : i === 1 ? vendor : false}
          d={`M${t.x} 78 C${t.x} 128, 200 120, 200 158`}
        />
      ))}

      {/* an unverified contractor reaches the door and finds nothing behind it */}
      <motion.path
        d="M324 78 C324 128, 200 120, 200 158"
        fill="none"
        stroke="var(--danger)"
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinecap="round"
        initial={false}
        animate={reduced ? { pathLength: 0.68, opacity: 1 } : { pathLength: active >= 0 ? 0.68 : 0, opacity: active >= 0 ? 1 : 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
      />
      <motion.g initial={false} animate={{ opacity: active >= 0 ? 1 : 0, scale: active >= 0 ? 1 : 0.6 }} transition={{ duration: 0.4, delay: 1.1, ease: EASE }} style={{ transformOrigin: "233px 131px" }}>
        <circle cx="233" cy="131" r="9" fill="var(--danger)" opacity="0.14" />
        <path d="M229 127 L237 135 M237 127 L229 135" stroke="var(--danger)" strokeWidth="1.6" strokeLinecap="round" />
      </motion.g>

      {Q_BOTTOM.map((b, i) => {
        const d = `M200 242 C200 282, ${b.x} 276, ${b.x} 322`;
        return (
          <g key={b.label}>
            <Wire id={id} reduced={reduced} on={active >= i} delay={0.25} d={d} />
            <Beads d={d} on={safe} reduced={reduced} />
          </g>
        );
      })}

      {Q_TOP.map((t, i) => (
        <Chip key={t.label} x={t.x} y={62} label={t.label} on={i === 0 ? active >= 0 : i === 1 ? vendor : false} reduced={reduced} w={104} />
      ))}
      {Q_BOTTOM.map((b, i) => (
        <Chip
          key={b.label}
          x={b.x}
          y={338}
          label={b.label}
          sub={active < i ? "HIDDEN" : safe ? "HYBRID ML-KEM" : i === 0 ? "BROKERED" : "RSA BEHIND"}
          on={active >= i}
          reduced={reduced}
          w={104}
        />
      ))}

      {/* the vendor's grant runs down while it is open */}
      <motion.g initial={false} animate={{ opacity: vendor ? 1 : 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <circle cx="200" cy="28" r="8" fill="none" stroke="var(--line-2)" strokeWidth="1.4" />
        <motion.circle
          cx="200"
          cy="28"
          r="8"
          fill="none"
          stroke="var(--brand)"
          strokeWidth="1.6"
          strokeLinecap="round"
          transform="rotate(-90 200 28)"
          initial={false}
          animate={reduced ? { pathLength: 0.6 } : { pathLength: vendor ? [1, 0.05] : 1 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <text x="214" y="31" className="font-mono" fontSize="7" letterSpacing="1" fill="var(--faint)">
          4H GRANT
        </text>
      </motion.g>

      {/* identity, posture and context, weighed around the door */}
      {Array.from({ length: 7 }, (_, k) => {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / 7;
        return (
          <motion.circle
            key={k}
            cx={200 + Math.cos(a) * 62}
            cy={200 + Math.sin(a) * 62}
            r="3"
            fill="var(--brand)"
            initial={false}
            animate={{ opacity: active >= 0 ? 1 : 0.15, scale: active >= 0 ? 1 : 0.6 }}
            transition={{ duration: 0.45, delay: active >= 0 ? k * 0.06 : 0, ease: EASE }}
            style={{ transformOrigin: `${200 + Math.cos(a) * 62}px ${200 + Math.sin(a) * 62}px` }}
          />
        );
      })}

      {/* the door: a lattice hexagon with its key ring turning */}
      <motion.g
        initial={false}
        animate={reduced ? { scale: 1 } : { scale: active >= 0 ? 1 : 0.92 }}
        transition={{ duration: 0.6, ease: EASE }}
        style={{ transformOrigin: "200px 200px" }}
      >
        <polygon points={Q_HEX} fill={`url(#${id}-ramp)`} opacity="0.92" />
        <polygon points={Q_HEX} fill={`url(#${id}-lattice)`} opacity="0.5" />
        <text x="200" y="203" textAnchor="middle" className="font-mono" fontSize="8.5" letterSpacing="1.2" fill="#fff">
          QUANTI5
        </text>
        <motion.g
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "200px 200px" }}
        >
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k * Math.PI) / 6;
            return <circle key={k} cx={200 + Math.cos(a) * 49} cy={200 + Math.sin(a) * 49} r="1.6" fill="var(--brand)" opacity="0.7" />;
          })}
        </motion.g>
      </motion.g>

      <motion.text
        key={stage}
        x="200"
        y="386"
        textAnchor="middle"
        className="font-mono"
        fontSize="8.5"
        letterSpacing="2"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        fill="var(--verify)"
      >
        {Q_VERDICT[stage]}
      </motion.text>
    </Frame>
  );
}

const A_CALLS = [
  { x: 78, label: "CRM · READ", verdict: "ALLOW" },
  { x: 200, label: "PII · EXPORT", verdict: "BLOCK" },
  { x: 322, label: "PAYMENT API", verdict: "APPROVE" },
];

function Agenti5Figure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-agenti5";
  const proved = active >= 3;
  return (
    <Frame id={id}>
      <Halo cx={200} cy={70} r={110} id={id} />

      {/* the agent's own identity — the thing that did not exist before */}
      <motion.g
        initial={false}
        animate={reduced ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <rect
          x="120"
          y="34"
          width="160"
          height="48"
          rx="13"
          fill="var(--canvas-2)"
          stroke="var(--brand)"
          strokeWidth="1.2"
        />
        <text x="200" y="54" textAnchor="middle" className="font-mono" fontSize="9" letterSpacing="1" fill="var(--ink)">
          AP-RECON-07
        </text>
        <text x="200" y="68" textAnchor="middle" className="font-mono" fontSize="7.5" letterSpacing="0.9" fill="var(--faint)">
          AGENT · IDENTIFIED
        </text>
      </motion.g>

      {/* authority, between identity and action — the step everyone skips */}
      <Wire id={id} reduced={reduced} on={active >= 1} d="M200 82 L200 122" />
      <motion.g
        initial={false}
        animate={reduced ? { opacity: 1 } : { opacity: active >= 1 ? 1 : 0.35 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <rect
          x="128"
          y="122"
          width="144"
          height="34"
          rx="10"
          fill="var(--canvas-2)"
          stroke={active >= 1 ? "var(--brand)" : "var(--line-2)"}
          strokeWidth="1"
        />
        <text x="200" y="143" textAnchor="middle" className="font-mono" fontSize="8" letterSpacing="1.1" fill="var(--ink)">
          AUTHORITY · POLICY
        </text>
      </motion.g>

      {/* the fan-out */}
      {A_CALLS.map((c, i) => {
        const blocked = c.verdict === "BLOCK";
        const on = active >= 2;
        return (
          <g key={c.label}>
            <Wire
              id={id}
              reduced={reduced}
              on={on && !blocked}
              delay={i * 0.1}
              d={`M200 156 C200 190, ${c.x} 190, ${c.x} 224`}
            />
            {blocked && (
              <motion.path
                d={`M200 156 C200 180, ${c.x} 180, ${c.x} 200`}
                stroke="var(--danger)"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                initial={false}
                animate={reduced ? { pathLength: 1 } : { pathLength: on ? 1 : 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              />
            )}
            <motion.g
              initial={false}
              animate={reduced ? { opacity: 1 } : { opacity: on ? 1 : 0.35 }}
              transition={{ duration: 0.5, delay: on ? i * 0.1 : 0, ease: EASE }}
            >
              <rect
                x={c.x - 56}
                y="224"
                width="112"
                height="40"
                rx="10"
                fill="var(--canvas-2)"
                stroke={blocked ? "var(--danger)" : "var(--line-2)"}
                strokeWidth="1"
              />
              <text x={c.x} y="242" textAnchor="middle" className="font-mono" fontSize="7.5" letterSpacing="0.7" fill="var(--ink)">
                {c.label}
              </text>
              <text
                x={c.x}
                y="254"
                textAnchor="middle"
                className="font-mono"
                fontSize="7"
                letterSpacing="1.2"
                fill={blocked ? "var(--danger)" : "var(--verify)"}
              >
                {c.verdict}
              </text>
            </motion.g>
          </g>
        );
      })}

      {/* everything above, collapsed into one signed record */}
      <motion.g
        initial={false}
        animate={reduced ? { opacity: 1, y: 0 } : { opacity: proved ? 1 : 0, y: proved ? 0 : 14 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {A_CALLS.map((c) => (
          <path
            key={c.label}
            d={`M${c.x} 264 C${c.x} 292, 200 292, 200 306`}
            stroke="var(--line-2)"
            strokeWidth="1"
            fill="none"
          />
        ))}
        <rect
          x="76"
          y="306"
          width="248"
          height="52"
          rx="13"
          fill="var(--canvas-2)"
          stroke="var(--brand)"
          strokeWidth="1.2"
        />
        <text x="200" y="326" textAnchor="middle" className="font-mono" fontSize="8" letterSpacing="1.6" fill="var(--brand)">
          ACTION PROOF · SIGNED
        </text>
        <text x="200" y="342" textAnchor="middle" className="font-mono" fontSize="7" letterSpacing="0.4" fill="var(--faint)">
          7ad3f5bc1e94f288c914…8b03b4611c2ca590d4c1
        </text>
      </motion.g>
    </Frame>
  );
}

const VA_STORED = [
  { x: 84, label: "CIPHERTEXT", from: 0 },
  { x: 200, label: "BACKUPS", from: 2 },
  { x: 316, label: "AUDIT LOG", from: 2 },
];
const VA_GOVERNED = [
  { x: 84, label: "ACCESS REVIEWS" },
  { x: 200, label: "EVIDENCE PACKS" },
  { x: 316, label: "AD RESET" },
];
const VA_VERDICT = ["DECRYPTED ON THE DEVICE ONLY", "HYBRID FROM THE FIRST KEY", "NEVER LEAVES ITS REGION", "REVIEWED · REVOKED · EVIDENCED"];

// stages follow the difference cards: custody, crypto, region, governance
function Vaulti5Figure({ active, reduced }: { active: number; reduced?: boolean | null }) {
  const id = "fig-vaulti5";
  const stage = Math.max(0, Math.min(3, active));
  const hybrid = stage >= 1;
  const regional = stage >= 2;
  const governed = stage >= 3;
  return (
    <Frame id={id}>
      <Halo cx={200} cy={180} r={120} id={id} />

      <motion.g initial={false} animate={{ opacity: regional ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <rect x="28" y="92" width="344" height="212" rx="20" stroke="var(--brand)" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="4 6" />
        <text x="44" y="112" className="font-mono" fontSize="7" letterSpacing="1.2" fill="var(--faint)">
          ONE REGION
        </text>
      </motion.g>

      <Wire id={id} reduced={reduced} on d="M200 61 L200 122" />
      <Chip x={200} y={40} label="USER DEVICE" sub="KEYS · PLAINTEXT" on reduced={reduced} w={136} />

      {VA_STORED.map((s, i) => (
        <Wire key={s.label} id={id} reduced={reduced} on={stage >= s.from} delay={i * 0.08} d={`M200 236 C200 250, ${s.x} 240, ${s.x} 257`} />
      ))}
      {VA_GOVERNED.map((g, i) => (
        <Wire key={g.label} id={id} reduced={reduced} on={governed} delay={i * 0.08} d={`M${g.x} 287 L${g.x} 323`} />
      ))}
      {VA_STORED.map((s) => (
        <Chip key={s.label} x={s.x} y={272} label={s.label} on={stage >= s.from} reduced={reduced} w={100} />
      ))}
      {VA_GOVERNED.map((g) => (
        <Chip key={g.label} x={g.x} y={338} label={g.label} on={governed} reduced={reduced} w={108} />
      ))}

      {/* the two halves of the hybrid seal, one classical and one post-quantum */}
      {["M200 238 A58 58 0 0 1 200 122", "M200 122 A58 58 0 0 1 200 238"].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke={i === 0 ? "var(--brand-1)" : "var(--brand-5)"}
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={false}
          animate={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: hybrid ? 1 : 0, opacity: hybrid ? 1 : 0 }}
          transition={{ duration: 0.8, delay: hybrid ? i * 0.15 : 0, ease: EASE }}
        />
      ))}
      <motion.g initial={false} animate={{ opacity: hybrid ? 1 : 0 }} transition={{ duration: 0.5, ease: EASE }}>
        <text x="132" y="183" textAnchor="end" className="font-mono" fontSize="8" letterSpacing="1" fill="var(--ink)">
          P-256
        </text>
        <text x="268" y="183" className="font-mono" fontSize="8" letterSpacing="1" fill="var(--ink)">
          ML-KEM-768
        </text>
      </motion.g>

      <circle cx="200" cy="180" r="44" fill={`url(#${id}-ramp)`} opacity="0.92" />
      <motion.g
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "200px 180px" }}
      >
        <circle cx="200" cy="180" r="38" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeDasharray="1 8.95" />
      </motion.g>
      <text x="200" y="178" textAnchor="middle" className="font-mono" fontSize="8.5" letterSpacing="1.2" fill="#fff">
        VAULTI5
      </text>
      <text x="200" y="191" textAnchor="middle" className="font-mono" fontSize="7" letterSpacing="1.4" fill="#fff" opacity="0.8">
        SEALED
      </text>

      <motion.text
        key={stage}
        x="200"
        y="386"
        textAnchor="middle"
        className="font-mono"
        fontSize="8.5"
        letterSpacing="2"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        fill="var(--verify)"
      >
        {VA_VERDICT[stage]}
      </motion.text>
    </Frame>
  );
}

const FIGURES = {
  veri5: Veri5Figure,
  identi5: Identi5Figure,
  gateway: GatewayFigure,
  quanti5: Quanti5Figure,
  agenti5: Agenti5Figure,
  vaulti5: Vaulti5Figure,
} as const;

export type FigureId = keyof typeof FIGURES;

export default function PlatformFigure({
  id,
  active,
}: {
  id: FigureId;
  active: number;
}) {
  const reduced = useReducedMotion();
  const Figure = FIGURES[id];
  return <Figure active={reduced ? 3 : active} reduced={reduced} />;
}
