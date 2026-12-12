import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

const HOUR = 60 * 60 * 1000;

// Gets the db user for the signed in Clerk user, creating it on first visit
// so the app works even without the Clerk webhook set up
export const getCurrentUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;
  // Database reads happen per request, never while prerendering
  await connection();

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (user && Date.now() - user.lastSeenAt.getTime() < HOUR) return user;

  const clerkUser = await currentUser();
  if (!clerkUser) return user;
  const profile = {
    name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" "),
    // Clerk gives a generated avatar to users without a photo, show initials instead
    imageUrl: clerkUser.hasImage ? clerkUser.imageUrl : null,
  };

  // Active users: bump last seen at most once an hour, and pick up name or photo changes
  if (user) {
    return prisma.user.update({ where: { id: user.id }, data: { ...profile, lastSeenAt: new Date() } });
  }

  return prisma.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      username: await freeUsername(clerkUser.username || clerkUser.firstName || "user"),
      ...profile,
    },
  });
});

export const freeUsername = async (wanted: string) => {
  const base = wanted.toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 20) || "user";
  let name = base;
  for (let i = 0; await prisma.user.findUnique({ where: { username: name }, select: { id: true } }); i++) {
    name = `${base}${Math.floor(100 + Math.random() * 900)}`;
    if (i > 5) name = `${base}${Date.now().toString().slice(-6)}`;
  }
  return name;
};

export const requireUser = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
};

// Admin = Clerk public metadata { "role": "admin" }, set in the Clerk dashboard
export const isAdmin = cache(async () => {
  const { userId, sessionClaims } = await auth();
  if (!userId) return false;
  const claim = (sessionClaims?.metadata as { role?: string } | undefined)?.role;
  if (claim) return claim === "admin";
  const clerkUser = await currentUser();
  return clerkUser?.publicMetadata?.role === "admin";
});

// Non admins get a plain 404 so the page doesn't look like it exists
export const requireAdmin = async () => {
  if (!(await isAdmin())) notFound();
};
