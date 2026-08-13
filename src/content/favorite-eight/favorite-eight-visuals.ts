import {
  FAVORITE_EIGHT_CANDIDATES,
  FAVORITE_EIGHT_CATEGORY_DEFINITIONS,
} from "./favorite-eight-catalog";
import type {
  FavoriteEightCategory,
  FavoriteEightPosition,
} from "./favorite-eight-types";

export const FAVORITE_EIGHT_VISUAL_VERSION = "favorite-eight-pixel-v1" as const;
export const FAVORITE_EIGHT_ICON_SIZE = 20 as const;
export const FAVORITE_EIGHT_BACKGROUND = "H13" as const;

export const FAVORITE_EIGHT_PALETTE = {
  H13: "#F5ECD2",
  H7: "#000000",
  H1: "#FDFBFF",
  H5: "#48464E",
  H9: "#EDEDED",
  G1: "#FFE2CE",
  G2: "#FFC4AA",
  G3: "#F4C3A5",
  G4: "#E1B383",
  G7: "#9D5B3E",
  G8: "#753832",
  G9: "#E6B483",
  G12: "#FFC890",
  G13: "#B7714A",
  G17: "#78524B",
  G18: "#FFE4CC",
  G19: "#E07935",
  G20: "#A94023",
  A8: "#FFDA45",
  A10: "#F77C31",
  A14: "#FD543D",
  A18: "#FEBE7D",
  A23: "#E6C9B7",
  B8: "#1C9C4F",
  B11: "#5D722A",
  B12: "#166F41",
  B19: "#24B88C",
  B25: "#4E846D",
  C7: "#3677D2",
  C12: "#1C334D",
  C19: "#1887A2",
  C28: "#BBCFED",
  D7: "#8854B3",
  D9: "#D5B9F8",
  D10: "#361851",
  E1: "#FDD3CC",
  E4: "#E8649E",
  E12: "#F78FC3",
  F2: "#FC3D46",
  F11: "#5A2121",
  F13: "#F35744",
  M2: "#8AA386",
  M3: "#697D80",
  M4: "#E3D2BC",
  M6: "#B0A782",
  M11: "#9F7594",
  M15: "#757D78",
} as const;

export type FavoriteEightMardCode = keyof typeof FAVORITE_EIGHT_PALETTE;
export type FavoriteEightIconMatrix =
  readonly (readonly FavoriteEightMardCode[])[];

export type FavoriteEightVisualAsset = Readonly<{
  category: FavoriteEightCategory;
  position: FavoriteEightPosition;
  visualKey: string;
  labelZh: string;
  labelEn: string;
  matrix: FavoriteEightIconMatrix;
}>;

type MutableMatrix = FavoriteEightMardCode[][];
const bg = (): MutableMatrix =>
  Array.from({ length: 20 }, () =>
    Array<FavoriteEightMardCode>(20).fill("H13"),
  );
