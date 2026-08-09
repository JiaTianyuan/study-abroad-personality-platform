import { NextResponse } from "next/server";

import { NWGC_GOLD_RESULT } from "../../../../content/results/restricted/nwgc-gold-result";
import { isAvatarPresentation } from "../../../../domain/avatar-presentation";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../../../../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../../../../domain/result-delivery/full-experience";
import { isDevResultPreviewEnabled } from "../../../../server/dev-result-preview";

type PreviewRequest = Readonly<{
  assessmentMode?: unknown;
  avatarPresentation?: unknown;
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

  if (
    (input.assessmentMode !== "quick" && input.assessmentMode !== "advanced") ||
    !isAvatarPresentation(input.avatarPresentation)
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const payload: DevelopmentPreviewResultPayload = {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: input.assessmentMode,
    code: "NWGC",
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: input.avatarPresentation,
    identity: NWGC_GOLD_RESULT.identity,
    full: NWGC_GOLD_RESULT.full,
    statePersonalization: { status: "not-authored" },
    perlerStatus:
      input.assessmentMode === "quick"
        ? { status: "not-simulated" }
        : { status: "included-asset-not-authored" },
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
