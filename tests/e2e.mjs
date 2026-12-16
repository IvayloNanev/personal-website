// Browser checks for the built site. Not part of `npm test`: Playwright is not a dependency of this repo.
//
//   npm run build && (cd dist && python3 -m http.server 4173 &)
//   # in a scratch copy, so the lockfile stays untouched:  npm i --no-save playwright axe-core
//   node tests/e2e.mjs [baseUrl] [screenshotDir]
//
// Env: CHROME=/path/to/chrome to use a specific Chromium build.
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const base = process.argv[2] ?? "http://localhost:4173/";
const shots = process.argv[3] ?? "";
if (shots) mkdirSync(shots, { recursive: true });

const failures = [];
const report = {};
const check = (ok, message) => {
  if (!ok) failures.push(message);
  return ok;
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });

/** Records LCP and layout shifts from the start of the page's life. */
const metricsScript = () => {
  window.__cls = 0;
  window.__shifts = [];
  window.__lcp = null;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      window.__cls += entry.value;
      window.__shifts.push({ value: entry.value, nodes: entry.sources.map((s) => s.node?.nodeName + "." + (s.node?.className?.baseVal ?? s.node?.className ?? "")) });
    }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    const entry = list.getEntries().at(-1);
    window.__lcp = { time: entry.startTime, tag: entry.element?.tagName, inH1: Boolean(entry.element?.closest?.("h1")) };
  }).observe({ type: "largest-contentful-paint", buffered: true });
};

async function scrollThrough(page, onStep) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = await page.evaluate(() => innerHeight);
  for (let y = 0; y <= height; y += Math.round(vh * 0.35)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await sleep(90);
    if (onStep) await onStep();
  }
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await sleep(1600);
}

const stepsSeen = (page, seen) => async () => {
  const steps = await page.evaluate(() => [...document.querySelectorAll("[data-steps]")].map((el) => Number(el.dataset.step ?? -1)));
  steps.forEach((step, i) => (seen[i] = Math.max(seen[i] ?? -1, step)));
};

async function hiddenReveals(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-reveal], .beat-line, .beat-availability")]
      .filter((el) => Number(getComputedStyle(el).opacity) < 0.99)
      .map((el) => el.className || el.tagName),
  );
}

async function countersFinal(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll(".counter")].every((el) => {
      const shown = el.querySelector(".counter-live").textContent.replace(/,/g, "");
      return shown === el.dataset.value.replace(/\D+$/, "");
    }),
  );
}

async function runAxe(page) {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ["violations"] })).violations);
  return result.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, target: v.nodes[0]?.target }));
}

for (const [width, height] of [
  [1440, 900],
  [1280, 720],
  [390, 844],
]) {
  const name = `${width}x${height}`;
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.addInitScript(metricsScript);
  const started = Date.now();
  await page.goto(base, { waitUntil: "load" });
  const loadMs = Date.now() - started;
  await sleep(1200);
  const lcp = await page.evaluate(() => window.__lcp);
  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    return { dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd) };
  });
  const sdSupported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));

  const seen = [];
  await scrollThrough(page, stepsSeen(page, seen));
  const cls = await page.evaluate(() => window.__cls);
  const shifts = await page.evaluate(() => window.__shifts);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const h1s = await page.evaluate(() => document.querySelectorAll("h1").length);
  const hidden = await hiddenReveals(page);
  const counters = await countersFinal(page);
  const axe = await runAxe(page);
  const serious = axe.filter((v) => v.impact === "serious" || v.impact === "critical");

  check(errors.length === 0, `${name}: console errors ${JSON.stringify(errors)}`);
  check(overflow <= 0, `${name}: horizontal overflow ${overflow}px`);
  check(cls === 0, `${name}: CLS ${cls} ${JSON.stringify(shifts)}`);
  check(lcp?.inH1, `${name}: LCP element is ${lcp?.tag}, not in the h1`);
  check(h1s === 1, `${name}: ${h1s} h1 elements`);
  check(hidden.length === 0, `${name}: reveals still hidden after scrolling ${JSON.stringify(hidden)}`);
  check(counters, `${name}: counters not at final values after scrolling`);
  check(seen[0] === 6 && seen[1] === 4, `${name}: diagram steps reached ${JSON.stringify(seen)}`);
  check(serious.length === 0, `${name}: axe ${JSON.stringify(serious)}`);
  report[name] = { loadMs, timing, lcp, cls, overflow, h1s, sdSupported, stepsReached: seen, axe: axe.map((v) => `${v.id}:${v.impact}`), errors };

  if (shots && width !== 1280) {
    // Full-page captures render the whole page at the top scroll position, so use the observer path (reveals already fired).
    await page.goto(`${base}?motion=io`, { waitUntil: "load" });
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await sleep(400);
    await page.screenshot({ path: `${shots}/${width === 1440 ? "desktop" : "mobile"}-full.png`, fullPage: true });
  }

  if (shots && width !== 1280) {
    await page.goto(base, { waitUntil: "load" });
    await scrollThrough(page);
  }
  if (shots && width === 1440) {
    const sections = { hero: "top", numbers: "numbers", syncflow: "syncflow", pulse: "pulse", also: "also", stack: "stack", oss: "oss", onemore: "onemore", contact: "contact" };
    for (const [file, id] of Object.entries(sections)) {
      await page.evaluate((target) => {
        const el = document.getElementById(target);
        window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (target === "top" ? 0 : 52), behavior: "instant" });
      }, id);
      await sleep(900);
      await page.screenshot({ path: `${shots}/${file}.png` });
    }
  }
  if (shots && width !== 1280) {
    // Mid-diagram frames.
    const prefix = width === 1440 ? "" : "mobile-";
    for (const [file, id, n] of [
      ["syncflow-diagram", "sf-diagram", 3],
      ["pulse-diagram", "ps-diagram", 3],
    ]) {
      await page.evaluate(
        ([diagram, step]) => {
          const li = document.getElementById(`${diagram}-title`).closest("[data-steps]").querySelector(`[data-step-trigger="${step}"]`);
          const box = li.getBoundingClientRect();
          const line = innerWidth < 900 ? 0.685 : 0.5;
          window.scrollTo({ top: box.top + scrollY + box.height / 2 - innerHeight * line, behavior: "instant" });
        },
        [id, n],
      );
      await sleep(900);
      await page.screenshot({ path: `${shots}/${prefix}${file}.png` });
    }
  }
  await context.close();
}

