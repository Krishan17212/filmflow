"use client";

import { Check, Heart, Plus } from "lucide-react";
import { titleKey, useLibrary } from "@/components/LibraryProvider";
import type { TitleInput } from "@/lib/actions";
import { cn } from "@/lib/utils";

// Like + watchlist buttons on a poster, always shown on touch screens
const CardActions = ({ title }: { title: TitleInput }) => {
  const { isLiked, isSaved, like, save } = useLibrary();
  const key = titleKey(title);
  const liked = isLiked(key);
  const saved = isSaved(key);

  return (
    <div className={cn("absolute top-2 right-2 flex flex-col gap-1.5 transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100", (liked || saved) && "[@media(hover:hover)]:opacity-100")}>
      <button type="button" className="icon-btn" aria-pressed={liked} aria-label={`${liked ? "Unlike" : "Like"} ${title.name}`} onClick={() => like(title)}>
        <Heart className={cn(liked && "fill-current")} />
      </button>
      <button type="button" className="icon-btn aria-pressed:!text-neutral-900" aria-pressed={saved} aria-label={`${saved ? "Remove" : "Add"} ${title.name} ${saved ? "from" : "to"} watchlist`} onClick={() => save(title)}>
        {saved ? <Check /> : <Plus />}
      </button>
    </div>
  );
};

export default CardActions;
