"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export type NavEntry = { href: string; label: string; icon: ReactNode };

export function NavLinksList({ links, pathname }: { links: NavEntry[]; pathname?: string }) {
  return links.map(({ href, label, icon }) => {
    const isActive = pathname !== undefined &&
      (href === "/" ? pathname === "/" : pathname.startsWith(href));
    return (
      <Link key={href} href={href} aria-current={isActive ? "page" : undefined}>
        {icon}
        <span>{label}</span>
      </Link>
    );
  });
}

export function ActiveNavLinks({ links }: { links: NavEntry[] }) {
  return <NavLinksList links={links} pathname={usePathname()} />;
}
