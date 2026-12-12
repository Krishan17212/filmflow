"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Pencil, Star } from "lucide-react";
import { toast } from "sonner";
import Poster from "@/components/title/Poster";
import { saveWatchedNote } from "@/lib/actions";
import { formatDate } from "@/lib/utils";

interface WatchedRowProps {
  titleId: string;
  href: string;
  name: string;
  year: number | null;
  poster: string | null;
  rating: number | null;
  note: string | null;
  watchedAt: Date;
}

const WatchedRow = ({ titleId, href, name, year, poster, rating, note, watchedAt }: WatchedRowProps) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(note || "");
  const [saved, setSaved] = useState(note || "");
  const [pending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveWatchedNote(titleId, value);
      if (!res.ok) return void toast.error(res.error);
      setSaved(value.trim());
      setEditing(false);
    });
  };

  return (
    <article className="surface grid grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3.5 p-2.5 pr-3.5 sm:grid-cols-[56px_minmax(0,1fr)_auto_auto] sm:gap-4">
      <Link href={href}>
        <Poster path={poster} name={name} sizes="56px" rounded="rounded-md" />
      </Link>
      <div className="min-w-0">
        <h3 className="truncate text-[15.5px] font-bold">
          <Link href={href} className="hover:underline">
            {name}
          </Link>{" "}
          {year && <span className="font-medium text-muted-foreground">({year})</span>}
        </h3>
        {editing ? (
          <form onSubmit={handleSave} className="mt-1.5 flex gap-2">
            <input className="field h-8 text-sm" value={value} onChange={(e) => setValue(e.target.value)} maxLength={280} placeholder="A short note" autoFocus aria-label="Note" />
            <button className="btn btn-primary btn-sm h-8" disabled={pending}>
              Save
            </button>
          </form>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className="mt-0.5 flex max-w-full items-center gap-1.5 text-left text-[13.5px] text-muted-foreground hover:text-foreground">
            <span className="truncate">{saved || "Add a note"}</span>
            <Pencil className="size-3 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
      <span className="hidden text-[13px] whitespace-nowrap text-muted-foreground sm:block">{formatDate(watchedAt, { month: "short", day: "numeric" })}</span>
      <span className="flex items-center gap-1 text-sm font-bold whitespace-nowrap" aria-label={rating ? `Rated ${rating} out of 10` : "Not rated"}>
        <Star className="size-4 fill-[#f5b301] text-[#f5b301]" aria-hidden="true" />
        {rating ? `${rating}/10` : "–"}
      </span>
    </article>
  );
};

export default WatchedRow;
