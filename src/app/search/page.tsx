import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import TitleCard from "@/components/title/TitleCard";
import SearchBox from "@/components/layout/SearchBox";
import EmptyState from "@/components/shared/EmptyState";
import { GridSkeleton } from "@/components/shared/RowSkeleton";
import { search, img } from "@/lib/tmdb";
import { cn, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Search" };

const tabs = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "TV shows" },
  { value: "people", label: "People" },
];

const Results = async ({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) => {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 80);
  const tab = typeof sp.tab === "string" && tabs.some((t) => t.value === sp.tab) ? sp.tab : "all";

  if (!q) {
    return <EmptyState icon={<Search />} title="Search FilmFlow" text="Find any movie, show or person. Try “Panchayat”, “Nolan” or “Dune”." />;
  }

  const data = await search(q);
  const items = tab === "all" ? data.items : tab === "people" ? [] : data.items.filter((i) => i.type === tab);
  const people = tab === "all" || tab === "people" ? data.people : [];
  const counts: Record<string, number> = {
    all: data.items.length + data.people.length,
    movie: data.items.filter((i) => i.type === "movie").length,
    tv: data.items.filter((i) => i.type === "tv").length,
    people: data.people.length,
  };

  return (
    <>
      <div className="pt-8">
        <p className="text-muted-foreground">Results for</p>
        <h1 className="display text-[clamp(28px,4vw,40px)] break-words">“{q}”</h1>
      </div>
      <nav className="no-scrollbar mt-5 mb-6 flex gap-1.5 overflow-x-auto border-b border-border" aria-label="Result types">
        {tabs.map((t) => (
          <Link key={t.value} href={`/search?q=${encodeURIComponent(q)}${t.value === "all" ? "" : `&tab=${t.value}`}`} className="tab" aria-current={tab === t.value ? "page" : undefined}>
            {t.label} <span className="rounded-full bg-secondary px-1.5 text-[11.5px]">{counts[t.value]}</span>
          </Link>
        ))}
      </nav>

      {people.length > 0 && (
        <section className="mb-8">
          {tab === "all" && <h2 className="mb-3 text-lg font-extrabold">People</h2>}
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {people.slice(0, tab === "all" ? 4 : 20).map((p) => (
              <Link key={p.id} href={`/person/${p.id}`} className="surface flex items-center gap-3 p-3 transition-colors hover:border-primary">
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-extrabold text-muted-foreground">
                  {p.photo ? <Image src={img(p.photo, "w185")!} alt="" fill sizes="48px" className="object-cover" /> : initials(p.name)}
                </span>
                <span className="min-w-0">
                  <b className="block truncate">{p.name}</b>
                  <span className="text-[12.5px] text-muted-foreground">{p.knownFor || "Person"}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {items.length > 0 ? (
        <section>
          {tab === "all" && people.length > 0 && <h2 className="mb-3 text-lg font-extrabold">Movies and shows</h2>}
          <div className="title-grid">
            {items.map((item) => (
              <TitleCard key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>
        </section>
      ) : (
        !people.length && <EmptyState title={`No results for “${q}”`} text="Check the spelling or try a movie, show or person name." />
      )}
    </>
  );
};

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="wrap">
      {/* Phones get their own search box, the header one is hidden there */}
      <Suspense>
        <SearchBox className={cn("mt-6 block max-w-none md:hidden")} />
      </Suspense>
      <Suspense fallback={<div className="pt-24"><GridSkeleton /></div>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
