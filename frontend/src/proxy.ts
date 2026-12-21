import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "noir_session";
const LOGIN_PATH = "/admin/login";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === LOGIN_PATH) return NextResponse.next();
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
