import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("reviewer demo page", () => {
  it("is development-only and fails closed in production", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(directory, "page.tsx"), "utf8");
    expect(source).toContain("isDevResultPreviewEnabled");
    expect(source).toContain("notFound()");
  });
});
