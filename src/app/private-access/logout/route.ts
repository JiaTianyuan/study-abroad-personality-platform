import { NextResponse } from "next/server";

import { PRIVATE_ACCESS_COOKIE_NAME } from "../../../server/private-access";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  const response = NextResponse.redirect(
    new URL("/private-access", request.url),
  );
  response.cookies.set(PRIVATE_ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}
