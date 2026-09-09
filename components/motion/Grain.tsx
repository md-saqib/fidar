export default function Grain() {
  return (
    <>
      <div aria-hidden className="grain-layer pointer-events-none fixed inset-0 z-[65]" />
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
