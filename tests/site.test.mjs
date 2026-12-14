// Checks the static export in dist/. Run with `npm test` (builds first).
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const dist = new URL("../dist/", import.meta.url).pathname;
const html = readFileSync(join(dist, "index.html"), "utf8");
const content = readFileSync(new URL("../app/content.ts", import.meta.url), "utf8");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const allFiles = walk(dist);
const read = (file) => readFileSync(file, "utf8");
const bundle = allFiles.filter((file) => file.endsWith(".js")).map(read).join("\n") + html;
const allText = allFiles.filter((file) => /\.(html|js|txt|css|xml)$/.test(file)).map(read).join("\n");

test("page has a descriptive title", () => {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  assert.match(title, /Ivaylo Nanev/);
});

test("social and SEO tags are present", () => {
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
});

test("every reel button has an accessible name", () => {
  const buttons = html.match(/<button[^>]*class="reel-control[^"]*"[^>]*>/g) ?? [];
  assert.equal(buttons.length, 7);
  for (const button of buttons) assert.match(button, /aria-label="[^"]+"/);
});

test("contact email and every project code link are in the bundle", () => {
  assert.ok(bundle.includes("ivaylonanev@pursuit.org"), "contact email missing");
  const codeUrls = [...content.matchAll(/codeUrl:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(codeUrls.length, 5);
  for (const url of codeUrls) assert.ok(bundle.includes(url), `${url} missing`);
});

test("old template text and removed content are gone", () => {
  for (const banned of ["ethannanev@gmail.com", "Starter Project", "GSAP", "Coffee Shop"]) {
    assert.ok(!allText.includes(banned), `dist still contains "${banned}"`);
  }
});
