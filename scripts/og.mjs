import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OG_DIR = path.join(ROOT, "public", "og");
const PORT = 4601;
const NEXT_PORT = 4602;

/** Card size social platforms expect, and the desktop stage it is scaled from. */
const CARD_W = 1200;
const CARD_H = 630;
const STAGE_W = 1440;
const STAGE_H = Math.round((CARD_H * STAGE_W) / CARD_W); // 756

/** Only shipped routes. Add each new page here as it lands. */
const PAGES = [
  {
    key: "home",
    card: {
      eyebrow: "The cryptographic trust fabric",
      title: "Trust every identity.",
      accent: "Govern every action.",
      sub: "Human identity, customer authentication, Zero Trust access and AI agent governance on one cryptographic core.",
    },
  },
  { key: "platform", route: "/platform/" },
  { key: "solutions", route: "/solutions/" },
  { key: "why-fidar", route: "/why-fidar/" },
  { key: "trust-center", route: "/trust-center/" },
  { key: "company", route: "/company/" },
  {
    key: "book-a-demo",
    card: {
      eyebrow: "Book a demo",
      title: "See the trust fabric",
      accent: "in action.",
      sub: "A walkthrough of Veri5, Identi5, Gatei5 and Agenti5, tailored to your industry and stack.",
    },
  },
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

// harness pages live in memory; everything else is proxied to `next start`, so both share one origin
const harnesses = new Map();

function startNext() {
  const child = spawn(process.execPath, [path.join(ROOT, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(NEXT_PORT)], {
    cwd: ROOT,
    stdio: "ignore",
    windowsHide: true,
  });
  return child;
}

async function waitFor(url, ms = 30_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const ok = await new Promise((resolve) => {
      http.get(url, (res) => { res.resume(); resolve(res.statusCode < 500); }).on("error", () => resolve(false));
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`next start did not answer on ${url}`);
}

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const pathname = req.url.split("?")[0];
      if (harnesses.has(pathname)) {
        res.writeHead(200, { "content-type": "text/html" });
        return res.end(harnesses.get(pathname));
      }
      const upstream = http.request(
        { host: "127.0.0.1", port: NEXT_PORT, path: req.url, method: req.method, headers: req.headers },
        (up) => {
          res.writeHead(up.statusCode, up.headers);
          up.pipe(res);
        },
      );
      upstream.on("error", () => {
        res.writeHead(502);
        res.end("upstream error");
      });
      req.pipe(upstream);
    });
    server.listen(PORT, () => resolve(server));
  });
}

// the site reads this key (lib/theme.ts) and stamps the theme on <html data-theme>
const THEME_KEY = "fidar-theme";

const HARNESS = (route) => `<!doctype html><meta charset="utf-8">
<style>
html,body{margin:0;width:${CARD_W}px;height:${CARD_H}px;overflow:hidden;background:#100a1c}
#f{width:${STAGE_W}px;height:${STAGE_H}px;border:0;display:block;
  transform:scale(${CARD_W / STAGE_W});transform-origin:top left}
#mark{position:absolute;right:56px;top:40px;z-index:9;pointer-events:none;opacity:.7}
#mark img{height:22px;width:auto;display:block}
</style>
<script>try { localStorage.setItem('${THEME_KEY}', 'dark'); } catch (e) {}</script>
<iframe id="f" src="${route}"></iframe>
<div id="mark"><img src="/fidar-white.png" alt=""></div>
<script>
document.getElementById('f').onload = () => {
  const d = document.getElementById('f').contentDocument;
  d.documentElement.dataset.theme = 'dark';
  const css = d.createElement('style');
  css.textContent = \`
    header { display: none !important; }
    /* the scroll-progress hairline would sit on the card's top edge */
    div[class*="z-[70]"] { display: none !important; }
    footer { display: none !important; }
    body { overflow: hidden !important; }
  \`;
  d.head.appendChild(css);
};
</script>`;

