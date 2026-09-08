/**
 * The homepage.
 *
 * Only the closing call to action lives here so far — the hero and the four
 * planes still carry their copy inline, in the components that stage them.
 */

/* ------------------------------------------------------------------ */
/* /                                                                   */
/* ------------------------------------------------------------------ */

/**
 * The closing panel above the footer.
 *
 * Copy is the client's own, from the CTA layout they signed off on. The second
 * action is worded as they wrote it — "Explore architecture", not the
 * "Explore the architecture" that PageClosing falls back to elsewhere.
 */
export const HOME_CLOSING = {
  eyebrow: "Trust by design",
  headline:
    "The enterprise is becoming autonomous. Make sure it remains trustworthy.",
  secondary: { label: "Explore architecture", href: "/platform" },
} as const;
