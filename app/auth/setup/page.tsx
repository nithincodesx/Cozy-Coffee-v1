import { AlertTriangle } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";

const googleOAuthRedirectTo =
  process.env.NEXT_PUBLIC_GOOGLE_OAUTH_REDIRECT_TO ??
  "https://raewimyhffilyahwdodm.supabase.co/auth/v1/callback";

export default async function AuthSetupPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-milk">
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-6 pb-14 pt-28 sm:px-8">
        <div className="rounded-lg border border-cream bg-cream p-6 shadow-soft">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-espresso text-crema">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-4xl text-espresso">Google sign-in needs Supabase credentials.</h1>
          <p className="mt-4 leading-7 text-muted">
            Add the values below to `.env.local`, then enable Google as an auth provider in Supabase.
            No login data is mocked in this project.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-md border border-berry/30 bg-milk p-3 text-sm text-berry">{params.error}</p>
          ) : null}
          <pre className="mt-5 overflow-x-auto rounded-md bg-espresso p-4 text-sm text-cream">
{`NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_OAUTH_REDIRECT_TO=${googleOAuthRedirectTo}`}
          </pre>
          <p className="mt-4 text-sm text-muted">
            Google Cloud authorized redirect URI: `{googleOAuthRedirectTo}`
          </p>
        </div>
      </section>
    </main>
  );
}
