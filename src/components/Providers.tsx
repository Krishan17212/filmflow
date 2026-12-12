"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import LibraryProvider from "@/components/LibraryProvider";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <LibraryProvider>{children}</LibraryProvider>
      </MotionConfig>
    </ThemeProvider>
  );
};

export default Providers;
