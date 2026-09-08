"use client";

import { useEffect, useState } from "react";
import { THEME_KEY, type Theme } from "@/lib/theme";

const read = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/**
 * The light/dark switch in the header.
 *
 * Which icon shows is decided in CSS, off the `data-theme` attribute the
 * blocking script in app/layout.tsx has already written, rather than from
 * React state. That is what keeps the control correct on the very first paint:
 * state would be empty until hydration, so the server would have to guess an
 * icon and a dark-mode visitor would watch it flip. The `dark:` variant is
 * pointed at that attribute in globals.css for exactly this.
 *
 * State is therefore only carried for the label, which cannot be done in CSS
 * and is announced rather than seen — so a swap after mount costs nothing.
 *
 * The control paints from `--line`, `--ink` and friends like every other
 * control in the bar, which means it also re-themes itself over a dark stage
 * without knowing anything about one. See OVER_DARK in components/Nav.tsx.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(read());

    // Follow the OS while, and only while, the visitor has not overruled it.
    // Someone who has reached for the switch has said something the system
    // preference cannot, and changing it under them would be taking it back.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => {
      try {
        if (localStorage.getItem(THEME_KEY)) return;
      } catch {
        /* storage unavailable: nothing was stored, so the OS still leads */
      }
      const next: Theme = mq.matches ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };

    mq.addEventListener("change", onSystem);
    return () => mq.removeEventListener("change", onSystem);
  }, []);

  const toggle = () => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode: the choice holds for this page, just not the next */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      // Before mount there is no state to describe, and a label that guesses
      // is worse than one that states the action. After it, name the
      // destination — that is what the control does, not what it is showing.
      aria-label={
        theme ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Switch theme"
      }
      title="Switch theme"
      className="grid h-[38px] w-[38px] place-items-center rounded-full border border-line bg-canvas/40 text-ink backdrop-blur-sm transition-colors hover:border-line-2"
    >
      {/* One cell, two marks, and CSS picks. Sized and stroked to sit with the
          mono labels either side of it rather than with the wordmark. */}
      <span aria-hidden className="grid h-4 w-4 place-items-center">
        {/* sun — shown in light, i.e. "you are light, this makes it dark" */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          className="col-start-1 row-start-1 h-4 w-4 dark:hidden"
        >
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.6v2.2M12 19.2v2.2M21.4 12h-2.2M4.8 12H2.6M18.6 5.4l-1.6 1.6M7 17l-1.6 1.6M18.6 18.6L17 17M7 7L5.4 5.4" />
        </svg>

        {/* moon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="col-start-1 row-start-1 hidden h-4 w-4 dark:block"
        >
          <path d="M20.4 14.2A8.6 8.6 0 1 1 9.8 3.6a6.9 6.9 0 0 0 10.6 10.6Z" />
        </svg>
      </span>
    </button>
  );
}
