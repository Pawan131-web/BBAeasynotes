import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match only page routes that need proxying.
     * Exclude:
     * - _next/static (static build artifacts)
     * - _next/image (image optimization API)
     * - favicon.ico (browser icon)
     * - static file extensions (.svg, .png, .jpg, .jpeg, .gif, .webp, .ico, .css, .js, .txt, .xml)
     * - api routes (/api)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|txt|xml)$).*)",
  ],
};
