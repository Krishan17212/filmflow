import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Eye, Heart, MessageCircle, Star } from "lucide-react";
import Poster from "@/components/title/Poster";
import ListCollage from "@/components/library/ListCollage";
import ShareButton from "@/components/shared/ShareButton";
import { Skeleton } from "@/components/ui/skeleton";
import { getProfile } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import { formatDate, initials, timeAgo } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

const MONTHS = "JFMAMJJASOND";

const ProfileContent = async ({ params }: { params: PageProps<"/u/[username]">["params"] }) => {
  const { username } = await params;
  const [profile, me] = await Promise.all([getProfile(decodeURIComponent(username)), getCurrentUser()]);
  if (!profile) notFound();
  const { user, stats, genres, months, year, lists, recent } = profile;
  const isMe = me?.id === user.id;
  const max = Math.max(1, ...months);

  const kpis = [
    { label: "Hours watched", value: stats.hours, icon: Clock },
    { label: "Titles watched", value: stats.watched, icon: Eye },
    { label: "Likes", value: stats.likes, icon: Heart },
    { label: stats.average ? "Average rating" : "Comments", value: stats.average ?? stats.comments, icon: stats.average ? Star : MessageCircle },
  ];

  return (
    <>
      <section className="flex flex-wrap items-center gap-5 pt-8 sm:gap-6">
        <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-[28px] font-extrabold sm:size-24 sm:text-[32px]">
          {user.imageUrl ? <Image src={user.imageUrl} alt="" width={96} height={96} className="size-full object-cover" /> : initials(user.name || user.username)}
        </span>
        <div className="min-w-0">
          <h1 className="display text-[clamp(26px,4vw,34px)] break-words">{user.name || user.username}</h1>
          <p className="text-muted-foreground">
            @{user.username} · joined {formatDate(user.createdAt, { month: "short", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2 sm:ml-auto">
          {isMe && (
            <Link href="/library" className="btn btn-ghost btn-sm">
              Your library
            </Link>
          )}
          <ShareButton title={`@${user.username} on FilmFlow`} className="btn btn-ghost btn-sm" />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
        {kpis.map((k) => (
          <div key={k.label} className="surface min-w-0 px-4 py-3.5 sm:px-[18px] sm:py-4">
            <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-muted-foreground">
              <k.icon className="size-[15px]" aria-hidden="true" /> {k.label}
            </span>
            <b className="mt-1 block text-[28px] tracking-[-0.02em] tabular-nums sm:text-[30px]">{k.value}</b>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="surface p-5">
          <h2 className="mb-4 text-lg font-extrabold">{isMe ? "Your" : "Their"} {year} in movies</h2>
          <div className="flex h-[150px] items-end gap-1 sm:gap-1.5" role="img" aria-label={`Titles watched per month in ${year}: ${months.join(", ")}`}>
            {months.map((v, i) => (
              <div key={i} className="grid h-full flex-1 content-end justify-items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="text-[10.5px] font-bold text-foreground tabular-nums">{v || ""}</span>
                <i className="block w-full rounded-t-[5px] rounded-b-[2px] bg-grad" style={{ height: `${Math.max(v ? 6 : 2, (v / max) * 110)}px`, opacity: v ? 1 : 0.25 }} />
                {MONTHS[i]}
              </div>
            ))}
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="mb-2 text-lg font-extrabold">Top genres</h2>
          {genres.length ? (
            genres.map((g) => (
              <div key={g.name} className="mt-2.5 grid grid-cols-[96px_minmax(0,1fr)_40px] items-center gap-2.5 text-[13.5px]">
                <span className="truncate">{g.name}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-secondary">
                  <i className="block h-full rounded-full bg-grad" style={{ width: `${Math.max(4, g.percent)}%` }} />
                </span>
                <b className="text-right tabular-nums">{g.percent}%</b>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Shows up after rating a few titles.</p>
          )}
        </section>

        <section className="surface p-5">
          <h2 className="mb-2 text-lg font-extrabold">Recently watched</h2>
          {recent.length ? (
            recent.map((r) => (
              <Link key={r.title.id} href={`/${r.title.mediaType}/${r.title.tmdbId}`} className="flex items-center gap-3 border-b border-border py-2.5 text-sm last:border-b-0">
                <Poster path={r.title.posterPath} name={r.title.name} sizes="34px" rounded="rounded" className="w-[34px] shrink-0" />
                <span className="min-w-0 flex-1 truncate">
                  <b>{r.title.name}</b> {r.rating && <span className="text-muted-foreground">· {r.rating}/10</span>}
                </span>
                <time className="text-[12.5px] whitespace-nowrap text-muted-foreground">{timeAgo(r.watchedAt)}</time>
              </Link>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Nothing yet.</p>
          )}
        </section>

        <section className="surface p-5">
          <h2 className="mb-3 text-lg font-extrabold">Public lists</h2>
          {lists.length ? (
            <div className="grid gap-3">
              {lists.slice(0, 4).map((l) => (
                <Link key={l.id} href={`/lists/${l.id}`} className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-3 rounded-xl p-1 hover:bg-secondary">
                  <ListCollage posters={l.items.map((i) => i.title)} />
                  <span className="min-w-0">
                    <b className="block truncate">{l.name}</b>
                    <span className="text-[13px] text-muted-foreground">{l._count.items} titles</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No public lists yet.</p>
          )}
        </section>
      </div>
    </>
  );
};

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <main className="wrap">
      <Suspense
        fallback={
          <div className="pt-8">
            <div className="flex items-center gap-5">
              <Skeleton className="size-24 rounded-full" />
              <Skeleton className="h-10 w-56" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-[92px] rounded-2xl" />
              ))}
            </div>
          </div>
        }
      >
        <ProfileContent params={params} />
      </Suspense>
    </main>
  );
}
