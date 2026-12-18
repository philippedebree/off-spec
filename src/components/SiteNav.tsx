"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/compare", label: "Cocktails", match: (p: string) => p.startsWith("/compare") },
  { href: "/discover", label: "Discover", match: (p: string) => p.startsWith("/discover") },
  { href: "/pairings", label: "Pairings", match: (p: string) => p.startsWith("/pairings") },
  { href: "/recommend", label: "For you", match: (p: string) => p.startsWith("/recommend") },
  { href: "/recipes", label: "All specs", match: (p: string) => p.startsWith("/recipes") },
];

export default function SiteNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="mono flex flex-wrap gap-x-5 gap-y-1">
      {LINKS.map((l) => {
        const active = l.match(path);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={active ? "text-ink" : "text-ink-60 hover:text-ink"}>
            <span className="roll">
              <span data-text={l.label}>{l.label}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
