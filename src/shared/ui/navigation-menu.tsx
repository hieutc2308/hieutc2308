"use client";

import * as React from "react";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { Navigation, Menu } from "lucide-react";
import Link from "next/link";
import { cn } from "@/shared/lib/utils";
import { subtleSpring } from "@/shared/ui/motion";
import { ThemeToggle } from "@/shared/ui/theme-toggle";

export interface NavItem {
  name: string;
  href: string;
}

interface AnimatedNavProps {
  items: NavItem[];
}

const EXPAND_SCROLL_THRESHOLD = 80;
const MotionLink = motion.create(Link);

export function AnimatedNav({ items }: AnimatedNavProps) {
  const [isExpanded, setExpanded] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);

  const { scrollY } = useScroll();
  const lastScrollY = React.useRef(0);
  const scrollPositionOnCollapse = React.useRef(0);

  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    if (isExpanded && latest > previous && latest > 150) {
      setExpanded(false);
      scrollPositionOnCollapse.current = latest;
    } else if (
      !isExpanded &&
      latest < previous &&
      scrollPositionOnCollapse.current - latest > EXPAND_SCROLL_THRESHOLD
    ) {
      setExpanded(true);
    }
    lastScrollY.current = latest;
  });

  const handleNavClick = (e: React.MouseEvent) => {
    if (!isExpanded) {
      e.preventDefault();
      setExpanded(true);
    }
  };

  return (
    <motion.div
      className="fixed top-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 max-[359px]:gap-1"
      initial={{ y: -80, opacity: 0 }}
      animate={mounted ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay: 0.1 }}
    >
      <motion.nav
        layout
        transition={subtleSpring}
        onClick={handleNavClick}
        whileHover={!isExpanded ? { scale: 1.03 } : {}}
        whileTap={!isExpanded ? { scale: 0.98 } : {}}
        className={cn(
          "relative flex items-center overflow-hidden rounded-full border border-ink/[0.14] bg-zinc-800/90 backdrop-blur-md h-12 shadow-[var(--nav-shadow)] light:bg-card/95",
          isExpanded ? "px-2 max-[359px]:px-1" : "w-12 justify-center cursor-pointer"
        )}
      >
        {/* Collapsed: menu icon */}
        <AnimatePresence>
          {!isExpanded && (
            <motion.div
              key="menu-icon"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="pointer-events-none"
            >
              <Menu className="h-5 w-5 text-zinc-100" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expanded: icon + links */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              key="nav-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, delay: 0.08 }}
              className="flex items-center gap-1"
            >
              {/* Navigation icon */}
              <div className="hidden pl-3 pr-1 text-zinc-500 sm:block">
                <Navigation className="h-4 w-4" />
              </div>

              {/* Links */}
              {items.map((item, i) => (
                <MotionLink
                  key={item.name}
                  href={item.href}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: 0.12 + i * 0.06, ease: "easeOut" }}
                  onClick={(e) => e.stopPropagation()}
                  className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors px-2 py-1 rounded-full hover:bg-ink/5 whitespace-nowrap max-[359px]:px-1.5 sm:px-3"
                >
                  {item.name}
                </MotionLink>
              ))}

              {/* Trailing padding spacer */}
              <div className="hidden w-2 sm:block" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
      <ThemeToggle />
    </motion.div>
  );
}
