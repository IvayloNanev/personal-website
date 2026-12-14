import { ImageResponse } from "next/og";

export const dynamic = "force-static";
// Generated at build time and exported as dist/og.png (a .png extension so static hosts send image/png).
const size = { width: 1200, height: 630 };

export function GET() {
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
          background: "radial-gradient(ellipse at 42% 38%, #f4daa9 0%, #be9967 58%, #694d30 130%)",
          color: "#302318",
          border: "18px solid #11100f",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 8, textTransform: "uppercase", color: "#7a4828" }}>
          Portfolio
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 104, lineHeight: 1, fontFamily: "Georgia, serif" }}>
          Ivaylo Nanev
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 40, color: "#633b25", fontFamily: "Georgia, serif", fontStyle: "italic" }}>
          AI Product Designer & Software Engineer
        </div>
      </div>
    ),
    size,
  );
}
