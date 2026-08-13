import { describe, expect, it } from "vitest";

import {
  assertCommercialOperationsAllowed,
  decideSiteModeRequest,
  getSiteMode,
  isPaymentCallbackPath,
  SiteModeCommercialOperationsError,
} from "./site-mode";

describe("site mode authority", () => {
  it("parses live, maintenance, and private", () => {
    expect(getSiteMode({ SITE_MODE: "live" })).toBe("live");
    expect(getSiteMode({ SITE_MODE: "maintenance" })).toBe("maintenance");
    expect(getSiteMode({ SITE_MODE: "private" })).toBe("private");
  });

  it("defaults to live in development and maintenance in production when missing", () => {
    expect(getSiteMode({ NODE_ENV: "development" })).toBe("live");
    expect(getSiteMode({ NODE_ENV: "production" })).toBe("maintenance");
  });

  it("fails closed to maintenance for invalid production values", () => {
    expect(getSiteMode({ SITE_MODE: "open", NODE_ENV: "production" })).toBe(
      "maintenance",
    );
    expect(getSiteMode({ SITE_MODE: "", NODE_ENV: "production" })).toBe(
      "maintenance",
    );
  });

  it("recognizes future payment callback paths", () => {
    expect(isPaymentCallbackPath("/api/payments/wechat/notify")).toBe(true);
    expect(isPaymentCallbackPath("/api/payments/alipay/notify")).toBe(true);
    expect(isPaymentCallbackPath("/api/result-sessions")).toBe(false);
  });

  it("allows commercial operations only in live mode", () => {
    expect(() => assertCommercialOperationsAllowed("live")).not.toThrow();
    expect(() => assertCommercialOperationsAllowed("maintenance")).toThrow(
      SiteModeCommercialOperationsError,
    );
    expect(() => assertCommercialOperationsAllowed("private")).toThrow(
      SiteModeCommercialOperationsError,
    );
  });

  it("keeps route behavior centralized and fail closed", () => {
    expect(
      decideSiteModeRequest({
        mode: "live",
        pathname: "/",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "maintenance",
        pathname: "/assessment",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "redirect", to: "/maintenance" });

    expect(
      decideSiteModeRequest({
        mode: "maintenance",
        pathname: "/legal/terms",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "maintenance",
        pathname: "/admin",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "maintenance",
        pathname: "/api/result-sessions",
        method: "POST",
        privateAuthenticated: false,
      }),
    ).toMatchObject({ kind: "block", status: 503 });

    expect(
      decideSiteModeRequest({
        mode: "maintenance",
        pathname: "/api/payments/wechat/notify",
        method: "POST",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "private",
        pathname: "/result/example",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "redirect", to: "/private-access" });

    expect(
      decideSiteModeRequest({
        mode: "private",
        pathname: "/admin",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "private",
        pathname: "/api/result-sessions/example",
        method: "GET",
        privateAuthenticated: false,
      }),
    ).toMatchObject({ kind: "block", status: 404 });

    expect(
      decideSiteModeRequest({
        mode: "private",
        pathname: "/",
        method: "GET",
        privateAuthenticated: true,
      }),
    ).toEqual({ kind: "allow" });

    expect(
      decideSiteModeRequest({
        mode: "private",
        pathname: "/api/result-sessions",
        method: "POST",
        privateAuthenticated: true,
      }),
    ).toMatchObject({ kind: "block", status: 503 });
  });
});
