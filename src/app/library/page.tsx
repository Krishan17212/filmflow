import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, Eye, Heart, ListVideo } from "lucide-react";
import TitleCard from "@/components/title/TitleCard";
import EmptyState from "@/components/shared/EmptyState";
import ListCollage from "@/components/library/ListCollage";
import ListForm from "@/components/library/ListForm";
import WatchedRow from "@/components/library/WatchedRow";
import { GridSkeleton } from "@/components/shared/RowSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/session";
import { getLibrary } from "@/lib/queries";
import { dbToItem } from "@/lib/convert";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your library" };

const tabs = ["watchlist", "watched", "likes", "lists"] as const;

const LibraryContent = async ({ searchParams }: { searchParams: PageProps<"/library">["searchParams"] }) => {
  const user = await requireUser();
  const sp = await searchParams;
  const tab = tabs.find((t) => t === sp.tab) || "watchlist";
  const lib = await getLibrary(user.id);

  const counts = { watchlist: lib.watchlist.length, watched: lib.watched.length, likes: lib.likes.length, lists: lib.lists.length };
  const stats = [
    { label: "On watchlist", value: counts.watchlist, icon: Bookmark },
    { label: "Watched", value: counts.watched, icon: Eye },
    { label: "Hours watched", value: lib.hours, icon: ListVideo },
    { label: "Likes", value: counts.likes, icon: Heart },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
        {stats.map((s) => (
          <div key={s.label} className="surface px-4 py-3.5 sm:px-[18px] sm:py-4">
            <b className="block text-[26px] tabular-nums sm:text-[28px]">{s.value}</b>
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
              <s.icon className="size-3.5" aria-hidden="true" /> {s.label}
            </span>
          </div>
        ))}
      </div>

      <nav className="no-scrollbar mt-7 mb-5 flex gap-1.5 overflow-x-auto border-b border-border" aria-label="Library sections">
        {tabs.map((t) => (
          <Link key={t} href={t === "watchlist" ? "/library" : `/library?tab=${t}`} className="tab capitalize" aria-current={tab === t ? "page" : undefined}>
            {t} <span className="rounded-full bg-secondary px-1.5 text-[11.5px]">{counts[t]}</span>
          </Link>
        ))}
      </nav>

      {tab === "watchlist" &&
        (lib.watchlist.length ? (
          <div className="title-grid">
            {lib.watchlist.map((w) => (
              <TitleCard key={w.title.id} item={dbToItem(w.title)} showRating={false} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Bookmark />} title="Your watchlist is empty" text="Tap + on any movie or show to save it for later." href="/explore/movie" cta="Explore titles" />
        ))}

      {tab === "likes" &&
        (lib.likes.length ? (
          <div className="title-grid">
            {lib.likes.map((l) => (
              <TitleCard key={l.title.id} item={dbToItem(l.title)} showRating={false} />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Heart />} title="No likes yet" text="Hearts you give show up here." href="/" cta="Find something to love" />
        ))}

      {tab === "watched" &&
        (lib.watched.length ? (
          <div className="grid gap-2.5">
            {lib.watched.map((w) => (
              <WatchedRow
                key={w.title.id}
                titleId={w.title.id}
                href={`/${w.title.mediaType}/${w.title.tmdbId}`}
                name={w.title.name}
                year={w.title.year}
                poster={w.title.posterPath}
                rating={w.rating}
                note={w.note}
                watchedAt={w.watchedAt}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={<Eye />} title="Nothing watched yet" text="Rate a title or tap “Mark as watched” on its page." href="/" cta="Browse titles" />
        ))}

      {tab === "lists" && (
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 lg:gap-[18px]">
          {lib.lists.map((l) => (
            <Link key={l.id} href={`/lists/${l.id}`} className="surface block p-3 transition-colors hover:border-primary">
              <ListCollage posters={l.items.map((i) => i.title)} />
              <h3 className="mt-3 truncate text-[17px] font-extrabold">{l.name}</h3>
              <p className="text-[13px] text-muted-foreground">
                {l._count.items} title{l._count.items === 1 ? "" : "s"} · {l.isPublic ? "Public" : "Private"} · {formatDate(l.updatedAt, { month: "short", day: "numeric" })}
              </p>
            </Link>
          ))}
          <ListForm trigger="card" />
        </div>
      )}
    </>
  );
};

export default function LibraryPage({ searchParams }: PageProps<"/library">) {
  return (
    <main className="wrap">
      <div className="pt-8 pb-5">
        <h1 className="display text-[clamp(28px,4vw,40px)]">Your library</h1>
        <p className="text-muted-foreground">Everything you&apos;ve saved, liked and watched, synced to your account.</p>
      </div>
      <Suspense
        fallback={
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-[86px] rounded-2xl" />
              ))}
            </div>
            <Skeleton className="mt-7 mb-5 h-10 w-80" />
            <GridSkeleton count={6} />
          </>
        }
      >
        <LibraryContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