const px = (
  m: MutableMatrix,
  x: number,
  y: number,
  c: FavoriteEightMardCode,
) => {
  if (x >= 0 && x < 20 && y >= 0 && y < 20) m[y][x] = c;
};
const rect = (
  m: MutableMatrix,
  x: number,
  y: number,
  w: number,
  h: number,
  c: FavoriteEightMardCode,
) => {
  for (let yy = y; yy < y + h; yy += 1)
    for (let xx = x; xx < x + w; xx += 1) px(m, xx, yy, c);
};
const ellipse = (
  m: MutableMatrix,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: FavoriteEightMardCode,
) => {
  for (let y = cy - ry; y <= cy + ry; y += 1)
    for (let x = cx - rx; x <= cx + rx; x += 1)
      if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1)
        px(m, x, y, c);
};
const line = (
  m: MutableMatrix,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  c: FavoriteEightMardCode,
) => {
  const dx = Math.abs(x1 - x0),
    sx = x0 < x1 ? 1 : -1,
    dy = -Math.abs(y1 - y0),
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  while (true) {
    px(m, x0, y0, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
};
const outlineEllipse = (
  m: MutableMatrix,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fill: FavoriteEightMardCode,
  edge: FavoriteEightMardCode = "H7",
) => {
  ellipse(m, cx, cy, rx, ry, edge);
  ellipse(m, cx, cy, Math.max(1, rx - 1), Math.max(1, ry - 1), fill);
};

const FONT: Record<string, readonly string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  "!": ["1", "1", "1", "0", "1"],
  "?": ["111", "001", "011", "000", "010"],
  ".": ["0", "0", "0", "0", "1"],
  ",": ["000", "000", "000", "010", "100"],
  ";": ["010", "000", "000", "010", "100"],
  ":": ["1", "0", "0", "1", "0"],
  "~": ["00000", "01100", "10010", "00001", "00000"],
  "/": ["001", "001", "010", "100", "100"],
  "(": ["01", "10", "10", "10", "01"],
  ")": ["10", "01", "01", "01", "10"],
  "—": ["00000", "00000", "11111", "00000", "00000"],
  "+": ["000", "010", "111", "010", "000"],
};
function glyph(
  m: MutableMatrix,
  char: string,
  x: number,
  y: number,
  scale = 2,
  c: FavoriteEightMardCode = "H7",
) {
  const rows = FONT[char];
  if (!rows) return;
  rows.forEach((row, yy) =>
    [...row].forEach((v, xx) => {
      if (v === "1") rect(m, x + xx * scale, y + yy * scale, scale, scale, c);
    }),
  );
}

function fruit(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(6);
  if (k === "mango") {
    outlineEllipse(m, 9, 12, 5, 7, "A8");
    ellipse(m, 12, 8, 4, 5, "A8");
    rect(m, 11, 2, 2, 4, "G8");
    ellipse(m, 15, 4, 3, 2, "B8");
    return m;
  }
  if (k === "pear") {
    outlineEllipse(m, 10, 13, 6, 5, "B19");
    outlineEllipse(m, 10, 8, 3, 4, "B19");
    rect(m, 10, 2, 2, 4, "G8");
    ellipse(m, 14, 4, 3, 2, "B8");
    return m;
  }
  if (k === "grape") {
    for (const [x, y] of [
      [8, 7],
      [11, 7],
      [6, 10],
      [9, 10],
      [12, 10],
      [8, 13],
      [11, 13],
      [9, 16],
    ])
      outlineEllipse(m, x, y, 2, 2, "D7");
    rect(m, 9, 3, 2, 4, "B12");
    ellipse(m, 13, 4, 4, 2, "B8");
    return m;
  }
  if (k === "watermelon") {
    for (let y = 5; y < 17; y++) {
      const half = Math.floor((y - 4) / 2);
      rect(m, 10 - half, y, half * 2 + 1, 1, y > 13 ? "B12" : "F2");
    }
    line(m, 4, 15, 16, 15, "H7");
    for (const [x, y] of [
      [8, 9],
      [12, 10],
      [10, 13],
    ])
      px(m, x, y, "H7");
    return m;
  }
  if (k === "strawberry") {
    ellipse(m, 10, 11, 6, 7, "F2");
    rect(m, 7, 3, 7, 3, "B8");
    for (const [x, y] of [
      [7, 9],
      [11, 7],
      [14, 11],
      [9, 14],
      [12, 16],
    ])
      px(m, x, y, "A8");
    return m;
  }
  if (k === "cherry") {
    outlineEllipse(m, 6, 14, 3, 3, "F2");
    outlineEllipse(m, 14, 14, 3, 3, "F2");
    line(m, 7, 11, 10, 4, "B12");
    line(m, 13, 11, 10, 4, "B12");
    ellipse(m, 13, 4, 3, 1, "B8");
    return m;
  }
  if (k === "coconut") {
    outlineEllipse(m, 10, 11, 7, 6, "G8");
    ellipse(m, 10, 11, 4, 3, "H1");
    for (const x of [8, 10, 12]) px(m, x, 8, "H7");
    return m;
  }
  const config: Record<
    string,
    [FavoriteEightMardCode, number, number, string]
  > = {
    mango: ["A8", 6, 8, "leaf"],
    "green-apple": ["B8", 6, 6, "apple"],
    peach: ["G2", 6, 6, "peach"],
    orange: ["A10", 6, 6, "orange"],
    lemon: ["A8", 7, 4, "lemon"],
    blueberry: ["C7", 5, 5, "berries"],
    pear: ["B19", 5, 7, "pear"],
  };
  const [c, rx, ry, kind] = config[k] ?? ["A8", 6, 6, "leaf"];
  if (kind === "berries") {
    for (const [x, y] of [
      [7, 9],
      [13, 9],
      [10, 14],
    ])
      outlineEllipse(m, x, y, 4, 4, c);
    for (const [x, y] of [
      [7, 6],
      [13, 6],
      [10, 11],
    ])
      px(m, x, y, "H1");
    return m;
  }
  outlineEllipse(m, 10, 11, rx, ry, c);
  rect(m, 10, 2, 2, 4, "G8");
  ellipse(m, 14, 4, 4, 2, "B8");
  if (kind === "peach") line(m, 10, 8, 10, 17, "G13");
  if (kind === "orange")
    for (const [x, y] of [
      [7, 9],
      [12, 8],
      [9, 14],
      [14, 12],
    ])
      px(m, x, y, "A8");
  if (kind === "lemon") {
    px(m, 2, 11, c);
    px(m, 18, 11, c);
  }
  return m;
}

function drink(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(6);
  const cold = !k.startsWith("hot-");
  if (k === "iced-americano") {
    rect(m, 5, 4, 10, 14, "H1");
    rect(m, 6, 8, 8, 9, "G8");
    for (const [x, y] of [
      [7, 6],
      [10, 7],
      [13, 6],
    ])
      rect(m, x, y, 2, 2, "C28");
    line(m, 13, 1, 11, 8, "B12");
    return m;
  }
  if (k === "yogurt") {
    rect(m, 5, 5, 10, 12, "H1");
    rect(m, 4, 4, 12, 3, "C28");
    rect(m, 7, 9, 6, 4, "C7");
    return m;
  }
  if (k === "mineral-water") {
    rect(m, 7, 5, 6, 13, "C28");
    rect(m, 8, 2, 4, 3, "C7");
    rect(m, 8, 10, 4, 6, "C19");
    return m;
  }
  if (k === "cola" || k === "orange-soda") {
    rect(m, 6, 3, 8, 15, k === "cola" ? "F2" : "A10");
    rect(m, 7, 2, 6, 2, "H9");
    line(m, 9, 5, 13, 5, "H1");
    glyph(m, "+", 8, 8, 1, "H1");
    return m;
  }
  if (k === "sparkling-water") {
    rect(m, 6, 4, 8, 14, "C28");
    for (const [x, y] of [
      [8, 14],
      [11, 12],
      [9, 9],
      [12, 7],
    ])
      px(m, x, y, "H1");
    rect(m, 7, 2, 6, 3, "C7");
    return m;
  }
  if (k === "milk-tea" || k === "fruit-tea" || k === "lemon-tea") {
    rect(m, 5, 5, 10, 13, "H1");
    rect(m, 6, 8, 8, 9, k === "milk-tea" ? "G13" : "A18");
    line(m, 12, 1, 10, 8, "B12");
    if (k === "milk-tea")
      for (const x of [7, 10, 13]) ellipse(m, x, 15, 1, 1, "G8");
    else ellipse(m, 9, 11, 3, 3, k === "lemon-tea" ? "A8" : "F2");
    return m;
  }
  const coffee =
    k.includes("americano") ||
    k.includes("latte") ||
    k === "hot-cocoa" ||
    k === "matcha-latte";
  if (coffee) {
    rect(m, 4, 7, 11, 9, "H1");
    rect(
      m,
      5,
      9,
      9,
      6,
      k === "matcha-latte" ? "B19" : k === "hot-cocoa" ? "G8" : "G13",
    );
    rect(m, 15, 9, 3, 5, "H7");
    rect(m, 16, 10, 1, 3, "H13");
    if (!cold || k === "hot-latte" || k === "hot-cocoa") {
      line(m, 7, 5, 8, 2, "M3");
      line(m, 11, 5, 12, 2, "M3");
    } else line(m, 10, 8, 13, 2, "B12");
    return m;
  }
  return m;
}

function punctuation(key: string): MutableMatrix {
  const m = bg();
  const map: Record<string, string> = {
    exclamation: "!",
    question: "?",
    ellipsis: "...",
    period: ".",
    comma: ",",
    semicolon: ";",
    tilde: "~",
    slash: "/",
    parentheses: "()",
    dash: "—",
    colon: ":",
    plus: "+",
  };
  const value = map[key.slice(12)];
  if (value === "...") {
    glyph(m, ".", 3, 7, 3);
    glyph(m, ".", 9, 7, 3);
    glyph(m, ".", 15, 7, 3);
  } else if (value === "()") {
    glyph(m, "(", 3, 5, 2);
    glyph(m, ")", 13, 5, 2);
  } else {
    const rows = FONT[value];
    const width = Math.max(...rows.map((r) => r.length)) * 2;
    glyph(m, value, Math.floor((20 - width) / 2), 5, 2);
  }
  return m;
}

function animal(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(7);
  const body: FavoriteEightMardCode =
    k === "penguin"
      ? "H7"
      : k === "fox" || k === "squirrel"
        ? "A10"
        : k === "dolphin"
          ? "C7"
          : k === "turtle"
            ? "B11"
            : k === "rabbit"
              ? "H1"
              : k === "owl"
                ? "G13"
                : k === "capybara" || k === "bear"
                  ? "G8"
                  : "M6";
  if (k === "dolphin") {
    ellipse(m, 10, 11, 8, 4, body);
    px(m, 18, 9, body);
    line(m, 4, 11, 1, 7, body);
    line(m, 4, 12, 1, 16, body);
    px(m, 13, 9, "H1");
    return m;
  }
  if (k === "turtle") {
    outlineEllipse(m, 10, 12, 7, 5, body);
    ellipse(m, 17, 12, 2, 2, "B8");
    for (const [x, y] of [
      [5, 7],
      [14, 7],
      [5, 17],
      [14, 17],
    ])
      px(m, x, y, "B8");
    return m;
  }
  outlineEllipse(m, 10, 11, 6, 6, body);
  if (k === "rabbit") {
    ellipse(m, 7, 3, 2, 5, body);
    ellipse(m, 13, 3, 2, 5, body);
  } else if (k === "cat" || k === "fox") {
    for (const x of [6, 14]) {
      line(m, x, 6, x + (x < 10 ? 2 : -2), 2, body);
      line(m, x + (x < 10 ? 2 : -2), 2, 10, 6, body);
    }
  } else if (k === "owl") {
    for (const x of [7, 13]) outlineEllipse(m, x, 10, 3, 3, "H1");
    px(m, 7, 10, "H7");
    px(m, 13, 10, "H7");
    px(m, 10, 14, "A10");
    return m;
  } else if (k === "penguin") {
    ellipse(m, 10, 12, 4, 5, "H1");
    px(m, 10, 11, "A10");
  } else if (k === "deer") {
    line(m, 6, 6, 3, 2, "G8");
    line(m, 6, 5, 7, 1, "G8");
    line(m, 14, 6, 17, 2, "G8");
    line(m, 14, 5, 13, 1, "G8");
  } else {
    ellipse(m, 6, 5, 2, 2, body);
    ellipse(m, 14, 5, 2, 2, body);
  }
  px(m, 8, 10, "H7");
  px(m, 12, 10, "H7");
  px(m, 10, 13, "H7");
  if (k === "dog") ellipse(m, 4, 8, 2, 4, "G8");
  if (k === "fox" || k === "squirrel") ellipse(m, 16, 15, 3, 5, body);
  if (k === "capybara") rect(m, 5, 15, 2, 3, "G8");
  return m;
}

function flower(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(7);
  line(m, 10, 10, 10, 19, "B12");
  ellipse(m, 7, 15, 3, 1, "B8");
  ellipse(m, 13, 17, 3, 1, "B8");
  if (k === "lavender") {
    for (let y = 3; y < 13; y += 2) {
      ellipse(m, 8, y, 2, 1, "D7");
      ellipse(m, 12, y + 1, 2, 1, "D7");
    }
    return m;
  }
  if (k === "babys-breath" || k === "osmanthus") {
    for (const [x, y] of [
      [6, 5],
      [10, 3],
      [14, 6],
      [7, 9],
      [13, 10],
    ]) {
      px(m, x, y, k === "osmanthus" ? "A8" : "H1");
      px(m, x + 1, y, "H1");
    }
    return m;
  }
  if (k === "hydrangea") {
    for (const [x, y] of [
      [7, 5],
      [10, 3],
      [13, 5],
      [6, 8],
      [10, 7],
      [14, 8],
      [8, 11],
      [12, 11],
    ])
      ellipse(m, x, y, 2, 2, "D9");
    return m;
  }
  if (k === "lily") {
    for (const [x, y] of [
      [10, 2],
      [5, 4],
      [15, 4],
      [6, 9],
      [14, 9],
      [10, 11],
    ]) {
      line(m, 10, 8, x, y, "H1");
      ellipse(m, x, y, 2, 3, "H1");
    }
    for (const [x, y] of [
      [8, 6],
      [10, 5],
      [12, 6],
    ])
      px(m, x, y, "A10");
    return m;
  }
  if (k === "jasmine") {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ellipse(
        m,
        10 + Math.round(Math.cos(a) * 4),
        7 + Math.round(Math.sin(a) * 4),
        2,
        3,
        "H1",
      );
    }
    ellipse(m, 10, 7, 2, 2, "B19");
    return m;
  }
  if (k === "daisy") {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      ellipse(
        m,
        10 + Math.round(Math.cos(a) * 6),
        8 + Math.round(Math.sin(a) * 5),
        1,
        3,
        "H1",
      );
    }
    ellipse(m, 10, 8, 3, 3, "A8");
    return m;
  }
  const petal =
    k === "sunflower"
      ? "A8"
      : k === "tulip"
        ? "F2"
        : k === "rose"
          ? "E4"
          : k === "camellia"
            ? "E12"
            : k === "plum-blossom"
              ? "E1"
              : "A8";
  if (k === "tulip") {
    rect(m, 6, 4, 9, 6, petal);
    px(m, 6, 3, petal);
    px(m, 10, 3, "H13");
    px(m, 14, 3, petal);
    return m;
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    ellipse(
      m,
      10 + Math.round(Math.cos(a) * 5),
      8 + Math.round(Math.sin(a) * 4),
      3,
      2,
      petal,
    );
  }
  ellipse(
    m,
    10,
    8,
    k === "rose" || k === "camellia" ? 4 : 2,
    k === "rose" || k === "camellia" ? 3 : 2,
    k === "sunflower" ? "G8" : k === "rose" ? "F11" : "A8",
  );
  return m;
}

