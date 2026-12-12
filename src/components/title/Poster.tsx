import Image from "next/image";
import { Film } from "lucide-react";
import { img } from "@/lib/tmdb-image";
import { cn } from "@/lib/utils";

// TMDB poster, or a soft placeholder with the name when there's none
const Poster = ({
  path,
  name,
  className,
  sizes = "(max-width: 640px) 40vw, 190px",
  priority,
  rounded = "rounded-[10px]",
}: {
  path: string | null;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rounded?: string;
}) => {
  return (
    <div className={cn("relative aspect-[2/3] overflow-hidden bg-secondary", rounded, className)}>
      {path ? (
        <Image src={img(path, "w342")!} alt={`${name} poster`} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="grid size-full place-items-center bg-[linear-gradient(160deg,var(--secondary),var(--card))] p-3 text-center">
          <div className="grid justify-items-center gap-2 text-muted-foreground">
            <Film className="size-7" aria-hidden="true" />
            <span className="line-clamp-3 text-xs font-bold">{name}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Poster;
