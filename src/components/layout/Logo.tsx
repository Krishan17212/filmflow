import Link from "next/link";
import { Play } from "lucide-react";

const Logo = () => {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[19px] font-extrabold tracking-[-0.02em]" aria-label="FilmFlow home">
      <span className="grid size-8 place-items-center rounded-[10px] bg-grad">
        <Play className="size-4 fill-current" aria-hidden="true" />
      </span>
      FilmFlow
    </Link>
  );
};

export default Logo;
