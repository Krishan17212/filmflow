"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Compass, House, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { name: "Home", link: "/", icon: House, match: (p: string) => p === "/" || p.startsWith("/movie/") || p.startsWith("/tv/") },
  { name: "Explore", link: "/explore/movie", icon: Compass, match: (p: string) => p.startsWith("/explore") },
  { name: "Search", link: "/search", icon: Search, match: (p: string) => p.startsWith("/search") || p.startsWith("/person") },
  { name: "Library", link: "/library", icon: Bookmark, match: (p: string) => p.startsWith("/library") || p.startsWith("/lists") },
  { name: "Profile", link: "/me", icon: User, match: (p: string) => p.startsWith("/u/") || p.startsWith("/admin") },
];

// Phone tab bar, the header nav is hidden below md
const BottomNav = () => {
  const pathname = usePathname();
  if (pathname.startsWith("/sign-")) return null;

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-[var(--header)] px-1 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      {items.map((item) => {
        const active = item.match(pathname);
        const Icon = item.icon;
        return (
          <Link key={item.name} href={item.link} aria-current={active ? "page" : undefined} className={cn("grid justify-items-center gap-0.5 py-1 text-[11px] font-semibold", active ? "text-link" : "text-muted-foreground")}>
            <Icon className="size-[21px]" aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNav;
