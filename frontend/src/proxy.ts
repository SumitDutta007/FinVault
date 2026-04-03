// src/proxy.ts
import { NextResponse } from "next/server";

export function proxy(request: Request) {
  // Keep request referenced to satisfy strict lint settings.
  void request;

  // Auth checks are handled client-side via AuthInitializer + dashboard layout guard.
  // Do not gate routes here based on refreshToken cookie, because in cross-origin
  // deployments (e.g. Vercel frontend + Render backend) that cookie isn't reliably
  // available on frontend requests and causes false redirects.
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
