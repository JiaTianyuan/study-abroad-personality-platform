import "server-only";

import { favoriteEightForAuthorizedDelivery } from "../content/favorite-eight";
import { developmentPreviewResultFor } from "../content/results/restricted/development-preview-result";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../domain/result-delivery/full-experience";
import { renderFavoriteEightPortrait } from "./favorite-eight-portrait-compositor";
import type { StoredResultSession } from "./result-sessions/model";

function previewAssetPath(
  resultSessionId: string,
): `/${string}` {
  return `/api/dev/result-preview/assets/portrait?resultSessionId=${encodeURIComponent(resultSessionId)}`;
}

export async function developmentPreviewPayloadForSession(
  session: StoredResultSession,
): Promise<DevelopmentPreviewResultPayload | null> {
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

  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: session.assessmentMode,
    code: session.typeCode,
    contentVersion: resultContent.version,
    avatarPresentation: session.avatarPresentation,
    portraitAsset: {
      src: previewAssetPath(session.id),
      width: 960,
      height: 960,
    },
    identity: resultContent.identity,
    full: resultContent.full,
    statePersonalization: { status: "not-authored" },
    favoriteEight,
  };
}
