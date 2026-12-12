"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const HeroSearch = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="hero_search mt-7 flex rounded-full border border-border bg-card p-1.5 soft">
      <label htmlFor="hero-search" className="sr-only">
        Search for a movie, show or person
      </label>
      <input
        id="hero-search"
        size={1}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for a movie, show or person…"
        className="h-11 min-w-0 flex-1 bg-transparent px-4 text-[15px] outline-none placeholder:text-muted-foreground sm:h-12 sm:px-5"
      />
      <button className="btn btn-primary h-11 sm:h-12" aria-label="Search">
        <Search />
        <span className="hidden sm:inline">Search</span>
      </button>
    </form>
  );
};

export default HeroSearch;
