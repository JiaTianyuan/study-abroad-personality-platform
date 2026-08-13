import { failClosedResultEntitlementRepository } from "../../../../../../server/result-assets/entitlement-repository";
import { createResultAssetGetHandler } from "../../../../../../server/result-assets/handler";
import { favoriteEightForAuthorizedDelivery } from "../../../../../../content/favorite-eight";
import { renderFavoriteEightPortrait } from "../../../../../../server/favorite-eight-portrait-compositor";
import { postgresResultSessionRepository } from "../../../../../../server/result-sessions/postgres-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = createResultAssetGetHandler({
  resultSessions: postgresResultSessionRepository,
  entitlements: failClosedResultEntitlementRepository,
  loadAsset: (code, presentation, _kind, favoriteEightProfile) =>
    favoriteEightProfile
      ? renderFavoriteEightPortrait(
          code,
          presentation,
          favoriteEightForAuthorizedDelivery(favoriteEightProfile),
        )
      : Promise.resolve(null),
});
