"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, MessageCircle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { name: "Overview", link: "/admin", icon: ChartColumn },
  { name: "Users", link: "/admin/users", icon: Users },
  { name: "Comments", link: "/admin/comments", icon: MessageCircle },
];

const AdminNav = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="admin_nav surface no-scrollbar flex gap-1 overflow-x-auto p-2 lg:sticky lg:top-[84px] lg:grid lg:self-start lg:p-3">
      <span className="hidden px-2.5 py-1.5 text-[11.5px] font-extrabold tracking-[0.1em] text-muted-foreground uppercase lg:block">Admin</span>
      {links.map((item) => {
        const active = pathname === item.link;
        return (
          <Link
            key={item.link}
            href={item.link}
            aria-current={active ? "page" : undefined}
            className={cn("flex h-10 shrink-0 items-center gap-2.5 rounded-[10px] px-3 text-sm font-semibold", active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            <item.icon className={cn("size-[17px]", active && "text-link")} aria-hidden="true" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
};

export default AdminNav;
