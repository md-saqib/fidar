"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Fragment } from "react";

export type Crumb = { label: string; href?: string };

const EASE = [0.16, 1, 0.3, 1] as const;

/** the trail to here, as an instrument readout rather than a line of text */
export default function Breadcrumb({
  items,
  className = "",
}: {
  items: readonly Crumb[];
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <motion.ol
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-canvas-2/60 py-1.5 pl-2.5 pr-3 backdrop-blur-sm"
      >
        {items.map((crumb, i) => {
          const last = i === items.length - 1;
          return (
            <Fragment key={crumb.label}>
              {i === 0 && (
                <li aria-hidden className="flex items-center pr-0.5">
                  <span
                    className="block h-[7px] w-[7px] rounded-full"
                    style={{ background: "var(--brand-gradient)" }}
                  />
                </li>
              )}

              {i > 0 && (
                <li aria-hidden className="px-0.5 text-line-2">
                  <svg width="7" height="9" viewBox="0 0 7 9" fill="none">
                    <path
                      d="M1.5 1L5.5 4.5L1.5 8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </li>
              )}

              <li>
                {crumb.href && !last ? (
                  <Link
                    href={crumb.href}
                    className="group relative block rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-mute transition-colors hover:text-ink"
                  >
                    {crumb.label}
                    <span
                      aria-hidden
                      className="absolute inset-x-2.5 bottom-0.5 h-px origin-left scale-x-0 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                      style={{ background: "var(--brand-gradient)" }}
                    />
                  </Link>
                ) : (
                  <span
                    aria-current={last ? "page" : undefined}
                    className="relative block rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink"
                  >
                    {crumb.label}
                    <span
                      aria-hidden
                      className="absolute inset-x-2.5 bottom-0.5 h-px"
                      style={{ background: "var(--brand-gradient)" }}
                    />
                  </span>
                )}
              </li>
            </Fragment>
          );
        })}
      </motion.ol>
    </nav>
  );
}
