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

const builtCss = allFiles.filter((file) => file.endsWith(".css")).map(read).join("\n");

/** Bodies of every @media block whose query matches `pattern`, found by matching braces. */
function mediaBodies(css, pattern) {
  return [...css.matchAll(/@media([^{]*)\{/g)].filter((m) => pattern.test(m[1])).map((block) => {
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

test("reduced motion turns off chapter transitions and the intro", () => {
  const reduced = mediaBodies(builtCss, /prefers-reduced-motion:\s*reduce/).join("\n");
  assert.ok(reduced.length > 0, "no prefers-reduced-motion block in built CSS");
  assert.match(reduced, /\.chapter\[data-state/, "reduced-motion block does not cover [data-state] chapters");
  assert.match(reduced, /\.intro\b/, "reduced-motion block does not cover the intro");
});

test("globals.css keeps colours in tokens and uses the heading font variable", () => {
  const source = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8").replace(/%23/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(!/Georgia/.test(source), "globals.css still uses Georgia");
  const rootEnd = source.indexOf("}", source.indexOf(":root"));
  const outside = source.slice(0, source.indexOf(":root")) + source.slice(rootEnd + 1);
  const hex = outside.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
  assert.deepEqual(hex, [], "hex colours outside :root");
});

test("page has a skip link to the projection screen", () => {
  assert.match(html, /<a[^>]*class="skip-link"[^>]*href="#projection-screen"|<a[^>]*href="#projection-screen"[^>]*class="skip-link"/);
  assert.match(html, /id="projection-screen"[^>]*tabindex="-1"|tabindex="-1"[^>]*id="projection-screen"/i);
});

const reelList = [...content.matchAll(/\{\s*key:\s*"(\w+)",\s*number:\s*"(\d+)",\s*label:\s*"([^"]+)"(?:,\s*subtitle:\s*"([^"]+)")?\s*\}/g)]
  .map(([, key, number, label, subtitle]) => ({ key, number, label, subtitle }));

test("chapter labels and reel buttons match the reel list in app/content.ts", () => {
  assert.equal(reelList.length, 7, "could not read 7 reels from app/content.ts");
  const buttons = [...html.matchAll(/<button[^>]*class="reel-control[^"]*"[^>]*>/g)].map(([tag]) => ({
    id: tag.match(/id="reel-([^"]+)"/)?.[1],
    label: tag.match(/aria-label="([^"]+)"/)?.[1],
  }));
  assert.deepEqual(buttons, reelList.map((reel) => ({ id: reel.key, label: `${reel.number} ${reel.label}` })));
  // The chapter rendered into the HTML is the first reel; its label is built from the same entry.
  const label = html.match(/<p class="chapter-label"[^>]*>([\s\S]*?)<\/p>/)?.[1].replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const first = reelList[0];
  assert.equal(label, `${first.number} ${first.label}${first.subtitle ? ` · ${first.subtitle}` : ""}`);
  // The client bundle ships the same list, in the same order, for the other chapters.
  const shipped = [...bundle.matchAll(/key:"(\w+)",number:"(\d+)",label:"([^"]+)"/g)].map(([, key, number, label]) => ({ key, number, label }));
  assert.deepEqual(shipped.slice(0, 7), reelList.map(({ key, number, label }) => ({ key, number, label })));
});

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const hookSource = readFileSync(new URL("../app/useReelTransition.ts", import.meta.url), "utf8");
const msToken = (name) => {
  const match = css.match(new RegExp(`--${name}:\\s*(\\d+)ms`));
  assert.ok(match, `--${name} not found in globals.css as a ms value`);
  return Number(match[1]);
};

test("--dur-exit matches the exit time the hook waits for", () => {
  const exit = msToken("dur-exit");
  const call = pageSource.match(/useReelTransition\((\d+)\)/)?.[1];
  const fallback = hookSource.match(/useReelTransition\(exitMs\s*=\s*(\d+)\)/)?.[1];
  assert.ok(call, "page.tsx does not pass an exit time to useReelTransition");
  assert.equal(Number(call), exit, "page.tsx exit time differs from --dur-exit");
  assert.equal(Number(fallback), exit, "useReelTransition default exit time differs from --dur-exit");
});

test("the longest chapter change finishes within 700ms", () => {
  const maxStep = Number(pageSource.match(/Math\.min\(n,\s*(\d+)\)/)?.[1]);
  assert.ok(maxStep > 0, "stagger cap not found in page.tsx");
  const total = msToken("enter-delay") + maxStep * msToken("stagger") + msToken("dur-enter");
  assert.ok(total <= 700, `longest change is ${total}ms`);
  assert.ok(msToken("dur-exit") <= 700, "exit is longer than 700ms");
});

test("intro overlay and carousel controls are built", () => {
  assert.match(html, /<div class="intro" aria-hidden="true">/, "aria-hidden .intro missing from index.html");
  // Selected Work is not the first chapter, so its controls are in the client bundle.
  for (const name of ["Previous project", "Next project"]) {
    const control = bundle.match(new RegExp(`"aria-controls":"project-carousel","aria-label":"${name}","aria-disabled":`));
    assert.ok(control, `${name} button (with aria-disabled) missing from the bundle`);
  }
  assert.ok(!/"aria-label":"(Previous|Next) project",disabled:/.test(bundle), "carousel buttons use the disabled attribute");
});

test("no animation library dependency", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["gsap", "motion", "framer-motion"]) assert.ok(!(name in deps), `${name} is a dependency`);
});
