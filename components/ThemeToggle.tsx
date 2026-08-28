"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/**
 * Light/dark switch.
 *
 * The resolved theme is unknown during SSR and on first paint, so the control
 * renders a fixed-size placeholder until mounted — swapping the icon before
 * that point produces a hydration mismatch, and omitting the element entirely
 * makes the nav jump as it appears.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} mode` : "Switch theme"}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-line text-mute transition-colors hover:border-line-2 hover:text-ink ${className}`}
    >
      {mounted && (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
          {isDark ? (
            // sun — offered when the page is dark
            <>
              <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            // moon — offered when the page is light
            <path
              d="M20 13.4A8.2 8.2 0 1 1 10.6 4a6.6 6.6 0 0 0 9.4 9.4Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}
    </button>
  );
}
