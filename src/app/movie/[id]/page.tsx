import type { Metadata } from "next";
import TitlePage from "@/components/title/TitlePage";
import { getTitle, img } from "@/lib/tmdb";

export async function generateMetadata({ params }: PageProps<"/movie/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await getTitle("movie", Number(id)).catch(() => null);
  if (!t) return { title: "Not found" };
  return {
    title: `${t.name}${t.year ? ` (${t.year})` : ""}`,
    description: t.overview.slice(0, 160),
    openGraph: t.backdrop ? { images: [img(t.backdrop, "w780")!] } : undefined,
  };
}

export default function Page({ params }: PageProps<"/movie/[id]">) {
  return <TitlePage type="movie" params={params} />;
}
