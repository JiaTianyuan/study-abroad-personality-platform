import { NextResponse } from "next/server";

import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession, publicResultFor } from "../../../../server/result-sessions/service";
import { hashVisitorToken, visitorBindingSecret, visitorTokenFromCookie } from "../../../../server/result-sessions/visitor-binding";

export const runtime = "nodejs";

type Context = { params: Promise<{ resultSessionId: string }> };

export async function GET(request: Request, { params }: Context): Promise<NextResponse> {
  const token = visitorTokenFromCookie(request.headers.get("cookie"));
  if (!token) return new NextResponse(null, { status: 404 });
  try {
    const { resultSessionId } = await params;
    const session = await findOwnedResultSession(
      resultSessionId, hashVisitorToken(token, visitorBindingSecret()), postgresResultSessionRepository,
    );
    if (!session) return new NextResponse(null, { status: 404 });
    return NextResponse.json(publicResultFor(session), { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
