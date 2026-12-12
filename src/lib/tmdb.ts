import "server-only";
import { cacheLife } from "next/cache";

const BASE_URL = "https://api.themoviedb.org/3";

export type MediaType = "movie" | "tv";

export interface Item {
  id: number;
  type: MediaType;
  name: string;
  poster: string | null;
  backdrop: string | null;
  rating: number;
  year: number | null;
  overview: string;
  genreIds: number[];
}

export interface Person {
  id: number;
  name: string;
  photo: string | null;
  knownFor: string;
}

// Server only, the token never reaches the browser
const tmdb = async (path: string, params: Record<string, string | number | undefined> = {}) => {
  const url = new URL(BASE_URL + path);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  });
  // TMDB connections sometimes reset, so retry network errors and 5xx a couple of times
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}`, accept: "application/json" },
      });
      if (res.ok) return res.json();
      if (res.status < 500 || attempt >= 2) throw new Error(`TMDB ${res.status} on ${path}`);
    } catch (error: any) {
      if (attempt >= 2 || error?.message?.startsWith("TMDB 4")) throw error;
    }
    await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
  }
};

export const toItem = (raw: any, fallbackType?: MediaType): Item | null => {
  const type = (raw.media_type || fallbackType) as MediaType;
  if (type !== "movie" && type !== "tv") return null;
  const date = raw.release_date || raw.first_air_date || "";
  return {
    id: raw.id,
    type,
    name: raw.title || raw.name || "Untitled",
    poster: raw.poster_path || null,
    backdrop: raw.backdrop_path || null,
    rating: Math.round((raw.vote_average || 0) * 10) / 10,
    year: date ? Number(date.slice(0, 4)) : null,
    overview: raw.overview || "",
    genreIds: raw.genre_ids || (raw.genres || []).map((g: any) => g.id),
  };
};

const toItems = (results: any[] = [], type?: MediaType) =>
  results.map((raw) => toItem(raw, type)).filter((item): item is Item => !!item);

// Lists
export const getTrending = async (window: "day" | "week") => {
  "use cache";
  cacheLife("hours");
  const data = await tmdb(`/trending/all/${window}`);
  return toItems(data.results);
};

export const getList = async (type: MediaType, list: "popular" | "top_rated" | "upcoming" | "now_playing" | "on_the_air") => {
  "use cache";
  cacheLife("hours");
  const data = await tmdb(`/${type}/${list}`, { region: type === "movie" ? "IN" : undefined });
  return toItems(data.results, type);
};

export const getGenres = async (type: MediaType) => {
  "use cache";
  cacheLife("weeks");
  const data = await tmdb(`/genre/${type}/list`);
  return data.genres as { id: number; name: string }[];
};

export const getProviders = async (type: MediaType) => {
  "use cache";
  cacheLife("weeks");
  const data = await tmdb(`/watch/providers/${type}`, { watch_region: "IN" });
  return (data.results || [])
    .sort((a: any, b: any) => (a.display_priorities?.IN ?? 99) - (b.display_priorities?.IN ?? 99))
    .slice(0, 12)
    .map((p: any) => ({ id: p.provider_id as number, name: p.provider_name as string }));
};

export interface DiscoverFilters {
  genre?: string;
  year?: string;
  lang?: string;
  sort?: string;
  rating?: string;
  provider?: string;
  page?: number;
}

export const SORTS = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "primary_release_date.desc", label: "Newest" },
  { value: "revenue.desc", label: "Box office" },
];

export const discover = async (type: MediaType, f: DiscoverFilters) => {
  "use cache";
  cacheLife("hours");
  let sort = f.sort || "popularity.desc";
  if (type === "tv") sort = sort.replace("primary_release_date", "first_air_date").replace("revenue", "popularity");
  const data = await tmdb(`/discover/${type}`, {
    with_genres: f.genre,
    [type === "movie" ? "primary_release_year" : "first_air_date_year"]: f.year,
    with_original_language: f.lang,
    sort_by: sort,
    "vote_average.gte": f.rating,
    "vote_count.gte": sort.startsWith("vote_average") ? 300 : 20,
    with_watch_providers: f.provider,
    watch_region: f.provider ? "IN" : undefined,
    page: f.page || 1,
  });
  return { items: toItems(data.results, type), page: data.page as number, totalPages: Math.min(data.total_pages || 1, 500), total: data.total_results as number };
};

// One title with everything the details page needs
export const getTitle = async (type: MediaType, id: number) => {
  "use cache";
  cacheLife("hours");
  const append = ["credits", "videos", "similar", "recommendations", "watch/providers", type === "movie" ? "release_dates" : "content_ratings"].join(",");
  let raw: any;
  try {
    raw = await tmdb(`/${type}/${id}`, { append_to_response: append });
  } catch {
    return null;
  }
  const item = toItem(raw, type)!;
  const india = raw["watch/providers"]?.results?.IN;
  const cert =
    type === "movie"
      ? raw.release_dates?.results?.find((r: any) => r.iso_3166_1 === "IN" || r.iso_3166_1 === "US")?.release_dates?.find((d: any) => d.certification)?.certification
      : raw.content_ratings?.results?.find((r: any) => r.iso_3166_1 === "IN" || r.iso_3166_1 === "US")?.rating;
  const crew = (raw.credits?.crew || []).filter((c: any) => ["Director", "Screenplay", "Writer", "Novel", "Creator"].includes(c.job));
  const creators = (raw.created_by || []).map((c: any) => ({ name: c.name, job: "Creator" }));

  return {
    ...item,
    tagline: raw.tagline as string,
    genres: (raw.genres || []).map((g: any) => g.name) as string[],
    runtime: (type === "movie" ? raw.runtime : raw.episode_run_time?.[0]) as number | null,
    seasons: raw.number_of_seasons as number | undefined,
    episodes: raw.number_of_episodes as number | undefined,
    releaseDate: (raw.release_date || raw.first_air_date || null) as string | null,
    votes: raw.vote_count as number,
    status: raw.status as string,
    language: raw.original_language as string,
    cert: (cert || null) as string | null,
    // One entry per person, "Director, Screenplay"
    crew: [...creators, ...crew]
      .reduce((all: { name: string; job: string }[], c: any) => {
        const found = all.find((x) => x.name === c.name);
        if (found) {
          if (!found.job.includes(c.job)) found.job += `, ${c.job}`;
        } else all.push({ name: c.name, job: c.job });
        return all;
      }, [])
      .sort((a, b) => Number(b.job.includes("Director") || b.job.includes("Creator")) - Number(a.job.includes("Director") || a.job.includes("Creator")))
      .slice(0, 4),
    cast: (raw.credits?.cast || []).slice(0, 14).map((c: any) => ({ id: c.id, name: c.name, character: c.character, photo: c.profile_path })) as { id: number; name: string; character: string; photo: string | null }[],
    videos: (raw.videos?.results || [])
      .filter((v: any) => v.site === "YouTube" && ["Trailer", "Teaser", "Featurette", "Clip"].includes(v.type))
      .sort((a: any, b: any) => Number(b.official) - Number(a.official) || (a.type === "Trailer" ? -1 : 1))
      .slice(0, 6)
      .map((v: any) => ({ key: v.key, name: v.name, type: v.type })) as { key: string; name: string; type: string }[],
    similar: toItems([...(raw.recommendations?.results || []), ...(raw.similar?.results || [])], type)
      .filter((v, i, all) => all.findIndex((x) => x.id === v.id) === i)
      .slice(0, 12),
    watch: {
      link: (india?.link || null) as string | null,
      stream: (india?.flatrate || []).map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) as { name: string; logo: string }[],
      rent: (india?.rent || []).map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) as { name: string; logo: string }[],
      buy: (india?.buy || []).map((p: any) => ({ name: p.provider_name, logo: p.logo_path })) as { name: string; logo: string }[],
    },
  };
};

export type TitleDetails = NonNullable<Awaited<ReturnType<typeof getTitle>>>;

export const getPerson = async (id: number) => {
  "use cache";
  cacheLife("days");
  let raw: any;
  try {
    raw = await tmdb(`/person/${id}`, { append_to_response: "combined_credits" });
  } catch {
    return null;
  }
  const credits = raw.combined_credits || {};
  const cast = (credits.cast || []).filter((c: any) => c.media_type === "movie" || c.media_type === "tv");
  const knownFor = [...cast].sort((a: any, b: any) => (b.vote_count || 0) - (a.vote_count || 0));
  const timeline = [...cast, ...(credits.crew || []).filter((c: any) => c.job === "Director")]
    .filter((c: any) => c.release_date || c.first_air_date)
    .sort((a: any, b: any) => (b.release_date || b.first_air_date).localeCompare(a.release_date || a.first_air_date))
    .filter((c: any, i: number, all: any[]) => all.findIndex((x) => x.id === c.id && x.media_type === c.media_type) === i)
    .slice(0, 30);

  return {
    id: raw.id as number,
    name: raw.name as string,
    photo: raw.profile_path as string | null,
    bio: raw.biography as string,
    birthday: raw.birthday as string | null,
    deathday: raw.deathday as string | null,
    place: raw.place_of_birth as string | null,
    department: raw.known_for_department as string,
    credits: cast.length + (credits.crew || []).length,
    knownFor: toItems(knownFor.filter((c: any, i: number, all: any[]) => all.findIndex((x: any) => x.id === c.id) === i).slice(0, 12)),
    timeline: timeline.map((c: any) => ({
      id: c.id as number,
      type: c.media_type as MediaType,
      name: (c.title || c.name) as string,
      year: Number((c.release_date || c.first_air_date).slice(0, 4)),
      role: (c.character || c.job || "") as string,
    })),
  };
};

export const search = async (query: string, page = 1) => {
  "use cache";
  cacheLife("hours");
  const data = await tmdb("/search/multi", { query, page, include_adult: "false" });
  const results: any[] = data.results || [];
  return {
    items: toItems(results.filter((r: any) => r.media_type !== "person")),
    people: results
      .filter((r: any) => r.media_type === "person")
      .map((p: any) => ({ id: p.id, name: p.name, photo: p.profile_path, knownFor: p.known_for_department || "" }) as Person),
    total: data.total_results as number,
    totalPages: data.total_pages as number,
  };
};

export { img } from "@/lib/tmdb-image";
