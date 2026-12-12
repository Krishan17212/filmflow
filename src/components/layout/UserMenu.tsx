"use client";

import Link from "next/link";
import Image from "next/image";
import { useClerk } from "@clerk/nextjs";
import { Bookmark, LogOut, Settings, ShieldCheck, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials } from "@/lib/utils";

const UserMenu = ({ name, username, photo, admin }: { name: string; username: string; photo: string | null; admin: boolean }) => {
  const { openUserProfile, signOut } = useClerk();
  const item = "gap-2.5 rounded-lg px-2.5 py-2";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-grad text-[13px] font-extrabold outline-none focus-visible:ring-4 focus-visible:ring-ring/30">
        {photo ? <Image src={photo} alt="" width={36} height={36} className="size-full object-cover" /> : initials(name)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-56 rounded-2xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-2">
            <b className="block truncate text-sm text-foreground">{name}</b>
            <span className="block truncate">@{username}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} render={<Link href={`/u/${username}`} />}>
          <User /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem className={item} render={<Link href="/library" />}>
          <Bookmark /> Library
        </DropdownMenuItem>
        {admin && (
          <DropdownMenuItem className={item} render={<Link href="/admin" />}>
            <ShieldCheck /> Admin
          </DropdownMenuItem>
        )}
        <DropdownMenuItem className={item} onClick={() => openUserProfile()}>
          <Settings /> Account
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" className={item} onClick={() => signOut({ redirectUrl: "/" })}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
