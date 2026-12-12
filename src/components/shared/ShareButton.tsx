"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

// Native share sheet on phones, copy link elsewhere
const ShareButton = ({ title, className = "btn btn-primary btn-sm" }: { title: string; className?: string }) => {
  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {}
  };

  return (
    <button type="button" className={className} onClick={handleShare}>
      <Share2 /> Share
    </button>
  );
};

export default ShareButton;
