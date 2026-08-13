import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { PLATFORMS, SUPPORTED_LOCALES } from "./index";

const contract = readFileSync(
  join(process.cwd(), "docs", "WEB_PLATFORM_COMPATIBILITY_V1.md"),
  "utf8",
);

describe("Web-only platform compatibility contract", () => {
  it("has exactly one canonical production client", () => {
    expect(PLATFORMS).toEqual(["web"]);
    expect(contract).toMatch(/exactly\s+one production client: the Web application/);
    expect(contract).toMatch(/roadmap are cancelled/);
  });

  it("freezes the expanded responsive QA widths and locale order", () => {
    for (const width of [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920]) {
      expect(contract).toContain(String(width));
    }
    expect(SUPPORTED_LOCALES).toEqual(["en", "zh-CN"]);
    expect(contract).toContain("`中文 / EN`");
    expect(contract).toContain("Simplified Chinese is the default");
  });

  it("prevents eager delivery of the complete protected asset sets", () => {
    expect(contract).toContain("Never preload or publish the complete sets");
    expect(contract).toContain("162 portraits");
    expect(contract).toContain("162 matching perler patterns");
    expect(contract).toContain("must not download the real portrait");
  });
});
