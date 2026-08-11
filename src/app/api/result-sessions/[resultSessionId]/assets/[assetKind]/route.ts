import { failClosedResultEntitlementRepository } from "../../../../../../server/restricted-assets/entitlement-repository";
import { createRestrictedAssetGetHandler } from "../../../../../../server/restricted-assets/handler";
import { loadPrivateV3Asset } from "../../../../../../server/restricted-assets/private-v3-store";
import { postgresResultSessionRepository } from "../../../../../../server/result-sessions/postgres-repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = createRestrictedAssetGetHandler({
  resultSessions: postgresResultSessionRepository,
  entitlements: failClosedResultEntitlementRepository,
  loadAsset: loadPrivateV3Asset,
});
