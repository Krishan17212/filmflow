import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, Heart, List, MessageCircle, UserPlus, Users } from "lucide-react";
import Poster from "@/components/title/Poster";
import { BarChart, LineChart } from "@/components/admin/Charts";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/session";
import { getAdminOverview } from "@/lib/queries";
import { formatNumber, initials, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin" };

const pct = (part: number, total: number) => (total ? `${Math.round((part / total) * 100)}% of users` : "–");

const Overview = async () => {
  await requireAdmin();
  const data = await getAdminOverview();
  const signups30 = data.signups.reduce((n, d) => n + d.value, 0);

  const top = [
    { label: "Total users", value: data.users, note: `+${data.newWeek} this week`, icon: Users },
    { label: "Active today", value: data.active.today, note: pct(data.active.today, data.users), live: true },
    { label: "Active · 7 days", value: data.active.week, note: pct(data.active.week, data.users), icon: UserPlus },
    { label: "Active · 30 days", value: data.active.month, note: pct(data.active.month, data.users), icon: UserPlus },
  ];
  const totals = [
    { label: "Likes", value: data.totals.likes, icon: Heart },
    { label: "Comments", value: data.totals.comments, icon: MessageCircle },
    { label: "Watchlist items", value: data.totals.watchlist, icon: Bookmark },
    { label: "Lists", value: data.totals.lists, icon: List },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-3.5">
        {top.map((k) => (
          <div key={k.label} className="surface min-w-0 px-4 py-3.5 sm:px-[18px] sm:py-4">
            <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-muted-foreground">
              {k.live ? <i className="size-2 rounded-full bg-success shadow-[0_0_0_3px_color-mix(in_srgb,var(--success)_25%,transparent)]" /> : k.icon && <k.icon className="size-[15px]" />}
              {k.label}
            </span>
            <b className="mt-1 block text-[28px] tracking-[-0.02em] tabular-nums sm:text-[30px]">{formatNumber(k.value)}</b>
            <span className="text-[12.5px] font-bold text-success">{k.note}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 xl:mt-3.5 xl:grid-cols-4 xl:gap-3.5">
        {totals.map((k) => (
          <div key={k.label} className="surface min-w-0 px-4 py-3.5 sm:px-[18px] sm:py-4">
            <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-muted-foreground">
              <k.icon className="size-[15px]" /> {k.label}
            </span>
            <b className="mt-1 block text-[28px] tracking-[-0.02em] tabular-nums sm:text-[30px]">{formatNumber(k.value)}</b>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="surface px-[18px] pt-[18px] pb-3">
          <h2 className="text-[15.5px] font-extrabold">New signups</h2>
          <p className="text-[12.5px] text-muted-foreground">Per day, last 30 days · {signups30} total</p>
          <BarChart data={data.signups} label="New signups per day, last 30 days" />
        </section>
        <section className="surface px-[18px] pt-[18px] pb-3">
          <h2 className="text-[15.5px] font-extrabold">Daily active users</h2>
          <p className="text-[12.5px] text-muted-foreground">Users who liked, saved, rated or commented</p>
          <LineChart data={data.activity} label="Daily active users, last 30 days" />
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section className="surface overflow-hidden">
          <h2 className="border-b border-border px-4 py-3.5 font-extrabold">Most liked titles</h2>
          {data.topTitles.length ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th className="text-right">Likes</th>
                    <th className="text-right">Watchlists</th>
                  </tr>
                </thead>
                <tbody>
                  {data.topTitles.map((t) => (
                    <tr key={t.title.id}>
                      <td>
                        <Link href={`/${t.title.mediaType}/${t.title.tmdbId}`} className="flex items-center gap-2.5 font-bold hover:underline">
                          <Poster path={t.title.posterPath} name={t.title.name} sizes="30px" rounded="rounded" className="w-[30px] shrink-0" />
                          <span className="truncate">{t.title.name}</span>
                        </Link>
                      </td>
                      <td className="text-right tabular-nums">{formatNumber(t.likes)}</td>
                      <td className="text-right tabular-nums">{formatNumber(t.saves)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-4 text-sm text-muted-foreground">No likes yet.</p>
          )}
        </section>

        <section className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
            <h2 className="font-extrabold">Latest comments</h2>
            <Link href="/admin/comments" className="text-[13px] font-semibold text-link">
              Moderate
            </Link>
          </div>
          <div className="px-4">
            {data.recentComments.map((c) => (
              <div key={c.id} className="flex items-center gap-3 border-b border-border py-2.5 text-sm last:border-b-0">
                <span className="grid size-[30px] shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-[11px] font-extrabold">
                  {c.user.imageUrl ? <Image src={c.user.imageUrl} alt="" width={30} height={30} /> : initials(c.user.name || c.user.username)}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <b>@{c.user.username}</b> on {c.title.name}: <span className="text-muted-foreground">{c.body}</span>
                </span>
                <time className="text-[12.5px] whitespace-nowrap text-muted-foreground">{timeAgo(c.createdAt)}</time>
              </div>
            ))}
            {!data.recentComments.length && <p className="py-4 text-sm text-muted-foreground">No comments yet.</p>}
          </div>
        </section>
      </div>
    </>
  );
};

export default function AdminPage() {
  return (
    <>
      <div className="mb-4">
        <h1 className="display text-[28px]">Overview</h1>
        <p className="text-muted-foreground">FilmFlow at a glance</p>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-[104px] rounded-2xl" />
            ))}
          </div>
        }
      >
        <Overview />
      </Suspense>
    </>
  );
}
