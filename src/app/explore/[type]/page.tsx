import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Filters from "@/components/explore/Filters";
import ExploreGrid from "@/components/explore/ExploreGrid";
import EmptyState from "@/components/shared/EmptyState";
import { GridSkeleton } from "@/components/shared/RowSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SORTS, discover, getGenres, getProviders, type MediaType } from "@/lib/tmdb";
import { formatNumber } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/explore/[type]">): Promise<Metadata> {
  const { type } = await params;
  return { title: type === "tv" ? "Explore TV shows" : "Explore movies" };
}

const pick = (value: string | string[] | undefined) => (typeof value === "string" ? value.slice(0, 40) : undefined);

const Results = async ({ type, searchParams }: { type: MediaType; searchParams: PageProps<"/explore/[type]">["searchParams"] }) => {
  const sp = await searchParams;
  const filters = { genre: pick(sp.genre), year: pick(sp.year), lang: pick(sp.lang), sort: pick(sp.sort), rating: pick(sp.rating), provider: pick(sp.provider) };
  const data = await discover(type, filters);
  const query = new URLSearchParams({ type, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) } as Record<string, string>).toString();

  if (!data.items.length) {
    return <EmptyState title="No titles match" text="Try another genre, a different year or a lower minimum rating." href={`/explore/${type}`} cta="Clear filters" />;
  }

  return (
    <>
      <p className="mt-5 mb-3.5 text-sm text-muted-foreground">
        <b className="text-foreground">{formatNumber(data.total)}</b> {type === "tv" ? "shows" : "movies"}
      </p>
      {/* key resets the list when filters change */}
      <ExploreGrid key={query} initial={data.items} totalPages={data.totalPages} query={query} />
    </>
  );
};

const ExploreContent = async ({ params, searchParams }: PageProps<"/explore/[type]">) => {
  const { type: raw } = await params;
  if (raw !== "movie" && raw !== "tv") notFound();
  const type = raw as MediaType;
  const [genres, providers] = await Promise.all([getGenres(type), getProviders(type)]);

  return (
    <>
      <Suspense>
        <Filters type={type} genres={genres} providers={providers} sorts={SORTS} />
      </Suspense>
      <Suspense
        fallback={
          <div className="mt-5">
            <Skeleton className="mb-4 h-4 w-32" />
            <GridSkeleton />
          </div>
        }
      >
        <Results type={type} searchParams={searchParams} />
      </Suspense>
    </>
  );
};

export default function ExplorePage(props: PageProps<"/explore/[type]">) {
  return (
    <main className="wrap">
      <div className="pt-8">
        <h1 className="display text-[clamp(28px,4vw,40px)]">Explore</h1>
        <p className="text-muted-foreground">Filter by genre, year, language and where it&apos;s streaming.</p>
      </div>
      <Suspense fallback={<Skeleton className="mt-5 h-[190px] rounded-2xl" />}>
        <ExploreContent {...props} />
      </Suspense>
    </main>
  );
}
