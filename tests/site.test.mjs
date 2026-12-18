// Checks the static export in dist/. Run with `npm test` (builds first).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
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
  assert.equal(buttons.length, 4);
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

const banned = ["Vintage Unit Converter", "Hangman", "66 functions", "median about six days", "GSAP", "Starter Project", "Coffee Shop"];
const appDir = new URL("../app/", import.meta.url).pathname;
const appSource = walkSource(appDir).filter((file) => /\.(tsx?|css|mjs|js)$/.test(file)).map(read).join("\n");

// A personal address and some names from the project repositories (demo-account migrations, instructors) must never
// ship. They are known here only by their SHA-256 digests, so they appear nowhere in this repository.
const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const bannedEmailDigests = new Set(["d428a617b2752dc1ac6be35eed1c199b7e9a0b9a61b760d762e43bf68cc332ab"]);
const bannedNameDigests = new Set([
  "bc21846b6a32daf66444f674f1c2b0ff0c847cf017e5bdcee6817adf2973819d",
  "9fad08a8b29f7b86dad65b3ee09f58e2002e15bec800eb9cdfc9e5e1b8fb735a",
  "58df1b386a3f905ff69c39d8f635911d89910accefc631a7c513a1d8d55e3937",
]);

test("no banned address or name ships, checked by digest", () => {
  for (const [where, text] of [["dist", allText], ["app/ source", appSource]]) {
    const emails = new Set(text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []);
    for (const email of emails) assert.ok(!bannedEmailDigests.has(sha256(email.toLowerCase())), `${where} contains a banned address`);
    const names = new Set(text.match(/[A-Za-z][A-Za-z0-9_]{5,}/g) ?? []);
    for (const name of names) assert.ok(!bannedNameDigests.has(sha256(name.toLowerCase())), `${where} contains a banned name`);
  }
});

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
  for (const name of ["codex-drawing", "ink-counter", "plate", "project"]) {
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
  assert.equal(reelList.length, 4, "could not read 4 reels from app/content.ts");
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
  assert.deepEqual(shipped.slice(0, 4), reelList.map(({ key, number, label }) => ({ key, number, label })));
  // The bar's folio total follows the list: "/ 04".
  assert.match(html, /Folio <!-- -->01<!-- --> \/ 0<!-- -->4/, "bottom bar folio total is not / 04");
});

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const pageSource = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const sharedSource = readFileSync(new URL("../app/chapters/shared.tsx", import.meta.url), "utf8");
const timingSource = readFileSync(new URL("../app/motion/timing.ts", import.meta.url), "utf8");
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

test("intro overlay and the frame's Next button are built", () => {
  assert.match(html, /<div class="intro" aria-hidden="true">/, "aria-hidden .intro missing from index.html");
  assert.match(html, /class="next-reel"[^>]*>Next: <!-- -->Work/, "Next: Work button missing from the first chapter");
  assert.ok(bundle.includes("Back to start"), "last reel's Back to start button missing");
  // While a project is open, the same button reads "Next project: <title> →" and turns to the next project.
  assert.ok(bundle.includes("Next project: "), "the Next button's project label is missing from the bundle");
  assert.match(pageSource, /turnProject\("next", "frame"\)/, "the Next button does not turn to the next project");
  assert.match(pageSource, /arrowKeysTurnProjects/, "arrow keys do not turn projects while one is open");
});

test("drawings are hidden from assistive technology; buttons and Read as text carry their content", () => {
  const drawing = readFileSync(new URL("../app/diagrams/CodexDrawing.tsx", import.meta.url), "utf8");
  const view = readFileSync(new URL("../app/chapters/ProjectView.tsx", import.meta.url), "utf8");
  assert.match(drawing, /<svg[^>]*aria-hidden="true"/, "drawing svg is not aria-hidden");
  assert.ok(!/role="img"|<desc/.test(drawing), "drawing svg exposes role=\"img\" or <desc>");
  assert.match(drawing, /aria-pressed=\{selected === node\.id\}/, "node buttons do not expose aria-pressed");
  assert.match(drawing, /aria-describedby=\{captionId\}/, "node buttons are not described by the caption");
  assert.match(view, /<summary>Read as text<\/summary>/, "Read as text disclosure missing");
  assert.match(view, /aria-live="polite"/, "caption strip is not a polite live region");
  assert.ok(bundle.includes("Read as text"), "Read as text missing from the bundle");
  assert.ok(bundle.includes("Back to Work"), "Back to Work missing from the bundle");
  for (const text of ["Schema", "Flow", "Draw again"]) assert.ok(bundle.includes(text), `${text} control missing from the bundle`);
});

