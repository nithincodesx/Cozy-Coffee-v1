import { SiteHeader } from "@/components/layout/site-header";
import { BoldHero } from "@/components/home/bold-hero";

export default async function HomePage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <BoldHero />
    </main>
  );
}
