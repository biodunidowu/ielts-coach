"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Hexagon, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getProfile } from "@/lib/storage";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/listening", label: "Listening" },
  { href: "/reading", label: "Reading" },
  { href: "/writing", label: "Writing" },
  { href: "/diagnostic", label: "Diagnostic" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const p = getProfile();
        setOnboarded(Boolean(p.onboardingCompleted));
      } catch {
        setOnboarded(false);
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    // Close the mobile panel on navigation (state update inside callback).
    const t = setTimeout(() => setMenuOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  if (pathname === "/onboarding") return null;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href={onboarded ? "/dashboard" : "/"}
          className="flex min-w-0 items-center gap-2 text-[17px] font-extrabold tracking-tight"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-ink text-white">
            <Hexagon className="size-4" strokeWidth={2.5} />
          </span>
          <span className="truncate">ielts coach</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 text-sm font-bold md:flex">
          {ready && onboarded ? (
            <>
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink",
                    pathname === item.href && "bg-ink text-white hover:bg-ink hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <button
                onClick={() => router.push("/onboarding")}
                className="ml-1 rounded-full px-4 py-2 text-ink/50 hover:bg-ink/5"
              >
                Setup
              </button>
            </>
          ) : (
            <Link
              href="/onboarding"
              className="rounded-full bg-brand px-5 py-2.5 text-white transition-all hover:bg-brand-deep active:scale-95"
            >
              Start for free
            </Link>
          )}
        </nav>

        {/* Mobile menu button */}
        <div className="md:hidden">
          {ready && onboarded ? (
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid size-11 place-items-center rounded-full bg-ink text-white active:scale-95"
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          ) : (
            <Link
              href="/onboarding"
              className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-brand-deep active:scale-95"
            >
              Start for free
            </Link>
          )}
        </div>
      </div>

      {/* Mobile dropdown panel */}
      <AnimatePresence>
        {menuOpen && ready && onboarded && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-ink/10 bg-paper md:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block rounded-2xl px-5 py-3.5 text-[15px] font-extrabold",
                    pathname === item.href ? "bg-ink text-white" : "bg-white text-ink"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/onboarding"
                className="block rounded-2xl px-5 py-3.5 text-center text-[15px] font-extrabold text-ink/50"
              >
                Setup
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
