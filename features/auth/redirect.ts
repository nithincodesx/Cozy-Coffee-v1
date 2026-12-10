export function getOAuthCallbackUrl(siteUrl?: string, fallbackOrigin?: string) {
  const configuredOrigin = siteUrl?.trim();
  const base = configuredOrigin || fallbackOrigin || "http://localhost:3000";
  const url = new URL(base);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("OAuth site URL must use HTTP or HTTPS.");
  }

  url.pathname = "/auth/callback";
  url.search = "";
  url.hash = "";
  return url.toString();
}
