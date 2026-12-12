import type { NextRequest } from "next/server";
import { search } from "@/lib/tmdb";

// Header suggestions
export const GET = async (req: NextRequest) => {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 2) return Response.json({ results: [] });
  try {
    const data = await search(q);
    const titles = data.items.slice(0, 5).map((t) => ({ id: t.id, kind: t.type, name: t.name, sub: `${t.year || "TBA"} · ${t.type === "tv" ? "TV" : "Movie"}`, image: t.poster }));
    const people = data.people.slice(0, 2).map((p) => ({ id: p.id, kind: "person", name: p.name, sub: p.knownFor || "Person", image: p.photo }));
    return Response.json({ results: [...titles, ...people] });
  } catch {
    return Response.json({ results: [] }, { status: 502 });
  }
};
