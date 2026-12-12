import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import Poster from "@/components/title/Poster";
import Ring from "@/components/title/Ring";
import TitleActions from "@/components/title/TitleActions";
import YourActivity from "@/components/title/YourActivity";
import Videos from "@/components/title/Videos";
import Comments from "@/components/title/Comments";
import { Skeleton } from "@/components/ui/skeleton";
import { getTitle, img, type MediaType, type TitleDetails } from "@/lib/tmdb";
import { getTitleSocial } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import { formatDate, formatNumber, initials, languageName, runtimeText } from "@/lib/utils";

const Providers = ({ watch }: { watch: TitleDetails["watch"] }) => {
  const groups = [
    { label: "Stream", items: watch.stream },
    { label: "Rent", items: watch.rent },
    { label: "Buy", items: watch.buy },
  ].filter((g) => g.items.length);

  return (
    <div className="surface p-[18px]">
      <h3 className="kicker">Where to watch · India</h3>
      {groups.length ? (
        <div className="grid gap-3">
          {groups.map((g) => (
            <div key={g.label}>
              <p className="mb-1.5 text-xs font-bold text-muted-foreground">{g.label}</p>
              <div className="flex flex-wrap gap-2">
                {g.items.slice(0, 6).map((p) => (
                  <span key={p.name} title={p.name} className="relative size-10 overflow-hidden rounded-[10px] border border-border">
                    <Image src={img(p.logo, "w92")!} alt={p.name} fill sizes="40px" className="object-cover" />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Not streaming in India right now.</p>
      )}
      {watch.link && (
        <a href={watch.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-link">
          All options on TMDB <ExternalLink className="size-3.5" />
        </a>
      )}
      <p className="mt-2 text-[11.5px] text-muted-foreground">Data from JustWatch</p>
    </div>
  );
};

// Counts and the comment thread are per user, so they stream in
const Community = async ({ type, id }: { type: MediaType; id: number }) => {
  const social = await getTitleSocial(type, id);
  return (
    <div className="surface p-[18px]">
      <h3 className="kicker">Community</h3>
      <p className="text-sm">
        <b>{formatNumber(social.likes)}</b> like{social.likes === 1 ? "" : "s"} · <b>{formatNumber(social.saves)}</b> on watchlists · <b>{formatNumber(social.count)}</b> comment{social.count === 1 ? "" : "s"}
      </p>
    </div>
  );
};

const CommentsSection = async ({ title }: { title: TitleDetails }) => {
  const user = await getCurrentUser();
  const social = await getTitleSocial(title.type, title.id, user?.id);
  return (
    <Comments
      title={{ tmdbId: title.id, type: title.type, name: title.name, poster: title.poster, year: title.year }}
      comments={social.comments}
      count={social.count}
      me={user ? { username: user.username, name: user.name, imageUrl: user.imageUrl } : null}
    />
  );
};

const TitleContent = async ({ type, params }: { type: MediaType; params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const tmdbId = Number(id);
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) notFound();
  const t = await getTitle(type, tmdbId);
  if (!t) notFound();

  const input = { tmdbId: t.id, type: t.type, name: t.name, poster: t.poster, year: t.year, runtime: t.runtime ?? null, genres: t.genres };
  const length = type === "tv" ? (t.seasons ? `${t.seasons} season${t.seasons > 1 ? "s" : ""}` : null) : runtimeText(t.runtime);

  return (
    <>
      <section className="title_banner relative overflow-hidden pt-8 pb-8 sm:pt-10">
        {t.backdrop && <Image src={img(t.backdrop, "w1280")!} alt="" fill priority sizes="100vw" className="object-cover opacity-30 blur-[2px] dark:opacity-40" />}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,var(--background)_92%),linear-gradient(90deg,var(--background)_8%,transparent_75%)]" />

        <div className="wrap relative z-[1] grid gap-7 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)_300px] lg:gap-9">
          <Poster path={t.poster} name={t.name} priority sizes="(max-width: 768px) 180px, 260px" className="w-[160px] shadow-[0_24px_50px_-20px_rgba(0,0,0,.6)] sm:w-[200px] md:w-full" />

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {t.genres.map((g) => (
                <span key={g} className="badge">
                  {g}
                </span>
              ))}
              {t.cert && <span className="badge">{t.cert}</span>}
            </div>
            <h1 className="display mt-3 text-[clamp(30px,5vw,54px)]">
              {t.name} {t.year && <span className="font-medium text-muted-foreground">({t.year})</span>}
            </h1>
            {t.tagline && <p className="mt-1.5 text-muted-foreground italic">{t.tagline}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-sm">
              <Ring value={t.rating} />
              <span>
                <b>{t.rating ? t.rating.toFixed(1) : "–"}</b> <span className="text-muted-foreground">TMDB · {formatNumber(t.votes || 0)} votes</span>
              </span>
              {length && <span className="hidden size-1 rounded-full bg-muted-foreground sm:block" />}
              {length && <span>{length}</span>}
              {t.releaseDate && <span className="hidden size-1 rounded-full bg-muted-foreground sm:block" />}
              {t.releaseDate && <span>{formatDate(t.releaseDate)}</span>}
              <span className="hidden size-1 rounded-full bg-muted-foreground sm:block" />
              <span>{languageName(t.language)}</span>
            </div>

            <TitleActions title={input} videos={t.videos} />

            {t.overview && (
              <div className="mt-6 max-w-[660px]">
                <h3 className="kicker">Overview</h3>
                <p className="text-[15.5px] leading-relaxed">{t.overview}</p>
              </div>
            )}
            {t.crew.length > 0 && (
              <div className="mt-6 grid max-w-[660px] grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                {t.crew.map((c) => (
                  <div key={`${c.name}-${c.job}`}>
                    <b className="block">{c.name}</b>
                    <span className="text-muted-foreground">{c.job}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="grid content-start gap-3.5 md:col-span-2 md:grid-cols-3 lg:col-span-1 lg:grid-cols-1">
            <YourActivity title={input} />
            <Providers watch={t.watch} />
            <Suspense fallback={<Skeleton className="h-[86px] rounded-2xl" />}>
              <Community type={type} id={t.id} />
            </Suspense>
          </aside>
        </div>
      </section>

      <main className="wrap">
        {t.cast.length > 0 && (
          <section className="mt-6">
            <h2 className="section-title mb-4">Top cast</h2>
            <div className="grid auto-cols-[104px] grid-flow-col gap-4 overflow-x-auto pb-2 sm:auto-cols-[120px] sm:gap-[18px]">
              {t.cast.map((c) => (
                <Link key={`${c.id}-${c.character}`} href={`/person/${c.id}`} className="group flex flex-col items-center text-center text-[13.5px]">
                  <span className="relative mb-2.5 grid size-[88px] place-items-center overflow-hidden rounded-full bg-secondary text-2xl font-extrabold text-muted-foreground sm:size-24">
                    {c.photo ? <Image src={img(c.photo, "w185")!} alt="" fill sizes="96px" className="object-cover transition-transform group-hover:scale-105" /> : initials(c.name)}
                  </span>
                  <b className="leading-snug">{c.name}</b>
                  <span className="line-clamp-2 text-muted-foreground">{c.character}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {t.videos.length > 0 && <Videos videos={t.videos} />}

        <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Suspense
            fallback={
              <section className="mt-11">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="mt-4 h-28 rounded-2xl" />
              </section>
            }
          >
            <CommentsSection title={t} />
          </Suspense>
          {t.similar.length > 0 && (
            <section className="mt-11 min-w-0 lg:mt-11">
              <h2 className="section-title mb-4">More like this</h2>
              <div className="row-track lg:grid lg:grid-flow-row lg:grid-cols-2 lg:overflow-visible">
                {t.similar.slice(0, 6).map((item) => (
                  <SimilarCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
};

const SimilarCard = ({ item }: { item: TitleDetails["similar"][number] }) => (
  <Link href={`/${item.type}/${item.id}`} className="group block min-w-0">
    <Poster path={item.poster} name={item.name} sizes="150px" className="transition-transform group-hover:-translate-y-1" />
    <b className="mt-2 block truncate text-[13.5px]">{item.name}</b>
    <span className="text-[12.5px] text-muted-foreground">{item.year || "TBA"}</span>
  </Link>
);

export const TitleSkeleton = () => (
  <div className="wrap grid gap-7 pt-10 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)_300px]" aria-busy="true" aria-label="Loading">
    <Skeleton className="aspect-[2/3] w-[160px] rounded-[10px] sm:w-[200px] md:w-full" />
    <div>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-4 h-12 w-3/4" />
      <Skeleton className="mt-4 h-10 w-1/2" />
      <Skeleton className="mt-8 h-24 w-full" />
    </div>
    <Skeleton className="hidden h-64 rounded-2xl lg:block" />
  </div>
);

const TitlePage = ({ type, params }: { type: MediaType; params: Promise<{ id: string }> }) => {
  return (
    <Suspense fallback={<TitleSkeleton />}>
      <TitleContent type={type} params={params} />
    </Suspense>
  );
};

export default TitlePage;
