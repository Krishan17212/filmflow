"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// YouTube trailer in a dialog, privacy-enhanced embed
const VideoModal = ({ video, onClose }: { video: { key: string; name: string } | null; onClose: () => void }) => {
  return (
    <Dialog open={!!video} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[min(960px,calc(100vw-24px))] max-w-none gap-0 overflow-hidden rounded-2xl border-0 bg-black p-0 sm:max-w-none">
        <DialogTitle className="sr-only">{video?.name || "Trailer"}</DialogTitle>
        {video && (
          <div className="aspect-video w-full">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0`}
              title={video.name}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="size-full"
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default VideoModal;
