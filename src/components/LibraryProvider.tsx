"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { toast } from "sonner";
import { toggleLike, toggleWatchlist, type TitleInput } from "@/lib/actions";

interface LibraryData {
  liked: string[];
  watchlist: string[];
  watched: Record<string, number>;
}

interface LibraryValue {
  signedIn: boolean;
  isLiked: (key: string) => boolean;
  isSaved: (key: string) => boolean;
  watchedRating: (key: string) => number | undefined;
  like: (title: TitleInput) => Promise<void>;
  save: (title: TitleInput) => Promise<void>;
  setWatchedLocal: (key: string, rating: number | null) => void;
  goSignIn: () => void;
}

const LibraryContext = createContext<LibraryValue | null>(null);

export const titleKey = (t: { type: string; tmdbId: number }) => `${t.type}:${t.tmdbId}`;

// Liked / watchlist state for every card on the page, loaded once per session
const LibraryProvider = ({ children }: { children: React.ReactNode }) => {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<LibraryData | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    let live = true;
    fetch("/api/library")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => live && json && setData(json))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [isSignedIn]);

  const lib = isSignedIn ? data : null;

  const goSignIn = useCallback(() => {
    toast("Sign in to save movies to your library");
    // Read at click time, reading the path during render blocks prerendering
    router.push(`/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`);
  }, [router]);

  const flip = useCallback(
    async (field: "liked" | "watchlist", title: TitleInput) => {
      if (!isSignedIn) return goSignIn();
      const key = titleKey(title);
      const had = !!data?.[field].includes(key);
      const apply = (on: boolean) =>
        setData((d) => {
          const base = d || { liked: [], watchlist: [], watched: {} };
          const list = base[field].filter((k) => k !== key);
          return { ...base, [field]: on ? [...list, key] : list };
        });

      apply(!had);
      const res = field === "liked" ? await toggleLike(title) : await toggleWatchlist(title);
      if (!res.ok) {
        apply(had);
        toast.error(res.error);
        return;
      }
      if (field === "watchlist") toast.success(res.on ? `Added ${title.name} to your watchlist` : "Removed from watchlist");
      router.refresh();
    },
    [isSignedIn, data, goSignIn, router]
  );

  const value = useMemo<LibraryValue>(
    () => ({
      signedIn: !!isSignedIn,
      isLiked: (key) => !!lib?.liked.includes(key),
      isSaved: (key) => !!lib?.watchlist.includes(key),
      watchedRating: (key) => lib?.watched[key],
      like: (title) => flip("liked", title),
      save: (title) => flip("watchlist", title),
      setWatchedLocal: (key, rating) =>
        setData((d) => {
          if (!d) return d;
          const watched = { ...d.watched };
          if (rating === null) delete watched[key];
          else watched[key] = rating;
          return { ...d, watched, watchlist: rating === null ? d.watchlist : d.watchlist.filter((k) => k !== key) };
        }),
      goSignIn,
    }),
    [isSignedIn, lib, flip, goSignIn]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary needs LibraryProvider");
  return ctx;
};

export default LibraryProvider;
