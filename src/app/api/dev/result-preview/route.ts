import { NextResponse } from "next/server";

import { NWGC_GOLD_RESULT } from "../../../../content/results/restricted/nwgc-gold-result";
import { isAvatarPresentation } from "../../../../domain/avatar-presentation";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../../../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../../../domain/result-delivery/full-experience";
import { isDevResultPreviewEnabled } from "../../../../server/dev-result-preview";
import { postgresResultSessionRepository } from "../../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession } from "../../../../server/result-sessions/service";
import { hashVisitorToken, visitorBindingSecret, visitorTokenFromCookie } from "../../../../server/result-sessions/visitor-binding";

type PreviewRequest = Readonly<{
  resultSessionId?: unknown;
}>;

function previewAssetPath(
  resultSessionId: string,
  assetKind: "portrait" | "perler-preview",
): `/${string}` {
  return `/api/dev/result-preview/assets/${assetKind}?resultSessionId=${encodeURIComponent(resultSessionId)}`;
}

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
  const portraitAsset = {
    src: previewAssetPath(session.id, "portrait"),
    width: 960,
    height: 960,
  } as const;
  const perlerAsset = {
    src: previewAssetPath(session.id, "perler-preview"),
    width: 640,
    height: 640,
  } as const;

  const payload: DevelopmentPreviewResultPayload = {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: session.assessmentMode,
    code: "NWGC",
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: session.avatarPresentation,
    portraitAsset,
    identity: NWGC_GOLD_RESULT.identity,
    full: NWGC_GOLD_RESULT.full,
    statePersonalization: { status: "not-authored" },
    perlerStatus:
      session.assessmentMode === "quick"
        ? { status: "not-simulated" }
        : { status: "included-asset", asset: perlerAsset },
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
