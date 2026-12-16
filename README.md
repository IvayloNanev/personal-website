# Ivaylo Nanev — Portfolio

Personal site of Ivaylo Nanev, AI product designer and software engineer. One long page, paced like a product keynote: a single headline, the numbers, two featured products with pinned "under the hood" diagrams, smaller projects, the stack by layer, open-source fixes, and one more thing.

Live site: https://ivaylonanev.com

## Stack

- [Next.js 16](https://nextjs.org) (App Router) with `output: "export"`; `npm run build` writes a fully static site to `dist/`
- React 19 and TypeScript; Tailwind CSS 4 (preflight) plus hand-written CSS in `app/globals.css`
- Inter 400/600/700 self-hosted from `@fontsource/inter` in `public/fonts/` (`font-display: optional`; 400 and 700 preloaded)
- `next/og` renders the social image (`app/og.png/route.tsx`) at build time
- No animation library

## Structure

```
app/
  content.ts            every word and number on the page, each number with a // source: comment
  page.tsx              server component: skip link, header, <main> with the sections, footer
  layout.tsx            metadata, font preloads, inline motion script
  globals.css           tokens, layout, motion
  sections/             Hero, Numbers, SyncFlow, PulseStudio, AlsoBuilt, Stack, OpenSource, OneMoreThing, Contact
  diagrams/             SyncFlowDiagram, PulseStack (inline SVG + a matching <ol>)
  motion/               the only client code: Observer, Counter, Glow, and the shared watch() helper
  og.png/route.tsx      social image
public/work/            SyncFlow screenshot (WebP, 1600w and 800w; cropped from the SyncFlow repo, synthetic data)
tests/site.test.mjs     checks on the static export (npm test)
tests/e2e.mjs           browser checks with Playwright and axe (run separately, see below)
```

## Editing content

Change text and numbers in **`app/content.ts`**. Keep a `// source:` comment next to every number saying where it was counted; `npm test` fails if a line with a number has none nearby. Stats are `{ value, suffix?, label, sources }`; the counter animates to `value` and the server-rendered HTML already shows it. The SyncFlow and Pulse Studio diagrams are generated from their `steps` / `layers` arrays.

## Motion

Everything is visible without JavaScript. An inline script in `<head>` adds `html.js` before first paint unless the visitor prefers reduced motion; reveal styles only apply under `html.js`.

- **Reveals and parallax** use CSS scroll-driven animations (`animation-timeline: view()`) inside `@supports`, animating only `transform` and `opacity`. Elsewhere (Firefox, older Safari), `app/motion/Observer.tsx` sets `data-in="true"` from one shared IntersectionObserver and CSS transitions run instead (700ms). Add `?motion=io` to the URL to force that fallback.
- **Opening:** headline lines rise 24px (transform only, the h1 never fades; it is the LCP element), eyebrow and subline fade; 80ms stagger, 900ms in total, `cubic-bezier(.2,.7,.1,1)`.
- **Counters** (`Counter.tsx`) count up once with easeOutExpo over 1400ms when half visible. Digits sit in a fixed-width box so nothing shifts; screen readers get the final value.
- **Diagrams** pin beside their step list. While a diagram is on screen, Observer checks which list item has crossed the step line (mid-screen; 68% on narrow screens, below the pinned picture) and sets `data-step`, `data-lit` and `data-now`; nodes light, connectors draw (`stroke-dashoffset`) and Pulse Studio's layers pull apart, each in 500ms.
- **"One more thing":** the ellipsis appears in three beats, then the line rises at 1.2s.
- **Tiles** get a soft light under the pointer (`Glow.tsx`, hover-capable devices only).
- **Reduced motion:** no `html.js`, so everything is static; the `prefers-reduced-motion` block also pins counters, reveals and every diagram step to their final state.

## Evidence for the numbers

Counted from the project repositories (`github.com/IvayloNanev/…`) on their default branches:

| Figure | Sum |
| --- | --- |
| 530 commits authored | 185 SyncFlow + 190 Pulse Studio + 45 Six Days + 110 Sales Report Assistant (Ivaylo's author identities only) |
| 128 pull requests merged | 61 SyncFlow + 67 Pulse Studio |
| 42 Postgres tables | 14 SyncFlow + 28 Pulse Studio (unique `CREATE TABLE`) |
| 88 row-level security policies | 13 + 75 (unique `CREATE POLICY`) |
| 82 SQL functions | 16 + 66 (unique `CREATE FUNCTION`) |
| 700+ tests and assertions | ~330 SyncFlow + ~213 pgTAP + ~53 Playwright (Pulse Studio) + 38 Six Days + 34 Sales Report + 70 Relay triage assessment = 738 |

SyncFlow was built with Mosiah James. Pulse Studio is a team project (190 of 196 commits by Ivaylo); its counts are for the whole codebase.

## Commands

Requires Node.js 22.

```bash
npm ci          # install exact dependencies
npm run dev     # dev server at http://localhost:3000
npm run lint    # ESLint
npm run build   # static export to dist/
npm test        # build, then run tests/site.test.mjs against dist/
```

Browser checks (console errors, overflow, CLS, LCP, axe, reduced motion, no-JS, both motion paths) need Playwright, which is not a dependency. Run them from a scratch copy so the lockfile stays untouched:

```bash
npm run build && (cd dist && python3 -m http.server 4173 &)
cp -r . /tmp/site-check && cd /tmp/site-check && npm i --no-save playwright axe-core
node tests/e2e.mjs http://localhost:4173/ ./shots
```

## Deployment

Vercel deploys from this repository; the static site is `dist/` (set by `distDir` in `next.config.ts`).
