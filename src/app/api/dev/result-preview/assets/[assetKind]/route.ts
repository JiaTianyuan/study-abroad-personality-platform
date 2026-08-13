import { isDevResultPreviewEnabled } from "../../../../../../server/dev-result-preview";
import { favoriteEightForAuthorizedDelivery } from "../../../../../../content/favorite-eight";
import { renderFavoriteEightPortrait } from "../../../../../../server/favorite-eight-portrait-compositor";
import {
  resultAssetNotFound,
  resultAssetResponse,
} from "../../../../../../server/result-assets/response";
import { isResultAssetKind } from "../../../../../../server/result-assets/types";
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
  if (!isDevResultPreviewEnabled()) return resultAssetNotFound();

  const { assetKind } = await context.params;
  if (!isResultAssetKind(assetKind)) return resultAssetNotFound();

  const resultSessionId = new URL(request.url).searchParams.get("resultSessionId");
  const visitorToken = visitorTokenFromCookie(request.headers.get("cookie"));
  if (!resultSessionId || !visitorToken) return resultAssetNotFound();

  try {
    const session = await findOwnedResultSession(
      resultSessionId,
      hashVisitorToken(visitorToken, visitorBindingSecret()),
      postgresResultSessionRepository,
    );
    if (!session) return resultAssetNotFound();
    if (assetKind !== "portrait") {
      return resultAssetNotFound();
    }

    const asset = session.favoriteEightProfile
        ? await renderFavoriteEightPortrait(
            session.typeCode,
            session.avatarPresentation,
            favoriteEightForAuthorizedDelivery(session.favoriteEightProfile),
          )
        : null;
    return asset ? resultAssetResponse(asset) : resultAssetNotFound();
  } catch {
    return resultAssetNotFound();
  }
}
