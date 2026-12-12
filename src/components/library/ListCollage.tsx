import Image from "next/image";
import { Film } from "lucide-react";
import { img } from "@/lib/tmdb-image";

// Four posters side by side for a list card
const ListCollage = ({ posters }: { posters: { posterPath: string | null; name: string }[] }) => {
  return (
    <div className="grid grid-cols-4 gap-1 overflow-hidden rounded-[10px]">
      {Array.from({ length: 4 }, (_, i) => {
        const p = posters[i];
        return (
          <div key={i} className="relative grid aspect-[2/3] place-items-center bg-secondary">
            {p?.posterPath ? <Image src={img(p.posterPath, "w185")!} alt="" fill sizes="80px" className="object-cover" /> : <Film className="size-4 text-muted-foreground/50" aria-hidden="true" />}
          </div>
        );
      })}
    </div>
  );
};

export default ListCollage;
