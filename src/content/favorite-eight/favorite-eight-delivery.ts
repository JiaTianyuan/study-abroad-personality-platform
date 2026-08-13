import type {
  FavoriteEightCategory,
  FavoriteEightPosition,
  FavoriteEightProfile,
} from "./favorite-eight-types";

export type FavoriteEightDeliveryItem = Readonly<{
  category: FavoriteEightCategory;
  position: FavoriteEightPosition;
  labelZh: string;
  labelEn: string;
  visualKey: string;
  explanationZh: string;
  explanationEn: string;
}>;

/** Minimal authorized projection; debug reasons, signals, type, and sources stay server-side. */
export type FavoriteEightDeliveryProfile = Readonly<{
  version: string;
  items: readonly FavoriteEightDeliveryItem[];
}>;

export function favoriteEightForAuthorizedDelivery(
  profile: FavoriteEightProfile,
): FavoriteEightDeliveryProfile {
  return {
    version: profile.version,
    items: profile.items.map((item) => ({
      category: item.category,
      position: item.position,
      labelZh: item.labelZh,
      labelEn: item.labelEn,
      visualKey: item.visualKey,
      explanationZh: item.explanationZh,
      explanationEn: item.explanationEn,
    })),
  };
}