function wake(key: string): MutableMatrix {
  const m = bg();
  rect(m, 2, 5, 16, 12, "C12");
  rect(m, 3, 7, 14, 8, "H1");
  ellipse(m, 5, 4, 3, 2, "C12");
  ellipse(m, 15, 4, 3, 2, "C12");
  line(m, 6, 17, 4, 19, "C12");
  line(m, 14, 17, 16, 19, "C12");
  const digits = key.slice(5);
  glyph(m, digits[0], 3, 8, 1);
  glyph(m, digits[1], 7, 8, 1);
  glyph(m, digits[2], 11, 8, 1);
  glyph(m, digits[3], 15, 8, 1);
  px(m, 10, 9, "F2");
  px(m, 10, 12, "F2");
  return m;
}

function weather(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(8);
  const sun = () => {
    ellipse(m, 7, 7, 4, 4, "A8");
    for (const [x, y] of [
      [7, 1],
      [7, 13],
      [1, 7],
      [13, 7],
      [3, 3],
      [11, 3],
      [3, 11],
      [11, 11],
    ])
      px(m, x, y, "A10");
  };
  const cloud = (x = 9, y = 9) => {
    ellipse(m, x, y, 5, 3, "H9");
    ellipse(m, x - 3, y - 2, 3, 3, "H1");
    ellipse(m, x + 2, y - 3, 4, 4, "H1");
  };
  if (k === "sunny") {
    sun();
    return m;
  }
  if (k === "windy") {
    for (const y of [6, 10, 14]) {
      line(m, 2, y, 15, y, "C28");
      px(m, 16, y - 1, "C28");
    }
    ellipse(m, 15, 15, 2, 1, "B8");
    return m;
  }
  if (k === "foggy") {
    for (const y of [6, 10, 14]) rect(m, 2, y, 16, 2, "C28");
    return m;
  }
  if (k === "cool-clear") {
    sun();
    line(m, 10, 15, 18, 15, "C28");
    return m;
  }
  if (k === "after-rain") {
    sun();
    cloud(12, 11);
    px(m, 12, 17, "C7");
    return m;
  }
  cloud();
  if (k === "thunderstorm") {
    line(m, 10, 12, 7, 18, "A8");
    line(m, 7, 18, 13, 14, "A8");
  } else if (k === "snowing") {
    for (const x of [6, 10, 14]) glyph(m, "+", x - 1, 14, 1, "C7");
  } else if (k !== "cloudy") {
    for (const x of [6, 10, 14])
      line(m, x, 13, x - (k === "drizzle" ? 0 : 1), 17, "C7");
  }
  return m;
}

