import { describe, expect, it } from "vitest";

import { generateFavoriteEightProfile } from "./favorite-eight-generator";
import { favoriteEightForAuthorizedDelivery } from "./favorite-eight-delivery";

describe("Favorite Eight authorized delivery", () => {
  it("exposes only the intended display fields", () => {
    const profile = generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "NWGC",
      stableSeed: "authorized-projection",
      signalObservations: [
        { sourceId: "question:quick-81-v1:01", signal: "noveltySeeking", delta: 0.7 },
      ],
    });
    const delivered = favoriteEightForAuthorizedDelivery(profile);

    expect(delivered.items).toHaveLength(8);
    expect(Object.keys(delivered.items[0]).sort()).toEqual([
      "category",
      "explanationEn",
      "explanationZh",
      "labelEn",
      "labelZh",
      "position",
      "visualKey",
    ]);
    expect(JSON.stringify(delivered)).not.toMatch(
      /sourceId|selectionScore|primarySignals|derivedSignals|typeCode|candidateId/,
    );
  });
});
