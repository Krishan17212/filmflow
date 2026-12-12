import Link from "next/link";
import Poster from "@/components/title/Poster";
import Ring from "@/components/title/Ring";
import CardActions from "@/components/title/CardActions";
import type { Item } from "@/lib/tmdb";

const TitleCard = ({ item, priority, showRating = true }: { item: Item; priority?: boolean; showRating?: boolean }) => {
  const title = { tmdbId: item.id, type: item.type, name: item.name, poster: item.poster, year: item.year };

  return (
    <article className="group relative min-w-0">
      <Link href={`/${item.type}/${item.id}`} className="block rounded-[10px]" aria-label={`${item.name}${item.year ? `, ${item.year}` : ""}`}>
        <Poster path={item.poster} name={item.name} priority={priority} className="transition-transform duration-300 group-hover:-translate-y-1" />
      </Link>
      <CardActions title={title} />
      {showRating && <Ring value={item.rating} className="relative z-[1] -mt-[22px] ml-2" />}
      <div className={showRating ? "px-0.5 pt-1" : "px-0.5 pt-2.5"}>
        <h3 className="truncate text-[14.5px] font-bold">{item.name}</h3>
        <p className="text-[12.5px] text-muted-foreground">
          {item.year || "TBA"} · {item.type === "tv" ? "TV" : "Movie"}
        </p>
      </div>
    </article>
  );
};

export default TitleCard;
