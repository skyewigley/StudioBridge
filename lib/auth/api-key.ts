import { createHash, timingSafeEqual } from "node:crypto";
import { getEnv } from "@/lib/env";

const BEARER_PREFIX = "Bearer ";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/**
 * Checks an `Authorization: Bearer <key>` header against BRIDGE_API_KEY.
 * Both sides are hashed first so the comparison is constant-time regardless
 * of the provided key's length.
 */
export function isAuthorizedRequest(authorizationHeader: string | null): boolean {
  if (!authorizationHeader?.startsWith(BEARER_PREFIX)) return false;

  const providedKey = authorizationHeader.slice(BEARER_PREFIX.length);
  return timingSafeEqual(sha256(providedKey), sha256(getEnv().BRIDGE_API_KEY));
}
