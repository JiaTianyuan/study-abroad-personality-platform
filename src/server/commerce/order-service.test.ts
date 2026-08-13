import { afterEach, describe, expect, it, vi } from "vitest";

import { PurchaseEligibilityError } from "../../domain/commerce/entitlements";
import { SiteModeCommercialOperationsError } from "../site-mode";
import { createOrderDraft } from "./order-service";

const legalVersions = {
  termsVersion: "terms-2026-08-v1",
  privacyVersion: "privacy-2026-08-v1",
  refundNoticeVersion: "digital-content-refund-2026-08-v1",
  minorsNoticeVersion: "minors-2026-08-v1",
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("order draft service", () => {
  it("derives server pricing and stores legal consent evidence", () => {
    const reveal = createOrderDraft({
      resultSessionId: "session-1",
      productCode: "personality_reveal",
      currentEntitlementLevel: null,
      idempotencyKey: "idem-1",
      legalVersions,
      paymentConsentAt: "2026-08-14T00:00:00.000Z",
      now: new Date("2026-08-14T00:00:00.000Z"),
    });
    expect(reveal.amountMinor).toBe(299);
    expect(reveal.currency).toBe("CNY");
    expect(reveal.legalVersions).toEqual(legalVersions);

    const upgrade = createOrderDraft({
      resultSessionId: "session-1",
      productCode: "full_result_upgrade",
      currentEntitlementLevel: "personality_reveal",
      idempotencyKey: "idem-2",
      legalVersions,
      paymentConsentAt: "2026-08-14T00:00:00.000Z",
      now: new Date("2026-08-14T00:00:00.000Z"),
    });
    expect(upgrade.amountMinor).toBe(200);
  });

  it("rejects invalid purchase sequences", () => {
    expect(() =>
      createOrderDraft({
        resultSessionId: "session-1",
        productCode: "full_result_upgrade",
        currentEntitlementLevel: null,
        idempotencyKey: "idem-3",
        legalVersions,
        paymentConsentAt: "2026-08-14T00:00:00.000Z",
      }),
    ).toThrow(PurchaseEligibilityError);
  });

  it("blocks checkout outside live mode", () => {
    vi.stubEnv("SITE_MODE", "maintenance");
    expect(() =>
      createOrderDraft({
        resultSessionId: "session-1",
        productCode: "personality_reveal",
        currentEntitlementLevel: null,
        idempotencyKey: "idem-4",
        legalVersions,
        paymentConsentAt: "2026-08-14T00:00:00.000Z",
      }),
    ).toThrow(SiteModeCommercialOperationsError);
  });
});
