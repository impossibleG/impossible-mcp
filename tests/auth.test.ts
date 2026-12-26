import { OAuthError } from "@modelcontextprotocol/server";
import { describe, expect, it } from "vitest";
import { staticTokenVerifier } from "../src/auth.js";

describe("staticTokenVerifier", () => {
  const token = "t".repeat(48);
  const verifier = staticTokenVerifier(token, () => 1_700_000_000_000);

  it("accepts the configured token with a short-lived expiry", async () => {
    await expect(verifier.verifyAccessToken(token)).resolves.toEqual({
      token,
      clientId: "static-token",
      scopes: [],
      expiresAt: 1_700_000_060,
    });
  });

  it("rejects other tokens, including prefixes and longer values", async () => {
    for (const candidate of ["", "t", token.slice(0, -1), `${token}t`, "x".repeat(48)]) {
      await expect(verifier.verifyAccessToken(candidate)).rejects.toBeInstanceOf(OAuthError);
    }
  });
});
