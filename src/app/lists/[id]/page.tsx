import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListVideo } from "lucide-react";
import Poster from "@/components/title/Poster";
import EmptyState from "@/components/shared/EmptyState";
import ListForm from "@/components/library/ListForm";
import ListOwnerActions, { RemoveFromList } from "@/components/library/ListOwnerActions";
import ShareButton from "@/components/shared/ShareButton";
import { Skeleton } from "@/components/ui/skeleton";
import { getListPage } from "@/lib/queries";
import { getCurrentUser } from "@/lib/session";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "List" };

const ListContent = async ({ params }: { params: PageProps<"/lists/[id]">["params"] }) => {
  const { id } = await params;
  const [list, user] = await Promise.all([getListPage(id), getCurrentUser()]);
  const mine = !!user && list?.userId === user.id;
  // Private lists only exist for their owner
  if (!list || (!list.isPublic && !mine)) notFound();

  return (
    <>
      <section className="grid gap-5 pt-8 pb-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="min-w-0">
          <Link href={`/u/${list.user.username}`} className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <span className="grid size-7 place-items-center overflow-hidden rounded-full bg-grad text-[11px] font-extrabold">
              {list.user.imageUrl ? <Image src={list.user.imageUrl} alt="" width={28} height={28} /> : initials(list.user.name || list.user.username)}
            </span>
            <b className="text-foreground">{list.user.name || list.user.username}</b> · updated {formatDate(list.updatedAt, { month: "short", day: "numeric" })}
          </Link>
          <h1 className="display mt-3 text-[clamp(30px,5vw,50px)] break-words">{list.name}</h1>
          {list.description && <p className="mt-2 max-w-[640px] text-muted-foreground">{list.description}</p>}
          <div className="mt-3.5 flex flex-wrap gap-2">
            <span className="badge">
              {list.items.length} title{list.items.length === 1 ? "" : "s"}
            </span>
            <span className="badge">{list.isPublic ? "Public" : "Private"}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {mine && <ListForm list={{ id: list.id, name: list.name, description: list.description, isPublic: list.isPublic }} />}
          {mine && <ListOwnerActions listId={list.id} />}
          {list.isPublic && <ShareButton title={list.name} />}
        </div>
      </section>

      {list.items.length ? (
        <ol className="grid gap-3">
          {list.items.map((item, index) => {
            const href = `/${item.title.mediaType}/${item.title.tmdbId}`;
            return (
              <li key={item.titleId} className="surface grid grid-cols-[28px_52px_minmax(0,1fr)_auto] items-center gap-3 p-3 sm:grid-cols-[44px_64px_minmax(0,1fr)_auto] sm:gap-4">
                <span className="text-center text-2xl font-extrabold text-muted-foreground tabular-nums sm:text-3xl">{index + 1}</span>
                <Link href={href}>
                  <Poster path={item.title.posterPath} name={item.title.name} sizes="64px" rounded="rounded-md" />
                </Link>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold">
                    <Link href={href} className="hover:underline">
                      {item.title.name}
                    </Link>{" "}
                    {item.title.year && <span className="font-medium text-muted-foreground">({item.title.year})</span>}
                  </h3>
                  <p className="text-[13px] text-muted-foreground">{item.title.mediaType === "tv" ? "TV show" : "Movie"}</p>
                </div>
                {mine ? (
                  <RemoveFromList listId={list.id} title={{ tmdbId: item.title.tmdbId, type: item.title.mediaType, name: item.title.name, poster: item.title.posterPath, year: item.title.year }} />
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <EmptyState icon={<ListVideo />} title="This list is empty" text={mine ? "Open any movie or show and tap “Add to list”." : "Nothing here yet."} href={mine ? "/explore/movie" : undefined} cta={mine ? "Find titles" : undefined} />
      )}
    </>
  );
};

export default function ListPage({ params }: PageProps<"/lists/[id]">) {
  return (
    <main className="wrap">
      <Suspense
        fallback={
          <div className="pt-8">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="mt-4 h-12 w-2/3" />
            <Skeleton className="mt-8 h-24 rounded-2xl" />
            <Skeleton className="mt-3 h-24 rounded-2xl" />
          </div>
        }
      >
        <ListContent params={params} />
      </Suspense>
    </main>
  );
}
