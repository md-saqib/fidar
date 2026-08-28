"use client";

import { ThemeProvider } from "next-themes";
import Cursor from "@/components/motion/Cursor";
import Loader from "@/components/motion/Loader";
import ScrollProgress from "@/components/motion/ScrollProgress";
import SmoothScroll from "@/components/motion/SmoothScroll";

/**
 * Everything that has to exist once, above the page, and needs the client.
 * Kept separate from layout.tsx so the layout itself stays a server component
 * and the fonts and metadata are never pulled into the client bundle.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <SmoothScroll />
      <Loader />
      <Cursor />
      <ScrollProgress />
      {children}
    </ThemeProvider>
  );
}
