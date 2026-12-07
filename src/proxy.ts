import { NextResponse } from "next/server";
import { auth } from "@/auth";
export const proxy = auth(req => {
  const path = req.nextUrl.pathname;
  const adminArea = path === "/admin" || path.startsWith("/admin/");
  const user = req.auth?.user;
  if (path === "/admin/login") {
    if (user) return NextResponse.redirect(new URL(user.role === "ADMIN" ? "/admin" : "/dashboard", req.url));
    return NextResponse.next();
  }
  if (!user) {
    const url = new URL(adminArea ? "/admin/login" : "/login", req.url);
    url.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (adminArea && user.role !== "ADMIN") return NextResponse.redirect(new URL("/dashboard", req.url));
  if (!adminArea && user.role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
});
export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
