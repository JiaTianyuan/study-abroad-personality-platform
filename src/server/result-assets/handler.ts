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
import { resultAssetNotFound, resultAssetResponse } from "./response";
import type {
  ResultEntitlementRepository,
  ResultAssetFile,
  ResultAssetKind,
} from "./types";
import { isResultAssetKind } from "./types";

const REQUIRED_CAPABILITY = {
  portrait: "personality-reveal",
} as const satisfies Readonly<Record<ResultAssetKind, EntitlementCapability>>;

type ResultAssetHandlerDependencies = Readonly<{
  resultSessions: ResultSessionRepository;
  entitlements: ResultEntitlementRepository;
  loadAsset: (
    code: Parameters<ResultSessionRepository["create"]>[0]["typeCode"],
    presentation: Parameters<ResultSessionRepository["create"]>[0]["avatarPresentation"],
    kind: ResultAssetKind,
    favoriteEightProfile: FavoriteEightProfile | null,
  ) => Promise<ResultAssetFile | null>;
}>;

type ResultAssetRouteContext = Readonly<{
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

export function createResultAssetGetHandler(
  dependencies: ResultAssetHandlerDependencies,
) {
  return async function GET(
    request: Request,
    context: ResultAssetRouteContext,
  ): Promise<Response> {
    let params: Awaited<ResultAssetRouteContext["params"]>;
    try {
      params = await context.params;
    } catch {
      return resultAssetNotFound();
    }
    if (!isResultAssetKind(params.assetKind)) {
      return resultAssetNotFound();
    }
    if (params.assetKind !== "portrait") return resultAssetNotFound();

    const visitorToken = visitorTokenFromCookie(request.headers.get("cookie"));
    if (!visitorToken) return resultAssetNotFound();

    try {
      const session = await findOwnedResultSession(
        params.resultSessionId,
        hashVisitorToken(visitorToken, visitorBindingSecret()),
        dependencies.resultSessions,
      );
      if (!session) return resultAssetNotFound();

      const offerIds = await dependencies.entitlements.findActiveOfferIds(session.id);
      if (!offerIds || !offersMatchSession(offerIds, session.assessmentMode)) {
        return resultAssetNotFound();
      }

      const capabilities = capabilitiesForOffers(offerIds);
      if (
        !hasEntitlementCapability(
          capabilities,
          REQUIRED_CAPABILITY[params.assetKind],
        )
      ) {
        return resultAssetNotFound();
      }

      const asset = await dependencies.loadAsset(
        session.typeCode,
        session.avatarPresentation,
        params.assetKind,
        session.favoriteEightProfile,
      );
      return asset ? resultAssetResponse(asset) : resultAssetNotFound();
    } catch {
      return resultAssetNotFound();
    }
  };
}
