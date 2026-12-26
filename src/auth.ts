import { createHash, timingSafeEqual } from "node:crypto";
import {
  OAuthError,
  OAuthErrorCode,
  type AuthInfo,
  type OAuthTokenVerifier,
} from "@modelcontextprotocol/server";

/**
 * Accepts one shared secret as a Bearer token. Suitable for a single trusted client or a
 * private deployment. Replace it with a verifier that validates OAuth access tokens (JWT or
 * introspection) when clients need their own identities or scopes.
 */
export function staticTokenVerifier(
  expectedToken: string,
  now: () => number = Date.now,
): OAuthTokenVerifier {
  const expected = digest(expectedToken);
  return {
    verifyAccessToken(token: string): Promise<AuthInfo> {
      // Comparing fixed-length digests keeps the check constant-time for any token length.
      if (!timingSafeEqual(digest(token), expected)) {
        return Promise.reject(new OAuthError(OAuthErrorCode.InvalidToken, "Invalid access token"));
      }
      // A shared secret does not expire, but the SDK requires an expiry on every token.
      return Promise.resolve({
        token,
        clientId: "static-token",
        scopes: [],
        expiresAt: Math.floor(now() / 1000) + 60,
      });
    },
  };
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}
