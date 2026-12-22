export const CONTACT_EMAIL = "connect@fidar.ai";

// `audience` groups the planes; menus show the one-line `note`, plane cards `summary` and `reach`
export const PRODUCTS = [
  {
    label: "Veri5",
    href: "/platform/veri5",
    audience: "Your customers",
    reach: "Your customers",
    plane: "Authentication",
    note: "High-assurance customer authentication",
    summary: "High-assurance customer authentication",
  },
  {
    label: "Identi5",
    href: "/platform/identi5",
    audience: "Your workforce",
    reach: "Your workforce",
    plane: "Identity · Access",
    note: "Identity, governance and Zero Trust access",
    summary: "Human identity, IAM and governance, and Zero Trust access to every application",
  },
  {
    label: "Quanti5",
    href: "/platform/quanti5",
    audience: "Your workforce",
    reach: "Your workforce · your network",
    plane: "Access · Crypto",
    note: "SSO, Zero Trust access and quantum-safe crypto",
    summary: "Single sign-on and Zero Trust access for every application, and quantum-safe cryptography across the estate",
  },
  {
    label: "Agenti5",
    href: "/platform/agenti5",
    audience: "Your AI",
    reach: "Your AI",
    plane: "Autonomy",
    note: "Agentic identity and runtime governance",
    summary: "Agentic identity and runtime governance",
  },
] as const;

/** the three audiences, in reading order, for anything that groups by them */
export const AUDIENCES = ["Your customers", "Your workforce", "Your AI"] as const;

export type Audience = (typeof AUDIENCES)[number];

/** the planes belonging to one audience, in PRODUCTS order */
export const productsFor = (audience: string) => PRODUCTS.filter((p) => p.audience === audience);

export const NAV_LINKS = [
  {
    label: "Platform",
    href: "/platform",
    children: [
      { label: "Overview", href: "/platform", note: "One core, four security planes" },
      ...PRODUCTS.map((p) => ({
        label: p.label,
        href: p.href,
        note: p.note,
        audience: p.audience,
      })),
    ],
  },
  { label: "Solutions", href: "/solutions" },
  { label: "Why Fidar", href: "/why-fidar" },
  { label: "Trust Center", href: "/trust-center" },
  { label: "Company", href: "/company" },
] as const;

export const DEMO_HREF = "/book-a-demo";

/** `tz` is an IANA zone, used to show each office's local time on /company. */
export const OFFICES = [
  { city: "Abu Dhabi", region: "Headquarters · UAE", tz: "Asia/Dubai", address: "WeWork Hub71, 16th Floor, ADGM Square, Abu Dhabi, UAE" },
  { city: "Stockholm", region: "Sweden", tz: "Europe/Stockholm" },
  { city: "Toronto", region: "Canada", tz: "America/Toronto" },
  { city: "Bangalore", region: "India", tz: "Asia/Kolkata" },
] as const;

export const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/fidar.io" },
  { label: "Instagram", href: "https://www.instagram.com/fidar.ai" },
  { label: "YouTube", href: "https://www.youtube.com/@Fidar-ai" },
] as const;

export const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [{ label: "Overview", href: "/platform" }, ...PRODUCTS.map((p) => ({ label: p.label, href: p.href }))],
  },
  {
    title: "Explore",
    links: [
      { label: "Solutions", href: "/solutions" },
      { label: "Why Fidar", href: "/why-fidar" },
      { label: "Trust Center", href: "/trust-center" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Fidar", href: "/company" },
      { label: "The Team", href: "/company#team" },
    ],
  },
] as const;

export const FOOTER_BLURB = "The cryptographic trust fabric for the agentic enterprise. Identity. Trust. Governance. Built for humans and AI.";
