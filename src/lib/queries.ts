import "server-only";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import type { MediaType } from "@/lib/tmdb";

const DAY = 24 * 60 * 60 * 1000;
export const keyOf = (type: string, tmdbId: number) => `${type}:${tmdbId}`;

// Everything the cards need to show liked / saved state
export const getLibraryKeys = async (userId: string) => {
  await connection();
  const [likes, watchlist, watched] = await Promise.all([
    prisma.like.findMany({ where: { userId }, select: { title: { select: { tmdbId: true, mediaType: true } } } }),
    prisma.watchlistItem.findMany({ where: { userId }, select: { title: { select: { tmdbId: true, mediaType: true } } } }),
    prisma.watched.findMany({ where: { userId }, select: { rating: true, title: { select: { tmdbId: true, mediaType: true } } } }),
  ]);
  return {
    liked: likes.map((l) => keyOf(l.title.mediaType, l.title.tmdbId)),
    watchlist: watchlist.map((w) => keyOf(w.title.mediaType, w.title.tmdbId)),
    watched: Object.fromEntries(watched.map((w) => [keyOf(w.title.mediaType, w.title.tmdbId), w.rating ?? 0])),
  };
};

// Details page: counts, my state and the comment thread
export const getTitleSocial = async (type: MediaType, tmdbId: number, userId?: string) => {
  await connection();
  const title = await prisma.title.findUnique({ where: { tmdbId_mediaType: { tmdbId, mediaType: type } }, select: { id: true } });
  if (!title) return { likes: 0, saves: 0, comments: [], count: 0, mine: { liked: false, saved: false, rating: null as number | null, watched: false } };

  const [likes, saves, comments, my] = await Promise.all([
    prisma.like.count({ where: { titleId: title.id } }),
    prisma.watchlistItem.count({ where: { titleId: title.id } }),
    prisma.comment.findMany({
      where: { titleId: title.id, parentId: null, hidden: false },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        user: { select: { username: true, name: true, imageUrl: true } },
        _count: { select: { likes: true } },
        likes: userId ? { where: { userId }, select: { userId: true } } : false,
        replies: {
          where: { hidden: false },
          orderBy: { createdAt: "asc" },
          include: {
            user: { select: { username: true, name: true, imageUrl: true } },
            _count: { select: { likes: true } },
            likes: userId ? { where: { userId }, select: { userId: true } } : false,
          },
        },
      },
    }),
    userId
      ? Promise.all([
          prisma.like.findUnique({ where: { userId_titleId: { userId, titleId: title.id } } }),
          prisma.watchlistItem.findUnique({ where: { userId_titleId: { userId, titleId: title.id } } }),
          prisma.watched.findUnique({ where: { userId_titleId: { userId, titleId: title.id } } }),
        ])
      : null,
  ]);

  const toComment = (c: any) => ({
    id: c.id as string,
    body: c.body as string,
    spoiler: c.spoiler as boolean,
    createdAt: c.createdAt as Date,
    mine: c.userId === userId,
    user: c.user as { username: string; name: string; imageUrl: string | null },
    likes: c._count.likes as number,
    liked: !!c.likes?.length,
  });

  return {
    likes,
    saves,
    count: comments.reduce((n, c) => n + 1 + c.replies.length, 0),
    comments: comments.map((c) => ({ ...toComment(c), replies: c.replies.map(toComment) })),
    mine: {
      liked: !!my?.[0],
      saved: !!my?.[1],
      watched: !!my?.[2],
      rating: my?.[2]?.rating ?? null,
    },
  };
};

export type SocialComment = Awaited<ReturnType<typeof getTitleSocial>>["comments"][number];

const titleSelect = { id: true, tmdbId: true, mediaType: true, name: true, posterPath: true, year: true } as const;

export const getLibrary = async (userId: string) => {
  await connection();
  const [watchlist, watched, likes, lists] = await Promise.all([
    prisma.watchlistItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true, title: { select: titleSelect } } }),
    prisma.watched.findMany({ where: { userId }, orderBy: { watchedAt: "desc" }, select: { rating: true, note: true, watchedAt: true, title: { select: { ...titleSelect, runtime: true } } } }),
    prisma.like.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, select: { title: { select: titleSelect } } }),
    getUserLists(userId, true),
  ]);
  const minutes = watched.reduce((n, w) => n + (w.title.runtime || (w.title.mediaType === "movie" ? 120 : 45)), 0);
  return { watchlist, watched, likes, lists, hours: Math.round(minutes / 60) };
};

export const getUserLists = async (userId: string, includePrivate: boolean) => {
  await connection();
  return prisma.list.findMany({
    where: { userId, ...(includePrivate ? {} : { isPublic: true }) },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
      isPublic: true,
      updatedAt: true,
      _count: { select: { items: true } },
      items: { take: 4, orderBy: { createdAt: "asc" }, select: { title: { select: { posterPath: true, name: true } } } },
    },
  });
};

export const getListPage = async (id: string) => {
  await connection();
  return prisma.list.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, username: true, name: true, imageUrl: true } },
      items: { orderBy: { createdAt: "asc" }, include: { title: { select: titleSelect } } },
    },
  });
};

