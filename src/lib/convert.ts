import type { Item, MediaType } from "@/lib/tmdb";

// Db title → card item (no rating stored, cards hide the ring)
export const dbToItem = (t: { tmdbId: number; mediaType: string; name: string; posterPath: string | null; year: number | null }): Item => ({
  id: t.tmdbId,
  type: t.mediaType as MediaType,
  name: t.name,
  poster: t.posterPath,
  backdrop: null,
  rating: 0,
  year: t.year,
  overview: "",
  genreIds: [],
});
