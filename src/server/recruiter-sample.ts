import "server-only";

import {
  favoriteEightForAuthorizedDelivery,
  generateFavoriteEightProfile,
  type FavoriteEightProfile,
} from "../content/favorite-eight";
import { NWGC_GOLD_RESULT } from "../content/results/nwgc-gold-result";
import { RESULT_DELIVERY_CONTRACT_VERSION } from "../domain/result-delivery/contract";
import type { DevelopmentPreviewResultPayload } from "../domain/result-delivery/full-experience";

export function recruiterSampleFavoriteEightProfile(): FavoriteEightProfile {
  return generateFavoriteEightProfile({
    mode: "quick",
    typeCode: "NWGC",
    stableSeed: "recruiter-sample",
    signalObservations: [],
  });
}

export function recruiterSampleResultPayload(): DevelopmentPreviewResultPayload {
  return {
    kind: "full-result-experience",
    contractVersion: RESULT_DELIVERY_CONTRACT_VERSION,
    deliveryContext: { mode: "development-preview" },
    assessmentMode: "quick",
    code: NWGC_GOLD_RESULT.code,
    contentVersion: NWGC_GOLD_RESULT.version,
    avatarPresentation: "feminine",
    portraitAsset: {
      src: "/api/recruiter/sample/portrait",
      width: 960,
      height: 960,
    },
    identity: NWGC_GOLD_RESULT.identity,
    full: NWGC_GOLD_RESULT.full,
    statePersonalization: { status: "not-authored" },
    favoriteEight: favoriteEightForAuthorizedDelivery(
      recruiterSampleFavoriteEightProfile(),
    ),
  };
}
