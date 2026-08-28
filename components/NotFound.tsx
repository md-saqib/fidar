"use client";

import ThreadWeave from "./motion/ThreadWeave";

/**
 * Backdrop for the 404.
 *
 * The weave returns, but pushed to the right half and faded, with an oversized
 * ghosted 404 sitting behind it — the fabric is still there, this particular
 * thread just leads nowhere. Split out as a client component so the page
 * itself can stay a server component and keep its metadata export.
 */
export default function NotFoundArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-y-0 right-0 hidden w-[62%] [mask-image:linear-gradient(to_right,transparent,black_45%)] lg:block">
        <ThreadWeave className="h-full w-full" intensity={0.7} />
      </div>

      {/* Mixed from --ink rather than a fixed colour, so it keeps the same
          faint presence on paper as it does on near-black. */}
      <div
        className="absolute -bottom-[6vw] right-[2vw] select-none font-display font-bold leading-none tracking-[-0.05em] text-transparent lg:right-[5vw]"
        style={{
          fontSize: "clamp(9rem, 26vw, 26rem)",
          backgroundImage:
            "linear-gradient(180deg, color-mix(in srgb, var(--ink) 13%, transparent) 0%, color-mix(in srgb, var(--ink) 3%, transparent) 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        404
      </div>
    </div>
  );
}
