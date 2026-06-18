import { createRouteMatcher } from "@/utils/route-matcher";
import { NextRequest, NextResponse } from "next/server";
const authMatcher = createRouteMatcher(["/login", "/register"]);

export function proxy(request: NextRequest) {
  const isAuth = request.cookies.has("bearerToken");

  if (isAuth && authMatcher(request)) {
    return NextResponse.redirect("/");
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
