import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const restricted = join(root, "src/content/results/restricted");
const spec = JSON.parse(await readFile(join(restricted, "square-portrait-spec-v3.json"), "utf8"));
const registry = JSON.parse(await readFile(join(restricted, "element-render-registry-v3.json"), "utf8"));
const palette = spec.palette;
const BG = spec.beadSystem.backgroundCode;
const INK = "H7";
const PAPER = "H1";
const SOFT_INK = "H5";
const presentations = ["masculine", "feminine"];
const slots = ["NW", "N", "NE", "W", "E", "SW", "S", "SE"];

const geometry = {
  portrait: {
    size: 96,
    headBox: [30, 30, 66, 66],
    halo: [27, 27, 69, 69],
    slots: spec.sceneGraphContract.portraitSlots,
    gap: 4,
    previewScale: 10,
  },
  perler: {
    size: 64,
    headBox: [20, 20, 44, 44],
    halo: [18, 18, 46, 46],
    slots: spec.sceneGraphContract.perlerSlots,
    gap: 2,
    previewScale: 10,
  },
};

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

const elementIds = [...new Set(spec.types.flatMap(({ elements }) => elements))].sort();
invariant(spec.types.length === 81, `Expected 81 types, got ${spec.types.length}`);
invariant(registry.count === Object.keys(registry.elements).length, "Registry count mismatch");
invariant(elementIds.length === 315, `Expected 315 semantic IDs, got ${elementIds.length}`);
for (const id of elementIds) invariant(registry.elements[id]?.id === id, `Unresolved V3 semantic element: ${id}`);
for (const type of spec.types) invariant(type.elements.length === 8, `${type.code} must have exactly eight elements`);

const makeMatrix = (size) => Array.from({ length: size }, () => Array(size).fill(BG));
const makeMask = (size) => Array.from({ length: size }, () => Array(size).fill(false));

function painter(size) {
  const grid = makeMatrix(size);
  const mask = makeMask(size);
  const put = (x, y, code) => {
    if (x >= 0 && x < size && y >= 0 && y < size && code !== BG) {
      invariant(palette[code], `Unknown MARD code ${code}`);
      grid[y][x] = code;
      mask[y][x] = true;
    }
  };
  const rect = (x, y, width, height, code) => {
    for (let row = y; row < y + height; row += 1) for (let column = x; column < x + width; column += 1) put(column, row, code);
  };
  const line = (x0, y0, x1, y1, code) => {
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let error = dx + dy;
    while (true) {
      put(x0, y0, code);
      if (x0 === x1 && y0 === y1) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x0 += sx; }
      if (twice <= dx) { error += dx; y0 += sy; }
    }
  };
  const frame = (x, y, width, height, code) => {
    rect(x, y, width, 1, code); rect(x, y + height - 1, width, 1, code);
    rect(x, y, 1, height, code); rect(x + width - 1, y, 1, height, code);
  };
  return { size, grid, mask, put, rect, line, frame };
}

const hash = (value) => Number.parseInt(createHash("sha256").update(value).digest("hex").slice(0, 8), 16);
function semanticFamily(id, category) {
  const families = [
    ["calendar", /calendar|deadline|weekend|reschedule|itinerary|schedule/],
    ["clock", /clock|timer|metronome|wristwatch|meter/],
    ["message", /chat|speech|message|bubble|whisper|dots|reaction|conversation|topic/],
    ["people", /people|friend|group|crowd|handshake|invite|plus_one|two_seats|side_seat/],
    ["route", /route|path|trail|detour|waypoint|compass|map|pin|location|arrival|venue/],
    ["document", /note|paper|clipboard|checklist|pass|ticket|spreadsheet|task|scroll|screenshot|badge|qr|poll|vote|doc|folder|book/],
    ["audio", /headphone|earbud|microphone|megaphone|music|sound|volume|mute|bell|radio|wave/],
    ["tool", /tool|wrench|gear|glove|tape|plug|first_aid|cable|automation/],
    ["travel", /bag|backpack|suitcase|shoe|sneaker|surfboard|keycard/],
    ["food", /cup|mug|bottle|tea|coffee|plate|fork|spoon|snack|brunch|food|dinner/],
    ["weather", /sun|moon|cloud|storm|umbrella|lightning|flame|fire|rain/],
    ["heart", /heart|smile|landing|breath|cushion|blanket|anchor|shield|safety/],
    ["spark", /star|spark|confetti|spotlight|party|medal|exclamation/],
    ["arrow", /arrow|refresh|shuffle|swap|switch|reroute|turn|plot_twist/],
    ["tech", /phone|wifi|browser|keyboard|notification|satellite|controller|camera|tab|screen|battery/],
    ["place", /seat|chair|couch|bench|window|door|curtain|lamp|tree|plant|city|gallery/],
    ["hand", /hand|palms|waving/],
  ];
  return families.find(([, pattern]) => pattern.test(id))?.[0] ?? category;
}

