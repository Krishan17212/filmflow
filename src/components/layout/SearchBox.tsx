"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, User } from "lucide-react";
import { img } from "@/lib/tmdb-image";
import { cn } from "@/lib/utils";

interface Suggestion {
  id: number;
  kind: "movie" | "tv" | "person";
  name: string;
  sub: string;
  image: string | null;
}

// Header search with live suggestions, "/" focuses it
const SearchBox = ({ className }: { className?: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(pathname === "/search" ? params.get("q") || "" : "");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // Debounced suggestions
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((res) => res.json())
        .then((data) => {
          setResults(data.results || []);
          setActive(-1);
        })
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || "").toLowerCase();
      if (e.key === "/" && !["input", "textarea", "select"].includes(tag)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const shown = query.trim().length >= 2 ? results : [];

  const go = (href: string) => {
    setOpen(false);
    inputRef.current?.blur();
    router.push(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && shown[active]) return go(hrefOf(shown[active]));
    const q = query.trim();
    if (q) go(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <form role="search" onSubmit={handleSubmit} className={cn("search_box relative ml-auto hidden w-full max-w-[380px] md:block", className)}>
      <label htmlFor="site-search" className="sr-only">
        Search movies, shows and people
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[17px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        ref={inputRef}
        id="site-search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        // mousedown on a suggestion fires before this blur
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={handleKeyDown}
        placeholder="Search movies, shows, people"
        autoComplete="off"
        role="combobox"
        aria-expanded={open && shown.length > 0}
        aria-controls="search-suggestions"
        className="field h-10 rounded-full pr-9 pl-10 text-sm"
      />
      <kbd className="absolute top-1/2 right-3 -translate-y-1/2 rounded-[5px] border border-border px-1.5 text-[11px] font-bold text-muted-foreground">/</kbd>

      {open && shown.length > 0 && (
        <ul id="search-suggestions" role="listbox" className="absolute inset-x-0 top-12 z-50 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 soft">
          {shown.map((s, index) => (
            <li key={`${s.kind}-${s.id}`} role="option" aria-selected={index === active}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(hrefOf(s));
                }}
                className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left", index === active ? "bg-secondary" : "hover:bg-secondary")}
              >
                <span className={cn("relative grid w-8 shrink-0 place-items-center overflow-hidden bg-secondary", s.kind === "person" ? "size-8 rounded-full" : "aspect-[2/3] rounded-md")}>
                  {s.image ? <Image src={img(s.image, "w92")!} alt="" fill sizes="32px" className="object-cover" /> : <User className="size-4 text-muted-foreground" />}
                </span>
                <span className="min-w-0">
                  <b className="block truncate text-sm">{s.name}</b>
                  <span className="block truncate text-xs text-muted-foreground">{s.sub}</span>
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="submit" className="w-full rounded-xl px-2 py-2 text-left text-[13px] font-semibold text-link hover:bg-secondary">
              See all results for “{query.trim()}”
            </button>
          </li>
        </ul>
      )}
    </form>
  );
};

const hrefOf = (s: Suggestion) => (s.kind === "person" ? `/person/${s.id}` : `/${s.kind}/${s.id}`);

export default SearchBox;
