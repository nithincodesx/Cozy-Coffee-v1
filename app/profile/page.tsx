import { ProtectedRoute } from "@/components/auth/protected-route";
import { SiteHeader } from "@/components/layout/site-header";
import { ProfileDashboard } from "@/components/profile/profile-dashboard";
import { Reveal } from "@/components/ui/reveal";

export default function ProfilePage() {
  return <main className="min-h-screen bg-milk"><SiteHeader /><section className="mx-auto max-w-7xl px-6 pb-14 pt-28 sm:px-8 lg:px-10"><Reveal><p className="text-sm font-semibold uppercase tracking-[0.14em] text-berry">Profile</p><h1 className="mt-3 font-display text-5xl text-espresso">Your coffee journey.</h1></Reveal><div className="mt-8"><ProtectedRoute><ProfileDashboard /></ProtectedRoute></div></section></main>;
}
