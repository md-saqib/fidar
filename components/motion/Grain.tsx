/**
 * Film grain + vignette.
 *
 * Both layers are pure CSS over an inlined SVG turbulence (see .grain-layer in
 * globals.css), so the whole treatment costs two composited layers and no
 * script. Strength and blend mode are tokens: grain reads as ink on paper and
 * as light on black, so it multiplies in light mode and overlays in dark.
 *
 * Deliberately not a client component — it never reacts to anything.
 */
export default function Grain() {
  return (
    <>
      <div aria-hidden className="grain-layer pointer-events-none fixed inset-0 z-[65]" />
      {/* Pulls the corners down so full-bleed sections don't run flat to the
          edge of the viewport. It sits *below* the nav (z-60) deliberately —
          a vignette painted over the bar dims the links and the logo, and the
          bar reads as muddy rather than as glass. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[55]"
        style={{
          background:
            "radial-gradient(125% 85% at 50% 42%, transparent 45%, var(--vignette) 100%)",
        }}
      />
    </>
  );
}
