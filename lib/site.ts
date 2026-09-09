/**
 * Site-wide *structure* — the things more than one component has to agree on:
 * the route tree, the products, the offices, the socials, the contact address.
 *
 * Page prose does not live here, and there is no longer anywhere else it
 * could: every section now declares the words it renders at the top of the
 * file that renders them, so a copy change happens in the component you are
 * already looking at rather than in a table three directories away.
 *
 * What is left is the handful of values that would otherwise have to be typed
 * into four components and kept in step by hand — the nav tree the header and
 * the footer both build themselves out of, the contact address, the offices.
 * Those are structure rather than copy: duplicating them does not give each
 * component ownership of its own words, it gives the site four chances to
 * disagree with itself about where /platform is. It sits in lib/ beside
 * lib/seo.ts, which already holds the site's name and canonical URL for the
 * same reason.
 */

export const CONTACT_EMAIL = "connect@fidar.ai";

/**
 * Route structure only — the prose that describes each destination lives in
 * the component that renders it. `children` is what the Platform dropdown and
 * the menu overlay both read, so the four products are declared once.
 */
export const PRODUCTS = [
  {
    label: "Veri5",
    href: "/platform/veri5",
    plane: "Authentication",
    note: "High-assurance customer authentication",
  },
  {
    label: "Identi5",
    href: "/platform/identi5",
    plane: "Identity",
    note: "Human identity, IAM and governance",
  },
  {
    label: "Gatei5",
    href: "/platform/gatei5",
    plane: "Access",
    note: "Zero Trust access for every application",
  },
  {
    label: "Agenti5",
    href: "/platform/agenti5",
    plane: "Autonomy",
    note: "Agentic identity and runtime governance",
  },
] as const;

export const NAV_LINKS = [
  {
    label: "Platform",
    href: "/platform",
    children: [
      { label: "Overview", href: "/platform", note: "One core, four security planes" },
      ...PRODUCTS.map((p) => ({ label: p.label, href: p.href, note: p.note })),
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