function drawSymbol(id, mode, accentCodes) {
  const side = mode === "portrait" ? 16 : 10;
  const p = painter(side);
  const record = registry.elements[id];
  const family = semanticFamily(id, record.category);
  const variant = hash(id) % 7;
  const a = accentCodes[0] ?? "C7";
  const b = accentCodes[1] ?? "A8";
  const max = side - 1;
  const mid = Math.floor(side / 2);
  const unit = mode === "portrait" ? 2 : 1;
  const inset = unit;
  const frame = (x, y, w, h, c = INK) => p.frame(x, y, w, h, c);

  if (family === "calendar" || family === "document") {
    frame(inset + 1, inset, side - inset * 2 - 2, side - inset * 2);
    p.rect(inset + 2, inset + unit * 2, side - inset * 2 - 4, unit, a);
    p.line(inset + 3, mid + unit, max - inset - 3, mid + unit, b);
    if (family === "calendar") { p.rect(inset + 3 + variant % 3, mid + unit * 2, unit + 1, unit + 1, a); }
    else { p.line(inset + 3, mid + unit * 3, max - inset - 4, mid + unit * 3, SOFT_INK); }
  } else if (family === "clock") {
    p.rect(mid - unit, inset, unit * 2 + 1, unit, INK);
    frame(inset + 1, inset + unit, side - inset * 2 - 2, side - inset * 2 - unit);
    p.line(mid, mid, mid, inset + unit * 2, a); p.line(mid, mid, max - inset - 2, mid + unit * 2, b);
  } else if (family === "message") {
    frame(inset, inset + unit, side - inset * 2, side - inset * 2 - unit * 2);
    p.line(inset + unit * 2, max - inset - unit, inset + unit, max - inset, INK);
    for (let i = 0; i < 3; i += 1) p.rect(inset + unit * 2 + i * (unit + 2), mid, unit, unit, i === variant % 3 ? a : b);
  } else if (family === "people") {
    p.rect(inset + 1, inset + unit, unit * 3, unit * 3, a); p.rect(max - inset - unit * 4, inset, unit * 3, unit * 3, b);
    p.rect(inset, mid + unit, mid - inset, max - mid - inset, a); p.rect(mid, mid, max - mid - inset, max - mid - inset, b);
    p.rect(mid - 1, mid + unit * 2, 2, unit, PAPER);
  } else if (family === "route" || family === "arrow") {
    const points = [[inset, max - inset - unit], [mid - unit * 2, mid + unit], [mid, mid + unit], [mid + unit, inset + unit * 2], [max - inset, inset]];
    for (let i = 1; i < points.length; i += 1) p.line(...points[i - 1], ...points[i], i % 2 ? a : INK);
    p.rect(max - inset - unit * 2, inset, unit * 2 + 1, unit * 2 + 1, b);
    if (family === "arrow") { p.line(max - inset, inset, max - inset - unit * 3, inset, INK); p.line(max - inset, inset, max - inset, inset + unit * 3, INK); }
  } else if (family === "audio") {
    p.rect(inset, mid - unit, unit * 2, unit * 4, a); p.rect(max - inset - unit, mid - unit, unit * 2, unit * 4, a);
    p.line(inset + unit, mid - unit, inset + unit * 3, inset + unit, INK); p.line(inset + unit * 3, inset + unit, max - inset - unit * 3, inset + unit, INK); p.line(max - inset - unit * 3, inset + unit, max - inset - unit, mid - unit, INK);
    p.line(mid - unit, mid, mid - unit, max - inset - unit, b); p.line(mid + unit, mid - unit * 2, mid + unit, max - inset, b);
  } else if (family === "tool") {
    p.line(inset + 1, max - inset - 1, max - inset - 2, inset + 2, a);
    p.rect(inset, max - inset - unit * 3, unit * 3 + 1, unit * 3, INK); p.rect(max - inset - unit * 3, inset, unit * 3, unit * 2, INK); p.rect(mid - 1, mid - 1, 3, 3, b);
  } else if (family === "travel") {
    frame(inset + 1, inset + unit * 2, side - inset * 2 - 2, side - inset * 2 - unit * 2);
    p.rect(inset + unit * 2, inset + unit * 3, side - inset * 2 - unit * 4, side - inset * 2 - unit * 5, a);
    frame(mid - unit * 2, inset, unit * 4 + 1, unit * 3, b); p.rect(mid, mid + unit, unit, unit, PAPER);
  } else if (family === "food") {
    frame(inset + 1, inset + unit, side - inset * 2 - 2, side - inset * 2 - unit * 2);
    p.rect(inset + unit * 2, mid, side - inset * 2 - unit * 4, max - mid - inset - 1, a);
    p.line(mid - unit, inset, mid, inset - unit + 1, b); p.line(mid + unit, inset + unit, mid + unit * 2, inset, b);
  } else if (family === "weather" || family === "spark") {
    p.rect(mid - unit, mid - unit, unit * 2 + 1, unit * 2 + 1, a);
    for (const [x, y] of [[mid, inset], [mid, max - inset], [inset, mid], [max - inset, mid], [inset + unit, inset + unit], [max - inset - unit, inset + unit], [inset + unit, max - inset - unit], [max - inset - unit, max - inset - unit]]) p.rect(x, y, unit, unit, b);
    if (/cloud|rain|umbrella/.test(id)) { p.rect(inset + 1, mid, side - inset * 2 - 2, unit * 3, a); p.rect(mid - unit * 2, mid - unit * 2, unit * 4 + 1, unit * 3, a); }
  } else if (family === "heart") {
    p.rect(inset + unit, inset + unit, unit * 3, unit * 3, a); p.rect(mid, inset + unit, unit * 3, unit * 3, a);
    p.rect(inset, inset + unit * 3, side - inset * 2, unit * 3, a); p.rect(inset + unit * 2, mid + unit * 2, side - inset * 2 - unit * 4, unit * 2, b); p.rect(mid - unit, max - inset - unit, unit * 2 + 1, unit, INK);
  } else if (family === "tech") {
    frame(inset + unit, inset, side - inset * 2 - unit * 2, side - inset * 2);
    p.rect(inset + unit * 2, inset + unit * 2, side - inset * 2 - unit * 4, side - inset * 2 - unit * 5, a); p.rect(mid, max - inset - unit, unit, unit, b);
  } else if (family === "place") {
    p.rect(inset + 1, mid - unit, side - inset * 2 - 2, unit * 3, a); frame(inset + 1, inset + unit, side - inset * 2 - 2, side - inset * 2 - unit * 2);
    p.rect(inset + unit * 2, max - inset - unit, unit, unit * 2, b); p.rect(max - inset - unit * 2, max - inset - unit, unit, unit * 2, b);
  } else if (family === "hand") {
    p.rect(mid - unit * 2, mid - unit, unit * 5, unit * 5, a); for (let i = 0; i < 4; i += 1) p.rect(inset + unit + i * (unit + 1), inset + (i + variant) % 2, unit, mid - inset, a); p.rect(inset, mid, unit * 3, unit * 2, b);
  } else {
    frame(inset + 1, inset + 1, side - inset * 2 - 2, side - inset * 2 - 2);
    p.rect(mid - unit, mid - unit, unit * 2 + 1, unit * 2 + 1, a);
    p.line(inset + 2, mid, max - inset - 2, mid, b); p.line(mid, inset + 2, mid, max - inset - 2, b);
  }

  // A semantic, deterministic corner cadence prevents different IDs in the same
  // pictogram family from collapsing to the same raster without adding text.
  for (let bit = 0; bit < 3; bit += 1) if ((hash(id) >> bit) & 1) p.put(inset + bit * (unit + 1), max - inset, bit % 2 ? a : b);
  return { semanticId: id, category: record.category, family, grid: p.grid, mask: p.mask };
}