// a plain branded card for pages whose hero does not survive the crop; `head` carries the site's own CSS and fonts
const CARD = ({ eyebrow, title, accent, sub }, { head, htmlClass }) => `<!doctype html>
<html class="${htmlClass}" data-theme="dark"><head><meta charset="utf-8">${head}
<style>
html,body{margin:0;width:${CARD_W}px;height:${CARD_H}px;overflow:hidden;background:#100a1c !important}
.card{position:relative;box-sizing:border-box;width:${CARD_W}px;height:${CARD_H}px;padding:64px 72px;
  display:flex;flex-direction:column;color:#f6f4fb;font-family:var(--font-inter),system-ui,sans-serif;
  background:radial-gradient(760px 520px at 88% -8%,rgba(169,92,255,.34),transparent 64%),
    radial-gradient(620px 460px at -6% 112%,rgba(229,47,117,.26),transparent 62%),#100a1c}
.grid{position:absolute;inset:0;opacity:.09;
  background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);
  background-size:64px 64px;mask-image:radial-gradient(70% 80% at 80% 30%,#000,transparent 75%)}
.logo{position:relative;height:30px;width:auto;align-self:flex-start}
.body{position:relative;margin-top:auto}
.eyebrow{display:flex;align-items:center;gap:12px;font:500 15px/1 var(--font-jetbrains),ui-monospace,monospace;
  letter-spacing:.22em;text-transform:uppercase;color:rgba(246,244,251,.62)}
.dot{width:8px;height:8px;border-radius:50%;background:linear-gradient(90deg,#8870ff,#e52f75)}
h1{margin:26px 0 0;font-weight:500;font-size:76px;line-height:1.02;letter-spacing:-.045em}
.accent{display:inline-block;background:linear-gradient(90deg,#8870ff,#a95cff 27%,#d34deb 58%,#e43cbb 82%,#e52f75);
  -webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:.08em}
p{margin:24px 0 0;max-width:760px;font-size:24px;line-height:1.45;color:rgba(246,244,251,.66)}
.foot{position:relative;margin-top:44px;padding-top:24px;border-top:1px solid rgba(255,255,255,.12);
  display:flex;justify-content:space-between;font:500 14px/1 var(--font-jetbrains),ui-monospace,monospace;
  letter-spacing:.2em;text-transform:uppercase;color:rgba(246,244,251,.5)}
</style></head>
<body><div class="card"><div class="grid"></div>
<img class="logo" src="/fidar-white.png" alt="">
<div class="body">
  <div class="eyebrow"><span class="dot"></span>${eyebrow}</div>
  <h1>${title}<br><span class="accent">${accent}</span></h1>
  <p>${sub}</p>
</div>
<div class="foot"><span>Veri5 · Identi5 · Gatei5 · Agenti5</span><span>fidar.ai</span></div>
</div></body></html>`;

async function siteHead() {
  const html = await new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${NEXT_PORT}/`, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve(body));
    }).on("error", reject);
  });
  const links = html.match(/<link[^>]+rel="(?:stylesheet|preload)"[^>]*>/g) ?? [];
  const htmlClass = html.match(/<html[^>]*class="([^"]*)"/)?.[1] ?? "";
  return { head: links.filter((l) => /stylesheet|font/.test(l)).join(""), htmlClass };
}

function shoot(chrome, url, outFile, width, height) {
  return new Promise((resolve, reject) => {
    const child = execFile(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-prefers-reduced-motion",
        "--force-color-profile=srgb",
        "--virtual-time-budget=9000",
        "--default-background-color=00000000",
        "--no-first-run",
        "--no-default-browser-check",
        "--mute-audio",
        `--window-size=${width},${height}`,
        `--screenshot=${outFile}`,
        url,
      ],
      { timeout: 90_000, windowsHide: true },
      () => {
        if (fs.existsSync(outFile)) resolve();
        else reject(new Error(`Chrome wrote nothing for ${url}`));
      },
    );
    child.on("error", reject);
  });
}

async function main() {
  if (!fs.existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    throw new Error("No production build. Run `npm run build` first.");
  }
  const chrome = findChrome();
  console.log(`chrome: ${chrome}`);

  fs.mkdirSync(OG_DIR, { recursive: true });
  const next = startNext();
  const server = await serve();

  try {
    await waitFor(`http://127.0.0.1:${NEXT_PORT}/`);
    const site = await siteHead();

    // harness pages have to be same-origin to reach into the iframe
    for (const { key, route, card } of PAGES) {
      harnesses.set(`/__og-${key}.html`, card ? CARD(card, site) : HARNESS(route));
      const dest = path.join(OG_DIR, `${key}.png`);
      await shoot(chrome, `http://localhost:${PORT}/__og-${key}.html`, dest, CARD_W, CARD_H);
      console.log(`og   ${key.padEnd(12)} -> public/og/${key}.png`);
    }
  } finally {
    server.close();
    next.kill();
  }

  console.log("\nDone. Run `npm run build` again so the new files are served.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
