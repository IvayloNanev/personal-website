import type { Metadata } from "next";
// Self-hosted fonts (bundled at build time; no request to Google Fonts).
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/outfit/300.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "./globals.css";

const siteUrl = "https://personal-website-ivaylo-nanev.vercel.app";
const title = "Ivaylo Nanev — AI Product Designer & Software Engineer";
const description =
  "Portfolio of Ivaylo Nanev. Projects include SyncFlow, Pulse Studio, Six Days and a sales report tool, built with Next.js, TypeScript, Supabase and the Claude API.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Ivaylo Nanev",
    title,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Ivaylo Nanev, AI Product Designer and Software Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
