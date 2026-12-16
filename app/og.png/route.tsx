import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hero } from "../content";

export const dynamic = "force-static";
// Generated at build time and exported as dist/og.png (a .png extension so static hosts send image/png).
const size = { width: 1200, height: 630 };

// Satori cannot read woff2, so load Inter's .woff files from @fontsource.
const fontDir = join(process.cwd(), "node_modules/@fontsource/inter/files");

export async function GET() {
  const [regular, bold] = await Promise.all([
    readFile(join(fontDir, "inter-latin-400-normal.woff")),
    readFile(join(fontDir, "inter-latin-700-normal.woff")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px 96px",
          background: "#000000",
          color: "#f4f4f2",
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 400, color: "#a3a3a0" }}>Ivaylo Nanev</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -4 }}>
          {hero.headline[0]}
        </div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: -4, color: "#7c9cff" }}>
          {hero.headline[1]}
        </div>
        <div style={{ display: "flex", marginTop: 48, width: 160, height: 6, borderRadius: 3, background: "#7c9cff" }} />
        <div style={{ display: "flex", marginTop: 28, fontSize: 28, fontWeight: 400, color: "#a3a3a0" }}>{hero.role}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
