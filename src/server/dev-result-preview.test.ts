import { afterEach, describe, expect, it, vi } from "vitest";

import { isDevResultPreviewEnabled } from "./dev-result-preview";

afterEach(() => vi.unstubAllEnvs());

describe("development result-preview server gate", () => {
  it("enables only when the non-production flag is explicit", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect(isDevResultPreviewEnabled()).toBe(true);
  });

  it("stays disabled when the flag is absent", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "");
    expect(isDevResultPreviewEnabled()).toBe(false);
  });

  it("permits explicit test-mode coverage without weakening production", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect(isDevResultPreviewEnabled()).toBe(true);
  });

  it("hard-disables production even when the flag is set", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ROAMTYPE_DEV_RESULT_PREVIEW", "1");
    expect(isDevResultPreviewEnabled()).toBe(false);
  });
});
