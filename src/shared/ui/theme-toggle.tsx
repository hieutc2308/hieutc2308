"use client";

import { Moon, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { portfolioThemeKey, privatePortfolioRoute } from "@/shared/lib/portfolio-theme";

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function isLightTheme() {
  return document.documentElement.dataset.theme === "light";
}

export function ThemeToggle() {
  const light = useSyncExternalStore(subscribeToTheme, isLightTheme, () => false);
  const pathname = usePathname();

  useLayoutEffect(() => {
    // Once the initial Places visit ends, its page wrapper handles route transitions.
    if (!privatePortfolioRoute.test(pathname)) {
      document.documentElement.removeAttribute("data-fixed-dark");
    }
  }, [pathname]);

  function toggleTheme() {
    const theme = isLightTheme() ? "dark" : "light";
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem(portfolioThemeKey, theme);
    } catch {
      // The visible theme still changes when browser storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      aria-label="Light mode"
      aria-pressed={light}
      title="Switch between light and dark"
      onClick={toggleTheme}
      className="theme-toggle grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full border border-ink/[0.14] bg-zinc-800/90 text-zinc-100 shadow-[var(--nav-shadow)] backdrop-blur-md transition-colors hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring light:bg-card light:hover:bg-zinc-800"
    >
      <Sun aria-hidden className="h-5 w-5 light:hidden" />
      <Moon aria-hidden className="hidden h-5 w-5 light:block" />
    </button>
  );
}
