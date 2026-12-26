"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Cpu, Github, Menu, X, ChevronRight } from "lucide-react";
import { navLinks, GITHUB_URL, MEMBERSHIP_FORM_URL } from "@/data/nav";
import ButtonLink from "@/components/ButtonLink";
import { useModal } from "@/lib/hooks";
import { cn } from "@/lib/utils";

type NavbarProps = {
  /** "editorial" is the homepage's quieter treatment: no bar until the page
   *  scrolls, plain links, no boxes. Behavior is identical. */
  variant?: "default" | "editorial";
};

export default function Navbar({ variant = "default" }: NavbarProps) {
  const editorial = variant === "editorial";
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Remembers which page the menu was opened on, so any navigation —
  // including the browser's back button — closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const menuRef = useRef<HTMLDivElement>(null);

  // Navbar opacity increases once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuPath(null), []);
  useModal(menuRef, open, closeMenu);

  // The menu is hidden from `lg` up, so close it there; otherwise it would
  // keep the page scroll-locked while invisible.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    desktop.addEventListener("change", closeMenu);
    return () => desktop.removeEventListener("change", closeMenu);
  }, [closeMenu]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
          editorial
            ? cn(
                "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-28 before:bg-obsidian/80 before:backdrop-blur-md before:transition-opacity before:duration-300 before:[mask-image:linear-gradient(#000_45%,transparent)]",
                scrolled ? "before:opacity-100" : "before:opacity-0"
              )
            : cn(
                "border-b border-line backdrop-blur-md",
                scrolled ? "bg-obsidian/85" : "bg-obsidian/45"
              )
        )}
      >
        <nav
          className={cn(
            "mx-auto flex h-16 items-center justify-between",
            editorial ? "px-5 md:px-8 lg:px-10" : "max-w-site px-4 sm:px-6 lg:px-10"
          )}
          aria-label="Primary"
        >
          {/* Left: identity */}
          <Link href="/" className="flex items-center gap-3">
            {editorial ? (
              <>
                <span className="poster text-[1.6rem] text-textPrimary">UH PCS</span>
                <span className="hidden text-[13px] text-textSecondary sm:block">
                  [SYSTEM.ONLINE]
                </span>
              </>
            ) : (
              <>
                <span className="grid h-8 w-8 place-items-center rounded-md border border-lineActive bg-panel text-gpu shadow-glow">
                  <Cpu className="h-4 w-4" aria-hidden />
                </span>
                <span className="font-display text-sm font-bold tracking-[0.14em] text-textPrimary">
                  UH PCS
                </span>
                <span className="hidden items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-gpu sm:flex">
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-gpu" />
                  [SYSTEM.ONLINE]
                </span>
              </>
            )}
          </Link>

          {/* Center: links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative px-3 py-2 transition-colors",
                      editorial
                        ? "text-sm"
                        : "rounded-sm font-mono text-[11px] uppercase tracking-[0.16em]",
                      isActive
                        ? "text-mint"
                        : "text-textSecondary hover:text-textPrimary"
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className={cn(
                          "absolute h-px",
                          editorial
                            ? "inset-x-3 bottom-1 bg-textPrimary"
                            : "inset-x-2 -bottom-[1px] bg-gpu shadow-glowStrong"
                        )}
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: CTAs */}
          <div className="flex items-center gap-2.5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="UH PCS on GitHub"
              className={cn(
                "hidden items-center justify-center text-textSecondary transition-colors hover:text-mint sm:flex",
                editorial
                  ? "h-11 w-11"
                  : "h-9 w-9 rounded-md border border-line hover:border-lineActive"
              )}
            >
              <Github className="h-4 w-4" aria-hidden />
            </a>
            {editorial ? (
              <a
                href={MEMBERSHIP_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link hidden min-h-11 items-center text-sm text-textPrimary sm:inline-flex"
              >
                Become a Member
              </a>
            ) : (
              <ButtonLink
                href={MEMBERSHIP_FORM_URL}
                variant="subtle"
                size="sm"
                className="hidden sm:inline-flex"
              >
                Become a Member
              </ButtonLink>
            )}
            <button
              type="button"
              onClick={() => setMenuPath(pathname)}
              className={cn(
                "flex items-center justify-center text-textPrimary lg:hidden",
                editorial ? "-mr-3 h-11 w-11" : "h-9 w-9 rounded-md border border-line"
              )}
              aria-label="Open navigation menu"
              aria-expanded={open}
            >
              <Menu className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile: full-screen command palette */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            className="fixed inset-0 z-[80] flex flex-col bg-obsidian/[0.97] backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6">
              <span className={cn(
                  "font-mono text-gpu",
                  editorial ? "text-[13px]" : "text-[11px] tracking-[0.24em]"
                )}>
                » RUN: NAVIGATE --TARGET
              </span>
              <button
                type="button"
                onClick={closeMenu}
                className={cn(
                  "flex items-center justify-center text-textPrimary",
                  editorial ? "-mr-3 h-11 w-11" : "h-9 w-9 rounded-md border border-line"
                )}
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-6 sm:px-6" aria-label="Mobile">
              <ul className="space-y-1">
                {navLinks.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.045 }}
                  >
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className="group flex items-center justify-between rounded-md border border-transparent px-4 py-4 transition-colors hover:border-line hover:bg-panel"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-textMuted">
                          {link.cmd}
                        </span>
                        <span
                          className={cn(
                            "text-textPrimary group-hover:text-mint",
                            editorial
                              ? "poster text-5xl"
                              : "font-display text-2xl font-bold uppercase tracking-tight"
                          )}
                        >
                          {link.label}
                        </span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 text-textMuted group-hover:text-gpu"
                        aria-hidden
                      />
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="border-t border-line px-6 py-5">
              <ButtonLink
                href={MEMBERSHIP_FORM_URL}
                variant="subtle"
                onClick={closeMenu}
                className={cn(
                  "w-full",
                  editorial &&
                    "rounded-none border-0 bg-textPrimary font-sans text-[15px] font-semibold normal-case tracking-normal text-obsidian hover:bg-textSecondary hover:shadow-none"
                )}
              >
                Become a Member
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
