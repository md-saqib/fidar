import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import Footer from "@/components/Footer";
import Grain from "@/components/motion/Grain";
import Nav from "@/components/Nav";
import { asset } from "@/lib/asset";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
import Providers from "./providers";
import "./globals.css";

// Display face. The client picked Space Grotesk and it holds up at the sizes
// this design runs — 168px in the hero — where a softer grotesk would go limp.
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-grotesk",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-sans",
  display: "swap",
});

// eyebrows, counters, labels — the site's connective tissue
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // pages supply only the leading half; this appends the brand
    template: `%s | ${SITE_NAME}`,
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
  },
  description:
    "Fidar connects human identity, phishing-resistant authentication and AI agent governance in one cryptographic trust fabric — built for banks and the agentic enterprise.",
  applicationName: SITE_NAME,
  authors: [{ name: "Fidar Limited", url: SITE_URL }],
  creator: "Fidar Limited",
  publisher: "Fidar Limited",
  keywords: [
    "cryptographic identity",
    "AI agent governance",
    "phishing-resistant authentication",
    "identity governance",
    "passwordless authentication",
    "non-human identity",
    "post-quantum cryptography",
    "agentic AI security",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { email: false, telephone: false },
};

export const viewport: Viewport = {
  // matches --canvas in globals.css for each theme, so the mobile browser
  // chrome blends into the page instead of banding against it
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#07090f" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${grotesk.variable} ${plexSans.variable} ${plexMono.variable}`}
    >
      <head>
        {/* The hero video is the page. It is also the largest thing on it, so
            it has to start downloading in the first round of requests rather
            than when React reaches the <video> tag — the loader holds the
            curtain until it can play, and every second of head start is a
            second the visitor does not spend watching a counter. */}
        <link rel="preload" as="video" type="video/mp4" href={asset("/hero.mp4")} />
      </head>
      <body className="bg-canvas font-sans text-ink antialiased">
        {/* The page is one long scroll rig, so a keyboard user needs a way
            past the nav that does not involve tabbing through a dropdown. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-6 focus:top-6 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-canvas"
        >
          Skip to content
        </a>
        <Grain />
        <Providers>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
