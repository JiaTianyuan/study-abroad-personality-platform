import { describe, expect, it } from "vitest";

import {
  createPrivateAccessCookieValue,
  isPrivateAccessConfigured,
  PRIVATE_ACCESS_MAX_AGE_MS,
  verifyPrivateAccessCookie,
  verifyPrivateAccessPassword,
} from "./private-access";

const env = {
  SITE_PRIVATE_ACCESS_PASSWORD: "correct-password",
  SITE_PRIVATE_COOKIE_SECRET: "cookie-secret",
};

describe("private access security", () => {
  it("verifies the password server-side and rejects wrong values", async () => {
    expect(await verifyPrivateAccessPassword("correct-password", env)).toBe(
      true,
    );
    expect(await verifyPrivateAccessPassword("wrong-password", env)).toBe(
      false,
    );
    expect(
      await verifyPrivateAccessPassword("correct-password", {
        SITE_PRIVATE_ACCESS_PASSWORD: undefined,
      }),
    ).toBe(false);
  });

  it("requires both private secrets before private mode is usable", () => {
    expect(isPrivateAccessConfigured(env)).toBe(true);
    expect(
      isPrivateAccessConfigured({
        SITE_PRIVATE_ACCESS_PASSWORD: "x",
        SITE_PRIVATE_COOKIE_SECRET: undefined,
      }),
    ).toBe(false);
  });

  it("issues a signed cookie that never contains password or secret", async () => {
    const now = new Date("2026-08-14T00:00:00.000Z");
    const value = await createPrivateAccessCookieValue(now, env);
    expect(await verifyPrivateAccessCookie(value, now, env)).toBe(true);
    expect(value).not.toContain("correct-password");
    expect(value).not.toContain("cookie-secret");
  });

  it("rejects forged and expired cookies", async () => {
    const now = new Date("2026-08-14T00:00:00.000Z");
    const value = await createPrivateAccessCookieValue(now, env);
    const forged = `${value.slice(0, -1)}x`;
    expect(await verifyPrivateAccessCookie(forged, now, env)).toBe(false);

    const expired = new Date(now.getTime() + PRIVATE_ACCESS_MAX_AGE_MS + 1);
    expect(await verifyPrivateAccessCookie(value, expired, env)).toBe(false);
  });
});
