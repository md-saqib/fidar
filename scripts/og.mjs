/**
 * Generates the social share cards and the favicons.
 *
 *   node scripts/og.mjs        (or: npm run og)
 *
 * Each card is a real 1200x630 capture of that page's own hero, taken from the
 * static export in `out/`, so the card can never drift from the page it links
 * to. Re-run after `npm run build` whenever hero copy or art changes, then
 * build once more so the fresh PNGs are copied into `out/`.
 *
 * Chrome is driven through its headless screenshot flag rather than a headless
 * browser dependency; set CHROME_PATH if it lives somewhere unusual.
 *
 * Unlike the sister site, the icons here are rendered from the brand mark's
 * own SVG rather than resampled from a source PNG — Fidar has no raster
 * artwork, and the mark is vector to begin with, so there is nothing to lose
 * by drawing it at the exact size each icon needs.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "out");
const OG_DIR = path.join(ROOT, "public", "og");
const APP_DIR = path.join(ROOT, "app");
const PORT = 4601;

/** Card size social platforms expect, and the desktop stage it is scaled from. */
const CARD_W = 1200;
const CARD_H = 630;
const STAGE_W = 1440;
const STAGE_H = Math.round((CARD_H * STAGE_W) / CARD_W); // 756

/** Only shipped routes. Add each new page here as it lands. */
const PAGES = [
  { key: "home", route: "/" },
  { key: "platform", route: "/platform/" },
  { key: "solutions", route: "/solutions/" },
  { key: "why-fidar", route: "/why-fidar/" },
  { key: "trust-center", route: "/trust-center/" },
  { key: "company", route: "/company/" },
  { key: "book-a-demo", route: "/book-a-demo/" },
];

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

function findChrome() {
  const hit = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
  if (!hit) {
    throw new Error(
      `No Chrome found. Set CHROME_PATH to a Chrome or Edge binary.\nLooked in:\n  ${CHROME_CANDIDATES.join("\n  ")}`,
    );
  }
  return hit;
}

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain",
};

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const pathname = decodeURIComponent(req.url.split("?")[0]);
      let file = path.join(root, pathname);
      try {
        if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
      } catch {
        if (!fs.existsSync(file)) {
          res.writeHead(404);
          return res.end("not found");
        }
      }
      fs.readFile(file, (err, data) => {
        if (err) {
          res.writeHead(404);
          return res.end("not found");
        }
        res.writeHead(200, {
          "content-type": MIME[path.extname(file)] ?? "application/octet-stream",
        });
        res.end(data);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

/** The brand mark, matching components/Logo.tsx. */
const MARK = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="24" y2="24">
    <stop offset="0" stop-color="#7274F4"/><stop offset="1" stop-color="#FF9257"/>
  </linearGradient></defs>
  <path d="M4 6 Q12 2 20 6 Q22 12 20 18 Q12 22 4 18 Q2 12 4 6Z" stroke="url(#g)" stroke-width="1.6"/>
  <circle cx="12" cy="12" r="2.4" fill="url(#g)"/>
</svg>`;

/**
 * Reframes a live page into a 1200x630 card.
 *
 * The hero is already exactly one viewport tall, so the stage needs no
 * re-centring — rendering at a real desktop width and scaling the whole frame
 * down is enough. Laying the page out at 1200px instead would reflow the
 * headline, which is sized in vw.
 */
const HARNESS = (route) => `<!doctype html><meta charset="utf-8">
<style>
html,body{margin:0;width:${CARD_W}px;height:${CARD_H}px;overflow:hidden;background:#07090f}
#f{width:${STAGE_W}px;height:${STAGE_H}px;border:0;display:block;
  transform:scale(${CARD_W / STAGE_W});transform-origin:top left}
/* The lockup lives out here, not inside the page: anything appended to the
   app's own <body> gets discarded when React hydrates over it. */
#mark{position:absolute;right:56px;top:40px;z-index:9;display:flex;
  align-items:center;gap:12px;pointer-events:none}
#mark svg{height:26px;width:26px;display:block}
#mark span{font:500 13px/1 ui-monospace,SFMono-Regular,Menlo,monospace;
  letter-spacing:.22em;text-transform:uppercase;color:rgba(244,246,251,.45)}
