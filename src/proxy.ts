import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const match = pathname.match(/^\/org\/([^/]+)/);
  const res = NextResponse.next();
  console.log(match);
  if (match?.[1]) {
    res.headers.set("x-tenant-slug", match?.[1]);
  }

  res.headers.set("x-Frame-Options", "DENY");
  res.headers.set("x-Content-Type-Options", "nosniff");

  return res;
}

export const config = {
  matcher: ["/org/:path*", "/api/:path*"],
};
