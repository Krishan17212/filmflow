"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Star } from "lucide-react";
import { toast } from "sonner";
import { titleKey, useLibrary } from "@/components/LibraryProvider";
import { setWatched, type TitleInput } from "@/lib/actions";
import { cn } from "@/lib/utils";

// Rate it out of 10 (5 stars, half steps by tapping the left or right half)
const YourActivity = ({ title }: { title: TitleInput }) => {
  const router = useRouter();
  const { signedIn, watchedRating, setWatchedLocal, goSignIn } = useLibrary();
  const [hover, setHover] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const key = titleKey(title);
  const rating = watchedRating(key);
  const watched = rating !== undefined;
  const shown = hover ?? rating ?? 0;

  const save = (value: number | null, remove = false) => {
    if (!signedIn) return goSignIn();
    const before = rating;
    setWatchedLocal(key, remove ? null : value || 0);
    startTransition(async () => {
      const res = await setWatched(title, value, remove);
      if (!res.ok) {
        setWatchedLocal(key, before === undefined ? null : before);
        toast.error(res.error);
        return;
      }
      toast.success(remove ? "Removed from watched" : value ? `Rated ${value}/10` : "Marked as watched");
      router.refresh();
    });
  };

  return (
    <div className="surface p-[18px]">
      <h3 className="kicker">Your activity</h3>
      <p className="mb-2 text-sm">{watched ? (rating ? <>You rated it <b>{rating}/10</b></> : "You've watched this") : "Rate it once you've watched it"}</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Your rating out of 10" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.max(0, Math.min(1, (shown - (star - 1) * 2) / 2));
          return (
            <span key={star} className="relative size-7">
              <Star className="absolute inset-0 size-7 text-muted-foreground/40" aria-hidden="true" />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }} aria-hidden="true">
                <Star className="size-7 fill-[#f5b301] text-[#f5b301]" />
              </span>
              {[star * 2 - 1, star * 2].map((value, half) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} out of 10`}
                  disabled={pending}
                  onMouseEnter={() => setHover(value)}
                  onFocus={() => setHover(value)}
                  onBlur={() => setHover(null)}
                  onClick={() => save(value)}
                  className={cn("absolute top-0 h-full w-1/2", half ? "right-0" : "left-0")}
                />
              ))}
            </span>
          );
        })}
      </div>
      <button type="button" disabled={pending} className="btn btn-ghost btn-sm mt-3 w-full" onClick={() => (watched ? save(null, true) : save(null))}>
        {watched ? <EyeOff /> : <Eye />} {watched ? "Remove from watched" : "Mark as watched"}
      </button>
    </div>
  );
};

export default YourActivity;
