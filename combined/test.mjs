// Run after `npm run build`: checks what the deployed site needs for search, sharing and privacy.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log("ok -", name); };

check("dist has the root files", () => {
  for (const file of ["og.png", "favicon.svg", "robots.txt", "sitemap.xml", "index.html", "diagrams.js", "work-index.js", "studio.js"]) {
    assert.ok(existsSync(join("dist", file)), `dist/${file} is missing`);
  }
});

const html = readFileSync("dist/index.html", "utf8");
check("index.html has canonical and og:image", () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/ivaylonanev\.com\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/ivaylonanev\.com\/og\.png">/);
});
check("index.html has content without JavaScript", () => {
  const stage = html.match(/<div id="stage"[^>]*>([\s\S]*?)<\/noscript><\/div>/);
  assert.ok(stage && /<noscript>[\s\S]*<h1>/.test(stage[1]), "#stage needs <noscript> content with an h1");
});
check("vercel.json does not block indexing", () => {
  assert.doesNotMatch(readFileSync("../vercel.json", "utf8"), /noindex/i);
});

// The personal address is never written here; only its SHA-256 is.
const PRIVATE = "d428a617b2752dc1ac6be35eed1c199b7e9a0b9a61b760d762e43bf68cc332ab";
function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}
check("no private address in combined/", () => {
  for (const path of files(".")) {
    if (!/\.(html|js|mjs|ts|tsx|css|json|md|txt|xml|svg)$/.test(path)) continue;
    for (const email of readFileSync(path, "utf8").match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []) {
      assert.notEqual(createHash("sha256").update(email.toLowerCase()).digest("hex"), PRIVATE, `private address in ${path}`);
    }
  }
});

check("every link in src/content.ts ships in the built scripts", () => {
  const content = readFileSync("src/content.ts", "utf8");
  const bundle = readFileSync("dist/diagrams.js", "utf8") + readFileSync("dist/work-index.js", "utf8");
  const urls = [...content.matchAll(/(?:liveUrl|codeUrl|url|linkedin|github):\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(urls.length >= 8, "expected project and contact URLs in content.ts");
  for (const url of urls) assert.ok(bundle.includes(url), `${url} missing from the built scripts`);
});

// ---------- Content and navigation ----------
const text = [...files("dist")].filter((path) => /\.(html|js|css|xml|txt|json|svg)$/.test(path));
check("the removed studies are gone from dist", () => {
  for (const path of text) assert.doesNotMatch(readFileSync(path, "utf8"), /coffee|cinematic/i, path);
  for (const path of files("dist")) assert.doesNotMatch(path, /coffee|cinematic/i);
});
check("seven reels", () => {
  assert.equal((html.match(/class="reel-control"/g) ?? []).length, 7);
});
check("internal links never carry the external ↗", () => {
  const studio = readFileSync("studio.js", "utf8");
  const shown = html.replace(/<noscript>[\s\S]*<\/noscript>/, "");
  for (const source of [shown, studio]) {
    for (const [a] of source.matchAll(/<a\b[^>]*href="#[^"]*"[^>]*>[\s\S]*?<\/a>/g)) assert.ok(!a.includes("↗"), a);
  }
  // The one helper for internal links writes →, the one for external links writes ↗ and opens a new tab.
  assert.match(studio, /const internal = [^\n]*→/);
  assert.match(studio, /const external = [^\n]*target="_blank"[^\n]*↗[^\n]*opens in new tab/);
});

// content.ts is TypeScript; the numbers are read from its built copy in dist/work-index.js.
const site = (() => { const window = {}; new Function("window", readFileSync("dist/work-index.js", "utf8"))(window); return window.workIndex; })();
check("the ledger numbers", () => {
  assert.deepEqual(site.stats.map((s) => s.value), [391, 136, 42, 61, 74, 600]);
  const source = readFileSync("src/content.ts", "utf8");
  const block = source.slice(source.indexOf("export const stats"), source.indexOf("export const aboutStats"));
  assert.equal((block.match(/\/\/ source:/g) ?? []).length, 6, "each figure needs a // source: comment");
});
check("six projects in order, each with a code or links URL", () => {
  assert.deepEqual(site.items.map((p) => p.slug), ["syncflow", "pulse-studio", "six-days", "sales-report", "vintage", "fixes"]);
  const source = readFileSync("src/content.ts", "utf8");
  const starts = site.items.map(({ slug }) => source.indexOf(`slug: "${slug}"`)).sort((x, y) => x - y);
  for (const { slug } of site.items) {
    const start = source.indexOf(`slug: "${slug}"`);
    const end = starts.find((at) => at > start) ?? source.indexOf("export const workItems");
    assert.match(source.slice(start, end), /codeUrl:|links:/, `${slug} needs codeUrl or links`);
  }
});
check("project images exist with their stated size", () => {
  const source = readFileSync("src/content.ts", "utf8");
  for (const [, src, width, height] of source.matchAll(/src: "([^"]+)",\s*width: (\d+),\s*height: (\d+)/g)) {
    const file = readFileSync(join("dist", src));
    // WebP (VP8 / VP8L / VP8X) dimensions.
    const kind = file.toString("ascii", 12, 16);
    const [w, h] = kind === "VP8X" ? [1 + file.readUIntLE(24, 3), 1 + file.readUIntLE(27, 3)]
      : kind === "VP8L" ? [1 + (file.readUInt32LE(21) & 0x3fff), 1 + ((file.readUInt32LE(21) >> 14) & 0x3fff)]
        : [file.readUInt16LE(26) & 0x3fff, file.readUInt16LE(28) & 0x3fff];
    assert.deepEqual([w, h], [+width, +height], src);
  }
  for (const [, tag] of html.matchAll(/(<img\b[^>]*>)/g)) assert.match(tag, /width="\d+"[^>]*height="\d+"/, tag);
});

console.log(`${passed} checks passed`);
