import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import Providers from "@/components/Providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BottomNav from "@/components/layout/BottomNav";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "FilmFlow · Track what you watch, save what's next", template: "%s · FilmFlow" },
  description: "Browse movies and TV shows, see where to stream them in India, keep a watchlist, rate what you've seen and talk about it.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#04152d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html lang="en" className={jakarta.variable} suppressHydrationWarning>
        <body className="min-h-dvh overflow-x-hidden">
          <Providers>
            <Header />
            {children}
            <Footer />
            <Suspense>
              <BottomNav />
            </Suspense>
            <Toaster position="bottom-center" richColors offset={{ bottom: 84 }} mobileOffset={{ bottom: 84 }} />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
