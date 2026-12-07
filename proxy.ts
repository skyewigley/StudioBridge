import { NextResponse, type NextRequest } from "next/server";
import { isAuthorizedRequest } from "@/lib/auth/api-key";

/**
 * Deny-by-default request gate. Caddy already rejects unauthenticated traffic;
 * this re-checks the key inside the app so no route is ever reachable without
 * it, including any route added later.
 */
export function proxy(request: NextRequest) {
  if (!isAuthorizedRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.next();
}

export const config = {
  // Everything except the container healthcheck.
  matcher: ["/((?!api/health$).*)"],
};
