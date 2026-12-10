import { describe, expect, it } from "vitest";
import { getSiteUrl } from "../../lib/site-url";

describe("canonical site URL", () => {
  it("uses an explicitly configured URL first", () => {
    expect(getSiteUrl({
      NEXT_PUBLIC_SITE_URL: "https://coffee.example/path",
      VERCEL_PROJECT_PRODUCTION_URL: "cozy.vercel.app"
    })).toBe("https://coffee.example");
  });

  it("uses the Vercel production domain when no custom URL is configured", () => {
    expect(getSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "cozy.vercel.app" })).toBe("https://cozy.vercel.app");
  });

  it("falls back to the deployment URL, then localhost", () => {
    expect(getSiteUrl({ VERCEL_URL: "cozy-preview.vercel.app" })).toBe("https://cozy-preview.vercel.app");
    expect(getSiteUrl({})).toBe("http://localhost:3000");
  });
});
