import Link from "next/link";
import { Shell } from "./ui";

type Contents = readonly { id: string; title: string }[];

const pad = (i: number) => String(i + 1).padStart(2, "0");

const BODY = "text-[15px] leading-[1.75] text-mute lg:text-base";

const DOT = { background: "linear-gradient(90deg, var(--human), var(--agent))" };

// binds a page's contents so each section takes its number and title from the same list as the index
export function sectionsOf<const C extends Contents>(contents: C) {
  return (id: C[number]["id"]) => {
    const i = contents.findIndex((c) => c.id === id);
    return { id, n: pad(i), title: contents[i].title };
  };
}

function Index({ contents }: { contents: Contents }) {
  return (
    <ol className="border-l border-line">
      {contents.map((c, i) => (
        <li key={c.id}>
          <a
            href={`#${c.id}`}
            className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm capitalize text-mute transition-colors hover:border-ink hover:text-ink"
          >
            <span className="pt-[3px] font-mono text-[10px] tabular-nums text-faint">{pad(i)}</span>
            <span>{c.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export default function LegalDoc({ contents, children }: { contents: Contents; children: React.ReactNode }) {
  return (
    <section className="relative py-16 lg:py-24">
      <Shell>
        <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
          <nav aria-label="On this page" className="max-lg:hidden">
            <div className="sticky top-28">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-faint">On this page</span>
              <div className="mt-5">
                <Index contents={contents} />
              </div>
            </div>
          </nav>

          <article className="min-w-0 max-w-3xl">
            <details className="group mb-12 rounded-2xl border border-line bg-canvas-2 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-mono text-[10px] uppercase tracking-[0.2em] text-mute [&::-webkit-details-marker]:hidden">
                On this page
                <span aria-hidden className="text-base leading-none transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="px-5 pb-4">
                <Index contents={contents} />
              </div>
            </details>

            {children}
          </article>
        </div>
      </Shell>
    </section>
  );
}

export function Section({ id, n, title, children }: { id: string; n: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-14 scroll-mt-28 border-t border-line pt-12 lg:mt-16 lg:pt-14">
      <div className="flex items-baseline gap-4">
        <span className="brand-text font-mono text-xs tabular-nums">{n}</span>
        <h2 id={`${id}-title`} className="font-display text-[1.625rem] leading-tight tracking-[-0.035em] lg:text-[2rem]">
          {title}
        </h2>
      </div>
      <div className="mt-7 space-y-5">{children}</div>
    </section>
  );
}

export function H3({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-5">
      <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink lg:text-xl">{children}</h3>
      {note && <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">{note}</span>}
    </div>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className={BODY}>{children}</p>;
}

export function B({ children }: { children: React.ReactNode }) {
  return <strong className="font-medium text-ink">{children}</strong>;
}

export function List({ children }: { children: React.ReactNode }) {
  return <ul className={`space-y-3 ${BODY}`}>{children}</ul>;
}

export function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="relative pl-6">
      <span aria-hidden className="absolute left-0.5 top-[0.7em] h-1.5 w-1.5 rounded-full" style={DOT} />
      {children}
    </li>
  );
}

export function Steps({ children }: { children: React.ReactNode }) {
  return <ol className={`space-y-4 ${BODY}`}>{children}</ol>;
}

export function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <li className="relative pl-10">
      <span aria-hidden className="absolute left-0 top-[0.35em] font-mono text-[11px] tabular-nums text-faint">
        {n}
      </span>
      {children}
    </li>
  );
}

export function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-md border border-line bg-panel px-1.5 py-0.5 font-mono text-[0.84em] text-ink [overflow-wrap:anywhere]">
      {children}
    </code>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  const cls =
    "font-medium text-ink underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-brand [overflow-wrap:anywhere]";
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener" className={cls}>
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="rounded-2xl border border-line p-6 lg:p-8"
      style={{
        background:
          "radial-gradient(90% 120% at 100% 0%, color-mix(in srgb, var(--brand-2) 8%, transparent), transparent 62%), var(--canvas-2)",
      }}
    >
      {children}
    </div>
  );
}

export function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="relative rounded-2xl border border-line bg-canvas-2 py-5 pl-7 pr-6 text-base leading-[1.7] text-ink lg:text-lg">
      <span
        aria-hidden
        className="absolute inset-y-5 left-0 w-[3px] rounded-full"
        style={{ background: "linear-gradient(180deg, var(--human), var(--agent))" }}
      />
      {children}
    </blockquote>
  );
}

export function Pre({ label, children }: { label: string; children: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-canvas-2">
      <figcaption className="border-b border-line px-5 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-faint">{label}</figcaption>
      <pre className="whitespace-pre-wrap px-5 py-5 font-mono text-[13px] leading-[1.75] text-ink [overflow-wrap:anywhere]">{children}</pre>
    </figure>
  );
}

// below sm each row stacks, with its column name drawn from data-label
export function Table({ head, rows }: { head: readonly string[]; rows: readonly (readonly React.ReactNode[])[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-canvas-2">
      <table className="w-full border-collapse text-left text-sm leading-relaxed">
        <thead className="max-sm:hidden">
          <tr className="border-b border-line">
            {head.map((h) => (
              <th key={h} scope="col" className="px-5 py-3.5 font-mono text-[10px] font-normal uppercase tracking-[0.18em] text-faint">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, i) => (
            <tr key={i} className="align-top max-sm:block max-sm:px-5 max-sm:py-4">
              {row.map((cell, j) => (
                <td
                  key={j}
                  data-label={head[j]}
                  className={`px-5 py-4 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:empty:hidden max-sm:before:mb-1 max-sm:before:block max-sm:before:font-mono max-sm:before:text-[10px] max-sm:before:uppercase max-sm:before:tracking-[0.18em] max-sm:before:text-faint max-sm:before:content-[attr(data-label)] ${
                    j === 0 ? "font-medium text-ink" : "text-mute"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