test("frame keeps its marginalia, frame counter and original hint beside the Next button", () => {
  assert.match(html, /class="codex-note note-a"/, "note-a missing");
  assert.match(html, /class="codex-note note-b">studio del moto</, "note-b missing");
  assert.match(html, /class="frame-foot"><button type="button" class="next-reel"[\s\S]*?<p class="frame-counter">/, "Next button and frame counter missing from .frame-foot");
  assert.match(html, /Folio <!-- -->01<!-- --> · Study <!-- -->01/, "frame counter text missing");
  assert.match(html, /Select a mechanism or use arrow keys/, "bottom-bar hint missing");
  assert.match(pageSource, /classList\.contains\("next-reel"\)/, "arrow keys do not work after clicking Next");
});

const stats = [...content.matchAll(/\{\s*value:\s*(\d+),(?:\s*suffix:\s*"([^"]*)",)?\s*label:\s*"([^"]+)"\s*\}/g)].map(([, value, suffix, label]) => ({ value: Number(value), suffix: suffix ?? "", label }));

test("every Home ledger number has a source comment and ships in the bundle", () => {
  assert.equal(stats.length, 6, "could not read six stats from app/content.ts");
  const block = content.slice(content.indexOf("export const stats"), content.indexOf("export const statsNote"));
  assert.equal((block.match(/\/\/ source:/g) ?? []).length, 6, "each stat needs its own // source: comment");
  assert.deepEqual(stats.map((s) => s.label), ["Commits", "Merged PRs", "Postgres tables", "RLS policies", "SQL functions", "Automated tests"]);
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

const tsNumber = (name) => {
  const match = timingSource.match(new RegExp(`export const ${name}\\s*=\\s*(\\d+)`));
  assert.ok(match, `${name} not found in app/motion/timing.ts`);
  return Number(match[1]);
};

test("drawing timing: finished within 4.7s, in step with the CSS tokens", () => {
  const max = tsNumber("MAX_DRAW_MS");
  assert.ok(max <= 4700, `MAX_DRAW_MS is ${max}ms`);
  const phases = [...timingSource.matchAll(/(\w+): \[(\d+), (\d+), (\d+), (\d+)\]/g)].map(([, name, start, end, dur]) => ({ name, start: +start, end: +end, dur: +dur }));
  assert.equal(phases.length, 5, "could not read the five drawing phases");
  for (const phase of phases) {
    assert.ok(phase.start + phase.dur <= phase.end, `${phase.name}: one stroke does not fit its window`);
    assert.ok(phase.end <= max, `${phase.name} ends after MAX_DRAW_MS`);
  }
  assert.equal(tsNumber("CHAPTER_SETTLED_MS"), msToken("beat"), "CHAPTER_SETTLED_MS differs from --beat");
  assert.equal(tsNumber("ZOOM_IN_MS"), msToken("dur-zoom-in"), "ZOOM_IN_MS differs from --dur-zoom-in");
  assert.equal(tsNumber("ZOOM_OUT_MS"), msToken("dur-zoom-out"), "ZOOM_OUT_MS differs from --dur-zoom-out");
  assert.ok(tsNumber("CHAPTER_SETTLED_MS") >= msToken("enter-delay") + msToken("dur-enter"), "counters start before the chapter has settled");
  assert.ok(tsNumber("ZOOM_IN_MS") <= 700 && tsNumber("ZOOM_OUT_MS") <= 700, "plate zoom is longer than a chapter change");
});

// Schema data: every drawing is an `export const name: Drawing = { ... }` in app/schemas/<project>.ts.
const schemaDir = new URL("../app/schemas/", import.meta.url).pathname;
const schemaFiles = ["syncflow", "pulse", "sixdays", "sales", "fixes"].map((name) => ({ name, source: readFileSync(join(schemaDir, `${name}.ts`), "utf8") }));

function drawingsOf(source) {
  const starts = [...source.matchAll(/export const (\w+): Drawing = \{/g)];
  return starts.map((match, i) => {
    const body = source.slice(match.index, starts[i + 1]?.index ?? source.length);
    const nodesBlock = body.slice(body.indexOf("nodes: ["), body.indexOf("edges: ["));
    const nodes = [...nodesBlock.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
    const captions = (nodesBlock.match(/caption: "[^"]+"/g) ?? []).length;
    const edgesBlock = body.slice(body.indexOf("edges: ["), body.indexOf("notes: ["));
    const edges = [...edgesBlock.matchAll(/\{ from: "([^"]+)", to: "([^"]+)", kind: "(fk1?|flow)"/g)].map(([, from, to, kind]) => ({ from, to, kind }));
    return { name: match[1], nodes, captions, edges };
  });
}

test("schema data: ids are unique, every edge joins two drawn nodes, every node has a caption, facts carry sources", () => {
  const all = schemaFiles.flatMap(({ name, source }) => {
    assert.match(source, /\/\/ source: /, `app/schemas/${name}.ts has no // source: comment`);
    return drawingsOf(source);
  });
  assert.equal(all.length, 7, "expected 7 drawings (SyncFlow and Pulse Studio schema + flow, Six Days, Sales, Fixes)");
  for (const drawing of all) {
    assert.ok(drawing.nodes.length > 0, `${drawing.name} has no nodes`);
    assert.equal(new Set(drawing.nodes).size, drawing.nodes.length, `${drawing.name} has duplicate node ids`);
    assert.equal(drawing.captions, drawing.nodes.length, `${drawing.name}: every node needs a caption`);
    for (const edge of drawing.edges) {
      assert.ok(drawing.nodes.includes(edge.from), `${drawing.name}: edge from unknown node ${edge.from}`);
      assert.ok(drawing.nodes.includes(edge.to), `${drawing.name}: edge to unknown node ${edge.to}`);
    }
  }
  // The counts stated in the drawings' notes and the report: SyncFlow 10 tables / 11 keys, Pulse Studio 14 tables / 16 keys.
  const byName = Object.fromEntries(all.map((d) => [d.name, d]));
  assert.deepEqual([byName.syncflowSchema.nodes.length, byName.syncflowSchema.edges.length], [10, 11]);
  assert.deepEqual([byName.pulseSchema.nodes.length, byName.pulseSchema.edges.length], [14, 16]);
  assert.ok(byName.syncflowSchema.edges.every((e) => e.kind.startsWith("fk")) && byName.pulseSchema.edges.every((e) => e.kind.startsWith("fk")));
  // One-to-one keys (unique or primary key on the referencing side, checked in the SQL) are drawn without a crow's foot.
  const oneToOne = (d) => d.edges.filter((e) => e.kind === "fk1").map((e) => `${e.from}>${e.to}`);
  assert.deepEqual(oneToOne(byName.syncflowSchema), ["briefings>workspaces", "internal_queue>requests"]);
  assert.deepEqual(oneToOne(byName.pulseSchema), ["waitlist_promotions>reservations", "waitlist_promotions>notifications", "attendance_records>reservations", "product_c_assistant_usage>members"]);
  // Pulse Studio's flow has no arrow from Staff (B) to Outreach (D).
  const pulseFlow = byName.pulseFlow;
  const lane = (id) => pulseFlow.nodes.includes(id) ? id : null;
  assert.ok(!pulseFlow.edges.some((e) => ["record", "attendance_records", "correction"].includes(e.from) && ["evaluate", "review", "approve", "send", "notify", "complete"].includes(lane(e.to))), "Pulse flow draws a B → D arrow");
});

test("schema files hold no addresses or sensitive names", () => {
  for (const { name, source } of schemaFiles) {
    assert.ok(!source.includes("@"), `app/schemas/${name}.ts contains "@"`);
  }
});

test("JavaScript stays within 205,000 bytes gzipped", () => {
  const total = allFiles.filter((file) => file.endsWith(".js")).reduce((sum, file) => sum + gzipSync(readFileSync(file), { level: 9 }).length, 0);
  assert.ok(total <= 205000, `JS is ${total} bytes gzipped`);
});

test("no animation library dependency", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const name of ["gsap", "motion", "framer-motion", "lenis", "@studio-freight/lenis"]) assert.ok(!(name in deps), `${name} is a dependency`);
});

test("Read as text is a keyboard-scrollable region; a long caption takes focus; the sketch has its own hint", () => {
  const view = readFileSync(new URL("../app/chapters/ProjectView.tsx", import.meta.url), "utf8");
  assert.match(view, /className="read-as-text-body" tabIndex=\{0\} role="region" aria-label="Drawing as text"/, "Read as text body cannot be scrolled from the keyboard");
  assert.match(view, /className="drawing-caption"[^>]*tabIndex=\{captionScrolls \? 0 : undefined\}/, "a scrolling caption does not take focus");
  assert.match(view, /"Select a part of the sketch to see what changed\."/, "Fixes in the open has no sketch hint");
  assert.match(view, /aria-expanded=\{factsOpen\}/, "the Facts disclosure does not expose its state");
});

test("a link to a reel or project shows nothing until its page is in place (no layout shift)", () => {
  const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
  const view = readFileSync(new URL("../app/chapters/ProjectView.tsx", import.meta.url), "utf8");
  assert.match(html, /<script>\(function\(\)\{var d=document\.documentElement;[^<]*data-deep[^<]*setTimeout/, "inline deep-link script missing from <head>");
  assert.match(layout, /suppressHydrationWarning/);
  assert.match(css, /html\[data-deep\] :is\(\.chapter, \.frame-foot, \.bar-folio\) \{ visibility: hidden; \}/);
  assert.match(css, /html\[data-deep\] :is\(\.projector-stage, \.bottombar\) \{ visibility: hidden; \}/);
  assert.match(pageSource, /revealDeepLink\(\)/, "page.tsx never shows a linked reel");
  assert.match(view, /revealDeepLink\(\)/, "ProjectView never shows a linked project");
  assert.match(pageSource, /navigate\.current\.go\(target\.reel, initial\)/, "the first chapter change from a link plays an exit");
});

test("drawing text is never set below 11.5 units (10px or more at 1:1 and wherever Fit is the default)", () => {
  const view = readFileSync(new URL("../app/chapters/ProjectView.tsx", import.meta.url), "utf8");
  assert.match(view, /const MIN_TEXT_UNITS = 11\.5;/);
  const sizes = [...css.matchAll(/\.cd-[\w-]+ \{[^}]*?(?:font: [^;]*?|font-size: )([\d.]+)px/g)].map((m) => Number(m[1]));
  assert.ok(sizes.length >= 8, "could not read the drawing text sizes from globals.css");
  for (const size of sizes) assert.ok(size >= 11.5, `a drawing text class is ${size}px`);
  for (const { name, source } of schemaFiles) {
    for (const [, size] of source.matchAll(/size: ([\d.]+)/g)) assert.ok(Number(size) >= 11.5, `app/schemas/${name}.ts sets a ${size}-unit text`);
  }
});

test("every node in a drawing has its own name (buttons, captions, Read as text)", () => {
  for (const { name, source } of schemaFiles) {
    for (const drawing of source.split(/export const \w+: Drawing = /).slice(1)) {
      const nodesBlock = drawing.slice(drawing.indexOf("nodes: ["), drawing.indexOf("edges: ["));
      const names = [...nodesBlock.matchAll(/\{ id: "[^"]+", label: "([^"]+)"(?:, name: "([^"]+)")?/g)].map(([, label, alias]) => alias ?? label.replace(/_\\n/g, "_").replace(/\\n/g, " "));
      assert.ok(names.length > 0, `app/schemas/${name}.ts: no nodes read`);
      assert.equal(new Set(names).size, names.length, `app/schemas/${name}.ts: two nodes share a name (${names.join(", ")})`);
    }
  }
});
