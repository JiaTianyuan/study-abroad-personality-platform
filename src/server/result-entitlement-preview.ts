import {
  capabilitiesForOffers,
  entitlementStateForCapabilities,
  type EntitlementState,
  type UnlockOfferId,
} from "../domain/entitlements";

export type ResultEntitlementPreviewState =
  | "free"
  | "reveal"
  | "full";

const DEV_ENTITLEMENT_STATES = [
  "free",
  "reveal",
  "full",
] as const satisfies readonly ResultEntitlementPreviewState[];

function stateForOffers(
  offerIds: readonly UnlockOfferId[] | null,
): ResultEntitlementPreviewState {
  if (!offerIds) return "free";
  try {
    const state = entitlementStateForCapabilities(
      capabilitiesForOffers(offerIds),
    );
    return previewStateFromEntitlementState(state);
  } catch {
    return "free";
  }
}

function previewStateFromEntitlementState(
  state: EntitlementState,
): ResultEntitlementPreviewState {
  if (state === "PERSONALITY_REVEAL") return "reveal";
  if (state === "FULL_RESULT") return "full";
  return "free";
}

/**
 * Resolve the server-side result entitlement state. The query override is
 * honored only when the dev preview flag is active; any real entitlement
 * repository response still wins outside that explicit development path.
 */
export function resolveResultEntitlementPreview(
  devEntitlement: string | undefined,
  devPreviewEnabled: boolean,
  activeOfferIds: readonly UnlockOfferId[] | null,
): ResultEntitlementPreviewState {
  if (
    devPreviewEnabled &&
    DEV_ENTITLEMENT_STATES.some((state) => state === devEntitlement)
  ) {
    return devEntitlement as ResultEntitlementPreviewState;
  }
  return stateForOffers(activeOfferIds);
}
