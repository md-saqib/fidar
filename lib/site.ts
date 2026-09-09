export const CONTACT_EMAIL = "connect@fidar.ai";

export const PRODUCTS = [
  {
    label: "Veri5",
    href: "/platform/veri5",
    audience: "Your customers",
    plane: "Authentication",
    note: "High-assurance customer authentication",
  },
  {
    label: "Identi5",
    href: "/platform/identi5",
    audience: "Your workforce",
    plane: "Identity",
    note: "Human identity, IAM and governance",
  },
  {
    label: "Gatei5",
    href: "/platform/gatei5",
    audience: "Your workforce",
    plane: "Access",
    note: "Zero Trust access for every application",
  },
  {
    label: "Agenti5",
    href: "/platform/agenti5",
    audience: "Your AI",
    plane: "Autonomy",
    note: "Agentic identity and runtime governance",
  },
] as const;

/** the three audiences, in reading order, for anything that groups by them */
export const AUDIENCES = ["Your customers", "Your workforce", "Your AI"] as const;

export type Audience = (typeof AUDIENCES)[number];

/** the planes belonging to one audience, in PRODUCTS order */
export const productsFor = (audience: string) =>
  PRODUCTS.filter((p) => p.audience === audience);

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
  {
    label: "Solutions",
    href: "/solutions",
    children: [
      { label: "By Industry", href: "/solutions#industry", note: "Banking, healthcare, government & more" },
      { label: "By Use Case", href: "/solutions#use-case", note: "Auth, governance, agent security" },
      { label: "By Role", href: "/solutions#role", note: "CISO, IAM, compliance, platform teams" },
    ],
  },
  { label: "Why Fidar", href: "/why-fidar" },
  { label: "Trust Center", href: "/trust-center" },
  { label: "Company", href: "/company" },
] as const;

export const DEMO_HREF = "/book-a-demo";

/** `tz` is an IANA zone, used to show each office's local time on /company. */
export const OFFICES = [
  { city: "Abu Dhabi", region: "Headquarters · UAE", tz: "Asia/Dubai" },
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
    links: [
      { label: "Overview", href: "/platform" },
      ...PRODUCTS.map((p) => ({ label: p.label, href: p.href })),
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "By Industry", href: "/solutions#industry" },
      { label: "By Use Case", href: "/solutions#use-case" },
      { label: "By Role", href: "/solutions#role" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Why Fidar", href: "/why-fidar" },
      { label: "Trust Center", href: "/trust-center" },
      { label: "About & Careers", href: "/company" },
    ],
  },
] as const;

export const FOOTER_BLURB =
  "The cryptographic trust fabric for the agentic enterprise. Built by fraud fighters, for a world where machines can act.";
