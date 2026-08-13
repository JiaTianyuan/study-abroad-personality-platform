import { NextResponse } from "next/server";

import {
  assertCommercialOperationsAllowed,
  SiteModeCommercialOperationsError,
} from "../../../server/site-mode";
import { postgresResultSessionRepository } from "../../../server/result-sessions/postgres-repository";
import { createResultSession, InvalidAssessmentEvidenceError } from "../../../server/result-sessions/service";
import {
  createVisitorToken, hashVisitorToken, visitorBindingSecret,
  visitorTokenFromCookie, VISITOR_COOKIE_NAME,
} from "../../../server/result-sessions/visitor-binding";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  let input: unknown;
  try { input = await request.json(); } catch {
    return NextResponse.json({ error: { code: "INVALID_ASSESSMENT", message: "Invalid assessment evidence." } }, { status: 400 });
  }
  try {
    assertCommercialOperationsAllowed();
    const existingToken = visitorTokenFromCookie(request.headers.get("cookie"));
    const visitorToken = existingToken ?? createVisitorToken();
    const result = await createResultSession(
      input, hashVisitorToken(visitorToken, visitorBindingSecret()), postgresResultSessionRepository,
    );
    const response = NextResponse.json(result, { status: 201, headers: { "Cache-Control": "no-store" } });
    if (!existingToken) {
      response.cookies.set(VISITOR_COOKIE_NAME, visitorToken, {
        httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production",
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return response;
  } catch (error) {
    if (error instanceof SiteModeCommercialOperationsError) {
      return NextResponse.json(
        {
          error: {
            code: "SERVICE_UNAVAILABLE",
            message: "Service is temporarily paused.",
          },
        },
        { status: 503 },
      );
    }
    if (error instanceof InvalidAssessmentEvidenceError) {
      return NextResponse.json({ error: { code: "INVALID_ASSESSMENT", message: "Invalid assessment evidence." } }, { status: 400 });
    }
    return NextResponse.json({ error: { code: "RESULT_CONTENT_UNAVAILABLE", message: "Result session service unavailable." } }, { status: 503 });
  }
}
