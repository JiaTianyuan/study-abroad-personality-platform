import { NextResponse } from "next/server";

import {
  createPrivateAccessCookieValue,
  isPrivateAccessConfigured,
  PRIVATE_ACCESS_COOKIE_NAME,
  PRIVATE_ACCESS_MAX_AGE_MS,
  verifyPrivateAccessPassword,
} from "../../../server/private-access";
import { getSiteMode } from "../../../server/site-mode";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  if (getSiteMode() !== "private" || !isPrivateAccessConfigured()) {
    return NextResponse.redirect(new URL("/private-access", request.url));
  }

  const form = await request.formData();
  const password = form.get("password");
  if (
    typeof password !== "string" ||
    !(await verifyPrivateAccessPassword(password))
  ) {
    return NextResponse.redirect(
      new URL("/private-access?error=1", request.url),
    );
  }

  const cookieValue = await createPrivateAccessCookieValue();
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(PRIVATE_ACCESS_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: Math.floor(PRIVATE_ACCESS_MAX_AGE_MS / 1000),
  });
  return response;
}
