type SiteUrlEnvironment = Record<string, string | undefined>;

export function getSiteUrl(env: SiteUrlEnvironment = process.env) {
  const configuredUrl = env.NEXT_PUBLIC_SITE_URL?.trim();
  const productionDomain = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const deploymentDomain = env.VERCEL_URL?.trim();
  const siteUrl = configuredUrl
    || (productionDomain ? `https://${productionDomain}` : undefined)
    || (deploymentDomain ? `https://${deploymentDomain}` : undefined)
    || "http://localhost:3000";

  const parsedUrl = new URL(siteUrl);
  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error("Site URL must use HTTP or HTTPS.");
  }

  return parsedUrl.origin;
}
