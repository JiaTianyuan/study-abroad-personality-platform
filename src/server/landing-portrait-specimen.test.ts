import { readFile } from "node:fs/promises";
import { describe, expect, it, vi } from "vitest";

import { renderFavoriteEightPortrait } from "./favorite-eight-portrait-compositor";
import { representativeFavoriteEightProfile } from "./favorite-eight-review-profile";

vi.mock("server-only", () => ({}));

describe("landing portrait specimen", () => {
  it("is the public static rendering of representative DXKU masculine", async () => {
    const profile = representativeFavoriteEightProfile("DXKU");
    const publicSpecimen = await readFile(
      "public/assets/landing/dxku-masculine-favorite-eight.png",
    );
    const rendered = await renderFavoriteEightPortrait(
      "DXKU",
      "masculine",
      profile,
    );

    expect(rendered).not.toBeNull();
    expect(publicSpecimen).toEqual(Buffer.from(rendered!.bytes));
    expect(publicSpecimen.toString("latin1")).not.toMatch(
      /private-assets|resultSession|src\/content|\/Users\//i,
    );
    expect(
      profile.items.map(({ category, labelZh, visualKey }) => ({
        category,
        labelZh,
        visualKey,
      })),
    ).toMatchInlineSnapshot(`
      [
        {
          "category": "fruit",
          "labelZh": "芒果",
          "visualKey": "fruit-mango",
        },
        {
          "category": "drink",
          "labelZh": "橙味汽水",
          "visualKey": "drink-orange-soda",
        },
        {
          "category": "punctuation",
          "labelZh": "加号",
          "visualKey": "punctuation-plus",
        },
        {
          "category": "animal",
          "labelZh": "狗",
          "visualKey": "animal-dog",
        },
        {
          "category": "flower",
          "labelZh": "向日葵",
          "visualKey": "flower-sunflower",
        },
        {
          "category": "wakeUpTime",
          "labelZh": "07:00",
          "visualKey": "wake-0700",
        },
        {
          "category": "weather",
          "labelZh": "晴天",
          "visualKey": "weather-sunny",
        },
        {
          "category": "season",
          "labelZh": "初夏",
          "visualKey": "season-early-summer",
        },
      ]
    `);
  });
});
