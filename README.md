# Fidar

Marketing site for Fidar — the cryptographic trust fabric for the agentic enterprise.

Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · `motion` · Lenis.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Deploy

Vercel, as a normal Next build — `npm run build`, nothing to configure beyond
the environment below. It deploys from `main`.

GitHub Pages is a secondary preview target, built by
[.github/workflows/deploy.yml](.github/workflows/deploy.yml). It is the only
thing that sets `GITHUB_PAGES=true`, which is what switches
[next.config.mjs](next.config.mjs) over to a static export into `out/` with a
`/fidar` basePath for project-page hosting. Vercel never sees any of that: it
gets a plain server build at the root of its own domain.

There is a third mode, `EXPORT=true` — a static export with no basePath, used
only by the share-card tooling below.

Because the two targets disagree about URL prefixes, every asset in `public/`
is referenced through [lib/asset.ts](lib/asset.ts) rather than by a
root-relative path — `basePath` only rewrites Next's own `_next/*` URLs. On
Vercel that helper is a no-op.

## Environment

Nothing is required; the site builds with all of it unset. See
[.env.example](.env.example).

- `NEXT_PUBLIC_SITE_URL` — absolute origin for canonicals and share cards.
  Defaults to `https://fidar.ai`. Worth setting on Vercel Preview so previews
  point at themselves.
- `NEXT_PUBLIC_FORM_ENDPOINT` — where the demo form posts. Unset, it falls back
  to a prefilled mailto rather than dropping the enquiry.

## Content

All copy is the client's, kept verbatim. **Prose lives in the component that renders it**, so a copy
change happens in the file you are already looking at. [content/](content/) holds only what more than
one component has to agree on — `content/site.ts` for the route tree, offices, socials and the
footer.

The client's static mock is kept untouched in [client-mock/](client-mock/) as the source of record.
It is outside `app/`, so it never enters the build; the Pages workflow copies it to `/original/` so
the two can be compared on one deploy.

### Site map

The homepage is being rebuilt section by section against the client's 3 Sep static file; only the
hero is in place. The four products now have their own routes under `/platform`, reached from the
Platform dropdown inside the menu.

| Route | State |
|---|---|
| `/` | hero only — sections land one at a time |
| `/platform` | built |
| `/platform/veri5` · `/identi5` · `/gatei5` · `/agenti5` | hero, plane rail and CTA; body sections pending |
| `/solutions` · `/why-fidar` · `/trust-center` · `/company` · `/book-a-demo` | built against the *previous* content source, pending rework |

## Design system

Defined once as custom properties in [app/globals.css](app/globals.css) and exposed to Tailwind
through `@theme inline`. There is **one palette and no theme switch** — a toggle doubled every colour
decision and bought nothing, and the hero cannot follow a theme in any case.

Everything derives from the client's ramp, `--brand-1` … `--brand-5`
(`#8870FF → #E52F75`), composed as `--brand-gradient` and available solid as `--brand` (`#E52F75`).
The five stops are exposed individually because an SVG `<linearGradient>` cannot read a CSS gradient,
only the colours in it.

- **Paper** is the default surface: canvas `#fbfafd`, ink `#0d0b1a`. The neutrals are violet-tinted
  rather than grey, so ink belongs to the gradient's family instead of sitting next to it.
- **`--stage`** (`#0a0612`) is the one dark surface, used where the hero video plays. It is not a
  theme — it is a surface, with its own `--stage-ink` / `--stage-line` tokens beside it.
- **`--human` and `--agent`** are the ramp's two ends, so the logo, the loader and every gradient on
  the site are visibly one palette.

A section marked `data-dark-stage` re-themes the header over it: [components/Nav.tsx](components/Nav.tsx)
maps the page tokens onto the stage tokens for as long as the bar is overhead. Note that it also
re-declares `text-ink` on itself — `color` inherits as a *resolved* value, so a token override alone
leaves inherited text painted in the old palette.

