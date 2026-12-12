"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/session";
import { syncUsersWithClerk } from "@/lib/sync";

const titleSchema = z.object({
  tmdbId: z.number().int().positive(),
  type: z.enum(["movie", "tv"]),
  name: z.string().trim().min(1).max(200),
  poster: z.string().max(100).nullable(),
  year: z.number().int().nullable(),
  runtime: z.number().int().nullable().optional(),
  genres: z.array(z.string().max(40)).max(10).optional(),
});

export type TitleInput = z.infer<typeof titleSchema>;
type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const signedIn = async () => {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sign in first");
  return user;
};

// Keeps a small copy of the TMDB title in the db
const ensureTitle = async (input: TitleInput) => {
  const t = titleSchema.parse(input);
  // Runtime and genres only come from the details page, so don't wipe them from cards
  const extra = {
    ...(t.runtime !== undefined && { runtime: t.runtime }),
    ...(t.genres && { genres: t.genres }),
  };
  return prisma.title.upsert({
    where: { tmdbId_mediaType: { tmdbId: t.tmdbId, mediaType: t.type } },
    update: { name: t.name, posterPath: t.poster, year: t.year, ...extra },
    create: { tmdbId: t.tmdbId, mediaType: t.type, name: t.name, posterPath: t.poster, year: t.year, ...extra },
  });
};

const titlePath = (t: TitleInput) => `/${t.type}/${t.tmdbId}`;

// Likes and watchlist
export const toggleLike = async (input: TitleInput): Promise<Result<{ on: boolean }>> => {
  try {
    const user = await signedIn();
    const title = await ensureTitle(input);
    const where = { userId_titleId: { userId: user.id, titleId: title.id } };
    const found = await prisma.like.findUnique({ where });
    if (found) await prisma.like.delete({ where });
    else await prisma.like.create({ data: { userId: user.id, titleId: title.id } });
    revalidatePath(titlePath(input));
    return { ok: true, on: !found };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't save that" };
  }
};

export const toggleWatchlist = async (input: TitleInput): Promise<Result<{ on: boolean }>> => {
  try {
    const user = await signedIn();
    const title = await ensureTitle(input);
    const where = { userId_titleId: { userId: user.id, titleId: title.id } };
    const found = await prisma.watchlistItem.findUnique({ where });
    if (found) await prisma.watchlistItem.delete({ where });
    else await prisma.watchlistItem.create({ data: { userId: user.id, titleId: title.id } });
    revalidatePath("/library");
    return { ok: true, on: !found };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't save that" };
  }
};

// Watched + rating (null rating keeps it watched without stars, remove deletes it)
export const setWatched = async (input: TitleInput, rating: number | null, remove = false): Promise<Result> => {
  try {
    const user = await signedIn();
    const value = rating === null ? null : z.number().int().min(1).max(10).parse(rating);
    const title = await ensureTitle(input);
    const where = { userId_titleId: { userId: user.id, titleId: title.id } };
    if (remove) {
      await prisma.watched.deleteMany({ where: { userId: user.id, titleId: title.id } });
    } else {
      await prisma.watched.upsert({ where, update: { rating: value }, create: { userId: user.id, titleId: title.id, rating: value } });
      // Watched things leave the watchlist
      await prisma.watchlistItem.deleteMany({ where: { userId: user.id, titleId: title.id } });
    }
    revalidatePath("/library");
    revalidatePath(titlePath(input));
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't save that" };
  }
};

export const saveWatchedNote = async (titleId: string, note: string): Promise<Result> => {
  try {
    const user = await signedIn();
    const body = z.string().trim().max(280).parse(note);
    await prisma.watched.update({ where: { userId_titleId: { userId: user.id, titleId } }, data: { note: body || null } });
    revalidatePath("/library");
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't save the note" };
  }
};

// Comments
const commentSchema = z.object({
  body: z.string().trim().min(2, "Write a bit more").max(1000, "Keep it under 1000 characters"),
  spoiler: z.boolean(),
  parentId: z.string().nullable(),
});

export const addComment = async (input: TitleInput, values: z.input<typeof commentSchema>): Promise<Result> => {
  try {
    const user = await signedIn();
    const parsed = commentSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const title = await ensureTitle(input);
    const { body, spoiler, parentId } = parsed.data;

    // Replies only go one level deep
    let parent: string | null = null;
    if (parentId) {
      const found = await prisma.comment.findUnique({ where: { id: parentId }, select: { id: true, parentId: true, titleId: true } });
      if (!found || found.titleId !== title.id) return { ok: false, error: "That comment is gone" };
      parent = found.parentId || found.id;
    }

    await prisma.comment.create({ data: { userId: user.id, titleId: title.id, body, spoiler, parentId: parent } });
    revalidatePath(titlePath(input));
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't post the comment" };
  }
};