// Forced IntersectionObserver path (as in browsers without scroll-driven animations).
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  await page.goto(`${base}?motion=io`, { waitUntil: "load" });
  const forced = await page.evaluate(() => document.documentElement.classList.contains("no-sd"));
  const before = await page.evaluate(() => document.querySelectorAll("[data-reveal]:not([data-in])").length);
  const seen = [];
  await scrollThrough(page, stepsSeen(page, seen));
  const notIn = await page.evaluate(() => document.querySelectorAll("[data-reveal]:not([data-in])").length);
  const hidden = await hiddenReveals(page);
  check(forced, "io: ?motion=io did not add html.no-sd");
  check(before > 0 && notIn === 0, `io: data-in on reveals before=${before} after=${notIn}`);
  check(hidden.length === 0, `io: reveals still hidden ${JSON.stringify(hidden)}`);
  check(seen[0] === 6 && seen[1] === 4, `io: diagram steps reached ${JSON.stringify(seen)}`);
  check(await countersFinal(page), "io: counters not final");
  check(errors.length === 0, `io: errors ${errors}`);
  report.io = { forced, revealsBefore: before, revealsNotInAfter: notIn, stepsReached: seen };
  await context.close();
}

// Reduced motion: no scrolling, everything final and visible.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "load" });
  await sleep(300);
  const state = await page.evaluate(() => ({
    js: document.documentElement.classList.contains("js"),
    revealOpacity: [...document.querySelectorAll("[data-reveal], .beat-line, .beat-availability, .beat-dots span")].map((el) => getComputedStyle(el).opacity),
    nodes: [...document.querySelectorAll(".flow-node, .slab")].map((el) => getComputedStyle(el).opacity),
    links: [...document.querySelectorAll(".flow-link")].map((el) => getComputedStyle(el).strokeDashoffset),
  }));
  check(!state.js, "reduced: html.js should not be set");
  check(state.revealOpacity.every((o) => o === "1"), "reduced: some reveals not opacity 1");
  check(state.nodes.length === 10 && state.nodes.every((o) => o === "1"), `reduced: diagram nodes ${state.nodes}`);
  check(state.links.every((o) => o === "0" || o === "0px"), `reduced: connectors ${state.links}`);
  check(await countersFinal(page), "reduced: counters not final");
  report.reduced = { reveals: state.revealOpacity.length, nodes: state.nodes.length };
  if (shots) await page.screenshot({ path: `${shots}/reduced-motion-full.png`, fullPage: true });
  await context.close();
}

// JavaScript disabled: all content visible.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "load" });
  const state = await page.evaluate(() => ({
    hidden: [...document.querySelectorAll("main *")].filter((el) => Number(getComputedStyle(el).opacity) < 0.99).length,
    text: document.body.innerText,
  }));
  const expected = ["The whole product.", "Proof, not adjectives.", "530", "700+", "SyncFlow.", "Human review", "Pulse Studio.", "Proof", "Six Days.", "Sales Report Assistant.", "Excalidraw", "I'm looking for my next product to build.", "Let's build it."];
  const missing = expected.filter((text) => !state.text.includes(text));
  check(state.hidden === 0, `no-js: ${state.hidden} elements with opacity < 1`);
  check(missing.length === 0, `no-js: missing text ${missing}`);
  report.noJs = { hidden: state.hidden, missing };
  await context.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("\nAll browser checks passed.");