function season(key: string): MutableMatrix {
  const m = bg();
  const k = key.slice(7);
  if (k === "winter" || k === "first-snow") {
    for (let a = 0; a < 4; a++) {
      const dx = [0, 1, 1, 1][a],
        dy = [1, 1, 0, -1][a];
      line(m, 10 - dx * 7, 10 - dy * 7, 10 + dx * 7, 10 + dy * 7, "C7");
    }
    if (k === "first-snow") {
      glyph(m, "+", 2, 2, 1, "H1");
      glyph(m, "+", 15, 15, 1, "H1");
    }
    return m;
  }
  if (k === "summer") {
    ellipse(m, 10, 10, 6, 6, "A8");
    for (const [x, y] of [
      [10, 1],
      [10, 19],
      [1, 10],
      [19, 10],
    ])
      px(m, x, y, "A10");
    return m;
  }
  if (k === "rainy-season") {
    return weather("weather-light-rain");
  }
  if (k === "spring" || k === "early-summer") {
    line(m, 10, 8, 10, 19, "B12");
    ellipse(m, 7, 12, 4, 2, "B8");
    ellipse(m, 13, 9, 4, 2, "B19");
    if (k === "early-summer") ellipse(m, 10, 5, 4, 4, "A8");
    else {
      for (const [x, y] of [
        [10, 4],
        [7, 6],
        [13, 6],
        [8, 9],
        [12, 9],
      ])
        ellipse(m, x, y, 2, 2, "E1");
    }
    return m;
  }
  for (const [x, y, r] of [
    [7, 7, 5],
    [13, 13, 4],
  ] as const) {
    ellipse(m, x, y, r, Math.max(2, r - 2), k === "autumn" ? "A10" : "G13");
    line(m, x - r, y + r, x + r, y - r, "G8");
  }
  return m;
}