export const toggleCommentLike = async (commentId: string): Promise<Result<{ on: boolean }>> => {
  try {
    const user = await signedIn();
    const where = { userId_commentId: { userId: user.id, commentId } };
    const found = await prisma.commentLike.findUnique({ where });
    if (found) await prisma.commentLike.delete({ where });
    else await prisma.commentLike.create({ data: { userId: user.id, commentId } });
    return { ok: true, on: !found };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't like that" };
  }
};

export const deleteComment = async (commentId: string, path: string): Promise<Result> => {
  try {
    const user = await signedIn();
    const comment = await prisma.comment.findUnique({ where: { id: commentId }, select: { userId: true } });
    if (!comment) return { ok: true };
    if (comment.userId !== user.id && !(await isAdmin())) return { ok: false, error: "You can only delete your own comments" };
    await prisma.comment.delete({ where: { id: commentId } });
    revalidatePath(path);
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't delete it" };
  }
};

// Lists
const listSchema = z.object({
  name: z.string().trim().min(2, "Give the list a name").max(60),
  description: z.string().trim().max(300),
  isPublic: z.boolean(),
});

export const createList = async (values: z.input<typeof listSchema>, first?: TitleInput): Promise<Result<{ id: string }>> => {
  try {
    const user = await signedIn();
    const parsed = listSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const list = await prisma.list.create({ data: { ...parsed.data, userId: user.id } });
    if (first) {
      const title = await ensureTitle(first);
      await prisma.listItem.create({ data: { listId: list.id, titleId: title.id } });
    }
    revalidatePath("/library");
    return { ok: true, id: list.id };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't create the list" };
  }
};

export const updateList = async (listId: string, values: z.input<typeof listSchema>): Promise<Result> => {
  try {
    const user = await signedIn();
    const parsed = listSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const { count } = await prisma.list.updateMany({ where: { id: listId, userId: user.id }, data: parsed.data });
    if (!count) return { ok: false, error: "List not found" };
    revalidatePath(`/lists/${listId}`);
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't save the list" };
  }
};

export const deleteList = async (listId: string): Promise<Result> => {
  try {
    const user = await signedIn();
    await prisma.list.deleteMany({ where: { id: listId, userId: user.id } });
    revalidatePath("/library");
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't delete the list" };
  }
};

export const toggleListItem = async (listId: string, input: TitleInput): Promise<Result<{ on: boolean }>> => {
  try {
    const user = await signedIn();
    const list = await prisma.list.findFirst({ where: { id: listId, userId: user.id }, select: { id: true } });
    if (!list) return { ok: false, error: "List not found" };
    const title = await ensureTitle(input);
    const where = { listId_titleId: { listId, titleId: title.id } };
    const found = await prisma.listItem.findUnique({ where });
    if (found) await prisma.listItem.delete({ where });
    else await prisma.listItem.create({ data: { listId, titleId: title.id } });
    await prisma.list.update({ where: { id: listId }, data: { updatedAt: new Date() } });
    revalidatePath(`/lists/${listId}`);
    return { ok: true, on: !found };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't update the list" };
  }
};

export const getMyLists = async (input: TitleInput) => {
  const user = await getCurrentUser();
  if (!user) return [];
  const lists = await prisma.list.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true, items: { where: { title: { tmdbId: input.tmdbId, mediaType: input.type } }, select: { titleId: true } } },
  });
  return lists.map((l) => ({ id: l.id, name: l.name, has: l.items.length > 0 }));
};

// Admin
export const setCommentHidden = async (commentId: string, hidden: boolean): Promise<Result> => {
  try {
    if (!(await isAdmin())) return { ok: false, error: "Admins only" };
    await prisma.comment.update({ where: { id: commentId }, data: { hidden } });
    revalidatePath("/admin/comments");
    return { ok: true };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't update the comment" };
  }
};

export const syncUsers = async (): Promise<Result<{ removed: number; updated: number }>> => {
  try {
    if (!(await isAdmin())) return { ok: false, error: "Admins only" };
    const result = await syncUsersWithClerk();
    revalidatePath("/admin", "layout");
    return { ok: true, ...result };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Couldn't sync with Clerk" };
  }
};
