import { getCurrentUser } from "@/lib/session";
import { getLibraryKeys } from "@/lib/queries";

export const GET = async () => {
  const user = await getCurrentUser();
  if (!user) return Response.json({ liked: [], watchlist: [], watched: {} }, { status: 401 });
  return Response.json(await getLibraryKeys(user.id));
};
