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

const projectTitles = ["SyncFlow", "Pulse Studio", "Six Days", "Sales Report Assistant"];
const liveUrls = ["https://syncflow-one.vercel.app", "https://pulse-studio-nyc.vercel.app"];
const codeUrls = [
  "https://github.com/IvayloNanev/syncflow",
  "https://github.com/IvayloNanev/Pulse-Studio",
  "https://github.com/IvayloNanev/closure-to-reopening-navigator",
  "https://github.com/IvayloNanev/sales-coordinator-project",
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

// The personal address is assembled here so it never appears literally in the repository.
const personalEmail = ["ethannanev", "gmail.com"].join("@");
const banned = [personalEmail, "Vintage Unit Converter", "Hangman", "66 functions", "median about six days", "GSAP", "Starter Project", "Coffee Shop"];
const appDir = new URL("../app/", import.meta.url).pathname;
const appSource = walkSource(appDir).filter((file) => /\.(tsx?|css|mjs|js)$/.test(file)).map(read).join("\n");

test("old template text, removed projects and retired claims are gone", () => {
  for (const phrase of banned) {
    assert.ok(!allText.includes(phrase), `dist still contains "${phrase}"`);
    assert.ok(!appSource.includes(phrase), `app/ source still contains "${phrase}"`);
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
  for (const name of ["gear", "stratum", "ink-counter", "plate"]) {
    assert.match(reduced, new RegExp(`\\.${name}(?![\\w-])`), `reduced-motion block does not cover .${name}`);
  }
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
const sharedSource = readFileSync(new URL("../app/chapters/shared.tsx", import.meta.url), "utf8");
const stepperSource = readFileSync(new URL("../app/motion/useStepper.ts", import.meta.url), "utf8");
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
  const maxStep = Number(sharedSource.match(/Math\.min\(n,\s*(\d+)\)/)?.[1]);
  assert.ok(maxStep > 0, "stagger cap not found in app/chapters/shared.tsx");
  const total = msToken("enter-delay") + maxStep * msToken("stagger") + msToken("dur-enter");
  assert.ok(total <= 700, `longest change is ${total}ms`);
  assert.ok(msToken("dur-exit") <= 700, "exit is longer than 700ms");
});

test("intro overlay, next-reel button and diagram step controls are built", () => {
  assert.match(html, /<div class="intro" aria-hidden="true">/, "aria-hidden .intro missing from index.html");
  assert.match(html, /class="next-reel"[^>]*>Next: <!-- -->Proof/, "Next: button missing from the first chapter");
  assert.ok(bundle.includes("Back to start"), "last reel's Back to start button missing");
  // SyncFlow and Pulse Studio are not the first chapter, so their controls are in the client bundle.
  for (const name of ["Previous step", "Next step"]) {
    assert.match(bundle, new RegExp(`"aria-label":"${name}","aria-disabled":`), `${name} button (with aria-disabled) missing from the bundle`);
  }
  assert.ok(!/"aria-label":"(Previous|Next) step",disabled:/.test(bundle), "step buttons use the disabled attribute");
});

test("diagrams are hidden from assistive technology; the step list carries their content once", () => {
  // Step titles were read three times (svg desc, step row, list); now the svg is aria-hidden with a
  // one-sentence visually hidden caption, and only the step row marks the current step.
  for (const name of ["GearTrain", "Section"]) {
    const source = readFileSync(new URL(`../app/diagrams/${name}.tsx`, import.meta.url), "utf8");
    assert.match(source, /<svg[^>]*aria-hidden="true"/, `${name} svg is not aria-hidden`);
    assert.ok(!/role="img"|<desc/.test(source), `${name} svg still exposes role="img" or <desc>`);
    assert.match(source, /className="visually-hidden"/, `${name} has no visually hidden caption`);
  }
  const list = sharedSource.slice(sharedSource.indexOf('<ol className="step-list">'));
  assert.ok(!list.includes("aria-current"), "step list items still carry aria-current");
});

test("frame keeps its marginalia, frame counter and original hint beside the Next button", () => {
  assert.match(html, /class="codex-note note-a"/, "note-a missing");
  assert.match(html, /class="codex-note note-b">studio del moto</, "note-b missing");
  assert.match(html, /class="frame-foot"><button type="button" class="next-reel"[\s\S]*?<p class="frame-counter">/, "Next button and frame counter missing from .frame-foot");
  assert.match(html, /Folio <!-- -->01<!-- --> · Study <!-- -->01/, "frame counter text missing");
  assert.match(html, /Select a mechanism or use arrow keys/, "bottom-bar hint missing");
  assert.match(pageSource, /classList\.contains\("next-reel"\)/, "arrow keys do not work after clicking Next");
});

test("auto-play is not paused by hover", () => {
  assert.ok(!stepperSource.includes("pointerenter"), "useStepper pauses on pointerenter");
  assert.match(stepperSource, /addEventListener\("pointerdown", pause\)/);
});

const stats = [...content.matchAll(/\{\s*value:\s*(\d+),(?:\s*suffix:\s*"([^"]*)",)?\s*label:\s*"([^"]+)"\s*\}/g)].map(([, value, suffix, label]) => ({ value: Number(value), suffix: suffix ?? "", label }));

test("every Proof number has a source comment and ships in the bundle", () => {
  assert.equal(stats.length, 6, "could not read six stats from app/content.ts");
  const block = content.slice(content.indexOf("export const stats"), content.indexOf("export const statsNote"));
  assert.equal((block.match(/\/\/ source:/g) ?? []).length, 6, "each stat needs its own // source: comment");
  assert.deepEqual(stats.map((s) => s.label), ["Commits", "Merged pull requests", "Postgres tables", "Row-level security policies", "SQL functions", "Automated tests"]);
  // Verified totals: merges across all four projects (61 + 67 + 0 + 8); tests are test cases only (367 + 194 + 38 + 34 = 633).
  assert.deepEqual(stats.map((s) => `${s.value}${s.suffix}`), ["391", "136", "42", "61", "74", "600+"]);
  assert.match(content, /plus 214 database assertions \(pgTAP\)/, "the pgTAP assertions are not named in the footnote");
  for (const { value, suffix, label } of stats) {
    const shipped = bundle.match(new RegExp(`value:(\\d+),(?:suffix:"([^"]*)",)?label:"${label}"`));
    assert.ok(shipped, `${label} missing from the bundle`);
    assert.equal(Number(shipped[1]), value, `${label}: bundle and app/content.ts differ`);
    assert.equal(shipped[2] ?? "", suffix, `${label}: suffix differs`);
  }
});

test("diagram timing: auto-play waits for the chapter and never outruns the ink", () => {
  const interval = Number(stepperSource.match(/STEP_INTERVAL_MS\s*=\s*(\d+)/)?.[1]);
  const settled = Number(stepperSource.match(/CHAPTER_SETTLED_MS\s*=\s*(\d+)/)?.[1]);
  assert.ok(interval >= msToken("dur-ink"), `step interval ${interval}ms is shorter than --dur-ink`);
  assert.equal(settled, msToken("beat"), "CHAPTER_SETTLED_MS differs from --beat");
  // The chapter itself has settled (enter delay + enter) before the first step lights.
  assert.ok(settled >= msToken("enter-delay") + msToken("dur-enter"), "diagrams start before the chapter has settled");
});

test("the stepper reads the reduced-motion preference", () => {
  assert.match(stepperSource, /matchMedia\(REDUCED_QUERY\)/, "useStepper does not call matchMedia");
  assert.match(stepperSource, /\(prefers-reduced-motion: reduce\)/, "useStepper does not query prefers-reduced-motion");
});

test("no animation library dependency", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["gsap", "motion", "framer-motion", "lenis", "@studio-freight/lenis"]) assert.ok(!(name in deps), `${name} is a dependency`);
});
