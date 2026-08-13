import "server-only";

import { favoriteEightForAuthorizedDelivery } from "../content/favorite-eight";
import { developmentPreviewResultFor } from "../content/results/development-preview-result";
import {
  getLockedStateReveal,
  getStatePhaseTitle,
  STATE_FOCUS_IDENTITIES,
} from "../content/results/state-content/restricted-index";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../domain/result-delivery/contract";
import type {
  DevelopmentPreviewResultPayload,
  FullResultExperiencePayload,
  PortfolioFullResultPayload,
} from "../domain/result-delivery/full-experience";
import { renderFavoriteEightPortrait } from "./favorite-eight-portrait-compositor";
import type { StoredResultSession } from "./result-sessions/model";

function previewAssetPath(
  resultSessionId: string,
): `/${string}` {
  return `/api/dev/result-preview/assets/portrait?resultSessionId=${encodeURIComponent(resultSessionId)}`;
}

type FullResultDeliveryContext =
  | Readonly<{ mode: "development-preview" }>
  | Readonly<{ mode: "portfolio-public" }>;

async function buildFullResultPayload<TContext extends FullResultDeliveryContext>(
  session: StoredResultSession,
  deliveryContext: TContext,
  portraitSrc: `/${string}`,
): Promise<
  | (FullResultExperiencePayload & Readonly<{ deliveryContext: TContext }>)
  | null
> {
  const resultContent = developmentPreviewResultFor(session.typeCode);
  const favoriteEight = session.favoriteEightProfile
    ? favoriteEightForAuthorizedDelivery(session.favoriteEightProfile)
    : null;
  if (!resultContent || !favoriteEight) return null;
  const portrait = await renderFavoriteEightPortrait(
    session.typeCode,
    session.avatarPresentation,
    favoriteEight,
  );
  if (!portrait) return null;

  const stateResult = {
    title: getStatePhaseTitle(
      session.studyAbroadState.stage,
      session.studyAbroadState.primaryFocus,
      session.studyAbroadState.activityPhase,
    ).title,
    focusName:
      STATE_FOCUS_IDENTITIES.find(
        (item) => item.focus === session.studyAbroadState.primaryFocus,
      )?.name ?? {
        en: "Study Abroad State",
        zhCN: "留学状态",
      },
    reveal: getLockedStateReveal(
      session.studyAbroadState.stage,
      session.studyAbroadState.primaryFocus,
    ).lockedReveal,
  };

  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext,
    assessmentMode: session.assessmentMode,
    code: session.typeCode,
    contentVersion: resultContent.version,
    avatarPresentation: session.avatarPresentation,
    portraitAsset: {
      src: portraitSrc,
      width: 960,
      height: 960,
    },
    identity: resultContent.identity,
    full: resultContent.full,
    statePersonalization: { status: "not-authored" },
    stateResult,
    favoriteEight,
  };
}

export async function developmentPreviewPayloadForSession(
  session: StoredResultSession,
): Promise<DevelopmentPreviewResultPayload | null> {
  return buildFullResultPayload(
    session,
    { mode: "development-preview" },
    previewAssetPath(session.id),
  );
}

export async function portfolioFullResultPayloadForSession(
  session: StoredResultSession,
): Promise<PortfolioFullResultPayload | null> {
  return buildFullResultPayload(
    session,
    { mode: "portfolio-public" },
    `/api/result-sessions/${session.id}/assets/portrait`,
  );
}
