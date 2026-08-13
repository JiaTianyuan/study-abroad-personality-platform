import { describe, expect, expectTypeOf, it } from "vitest";
import {
  capabilitiesForOffers, entitlementStateForCapabilities,
  ENTITLEMENT_CONTRACT_VERSION, ENTITLEMENT_CURRENCY,
  FULL_RESULT_TOTAL_PRICE_FEN, FULL_RESULT_UPGRADE_PRICE_FEN,
  PERSONALITY_REVEAL_PRICE_FEN, type EntitlementAssessmentMode,
} from "./index";

describe("Quick-only entitlement contract V2", () => {
  it("pins the Quick-only CNY prices in integer fen", () => {
    expect(ENTITLEMENT_CONTRACT_VERSION).toBe("roamtype-entitlement-paywall-v2");
    expect(ENTITLEMENT_CURRENCY).toBe("CNY");
    expect(PERSONALITY_REVEAL_PRICE_FEN).toBe(299);
    expect(FULL_RESULT_UPGRADE_PRICE_FEN).toBe(200);
    expect(FULL_RESULT_TOTAL_PRICE_FEN).toBe(499);
    expectTypeOf<EntitlementAssessmentMode>().toEqualTypeOf<"quick">();
  });
  it("models FREE, PERSONALITY_REVEAL, and FULL_RESULT", () => {
    expect(entitlementStateForCapabilities(new Set())).toBe("FREE");
    const reveal = capabilitiesForOffers(["personality-reveal"]);
    expect(entitlementStateForCapabilities(reveal)).toBe("PERSONALITY_REVEAL");
    const full = capabilitiesForOffers(["personality-reveal", "full-result-upgrade"]);
    expect(entitlementStateForCapabilities(full)).toBe("FULL_RESULT");
  });
  it("requires reveal before the upgrade", () => {
    expect(() => capabilitiesForOffers(["full-result-upgrade"]))
      .toThrow("Entitlement offer requirement is missing: personality-reveal.");
  });
});
