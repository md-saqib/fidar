"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Group = { group: string; options: readonly { value: string; label: string }[] };

// a themed listbox; the menu is portalled so clipped cards and dark panels can't swallow it
export default function Select({
  id,
  value,
  onChange,
  groups,
  className = "",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  groups: readonly Group[];
  className?: string;
}) {
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ left: number; top: number; width: number; up: boolean } | null>(null);
  const flat = useMemo(() => groups.flatMap((g) => g.options), [groups]);
  const [active, setActive] = useState(() => Math.max(0, flat.findIndex((o) => o.value === value)));
  const selected = flat.find((o) => o.value === value);

  const place = useCallback(() => {
    const b = buttonRef.current?.getBoundingClientRect();
    if (!b) return;
    const up = window.innerHeight - b.bottom < 320 && b.top > 320;
    setRect({ left: b.left, top: up ? b.top - 6 : b.bottom + 6, width: Math.max(b.width, 260), up });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, flat.findIndex((o) => o.value === value)));
    const onDown = (e: PointerEvent) => {
      if (!buttonRef.current?.contains(e.target as Node) && !listRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onMove = (e: Event) => {
      if (!listRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open, flat, value]);

  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (i: number) => {
    onChange(flat[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      if (open) {
        e.stopPropagation();
        setOpen(false);
      }
      return;
    }
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === "ArrowDown") setActive((a) => Math.min(flat.length - 1, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(flat.length - 1);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  };

  let index = -1;

  return (
    <>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKey}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-panel px-3.5 text-left text-sm text-ink outline-none transition-colors hover:border-line-2 focus-visible:border-(--brand-3) ${
          open ? "border-(--brand-3)" : "border-line"
        } ${className}`}
      >
        <span className="truncate">{selected?.label ?? "Select"}</span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className={`h-4 w-4 shrink-0 text-faint transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && rect && (
              <motion.ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-labelledby={id}
                data-lenis-prevent
                initial={{ opacity: 0, y: rect.up ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: rect.up ? 4 : -4, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onKeyDown={onKey}
                className="roi-noprint fixed z-[95] max-h-80 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-canvas-2 p-1.5 text-ink shadow-[0_24px_60px_-20px_rgba(13,11,26,0.45)]"
                style={{
                  left: Math.min(rect.left, window.innerWidth - rect.width - 12),
                  width: rect.width,
                  ...(rect.up ? { bottom: window.innerHeight - rect.top } : { top: rect.top }),
                  transformOrigin: rect.up ? "bottom" : "top",
                }}
              >
                {groups.map((g) => (
                  <li key={g.group} role="presentation">
                    <p className="px-3 pb-1 pt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-faint first:pt-2">{g.group}</p>
                    <ul role="group" aria-label={g.group}>
                      {g.options.map((o) => {
                        index += 1;
                        const i = index;
                        const isSel = o.value === value;
                        const isActive = i === active;
                        return (
                          <li
                            key={o.value}
                            id={`${listId}-${i}`}
                            data-index={i}
                            role="option"
                            aria-selected={isSel}
                            onPointerEnter={() => setActive(i)}
                            onClick={() => choose(i)}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                              isActive ? "bg-panel-2" : ""
                            } ${isSel ? "font-medium text-ink" : "text-mute"}`}
                          >
                            <span>{o.label}</span>
                            {isSel && (
                              <span aria-hidden className="brand-text text-xs">
                                ✓
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