</style>
<iframe id="f" src="${route}"></iframe>
<div id="mark">${MARK}<span>fidar.ai</span></div>
<script>
try { localStorage.setItem('theme', 'dark'); } catch (e) {}
document.getElementById('f').onload = () => {
  const d = document.getElementById('f').contentDocument;
  d.documentElement.classList.add('dark');
  d.documentElement.classList.remove('light');
  const css = d.createElement('style');
  css.textContent = \`
    /* Only chrome comes off. The hero is sized in svh and its type in vw, so
       imposing a height or a width on the section would reflow it. */
    header { display: none !important; }
    /* the scroll-progress hairline would sit on the card's top edge */
    div[class*="z-[70]"] { display: none !important; }
    /* The home hero is exactly one viewport, so nothing follows it inside
       the card anyway. On the interior pages the hero is shorter, and
       letting the next section show fills the frame instead of leaving a
       band of empty canvas along the bottom. */
    footer { display: none !important; }
    body { overflow: hidden !important; }
  \`;
  d.head.appendChild(css);
};
</script>`;

/**
 * The tab icon: the brand mark on the dark canvas, drawn at the exact size the
 * browser asks for. An Apple touch icon is composited onto white if it is
 * transparent, so the tile is painted rather than left clear.
 */
const ICON_HTML = (size) => `<!doctype html><meta charset="utf-8">
<style>
html,body{margin:0;width:${size}px;height:${size}px;background:transparent}
.tile{width:${size}px;height:${size}px;background:#07090f;
  border-radius:${Math.round(size * 0.22)}px;display:flex;
  align-items:center;justify-content:center}
svg{width:${Math.round(size * 0.62)}px;height:${Math.round(size * 0.62)}px;display:block}
</style>
<div class="tile">${MARK}</div>`;

/**
 * Must stay async: the page being captured is served by the HTTP server in
 * this same process, so a blocking spawn would deadlock — Chrome waiting on a
 * request that Node cannot answer until Chrome exits.
 */
function shoot(chrome, url, outFile, width, height) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        // settles every entrance animation before the shutter, so the card is
        // the page at rest rather than mid-reveal
        "--force-prefers-reduced-motion",
        "--force-color-profile=srgb",
        "--virtual-time-budget=9000",
        "--default-background-color=00000000",
        // Deliberately no --user-data-dir: a brand-new profile makes headless
        // Chrome hang on first-run setup, so these reuse the default one.
        "--no-first-run",
        "--no-default-browser-check",
        "--mute-audio",
        `--window-size=${width},${height}`,
        `--screenshot=${outFile}`,
        url,
      ],
      { timeout: 90_000, windowsHide: true },
      () => {
        // Chrome's exit code is unreliable in headless screenshot mode; the
        // file landing on disk is the only signal that matters.
        if (fs.existsSync(outFile)) resolve();
        else reject(new Error(`Chrome wrote nothing for ${url}`));
      },
    );
    child.on("error", reject);
  });
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    throw new Error("No out/ directory. Run `npm run build` first.");
  }
  const chrome = findChrome();
  console.log(`chrome: ${chrome}`);

  fs.mkdirSync(OG_DIR, { recursive: true });
  const server = await serve(OUT_DIR);

  try {
    // harness pages have to be same-origin to reach into the iframe
    for (const { key, route } of PAGES) {
      const harness = path.join(OUT_DIR, `__og-${key}.html`);
      fs.writeFileSync(harness, HARNESS(route));
      const dest = path.join(OG_DIR, `${key}.png`);
      await shoot(chrome, `http://localhost:${PORT}/__og-${key}.html`, dest, CARD_W, CARD_H);
      fs.rmSync(harness);
      console.log(`og   ${key.padEnd(12)} -> public/og/${key}.png`);
    }

    for (const [size, dest] of [
      [512, path.join(APP_DIR, "icon.png")],
      [180, path.join(APP_DIR, "apple-icon.png")],
      [512, path.join(ROOT, "public", "favicon.png")],
    ]) {
      const harness = path.join(OUT_DIR, `__icon-${size}-${path.basename(dest)}.html`);
      fs.writeFileSync(harness, ICON_HTML(size));
      await shoot(chrome, `http://localhost:${PORT}/${path.basename(harness)}`, dest, size, size);
      fs.rmSync(harness);
      console.log(`icon ${String(size).padEnd(12)} -> ${path.relative(ROOT, dest)}`);
    }
  } finally {
    server.close();
  }

  console.log("\nDone. Run `npm run build` again so the new files land in out/.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