function matrixFor(
  category: FavoriteEightCategory,
  key: string,
): FavoriteEightIconMatrix {
  switch (category) {
    case "fruit":
      return fruit(key);
    case "drink":
      return drink(key);
    case "punctuation":
      return punctuation(key);
    case "animal":
      return animal(key);
    case "flower":
      return flower(key);
    case "wakeUpTime":
      return wake(key);
    case "weather":
      return weather(key);
    case "season":
      return season(key);
  }
}

const positionByCategory = Object.fromEntries(
  FAVORITE_EIGHT_CATEGORY_DEFINITIONS.map((item) => [
    item.category,
    item.position,
  ]),
) as Record<FavoriteEightCategory, FavoriteEightPosition>;

export const FAVORITE_EIGHT_VISUAL_ASSETS: readonly FavoriteEightVisualAsset[] =
  FAVORITE_EIGHT_CANDIDATES.map((candidate) =>
    Object.freeze({
      category: candidate.category,
      position: positionByCategory[candidate.category],
      visualKey: candidate.visual.visualKey,
      labelZh: candidate.labelZh,
      labelEn: candidate.labelEn,
      matrix: matrixFor(candidate.category, candidate.visual.visualKey),
    }),
  );
export const FAVORITE_EIGHT_VISUAL_ASSET_BY_KEY: ReadonlyMap<
  string,
  FavoriteEightVisualAsset
> = new Map(
  FAVORITE_EIGHT_VISUAL_ASSETS.map((asset) => [asset.visualKey, asset]),
);

export function favoriteEightVisualAsset(
  visualKey: string,
): FavoriteEightVisualAsset | null {
  return FAVORITE_EIGHT_VISUAL_ASSET_BY_KEY.get(visualKey) ?? null;
}
