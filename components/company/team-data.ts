// `lead` renders bold in full ink, `body` follows it in the body weight
export type ExpertiseLine = { lead: string; body?: string };

export type Person = {
  id: string;
  name: string;
  role: string;
  photo: string;
  tagline: string;
  linkedin?: string;
  expertise: readonly ExpertiseLine[];
};

export const TEAM_INTRO =
  "We are problem solvers. We are innovators. We are fraud fighters. Driven by a conviction to protect people and institutions, we build innovative technologies that redefine prevention and restore digital trust.";

export const PEOPLE: readonly Person[] = [
  {
    id: "anis",
    name: "Anis Ahmed",
    role: "Founder & Chief Everything Officer",
    photo: "/team/anis.webp",
    linkedin: "https://www.linkedin.com/in/anisahmed",
    tagline: "Digital Trust | Fraud & Identity | Financial Services",
    expertise: [
      {
        lead: "27+ years in banking, fraud & financial crime",
        body: "across leading global financial institutions",
      },
      {
        lead: "Globally recognised anti-fraud thought leader, speaker & contributor",
        body: "— advising banks, fintechs, regulators and law-enforcement agencies on fraud, identity and emerging cyber threats",
      },
      { lead: "Building cryptographic trust infrastructure for the post-quantum, autonomous era." },
      {
        lead: "Industry leadership & influence",
        body: "— Founder & Host of The Fraud Fellas; ACFE Advisory Council member; GCRAI Global Ambassador (UAE); Board Advisor, Transform Finance; Associate Advisor, Global Cambridge Initiative; former Chair, ACFCS MENA Chapter",
      },
    ],
  },
  {
    id: "jak",
    name: "JAK",
    role: "Co-Founder & Chief Technology Officer",
    photo: "/team/jak.webp",
    tagline: "Cybersecurity & Identity Architect | Cybersecurity | AI/ML & PKI | Security Architecture",
    expertise: [
      {
        lead: "20+ years in cybersecurity, identity & secure systems",
        body: "across finance, defense, government and capital markets",
      },
      {
        lead: "13 USPTO-granted patents",
        body: "spanning system architecture, AI/ML, PKI, cyber deception and advanced web security",
      },
      {
        lead: "Mission-critical security architecture",
        body: "— designing secure, scalable and breach-resilient enterprise platforms",
      },
      { lead: "Driving next-generation cybersecurity, identity and cryptographic trust technologies" },
    ],
  },
  {
    id: "mk",
    name: "MK",
    role: "Co-Founder, CPO & Head of Architecture",
    photo: "/team/mk.webp",
    tagline: "Identity & Cryptography Innovator | Digital Identity | Cryptography & IAM | Product & Architecture",
    expertise: [
      {
        lead: "18+ years in identity, cryptography & cybersecurity",
        body: "across capital markets and enterprise technology",
      },
      {
        lead: "58 USPTO-granted patents",
        body: "spanning cryptography, IAM, system architecture and secure technology design",
      },
      {
        lead: "Enterprise identity architecture",
        body: "— designing secure, scalable and mission-critical platforms for global organizations",
      },
      { lead: "Shaping Fidar’s product vision, architecture and next-generation identity technologies" },
    ],
  },
];
