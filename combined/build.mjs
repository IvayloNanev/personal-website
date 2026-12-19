import { cp, mkdir } from "node:fs/promises";
import { build } from "esbuild";

// Served from the site root (/og.png, /favicon.svg, /robots.txt, /sitemap.xml), not from /public.
const rootFiles = ["og.png", "favicon.svg", "robots.txt", "sitemap.xml"];

await mkdir("dist", { recursive: true });
for (const file of ["index.html", "studio.js", "studio.css", "projector.css", "diagrams.css"]) {
  await cp(file, "dist/" + file, { recursive: true });
}
await cp("public", "dist/public", { recursive: true, filter: (src) => !rootFiles.some((name) => src.endsWith("public/" + name)) });
for (const file of rootFiles) await cp("public/" + file, "dist/" + file);
await build({
  entryPoints: ["src/mount.tsx"],
  bundle: true,
  tsconfigRaw: {}, // Keep the standalone preview independent of the parent Next.js config.
  minify: true,
  jsx: "automatic",
  outfile: "dist/diagrams.js",
});
