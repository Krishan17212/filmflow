"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteComment, setCommentHidden } from "@/lib/actions";

const ModerateButtons = ({ id, hidden }: { id: string; hidden: boolean }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const handleHide = () => {
    startTransition(async () => {
      const res = await setCommentHidden(id, !hidden);
      if (!res.ok) return void toast.error(res.error);
      toast.success(hidden ? "Comment visible again" : "Comment hidden");
      router.refresh();
    });
  };

  const handleDelete = () => {
    if (!confirm("Delete this comment and its replies for good?")) return;
    startTransition(async () => {
      const res = await deleteComment(id, pathname);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Comment deleted");
      router.refresh();
    });
  };

  return (
    <div className="flex gap-2 self-start">
      <button type="button" className="btn btn-ghost btn-sm" disabled={pending} onClick={handleHide}>
        {hidden ? <Eye /> : <EyeOff />} {hidden ? "Unhide" : "Hide"}
      </button>
      <button type="button" className="btn btn-ghost btn-sm w-[34px] px-0 hover:border-destructive hover:text-destructive" disabled={pending} onClick={handleDelete} aria-label="Delete comment">
        <Trash2 />
      </button>
    </div>
  );
};

export default ModerateButtons;
