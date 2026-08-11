import { describe, expect, it, vi } from "vitest";

import { ASSET_PRODUCTION_V3_ENTRIES } from "../../content/results/restricted/asset-production-manifest-v3";
import { loadPrivateV3Asset } from "./private-v3-store";

vi.mock("server-only", () => ({}), { virtual: true });

describe("private V3 asset store", () => {
  it("keeps every approved V3 PNG mapping outside the static public tree", () => {
    for (const entry of ASSET_PRODUCTION_V3_ENTRIES) {
      expect(entry.portrait.repo_path).toMatch(/^private-assets\/results\/v3\/portraits\//);
      expect(entry.perler.clean_png_repo_path).toMatch(/^private-assets\/results\/v3\/perler\/preview\//);
      expect(entry.perler.printable_png_repo_path).toMatch(/^private-assets\/results\/v3\/perler\/pattern\//);
      expect(entry.portrait.repo_path).not.toContain("public/");
      expect(entry.perler.clean_png_repo_path).not.toContain("public/");
      expect(entry.perler.printable_png_repo_path).not.toContain("public/");
    }
  });

  it("reads only internally resolved approved portrait and Perler files", async () => {
    const portrait = await loadPrivateV3Asset("NWGC", "masculine", "portrait");
    const preview = await loadPrivateV3Asset("NWGC", "masculine", "perler-preview");
    const pattern = await loadPrivateV3Asset("NWGC", "masculine", "perler-pattern");

    for (const asset of [portrait, preview, pattern]) {
      expect(asset?.contentType).toBe("image/png");
      expect(asset?.bytes.subarray(0, 8)).toEqual(
        new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      );
    }
    expect(portrait?.downloadName).toBe("roamtype-portrait.png");
    expect(preview?.downloadName).toBe("roamtype-perler-preview.png");
    expect(pattern?.downloadName).toBe("roamtype-perler-pattern.png");
  });
});
