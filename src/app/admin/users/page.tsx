import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SyncButton from "@/components/admin/SyncButton";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/session";
import { syncUsersWithClerk } from "@/lib/sync";
import { ADMIN_PAGE_SIZE, getAdminUsers } from "@/lib/queries";
import { formatDate, formatNumber, initials, isRecent, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin · Users" };

const filters = [
  { value: "all", label: "All" },
  { value: "active", label: "Active today" },
  { value: "new", label: "New this week" },
];

const UsersTable = async ({ searchParams }: { searchParams: PageProps<"/admin/users">["searchParams"] }) => {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const filter = filters.some((f) => f.value === sp.filter) ? (sp.filter as string) : "all";
  const page = Math.max(1, Number(sp.page) || 1);
  // Free stand-in for the Clerk webhook (Pro only): drop users deleted in Clerk and pick up profile changes
  try {
    await syncUsersWithClerk();
  } catch (error: any) {
    console.error("Clerk sync failed:", error?.message);
  }
  const { total, users } = await getAdminUsers(q, filter, page);
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const href = (next: Record<string, string | number>) => {
    const p = new URLSearchParams({ ...(q && { q }), ...(filter !== "all" && { filter }), ...Object.fromEntries(Object.entries(next).map(([k, v]) => [k, String(v)])) });
    return `/admin/users${p.size ? `?${p}` : ""}`;
  };
  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-3.5">
        <form className="w-full sm:w-auto sm:min-w-[260px]" action="/admin/users">
          {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
          <label htmlFor="user-search" className="sr-only">
            Search users
          </label>
          <input id="user-search" name="q" defaultValue={q} placeholder="Search name or username" className="field h-[38px] text-sm" />
        </form>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {filters.map((f) => (
            <Link key={f.value} href={href({ filter: f.value === "all" ? "" : f.value })} className="chip h-[34px]" aria-current={filter === f.value ? "page" : undefined}>
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Joined</th>
              <th>Last seen</th>
              <th className="text-right">Watched</th>
              <th className="text-right">Likes</th>
              <th className="text-right">Comments</th>
              <th className="text-right">Lists</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <Link href={`/u/${u.username}`} className="flex min-w-[190px] items-center gap-2.5">
                    <span className="grid size-[30px] shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-[11px] font-extrabold">
                      {u.imageUrl ? <Image src={u.imageUrl} alt="" width={30} height={30} /> : initials(u.name || u.username)}
                    </span>
                    <span className="min-w-0">
                      <b className="block truncate">{u.name || u.username}</b>
                      <small className="block text-[12.5px] text-muted-foreground">@{u.username}</small>
                    </span>
                  </Link>
                </td>
                <td className="whitespace-nowrap text-muted-foreground">{formatDate(u.createdAt)}</td>
                <td className="whitespace-nowrap">
                  {isRecent(u.lastSeenAt) && <i className="mr-1.5 inline-block size-2 rounded-full bg-success" aria-hidden="true" />}
                  {timeAgo(u.lastSeenAt)}
                </td>
                <td className="text-right tabular-nums">{u._count.watched}</td>
                <td className="text-right tabular-nums">{u._count.likes}</td>
                <td className="text-right tabular-nums">{u._count.comments}</td>
                <td className="text-right tabular-nums">{u._count.lists}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && <p className="p-6 text-center text-sm text-muted-foreground">No users match.</p>}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-3.5 py-3 text-[13.5px] text-muted-foreground">
        <span>
          {total ? `${(page - 1) * ADMIN_PAGE_SIZE + 1}–${Math.min(page * ADMIN_PAGE_SIZE, total)} of ${formatNumber(total)}` : "0 users"}
        </span>
        <div className="flex gap-1.5">
          {page > 1 && (
            <Link href={href({ page: page - 1 })} className="btn btn-ghost btn-sm">
              Previous
            </Link>
          )}
          {page < pages && (
            <Link href={href({ page: page + 1 })} className="btn btn-ghost btn-sm">
              Next
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[28px]">Users</h1>
          <p className="text-muted-foreground">Everyone who signed in, newest first. Synced with Clerk each time you open this page</p>
        </div>
        <SyncButton />
      </div>
      <Suspense fallback={<Skeleton className="h-[420px] rounded-2xl" />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}
