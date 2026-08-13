import { describe, expect, it } from "vitest";

import {
  assertAnalyticsMetadataAllowed,
  createAnalyticsEventIfConsented,
} from "./analytics";
import {
  allowedProductsForLevel,
  assertPurchaseEligible,
  entitlementIncludes,
  entitlementTransition,
  PurchaseEligibilityError,
} from "./entitlements";
import {
  assertServerPricing,
  getProductPricing,
} from "./pricing";

describe("commerce domain", () => {
  it("pins authoritative pricing in minor units", () => {
    expect(getProductPricing("personality_reveal")).toEqual({
      productCode: "personality_reveal",
      pricingVersion: "pricing-2026-08-v1",
      currency: "CNY",
      amountMinor: 299,
    });
    expect(getProductPricing("full_result_upgrade")).toEqual({
      productCode: "full_result_upgrade",
      pricingVersion: "pricing-2026-08-v1",
      currency: "CNY",
      amountMinor: 200,
    });
    expect(() =>
      assertServerPricing("personality_reveal", 299, "CNY"),
    ).not.toThrow();
    expect(() =>
      assertServerPricing("personality_reveal", 300, "CNY"),
    ).toThrow(/Pricing mismatch/);
  });

  it("enforces purchase eligibility transitions", () => {
    expect(allowedProductsForLevel(null)).toEqual(["personality_reveal"]);
    expect(allowedProductsForLevel("personality_reveal")).toEqual([
      "full_result_upgrade",
    ]);
    expect(allowedProductsForLevel("full_result")).toEqual([]);

    expect(() => assertPurchaseEligible(null, "personality_reveal")).not.toThrow();
    expect(() =>
      assertPurchaseEligible(null, "full_result_upgrade"),
    ).toThrow(PurchaseEligibilityError);
    expect(() =>
      assertPurchaseEligible("personality_reveal", "personality_reveal"),
    ).toThrow(PurchaseEligibilityError);
    expect(() =>
      assertPurchaseEligible("full_result", "full_result_upgrade"),
    ).toThrow(PurchaseEligibilityError);

    expect(entitlementTransition(null, "personality_reveal")).toBe(
      "personality_reveal",
    );
    expect(
      entitlementTransition("personality_reveal", "full_result_upgrade"),
    ).toBe("full_result");
    expect(entitlementIncludes("full_result", "personality_reveal")).toBe(
      true,
    );
  });

  it("rejects analytics metadata outside the event allowlist", () => {
    expect(() =>
      assertAnalyticsMetadataAllowed("landing_viewed", { source: "direct" }),
    ).not.toThrow();
    expect(() =>
      assertAnalyticsMetadataAllowed("landing_viewed", {
        rawAnswers: "question:1=yes",
      }),
    ).toThrow(/not allowed/);
  });

  it("does not persist optional analytics without consent", () => {
    expect(
      createAnalyticsEventIfConsented({
        consent: false,
        id: "event-1",
        occurredAt: "2026-08-14T00:00:00.000Z",
        eventName: "landing_viewed",
        analyticsSessionHash: "hash",
        resultSessionId: null,
        locale: "zhCN",
        deviceCategory: "mobile",
        metadata: { source: "direct" },
      }),
    ).toBeNull();
    expect(
      createAnalyticsEventIfConsented({
        consent: true,
        id: "event-2",
        occurredAt: "2026-08-14T00:00:00.000Z",
        eventName: "landing_viewed",
        analyticsSessionHash: "hash",
        resultSessionId: null,
        locale: "zhCN",
        deviceCategory: "mobile",
        metadata: { source: "direct" },
      }),
    ).toMatchObject({ eventName: "landing_viewed" });
  });
});
