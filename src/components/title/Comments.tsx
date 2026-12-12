"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Switch from "@/components/shared/Switch";
import { addComment, deleteComment, toggleCommentLike, type TitleInput } from "@/lib/actions";
import type { SocialComment } from "@/lib/queries";
import { cn, initials, timeAgo } from "@/lib/utils";

type Me = { username: string; name: string; imageUrl: string | null } | null;

const Avatar = ({ user, size = 36 }: { user: { name: string; username: string; imageUrl: string | null }; size?: number }) => (
  <span className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-xs font-extrabold" style={{ width: size, height: size }} aria-hidden="true">
    {user.imageUrl ? <Image src={user.imageUrl} alt="" width={size} height={size} className="size-full object-cover" /> : initials(user.name || user.username)}
  </span>
);

const CommentForm = ({ title, me, parentId, onDone, autoFocus }: { title: TitleInput; me: NonNullable<Me>; parentId?: string; onDone?: () => void; autoFocus?: boolean }) => {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [spoiler, setSpoiler] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const res = await addComment(title, { body, spoiler, parentId: parentId || null });
      if (!res.ok) return setError(res.error);
      setBody("");
      setSpoiler(false);
      toast.success(parentId ? "Reply posted" : "Comment posted");
      onDone?.();
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className={cn("flex gap-3", !parentId && "surface p-3.5")}>
      <Avatar user={me} size={parentId ? 30 : 36} />
      <div className="grid min-w-0 flex-1 gap-2.5">
        <label htmlFor={`comment-${parentId || "new"}`} className="sr-only">
          {parentId ? "Write a reply" : "Write a comment"}
        </label>
        <textarea
          id={`comment-${parentId || "new"}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          maxLength={1000}
          autoFocus={autoFocus}
          placeholder={parentId ? "Write a reply…" : `What did you think of ${title.name}?`}
          aria-invalid={!!error}
          className="field"
        />
        {error && <p className="text-[12.5px] font-semibold text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-[12.5px]">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} className="size-4 accent-[var(--primary)]" /> Contains spoilers
          </label>
          <div className="flex gap-2">
            {onDone && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onDone}>
                Cancel
              </button>
            )}
            <button className="btn btn-primary btn-sm" disabled={pending || body.trim().length < 2}>
              {pending ? "Posting…" : parentId ? "Reply" : "Post"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

const CommentItem = ({ comment, title, me, isReply, parentId }: { comment: SocialComment | SocialComment["replies"][number]; title: TitleInput; me: Me; isReply?: boolean; parentId?: string }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [liked, setLiked] = useState(comment.liked);
  const [shown, setShown] = useState(!comment.spoiler);
  const [replying, setReplying] = useState(false);
  const [pending, startTransition] = useTransition();
  const likes = comment.likes + (liked ? 1 : 0) - (comment.liked ? 1 : 0);

  const handleLike = () => {
    if (!me) return router.push(`/sign-in?redirect_url=${encodeURIComponent(pathname)}`);
    setLiked(!liked);
    startTransition(async () => {
      const res = await toggleCommentLike(comment.id);
      if (!res.ok) {
        setLiked(liked);
        toast.error(res.error);
      }
    });
  };

  const handleDelete = () => {
    if (!confirm("Delete this comment?")) return;
    startTransition(async () => {
      const res = await deleteComment(comment.id, pathname);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Comment deleted");
      router.refresh();
    });
  };

  return (
    <div className={cn(isReply && "ml-6 sm:ml-12")}>
      <div className="flex gap-3 border-b border-border px-1 py-3.5">
        <Link href={`/u/${comment.user.username}`}>
          <Avatar user={comment.user} size={isReply ? 30 : 36} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px]">
            <Link href={`/u/${comment.user.username}`} className="font-bold hover:underline">
              {comment.user.name || comment.user.username}
            </Link>
            <span className="text-muted-foreground">
              @{comment.user.username} · {timeAgo(comment.createdAt)}
            </span>
            {comment.spoiler && <span className="badge badge-warn">Spoiler</span>}
          </div>
          {shown ? (
            <p className="mt-1 text-[14.5px] break-words whitespace-pre-line">{comment.body}</p>
          ) : (
            <button type="button" onClick={() => setShown(true)} className="mt-1 block text-left text-[14.5px]" aria-label="Show spoiler">
              <span className="spoiler">{comment.body}</span>
            </button>
          )}
          <div className="mt-2 flex gap-4 text-[13px] font-semibold text-muted-foreground">
            <button type="button" onClick={handleLike} aria-pressed={liked} disabled={pending} className={cn("flex items-center gap-1.5", liked && "text-rose-500")}>
              <Heart className={cn("size-[15px]", liked && "fill-current")} /> {likes}
              <span className="sr-only">likes</span>
            </button>
            {me && (
              <button type="button" onClick={() => setReplying(!replying)} className="flex items-center gap-1.5 hover:text-foreground">
                <Reply className="size-[15px]" /> Reply
              </button>
            )}
            {comment.mine && (
              <button type="button" onClick={handleDelete} disabled={pending} className="flex items-center gap-1.5 hover:text-destructive">
                <Trash2 className="size-[15px]" /> Delete
              </button>
            )}
          </div>
        </div>
      </div>
      {replying && me && (
        <div className="ml-6 border-b border-border py-3 sm:ml-12">
          <CommentForm title={title} me={me} parentId={parentId || comment.id} onDone={() => setReplying(false)} autoFocus />
        </div>
      )}
    </div>
  );
};

const Comments = ({ title, comments, count, me }: { title: TitleInput; comments: SocialComment[]; count: number; me: Me }) => {
  const [sort, setSort] = useState("top");
  const sorted = sort === "top" ? [...comments].sort((a, b) => b.likes - a.likes || +new Date(b.createdAt) - +new Date(a.createdAt)) : comments;

  return (
    <section className="mt-11 min-w-0" id="comments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">
          Comments <span className="font-medium text-muted-foreground">({count})</span>
        </h2>
        {comments.length > 1 && (
          <Switch
            value={sort}
            onChange={setSort}
            label="Sort comments"
            options={[
              { value: "top", label: "Top" },
              { value: "new", label: "Newest" },
            ]}
          />
        )}
      </div>

      {me ? (
        <CommentForm title={title} me={me} />
      ) : (
        <div className="surface flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
          <span className="text-muted-foreground">Sign in to join the conversation.</span>
          <Link href="/sign-in" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        </div>
      )}

      <div className="mt-3">
        {sorted.map((c) => (
          <div key={c.id}>
            <CommentItem comment={c} title={title} me={me} />
            {c.replies.map((r) => (
              <CommentItem key={r.id} comment={r} title={title} me={me} isReply parentId={c.id} />
            ))}
          </div>
        ))}
        {!comments.length && <p className="py-8 text-center text-sm text-muted-foreground">No comments yet. Be the first.</p>}
      </div>
    </section>
  );
};

export default Comments;
