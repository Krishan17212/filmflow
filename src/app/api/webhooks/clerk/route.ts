import { NextResponse, type NextRequest } from "next/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { prisma } from "@/lib/prisma";
import { freeUsername } from "@/lib/session";

// Optional: keeps db users in sync with Clerk. Users are also created on
// their first visit, so this is only needed for profile updates and deletes.
export const POST = async (request: NextRequest) => {
  try {
    const evt = await verifyWebhook(request);

    if (evt.type === "user.created" || evt.type === "user.updated") {
      const { id, first_name, last_name, image_url, has_image, username } = evt.data;
      const name = [first_name, last_name].filter(Boolean).join(" ");
      const imageUrl = has_image ? image_url : null;
      const found = await prisma.user.findUnique({ where: { clerkId: id } });
      if (found) {
        await prisma.user.update({ where: { clerkId: id }, data: { name, imageUrl } });
      } else {
        await prisma.user.create({ data: { clerkId: id, name, imageUrl, username: await freeUsername(username || first_name || "user") } });
      }
    }

    if (evt.type === "user.deleted" && evt.data.id) {
      await prisma.user.deleteMany({ where: { clerkId: evt.data.id } });
    }

    return NextResponse.json({ message: "OK" });
  } catch (error: any) {
    return NextResponse.json({ message: error?.message || "Webhook error" }, { status: 400 });
  }
};
