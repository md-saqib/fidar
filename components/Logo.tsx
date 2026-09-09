import { asset } from "@/lib/asset";

/** the artwork's intrinsic box, so the browser reserves the right space */
const W = 1464;
const H = 271;

export default function Logo({
  className = "h-7 w-auto",
  tone = "auto",
  priority = false,
}: {
  className?: string;
  /** "auto" follows the theme; "dark" pins the white mark for a dark ground */
  tone?: "auto" | "dark" | "light";
  priority?: boolean;
}) {
  const common = {
    width: W,
    height: H,
    decoding: (priority ? "sync" : "async") as "sync" | "async",
    loading: (priority ? "eager" : "lazy") as "eager" | "lazy",
    draggable: false,
  };

  if (tone !== "auto") {
    return (
      <img
        {...common}
        src={asset(tone === "dark" ? "/fidar-white.png" : "/fidar.png")}
        alt="Fidar"
        className={className}
      />
    );
  }

  return (
    <>
      <img
        {...common}
        src={asset("/fidar.png")}
        alt="Fidar"
        className={`${className} dark:hidden`}
      />
      <img
        {...common}
        src={asset("/fidar-white.png")}
        alt=""
        aria-hidden
        className={`${className} hidden dark:block`}
      />
    </>
  );
}
