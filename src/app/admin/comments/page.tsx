import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ModerateButtons from "@/components/admin/ModerateButtons";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/session";
import { ADMIN_PAGE_SIZE, getAdminComments } from "@/lib/queries";
import { formatNumber, initials, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Comments" };

const CommentsList = async ({ searchParams }: { searchParams: PageProps<"/admin/comments">["searchParams"] }) => {
  await requireAdmin();
  const sp = await searchParams;
  const filter = sp.filter === "hidden" ? "hidden" : "all";
  const page = Math.max(1, Number(sp.page) || 1);
  const { total, hiddenCount, comments } = await getAdminComments(filter, page);
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const href = (p: number) => `/admin/comments?${new URLSearchParams({ ...(filter === "hidden" && { filter }), page: String(p) })}`;

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border p-3.5">
        <p className="text-sm text-muted-foreground">
          {formatNumber(total)} comment{total === 1 ? "" : "s"} · {hiddenCount} hidden
        </p>
        <div className="flex gap-1.5">
          <Link href="/admin/comments" className="chip" aria-current={filter === "all" ? "page" : undefined}>
            All
          </Link>
          <Link href="/admin/comments?filter=hidden" className="chip" aria-current={filter === "hidden" ? "page" : undefined}>
            Hidden
          </Link>
        </div>
      </div>

      {comments.map((c) => (
        <div key={c.id} className={`grid gap-3 border-b border-border p-4 sm:grid-cols-[minmax(0,1fr)_auto] ${c.hidden ? "opacity-60" : ""}`}>
          <div className="flex min-w-0 gap-3">
            <span className="grid size-[30px] shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-[11px] font-extrabold">
              {c.user.imageUrl ? <Image src={c.user.imageUrl} alt="" width={30} height={30} /> : initials(c.user.name || c.user.username)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px]">
                <b>{c.user.name || c.user.username}</b>
                <span className="text-muted-foreground">
                  @{c.user.username} · {timeAgo(c.createdAt)} · on{" "}
                  <Link href={`/${c.title.mediaType}/${c.title.tmdbId}#comments`} className="font-semibold text-foreground hover:underline">
                    {c.title.name}
                  </Link>
                </span>
                {c.hidden && <span className="badge badge-warn">Hidden</span>}
                {c.spoiler && <span className="badge">Spoiler</span>}
                {c.parentId && <span className="badge">Reply</span>}
              </div>
              <p className="mt-1.5 text-[14.5px] break-words whitespace-pre-line">{c.body}</p>
            </div>
          </div>
          <ModerateButtons id={c.id} hidden={c.hidden} />
        </div>
      ))}
      {!comments.length && <p className="p-8 text-center text-sm text-muted-foreground">{filter === "hidden" ? "Nothing hidden. Comments you hide show up here." : "No comments yet."}</p>}

      {pages > 1 && (
        <div className="flex items-center justify-between px-3.5 py-3 text-[13.5px] text-muted-foreground">
          <span>
            Page {page} of {pages}
          </span>
          <div className="flex gap-1.5">
            {page > 1 && (
              <Link href={href(page - 1)} className="btn btn-ghost btn-sm">
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={href(page + 1)} className="btn btn-ghost btn-sm">
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default function AdminCommentsPage({ searchParams }: PageProps<"/admin/comments">) {
  return (
    <>
      <div className="mb-4">
        <h1 className="display text-[28px]">Comments</h1>
        <p className="text-muted-foreground">Hide anything that breaks the rules, hidden comments disappear for everyone else</p>
      </div>
      <Suspense fallback={<Skeleton className="h-[420px] rounded-2xl" />}>
        <CommentsList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
