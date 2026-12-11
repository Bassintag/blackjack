import type { ComponentPropsWithoutRef } from "react";
import { NavLink } from "react-router";
import { cn } from "@/utlils/cn";
import { Card } from "./Card";

export const Navbar = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<typeof Card>) => {
  return <Card className={cn("px-3 py-1", className)} {...rest} />;
};

export const NavbarLinks = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<"nav">) => {
  return <nav className={cn("flex flex-row gap-3", className)} {...rest} />;
};

export const NavbarLink = ({
  className,
  ...rest
}: ComponentPropsWithoutRef<typeof NavLink>) => {
  return (
    <NavLink
      className={cn(
        "flex flex-row items-center gap-1.5 rounded px-3 py-1.5 font-semibold hover:bg-accent [&>svg]:size-5",
        className,
      )}
      {...rest}
    />
  );
};