function drawHead(type, presentation, mode) {
  const side = mode === "portrait" ? 36 : 24;
  const p = painter(side);
  const head = type.head;
  const variant = head[presentation];
  const scale = mode === "portrait" ? 1 : 0.65;
  const s = (value) => Math.max(1, Math.round(value * scale));
  const cx = Math.floor(side / 2) + (head.headAngle === "slight_side" ? s(1) : 0);
  const top = s(3) + (head.headAngle === "slight_down" ? s(1) : 0);
  const faceWidth = { round: 26, soft_oval: 24, oval: 23, soft_square: 25, heart: 24, angular_soft: 23 }[head.faceShape];
  const faceHeight = { round: 25, soft_oval: 27, oval: 28, soft_square: 25, heart: 27, angular_soft: 27 }[head.faceShape];
  const fw = s(faceWidth), fh = s(faceHeight);
  const left = cx - Math.floor(fw / 2), faceTop = top + s(3);
  const skin = head.skinMard;
  const skinShadow = ["G7", "G13", "G17"].includes(skin) ? "G8" : "G13";
  const skinLight = ["G1", "G18"].includes(skin) ? "H1" : "G18";
  const hair = variant.hairColorMard;
  const hairShadow = hair === "H7" ? "H5" : hair === "F11" ? "G8" : "G17";
  const hairLight = hair === "H7" ? "M3" : hair === "F11" ? "G7" : "G9";

  // Stepped, face-shape-specific silhouette with outline, base, shadow and highlight.
  p.rect(left + s(2), faceTop, fw - s(4), fh, INK);
  p.rect(left, faceTop + s(3), fw, fh - s(7), INK);
  p.rect(left + s(1), faceTop + s(2), fw - s(2), fh - s(4), skin);
  p.rect(left + s(2), faceTop + s(1), fw - s(4), fh - s(2), skin);
  if (head.faceShape === "heart") { p.rect(left, faceTop + s(3), s(2), s(5), BG); p.rect(left + fw - s(2), faceTop + s(3), s(2), s(5), BG); }
  if (head.faceShape === "soft_square") { p.rect(left + s(1), faceTop + fh - s(3), s(2), s(2), skin); p.rect(left + fw - s(3), faceTop + fh - s(3), s(2), s(2), skin); }
  p.rect(left + fw - s(4), faceTop + s(8), s(3), fh - s(13), skinShadow);
  p.rect(left + s(3), faceTop + s(5), s(2), s(6), skinLight);

  drawHair(p, variant.hairStyle, hair, hairShadow, hairLight, left, faceTop, fw, fh, s);
  drawHeadwear(p, variant.headwear, left, faceTop, fw, s);

  const eyeY = faceTop + s(head.headAngle === "slight_down" ? 14 : 13);
  const eyeSpread = s(head.headAngle === "slight_side" ? 7 : 8);
  const leftEye = cx - eyeSpread, rightEye = cx + eyeSpread - (head.headAngle === "slight_side" ? s(2) : 0);
  drawBrows(p, head.browStyle, leftEye, rightEye, eyeY - s(3), s);
  drawEyes(p, head.eyeStyle, head.expression, leftEye, rightEye, eyeY, s);
  drawNose(p, head.noseStyle, cx + (head.headAngle === "slight_side" ? s(2) : 0), eyeY + s(3), skinShadow, s);
  drawMouth(p, head.expression, cx + (head.headAngle === "slight_side" ? s(2) : 0), eyeY + s(8), s, variant.makeup);
  drawCheeks(p, head.cheekDetail, variant.makeup, leftEye, rightEye, eyeY + s(4), s);
  drawAccessory(p, variant.accessory, left, faceTop, fw, eyeY, leftEye, rightEye, s);

  return { semanticId: `head:${type.code}:${presentation}`, category: "head", grid: p.grid, mask: p.mask };
}

