import { describe, expect, expectTypeOf, it } from "vitest";

import { AVATAR_PRESENTATIONS, isAvatarPresentation } from "../avatar-presentation";
import { capabilitiesForOffers } from "../entitlements";
import type {
  IdentityResultPayload,
  PublicResultPayload,
  ResultSessionCreationInput,
} from "./contract";
import { RESULT_DELIVERY_ERROR_CODES } from "./contract";

describe("Rule 41 result-delivery contract", () => {
  it("keeps protected fields structurally absent from the free payload", () => {
    type ForbiddenFreeField = Extract<
      keyof PublicResultPayload,
      "code" | "title" | "basicSummary" | "portrait" | "premium" | "perler"
    >;
    expectTypeOf<ForbiddenFreeField>().toEqualTypeOf<never>();
  });

  it("gives identity its required fields without an automatic perler field", () => {
    expectTypeOf<IdentityResultPayload>().toHaveProperty("code");
    expectTypeOf<IdentityResultPayload>().toHaveProperty("portrait");
    expectTypeOf<Extract<keyof IdentityResultPayload, "perler">>().toEqualTypeOf<never>();
  });

  it("does not accept a claimed result or entitlement in creation input", () => {
    type ForbiddenCreationField = Extract<
      keyof ResultSessionCreationInput,
      "typeCode" | "entitlement" | "paymentSucceeded"
    >;
    expectTypeOf<ForbiddenCreationField>().toEqualTypeOf<never>();
  });

  it("preserves Quick and Advanced perler behavior", () => {
    expect(capabilitiesForOffers(["quick-full"]).has("perler-pattern")).toBe(false);
    expect(capabilitiesForOffers(["quick-full", "quick-perler-addon"]).has("perler-pattern")).toBe(true);
    expect(capabilitiesForOffers(["advanced-full"]).has("perler-pattern")).toBe(true);
  });

  it("accepts only the two frozen avatar presentations", () => {
    expect(AVATAR_PRESENTATIONS).toEqual(["masculine", "feminine"]);
    expect(isAvatarPresentation("masculine")).toBe(true);
    expect(isAvatarPresentation("feminine")).toBe(true);
    expect(isAvatarPresentation("neutral")).toBe(false);
  });

  it("defines stable safe error codes", () => {
    expect(RESULT_DELIVERY_ERROR_CODES).toEqual([
      "INVALID_ASSESSMENT",
      "RESULT_SESSION_NOT_FOUND",
      "INVALID_AVATAR_PRESENTATION",
      "ENTITLEMENT_REQUIRED",
      "INVALID_ENTITLEMENT",
      "RESULT_CONTENT_UNAVAILABLE",
    ]);
  });
});
