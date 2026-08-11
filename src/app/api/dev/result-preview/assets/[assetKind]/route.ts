import { isDevResultPreviewEnabled } from "../../../../../../server/dev-result-preview";
import { loadPrivateV3Asset } from "../../../../../../server/restricted-assets/private-v3-store";
import {
  privateAssetNotFound,
  restrictedAssetResponse,
} from "../../../../../../server/restricted-assets/response";
import { isRestrictedResultAssetKind } from "../../../../../../server/restricted-assets/types";
import { postgresResultSessionRepository } from "../../../../../../server/result-sessions/postgres-repository";
import { findOwnedResultSession } from "../../../../../../server/result-sessions/service";
import {
  hashVisitorToken,
  visitorBindingSecret,
  visitorTokenFromCookie,
} from "../../../../../../server/result-sessions/visitor-binding";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = Readonly<{
  params: Promise<Readonly<{ assetKind: string }>>;
}>;

export async function GET(request: Request, context: Context): Promise<Response> {
  if (!isDevResultPreviewEnabled()) return privateAssetNotFound();

  const { assetKind } = await context.params;
  if (!isRestrictedResultAssetKind(assetKind)) return privateAssetNotFound();

  const resultSessionId = new URL(request.url).searchParams.get("resultSessionId");
  const visitorToken = visitorTokenFromCookie(request.headers.get("cookie"));
  if (!resultSessionId || !visitorToken) return privateAssetNotFound();

  try {
    const session = await findOwnedResultSession(
      resultSessionId,
      hashVisitorToken(visitorToken, visitorBindingSecret()),
      postgresResultSessionRepository,
    );
    if (!session) return privateAssetNotFound();
    if (assetKind !== "portrait" && session.assessmentMode !== "advanced") {
      return privateAssetNotFound();
    }

    const asset = await loadPrivateV3Asset(
      "NWGC",
      session.avatarPresentation,
      assetKind,
    );
    return asset ? restrictedAssetResponse(asset) : privateAssetNotFound();
  } catch {
    return privateAssetNotFound();
  }
}
