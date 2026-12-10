"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import useMediaQuery from "@/lib/useMediaQuery";
import SceneStages, { type SceneStagesProps } from "../platform/SceneStages";
import { STAR } from "./AccessStage";

const EASE = [0.16, 1, 0.3, 1] as const;
const BRAND = "var(--brand)";
const OK = "var(--verify)";
const BAD = "var(--danger)";
const WARN = "var(--warn)";
const LINE = "var(--line-2)";
const INK = "var(--ink)";
const FAINT = "var(--faint)";
const CARD = "var(--canvas-2)";

type Pt = readonly [number, number];
type SceneProps = { play: boolean; still: boolean };
type Kind = "ok" | "bad" | "warn" | "wait";

// one tick per beat while in view; reduced motion holds the scene on its most telling beat
function useBeat(count: number, ms: number, { play, still }: SceneProps, rest: number, restRound = 0) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!play || still) return;
    const id = window.setInterval(() => setT((n) => n + 1), ms);
    return () => window.clearInterval(id);
  }, [play, still, ms]);
  return still ? { beat: rest, round: restRound, t: 0 } : { beat: t % count, round: Math.floor(t / count), t };
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden fill="none" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="vs-ramp" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--brand-1)" />
          <stop offset="45%" stopColor="var(--brand-3)" />
          <stop offset="100%" stopColor="var(--brand-5)" />
        </linearGradient>
        <pattern id="vs-lattice" width="10" height="17.32" patternUnits="userSpaceOnUse">
          {[
            [0, 0],
            [10, 0],
            [5, 8.66],
            [0, 17.32],
            [10, 17.32],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="var(--brand)" />
          ))}
        </pattern>
      </defs>
      {children}
    </svg>
  );
}

type TxtProps = { x: number; y: number; size?: number; tone?: string; anchor?: "start" | "middle" | "end"; bold?: boolean };

function Txt({ x, y, size = 8, tone = FAINT, anchor = "start", bold, children }: TxtProps & { children: ReactNode }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      className="font-mono"
      fontSize={size}
      letterSpacing={(size * 0.1).toFixed(2)}
      fontWeight={bold ? 600 : 400}
      style={{ fill: tone, transition: "fill .4s" }}
    >
      {children}
    </text>
  );
}

function Swap({ text, ...p }: TxtProps & { text: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.g key={text} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.2 }}>
        <Txt {...p}>{text}</Txt>
      </motion.g>
    </AnimatePresence>
  );
}

function Box({ x, y, w, h, tone = LINE, dashed }: { x: number; y: number; w: number; h: number; tone?: string; dashed?: boolean }) {
  return (
    <rect
      x={x - w / 2}
      y={y - h / 2}
      width={w}
      height={h}
      rx={8}
      strokeWidth={1.2}
      strokeDasharray={dashed ? "3 3" : undefined}
      style={{ fill: CARD, stroke: tone, transition: "stroke .4s" }}
    />
  );
}

function Fade({ on, low = 0, children }: { on: boolean; low?: number; children: ReactNode }) {
  return <g style={{ opacity: on ? 1 : low, transition: "opacity .45s" }}>{children}</g>;
}

function Wire({ d, on, tone = BRAND, still }: { d: string; on: boolean; tone?: string; still?: boolean }) {
  return (
    <>
      <path d={d} strokeWidth={1} style={{ stroke: LINE }} />
      <motion.path
        d={d}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ stroke: tone, transition: "stroke .4s" }}
        initial={false}
        animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
        transition={{ duration: still ? 0 : 0.5, ease: EASE }}
      />
    </>
  );
}

