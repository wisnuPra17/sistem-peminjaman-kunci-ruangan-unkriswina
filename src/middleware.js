import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth?.user;
  const accountType = req.auth?.user?.accountType;

  const isAuthPage = nextUrl.pathname.startsWith("/login");
  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isUserRoute =
    nextUrl.pathname.startsWith("/dashboard") ||
    nextUrl.pathname.startsWith("/ruangan") ||
    nextUrl.pathname.startsWith("/peminjaman") ||
    nextUrl.pathname.startsWith("/riwayat");

  if (isApiAuthRoute) {
    return NextResponse.next();
  }

  // Jika sudah login dan membuka /login, arahkan ke dashboard sesuai peran
  if (isAuthPage) {
    if (isLoggedIn) {
      const dest = accountType === "ADMIN" ? "/admin/dashboard" : "/dashboard";
      return NextResponse.redirect(new URL(dest, nextUrl));
    }
    return NextResponse.next();
  }

  // NFR-02: Autentikasi wajib untuk fitur terlindungi
  if (
    !isLoggedIn &&
    (isAdminRoute || isUserRoute || nextUrl.pathname === "/")
  ) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // NFR-03: RBAC - Batasi akses rute berdasarkan peran
  if (isAdminRoute && accountType !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  if (isUserRoute && accountType === "ADMIN") {
    return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
