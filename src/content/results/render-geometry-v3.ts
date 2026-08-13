// ROAMTYPE square portrait V3 geometry contract.
// Creative source of truth is the accompanying JSON; do not diverge from it.

export const ROAMTYPE_PORTRAIT_V3 = {
  master: {
    width: 96,
    height: 96,
    background: "H13",
    headBox: [30, 30, 66, 66],
    headForbiddenHalo: [27, 27, 69, 69],
    slots: {
      NW: [5, 5, 25, 25],
      N:  [38, 5, 58, 25],
      NE: [71, 5, 91, 25],
      W:  [5, 38, 25, 58],
      E:  [71, 38, 91, 58],
      SW: [5, 71, 25, 91],
      S:  [38, 71, 58, 91],
      SE: [71, 71, 91, 91],
    },
  },
  perler: {
    width: 64,
    height: 64,
    background: "H13",
    headBox: [20, 20, 44, 44],
    headForbiddenHalo: [18, 18, 46, 46],
    slots: {
      NW: [3, 3, 17, 17],
      N:  [25, 3, 39, 17],
      NE: [47, 3, 61, 17],
      W:  [3, 25, 17, 39],
      E:  [47, 25, 61, 39],
      SW: [3, 47, 17, 61],
      S:  [25, 47, 39, 61],
      SE: [47, 47, 61, 61],
    },
  },
  constraints: {
    portraitMinimumGapPx: 4,
    perlerMinimumGapBeads: 2,
    noInternalGridLines: true,
    noObjectTouching: true,
    noTextInsideArtwork: true,
    nearestNeighborOnly: true,
  },
} as const;
