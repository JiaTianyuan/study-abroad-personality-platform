export const ENTITLEMENT_CONTRACT_VERSION =
  "roamtype-entitlement-paywall-v2" as const;

export const ENTITLEMENT_CURRENCY = "CNY" as const;
export type EntitlementAssessmentMode = "quick";

export const ENTITLEMENT_STATES = [
  "FREE",
  "PERSONALITY_REVEAL",
  "FULL_RESULT",
] as const;
export type EntitlementState = (typeof ENTITLEMENT_STATES)[number];

export const ENTITLEMENT_CAPABILITIES = [
  "personality-reveal",
  "full-result",
] as const;
export type EntitlementCapability = (typeof ENTITLEMENT_CAPABILITIES)[number];

export const FREE_ENTITLEMENT_CAPABILITIES =
  [] as const satisfies readonly EntitlementCapability[];

export type UnlockOfferId = "personality-reveal" | "full-result-upgrade";

export type UnlockOffer = Readonly<{
  id: UnlockOfferId;
  assessmentMode: EntitlementAssessmentMode;
  amountFen: number;
  grants: readonly EntitlementCapability[];
  requires: readonly EntitlementCapability[];
}>;

export const UNLOCK_OFFERS = {
  "personality-reveal": {
    id: "personality-reveal",
    assessmentMode: "quick",
    amountFen: 299,
    grants: ["personality-reveal"],
    requires: [],
  },
  "full-result-upgrade": {
    id: "full-result-upgrade",
    assessmentMode: "quick",
    amountFen: 200,
    grants: ["full-result"],
    requires: ["personality-reveal"],
  },
} as const satisfies Readonly<Record<UnlockOfferId, UnlockOffer>>;

export const PERSONALITY_REVEAL_PRICE_FEN =
  UNLOCK_OFFERS["personality-reveal"].amountFen;
export const FULL_RESULT_UPGRADE_PRICE_FEN =
  UNLOCK_OFFERS["full-result-upgrade"].amountFen;
export const FULL_RESULT_TOTAL_PRICE_FEN =
  PERSONALITY_REVEAL_PRICE_FEN + FULL_RESULT_UPGRADE_PRICE_FEN;

export function capabilitiesForOffers(
  offerIds: readonly UnlockOfferId[],
): ReadonlySet<EntitlementCapability> {
  const capabilities = new Set<EntitlementCapability>();
  for (const offerId of offerIds) {
    const offer = UNLOCK_OFFERS[offerId];
    const missingRequirement = offer.requires.find(
      (requirement) => !capabilities.has(requirement),
    );
    if (missingRequirement) {
      throw new Error(
        `Entitlement offer requirement is missing: ${missingRequirement}.`,
      );
    }
    offer.grants.forEach((capability) => capabilities.add(capability));
  }
  return capabilities;
}

export function entitlementStateForCapabilities(
  capabilities: ReadonlySet<EntitlementCapability>,
): EntitlementState {
  if (capabilities.has("full-result")) return "FULL_RESULT";
  if (capabilities.has("personality-reveal")) return "PERSONALITY_REVEAL";
  return "FREE";
}

export function hasEntitlementCapability(
  capabilities: ReadonlySet<EntitlementCapability>,
  capability: EntitlementCapability,
): boolean {
  return capabilities.has(capability);
}