Type is Space Grotesk (display), IBM Plex Sans (body) and IBM Plex Mono (labels and counters), all
self-hosted at build time via `next/font/google`. The scale lives in the same file as `--text-hero`,
`--text-display`, `--text-head` and `--text-sub`, deliberately restrained: an oversized display face
is what pushes content off the bottom of the screen first.

## Motion

Reusable primitives live in [components/motion/](components/motion/). Every one honours
`prefers-reduced-motion`, and the expensive pointer-driven ones (`Cursor`, `Magnetic`, `TiltCard`)
only mount for a fine pointer.

Pinned rigs — `Pinned` and `HorizontalScroll` — run on desktop only, gated by `usePinnedMotion()` in
[lib/useMediaQuery.ts](lib/useMediaQuery.ts). A pinned stage is a fixed-height box with hidden
overflow, and a layout that fits `100svh` on a laptop routinely does not on a phone. Below the gate
they collapse to ordinary flow and to a snap-scrolling swipe strip respectively. **Any element
driven by a pin's progress must gate on the same hook**, or it will be left mid-transform (and
possibly at `opacity: 0`) wherever the pin is inactive.

Sections are sized to one screen each. The hero is a 260svh pin holding one screen still while the
video frame opens to full bleed; the rest are `min-h-svh` and vertically centred. The menu overlay is
the strictest case — exactly one screen, `overflow-hidden`, never scrolls — which is why its routes
and their children sit side by side rather than stacked.

The loader ([components/motion/Loader.tsx](components/motion/Loader.tsx)) holds the page until the
webfonts and the hero video are ready, since those are the two assets that arrive visibly late. It is
capped, floored, and skips the video gate on routes that have none.

`ThreadWeave` is the signature: a canvas of braided strands that tighten into a single cord as the
hero scrolls away. Its rAF loop is stopped by an IntersectionObserver when off-screen, and scroll
progress is read off a MotionValue rather than state, so scrolling triggers no React renders.

## Share cards and icons

```bash
EXPORT=true npm run build && npm run og && EXPORT=true npm run build
```

`EXPORT=true` is required: a plain build is a Vercel server build and produces no `out/`, and the
Pages build carries a `/fidar` basePath that a root-served `out/` cannot resolve, so the captures
would come out unstyled. See the note in [next.config.mjs](next.config.mjs).

In PowerShell: `$env:EXPORT="true"; npm run build`.

[scripts/og.mjs](scripts/og.mjs) drives headless Chrome over the static export in `out/`. Each card
is a real 1200x630 capture of that page's own hero, so a card can never drift from the page it links
to — add each new route to `PAGES` as it ships, and to `PageKey` in [lib/seo.ts](lib/seo.ts). The
second build is what copies the fresh PNGs into `out/`.

The favicons (`app/icon.png`, `app/apple-icon.png`, `public/favicon.png`) come from the same run,
rendered from the brand mark's own SVG at the exact size each one needs rather than resampled from a
raster source. Set `CHROME_PATH` if Chrome lives somewhere unusual.

## Deploy

`.github/workflows/deploy.yml` builds with `GITHUB_PAGES=true` and publishes `out/` to GitHub Pages.
That flag switches on the `/fidar` basePath for project-page hosting; any path into `public/` must
go through `asset()` in [lib/asset.ts](lib/asset.ts), because Next only rewrites its own `_next/*`
URLs.

To verify the prefixed build locally:

```bash
GITHUB_PAGES=true npm run build
```

## Demo form

The site is static, so there is no server to post to. [lib/submitDemo.ts](lib/submitDemo.ts) is a
swappable adapter: set `NEXT_PUBLIC_FORM_ENDPOINT` to a Formspree or Web3Forms endpoint and
submissions go there. **No endpoint is configured yet** — until one is, the form composes a
prefilled mail to `connect@fidar.ai` so nothing typed is lost.
