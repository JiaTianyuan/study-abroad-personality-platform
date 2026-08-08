export const ENTITLEMENT_CONTRACT_VERSION =
  "roamtype-entitlement-paywall-v1" as const;

export const ENTITLEMENT_CURRENCY = "CNY" as const;
export type EntitlementAssessmentMode = "quick" | "advanced";

export const ENTITLEMENT_CAPABILITIES = [
  "personality-identity",
  "full-personality-avatar",
  "full-entertainment-result",
  "perler-pattern",
] as const;

export type EntitlementCapability =
  (typeof ENTITLEMENT_CAPABILITIES)[number];

export const FREE_ENTITLEMENT_CAPABILITIES =
  [] as const satisfies readonly EntitlementCapability[];

export type UnlockOfferId =
  | "quick-base"
  | "quick-full"
  | "quick-perler-addon"
  | "advanced-base"
  | "advanced-full";

export type UnlockOffer = Readonly<{
  id: UnlockOfferId;
  assessmentMode: EntitlementAssessmentMode;
  amountFen: number;
  grants: readonly EntitlementCapability[];
  requires: readonly EntitlementCapability[];
}>;

const IDENTITY_CAPABILITIES = [
  "personality-identity",
  "full-personality-avatar",
] as const satisfies readonly EntitlementCapability[];

export const UNLOCK_OFFERS = {
  "quick-base": {
    id: "quick-base",
    assessmentMode: "quick",
    amountFen: 299,
    grants: IDENTITY_CAPABILITIES,
    requires: [],
  },
  "quick-full": {
    id: "quick-full",
    assessmentMode: "quick",
    amountFen: 799,
    grants: [...IDENTITY_CAPABILITIES, "full-entertainment-result"],
    requires: [],
  },
  "quick-perler-addon": {
    id: "quick-perler-addon",
    assessmentMode: "quick",
    amountFen: 100,
    grants: ["perler-pattern"],
    requires: ["full-entertainment-result"],
  },
  "advanced-base": {
    id: "advanced-base",
    assessmentMode: "advanced",
    amountFen: 499,
    grants: IDENTITY_CAPABILITIES,
    requires: [],
  },
  "advanced-full": {
    id: "advanced-full",
    assessmentMode: "advanced",
    amountFen: 899,
    grants: [
      ...IDENTITY_CAPABILITIES,
      "full-entertainment-result",
      "perler-pattern",
    ],
    requires: [],
  },
} as const satisfies Readonly<Record<UnlockOfferId, UnlockOffer>>;

export const QUICK_FULL_WITH_PERLER_TOTAL_FEN =
  UNLOCK_OFFERS["quick-full"].amountFen +
  UNLOCK_OFFERS["quick-perler-addon"].amountFen;

export function capabilitiesForOffers(
  offerIds: readonly UnlockOfferId[],
): ReadonlySet<EntitlementCapability> {
  const offers = offerIds.map((offerId) => UNLOCK_OFFERS[offerId]);
  const modes = new Set(offers.map(({ assessmentMode }) => assessmentMode));

  if (modes.size > 1) {
    throw new Error("Entitlement offers must belong to one assessment mode.");
  }

  const capabilities = new Set(
    offers.flatMap(({ grants }) => grants),
  );
  const missingRequirement = offers
    .flatMap(({ requires }) => requires)
    .find((requirement) => !capabilities.has(requirement));

  if (missingRequirement) {
    throw new Error(
      `Entitlement offer requirement is missing: ${missingRequirement}.`,
    );
  }

  return capabilities;
}

export function hasEntitlementCapability(
  capabilities: ReadonlySet<EntitlementCapability>,
  capability: EntitlementCapability,
): boolean {
  return capabilities.has(capability);
}
