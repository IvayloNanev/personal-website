// Checks the static export in dist/. Run with `npm test` (builds first).
// Browser-level checks (motion, CLS, LCP, axe) live in tests/e2e.mjs.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { gzipSync } from "node:zlib";

const root = new URL("../", import.meta.url).pathname;
const dist = join(root, "dist");
const html = readFileSync(join(dist, "index.html"), "utf8");
const content = readFileSync(join(root, "app/content.ts"), "utf8");
const sourceCss = readFileSync(join(root, "app/globals.css"), "utf8");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const read = (file) => readFileSync(file, "utf8");
const allFiles = walk(dist);
const allText = allFiles.filter((file) => /\.(html|js|txt|css|xml)$/.test(file)).map(read).join("\n");
const builtCss = allFiles.filter((file) => file.endsWith(".css")).map(read).join("\n");
const appSource = walk(join(root, "app")).filter((file) => /\.(tsx?|css|mjs|js)$/.test(file)).map(read).join("\n");
const decode = (text) => text.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/<!-- -->/g, "");
const text = decode(html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

/** Bodies of every block whose prelude matches `pattern` (e.g. @media or @supports), found by matching braces. */
function blockBodies(css, pattern) {
  return [...css.matchAll(/@(?:media|supports)([^{]*)\{/g)]
    .filter((m) => pattern.test(m[1]))
    .map((block) => {
      let depth = 1;
      let i = block.index + block[0].length;
      const start = i;
      for (; i < css.length && depth > 0; i++) {
        if (css[i] === "{") depth++;
        else if (css[i] === "}") depth--;
      }
      return css.slice(start, i);
    });
}

// ---------- SEO ----------

test("page title names Ivaylo and the role", () => {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  assert.equal(decode(title), "Ivaylo Nanev — AI Product Designer & Software Engineer");
});

test("social and SEO tags are present", () => {
  assert.match(html, /<meta name="description" content="[^"]*backend|<meta name="description" content="[^"]*Postgres/);
  assert.match(html, /<meta property="og:title" content="[^"]+"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+"/);
  assert.match(html, /<link rel="icon" href="[^"]+"/);
});

test("robots.txt, sitemap.xml and the Open Graph image are exported", () => {
  assert.ok(existsSync(join(dist, "robots.txt")), "robots.txt missing");
  assert.ok(existsSync(join(dist, "sitemap.xml")), "sitemap.xml missing");
  const ogPath = html.match(/<meta property="og:image" content="https:\/\/[^/"]+(\/[^"?]+)/)?.[1];
  assert.ok(ogPath, "og:image path not found");
  assert.ok(existsSync(join(dist, ogPath)), `${ogPath} missing from dist`);
  assert.ok(statSync(join(dist, ogPath)).size > 5000, "og image is suspiciously small");
});

test("canonical link and sitemap use the same URL", () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const sitemapUrl = read(join(dist, "sitemap.xml")).match(/<loc>([^<]+)<\/loc>/)?.[1];
  assert.ok(canonical, "canonical link missing");
  assert.equal(sitemapUrl, canonical);
});

// ---------- Content rules ----------

test("banned text and removed projects are gone from source and build", () => {
  for (const banned of ["ethannanev@gmail.com", "Starter Project", "Coffee Shop", "GSAP", "Vintage Unit Converter", "vintage-unit-converter", "Hangman"]) {
    assert.ok(!allText.includes(banned), `dist contains "${banned}"`);
    assert.ok(!appSource.includes(banned), `app/ contains "${banned}"`);
  }
});

test("no animation library dependency", () => {
  const pkg = JSON.parse(read(join(root, "package.json")));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["gsap", "motion", "framer-motion", "lenis", "@studio-freight/lenis"]) assert.ok(!(name in deps), `${name} is a dependency`);
});

test("role line and availability line are verbatim", () => {
  assert.ok(text.includes("AI Product Designer & Software Engineer"), "role line missing");
  assert.ok(
    text.includes("Open to AI Product Development, Front-End Engineering, UX / Product Design, and Creative Technology."),
    "availability line missing or changed",
  );
});

