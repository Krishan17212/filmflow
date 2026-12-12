import { Suspense } from "react";
import Image from "next/image";
import Row from "@/components/home/Row";
import TabbedRow from "@/components/home/TabbedRow";
import HeroSearch from "@/components/home/HeroSearch";
import RowSkeleton from "@/components/shared/RowSkeleton";
import { getList, getTitle, getTrending, img } from "@/lib/tmdb";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

// One row failing (TMDB hiccup) shouldn't take the whole page down
const safe = <T,>(load: () => Promise<T>) => load().catch(() => null);

// Backdrop from today's #1 trending title
const Hero = async () => {
  const trending = (await safe(() => getTrending("day"))) || [];
  const top = trending.find((t) => t.backdrop);

  return (
    <section className="hero_section relative -mt-16 grid min-h-[440px] place-items-center overflow-hidden pt-16 text-center sm:min-h-[520px]">
      {top && (
        <Image src={img(top.backdrop, "w1280")!} alt="" fill priority sizes="100vw" className="object-cover opacity-45 dark:opacity-55" />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--hero-fade)_30%,transparent),var(--hero-fade)_96%)]" />
      <div className="hero_inner relative z-[1] w-full max-w-[760px] px-4 sm:px-6">
        <h1 className="display text-[clamp(44px,8vw,76px)]">Welcome.</h1>
        <p className="mt-3 text-[clamp(15px,2.2vw,19px)] text-foreground/85">
          Millions of movies, TV shows and people to discover. Like, save and review them all in one place.
        </p>
        <HeroSearch />
        {top && (
          <p className="mt-5 text-[13px] text-muted-foreground">
            Backdrop: <span className="font-semibold text-foreground">{top.name}</span>, #1 trending today
          </p>
        )}
      </div>
    </section>
  );
};

const HeroFallback = () => <section className="-mt-16 min-h-[440px] pt-16 sm:min-h-[520px]" aria-hidden="true" />;

const TrendingRow = async () => {
  const data = await safe(() => Promise.all([getTrending("day"), getTrending("week")]));
  if (!data) return null;
  const [day, week] = data;
  return (
    <TabbedRow
      title="Trending"
      sub="What people are watching"
      tabs={[
        { value: "day", label: "Today", items: day },
        { value: "week", label: "This week", items: week },
      ]}
    />
  );
};

const PopularRow = async () => {
  const data = await safe(() => Promise.all([getList("movie", "popular"), getList("tv", "popular")]));
  if (!data) return null;
  const [movies, tv] = data;
  return (
    <TabbedRow
      title="What's popular"
      tabs={[
        { value: "movie", label: "Movies", items: movies },
        { value: "tv", label: "TV shows", items: tv },
      ]}
    />
  );
};

const InCinemasRow = async () => {
  const data = await safe(() => Promise.all([getList("movie", "now_playing"), getList("movie", "upcoming")]));
  if (!data) return null;
  const [now, upcoming] = data;
  return (
    <TabbedRow
      title="In cinemas"
      sub="Releases in India"
      tabs={[
        { value: "now", label: "Now playing", items: now },
        { value: "soon", label: "Coming soon", items: upcoming },
      ]}
    />
  );
};

const TopRatedRow = async () => {
  const data = await safe(() => Promise.all([getList("movie", "top_rated"), getList("tv", "top_rated")]));
  if (!data) return null;
  const [movies, tv] = data;
  return (
    <TabbedRow
      title="Top rated"
      tabs={[
        { value: "movie", label: "Movies", items: movies },
        { value: "tv", label: "TV shows", items: tv },
      ]}
    />
  );
};

// Signed in only: picks from the last thing they liked
const BecauseYouLiked = async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const last = await prisma.like.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { title: true } });
  if (!last) return null;
  const details = await safe(() => getTitle(last.title.mediaType, last.title.tmdbId));
  if (!details?.similar.length) return null;
  return <Row title={`Because you liked ${last.title.name}`} sub="Picked from your likes" items={details.similar} />;
};

export default function Home() {
  return (
    <>
      <Suspense fallback={<HeroFallback />}>
        <Hero />
      </Suspense>
      <main className="wrap">
        <Suspense fallback={<RowSkeleton />}>
          <TrendingRow />
        </Suspense>
        <Suspense fallback={null}>
          <BecauseYouLiked />
        </Suspense>
        <Suspense fallback={<RowSkeleton />}>
          <PopularRow />
        </Suspense>
        <Suspense fallback={<RowSkeleton />}>
          <InCinemasRow />
        </Suspense>
        <Suspense fallback={<RowSkeleton />}>
          <TopRatedRow />
        </Suspense>
      </main>
    </>
  );
}
