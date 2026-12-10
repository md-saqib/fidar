import NumberedGrid from "@/components/NumberedGrid";
import PageClosing from "@/components/PageClosing";
import ProductHero from "@/components/platform/ProductHero";
import ProductShowcase from "@/components/platform/ProductShowcase";
import AccessStage from "@/components/quanti5/AccessStage";
import PqcJourney from "@/components/quanti5/PqcJourney";
import TwoPlanes from "@/components/quanti5/TwoPlanes";
import VerifyStages from "@/components/quanti5/VerifyScenes";
import ThreatStats from "@/components/veri5/ThreatStats";
import { pageMetadata } from "@/lib/seo";
import { DEMO_HREF } from "@/lib/site";

const ACCESS_STATS = {
  eyebrow: "The scale of the problem",
  headline: "Every door is a way in.\nEvery key has an expiry date.",
  stats: [
    {
      value: "48%",
      caption: "of breaches involved a third party.",
      source: "Verizon DBIR 2026",
      ramp: 0,
    },
    {
      value: "63%",
      caption: "of logins involved credentials already compromised elsewhere.",
      source: "Cloudflare Threat Report 2026",
      ramp: 2,
    },
    {
      value: "Today",
      caption:
        "Traffic recorded today with RSA or elliptic-curve key exchange can be decrypted once a quantum computer exists: harvest now, decrypt later.",
      source: "NIST FIPS 203 · 204 · 205 (Aug 2024)",
      ramp: 4,
    },
  ],
};

export const metadata = pageMetadata({
  key: "quanti5",
  path: "/platform/quanti5/",
  title: "Quanti5",
  description:
    "Quanti5 (formerly Gatei5): single sign-on and Zero Trust access for modern, cloud, legacy and OT applications, and quantum-safe cryptography across the estate, without changing application code.",
});

const VERIFY = {
  eyebrow: "Continuous verification",
  headline: "Trust is decided before the connection, and for as long as it lasts.",
  stages: [
    {
      tag: "IDENTITY",
      readout: "sign-in",
      value: "SSO · MFA · STEP-UP",
      title: "Who is asking",
      body: "Single sign-on with MFA and step-up for sensitive actions.",
    },
    {
      tag: "POSTURE",
      readout: "checked before connect",
      value: "PATCH · AV · DISK",
      title: "From what",
      body: "Device posture: patch level, antivirus, disk encryption.",
    },
    {
      tag: "CONTEXT",
      readout: "signals weighed",
      value: "07",
      title: "Where, when, how sensitive",
      body: "Network, location, access window and data classification.",
    },
    {
      tag: "GATEWAY",
      readout: "exposed backends",
      value: "0",
      title: "One door",
      body: "A reverse proxy keeps backends hidden from the network.",
    },
    {
      tag: "SESSION",
      readout: "session state",
      value: "RE-EVALUATED",
      title: "Trust that can be withdrawn",
      body: "Sessions are re-evaluated and end when posture fails.",
    },
  ],
} as const;

const SSO = {
  eyebrow: "Single sign-on",
  headline: "Sign in once. \nEvery application, even the old ones.",
  lead: "Users sign in once through your identity provider. Quanti5 then signs them in to each application in whatever way that application understands, so legacy apps get SSO without a code change and users never see a second password.",
  items: [
    {
      num: "Modern apps",
      title: "SAML and OpenID Connect",
      body: "Federate with Entra ID, Okta, Ping or Keycloak, with MFA and step-up enforced at the door.",
    },
    {
      num: "Legacy web",
      title: "Login-form and credential injection",
      body: "Quanti5 fills the app's own login form from a vault, so users never see or know the password.",
    },
    {
      num: "Windows estate",
      title: "Kerberos and header trust",
      body: "Kerberos/SPNEGO against Active Directory, plus signed headers or JWT for apps that trust a front door.",
    },
    {
      num: "Remote access",
      title: "RDP and SSH SSO",
      body: "Passwordless RDP through AD Kerberos, and clientless RDP and SSH in the browser, with clipboard and file controls.",
    },
    {
      num: "Portal",
      title: "One launchpad",
      body: "Each user sees only the apps they're entitled to, with their live sessions, and can end any of them.",
    },
    {
      num: "Audit",
      title: "Session visibility and recording",
      body: "Every sign-in, decision and session is logged, and privileged sessions are recorded.",
    },
  ],
} as const;

const CAPABILITIES = {
  eyebrow: "One trusted front door",
  headline: "Every access request \nearns its trust, continuously.",
  items: [
    {
      num: "Gateway",
      title: "Zero Trust Access Gateway",
      body: "One entry point for web, SaaS, legacy, RDP, SSH and OT.",
    },
    {
      num: "Identity",
      title: "Unified SSO and strong authentication",
      body: "One identity, MFA everywhere, step-up where it matters.",
    },
    {
      num: "Context",
      title: "Context-aware policy",
      body: "Who, which device, from where, when, and how sensitive the resource is.",
    },
    {
      num: "Device",
      title: "Continuous device trust",
      body: "Posture checked at the door and throughout the session.",
    },
    {
      num: "Vendors",
      title: "Third-party access",
      body: "Time-bound, audited access for vendors and contractors, with no VPN.",
    },
    {
      num: "Crypto",
      title: "Quantum-safe connections",
      body: "Every session's cryptography is recorded, and vulnerable services can be blocked or upgraded.",
    },
  ],
} as const;

const LEGACY = {
  eyebrow: "Legacy modernization",
  headline: "Put old applications behind modern trust controls and modern cryptography.",
  lead: "Quanti5 sits in front of applications that can't be rewritten. Users reach them through SSO and posture checks, and over quantum-safe TLS, even when the application itself still speaks RSA.",
  stages: [
    {
      tag: "GATEWAY",
      title: "Zero Trust access gateway",
      body: "One entry point. Backends stay hidden from the network the request came from.",
    },
    {
      tag: "VENDORS",
      title: "Third-party access",
      body: "Time-bound, audited access for vendors and contractors, with no VPN.",
    },
    {
      tag: "CRYPTO",
      title: "Quantum-safe front door",
      body: "Hybrid ML-KEM on the user-facing connection while the backend is migrated.",
    },
  ],
} as const;

export default function Quanti5Page() {
  return (
    <>
      <ProductHero
        name="Quanti5"
        eyebrow="SSO · Zero Trust access · Quantum-safe cryptography"
        line="One trusted front door for every application. Quantum-safe from the first handshake."
        body="Quanti5 gives every user one sign-on to every application: web, SaaS, legacy, RDP, SSH and OT, including apps that were never built for SSO. Identity, device posture and policy are verified before any application is reached. It also finds every place your organisation uses cryptography, tells you what a quantum computer will break, and enforces the move to post-quantum algorithms."
        secondary={{ label: "See the platform", href: "/platform" }}
        chips={["Single sign-on", "Legacy SSO", "Zero Trust access", "Third-party access", "Quantum-safe crypto"]}
      >
        <AccessStage className="mx-auto w-full max-w-160" />
      </ProductHero>

      <ThreatStats {...ACCESS_STATS} />

      <VerifyStages {...VERIFY} />

      <NumberedGrid {...SSO} columns={3} />

      <NumberedGrid {...CAPABILITIES} columns={3} />

      <TwoPlanes />

      <PqcJourney />

      <ProductShowcase figure="quanti5" {...LEGACY} />

      <PageClosing
        eyebrow="Quanti5"
        headline="Secure every door, and every key behind it, without touching application code."
        secondary={{ label: "Discuss Quanti5", href: DEMO_HREF }}
      />
    </>
  );
}
