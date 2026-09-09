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

All copy is the client's, kept verbatim. **Prose lives in the component that renders it** — declared
at the top of the file, above the component — so a copy change happens in the file you are already
looking at. There is no content directory and nothing is fetched from one.

The exception is structure rather than prose: [lib/site.ts](lib/site.ts) holds the route tree, the
products, the offices, the socials and the contact address, because the header and the footer build
themselves out of the same nav and duplicating it would only give the site four chances to disagree
with itself about where `/platform` is. It sits beside [lib/seo.ts](lib/seo.ts), which holds the
site name and canonical URL for the same reason.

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
through `@theme inline`. There are **two themes and every surface follows them**. The switch is in
the header; `data-theme` on `<html>` is the source of truth, written before first paint by a blocking
inline script in [app/layout.tsx](app/layout.tsx) so a dark visitor never sees a white frame.

**The site opens dark.** A stored choice always wins, and failing that it is `DEFAULT_THEME` in
[lib/theme.ts](lib/theme.ts) — the OS preference is not consulted, because dark is the state this
design was drawn in. `dark:` in Tailwind is pointed at our own attribute rather than at
`prefers-color-scheme`, for the same reason.

Everything derives from the client's ramp, `--brand-1` … `--brand-5`
(`#8870FF → #E52F75`), composed as `--brand-gradient` and available solid as `--brand` (`#E52F75`).
The five stops are exposed individually because an SVG `<linearGradient>` cannot read a CSS gradient,
only the colours in it.

- **Paper** is the light surface: canvas `#fbfafd`, ink `#0d0b1a`. The neutrals are violet-tinted
  rather than grey, so ink belongs to the gradient's family instead of sitting next to it.
- **`--stage`** (`#0a0612`) is the deep feature surface — the hero, the plane instrument, the
  interior heroes — with its own `--stage-ink` / `--stage-line` tokens beside it. Dark mode's page
  canvas sits deliberately *above* it (`#100a1c`) so those sections keep an edge.
- **`.stage-surface`** is how a section takes it: the stage in dark, plain paper in light.
  `.on-stage` is the older, unconditional form — dark whatever the page is doing — and nothing needs
  it any more.
- **`--room-rgb`, `--room-line`, `--wash-1/2`** are what a feature section lights and rules itself
  with: the ground its scrims fade, the hairline its grids are drawn in, and how much of the ramp
  the room is lit by. All three flip, which is what lets the hero and the instrument keep their
  composition on both surfaces.
- **`--human` and `--agent`** are the ramp's two ends, so the logo, the loader and every gradient on
  the site are visibly one palette. The ramp itself does not change between themes.

A section marked `data-dark-stage` re-themes the header over it: [components/Nav.tsx](components/Nav.tsx)
maps the page tokens onto the stage tokens for as long as the bar is overhead. Which sections carry
it now depends on the theme — in dark it is the hero and the plane instrument; in light it is only
the hero's *video frame*, because the footage is graded for near-black whatever the theme says while
the room around it is not. Note that the header also re-declares `text-ink` on itself — `color`
inherits as a *resolved* value, so a token override alone leaves inherited text painted in the old
palette.

The one thing CSS cannot reach is the WebGL object on the homepage, whose palette is compiled into
materials. It reads the theme in JS and rebuilds. Only three colours change — the panel body, the
neutral ink a resting panel is drawn in, and the ramp stop the live one takes — because everything
in it is a surface being composited rather than light being accumulated, and an ordinary alpha
blend works the same on paper as in the dark. See
[components/home/PlaneStackGL.tsx](components/home/PlaneStackGL.tsx).

The object it replaced was four additively blended wireframe hoops, and additive light on white is
invisible — which is what made the light theme unwinnable for it. Anything new that has to read on
both surfaces should composite, not accumulate.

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
