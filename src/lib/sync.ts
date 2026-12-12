import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// Does what the Clerk webhook would: removes users deleted in Clerk and
// picks up name or photo changes. Runs when an admin opens the Users page or clicks Sync.
export const syncUsersWithClerk = async () => {
  const client = await clerkClient();
  const clerkUsers = [];
  for (let offset = 0; ; offset += 500) {
    const { data } = await client.users.getUserList({ limit: 500, offset });
    clerkUsers.push(...data);
    if (data.length < 500) break;
  }

  // An empty list means something is wrong with the keys, never wipe the db for that
  if (!clerkUsers.length) throw new Error("Clerk returned no users, nothing synced");

  const removed = await prisma.user.deleteMany({
    where: { clerkId: { notIn: clerkUsers.map((u) => u.id) }, NOT: { clerkId: { startsWith: "seed_" } } },
  });

  const dbUsers = await prisma.user.findMany({ select: { id: true, clerkId: true, name: true, imageUrl: true } });
  const byClerkId = new Map(clerkUsers.map((u) => [u.id, u]));
  let updated = 0;
  for (const user of dbUsers) {
    const found = byClerkId.get(user.clerkId);
    if (!found) continue;
    const name = [found.firstName, found.lastName].filter(Boolean).join(" ");
    const imageUrl = found.hasImage ? found.imageUrl : null;
    if (name === user.name && imageUrl === user.imageUrl) continue;
    await prisma.user.update({ where: { id: user.id }, data: { name, imageUrl } });
    updated++;
  }

  return { removed: removed.count, updated };
};
