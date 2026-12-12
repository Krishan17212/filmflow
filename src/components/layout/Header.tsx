import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "@/components/layout/Logo";
import NavLinks from "@/components/layout/NavLinks";
import SearchBox from "@/components/layout/SearchBox";
import ThemeToggle from "@/components/layout/ThemeToggle";
import UserMenu from "@/components/layout/UserMenu";
import { getCurrentUser, isAdmin } from "@/lib/session";

const HeaderActions = async () => {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <ThemeToggle />
        <Link href="/sign-in" className="btn btn-primary btn-sm h-9">
          Sign in
        </Link>
      </>
    );
  }

  const admin = await isAdmin();

  return (
    <>
      {admin && (
        <Link href="/admin" className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-[13px] font-bold sm:px-3" aria-label="Admin dashboard">
          <ShieldCheck className="size-4 text-link" />
          <span className="hidden sm:inline">Admin</span>
        </Link>
      )}
      <ThemeToggle className="hidden sm:grid" />
      <UserMenu name={user.name || user.username} username={user.username} photo={user.imageUrl} admin={admin} />
    </>
  );
};

const Header = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-[var(--header)] backdrop-blur-md">
      <div className="header_inner wrap flex h-16 items-center gap-3 md:gap-5">
        <Logo />
        <Suspense fallback={<div className="hidden md:block md:w-[290px]" />}>
          <NavLinks />
        </Suspense>
        <Suspense fallback={<div className="ml-auto hidden w-full max-w-[380px] md:block" />}>
          <SearchBox />
        </Suspense>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Suspense fallback={<div className="size-9 animate-pulse rounded-full bg-secondary" />}>
            <HeaderActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
};

export default Header;
