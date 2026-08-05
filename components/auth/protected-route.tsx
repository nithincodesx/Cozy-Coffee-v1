"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { configured, loading, user } = useAuth();

  if (loading) {
    return <div className="grid min-h-[45vh] place-items-center"><LoaderCircle className="h-6 w-6 animate-spin text-roast" /></div>;
  }

  if (!configured || !user) {
    return (
      <div className="rounded-lg border border-cream bg-cream p-8 text-center">
        <h2 className="font-display text-3xl text-espresso">Your coffee profile awaits.</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">Sign in with Google to save shops, join discussions, and shape your coffee journey.</p>
        <Link href="/auth/setup" className="mt-5 inline-flex text-sm font-semibold text-berry underline underline-offset-4">Set up sign-in</Link>
      </div>
    );
  }

  return <>{children}</>;
}
