import { readFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";

import {
  favoriteEightForAuthorizedDelivery,
  generateFavoriteEightProfile,
} from "../content/favorite-eight";
import { generateAllPersonalityTypeCodes } from "../domain/type-system";
import {
  composeFavoriteEightMatrix,
  pixelMatrixPng,
  renderFavoriteEightPortrait,
  type V3Master,
} from "./favorite-eight-portrait-compositor";

vi.mock("server-only", () => ({}));

async function master(name: string): Promise<V3Master> {
  return JSON.parse(
    await readFile(`src/content/portraits/v3/${name}.json`, "utf8"),
  ) as V3Master;
}
function profile(seed: string) {
  return favoriteEightForAuthorizedDelivery(
    generateFavoriteEightProfile({
      mode: "quick",
      typeCode: "NWGC",
      stableSeed: seed,
      signalObservations: [],
    }),
  );
}

describe("Favorite Eight V3 portrait compositor", () => {
  it("preserves every center-head pixel exactly for masculine and feminine V3 masters", async () => {
    for (const code of generateAllPersonalityTypeCodes())
      for (const presentation of ["masculine", "feminine"] as const) {
        const source = await master(`${code.toLowerCase()}-${presentation}`);
        const composed = composeFavoriteEightMatrix(
          source,
          favoriteEightForAuthorizedDelivery(
            generateFavoriteEightProfile({
              mode: "quick",
              typeCode: code,
              stableSeed: `center-check:${code}:${presentation}`,
              signalObservations: [],
            }),
          ),
        );
        const [x0, y0, x1, y1] = source.nodes[0].bounds;
        for (let y = y0; y < y1; y += 1)
          for (let x = x0; x < x1; x += 1)
            expect(composed[y][x]).toBe(source.matrix[y][x]);
      }
  });

  it("keeps presentation differences intact", async () => {
    const masculine = composeFavoriteEightMatrix(
      await master("nwgc-masculine"),
      profile("same"),
    );
    const feminine = composeFavoriteEightMatrix(
      await master("nwgc-feminine"),
      profile("same"),
    );
    expect(masculine.slice(30, 66).map((row) => row.slice(30, 66))).not.toEqual(
      feminine.slice(30, 66).map((row) => row.slice(30, 66)),
    );
  });

  it("is deterministic and changing favorites changes only outer slots", async () => {
    const source = await master("nwgc-masculine");
    const a = composeFavoriteEightMatrix(source, profile("a"));
    const again = composeFavoriteEightMatrix(source, profile("a"));
    const b = composeFavoriteEightMatrix(source, profile("different"));
    expect(a).toEqual(again);
    expect(a).not.toEqual(b);
    for (let y = 27; y < 69; y += 1)
      for (let x = 27; x < 69; x += 1) expect(a[y][x]).toBe(b[y][x]);
  });

  it("exports exact nearest-neighbor PNG dimensions without paths or randomness", async () => {
    const icon = Array.from({ length: 20 }, () =>
      Array(20).fill("H13" as const),
    );
    const bytes = await pixelMatrixPng(icon, 8);
    expect([...bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    expect(view.getUint32(16)).toBe(160);
    expect(view.getUint32(20)).toBe(160);
    const portrait = await renderFavoriteEightPortrait(
      "NWGC",
      "masculine",
      profile("render"),
    );
    expect(portrait?.bytes).toEqual(
      (
        await renderFavoriteEightPortrait(
          "NWGC",
          "masculine",
          profile("render"),
        )
      )?.bytes,
    );
    expect(JSON.stringify(portrait)).not.toMatch(
      /private-assets|portraits\/v3/i,
    );
  });

  it("fails clearly for missing or mismatched Favorite Eight data", async () => {
    const source = await master("nwgc-masculine");
    expect(() =>
      composeFavoriteEightMatrix(source, { version: "x", items: [] }),
    ).toThrow(/exactly eight/);
    const invalid = {
      ...profile("valid"),
      items: profile("valid").items.map((item, index) =>
        index === 0 ? { ...item, visualKey: "unknown" } : item,
      ),
    };
    expect(() => composeFavoriteEightMatrix(source, invalid)).toThrow(
      /Unresolved/,
    );
  });
});
