"use client";

import Link from "next/link";
import { useState } from "react";
import { Coffee, Menu, Search, UserRound, X } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const navItems = [
  { href: "/directory", label: "Directory" },
  { href: "/forum", label: "Forum" },
  { href: "/world-of-coffee", label: "World of coffee" },
  { href: "/profile", label: "Profile" },
  { href: "/dashboard", label: "Dashboard" }
];

export function SiteHeader() {
  const { loading, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-cream/20 bg-espresso/[0.82] text-cream backdrop-blur-xl dark:border-cream/20 dark:bg-milk/[0.85] dark:text-[#f0e6d6]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 sm:px-8 lg:px-10">
        <Link href="/" className="inline-flex items-center gap-2 font-display text-xl">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-crema text-espresso">
            <Coffee className="h-5 w-5" />
          </span>
          Cozy Coffee
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-cream/90 dark:text-[#f0e6d6] transition-colors hover:bg-cream/10 dark:hover:bg-cream/10 hover:text-cream dark:hover:text-[#f0e6d6]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/directory" aria-label="Search coffee shops" className="hidden items-center gap-2 rounded-md border border-cream/25 px-3 py-2 text-sm font-medium transition-colors hover:bg-cream/10 sm:inline-flex">
            <Search className="h-4 w-4" />
            Search
          </Link>
          <ThemeToggle />
          {user && <Link href="/profile" aria-label="Open profile" className="grid h-10 w-10 place-items-center rounded-full bg-cream/[0.15] text-cream transition-colors hover:bg-cream/25"><UserRound className="h-4 w-4" /></Link>}
          <GoogleSignInButton isSignedIn={Boolean(user)} loading={loading} compact />
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-md border border-cream/25 md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-site-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileMenuOpen ? (
        <nav id="mobile-site-navigation" aria-label="Mobile" className="border-t border-cream/20 bg-espresso px-6 py-3 text-cream dark:bg-milk dark:text-[#f0e6d6] md:hidden">
          <ul className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-cream/10"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

