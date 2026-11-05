// Ported from the client's fidar-cookie-policy.js v1.1 (Cookie Policy dated 4 November 2026).
export const CONSENT = {
  policyVersion: "2026-11-04",
  policyUrl: "/cookie-policy/",
  privacyUrl: "/privacy-policy/",
  cookieName: "fidar_consent",
  cookieDays: 180,
  cookieDomain: "",
  ga4MeasurementId: "G-58484S19LF",
  gaCookieExpires: 63072000,
  clarityProjectId: "ynvgxvxtk3",
  logEndpoint: "",
} as const;

export type Category = "analytics" | "experience";
export type Choices = Record<Category, boolean>;
export type Consent = Choices & { v: string; id: string; ts: string };

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ClarityFn;
    FidarConsent?: {
      open: () => void;
      get: () => Consent | null;
      reset: () => void;
      config: typeof CONSENT;
    };
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

function getCookie(name: string) {
  for (const part of document.cookie ? document.cookie.split("; ") : []) {
    const eq = part.indexOf("=");
    if (part.slice(0, eq) === name) return decodeURIComponent(part.slice(eq + 1));
  }
  return null;
}

function domainVariants() {
  const host = location.hostname;
  const bits = host.split(".");
  const out = ["", host, `.${host}`];
  for (let i = 1; i < bits.length - 1; i++) out.push(`.${bits.slice(i).join(".")}`);
  return out;
}

function deleteCookies(test: (name: string) => boolean) {
  const names = (document.cookie ? document.cookie.split("; ") : []).map((p) => p.split("=")[0]);
  const doms = domainVariants();
  for (const n of names) {
    if (!test(n)) continue;
    for (const d of doms) {
      document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

const isGA = (n: string) => n === "_ga" || n.startsWith("_ga_");
const isClarity = (n: string) => n === "_clck" || n === "_clsk";

export function readConsent(): Consent | null {
  const raw = getCookie(CONSENT.cookieName);
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as Consent;
    // an older policy version means asking again
    return c && c.v === CONSENT.policyVersion ? c : null;
  } catch {
    return null;
  }
}

function newId() {
  try {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  } catch {}
  return `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function writeConsent(choices: Choices): Consent {
  const prev = readConsent();
  const c: Consent = {
    v: CONSENT.policyVersion,
    id: prev?.id || newId(),
    ts: new Date().toISOString(),
    analytics: !!choices.analytics,
    experience: !!choices.experience,
  };
  const exp = new Date(Date.now() + CONSENT.cookieDays * 864e5).toUTCString();
  document.cookie =
    `${CONSENT.cookieName}=${encodeURIComponent(JSON.stringify(c))}; expires=${exp}; path=/; SameSite=Lax` +
    (CONSENT.cookieDomain ? `; domain=${CONSENT.cookieDomain}` : "") +
    (location.protocol === "https:" ? "; Secure" : "");
  if (CONSENT.logEndpoint && navigator.sendBeacon) {
    try {
      const record = {
        consentId: c.id,
        policyVersion: c.v,
        timestamp: c.ts,
        analytics: c.analytics,
        experience: c.experience,
        page: location.pathname,
      };
      navigator.sendBeacon(CONSENT.logEndpoint, new Blob([JSON.stringify(record)], { type: "application/json" }));
    } catch {}
  }
  return c;
}

const loaded = { analytics: false, experience: false };

function addScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadGA() {
  if (loaded.analytics || !CONSENT.ga4MeasurementId) return;
  loaded.analytics = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      // gtag.js only reads Arguments objects, not arrays
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", CONSENT.ga4MeasurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: CONSENT.gaCookieExpires,
  });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CONSENT.ga4MeasurementId)}`);
}

function loadClarity() {
  if (loaded.experience || !CONSENT.clarityProjectId) return;
  loaded.experience = true;
  if (!window.clarity) {
    const q: unknown[] = [];
    const stub = function () {
      // eslint-disable-next-line prefer-rest-params
      q.push(arguments);
    } as ClarityFn;
    stub.q = q;
    window.clarity = stub;
  }
  // ad storage stays denied: Clarity must not share data with Microsoft Advertising
  window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  addScript(`https://www.clarity.ms/tag/${encodeURIComponent(CONSENT.clarityProjectId)}`);
}

export function applyConsent(c: Consent | null) {
  let reload = false;
  if (c?.analytics) loadGA();
  else {
    if (loaded.analytics && window.gtag) {
      window.gtag("consent", "update", { analytics_storage: "denied" });
      reload = true;
    }
    deleteCookies(isGA);
  }
  if (c?.experience) loadClarity();
  else {
    if (loaded.experience && window.clarity) {
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      reload = true;
    }
    deleteCookies(isClarity);
  }
  try {
    document.dispatchEvent(new CustomEvent("fidar:consent", { detail: c }));
  } catch {}
  // a script that has already run can't be unloaded, so reload to stop it
  if (reload) setTimeout(() => location.reload(), 150);
}

export function clearOptionalCookies() {
  deleteCookies(isGA);
  deleteCookies(isClarity);
}

export function resetConsent() {
  deleteCookies((n) => n === CONSENT.cookieName);
  applyConsent(null);
}

export function gpcOn() {
  try {
    return navigator.globalPrivacyControl === true;
  } catch {
    return false;
  }
}
