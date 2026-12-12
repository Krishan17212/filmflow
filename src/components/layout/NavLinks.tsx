"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Bookmark, Compass, House } from "lucide-react";
import { cn } from "@/lib/utils";

export const navLinks = [
  { name: "Home", link: "/", icon: House, match: (p: string) => p === "/" || p.startsWith("/movie/") || p.startsWith("/tv/") || p.startsWith("/person/") },
  { name: "Explore", link: "/explore/movie", icon: Compass, match: (p: string) => p.startsWith("/explore") || p.startsWith("/search") },
  { name: "Library", link: "/library", icon: Bookmark, match: (p: string) => p.startsWith("/library") || p.startsWith("/lists") },
];

// The pill is measured inside the nav, so it slides between links instead of
// flying in from wherever the page was scrolled
const NavLinks = () => {
  const pathname = usePathname();
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const activeIndex = navLinks.findIndex((item) => item.match(pathname));

  useLayoutEffect(() => {
    const el = linkRefs.current[activeIndex];
    setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [activeIndex]);

  return (
    <nav aria-label="Main" className="relative isolate hidden items-center gap-1 overflow-hidden rounded-full md:flex">
      {pill && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ x: pill.left, width: pill.width }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="absolute top-0 left-0 -z-10 h-full rounded-full bg-secondary"
        />
      )}
      {navLinks.map((item, index) => {
        const active = index === activeIndex;
        const Icon = item.icon;
        return (
          <Link
            key={item.link}
            ref={(el) => {
              linkRefs.current[index] = el;
            }}
            href={item.link}
            aria-current={active ? "page" : undefined}
            className={cn("flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors", active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <Icon className="size-4" aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
};

export default NavLinks;
