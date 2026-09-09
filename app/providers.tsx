"use client";

import Cursor from "@/components/motion/Cursor";
import Loader from "@/components/motion/Loader";
import ScrollProgress from "@/components/motion/ScrollProgress";
import SmoothScroll from "@/components/motion/SmoothScroll";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Loader />
      <Cursor />
      <ScrollProgress />
      {children}
    </>
  );
}
