import { cp, mkdir } from "node:fs/promises";
import { build } from "esbuild";

await mkdir("dist", { recursive: true });
for (const file of ["index.html", "studio.js", "studio.css", "projector.css", "diagrams.css", "public"]) {
  await cp(file, "dist/" + file, { recursive: true });
}
await build({
  entryPoints: ["src/mount.tsx"],
  bundle: true,
  tsconfigRaw: {}, // Keep the standalone preview independent of the parent Next.js config.
  minify: true,
  jsx: "automatic",
  outfile: "dist/diagrams.js",
});
