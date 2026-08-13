import { NextResponse, type NextRequest } from "next/server";

import {
  PRIVATE_ACCESS_COOKIE_NAME,
  verifyPrivateAccessCookie,
} from "./server/private-access";
import {
  decideSiteModeRequest,
  getSiteMode,
} from "./server/site-mode";

function modeResponseHeaders(): HeadersInit {
  return {
    "Cache-Control": "no-store, private",
    "X-Robots-Tag": "noindex, nofollow",
  };
}

export async function proxy(request: NextRequest) {
  const mode = getSiteMode();
  const pathname = request.nextUrl.pathname;
  console.log(
    "ROAMTYPE_RUNTIME_DIAGNOSTIC",
    JSON.stringify({
      siteModePresent: process.env.SITE_MODE !== undefined,
      siteModeValue: JSON.stringify(process.env.SITE_MODE ?? null),
      nodeEnv: process.env.NODE_ENV ?? null,
      resolvedMode: mode,
      pathname,
    }),
  );
  const privateAuthenticated = await verifyPrivateAccessCookie(
    request.cookies.get(PRIVATE_ACCESS_COOKIE_NAME)?.value,
  );
  const decision = decideSiteModeRequest({
    mode,
    pathname,
    method: request.method,
    privateAuthenticated,
  });

  if (decision.kind === "allow") {
    if (mode === "maintenance" || mode === "private") {
      const isPublicLegalPage = pathname.startsWith("/legal/");
      const isApiRequest = pathname.startsWith("/api/");
      const isAlwaysPublicPage =
        pathname === "/maintenance" ||
        pathname.startsWith("/private-access");
      if (
        !isApiRequest &&
        !isPublicLegalPage &&
        (mode === "maintenance" || privateAuthenticated || isAlwaysPublicPage)
      ) {
        const response = NextResponse.next();
        Object.entries(modeResponseHeaders()).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
        return response;
      }
    }
    return NextResponse.next();
  }

  if (decision.kind === "redirect") {
    const url = new URL(decision.to, request.url);
    const response = NextResponse.redirect(url);
    Object.entries(modeResponseHeaders()).forEach(([key, value]) =>
      response.headers.set(key, value),
    );
    return response;
  }

  const response = NextResponse.json(
    {
      error: {
        code: decision.errorCode,
        message: decision.message,
      },
    },
    { status: decision.status },
  );
  Object.entries(modeResponseHeaders()).forEach(([key, value]) =>
    response.headers.set(key, value),
  );
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