// a live session: dashes that keep moving while it is open
function Flow({ d, on, tone = BRAND, still }: { d: string; on: boolean; tone?: string; still?: boolean }) {
  return (
    <motion.path
      d={d}
      strokeWidth={2}
      strokeLinecap="round"
      strokeDasharray="2 7"
      style={{ stroke: tone, transition: "stroke .4s" }}
      animate={on && !still ? { strokeDashoffset: [0, -18] } : { strokeDashoffset: 0 }}
      transition={on && !still ? { duration: 0.7, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
    />
  );
}

// a request in flight, at constant speed along a polyline
function Packet({ pts, dur = 0.5, tone = BRAND }: { pts: readonly Pt[]; dur?: number; tone?: string }) {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const times = [0, ...lens.map((l) => (acc += l) / total)];
  const move = { duration: dur, ease: "linear" as const, times };
  return (
    <motion.g
      initial={{ x: pts[0][0], y: pts[0][1], opacity: 0 }}
      animate={{ x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), opacity: [0, 1, 1, 0] }}
      transition={{ x: move, y: move, opacity: { duration: dur + 0.12, times: [0, 0.15, 0.85, 1] } }}
    >
      <circle r={7} style={{ fill: tone }} opacity={0.18} />
      <circle r={3.2} style={{ fill: tone }} />
    </motion.g>
  );
}

function Burst({ x, y, tone }: { x: number; y: number; tone: string }) {
  return (
    <motion.circle
      cx={x}
      cy={y}
      strokeWidth={1.5}
      style={{ stroke: tone }}
      initial={{ r: 3, opacity: 0.95 }}
      animate={{ r: 20, opacity: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    />
  );
}

function Badge({ x, y, kind, show = true }: { x: number; y: number; kind: Kind; show?: boolean }) {
  const tone = kind === "ok" ? OK : kind === "bad" ? BAD : kind === "warn" ? WARN : FAINT;
  const ink = { stroke: tone, transition: "stroke .3s" };
  return (
    <motion.g
      initial={false}
      animate={{ opacity: show ? 1 : 0, scale: show ? 1 : 0.4 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <circle
        cx={x}
        cy={y}
        r={7}
        strokeWidth={1.1}
        style={{ fill: `color-mix(in srgb, ${tone} 14%, ${CARD})`, stroke: tone, transition: "fill .3s, stroke .3s" }}
      />
      {kind === "ok" && <path d={`M${x - 3.2} ${y + 0.2} l2.2 2.3 l4.2 -4.8`} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={ink} />}
      {kind === "bad" && <path d={`M${x - 2.6} ${y - 2.6} l5.2 5.2 M${x + 2.6} ${y - 2.6} l-5.2 5.2`} strokeWidth={1.5} strokeLinecap="round" style={ink} />}
      {kind === "warn" && <path d={`M${x} ${y - 3.6} v3.8 M${x} ${y + 3} v0.1`} strokeWidth={1.6} strokeLinecap="round" style={ink} />}
      {kind === "wait" && [-2.8, 0, 2.8].map((d) => <circle key={d} cx={x + d} cy={y} r={0.9} style={{ fill: tone }} />)}
    </motion.g>
  );
}

// the Quanti5 door, with the Fidar mark at its heart
function Door({ x, y, w = 44, h = 88, pulse, tone = BRAND }: { x: number; y: number; w?: number; h?: number; pulse?: number; tone?: string }) {
  const s = 0.6;
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={12} fill="url(#vs-ramp)" opacity={0.16} />
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={12}
        strokeWidth={1.2}
        style={{ stroke: "color-mix(in srgb, var(--brand) 55%, transparent)" }}
      />
      {pulse !== undefined && (
        <motion.rect
          key={pulse}
          x={x - w / 2}
          y={y - h / 2}
          width={w}
          height={h}
          rx={12}
          strokeWidth={1.6}
          style={{ stroke: tone }}
          initial={{ opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: 1.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      )}
      <rect x={x - 14} y={y - 14} width={28} height={28} rx={7.5} style={{ fill: INK }} />
      <path d={STAR} transform={`translate(${x - 24 * s} ${y - 24 * s}) scale(${s})`} style={{ fill: CARD }} />
    </g>
  );
}

function Person({ x, y, tone = INK }: { x: number; y: number; tone?: string }) {
  return (
    <g strokeWidth={1.4} strokeLinecap="round" style={{ stroke: tone, transition: "stroke .4s" }}>
      <circle cx={x} cy={y - 5} r={4.6} />
      <path d={`M${x - 8.5} ${y + 10} c0 -5.5 3.8 -8.5 8.5 -8.5 s8.5 3 8.5 8.5`} />
    </g>
  );
}

const ID_APPS = [
  { y: 126, label: "MODERN APP", d: "M222 190 H252 V126 H284", pts: [[222, 190], [252, 190], [252, 126], [284, 126]] },
  { y: 206, label: "LEGACY APP", d: "M222 206 H284", pts: [[222, 206], [284, 206]] },
  { y: 286, label: "PAYROLL", d: "M222 222 H252 V286 H284", pts: [[222, 222], [252, 222], [252, 286], [284, 286]] },
] as const;

// sign in once at the IdP, then into a modern app, a legacy app given SSO, and a sensitive one behind step-up
function Identity(p: SceneProps) {
  const { beat, t } = useBeat(9, 700, p, 8);
  const at = (b: number) => beat >= b;
  const now = (b: number) => !p.still && beat === b;
  const stepping = at(6) && !at(7);
  const mfa = stepping ? WARN : at(2) ? OK : LINE;
  const lit = [at(4), at(5), at(6)];
  const subs = ["SAML · OIDC", at(5) ? "SSO ADDED" : "NO NATIVE SSO", at(7) ? "STEP-UP PASSED" : at(6) ? "STEP-UP · MFA" : "SENSITIVE"];
  const subTones = [FAINT, at(5) ? OK : FAINT, at(7) ? OK : at(6) ? WARN : FAINT];

  return (
    <Svg>
      <Wire d="M200 160 V104" on={at(1)} still={p.still} />
      <Box x={200} y={84} w={140} h={40} tone={at(1) ? BRAND : LINE} />
      <Txt x={200} y={82} anchor="middle" tone={INK}>
        IDENTITY PROVIDER
      </Txt>
      <Txt x={200} y={95} anchor="middle" size={7}>
        ENTRA · OKTA · PING
      </Txt>
      <Fade on={at(3)}>
        <Txt x={190} y={136} anchor="end" size={7} tone={BRAND}>
          SIGNED ASSERTION
        </Txt>
      </Fade>

      <Wire d="M84 206 H178" on={at(0)} still={p.still} />
      <Wire d="M62 228 V286" on={at(2)} tone={mfa} still={p.still} />
      <circle cx={62} cy={206} r={22} strokeWidth={1.2} style={{ fill: CARD, stroke: BRAND }} />
      <Person x={62} y={207} />
      <Txt x={62} y={174} anchor="middle" tone={INK}>
        USER
      </Txt>
      <Fade on={at(2)} low={0.4}>
        <Box x={62} y={300} w={88} h={28} tone={mfa} />
        <Txt x={30} y={303} size={7.5} tone={INK}>
          PASSKEY
        </Txt>
        <Badge x={92} y={300} kind={stepping ? "warn" : "ok"} show={at(2)} />
      </Fade>
      <Txt x={62} y={330} anchor="middle" size={7}>
        MFA
      </Txt>

      {ID_APPS.map((a, i) => {
        const tone = i === 2 && stepping ? WARN : BRAND;
        return (
          <g key={a.label}>
            <Wire d={a.d} on={lit[i]} tone={tone} still={p.still} />
            <Box x={332} y={a.y} w={96} h={40} tone={lit[i] ? tone : LINE} />
            <Txt x={332} y={a.y - 2} anchor="middle" tone={INK}>
              {a.label}
            </Txt>
            <Swap text={subs[i]} x={332} y={a.y + 11} anchor="middle" size={7} tone={subTones[i]} />
            <Badge x={378} y={a.y - 18} kind={i === 2 && stepping ? "warn" : "ok"} show={lit[i]} />
          </g>
        );
      })}

      <Door x={200} y={206} h={92} pulse={p.still ? undefined : at(3) ? t - (beat - 3) : t - beat} />
      <Txt x={200} y={268} anchor="middle" tone={INK}>
        QUANTI5
      </Txt>

      {now(0) && <Packet key={t} pts={[[84, 206], [178, 206]]} />}
      {now(1) && <Packet key={t} pts={[[200, 160], [200, 104]]} />}
      {now(2) && <Packet key={t} pts={[[62, 228], [62, 286]]} tone={OK} />}
      {now(3) && <Packet key={t} pts={[[200, 104], [200, 160]]} />}
      {[4, 5, 6].map((b, i) => now(b) && <Packet key={`${t}-${i}`} pts={ID_APPS[i].pts} />)}
      {now(6) && <Packet key={`s${t}`} pts={[[62, 228], [62, 286]]} tone={WARN} />}
    </Svg>
  );
}

const CHECKS = ["OS VERSION", "PATCH LEVEL", "FIREWALL", "DISK ENCRYPTION", "ANTIVIRUS", "DEVICE INTEGRITY"];
const rowY = (i: number) => 100 + i * 36;

// the laptop is checked row by row; the missing patch holds the connection until it is applied
function Posture(p: SceneProps) {
  const { beat, t } = useBeat(10, 620, p, 9);
  const now = (b: number) => !p.still && beat === b;
  const patched = beat >= 7;
  const open = beat >= 8;
  const blocked = beat >= 6 && !patched;
  const state = (i: number): Kind => (beat < i + 1 ? "wait" : i === 1 && !patched ? "bad" : "ok");
  const passed = CHECKS.filter((_, i) => state(i) === "ok").length;
  const scanning = !p.still && beat >= 1 && beat <= 6;
  const screen = open ? OK : blocked ? BAD : BRAND;
  const lock = open ? OK : blocked ? BAD : FAINT;

  return (
    <Svg>
      <path d="M178 160 H196 M196 100 V280" strokeWidth={1} style={{ stroke: LINE }} />
      {CHECKS.map((label, i) => (
        <path key={label} d={`M196 ${rowY(i)} H208`} strokeWidth={1} style={{ stroke: LINE }} />
      ))}

      <rect x={34} y={112} width={144} height={96} rx={7} strokeWidth={1.3} style={{ fill: CARD, stroke: screen, transition: "stroke .4s" }} />
      <path d="M22 214 H190 L180 228 H32 Z" strokeWidth={1.2} strokeLinejoin="round" style={{ fill: "var(--panel)", stroke: LINE }} />
      <path
        d="M106 138 l18 7 v13 c0 11 -8 18 -18 22 c-10 -4 -18 -11 -18 -22 v-13 Z"
        strokeWidth={1.4}
        strokeLinejoin="round"
        style={{ stroke: screen, fill: `color-mix(in srgb, ${screen} 10%, transparent)`, transition: "stroke .4s, fill .4s" }}
      />
      <Fade on={open}>
        <path d="M99 159 l5 5 l9 -10" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ stroke: OK }} />
      </Fade>
      <Fade on={blocked}>
        <path d="M101.5 154.5 l9 9 M110.5 154.5 l-9 9" strokeWidth={1.8} strokeLinecap="round" style={{ stroke: BAD }} />
      </Fade>
      {scanning && (
        <motion.g initial={{ y: 0 }} animate={{ y: [0, 86, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <rect x={38} y={117} width={136} height={2} rx={1} style={{ fill: BRAND }} opacity={0.85} />
          <rect x={38} y={109} width={136} height={8} style={{ fill: BRAND }} opacity={0.08} />
        </motion.g>
      )}

      <Swap text={`${passed} / 6 PASS`} x={106} y={258} anchor="middle" size={12} bold tone={passed === 6 ? OK : INK} />

      <motion.path
        d="M98 296 v-7 a8 8 0 0 1 16 0 v7"
        strokeWidth={1.6}
        strokeLinecap="round"
        style={{ stroke: lock, transition: "stroke .4s" }}
        initial={false}
        animate={{ y: open ? -6 : 0 }}
        transition={{ duration: p.still ? 0 : 0.45, ease: EASE }}
      />
      <rect x={92} y={296} width={28} height={22} rx={4} strokeWidth={1.4} style={{ fill: `color-mix(in srgb, ${lock} 14%, ${CARD})`, stroke: lock, transition: "stroke .4s, fill .4s" }} />
      <circle cx={106} cy={306} r={2.2} style={{ fill: lock, transition: "fill .4s" }} />
      <Swap
        text={open ? "CONNECTION ALLOWED" : blocked ? "BLOCKED · PATCH LEVEL" : "CHECKING DEVICE"}
        x={106}
        y={340}
        anchor="middle"
        size={7.5}
        tone={open ? OK : blocked ? BAD : FAINT}
      />

      {CHECKS.map((label, i) => {
        const s = state(i);
        const y = rowY(i);
        const live = !p.still && beat === i + 1;
        return (
          <g key={label}>
            <rect
              x={208}
              y={y - 14}
              width={168}
              height={28}
              rx={7}
              strokeWidth={1.1}
              style={{ fill: CARD, stroke: s === "bad" ? BAD : live ? BRAND : LINE, transition: "stroke .35s" }}
            />
            <Txt x={218} y={y + 3} size={7.6} tone={s === "wait" ? FAINT : INK}>
              {label}
            </Txt>
            {i === 1 && <Swap text={s === "bad" ? "MISSING" : patched ? "UPDATED" : ""} x={348} y={y + 3} anchor="end" size={7} tone={s === "bad" ? BAD : OK} />}
            <Badge x={362} y={y} kind={s} />
          </g>
        );
      })}

      {[1, 2, 3, 4, 5, 6].map((b) => now(b) && <Packet key={t} pts={[[178, 160], [196, 160], [196, rowY(b - 1)], [208, rowY(b - 1)]]} dur={0.42} />)}
      {now(7) && <Packet key={t} pts={[[178, 160], [196, 160], [196, rowY(1)], [208, rowY(1)]]} dur={0.42} tone={OK} />}
      {now(8) && <Burst key={t} x={106} y={307} tone={OK} />}
    </Svg>
  );
}

type Signal = { label: string; value: string; odd?: string; w: number; oddW?: number };
const SIGNALS: Signal[] = [
  { label: "IDENTITY", value: "VERIFIED", w: 3 },
  { label: "ROLE", value: "FINANCE", w: 2 },
  { label: "DEVICE", value: "COMPLIANT", w: 3 },
  { label: "NETWORK", value: "HOME ISP", w: 4 },
  { label: "LOCATION", value: "USUAL", odd: "UNUSUAL", w: 2, oddW: 54 },
  { label: "ACCESS WINDOW", value: "IN HOURS", w: 2 },
  { label: "DATA CLASS", value: "CONFIDENTIAL", w: 2 },
];
const sigY = (i: number) => 74 + i * 38;
const HUB: Pt = [284, 214];
const arcPt = (s: number, r: number) => {
  const a = Math.PI - (s / 100) * Math.PI;
  return [HUB[0] + Math.cos(a) * r, HUB[1] - Math.sin(a) * r] as const;
};
const arc = (s0: number, s1: number, r = 74) => {
  const [x0, y0] = arcPt(s0, r);
  const [x1, y1] = arcPt(s1, r);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

// seven signals weighed for this one request; every other pass the location is unusual and the door asks for step-up
function Context(p: SceneProps) {
  const { beat, round, t } = useBeat(10, 560, p, 9, 1);
  const now = (b: number) => !p.still && beat === b;
  const odd = round % 2 === 1;
  const weight = (s: Signal) => (odd && s.oddW ? s.oddW : s.w);
  const score = SIGNALS.reduce((sum, s, i) => (beat >= i ? sum + weight(s) : sum), 0);
  const decided = beat >= 7;
  const risky = score >= 50;
  const verdict = risky ? WARN : OK;

  return (
    <Svg>
      <path d={`M152 ${sigY(0)} V${sigY(6)} M152 214 H204`} strokeWidth={1} style={{ stroke: LINE }} />
      {SIGNALS.map((s, i) => {
        const on = beat >= i;
        const flagged = odd && !!s.odd;
        return (
          <g key={s.label}>
            <path d={`M140 ${sigY(i)} H152`} strokeWidth={1} style={{ stroke: LINE }} />
            <rect
              x={20}
              y={sigY(i) - 15}
              width={120}
              height={30}
              rx={7}
              strokeWidth={1.1}
              style={{ fill: CARD, stroke: on && flagged ? WARN : !p.still && beat === i ? BRAND : LINE, transition: "stroke .35s" }}
            />
            <Txt x={30} y={sigY(i) - 2} size={7.2} tone={on ? INK : FAINT}>
              {s.label}
            </Txt>
            <Swap text={flagged ? s.odd! : s.value} x={30} y={sigY(i) + 9} size={6.8} tone={!on ? FAINT : flagged ? WARN : OK} />
            <Badge x={126} y={sigY(i)} kind={flagged ? "warn" : "ok"} show={on} />
          </g>
        );
      })}

      <path d={arc(0, 50)} strokeWidth={7} strokeLinecap="round" style={{ stroke: OK }} opacity={0.3} />
      <path d={arc(50, 75)} strokeWidth={7} style={{ stroke: WARN }} opacity={0.32} />
      <path d={arc(75, 100)} strokeWidth={7} strokeLinecap="round" style={{ stroke: BAD }} opacity={0.32} />
      {Array.from({ length: 11 }, (_, k) => {
        const [x0, y0] = arcPt(k * 10, 62);
        const [x1, y1] = arcPt(k * 10, 66);
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} strokeWidth={1} style={{ stroke: LINE }} />;
      })}
      <motion.g
        initial={false}
        animate={{ rotate: -90 + Math.min(score, 100) * 1.8 }}
        transition={{ type: "spring", stiffness: 140, damping: 16 }}
        // motion drops a style transformOrigin on SVG, so the hub pivot goes in as originX/originY
        style={{ transformBox: "view-box", originX: `${HUB[0]}px`, originY: `${HUB[1]}px` }}
      >
        <path d={`M${HUB[0] - 2.4} ${HUB[1]} L${HUB[0]} ${HUB[1] - 60} L${HUB[0] + 2.4} ${HUB[1]} Z`} style={{ fill: INK }} />
      </motion.g>
      <circle cx={HUB[0]} cy={HUB[1]} r={5.5} style={{ fill: INK }} />
      <circle cx={HUB[0]} cy={HUB[1]} r={2} style={{ fill: CARD }} />

      <Txt x={HUB[0]} y={250} anchor="middle" size={18} bold tone={risky ? WARN : INK}>
        {String(score).padStart(2, "0")}
      </Txt>
      <Txt x={HUB[0]} y={264} anchor="middle" size={7}>
        RISK · THIS REQUEST
      </Txt>

      <rect
        x={HUB[0] - 72}
        y={284}
        width={144}
        height={26}
        rx={13}
        strokeWidth={1.2}
        style={{
          fill: decided ? `color-mix(in srgb, ${verdict} 12%, ${CARD})` : CARD,
          stroke: decided ? verdict : LINE,
          transition: "fill .4s, stroke .4s",
        }}
      />
      <Swap
        text={!decided ? "WEIGHING SIGNALS" : risky ? "STEP-UP REQUIRED" : "ALLOW"}
        x={HUB[0]}
        y={300}
        anchor="middle"
        size={8}
        bold={decided}
        tone={decided ? verdict : FAINT}
      />

      {SIGNALS.map((s, i) => now(i) && <Packet key={t} pts={[[140, sigY(i)], [152, sigY(i)], [152, 214], [204, 214]]} dur={0.45} tone={odd && s.odd ? WARN : BRAND} />)}
      {now(7) && <Burst key={t} x={HUB[0]} y={297} tone={verdict} />}
    </Svg>
  );
}

const BACKENDS = [
  { y: 120, label: "HR PORTAL" },
  { y: 206, label: "PAYMENTS API" },
  { y: 292, label: "SCADA HMI" },
];

// probes from the internet find no route; the verified user is brokered to one app and the rest stay dark
function Gateway(p: SceneProps) {
  const { beat, t } = useBeat(9, 620, p, 8);
  const at = (b: number) => beat >= b;
  const now = (b: number) => !p.still && beat === b;
  const brokered = at(5);

  return (
    <Svg>
      <Txt x={24} y={62} size={7.5}>
        INTERNET
      </Txt>
      <Txt x={376} y={62} anchor="end" size={7.5}>
        PRIVATE NETWORK
      </Txt>
      <rect x={191} y={72} width={18} height={86} rx={4} fill="url(#vs-lattice)" opacity={0.6} />
      <rect x={191} y={254} width={18} height={86} rx={4} fill="url(#vs-lattice)" opacity={0.6} />
      <rect x={191} y={72} width={18} height={86} rx={4} strokeWidth={1} style={{ stroke: LINE }} />
      <rect x={191} y={254} width={18} height={86} rx={4} strokeWidth={1} style={{ stroke: LINE }} />

      {[
        { y: 110, label: "SCANNER", show: at(1) },
        { y: 302, label: "BOT", show: at(3) },
      ].map((a) => (
        <g key={a.label}>
          <path d={`M108 ${a.y} H190`} strokeWidth={1} strokeDasharray="2 4" style={{ stroke: LINE }} />
          <Box x={64} y={a.y} w={88} h={30} tone={a.show ? BAD : LINE} />
          <Txt x={64} y={a.y + 3} anchor="middle" tone={INK}>
            {a.label}
          </Txt>
          <Fade on={a.show}>
            <Txt x={184} y={a.y - 8} anchor="end" size={7.5} bold tone={BAD}>
              NO ROUTE
            </Txt>
          </Fade>
        </g>
      ))}

      <Wire d="M84 206 H178" on={at(4)} still={p.still} />
      <Flow d="M84 206 H178" on={at(6)} still={p.still} />
      <circle cx={64} cy={206} r={20} strokeWidth={1.2} style={{ fill: CARD, stroke: at(4) ? BRAND : LINE, transition: "stroke .4s" }} />
      <Person x={64} y={207} />
      <Txt x={64} y={242} anchor="middle" tone={INK}>
        USER
      </Txt>

      {BACKENDS.map((b, i) => {
        const on = i === 1 && brokered;
        return (
          <Fade key={b.label} on={on} low={0.45}>
            <Box x={330} y={b.y} w={92} h={36} tone={on ? BRAND : LINE} dashed={!on} />
            <Txt x={330} y={b.y - 2} anchor="middle" tone={INK}>
              {b.label}
            </Txt>
            <Swap text={on ? "BROKERED" : "HIDDEN"} x={330} y={b.y + 10} anchor="middle" size={7} tone={on ? OK : FAINT} />
          </Fade>
        );
      })}
      <Wire d="M222 206 H284" on={brokered} still={p.still} />
      <Flow d="M222 206 H284" on={at(6)} still={p.still} />
      <Fade on={at(5)}>
        <Txt x={253} y={196} anchor="middle" size={7} tone={OK}>
          VERIFIED
        </Txt>
      </Fade>

      <Door x={200} y={206} pulse={p.still ? undefined : at(4) ? t - (beat - 4) : undefined} tone={OK} />

      {now(0) && <Packet key={t} pts={[[108, 110], [189, 110]]} tone={BAD} />}
      {now(1) && <Burst key={t} x={190} y={110} tone={BAD} />}
      {now(2) && <Packet key={t} pts={[[108, 302], [189, 302]]} tone={BAD} />}
      {now(3) && <Burst key={t} x={190} y={302} tone={BAD} />}
      {now(4) && <Packet key={t} pts={[[84, 206], [178, 206]]} />}
      {now(5) && <Packet key={t} pts={[[222, 206], [284, 206]]} />}
    </Svg>
  );
}

const tickX = (k: number) => 40 + k * 40;

// the session is re-checked on a clock; when the firewall goes off, the next check ends it
function Session(p: SceneProps) {
  const { beat, t } = useBeat(12, 540, p, 9);
  const at = (b: number) => beat >= b;
  const changed = at(6);
  const ended = at(7);
  const head = Math.min(beat, 7);
  const link = ended ? BAD : BRAND;
  const tickKind = (k: number): Kind => (k === 7 ? "bad" : k === 6 ? "warn" : "ok");

  return (
    <Svg>
      <Txt x={68} y={84} anchor="middle" size={7.5}>
        DEVICE
      </Txt>
      <rect x={36} y={96} width={64} height={44} rx={5} strokeWidth={1.3} style={{ fill: CARD, stroke: changed ? BAD : BRAND, transition: "stroke .4s" }} />
      <path d="M28 144 H108 L103 151 H33 Z" strokeWidth={1.1} strokeLinejoin="round" style={{ fill: "var(--panel)", stroke: LINE }} />
      <Txt x={36} y={172} size={7}>
        POSTURE
      </Txt>
      <rect x={36} y={178} width={64} height={5} rx={2.5} style={{ fill: "var(--line)" }} />
      <motion.rect
        x={36}
        y={178}
        height={5}
        rx={2.5}
        initial={false}
        animate={{ width: changed ? 18 : 64 }}
        transition={{ duration: p.still ? 0 : 0.6, ease: EASE }}
        style={{ fill: changed ? BAD : OK, transition: "fill .4s" }}
      />

      <path d="M108 120 H180 M220 120 H286" strokeWidth={1} style={{ stroke: LINE }} />
      <Flow d="M108 120 H180" on={!ended} tone={link} still={p.still} />
      <Flow d="M220 120 H286" on={!ended} tone={link} still={p.still} />
      <Badge x={253} y={120} kind="bad" show={ended} />

      <Box x={332} y={120} w={88} h={40} tone={ended ? BAD : BRAND} />
      <Txt x={332} y={118} anchor="middle" tone={INK}>
        PAYMENTS API
      </Txt>
      <Swap text={ended ? "DISCONNECTED" : "BROKERED"} x={332} y={131} anchor="middle" size={7} tone={ended ? BAD : OK} />

      <Door x={200} y={120} w={40} h={60} pulse={p.still || ended ? undefined : t} tone={changed ? WARN : OK} />

      <Swap
        text={ended ? "SESSION ENDED" : changed ? "POSTURE CHANGED" : "SESSION ACTIVE"}
        x={200}
        y={206}
        anchor="middle"
        size={9}
        bold
        tone={ended ? BAD : changed ? WARN : OK}
      />

      <Txt x={40} y={232} size={7}>
        CONTINUOUS RE-EVALUATION
      </Txt>
      <path d="M40 262 H360" strokeWidth={1.2} style={{ stroke: LINE }} />
      {Array.from({ length: 9 }, (_, k) => (
        <g key={k}>
          <path d={`M${tickX(k)} 258 V266`} strokeWidth={1} style={{ stroke: LINE }} />
          {k <= 7 && <Badge x={tickX(k)} y={246} kind={tickKind(k)} show={beat >= k} />}
        </g>
      ))}
      <motion.g
        initial={false}
        animate={{ x: tickX(head) - 40 }}
        transition={p.still || beat === 0 ? { duration: 0 } : { duration: 0.54, ease: "linear" }}
      >
        <path d="M40 254 V272" strokeWidth={1.8} strokeLinecap="round" style={{ stroke: ended ? BAD : BRAND, transition: "stroke .4s" }} />
        <path d="M36 276 L40 270 L44 276 Z" style={{ fill: ended ? BAD : BRAND, transition: "fill .4s" }} />
      </motion.g>

      <Fade on={changed}>
        <path d={`M${tickX(6)} 266 V282`} strokeWidth={1} strokeDasharray="2 2" style={{ stroke: BAD }} />
        <rect x={tickX(6) - 54} y={284} width={108} height={22} rx={11} strokeWidth={1.1} style={{ fill: `color-mix(in srgb, ${BAD} 10%, ${CARD})`, stroke: BAD }} />
        <Txt x={tickX(6)} y={298} anchor="middle" size={7.2} bold tone={BAD}>
          FIREWALL DISABLED
        </Txt>
      </Fade>
      {!p.still && beat === 6 && <Burst key={t} x={68} y={118} tone={BAD} />}
    </Svg>
  );
}

const SCENES: ComponentType<SceneProps>[] = [Identity, Posture, Context, Gateway, Session];

function VerifyScene({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const play = useInView(ref, { margin: "60px" });
  const reduced = useReducedMotion();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const Scene = SCENES[index] ?? Identity;
  return (
    <motion.div
      ref={ref}
      className="absolute inset-0"
      initial={reduced ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <Scene play={play} still={still} />
    </motion.div>
  );
}

export default function VerifyStages(props: Omit<SceneStagesProps, "render">) {
  return <SceneStages {...props} render={(i) => <VerifyScene key={i} index={i} />} />;
}
