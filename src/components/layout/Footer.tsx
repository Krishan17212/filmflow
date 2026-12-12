import Link from "next/link";
import Logo from "@/components/layout/Logo";

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-border py-9 pb-28 text-sm md:pb-10">
      <div className="footer_inner wrap flex flex-wrap items-center justify-between gap-6">
        <div>
          <Logo />
          <p className="mt-2 text-[13.5px] text-muted-foreground">Track what you watch, save what&apos;s next.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
          <Link href="/explore/movie" className="hover:text-foreground">Movies</Link>
          <Link href="/explore/tv" className="hover:text-foreground">TV shows</Link>
          <Link href="/library" className="hover:text-foreground">Library</Link>
          <a href="https://github.com/Krishan17212/filmflow" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">GitHub</a>
        </nav>
        <div className="flex max-w-[420px] items-center gap-2.5 text-[12.5px] text-muted-foreground">
          <span className="shrink-0 rounded-md bg-[linear-gradient(90deg,#90cea1,#01b4e4)] px-2 py-1 text-xs font-black tracking-wide text-[#032541]">TMDB</span>
          <span>This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming data by JustWatch.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
