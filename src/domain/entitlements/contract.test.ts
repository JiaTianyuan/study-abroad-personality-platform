import { describe, expect, expectTypeOf, it } from "vitest";

import {
  capabilitiesForOffers,
  ENTITLEMENT_CONTRACT_VERSION,
  ENTITLEMENT_CURRENCY,
  FREE_ENTITLEMENT_CAPABILITIES,
  hasEntitlementCapability,
  QUICK_FULL_WITH_PERLER_TOTAL_FEN,
  UNLOCK_OFFERS,
  type EntitlementAssessmentMode,
} from "./index";

describe("Entitlement + Paywall Contract V1", () => {
  it("uses a versioned CNY contract without floating-point prices", () => {
    expect(ENTITLEMENT_CONTRACT_VERSION).toBe(
      "roamtype-entitlement-paywall-v1",
    );
    expect(ENTITLEMENT_CURRENCY).toBe("CNY");
    expect(
      Object.values(UNLOCK_OFFERS).every(({ amountFen }) =>
        Number.isInteger(amountFen),
      ),
    ).toBe(true);
    expectTypeOf<EntitlementAssessmentMode>().toEqualTypeOf<
      "quick" | "advanced"
    >();
  });

  it("grants no locked capabilities at the free Result Gate", () => {
    expect(FREE_ENTITLEMENT_CAPABILITIES).toEqual([]);
  });

  it("freezes Quick prices and the exact incremental perler upgrade", () => {
    expect(UNLOCK_OFFERS["quick-base"].amountFen).toBe(299);
    expect(UNLOCK_OFFERS["quick-full"].amountFen).toBe(799);
    expect(UNLOCK_OFFERS["quick-perler-addon"].amountFen).toBe(100);
    expect(QUICK_FULL_WITH_PERLER_TOTAL_FEN).toBe(899);
    expect(UNLOCK_OFFERS["quick-perler-addon"].requires).toEqual([
      "full-entertainment-result",
    ]);
  });

  it("freezes Advanced base and perler-inclusive full prices", () => {
    expect(UNLOCK_OFFERS["advanced-base"].amountFen).toBe(499);
    expect(UNLOCK_OFFERS["advanced-full"].amountFen).toBe(899);
    expect(UNLOCK_OFFERS["advanced-full"].grants).toContain("perler-pattern");
  });

  it("keeps base access limited to identity and the full avatar", () => {
    const quickBase = capabilitiesForOffers(["quick-base"]);
    const advancedBase = capabilitiesForOffers(["advanced-base"]);

    for (const capabilities of [quickBase, advancedBase]) {
      expect(hasEntitlementCapability(capabilities, "personality-identity")).toBe(true);
      expect(hasEntitlementCapability(capabilities, "full-personality-avatar")).toBe(true);
      expect(hasEntitlementCapability(capabilities, "full-entertainment-result")).toBe(false);
      expect(hasEntitlementCapability(capabilities, "perler-pattern")).toBe(false);
    }
  });

  it("keeps Quick full separate from the optional perler entitlement", () => {
    const fullOnly = capabilitiesForOffers(["quick-full"]);
    const fullWithPerler = capabilitiesForOffers([
      "quick-full",
      "quick-perler-addon",
    ]);

    expect(hasEntitlementCapability(fullOnly, "full-entertainment-result")).toBe(true);
    expect(hasEntitlementCapability(fullOnly, "perler-pattern")).toBe(false);
    expect(hasEntitlementCapability(fullWithPerler, "perler-pattern")).toBe(true);
  });

  it("rejects the Quick perler add-on without Quick full", () => {
    expect(() => capabilitiesForOffers(["quick-perler-addon"])).toThrow(
      "Entitlement offer requirement is missing: full-entertainment-result.",
    );
  });

  it("rejects offers combined across assessment modes", () => {
    expect(() =>
      capabilitiesForOffers(["quick-full", "advanced-full"]),
    ).toThrow("Entitlement offers must belong to one assessment mode.");
  });

  it("makes Advanced full include identity, full result, and perler", () => {
    const capabilities = capabilitiesForOffers(["advanced-full"]);

    expect(hasEntitlementCapability(capabilities, "personality-identity")).toBe(true);
    expect(hasEntitlementCapability(capabilities, "full-personality-avatar")).toBe(true);
    expect(hasEntitlementCapability(capabilities, "full-entertainment-result")).toBe(true);
    expect(hasEntitlementCapability(capabilities, "perler-pattern")).toBe(true);
  });
});
