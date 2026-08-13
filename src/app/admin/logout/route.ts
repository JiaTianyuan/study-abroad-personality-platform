import { NextResponse } from "next/server";

import { ADMIN_ACCESS_COOKIE_NAME } from "../../../server/admin-access";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  const response = NextResponse.redirect(
    new URL("/admin/login", request.url),
  );
  response.cookies.set(ADMIN_ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
