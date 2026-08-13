import { describe, expect, it } from "vitest";

import { resolveResultEntitlementPreview } from "./result-entitlement-preview";

describe("result entitlement preview resolution", () => {
  it("maps no query and no persisted entitlement to FREE", () => {
    expect(
      resolveResultEntitlementPreview(undefined, true, null),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview(undefined, false, null),
    ).toBe("free");
  });

  it("honors explicit dev overrides only when the dev preview is enabled", () => {
    expect(
      resolveResultEntitlementPreview("free", true, null),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview("reveal", true, null),
    ).toBe("reveal");
    expect(
      resolveResultEntitlementPreview("full", true, null),
    ).toBe("full");
  });

  it("ignores dev overrides in production-like environments", () => {
    expect(
      resolveResultEntitlementPreview("full", false, null),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview("reveal", false, null),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview("full", false, [
        "personality-reveal",
        "full-result-upgrade",
      ]),
    ).toBe("full");
  });

  it("never maps missing or unusable entitlement data to FULL_RESULT", () => {
    expect(
      resolveResultEntitlementPreview(undefined, false, null),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview(undefined, false, []),
    ).toBe("free");
    expect(
      resolveResultEntitlementPreview(undefined, false, [
        "full-result-upgrade",
      ]),
    ).toBe("free");
  });

  it("maps real persisted offers to reveal and full states", () => {
    expect(
      resolveResultEntitlementPreview(undefined, false, [
        "personality-reveal",
      ]),
    ).toBe("reveal");
    expect(
      resolveResultEntitlementPreview(undefined, false, [
        "personality-reveal",
        "full-result-upgrade",
      ]),
    ).toBe("full");
  });
});
