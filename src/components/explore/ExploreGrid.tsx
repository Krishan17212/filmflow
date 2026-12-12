"use client";

import { useEffect, useRef, useState } from "react";
import TitleCard from "@/components/title/TitleCard";
import { CardSkeleton } from "@/components/shared/RowSkeleton";
import type { Item } from "@/lib/tmdb";

// First page comes from the server, the rest load as you scroll
const ExploreGrid = ({ initial, totalPages, query }: { initial: Item[]; totalPages: number; query: string }) => {
  const [items, setItems] = useState(initial);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const done = page >= totalPages;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || done || failed) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        setLoading(true);
        fetch(`/api/discover?${query}&page=${page + 1}`)
          .then((res) => (res.ok ? res.json() : Promise.reject()))
          .then((data) => {
            setItems((all) => [...all, ...data.items.filter((n: Item) => !all.some((o) => o.id === n.id))]);
            setPage(data.page);
          })
          .catch(() => setFailed(true))
          .finally(() => setLoading(false));
      },
      { rootMargin: "600px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [page, done, failed, loading, query]);

  return (
    <>
      <div className="title-grid">
        {items.map((item, index) => (
          <TitleCard key={`${item.type}-${item.id}`} item={item} priority={index < 4} />
        ))}
        {loading && Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />)}
      </div>
      <div ref={sentinel} className="h-px" />
      {failed && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Couldn&apos;t load more.{" "}
          <button type="button" className="font-semibold text-link" onClick={() => setFailed(false)}>
            Try again
          </button>
        </p>
      )}
      {done && items.length > 20 && <p className="mt-8 text-center text-sm text-muted-foreground">That&apos;s everything for these filters.</p>}
    </>
  );
};

export default ExploreGrid;
