import { NextResponse } from "next/server";

import {
  ADMIN_ACCESS_COOKIE_NAME,
  ADMIN_ACCESS_MAX_AGE_MS,
  createAdminAccessCookieValue,
  isAdminAccessConfigured,
  verifyAdminAccessPassword,
} from "../../../../server/admin-access";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  if (!isAdminAccessConfigured()) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  const form = await request.formData();
  const password = form.get("password");
  if (
    typeof password !== "string" ||
    !(await verifyAdminAccessPassword(password))
  ) {
    return NextResponse.redirect(
      new URL("/admin/login?error=1", request.url),
    );
  }
  const cookieValue = await createAdminAccessCookieValue();
  const response = NextResponse.redirect(new URL("/admin", request.url));
  response.cookies.set(ADMIN_ACCESS_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: Math.floor(ADMIN_ACCESS_MAX_AGE_MS / 1000),
  });
  return response;
}
