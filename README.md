# Fidar

Marketing site for Fidar — the cryptographic trust fabric for the agentic enterprise.

Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · `motion` · Lenis. Fully static: every
build is an export into `out/`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export into out/
```

## Content

All copy is the client's, kept verbatim. It lives in [content/](content/) as typed modules so the
components stay free of prose — `content/home.ts` for the homepage, `content/site.ts` for
navigation, offices, socials and the footer.

The client's original mock pages are preserved untouched in [ai-generated/](ai-generated/) as the
source of record. They are outside `app/`, so they never enter the build.

### Site map

Twelve mock pages consolidate to seven routes. Nothing is dropped — the four platform pages become
deep-linkable chapters, and the three Solutions pages become one filterable view.

| Route | Absorbs |
|---|---|
| `/` | `index.html` |
| `/platform` | `platform.html`, `identi5.html`, `agenti5.html`, `authi5.html` (`#identi5`, `#agenti5`, `#authi5`) |
| `/solutions` | `solutions-industry.html`, `solutions-usecase.html`, `solutions-role.html` (`#industry`, `#use-case`, `#role`) |
| `/why-fidar` | `why-fidar.html` |
| `/trust-center` | `trust-center.html` |
| `/company` | `company.html` |
| `/book-a-demo` | `contact.html` |

All seven routes are built. `/platform` carries the three products as deep-linkable chapters
(`#identi5`, `#agenti5`, `#authi5`); `/solutions` carries all three original pages as tab panels
that stay in the DOM — see the note in
[components/solutions/SolutionsBrowser.tsx](components/solutions/SolutionsBrowser.tsx) about why they
are hidden rather than unmounted.

## Design system

Defined once as custom properties in [app/globals.css](app/globals.css) and exposed to Tailwind
through `@theme inline`. The two accent threads — `--human` indigo and `--agent` orange — are the
brand idea, not decoration: they run through the logo, the section rules, the scroll progress bar
and the hero canvas. Each thread has its own value per theme, because the dark-mode pair is tuned to
glow on near-black and goes illegible as text on paper.

Type is Space Grotesk (display), IBM Plex Sans (body) and IBM Plex Mono (labels and counters), all
self-hosted at build time via `next/font/google`.

## Theme

Light and dark are both first-class. Every colour is a token in [app/globals.css](app/globals.css) — light on `:root`, dark on `.dark` — and `next-themes` writes the class onto `<html>` before paint. Nothing outside that file hardcodes a colour, so the two threads, the grain blend mode and the vignette strength all swap with the theme.

The type scale lives in the same file as `--text-hero`, `--text-display`, `--text-head` and `--text-sub`. It is deliberately restrained: every section has to sit inside one viewport without being cut, and an oversized display face is what pushes content off the bottom of the screen first.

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

Sections are sized to one screen each — the hero is exactly `100svh`, and the rest are `min-h-svh` and vertically centred. Pinned sections satisfy this by construction.

`ThreadWeave` is the signature: a canvas of braided strands that tighten into a single cord as the
hero scrolls away. Its rAF loop is stopped by an IntersectionObserver when off-screen, and scroll
progress is read off a MotionValue rather than state, so scrolling triggers no React renders.

## Share cards and icons

```bash
npm run build && npm run og && npm run build
```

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
