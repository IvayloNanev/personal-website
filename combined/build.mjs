import { cp, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";

// Served from the site root (/og.png, /favicon.svg, /robots.txt, /sitemap.xml), not from /public.
const rootFiles = ["og.png", "favicon.svg", "robots.txt", "sitemap.xml"];

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
for (const file of ["index.html", "studio.css", "projector.css", "diagrams.css"]) {
  await cp(file, "dist/" + file, { recursive: true });
}
await cp("public", "dist/public", { recursive: true, filter: (src) => !rootFiles.some((name) => src.endsWith("public/" + name)) });
for (const file of rootFiles) await cp("public/" + file, "dist/" + file);
const shared = {
  bundle: true,
  tsconfigRaw: {}, // Keep the standalone preview independent of the parent Next.js config.
  minify: true,
  format: "iife",
  legalComments: "none",
};
// First load: the reel copy and the work index (no React). Project pages: React and the codex drawings, loaded on demand by studio.js.
await build({ ...shared, bundle: false, entryPoints: ["studio.js"], outfile: "dist/studio.js" });
await build({ ...shared, entryPoints: ["src/work-index.ts"], outfile: "dist/work-index.js" });
await build({ ...shared, entryPoints: ["src/mount.tsx"], jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, outfile: "dist/diagrams.js" });
