// Local GitHub Pages preview (Vercel stays the real deploy): static-exports a temp copy of this checkout and force-pushes it to gh-pages.
// node scripts/deploy-pages.mjs [--dry-run] [--base /fidar] [--remote origin] [--branch gh-pages] [--index] [--keep]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};

function git(cmd, cwd = ROOT, inherit = false) {
  const r = spawnSync("git", cmd, { cwd, encoding: "utf8", stdio: inherit ? "inherit" : "pipe" });
  if (r.status !== 0) throw new Error(`git ${cmd.join(" ")} failed${r.stderr ? `: ${r.stderr.trim()}` : ""}`);
  return (r.stdout ?? "").trim();
}

const remote = opt("remote", "origin");
const branch = opt("branch", "gh-pages");
const remoteUrl = git(["remote", "get-url", remote]);
const [owner, repo] = remoteUrl.replace(/\.git$/, "").split(/[/:]/).slice(-2);
const userSite = repo.toLowerCase() === `${owner.toLowerCase()}.github.io`;
const basePath = opt("base", userSite ? "" : `/${repo}`).replace(/\/$/, "");
const dry = flag("dry-run");
const head = git(["rev-parse", "--short", "HEAD"]);
const ref = git(["rev-parse", "--abbrev-ref", "HEAD"]);
const dirty = git(["status", "--porcelain"]) !== "";

// Next cannot reach packages across drives, so build beside the repo when the temp dir is elsewhere
const sameDrive = path.parse(os.tmpdir()).root.toLowerCase() === path.parse(ROOT).root.toLowerCase();
const stage = fs.mkdtempSync(path.join(sameDrive ? os.tmpdir() : path.dirname(ROOT), `.${repo}-pages-`));
const link = path.join(stage, "node_modules");
const out = path.join(stage, "out");
let linked = false;
let done = false;

function unlinkModules() {
  if (!linked) return;
  try {
    fs.unlinkSync(link);
  } catch {
    fs.rmdirSync(link);
  }
  linked = false;
}

try {
  console.log(`Building ${ref}@${head}${dirty ? " with uncommitted changes" : ""} for ${owner}/${repo}, basePath "${basePath}"`);

  const SKIP = new Set([".git", "node_modules", ".next", "out", ".vercel"]);
  fs.cpSync(ROOT, stage, {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(ROOT, src);
      const top = rel.split(path.sep)[0];
      return !SKIP.has(top) && !top.startsWith(".env") && rel !== path.join("app", "api");
    },
  });
  // a junction, so the copy shares the repo's installed packages
  fs.symlinkSync(path.join(ROOT, "node_modules"), link, "junction");
  linked = true;

  // the same three settings actions/configure-pages injects in nextjs.yml
  fs.renameSync(path.join(stage, "next.config.mjs"), path.join(stage, "next.config.base.mjs"));
  fs.writeFileSync(
    path.join(stage, "next.config.mjs"),
    `import base from "./next.config.base.mjs";\n\nexport default {\n  ...base,\n  output: "export",\n  basePath: ${JSON.stringify(basePath)},\n  images: { ...base.images, unoptimized: true },\n};\n`,
  );

  const build = spawnSync(process.execPath, [path.join(link, "next", "dist", "bin", "next"), "build"], {
    cwd: stage,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  if (build.status !== 0) throw new Error("next build failed");
  unlinkModules();

  const names = fs.readdirSync(path.join(stage, "public")).filter((n) => !n.startsWith("."));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const publicRe = new RegExp("([\"'`(])/(" + names.map(esc).join("|") + ")(?=[/\"'`)?#\\\\\\s])", "g");
  let prefixed = 0;
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html|js|css|txt|json)$/.test(e.name)) {
        const src = fs.readFileSync(p, "utf8");
        let next = basePath ? src.replace(publicRe, `$1${basePath}/$2`) : src;
        // a preview of unreleased work should not be indexed next to fidar.ai
        if (!flag("index") && e.name.endsWith(".html")) next = next.replace("<head>", '<head><meta name="robots" content="noindex, nofollow"/>');
        if (next !== src) {
          fs.writeFileSync(p, next);
          prefixed++;
        }
      }
    }
  };
  walk(out);
  fs.writeFileSync(path.join(out, ".nojekyll"), "");
  console.log(`Rewrote ${prefixed} files for basePath and robots`);

  if (dry) {
    console.log(`Dry run: nothing pushed. The export is in ${out}`);
  } else {
    const who = ["user.name", "user.email"].flatMap((k) => {
      const v = spawnSync("git", ["config", k], { cwd: ROOT, encoding: "utf8" }).stdout.trim();
      return v ? ["-c", `${k}=${v}`] : [];
    });
    git(["init", "-q", "-b", branch], out);
    git(["add", "-A"], out);
    git([...who, "commit", "-q", "-m", `Preview ${ref}@${head}${dirty ? " + uncommitted changes" : ""}`], out);
    git(["push", "--force", remoteUrl, `${branch}:${branch}`], out, true);
    console.log(`Pushed to ${branch}. Pages: https://${owner}.github.io/${userSite ? "" : `${repo}/`}`);
  }
  done = true;
} finally {
  try {
    unlinkModules();
    if (!(dry && done) && !flag("keep")) fs.rmSync(stage, { recursive: true, force: true });
  } catch (e) {
    console.error(`Left the build folder at ${stage}: ${e.message}`);
  }
}
