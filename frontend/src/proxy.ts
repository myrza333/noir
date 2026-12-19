import { NextResponse, type NextRequest } from "next/server";

// Первая линия защиты админки: без cookie сессии страницы панели даже не открываются.
// Настоящая проверка сессии — на бэкенде (GET /api/admin/me и каждый запрос /api/admin/*).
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
