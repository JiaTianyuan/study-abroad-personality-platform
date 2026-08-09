import { describe, expect, it } from "vitest";
import { createVisitorToken, hashVisitorToken, isValidVisitorToken, visitorTokenFromCookie } from "./visitor-binding";

describe("anonymous result-session ownership", () => {
  it("generates at least 256 bits in a cookie-safe token", () => {
    const token = createVisitorToken();
    expect(Buffer.from(token, "base64url")).toHaveLength(32);
    expect(isValidVisitorToken(token)).toBe(true);
  });
  it("treats missing and malformed cookies as absent", () => {
    expect(visitorTokenFromCookie(null)).toBeNull();
    expect(visitorTokenFromCookie("roamtype_visitor=weak")).toBeNull();
  });
  it("stores a one-way keyed binding, not the raw token", () => {
    const token = createVisitorToken();
    const digest = hashVisitorToken(token, "s".repeat(32));
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(digest).not.toContain(token);
    expect(hashVisitorToken(token, "t".repeat(32))).not.toBe(digest);
  });
});
