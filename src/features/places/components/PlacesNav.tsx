import Link from "next/link";
import { CalendarDays, Search } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface PlacesNavProps {
  active: "search" | "dalat";
}

export function PlacesNav({ active }: PlacesNavProps) {
  return (
    <nav
      aria-label="Saved Places sections"
      className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-zinc-900/90 p-1 light:bg-card light:border-border"
    >
      <Link
        href="/places"
        aria-current={active === "search" ? "page" : undefined}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          active === "search"
            ? "bg-blue-600 text-white"
            : "text-zinc-400 hover:text-zinc-100 light:text-muted-foreground light:hover:text-foreground"
        )}
      >
        <Search className="h-4 w-4" aria-hidden />
        <span>Find a Place</span>
      </Link>
      <Link
        href="/places/dalat"
        aria-current={active === "dalat" ? "page" : undefined}
        className={cn(
          "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          active === "dalat"
            ? "bg-blue-600 text-white"
            : "text-zinc-400 hover:text-zinc-100 light:text-muted-foreground light:hover:text-foreground"
        )}
      >
        <CalendarDays className="h-4 w-4" aria-hidden />
        <span>Dalat Trip</span>
      </Link>
    </nav>
  );
}
