import { describe, expect, it } from "vitest";
import { getOAuthCallbackUrl } from "../../features/auth/redirect";

describe("OAuth callback URL", () => {
  it("always uses the application callback path", () => {
    expect(getOAuthCallbackUrl("https://cozy.example/account?from=signin#form")).toBe(
      "https://cozy.example/auth/callback"
    );
  });

  it("uses the current origin when no site URL is configured", () => {
    expect(getOAuthCallbackUrl("", "http://localhost:3000")).toBe("http://localhost:3000/auth/callback");
  });

  it("rejects non-web site URLs", () => {
    expect(() => getOAuthCallbackUrl("javascript:alert(1)")).toThrow("OAuth site URL must use HTTP or HTTPS.");
  });
});
