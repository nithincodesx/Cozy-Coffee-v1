"use client";

import Link from "next/link";
import { Coffee, Search, UserRound } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Button } from "@/components/ui/button";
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

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-cream/20 bg-espresso/82 text-cream backdrop-blur-xl dark:border-cream/20 dark:bg-milk/85 dark:text-espresso">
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
              className="rounded-md px-3 py-2 text-sm font-medium text-cream/90 dark:text-espresso/90 transition-colors hover:bg-cream/10 dark:hover:bg-cream/10 hover:text-cream dark:hover:text-espresso"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="secondary" className="hidden border-cream/25 sm:inline-flex">
            <Search className="h-4 w-4" />
            Search
          </Button>
          <ThemeToggle />
          {user && <Link href="/profile" aria-label="Open profile" className="grid h-10 w-10 place-items-center rounded-full bg-cream/15 text-cream transition-colors hover:bg-cream/25"><UserRound className="h-4 w-4" /></Link>}
          <GoogleSignInButton isSignedIn={Boolean(user)} loading={loading} />
        </div>
      </div>
    </header>
  );
}

