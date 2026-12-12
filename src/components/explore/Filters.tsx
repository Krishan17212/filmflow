"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { LANGUAGES, cn } from "@/lib/utils";

interface FiltersProps {
  type: "movie" | "tv";
  genres: { id: number; name: string }[];
  providers: { id: number; name: string }[];
  sorts: { value: string; label: string }[];
}

const thisYear = new Date().getFullYear();
const years = Array.from({ length: 40 }, (_, i) => thisYear + 1 - i);

// Every filter lives in the url, so results can be shared and the back button works
const Filters = ({ type, genres, providers, sorts }: FiltersProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}?${next}`, { scroll: false }));
  };

  const genre = params.get("genre") || "";
  const hasFilters = ["genre", "year", "lang", "provider", "rating", "sort"].some((k) => params.get(k));
  const select = (key: string, label: string, options: { value: string; label: string }[], any: string) => (
    <label className="label">
      {label}
      <select className="field" value={params.get(key) || ""} onChange={(e) => setParam(key, e.target.value)}>
        <option value="">{any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className={cn("filter_bar surface mt-5 grid gap-3.5 p-4 transition-opacity", pending && "opacity-70")} aria-label="Filters">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Type" className="inline-flex gap-0.5 rounded-full border border-border bg-background p-1">
          {(["movie", "tv"] as const).map((t) => (
            <Link key={t} href={`/explore/${t}`} role="tab" aria-selected={t === type} className={cn("h-[30px] rounded-full px-3.5 text-[13px] leading-[30px] font-bold", t === type ? "bg-grad" : "text-muted-foreground hover:text-foreground")}>
              {t === "movie" ? "Movies" : "TV shows"}
            </Link>
          ))}
        </div>
        {hasFilters && (
          <button type="button" onClick={() => startTransition(() => router.replace(pathname, { scroll: false }))} className="flex items-center gap-1.5 text-[13px] font-semibold text-link">
            <RotateCcw className="size-3.5" /> Clear filters
          </button>
        )}
      </div>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5" role="group" aria-label="Genres">
        <button type="button" className="chip" aria-pressed={!genre} onClick={() => setParam("genre", "")}>
          All
        </button>
        {genres.map((g) => (
          <button key={g.id} type="button" className="chip" aria-pressed={genre === String(g.id)} onClick={() => setParam("genre", genre === String(g.id) ? "" : String(g.id))}>
            {g.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {select("year", "Year", years.map((y) => ({ value: String(y), label: String(y) })), "Any year")}
        {select("lang", "Language", LANGUAGES, "All languages")}
        {select("provider", "Where to watch", providers.map((p) => ({ value: String(p.id), label: p.name })), "Any service")}
        {select("sort", "Sort by", sorts.filter((s) => type === "movie" || s.value !== "revenue.desc").map((s) => ({ value: s.value === "popularity.desc" ? "" : s.value, label: s.label })), "Popularity")}
        {select("rating", "Min rating", ["8", "7", "6", "5"].map((r) => ({ value: r, label: `${r}+` })), "Any rating")}
      </div>
    </section>
  );
};

export default Filters;
