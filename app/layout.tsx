import type { Metadata } from "next";
import "./globals.css";

import { SITE_URL } from "./site";
const title = "Ivaylo Nanev — AI Product Designer & Software Engineer";
const description =
  "Portfolio of Ivaylo Nanev, who designs the interface and builds what runs behind it: Postgres and Supabase backends with row-level security, Claude-powered pipelines and the tests around them. Projects include SyncFlow, Pulse Studio, Six Days and Sales Report Assistant.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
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

/**
 * Runs before first paint: a link to a reel or a project (#work, #work-syncflow, …) hides the chapter until the page
 * has opened it (app/page.tsx and ProjectView remove data-deep), so the first screen never shows Home and then jumps.
 * Removed after 3s whatever happens, so a failed script never leaves the screen blank.
 */
const deepLink = `(function(){var d=document.documentElement;if(/^#(work|about|contact)(-[a-z-]+)?$/.test(location.hash)){d.setAttribute("data-deep","");setTimeout(function(){d.removeAttribute("data-deep")},3000)}})()`;

/** Faces declared in globals.css; preloaded so they arrive before first paint. */
const fonts = [
  "inter-latin-400-normal",
  "outfit-latin-400-normal",
  "outfit-latin-500-normal",
  "outfit-latin-600-normal",
  "playfair-display-latin-400-normal",
  "playfair-display-latin-400-italic",
  "playfair-display-latin-500-normal",
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: deepLink }} />
        {fonts.map((name) => <link key={name} rel="preload" href={`/fonts/${name}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
      </head>
      <body>{children}</body>
    </html>
  );
}
