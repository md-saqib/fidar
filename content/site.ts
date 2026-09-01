/**
 * Site-wide copy and structure. Every string here is the client's own wording
 * from ai-generated/, kept verbatim — this file exists so the layout
 * components stay free of prose and pass 2 can reuse the same source.
 */

export const CONTACT_EMAIL = "connect@fidar.ai";

/** 12 client pages consolidated to 7 routes; see the plan for the mapping. */
export const NAV_LINKS = [
  {
    label: "Platform",
    href: "/platform",
    children: [
      { label: "Overview", href: "/platform", note: "The cryptographic trust fabric" },
      { label: "Identi5", href: "/platform#identi5", note: "Human identity & governance" },
      { label: "Agenti5", href: "/platform#agenti5", note: "Agentic identity & governance" },
      { label: "Authi5", href: "/platform#authi5", note: "Phishing-resistant authentication" },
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
      { label: "Identi5", href: "/platform#identi5" },
      { label: "Agenti5", href: "/platform#agenti5" },
      { label: "Authi5", href: "/platform#authi5" },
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
