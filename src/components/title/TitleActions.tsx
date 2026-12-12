"use client";

import { useState } from "react";
import { Check, Heart, Play, Plus, Share2 } from "lucide-react";
import { toast } from "sonner";
import { titleKey, useLibrary } from "@/components/LibraryProvider";
import AddToList from "@/components/title/AddToList";
import VideoModal from "@/components/title/VideoModal";
import type { TitleInput } from "@/lib/actions";
import { cn } from "@/lib/utils";

const TitleActions = ({ title, videos }: { title: TitleInput; videos: { key: string; name: string }[] }) => {
  const { isLiked, isSaved, like, save } = useLibrary();
  const [trailer, setTrailer] = useState<{ key: string; name: string } | null>(null);
  const key = titleKey(title);
  const liked = isLiked(key);
  const saved = isSaved(key);

  // Native share sheet on phones, copy link elsewhere
  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: title.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {}
  };

  return (
    <div className="mt-6 flex flex-wrap gap-2.5">
      {videos[0] && (
        <button type="button" className="btn btn-primary" onClick={() => setTrailer(videos[0])}>
          <Play className="fill-current" /> Play trailer
        </button>
      )}
      <button type="button" className="btn btn-ghost" aria-pressed={liked} onClick={() => like(title)}>
        <Heart className={cn(liked && "fill-current")} /> {liked ? "Liked" : "Like"}
      </button>
      <button type="button" className="btn btn-ghost" aria-pressed={saved} onClick={() => save(title)}>
        {saved ? <Check /> : <Plus />} {saved ? "In watchlist" : "Watchlist"}
      </button>
      <AddToList title={title} />
      <button type="button" className="btn btn-ghost w-[42px] px-0" aria-label="Share" onClick={handleShare}>
        <Share2 />
      </button>
      <VideoModal video={trailer} onClose={() => setTrailer(null)} />
    </div>
  );
};

export default TitleActions;