function drawHair(p, style, base, shadow, highlight, x, y, width, height, s) {
  p.rect(x + s(1), y - s(2), width - s(2), s(7), base);
  p.rect(x - s(1), y + s(1), s(4), s(12), base); p.rect(x + width - s(3), y + s(1), s(4), s(12), shadow);
  p.rect(x + s(4), y - s(3), width - s(8), s(3), base); p.rect(x + s(5), y - s(2), s(7), s(2), highlight);
  if (/fringe|crop|shaggy|messy|curly|wavy/.test(style)) { p.rect(x + s(3), y + s(3), s(6), s(4), base); p.rect(x + s(11), y + s(2), s(7), s(5), shadow); p.rect(x + width - s(8), y + s(3), s(5), s(3), base); }
  if (/side_part|slick_back/.test(style)) p.line(x + s(5), y - s(1), x + width - s(4), y + s(4), shadow);
  if (/middle_part/.test(style)) { p.rect(x + Math.floor(width / 2) - s(1), y - s(2), s(2), s(4), BG); }
  if (/bun/.test(style)) { const bx = style === "double_bun" ? x + s(1) : x + width - s(8); p.rect(bx, y - s(7), s(7), s(6), base); p.rect(bx + s(2), y - s(8), s(4), s(2), highlight); if (style === "double_bun") p.rect(x + width - s(8), y - s(7), s(7), s(6), shadow); }
  if (/long|wave|ponytail|braided|half_up|shoulder/.test(style)) { p.rect(x - s(1), y + s(9), s(4), height - s(7), base); p.rect(x + width - s(3), y + s(9), s(4), height - s(7), shadow); }
  if (/ponytail|braided/.test(style)) { p.rect(x + width, y + s(8), s(4), s(12), shadow); p.rect(x + width + s(1), y + s(17), s(3), s(6), base); }
  if (/pixie|buzz|undercut|taper/.test(style)) { p.rect(x - s(1), y + s(10), s(4), s(7), BG); p.rect(x + width - s(3), y + s(10), s(4), s(7), BG); }
}

function drawHeadwear(p, style, x, y, width, s) {
  if (style === "none") return;
  if (style === "cap") { p.rect(x + s(2), y - s(5), width - s(5), s(4), "C12"); p.rect(x + Math.floor(width / 2), y - s(2), Math.floor(width / 2), s(2), "C7"); }
  else if (style === "bucket_hat") { p.rect(x + s(1), y - s(5), width - s(2), s(4), "B25"); p.rect(x - s(2), y - s(2), width + s(4), s(2), "B12"); }
  else if (style === "beanie") { p.rect(x + s(3), y - s(6), width - s(6), s(6), "D7"); p.rect(x + s(1), y - s(1), width - s(2), s(2), "D9"); }
  else if (style === "thin_headband") p.rect(x + s(1), y, width - s(2), s(2), "A23");
  else if (style === "hair_scarf") { p.rect(x + s(1), y, width - s(2), s(2), "E4"); p.rect(x + width - s(4), y + s(1), s(4), s(5), "E12"); }
}

