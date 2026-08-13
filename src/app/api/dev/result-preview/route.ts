import { NextResponse } from "next/server";

import { isAvatarPresentation } from "../../../../domain/avatar-presentation";
import { developmentPreviewPayloadForSession } from "../../../../server/dev-result-preview-payload";
import { isDevResultPreviewEnabled } from "../../../../server/dev-result-preview";
import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession } from "../../../../server/result-sessions/service";
import { hashVisitorToken, visitorBindingSecret, visitorTokenFromCookie } from "../../../../server/result-sessions/visitor-binding";

type PreviewRequest = Readonly<{
  resultSessionId?: unknown;
}>;

export async function POST(request: Request): Promise<NextResponse> {
  if (!isDevResultPreviewEnabled()) {
    return new NextResponse(null, { status: 404 });
  }

  let input: PreviewRequest;
  try {
    input = (await request.json()) as PreviewRequest;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof input.resultSessionId !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const token = visitorTokenFromCookie(request.headers.get("cookie"));
  if (!token) return new NextResponse(null, { status: 404 });
  let session;
  try {
    session = await findOwnedResultSession(
      input.resultSessionId,
      hashVisitorToken(token, visitorBindingSecret()),
      postgresResultSessionRepository,
    );
  } catch {
    return new NextResponse(null, { status: 404 });
  }
  if (!session || !isAvatarPresentation(session.avatarPresentation)) {
    return new NextResponse(null, { status: 404 });
  }
  const payload = await developmentPreviewPayloadForSession(session);
  if (!payload) {
    return NextResponse.json(
      {
        error: {
          code: "DEV_PREVIEW_ASSET_MISSING",
          message: `No V3 development-preview portrait mapping exists for ${session.typeCode} · ${session.avatarPresentation}.`,
        },
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
