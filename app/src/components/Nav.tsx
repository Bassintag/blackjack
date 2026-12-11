import { Link, type LinkProps } from "@tanstack/react-router";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const links: { to: LinkProps["to"]; label: string }[] = [
  { to: "/", label: "Train" },
  { to: "/tables", label: "Tables" },
  { to: "/progress", label: "Progress" },
  { to: "/rules", label: "Rules" },
];

export function Nav({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex shrink-0 border-t border-ink desktop:items-center desktop:justify-between desktop:border-t-0 desktop:border-b",
        className,
      )}
      {...props}
    >
      <div className="hidden px-6 text-2xl font-black text-red desktop:block">
        Blackjack
      </div>
      <div className="flex flex-1 desktop:flex-none">
        {links.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/", includeSearch: false }}
            className="flex h-14 flex-1 items-center justify-center text-base font-black data-[status=active]:bg-ink data-[status=active]:text-paper desktop:h-16 desktop:flex-none desktop:px-6"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
