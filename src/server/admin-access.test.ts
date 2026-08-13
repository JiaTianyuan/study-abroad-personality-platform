import { describe, expect, it } from "vitest";

import {
  ADMIN_ACCESS_MAX_AGE_MS,
  createAdminAccessCookieValue,
  isAdminAccessConfigured,
  verifyAdminAccessCookie,
  verifyAdminAccessPassword,
} from "./admin-access";

const env = {
  ADMIN_ACCESS_PASSWORD: "admin-password",
  ADMIN_COOKIE_SECRET: "admin-cookie-secret",
};

describe("admin access security", () => {
  it("verifies admin password and requires both secrets", async () => {
    expect(await verifyAdminAccessPassword("admin-password", env)).toBe(true);
    expect(await verifyAdminAccessPassword("wrong", env)).toBe(false);
    expect(isAdminAccessConfigured(env)).toBe(true);
    expect(isAdminAccessConfigured({ ADMIN_ACCESS_PASSWORD: "x" })).toBe(
      false,
    );
  });

  it("issues and verifies a signed admin cookie without exposing secrets", async () => {
    const now = new Date("2026-08-14T00:00:00.000Z");
    const value = await createAdminAccessCookieValue(now, env);
    expect(await verifyAdminAccessCookie(value, now, env)).toBe(true);
    expect(value).not.toContain("admin-password");
    expect(value).not.toContain("admin-cookie-secret");
    const forged = `${value.slice(0, -1)}x`;
    expect(await verifyAdminAccessCookie(forged, now, env)).toBe(false);
    const expired = new Date(now.getTime() + ADMIN_ACCESS_MAX_AGE_MS + 1);
    expect(await verifyAdminAccessCookie(value, expired, env)).toBe(false);
  });
});
