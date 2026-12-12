import { config } from "dotenv";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: [".env.local", ".env"], quiet: true });

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }, { schema: process.env.DATABASE_SCHEMA || undefined }),
});

// Demo data so the admin dashboard, comments and profiles have something to show.
// Demo users have clerkId "seed_*" and can't sign in. Run again to reset them.
const people = [
  ["aarav", "Aarav Mehta"],
  ["meera.reads", "Meera Iyer"],
  ["rohan_d", "Rohan Das"],
  ["sanak", "Sana Khan"],
  ["vikram.r", "Vikram Rao"],
  ["ananya", "Ananya Singh"],
  ["kabirj", "Kabir Joshi"],
  ["priya.films", "Priya Nair"],
  ["dev_watches", "Dev Malhotra"],
  ["ishaan", "Ishaan Gupta"],
  ["tara.k", "Tara Kapoor"],
  ["nikhil", "Nikhil Verma"],
];

const lines = [
  "Watched it twice in a week. The score alone is worth it.",
  "Slow first half but the last hour pays off completely.",
  "Not for everyone, but I loved how it never explains too much.",
  "The cinematography in this one is unreal, every frame is a wallpaper.",
  "Overhyped for me. Good, not great.",
  "Perfect weekend watch with family, everyone laughed.",
  "That ending! I need a sequel right now.",
  "Better than the book, which I didn't think was possible.",
  "Lead performance carries the whole thing.",
  "Put this on my watchlist for months, finally saw it. No regrets.",
];

const DAY = 24 * 60 * 60 * 1000;
const rand = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const ago = (days: number) => new Date(Date.now() - days * DAY - Math.random() * DAY);

// TMDB connections sometimes reset, so try a few times
const tmdb = async (path: string): Promise<any> => {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(`https://api.themoviedb.org/3${path}`, { headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` } });
      if (!res.ok) throw new Error(`TMDB ${res.status}`);
      return res.json();
    } catch (error) {
      if (attempt >= 3) throw error;
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
    }
  }
};

const main = async () => {
  // Real titles from TMDB so posters and links work
  const [movies, shows, mg, tg] = await Promise.all([tmdb("/movie/popular?region=IN"), tmdb("/tv/popular"), tmdb("/genre/movie/list"), tmdb("/genre/tv/list")]);
  const genreName = Object.fromEntries([...mg.genres, ...tg.genres].map((g: any) => [g.id, g.name]));
  const raw = [...movies.results.slice(0, 14).map((m: any) => ({ ...m, type: "movie" })), ...shows.results.slice(0, 8).map((t: any) => ({ ...t, type: "tv" }))];

  const titles = [];
  for (const t of raw) {
    const date = t.release_date || t.first_air_date || "";
    titles.push(
      await prisma.title.upsert({
        where: { tmdbId_mediaType: { tmdbId: t.id, mediaType: t.type } },
        update: { genres: (t.genre_ids || []).map((id: number) => genreName[id]).filter(Boolean) },
        create: { tmdbId: t.id, mediaType: t.type, name: t.title || t.name, posterPath: t.poster_path, year: date ? Number(date.slice(0, 4)) : null, genres: (t.genre_ids || []).map((id: number) => genreName[id]).filter(Boolean), runtime: t.type === "movie" ? 120 + Math.floor(Math.random() * 40) : 45 },
      })
    );
  }

  await prisma.user.deleteMany({ where: { clerkId: { startsWith: "seed_" } } });

  for (const [i, [username, name]] of people.entries()) {
    const joined = ago(Math.floor(Math.random() * 30));
    const user = await prisma.user.create({
      data: { clerkId: `seed_${username}`, username, name, createdAt: joined, lastSeenAt: i < 4 ? ago(0) : ago(1 + Math.floor(Math.random() * 20)) },
    });
    const mine = [...titles].sort(() => Math.random() - 0.5);
    const since = Math.max(0, Math.floor((Date.now() - joined.getTime()) / DAY));
    const when = () => ago(Math.floor(Math.random() * (since + 1)));

    await prisma.like.createMany({ data: mine.slice(0, 3 + (i % 6)).map((t) => ({ userId: user.id, titleId: t.id, createdAt: when() })) });
    await prisma.watchlistItem.createMany({ data: mine.slice(8, 11 + (i % 4)).map((t) => ({ userId: user.id, titleId: t.id, createdAt: when() })) });
    await prisma.watched.createMany({ data: mine.slice(0, 2 + (i % 5)).map((t) => ({ userId: user.id, titleId: t.id, rating: 5 + Math.floor(Math.random() * 6), watchedAt: when() })) });
    for (const t of mine.slice(0, 1 + (i % 3))) {
      await prisma.comment.create({ data: { userId: user.id, titleId: t.id, body: rand(lines), spoiler: Math.random() < 0.1, createdAt: when() } });
    }
    if (i % 3 === 0) {
      await prisma.list.create({
        data: {
          userId: user.id,
          name: rand(["Weekend picks", "Watch with family", "Mind-benders", "Comfort rewatches"]),
          items: { create: mine.slice(0, 5).map((t) => ({ titleId: t.id })) },
        },
      });
    }
  }

  // A few replies and comment likes between demo users
  const users = await prisma.user.findMany({ where: { clerkId: { startsWith: "seed_" } } });
  const comments = await prisma.comment.findMany({ where: { parentId: null, user: { clerkId: { startsWith: "seed_" } } } });
  for (const c of comments.slice(0, 6)) {
    const other = users.find((u) => u.id !== c.userId)!;
    await prisma.comment.create({ data: { userId: other.id, titleId: c.titleId, parentId: c.id, body: rand(["Agreed!", "Same here, the last act is perfect.", "Hmm, I liked it less, but fair.", "Adding it to my list."]), createdAt: new Date(c.createdAt.getTime() + 3600 * 1000) } });
    await prisma.commentLike.createMany({ data: users.filter((u) => u.id !== c.userId).slice(0, 1 + Math.floor(Math.random() * 5)).map((u) => ({ userId: u.id, commentId: c.id })), skipDuplicates: true });
  }

  console.log(`Seeded ${people.length} demo users across ${titles.length} titles`);
};

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
