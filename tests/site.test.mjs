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

const projectTitles = ["SyncFlow", "Pulse Studio", "Six Days", "Sales Report Assistant", "Vintage Unit Converter"];
const liveUrls = ["https://syncflow-one.vercel.app", "https://pulse-studio-nyc.vercel.app"];
const codeUrls = [
  "https://github.com/IvayloNanev/syncflow",
  "https://github.com/IvayloNanev/Pulse-Studio",
  "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  "https://github.com/IvayloNanev/sales-coordinator-project",
  "https://github.com/IvayloNanev/vintage-unit-converter",
];

test("project titles appear in the built bundle in the expected order", () => {
  const found = [...bundle.matchAll(/title:"([^"]+)"/g)].map((match) => match[1]).filter((title) => projectTitles.includes(title));
  assert.deepEqual(found, projectTitles);
});

test("canonical link and sitemap use the same URL", () => {
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const sitemapUrl = read(join(dist, "sitemap.xml")).match(/<loc>([^<]+)<\/loc>/)?.[1];
  assert.ok(canonical, "canonical link missing");
  assert.equal(sitemapUrl, canonical);
});

test("contact email, live demo links and every project code link are in the bundle", () => {
  assert.ok(bundle.includes("ivaylonanev@pursuit.org"), "contact email missing");
  for (const url of liveUrls) assert.ok(bundle.includes(url), `${url} missing`);
  for (const url of codeUrls) assert.ok(bundle.includes(url), `${url} missing`);
  const sourceCodeUrls = [...content.matchAll(/codeUrl:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(sourceCodeUrls, codeUrls, "app/content.ts codeUrls differ from the expected list");
});

test("reel state is exposed to assistive technology", () => {
  assert.ok(allText.includes("aria-current"), "aria-current missing from dist");
  assert.ok(allText.includes("aria-live"), "aria-live missing from dist");
  assert.match(html, /aria-current="true"/);
  assert.match(html, /aria-live="polite"/);
});

test("contact list stays visible on narrow screens", () => {
  const css = allFiles.filter((file) => file.endsWith(".css")).map(read).join("\n");
  const blocks = [...css.matchAll(/@media[^{]*max-width:\s*900px[^{]*\{/g)];
  assert.ok(blocks.length > 0, "no max-width:900px media query in built CSS");
  for (const block of blocks) {
    // Take the media block body by matching braces.
    let depth = 1;
    let i = block.index + block[0].length;
    const startBody = i;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
    }
    const body = css.slice(startBody, i).replace(/\s+/g, "");
    assert.ok(!body.includes(".contact-list{display:none"), "900px media query hides .contact-list");
  }
});

function walkSource(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walkSource(path) : [path];
  });
}

test("old template text and removed content are gone", () => {
  const appDir = new URL("../app/", import.meta.url).pathname;
  const appSource = walkSource(appDir).filter((file) => /\.(tsx?|css|mjs|js)$/.test(file)).map(read).join("\n");
  assert.ok(!appSource.includes("GSAP"), "app/ source still mentions GSAP");
  for (const banned of ["ethannanev@gmail.com", "Starter Project", "GSAP", "Coffee Shop"]) {
    assert.ok(!allText.includes(banned), `dist still contains "${banned}"`);
  }
});
