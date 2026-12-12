import type { NextRequest } from "next/server";
import { discover } from "@/lib/tmdb";

// Explore "load more"
export const GET = async (req: NextRequest) => {
  const p = req.nextUrl.searchParams;
  const type = p.get("type") === "tv" ? "tv" : "movie";
  const page = Math.min(Math.max(Number(p.get("page")) || 1, 1), 500);
  try {
    const data = await discover(type, {
      genre: p.get("genre") || undefined,
      year: p.get("year") || undefined,
      lang: p.get("lang") || undefined,
      sort: p.get("sort") || undefined,
      rating: p.get("rating") || undefined,
      provider: p.get("provider") || undefined,
      page,
    });
    return Response.json(data);
  } catch {
    return Response.json({ items: [], page, totalPages: page }, { status: 502 });
  }
};