function drawBrows(p, style, left, right, y, s) {
  const thickness = style === "thick" ? s(2) : 1;
  const lift = style === "high_arch" ? s(1) : 0;
  p.rect(left - s(2), y - lift, s(style === "short" ? 3 : 5), thickness, INK);
  p.rect(right - s(2), y - (style === "soft_arch" ? lift : 0), s(style === "short" ? 3 : 5), thickness, INK);
  if (style === "relaxed") { p.put(left - s(2), y - s(1), INK); p.put(right + s(2), y - s(1), INK); }
}

function drawEyes(p, style, expression, left, right, y, s) {
  const one = (x, wink) => {
    if (wink || style === "smiling" || style === "sleepy") { p.line(x - s(2), y, x + s(2), y, INK); if (style === "smiling") p.put(x, y + s(1), INK); }
    else if (style === "wide" || style === "round" || style === "bright") { p.rect(x - s(2), y - s(1), s(4), s(3), PAPER); p.rect(x, y, s(1), s(2), style === "bright" ? "C12" : INK); p.put(x, y - s(1), PAPER); }
    else if (style === "almond" || style === "soft") { p.line(x - s(2), y, x + s(2), y, INK); p.rect(x, y, s(1), s(2), INK); }
    else { p.rect(x - s(1), y, s(3), s(2), INK); }
  };
  one(left, expression === "wink"); one(right, false);
  if (style === "side_glance") { p.put(left + s(1), y, PAPER); p.put(right + s(1), y, PAPER); }
}

function drawNose(p, style, x, y, color, s) {
  if (style === "dot") p.put(x, y, color);
  else if (style === "two_pixel") p.rect(x, y, s(2), s(1), color);
  else if (style === "short_bridge") { p.line(x, y - s(2), x, y + s(1), color); p.put(x + s(1), y + s(1), color); }
  else if (style === "soft_angle") { p.line(x, y - s(1), x - s(1), y + s(1), color); p.put(x, y + s(1), color); }
  else { p.put(x, y, color); p.put(x - s(1), y + s(1), color); }
}

function drawMouth(p, expression, x, y, s, makeup) {
  const lip = makeup === "soft_lip" ? "E4" : INK;
  if (expression === "open_laugh" || expression === "bright_grin") { p.rect(x - s(4), y, s(8), s(4), INK); p.rect(x - s(3), y, s(6), s(1), PAPER); p.rect(x - s(2), y + s(3), s(4), s(1), "E4"); }
  else if (/smile|grin|wink/.test(expression)) { p.line(x - s(4), y, x - s(1), y + s(2), lip); p.line(x - s(1), y + s(2), x + s(4), y - s(1), lip); }
  else if (expression === "curious_side") p.line(x - s(2), y, x + s(4), y - s(1), lip);
  else if (expression === "focused_soft") p.line(x - s(3), y, x + s(3), y, lip);
  else p.line(x - s(3), y, x + s(3), y + s(1), lip);
}

function drawCheeks(p, detail, makeup, left, right, y, s) {
  if (detail === "soft_blush" || /blush/.test(makeup)) { p.rect(left - s(3), y, s(3), s(2), "E12"); p.rect(right + s(1), y, s(3), s(2), "E12"); }
  if (detail === "freckles" || makeup === "freckles") for (const x of [left - s(2), left, right, right + s(2)]) p.put(x, y, "G13");
  if (detail === "beauty_mark") p.put(right + s(2), y + s(1), "G8");
  if (detail === "under_eye_dot" || makeup === "under_eye_dot") p.put(right + s(1), y - s(1), "D7");
}

function drawAccessory(p, accessory, x, y, width, eyeY, leftEye, rightEye, s) {
  if (/glasses|frames/.test(accessory)) { p.frame(leftEye - s(3), eyeY - s(2), s(6), s(5), SOFT_INK); p.frame(rightEye - s(3), eyeY - s(2), s(6), s(5), SOFT_INK); p.line(leftEye + s(3), eyeY, rightEye - s(3), eyeY, SOFT_INK); }
  if (accessory === "headphones") { p.rect(x - s(2), y + s(8), s(4), s(9), SOFT_INK); p.rect(x + width - s(2), y + s(8), s(4), s(9), SOFT_INK); p.line(x, y + s(8), x + s(5), y, SOFT_INK); p.line(x + width, y + s(8), x + width - s(5), y, SOFT_INK); }
  if (/clip/.test(accessory)) p.rect(x + (accessory === "star_clip" ? width - s(7) : s(3)), y + s(3), s(4), s(2), "A8");
  if (/ear|hoop|stud/.test(accessory)) p.rect(x + width, eyeY + s(2), s(2), s(2), accessory === "gold_hoops" ? "A8" : "H9");
  if (accessory === "bandaid_cheek") p.rect(rightEye, eyeY + s(4), s(5), s(2), "A23");
  if (accessory === "nose_stud") p.put(Math.floor((leftEye + rightEye) / 2) + s(2), eyeY + s(3), "H9");
  if (accessory === "thin_headband") p.rect(x + s(1), y + s(1), width - s(2), s(2), "A23");
  if (accessory === "earbuds") { p.put(x + width, eyeY + s(2), PAPER); p.line(x + width, eyeY + s(3), x + width, eyeY + s(8), PAPER); }
}

