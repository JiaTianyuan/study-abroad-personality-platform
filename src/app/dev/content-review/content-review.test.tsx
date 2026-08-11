import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";

import { isContentReviewEnabled } from "./availability";

vi.mock("server-only", () => ({}), { virtual: true });

describe("development-only content review gallery", () => {
  it("is enabled only for an explicit development runtime", () => {
    expect(isContentReviewEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(isContentReviewEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isContentReviewEnabled({ NODE_ENV: "test" })).toBe(false);
    expect(isContentReviewEnabled({})).toBe(false);
  });

  it("assembles all 81 canonical results and every existing asset mapping", async () => {
    const { buildContentReviewLibrary } = await import("./review-data");
    const library = buildContentReviewLibrary();
    expect(library).toHaveLength(81);
    expect(library[0].code).toBe("NWGC");
    expect(library.at(-1)?.code).toBe("DZLU");
    expect(library.every(({ familiarScenes }) => familiarScenes.length === 4)).toBe(true);
    expect(library.every(({ fourStyleInteraction }) => fourStyleInteraction.length === 4)).toBe(true);
    expect(library.every(({ assets }) => assets.length === 2)).toBe(true);
    expect(library.flatMap(({ assets }) => assets)).toHaveLength(162);
    expect(library.flatMap(({ issues }) => issues)).toEqual([]);
  });

  it("keeps restricted imports server-only and out of the client review component", () => {
    const directory = dirname(fileURLToPath(import.meta.url));
    const loader = readFileSync(join(directory, "review-data.ts"), "utf8");
    const client = readFileSync(join(directory, "content-review-gallery.tsx"), "utf8");
    const page = readFileSync(join(directory, "page.tsx"), "utf8");
    expect(loader).toContain('import "server-only"');
    expect(client).not.toMatch(/restricted|ROAMTYPE_PRODUCTION|NWGC_GOLD_RESULT|ASSET_PRODUCTION/);
    expect(page).toContain('await import("./review-data")');
    expect(page.indexOf("isContentReviewEnabled()")).toBeLessThan(page.indexOf('import("./review-data")'));
  });
});
