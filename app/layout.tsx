import type { Metadata, Viewport } from "next";
import "./globals.css";

import { SITE_URL } from "./site";

const title = "Ivaylo Nanev — AI Product Designer & Software Engineer";
const description =
  "Ivaylo Nanev builds whole products: interfaces, Postgres schemas with row-level security, Claude-powered agents with evals and human review, and the tests that hold them together.";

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
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Ivaylo Nanev — The whole product. Front to back." }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

/** Inter faces declared in globals.css. The two used above the fold are preloaded. */
const preloaded = ["inter-latin-400-normal", "inter-latin-700-normal"];

/**
 * Runs before first paint. Adds `js` to <html> (turning on reveal styles) unless the visitor prefers reduced motion,
 * so without JavaScript or with reduced motion everything is visible from the start.
 * `?motion=io` adds `no-sd`, which forces the IntersectionObserver fallback even where scroll-driven animations exist.
 */
const motionScript = `(function(){var d=document.documentElement;try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("js");if(/[?&]motion=io\\b/.test(location.search))d.classList.add("no-sd")}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {preloaded.map((name) => (
          <link key={name} rel="preload" href={`/fonts/${name}.woff2`} as="font" type="font/woff2" crossOrigin="" />
        ))}
      </head>
      <body>{children}</body>
    </html>
  );
}
