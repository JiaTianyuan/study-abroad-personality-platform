import "server-only";

import {
  capabilitiesForOffers,
  hasEntitlementCapability,
  UNLOCK_OFFERS,
  type EntitlementCapability,
} from "../../domain/entitlements";
import type { ResultSessionRepository } from "../result-sessions/model";
import type { FavoriteEightProfile } from "../../content/favorite-eight";
import { findOwnedResultSession } from "../result-sessions/service";
import {
  hashVisitorToken,
  visitorBindingSecret,
  visitorTokenFromCookie,
} from "../result-sessions/visitor-binding";
import { privateAssetNotFound, restrictedAssetResponse } from "./response";
import type {
  ResultEntitlementRepository,
  RestrictedAssetFile,
  RestrictedResultAssetKind,
} from "./types";
import { isRestrictedResultAssetKind } from "./types";

const REQUIRED_CAPABILITY = {
  portrait: "personality-reveal",
} as const satisfies Readonly<Record<RestrictedResultAssetKind, EntitlementCapability>>;

type RestrictedAssetHandlerDependencies = Readonly<{
  resultSessions: ResultSessionRepository;
  entitlements: ResultEntitlementRepository;
  loadAsset: (
    code: Parameters<ResultSessionRepository["create"]>[0]["typeCode"],
    presentation: Parameters<ResultSessionRepository["create"]>[0]["avatarPresentation"],
    kind: RestrictedResultAssetKind,
    favoriteEightProfile: FavoriteEightProfile | null,
  ) => Promise<RestrictedAssetFile | null>;
}>;

type RestrictedAssetRouteContext = Readonly<{
  params: Promise<Readonly<{ resultSessionId: string; assetKind: string }>>;
}>;

function offersMatchSession(
  offerIds: readonly (keyof typeof UNLOCK_OFFERS)[],
  assessmentMode: "quick",
): boolean {
  return offerIds.every(
    (offerId) => UNLOCK_OFFERS[offerId]?.assessmentMode === assessmentMode,
  );
}

export function createRestrictedAssetGetHandler(
  dependencies: RestrictedAssetHandlerDependencies,
) {
  return async function GET(
    request: Request,
    context: RestrictedAssetRouteContext,
  ): Promise<Response> {
    let params: Awaited<RestrictedAssetRouteContext["params"]>;
    try {
      params = await context.params;
    } catch {
      return privateAssetNotFound();
    }
    if (!isRestrictedResultAssetKind(params.assetKind)) {
      return privateAssetNotFound();
    }
    if (params.assetKind !== "portrait") return privateAssetNotFound();

    const visitorToken = visitorTokenFromCookie(request.headers.get("cookie"));
    if (!visitorToken) return privateAssetNotFound();

    try {
      const session = await findOwnedResultSession(
        params.resultSessionId,
        hashVisitorToken(visitorToken, visitorBindingSecret()),
        dependencies.resultSessions,
      );
      if (!session) return privateAssetNotFound();

      const offerIds = await dependencies.entitlements.findActiveOfferIds(session.id);
      if (!offerIds || !offersMatchSession(offerIds, session.assessmentMode)) {
        return privateAssetNotFound();
      }

      const capabilities = capabilitiesForOffers(offerIds);
      if (
        !hasEntitlementCapability(
          capabilities,
          REQUIRED_CAPABILITY[params.assetKind],
        )
      ) {
        return privateAssetNotFound();
      }

      const asset = await dependencies.loadAsset(
        session.typeCode,
        session.avatarPresentation,
        params.assetKind,
        session.favoriteEightProfile,
      );
      return asset ? restrictedAssetResponse(asset) : privateAssetNotFound();
    } catch {
      return privateAssetNotFound();
    }
  };
}
