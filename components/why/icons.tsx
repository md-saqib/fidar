type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const PeopleIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.6 14.8c1.6.6 2.6 2.2 2.9 4.7" />
  </svg>
);

export const MachineIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="3.5" y="4" width="17" height="6.5" rx="1.6" />
    <rect x="3.5" y="13.5" width="17" height="6.5" rx="1.6" />
    <path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6" />
  </svg>
);

export const AgentIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <rect x="4" y="8" width="16" height="11.5" rx="3" />
    <path d="M12 8V4.5M10.5 4.5h3" />
    <circle cx="9" cy="13.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="13.5" r="1" fill="currentColor" stroke="none" />
    <path d="M2 13v2.5M22 13v2.5" />
  </svg>
);

export const FingerprintIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M6.2 5.7A8 8 0 0 1 20 11.2v1.3" />
    <path d="M4 10.5a8 8 0 0 1 .7-2.4M4 14.5v-1" />
    <path d="M8.5 19.3A10 10 0 0 0 9 12a3 3 0 0 1 6 0c0 2.6-.3 5-.9 7" />
    <path d="M12 12c0 3-.4 5.8-1.3 8.2M18.6 16.5c-.3 1.3-.6 2.5-1.1 3.6M6.6 16.8c.2-1.5.4-3 .4-4.8a5 5 0 0 1 1.3-3.4" />
  </svg>
);

export const OwnerIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="10" cy="8" r="3.5" />
    <path d="M3.5 20c.6-3.6 3.1-5.6 6.5-5.6 1.3 0 2.5.3 3.5.9" />
    <path d="m15.5 18 2 2 4-4.2" />
  </svg>
);

export const KeyIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <circle cx="8" cy="15.5" r="4.5" />
    <path d="m11.2 12.3 8.3-8.3M16.5 7l2.5 2.5M14 9.5l2 2" />
  </svg>
);

export const PolicyIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </svg>
);

export const ProofIcon = ({ className }: IconProps) => (
  <svg {...base} className={className}>
    <path d="M14 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5V9L14 3.5Z" />
    <path d="M14 3.5V9h5.5" />
    <path d="m9 14.5 2 2 4-4" />
  </svg>
);
