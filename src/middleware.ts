import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Allow public static assets and system routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/sponsor") ||
    pathname === "/offline" ||
    pathname === "/favicon.ico" ||
    pathname === "/manifest.json" ||
    pathname === "/sw.js" ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".jpg") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".ico")
  ) {
    return NextResponse.next();
  }

  const role = request.cookies.get("medwallet_role")?.value;

  // 2. Handle Login page
  if (pathname === "/login") {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin/refunds", request.url));
    }
    if (role === "care_giver" || role === "provider_staff") {
      return NextResponse.redirect(new URL("/provider/terminal", request.url));
    }
    if (role === "enrollee") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // 3. Handle Root route "/"
  if (pathname === "/") {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/admin/refunds", request.url));
    }
    if (role === "care_giver" || role === "provider_staff") {
      return NextResponse.redirect(new URL("/provider/terminal", request.url));
    }
    if (role === "enrollee") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 4. Role-based Route Protection

  // A. Admin Portal routes
  if (pathname.startsWith("/admin")) {
    if (role !== "admin") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "admin_required");
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // B. Care Giver / Provider Portal routes
  if (pathname.startsWith("/provider")) {
    if (role !== "care_giver" && role !== "provider_staff") {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "caregiver_required");
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // C. Enrollee Portal routes
  const enrolleeRoutes = [
    "/dashboard",
    "/checkin",
    "/providers",
    "/family",
    "/wallet",
    "/onboarding",
  ];

  if (enrolleeRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    if (role !== "enrollee") {
      // If logged in as another role, redirect to that role's portal
      if (role === "admin") {
        return NextResponse.redirect(new URL("/admin/refunds", request.url));
      }
      if (role === "care_giver" || role === "provider_staff") {
        return NextResponse.redirect(new URL("/provider/terminal", request.url));
      }
      // If not logged in at all, redirect to login
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "enrollee_required");
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