export const getProfile = async (username: string) => {
  await connection();
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return null;

  const [watched, likes, comments, lists, recent] = await Promise.all([
    prisma.watched.findMany({ where: { userId: user.id }, select: { rating: true, watchedAt: true, title: { select: { runtime: true, genres: true, mediaType: true } } } }),
    prisma.like.count({ where: { userId: user.id } }),
    prisma.comment.count({ where: { userId: user.id, hidden: false } }),
    getUserLists(user.id, false),
    prisma.watched.findMany({ where: { userId: user.id }, orderBy: { watchedAt: "desc" }, take: 6, select: { rating: true, watchedAt: true, title: { select: titleSelect } } }),
  ]);

  const minutes = watched.reduce((n, w) => n + (w.title.runtime || (w.title.mediaType === "movie" ? 120 : 45)), 0);
  const rated = watched.filter((w) => w.rating);
  const genreCount: Record<string, number> = {};
  watched.forEach((w) => w.title.genres.forEach((g) => (genreCount[g] = (genreCount[g] || 0) + 1)));
  const genreTotal = Object.values(genreCount).reduce((a, b) => a + b, 0) || 1;
  const year = new Date().getFullYear();
  const months = Array.from({ length: 12 }, (_, m) => watched.filter((w) => w.watchedAt.getFullYear() === year && w.watchedAt.getMonth() === m).length);

  return {
    user,
    stats: {
      hours: Math.round(minutes / 60),
      watched: watched.length,
      likes,
      comments,
      average: rated.length ? Math.round((rated.reduce((n, w) => n + (w.rating || 0), 0) / rated.length) * 10) / 10 : null,
    },
    genres: Object.entries(genreCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, n]) => ({ name, percent: Math.round((n / genreTotal) * 100) })),
    months,
    year,
    lists,
    recent,
  };
};

// Admin
export const getAdminOverview = async () => {
  await connection();
  const now = Date.now();
  const since = (days: number) => new Date(now - days * DAY);
  const start = new Date(new Date().setHours(0, 0, 0, 0) - 29 * DAY);

  const [users, today, week, month, newWeek, likes, comments, watchlist, lists, signups, recentComments, topLiked] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { lastSeenAt: { gte: since(1) } } }),
    prisma.user.count({ where: { lastSeenAt: { gte: since(7) } } }),
    prisma.user.count({ where: { lastSeenAt: { gte: since(30) } } }),
    prisma.user.count({ where: { createdAt: { gte: since(7) } } }),
    prisma.like.count(),
    prisma.comment.count(),
    prisma.watchlistItem.count(),
    prisma.list.count(),
    prisma.user.findMany({ where: { createdAt: { gte: start } }, select: { createdAt: true } }),
    prisma.comment.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { user: { select: { username: true, name: true, imageUrl: true } }, title: { select: { name: true } } } }),
    prisma.like.groupBy({ by: ["titleId"], _count: { titleId: true }, orderBy: { _count: { titleId: "desc" } }, take: 6 }),
  ]);

  // Daily activity = distinct users who liked, saved, watched or commented that day
  const since30 = { gte: start };
  const events = (
    await Promise.all([
      prisma.like.findMany({ where: { createdAt: since30 }, select: { userId: true, createdAt: true } }),
      prisma.watchlistItem.findMany({ where: { createdAt: since30 }, select: { userId: true, createdAt: true } }),
      prisma.watched.findMany({ where: { watchedAt: since30 }, select: { userId: true, watchedAt: true } }),
      prisma.comment.findMany({ where: { createdAt: since30 }, select: { userId: true, createdAt: true } }),
    ])
  )
    .flat()
    .map((e) => ({ userId: e.userId, at: "watchedAt" in e ? e.watchedAt : e.createdAt }));

  const days = Array.from({ length: 30 }, (_, i) => new Date(start.getTime() + i * DAY));
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const titleIds = topLiked.map((t) => t.titleId);
  const [titles, saved] = await Promise.all([
    prisma.title.findMany({ where: { id: { in: titleIds } }, select: titleSelect }),
    prisma.watchlistItem.groupBy({ by: ["titleId"], where: { titleId: { in: titleIds } }, _count: { titleId: true } }),
  ]);
  const savedCount = Object.fromEntries(saved.map((t) => [t.titleId, t._count.titleId]));

  return {
    users,
    active: { today, week, month },
    newWeek,
    totals: { likes, comments, watchlist, lists },
    signups: days.map((d) => ({ day: d, value: signups.filter((s) => sameDay(s.createdAt, d)).length })),
    activity: days.map((d) => ({ day: d, value: new Set(events.filter((e) => sameDay(e.at, d)).map((e) => e.userId)).size })),
    topTitles: topLiked.map((t) => ({ title: titles.find((x) => x.id === t.titleId)!, likes: t._count.titleId, saves: savedCount[t.titleId] || 0 })).filter((t) => t.title),
    recentComments,
  };
};

export const ADMIN_PAGE_SIZE = 20;

export const getAdminUsers = async (q: string, filter: string, page: number) => {
  await connection();
  const where = {
    ...(q && { OR: [{ username: { contains: q, mode: "insensitive" as const } }, { name: { contains: q, mode: "insensitive" as const } }] }),
    ...(filter === "active" && { lastSeenAt: { gte: new Date(Date.now() - DAY) } }),
    ...(filter === "new" && { createdAt: { gte: new Date(Date.now() - 7 * DAY) } }),
  };
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: filter === "active" ? { lastSeenAt: "desc" } : { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { _count: { select: { likes: true, comments: true, lists: true, watched: true } } },
    }),
  ]);
  return { total, users };
};

export const getAdminComments = async (filter: string, page: number) => {
  await connection();
  const where = filter === "hidden" ? { hidden: true } : {};
  const [total, hiddenCount, comments] = await Promise.all([
    prisma.comment.count({ where }),
    prisma.comment.count({ where: { hidden: true } }),
    prisma.comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { user: { select: { username: true, name: true, imageUrl: true } }, title: { select: { name: true, tmdbId: true, mediaType: true } } },
    }),
  ]);
  return { total, hiddenCount, comments };
};
