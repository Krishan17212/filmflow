# FilmFlow

Browse movies and TV shows, see where they stream in India, and keep your own movie space: like titles, build a watchlist, rate what you've watched, make lists and talk about it in the comments. Everything you save goes to your account, so it follows you across devices. Admins get a dashboard with users, activity and comment moderation.

Free to use. Movie data comes from TMDB, streaming data from JustWatch (through TMDB).

## Features

- **Browse:** trending (today / this week), popular, in cinemas, top rated, and "because you liked…" picks
- **Explore:** genre, year, language, streaming service, rating and sort filters with infinite scroll. Filters live in the url
- **Title pages:** cast, trailers, where to watch in India, similar titles
- **Search:** live suggestions in the header (press `/`), results for movies, shows and people
- **People:** bio, known for, full credits
- **Your library:** watchlist, watched (with ratings and notes), likes, lists
- **Lists:** public or private, shareable links
- **Comments:** replies, likes, spoiler blur, delete your own
- **Profiles:** hours watched, average rating, your year by month, top genres, public lists
- **Admin:** total and active users (today, 7 and 30 days), signups and activity charts, most liked titles, users table, hide or delete comments
- Light and dark theme, works down to small phones (bottom tab bar on mobile)

## Stack

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- Clerk for login
- Neon Postgres + Prisma 7
- Tailwind CSS 4 + shadcn/ui (Base UI), Motion
- TMDB API (server side only, the token never reaches the browser)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # creates the tables in Neon
npm run db:seed              # optional: demo users, likes and comments
npm run dev
```

Open http://localhost:3000.

## Env variables

| Name | Where to get it |
| --- | --- |
| `TMDB_TOKEN` | themoviedb.org → Settings → API → API Read Access Token |
| `DATABASE_URL` | Neon dashboard → Connect → pooled connection string |
| `DIRECT_URL` | Same, with pooling turned off (used for migrations) |
| `DATABASE_SCHEMA` | Optional Postgres schema for the tables, leave empty for `public` |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk dashboard → API keys |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Optional, only on Clerk Pro (`/api/webhooks/clerk`). Not needed, see below |

## Keeping users in sync with Clerk

No Clerk webhook needed (those are on Clerk Pro):

- Users are saved on their first visit, and their name and photo refresh about once an hour while they use the app.
- Every time an admin opens the admin Users page, the app asks Clerk for its user list, removes users deleted there and updates changed names and photos. The **Sync with Clerk** button runs it again on demand.

## Making someone an admin

Admin is a Clerk role, nothing about it lives in the code:

1. Sign in to the app once.
2. Clerk dashboard → Users → pick the user → Metadata → Public.
3. Set it to `{ "role": "admin" }` and save.
4. Sign out and back in. An **Admin** link shows up in the header.

Anyone else who opens `/admin` gets a 404.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Demo data (users `seed_*`, can't sign in) |
| `npm run db:studio` | Prisma Studio |
