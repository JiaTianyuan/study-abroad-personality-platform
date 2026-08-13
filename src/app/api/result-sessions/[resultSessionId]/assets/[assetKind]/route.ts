import { failClosedResultEntitlementRepository } from "../../../../../../server/restricted-assets/entitlement-repository";
import { createRestrictedAssetGetHandler } from "../../../../../../server/restricted-assets/handler";
import { favoriteEightForAuthorizedDelivery } from "../../../../../../content/favorite-eight";
import { renderFavoriteEightPortrait } from "../../../../../../server/favorite-eight-portrait-compositor";
import { postgresResultSessionRepository } from "../../../../../../server/result-sessions/postgres-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = createRestrictedAssetGetHandler({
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