function occupiedPixels(node, offsetX, offsetY) {
  const pixels = [];
  for (let y = 0; y < node.mask.length; y += 1) for (let x = 0; x < node.mask[y].length; x += 1) if (node.mask[y][x]) pixels.push([x + offsetX, y + offsetY]);
  return pixels;
}

function placeNode(target, node, box, semanticId, z) {
  const [x0, y0, x1, y1] = box;
  const width = x1 - x0, height = y1 - y0;
  invariant(node.grid.length <= height && node.grid[0].length <= width, `${semanticId} exceeds assigned box`);
  const offsetX = x0 + Math.floor((width - node.grid[0].length) / 2);
  const offsetY = y0 + Math.floor((height - node.grid.length) / 2);
  const pixels = occupiedPixels(node, offsetX, offsetY);
  for (const [x, y] of pixels) {
    invariant(x >= x0 && x < x1 && y >= y0 && y < y1, `${semanticId} escaped assigned box`);
    target[y][x] = node.grid[y - offsetY][x - offsetX];
  }
  return {
    semanticId,
    category: node.category,
    family: node.family,
    bounds: box,
    offset: [offsetX, offsetY],
    z,
    mardPalette: [...new Set(node.grid.flat().filter((code) => code !== BG))],
    pixelMask: node.mask,
    pixels,
  };
}

function boxIntersects([x, y], [x0, y0, x1, y1]) { return x >= x0 && x < x1 && y >= y0 && y < y1; }
function clearCells(left, right) {
  let minimum = Infinity;
  for (const [lx, ly] of left) for (const [rx, ry] of right) minimum = Math.min(minimum, Math.max(Math.abs(lx - rx), Math.abs(ly - ry)) - 1);
  return minimum;
}

function connectedArea(pixels) {
  const remaining = new Set(pixels.map(([x, y]) => `${x},${y}`));
  let largest = 0;
  while (remaining.size) {
    const first = remaining.values().next().value; remaining.delete(first); const queue = [first]; let count = 0;
    while (queue.length) { const item = queue.pop(); count += 1; const [x, y] = item.split(",").map(Number); for (const [nx, ny] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) { const key = `${nx},${ny}`; if (remaining.delete(key)) queue.push(key); } }
    largest = Math.max(largest, count);
  }
  return largest;
}

function buildScene(type, presentation, mode) {
  const g = geometry[mode];
  const matrix = makeMatrix(g.size);
  const nodes = [];
  const head = drawHead(type, presentation, mode);
  nodes.push(placeNode(matrix, head, g.headBox, head.semanticId, 1));
  type.elements.forEach((id, index) => {
    const symbol = drawSymbol(id, mode, [type.accentMard[index % type.accentMard.length], type.accentMard[(index + 1) % type.accentMard.length]]);
    const node = placeNode(matrix, symbol, g.slots[index].box, id, index + 2);
    node.slot = slots[index];
    nodes.push(node);
  });
  validateScene(type.code, presentation, mode, matrix, nodes);
  return { matrix, nodes };
}

const readabilityReport = [];
function validateScene(code, presentation, mode, matrix, nodes) {
  const g = geometry[mode];
  invariant(matrix.length === g.size && matrix.every((row) => row.length === g.size), `${code} ${mode} matrix dimensions`);
  invariant(matrix.flat().every((cell) => palette[cell]), `${code} ${mode} has non-MARD cell`);
  const head = nodes[0];
  for (const pixel of head.pixels) invariant(boxIntersects(pixel, g.headBox), `${code} head outside headBox`);
  for (const symbol of nodes.slice(1)) {
    invariant(symbol.pixels.every((pixel) => !boxIntersects(pixel, g.halo)), `${code} ${symbol.semanticId} entered forbidden halo`);
    invariant(clearCells(head.pixels, symbol.pixels) >= g.gap, `${code} ${symbol.semanticId} lacks ${g.gap} clear ${mode} cells from head`);
    const xs = symbol.pixels.map(([x]) => x), ys = symbol.pixels.map(([, y]) => y);
    const footprint = [Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1];
    const area = symbol.pixels.length, connected = connectedArea(symbol.pixels);
    const minimumArea = mode === "portrait" ? 18 : 7;
    invariant(area >= minimumArea, `${code} ${symbol.semanticId} collapsed to ${area} active pixels`);
    invariant(footprint[0] >= (mode === "portrait" ? 8 : 5) && footprint[1] >= (mode === "portrait" ? 8 : 5), `${code} ${symbol.semanticId} footprint too small`);
    invariant(connected >= Math.max(4, Math.floor(minimumArea / 2)), `${code} ${symbol.semanticId} connected area too small`);
    readabilityReport.push({ code, presentation, mode, semanticId: symbol.semanticId, activePixels: area, connectedArea: connected, footprint, density: area / (footprint[0] * footprint[1]) });
  }
  for (let left = 1; left < nodes.length; left += 1) for (let right = left + 1; right < nodes.length; right += 1) invariant(clearCells(nodes[left].pixels, nodes[right].pixels) >= g.gap, `${code} ${nodes[left].semanticId}/${nodes[right].semanticId} lack separation`);
}

