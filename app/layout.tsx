import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import Footer from "@/components/Footer";
import Grain from "@/components/motion/Grain";
import Nav from "@/components/Nav";
import { asset } from "@/lib/asset";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
import { DEFAULT_THEME, THEME_COLOR, THEME_KEY } from "@/lib/theme";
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
  // One value, matching --canvas for the theme the site actually opens on.
  // It is deliberately not a `prefers-color-scheme` pair: that media query
  // answers what the *operating system* wants, and since DEFAULT_THEME the
  // site no longer asks. The tag is rewritten by the toggle instead — see
  // setThemeColor in lib/useTheme.ts.
  themeColor: THEME_COLOR[DEFAULT_THEME],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${grotesk.variable} ${plexSans.variable} ${plexMono.variable}`}
      // The script below writes `data-theme` onto this element before React
      // ever sees it, so the server's markup and the client's first read of the
      // DOM disagree by exactly that attribute. That is the intent, not a bug.
      suppressHydrationWarning
    >
      <head>
        {/* ---- the theme, before first paint ----
            Blocking and inline, and it has to stay both. Anything deferred —
            an effect, a module, a `defer` script — runs after the first paint,
            which means a visitor who chose dark gets one white frame on every
            navigation. That flash is the entire problem a theme toggle has to
            solve, so this is the one place a synchronous inline script earns
            its keep.

            A stored choice always wins: a person who reached for the switch has
            said something no preference of the OS can. Failing that the site
            opens on DEFAULT_THEME — dark — and the OS is not consulted at all.
            That is a change: dark is the state this design was drawn in, and a
            first-time visitor should see it rather than see whichever half of
            it their laptop's brightness setting happened to pick.

            It also writes the chrome colour, because the meta tag below cannot
            express "whatever the site chose" on its own. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t='${DEFAULT_THEME}';try{var s=localStorage.getItem('${THEME_KEY}');if(s==='dark'||s==='light')t=s}catch(e){}document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'${THEME_COLOR.light}':'${THEME_COLOR.dark}')})()`,
          }}
        />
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
