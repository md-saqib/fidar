import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import Grain from "@/components/motion/Grain";
import Nav from "@/components/Nav";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";
import { DEFAULT_THEME, THEME_COLOR, THEME_KEY } from "@/lib/theme";
import Providers from "./providers";
import "./globals.css";

// self-hosted Google Fonts latin subsets so builds don't depend on fonts.googleapis.com
const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 800",
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  weight: "400 700",
  variable: "--font-jetbrains",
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
  themeColor: THEME_COLOR[DEFAULT_THEME],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var t='${DEFAULT_THEME}';try{var s=localStorage.getItem('${THEME_KEY}');if(s==='dark'||s==='light')t=s}catch(e){}document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'${THEME_COLOR.light}':'${THEME_COLOR.dark}')})()`,
          }}
        />
        <link rel="preload" as="video" type="video/mp4" href="/hero.mp4" />
      </head>
      <body className="bg-canvas font-sans text-ink antialiased">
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
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
