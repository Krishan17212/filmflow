"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import VideoModal from "@/components/title/VideoModal";

const Videos = ({ videos }: { videos: { key: string; name: string; type: string }[] }) => {
  const [open, setOpen] = useState<{ key: string; name: string } | null>(null);

  return (
    <section className="mt-11">
      <h2 className="section-title mb-4">Videos</h2>
      <div className="grid auto-cols-[minmax(260px,80vw)] grid-flow-col gap-4 overflow-x-auto pb-2 sm:auto-cols-[340px]">
        {videos.map((v) => (
          <button key={v.key} type="button" onClick={() => setOpen(v)} className="group text-left" aria-label={`Play ${v.name}`}>
            <span className="relative block aspect-video overflow-hidden rounded-[10px] bg-secondary">
              <Image src={`https://i.ytimg.com/vi/${v.key}/hqdefault.jpg`} alt="" fill sizes="340px" className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
              <span className="absolute inset-0 m-auto grid size-[54px] place-items-center rounded-full border border-white/40 bg-black/60 text-white">
                <Play className="size-[22px] fill-current" />
              </span>
            </span>
            <span className="mt-2 block truncate text-[13.5px] font-semibold">{v.name}</span>
            <span className="text-xs text-muted-foreground">{v.type}</span>
          </button>
        ))}
      </div>
      <VideoModal video={open} onClose={() => setOpen(null)} />
    </section>
  );
};

export default Videos;