function countsFor(matrix) {
  const counts = {};
  for (const code of matrix.flat()) counts[code] = (counts[code] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

function rawPixels(matrix, scale, gridLines = false) {
  const logicalSize = matrix.length;
  const width = logicalSize * scale;
  const buffer = Buffer.alloc(width * width * 3);
  for (let gy = 0; gy < logicalSize; gy += 1) for (let gx = 0; gx < logicalSize; gx += 1) {
    const rgb = palette[matrix[gy][gx]].slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16));
    for (let py = 0; py < scale; py += 1) for (let px = 0; px < scale; px += 1) {
      const color = gridLines && (px === 0 || py === 0) ? palette.H5.slice(1).match(/../g).map((hex) => Number.parseInt(hex, 16)) : rgb;
      const offset = (((gy * scale + py) * width) + gx * scale + px) * 3;
      buffer[offset] = color[0]; buffer[offset + 1] = color[1]; buffer[offset + 2] = color[2];
    }
  }
  return { buffer, width };
}

async function writePng(matrix, target, scale, gridLines = false) {
  const { buffer, width } = rawPixels(matrix, scale, gridLines);
  await mkdir(dirname(target), { recursive: true });
  await sharp(buffer, { raw: { width, height: width, channels: 3 } }).png().toFile(target);
}

const entries = [];
const portraitMasters = [];
const perlerMasters = [];
for (const type of spec.types) for (const presentation of presentations) {
  const portrait = buildScene(type, presentation, "portrait");
  const perler = buildScene(type, presentation, "perler");
  const basename = `${type.code.toLowerCase()}-${presentation}`;
  const portraitPath = `private-assets/results/v3/portraits/${basename}.png`;
  const portraitMasterPath = `src/content/portraits/v3/${basename}.json`;
  const perlerPath = `private-assets/results/v3/perler/preview/${basename}.png`;
  const perlerPrintPath = `private-assets/results/v3/perler/pattern/${basename}.png`;
  const perlerJsonPath = `src/content/perler/v3/${basename}.json`;
  await writePng(portrait.matrix, join(root, portraitPath), geometry.portrait.previewScale);
  await writePng(perler.matrix, join(root, perlerPath), geometry.perler.previewScale);
  await writePng(perler.matrix, join(root, perlerPrintPath), geometry.perler.previewScale, true);
  await mkdir(dirname(join(root, portraitMasterPath)), { recursive: true });
  await writeFile(join(root, portraitMasterPath), `${JSON.stringify({ code: type.code, presentation, width: 96, height: 96, backgroundMardCode: BG, matrix: portrait.matrix, nodes: portrait.nodes, portraitVersion: spec.version }, null, 2)}\n`);
  const colorCounts = countsFor(perler.matrix);
  const legend = Object.entries(colorCounts).map(([mardCode, beadCount]) => ({ mardCode, hex: palette[mardCode], beadCount }));
  await mkdir(dirname(join(root, perlerJsonPath)), { recursive: true });
  await writeFile(join(root, perlerJsonPath), `${JSON.stringify({ code: type.code, presentation, width: 64, height: 64, backgroundMardCode: BG, matrix: perler.matrix, nodes: perler.nodes, semanticElementIds: type.elements, colorCounts, legend, totalBeads: 4096, backgroundBeadCount: colorCounts[BG], nonBackgroundBeadCount: 4096 - colorCounts[BG], portraitVersion: spec.version }, null, 2)}\n`);
  entries.push({
    code: type.code, name_zh: type.zhName, name_en: type.enName, presentation,
    semantic_elements: type.elements,
    portrait: { logical_grid: "96x96", output_size: "960x960", format: "png", background_mard_code: BG, filename: `${basename}.png`, repo_path: portraitPath, master_repo_path: portraitMasterPath, status: "generated-production-candidate-v3" },
    perler: { grid: "64x64", clean_png_filename: `${basename}.png`, printable_png_filename: `${basename}.png`, json_filename: `${basename}.json`, clean_png_repo_path: perlerPath, printable_png_repo_path: perlerPrintPath, json_repo_path: perlerJsonPath, status: "generated-production-candidate-v3" },
  });
  portraitMasters.push({ code: type.code, presentation, matrix: portrait.matrix, head: portrait.nodes[0] });
  perlerMasters.push({ code: type.code, presentation, matrix: perler.matrix, head: perler.nodes[0] });
}

