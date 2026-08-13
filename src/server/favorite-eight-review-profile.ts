import "server-only";

import {
  favoriteEightForAuthorizedDelivery,
  generateFavoriteEightProfile,
  type FavoriteEightDeliveryProfile,
} from "../content/favorite-eight";
import type { PersonalityTypeCode } from "../domain/type-system";

/** Deterministic gallery-only fixture. Never used for real Result Sessions. */
export function representativeFavoriteEightProfile(
  code: PersonalityTypeCode,
): FavoriteEightDeliveryProfile {
  return favoriteEightForAuthorizedDelivery(
    generateFavoriteEightProfile({
      mode: "quick",
      typeCode: code,
      stableSeed: `dev-gallery-representative:${code}`,
      signalObservations: [],
      stateTags: [],
    }),
  );
}
