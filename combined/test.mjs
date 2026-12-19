// Run after `npm run build`: checks what the deployed site needs for search, sharing and privacy.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log("ok -", name); };

check("dist has the root files", () => {
  for (const file of ["og.png", "favicon.svg", "robots.txt", "sitemap.xml", "index.html", "diagrams.js"]) {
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

check("every project link in src/content.ts ships in dist/diagrams.js", () => {
  const content = readFileSync("src/content.ts", "utf8");
  const bundle = readFileSync("dist/diagrams.js", "utf8");
  const urls = [...content.matchAll(/(?:liveUrl|codeUrl|url):\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(urls.length >= 6, "expected project URLs in content.ts");
  for (const url of urls) assert.ok(bundle.includes(url), `${url} missing from dist/diagrams.js`);
});

console.log(`${passed} checks passed`);