const manifest = { project: "ROAMTYPE", version: "asset-production-manifest-v3", source_spec: spec.version, source_registry: registry.version, summary: { personality_types: 81, presentations_per_type: 2, portrait_assets: 162, portrait_master_matrices: 162, perler_clean_png_assets: 162, perler_printable_png_assets: 162, perler_json_assets: 162 }, entries };
await writeFile(join(restricted, "asset-production-manifest-v3.json"), `${JSON.stringify(manifest, null, 2)}\n`);

function matrixHash(matrix) { return createHash("sha256").update(JSON.stringify(matrix)).digest("hex"); }
function cropForNode(matrix, node) { const [x0, y0, x1, y1] = node.bounds; return matrix.slice(y0, y1).map((row) => row.slice(x0, x1)); }
for (const [label, masters] of [["portrait", portraitMasters], ["perler", perlerMasters]]) invariant(new Set(masters.map(({ matrix }) => matrixHash(matrix))).size === 162, `${label} masters are not all unique`);
for (const masters of [portraitMasters, perlerMasters]) for (const presentation of presentations) invariant(new Set(masters.filter((entry) => entry.presentation === presentation).map((entry) => matrixHash(cropForNode(entry.matrix, entry.head)))).size === 81, `${masters[0].matrix.length}px ${presentation} heads are not unique`);

function similarityAudit(masters) {
  const pairs = [];
  for (const presentation of presentations) {
    const candidates = masters.filter((entry) => entry.presentation === presentation);
    for (let left = 0; left < candidates.length; left += 1) for (let right = left + 1; right < candidates.length; right += 1) {
      const a = candidates[left], b = candidates[right]; let equal = 0;
      for (let y = 0; y < a.matrix.length; y += 1) for (let x = 0; x < a.matrix.length; x += 1) if (a.matrix[y][x] === b.matrix[y][x]) equal += 1;
      pairs.push({ presentation, codes: [a.code, b.code], matrixSimilarity: Number((equal / (a.matrix.length ** 2)).toFixed(4)) });
    }
  }
  return pairs.sort((a, b) => b.matrixSimilarity - a.matrixSimilarity);
}
const portraitPairs = similarityAudit(portraitMasters), perlerPairs = similarityAudit(perlerMasters);

if (process.argv.includes("--contact-sheets")) {
  const reviewDir = join(tmpdir(), "roamtype-square-v3-review"); await mkdir(reviewDir, { recursive: true });
  for (const presentation of presentations) for (const kind of ["portrait", "perler"]) {
    const composites = [];
    for (const [index, type] of spec.types.entries()) {
      const path = kind === "portrait" ? join(root, `private-assets/results/v3/portraits/${type.code.toLowerCase()}-${presentation}.png`) : join(root, `private-assets/results/v3/perler/preview/${type.code.toLowerCase()}-${presentation}.png`);
      const image = await sharp(path).resize(112, 112, { kernel: "nearest" }).toBuffer(); const left = (index % 9) * 128 + 8, top = Math.floor(index / 9) * 138 + 4;
      composites.push({ input: image, left, top }); composites.push({ input: Buffer.from(`<svg width="128" height="24"><text x="64" y="17" text-anchor="middle" font-family="monospace" font-size="13">${type.code}</text></svg>`), left: (index % 9) * 128, top: top + 113 });
    }
    await sharp({ create: { width: 1152, height: 1242, channels: 3, background: palette[BG] } }).composite(composites).png().toFile(join(reviewDir, `${kind}-${presentation}.png`));
  }
  console.log(`Contact sheets: ${reviewDir}`);
}

const sparse = readabilityReport.filter(({ density }) => density < 0.12);
const dense = readabilityReport.filter(({ density }) => density > 0.78);
const suspicious = [...portraitPairs.filter(({ matrixSimilarity }) => matrixSimilarity >= 0.9), ...perlerPairs.filter(({ matrixSimilarity }) => matrixSimilarity >= 0.9)];
console.log(JSON.stringify({ types: spec.types.length, registryElements: Object.keys(registry.elements).length, entries: entries.length, outputs: { portraits: 162, portraitMasters: 162, perlerClean: 162, perlerPrintable: 162, perlerJson: 162 }, readability: { samples: readabilityReport.length, sparse: sparse.length, overlyDense: dense.length, minimumActivePixels: Math.min(...readabilityReport.map(({ activePixels }) => activePixels)), minimumConnectedArea: Math.min(...readabilityReport.map(({ connectedArea: area }) => area)) }, diversity: { uniquePortraits: new Set(portraitMasters.map(({ matrix }) => matrixHash(matrix))).size, uniquePerler: new Set(perlerMasters.map(({ matrix }) => matrixHash(matrix))).size, portraitTop20: portraitPairs.slice(0, 20), perlerTop20: perlerPairs.slice(0, 20), suspiciousAtOrAbove90Percent: suspicious.length } }, null, 2));
