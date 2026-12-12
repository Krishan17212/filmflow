"use client";

import { CircleAlert } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="grid justify-items-center gap-2.5">
        <span className="grid size-[70px] place-items-center rounded-full bg-secondary text-destructive">
          <CircleAlert className="size-[30px]" />
        </span>
        <h1 className="mt-1 text-2xl font-extrabold">Couldn&apos;t load this page</h1>
        <p className="max-w-md text-muted-foreground">TMDB or the database didn&apos;t answer in time. Your library is safe.</p>
        <button type="button" className="btn btn-primary mt-3" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