test("every stat value in the built HTML equals app/content.ts", () => {
  const statsBlock = content.slice(content.indexOf("stats: ["), content.indexOf("] satisfies Stat[]"));
  const source = [...statsBlock.matchAll(/\{\s*value:\s*(\d+),(?:\s*suffix:\s*"([^"]*)",)?/g)].map(([, value, suffix = ""]) => `${value}${suffix}`);
  const moment = content.match(/moment:\s*\{\s*value:\s*(\d+)/)?.[1];
  assert.equal(source.length, 6, "expected six stats in app/content.ts");
  assert.ok(moment, "Pulse Studio moment value missing from app/content.ts");
  const built = [...html.matchAll(/class="counter" data-value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(built, [...source, moment]);
  // The server-rendered digits already show the final value (no-JS and reduced motion rely on it).
  const shown = [...html.matchAll(/class="counter-live"[^>]*>([^<]+)</g)].map((m) => m[1].replace(/,/g, ""));
  assert.deepEqual(shown, built.map((value) => value.replace("+", "")));
});

test("the 700+ figure does not exceed the documented sum", () => {
  const sum = content.match(/=\s*(\d+), shown as 700\+/)?.[1];
  assert.ok(sum && Number(sum) >= 700, "test sum comment missing or below 700");
});

test("every number in app/content.ts has a source comment nearby", () => {
  const lines = content.split("\n");
  const missing = [];
  lines.forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    const hasNumber = /value:\s*\d/.test(code) || /width:\s*\d|height:\s*\d/.test(code) || /"[^"]*\d[^"]*"/.test(code);
    if (!hasNumber) return;
    const window = lines.slice(Math.max(0, i - 4), i + 1).join("\n");
    if (!window.includes("// source:")) missing.push(`${i + 1}: ${line.trim()}`);
  });
  assert.deepEqual(missing, []);
});

test("all project, fork and contact links are in the page", () => {
  const urls = [...new Set([...content.matchAll(/"(https:\/\/[^"]+)"/g)].map((m) => m[1]))];
  for (const url of [
    "https://syncflow-one.vercel.app",
    "https://github.com/IvayloNanev/syncflow",
    "https://pulse-studio-nyc.vercel.app",
    "https://github.com/IvayloNanev/Pulse-Studio",
    "https://github.com/IvayloNanev/closure-to-reopening-navigator",
    "https://github.com/IvayloNanev/sales-coordinator-project",
    "https://www.linkedin.com/in/dr-ethan-nanev-67620688/",
    "https://github.com/IvayloNanev",
  ]) {
    assert.ok(urls.includes(url), `${url} missing from app/content.ts`);
  }
  for (const url of urls) assert.ok(html.includes(`href="${url}"`), `${url} is not linked in index.html`);
  assert.ok(html.includes('href="mailto:ivaylonanev@pursuit.org"'), "mailto link missing");
  assert.ok(text.includes("ivaylonanev@pursuit.org"), "email not shown as text");
});

// ---------- Structure and accessibility ----------

test("exactly one h1, with the headline", () => {
  const h1s = html.match(/<h1[\s>][\s\S]*?<\/h1>/g) ?? [];
  assert.equal(h1s.length, 1);
  assert.equal(decode(h1s[0].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(), "The whole product. Front to back.");
});

test("skip link targets #main", () => {
  assert.match(html, /<a class="skip-link" href="#main">/);
  assert.match(html, /<main id="main" tabindex="-1">/);
  assert.ok(html.indexOf('class="skip-link"') < html.indexOf("<header"), "skip link is not first");
});

test("landmarks and labelled sections", () => {
  assert.match(html, /<header class="nav">/);
  assert.match(html, /<nav aria-label="[^"]+">/);
  assert.match(html, /<footer class="footer">/);
  const sections = [...html.matchAll(/<section[^>]*>/g)].map((m) => m[0]);
  assert.equal(sections.length, 9, "expected nine sections");
  for (const section of sections) {
    const id = section.match(/aria-labelledby="([^"]+)"/)?.[1];
    assert.ok(id, `${section} has no aria-labelledby`);
    assert.match(html, new RegExp(`id="${id}"`), `aria-labelledby target #${id} missing`);
  }
});

test("diagrams are labelled images with a text list beside them", () => {
  const svgs = [...html.matchAll(/<svg[^>]*role="img"[^>]*aria-labelledby="([^"]+)"[^>]*>/g)];
  assert.equal(svgs.length, 2);
  for (const [, ids] of svgs) for (const id of ids.split(" ")) assert.match(html, new RegExp(`<(title|desc) id="${id}"`));
  const lists = [...html.matchAll(/<ol class="diagram-steps">([\s\S]*?)<\/ol>/g)].map((m) => (m[1].match(/<li /g) ?? []).length);
  assert.deepEqual(lists, [6, 4]);
});

test("the SyncFlow screenshot is sized, lazy and described", () => {
  const img = html.match(/<img[^>]*syncflow-case-review[^>]*>/)?.[0] ?? "";
  for (const attr of [/width="1600"/, /height="867"/, /loading="lazy"/, /decoding="async"/, /srcSet="[^"]*800w[^"]*1600w"|srcset="[^"]*800w[^"]*1600w"/, /alt="SyncFlow case review screen with synthetic case data"/]) {
    assert.match(img, attr);
  }
  assert.ok(existsSync(join(dist, "work/syncflow-case-review.webp")) && existsSync(join(dist, "work/syncflow-case-review-800.webp")));
  assert.ok(statSync(join(dist, "work/syncflow-case-review.webp")).size <= 250 * 1024, "1600w screenshot over 250KB");
});

// ---------- Design system and motion ----------

test("only Inter is shipped, and 400 and 700 are preloaded", () => {
  const fonts = readdirSync(join(root, "public/fonts")).sort();
  assert.deepEqual(fonts, ["inter-latin-400-normal.woff2", "inter-latin-600-normal.woff2", "inter-latin-700-normal.woff2"]);
  for (const weight of [400, 700]) assert.match(html, new RegExp(`<link rel="preload" href="/fonts/inter-latin-${weight}-normal.woff2" as="font"`));
  assert.ok(!/Outfit|Playfair/.test(sourceCss + allText), "old fonts still referenced");
});

test("hex colours only appear in :root", () => {
  const source = sourceCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const rootStart = source.indexOf(":root");
  const rootEnd = source.indexOf("}", rootStart);
  const outside = source.slice(0, rootStart) + source.slice(rootEnd + 1);
  assert.deepEqual(outside.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [], [], "hex colours outside :root");
});

test("reveal styles only apply under html.js, and scroll-driven ones only under @supports", () => {
  const reveals = [...builtCss.matchAll(/([^{}]*\[data-reveal[^{}]*)\{([^}]*opacity:0[^}]*)\}/g)].map((m) => m[1].trim());
  assert.ok(reveals.length > 0, "no hidden reveal rule found");
  for (const selector of reveals) assert.match(selector, /html\.js/, `${selector} hides content without html.js`);
  const supports = blockBodies(builtCss, /animation-timeline:\s*view\(\)/).join("\n");
  assert.match(supports, /animation-timeline:\s*view\(\)/, "no scroll-driven reveal inside @supports");
  const outside = builtCss.replace(supports, "").replace(/@supports\s*\(animation-timeline:\s*view\(\)\)/g, "");
  assert.ok(!/animation-timeline/.test(outside), "animation-timeline used outside @supports");
  assert.match(html, /<script>[^<]*prefers-reduced-motion[^<]*classList\.add\("js"\)/, "inline motion script missing from <head>");
});

test("reduced motion covers reveals, counters and diagrams", () => {
  const reduced = blockBodies(builtCss, /prefers-reduced-motion:\s*reduce/).join("\n");
  assert.ok(reduced.length > 0, "no prefers-reduced-motion block in built CSS");
  assert.match(reduced, /\[data-reveal\]/, "reduced-motion block does not cover [data-reveal]");
  assert.match(reduced, /\.counter/, "reduced-motion block does not cover .counter");
  assert.match(reduced, /\.diagram/, "reduced-motion block does not cover .diagram");
});

test("total JavaScript stays within budget (gzip)", () => {
  const total = allFiles.filter((file) => file.endsWith(".js")).reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0);
  assert.ok(total <= 205_000, `JS is ${total} bytes gzipped (budget 205,000)`);
});
