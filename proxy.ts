import { NextRequest, NextResponse } from "next/server";
import { BASE_SECURITY_HEADERS, createSecurityPolicy } from "./lib/security.mjs";

export function proxy(request: NextRequest) {
  const { nonce, csp } = createSecurityPolicy(process.env.NODE_ENV === "production");
  const requestHeaders = new Headers(request.headers);
  // The renderer reads this trusted policy to nonce its own inline bootstrap scripts.
  requestHeaders.set("Content-Security-Policy", csp);
  requestHeaders.set("x-nonce", nonce);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  for (const [key, value] of Object.entries(BASE_SECURITY_HEADERS)) response.headers.set(key, value);
  response.headers.set("Content-Security-Policy", csp);
  // A document and its nonce must never be served from a shared page cache.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/((?!assets/|media/|_next/static/|_next/image|favicon.ico).*)"] };
