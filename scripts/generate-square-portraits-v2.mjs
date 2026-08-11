import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const specPath = join(root, "src/content/results/restricted/square-portrait-spec-v2.json");
const spec = JSON.parse(await readFile(specPath, "utf8"));
const palette = spec.mardPaletteSubset;
const BG = spec.beadSystem.backgroundCode;
const INK = "H7";
const WHITE = "H1";
const NEUTRAL = "H5";
const outputScale = 16;
const presentations = ["masculine", "feminine"];

const elementIds = [...new Set(spec.types.flatMap(({ elements }) => elements))].sort();

function categoryFor(id) {
  const rules = [
    ["calendar", /calendar|deadline|weekend|reschedule/],
    ["clock", /clock|timer|metronome|wristwatch|warmup_meter/],
    ["chat", /chat|speech|message|bubble|whisper|three_dots|reaction|conversation|topic/],
    ["people", /people|friend|group|crowd|two_people|handshake|invite|plus_one|tap_to_join/],
    ["hand", /hand|palms|waving/],
    ["route", /route|path|trail|detour|waypoint|compass|map|pin|location|arrival|floor_map|venue|squiggle/],
    ["arrow", /arrow|refresh|shuffle|swap|switch|reroute|plot_twist/],
    ["document", /note|paper|clipboard|checklist|itinerary|boarding_pass|ticket|spreadsheet|task_board|scroll|screenshot|name_badge|qr_card|shared_doc|poll|vote|pencil|plan_b_card|timeline/],
    ["book", /book|bookmark/],
    ["folder", /folder|archive|save_folder/],
    ["tech", /phone|wifi|browser|keyboard|notification|satellite|radio|walkie|controller|camera|cable|shortcut|automation|flowchart|connector|dual_task|tab_stack/],
    ["audio", /headphone|earbud|microphone|megaphone|small_mic|music|sound|volume|mute|bell|ear|signal|wave/],
    ["tool", /tool|wrench|gear|glove|tape|spark_plug|first_aid/],
    ["bag", /bag|backpack|suitcase|box|crate/],
    ["drink", /cup|mug|bottle|tea|coffee/],
    ["food", /plate|fork|spoon|snack|brunch|food_stall|dinner_table/],
    ["weather", /sun|moon|cloud|storm|umbrella|lightning|flame|fire|rain/],
    ["furniture", /seat|chair|couch|bench|cushion|blanket|window|door|curtain|lamp|warm_light/],
    ["heart", /heart|smile|soft_landing|breath/],
    ["star", /star|spark|confetti|spotlight|party|medal/],
    ["shield", /shield|safety_net|anchor/],
    ["shoe", /shoe|sneaker|surfboard/],
    ["nature", /plant|tree|picnic|city_lights|gallery|mirror|stacked_stones/],
    ["wearable", /scarf/],
    ["sign", /sign|alert|exclamation|checkmark|pause|play|reset|toggle|keycard|key|battery|dice|cards|puzzle|mask|eye|radar|rating|open_slot|options|swatch|chain|simple_pin|binocular|decoder|magnifier/],
  ];
  return rules.find(([, pattern]) => pattern.test(id))?.[0] ?? null;
}

export const SYMBOL_REGISTRY = Object.freeze(
  Object.fromEntries(elementIds.map((id) => [id, categoryFor(id)])),
);

const unresolved = Object.entries(SYMBOL_REGISTRY).filter(([, category]) => category === null);
if (unresolved.length) throw new Error(`Unresolved symbol IDs: ${unresolved.map(([id]) => id).join(", ")}`);

const matrix = () => Array.from({ length: 48 }, () => Array(48).fill(BG));
const put = (grid, x, y, code) => {
  if (x >= 0 && x < 48 && y >= 0 && y < 48) grid[y][x] = code;
};
const rect = (grid, x, y, width, height, code) => {
  for (let row = y; row < y + height; row += 1) {
    for (let column = x; column < x + width; column += 1) put(grid, column, row, code);
  }
};
const line = (grid, x0, y0, x1, y1, code) => {
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let error = dx + dy;
  while (true) {
    put(grid, x0, y0, code);
    if (x0 === x1 && y0 === y1) break;
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x0 += sx; }
    if (twice <= dx) { error += dx; y0 += sy; }
  }
};
const frame = (grid, x, y, width, height, code) => {
  rect(grid, x, y, width, 1, code); rect(grid, x, y + height - 1, width, 1, code);
  rect(grid, x, y, 1, height, code); rect(grid, x + width - 1, y, 1, height, code);
};
const hash = (value) => Number.parseInt(createHash("sha256").update(value).digest("hex").slice(0, 8), 16);

function renderSymbol(grid, id, box, accent) {
  const category = SYMBOL_REGISTRY[id];
  const [bx, by] = box;
  const x = bx + 2, y = by + 2;
  const accent2 = spec.types.flatMap(({ accentMard }) => accentMard).includes(accent) ? accent : NEUTRAL;
  const variant = hash(id) % 4;
  const dot = (dx, dy, color = accent2) => put(grid, x + dx, y + dy, color);
  const smallFrame = (color = INK) => frame(grid, x + 1, y + 1, 8, 8, color);

  if (category === "calendar") {
    smallFrame(); rect(grid, x + 2, y + 3, 6, 1, accent2); rect(grid, x + 3 + variant % 3, y + 5, 2, 2, accent2);
  } else if (category === "clock") {
    rect(grid, x + 3, y, 4, 1, INK); rect(grid, x + 1, y + 2, 8, 6, INK); rect(grid, x + 2, y + 1, 6, 8, INK); rect(grid, x + 2, y + 2, 6, 6, BG); line(grid, x + 5, y + 5, x + 5, y + 2, accent2); line(grid, x + 5, y + 5, x + 7, y + 6, accent2);
  } else if (category === "chat") {
    frame(grid, x + 1, y + 1, 8, 6, INK); line(grid, x + 3, y + 7, x + 2, y + 9, INK); for (let i = 0; i < 3; i += 1) dot(3 + i * 2, 4, i === variant % 3 ? accent2 : INK);
  } else if (category === "people") {
    rect(grid, x + 1, y + 2, 3, 3, accent2); rect(grid, x + 6, y + 1, 3, 3, INK); rect(grid, x, y + 6, 5, 3, accent2); rect(grid, x + 5, y + 5, 5, 4, INK); dot(5, 7, WHITE);
  } else if (category === "hand") {
    rect(grid, x + 3, y + 4, 5, 5, accent2); for (let i = 0; i < 4; i += 1) rect(grid, x + 2 + i * 2, y + (i + variant) % 2, 1, 5, accent2); rect(grid, x + 1, y + 5, 3, 2, accent2);
  } else if (category === "route") {
    const points = [[1,8],[2,6],[4,6],[5,3],[8,2]]; for (let i = 1; i < points.length; i += 1) line(grid, x + points[i-1][0], y + points[i-1][1], x + points[i][0], y + points[i][1], i % 2 ? accent2 : INK); rect(grid, x + 7, y + 1, 3, 3, INK); dot(8,2,BG);
  } else if (category === "arrow") {
    line(grid, x + 1, y + 7, x + 7, y + 2 + variant, accent2); line(grid, x + 7, y + 2 + variant, x + 5, y + 2 + variant, INK); line(grid, x + 7, y + 2 + variant, x + 7, y + 4 + variant, INK); if (/shuffle|swap|refresh|switch/.test(id)) line(grid, x + 2, y + 2, x + 8, y + 7, INK);
  } else if (category === "document") {
    frame(grid, x + 2, y, 6, 10, INK); rect(grid, x + 3, y + 2, 4, 2, accent2); for (let i = 0; i < 3; i += 1) line(grid, x + 3, y + 6 + i, x + 6 + (i === variant ? 1 : 0), y + 6 + i, INK);
  } else if (category === "book") {
    frame(grid, x, y + 1, 5, 8, INK); frame(grid, x + 5, y + 1, 5, 8, INK); line(grid, x + 5, y + 2, x + 5, y + 9, accent2);
  } else if (category === "folder") {
    rect(grid, x + 1, y + 3, 8, 6, accent2); rect(grid, x + 2, y + 1, 4, 3, accent2); frame(grid, x + 1, y + 3, 8, 6, INK);
  } else if (category === "tech") {
    frame(grid, x + 2, y, 6, 10, INK); rect(grid, x + 3, y + 2, 4, 5, accent2); dot(5,8,WHITE); if (/wifi|signal|satellite/.test(id)) { line(grid,x+1,y+3,x+5,y,accent2); line(grid,x+9,y+3,x+5,y,accent2); }
  } else if (category === "audio") {
    rect(grid, x + 1, y + 4, 2, 5, accent2); rect(grid, x + 7, y + 4, 2, 5, accent2); line(grid, x + 2, y + 4, x + 3, y + 1, INK); line(grid, x + 3, y + 1, x + 7, y + 1, INK); line(grid, x + 7, y + 1, x + 8, y + 4, INK); if (/wave|sound|music/.test(id)) { line(grid,x+4,y+4,x+4,y+7,accent2); line(grid,x+6,y+3,x+6,y+8,accent2); }
  } else if (category === "tool") {
    line(grid, x + 2, y + 8, x + 8, y + 2, accent2); rect(grid, x + 1, y + 7, 3, 3, INK); rect(grid, x + 7, y + 1, 3, 2, INK); dot(8,3,INK);
  } else if (category === "bag") {
    frame(grid, x + 1, y + 3, 8, 7, INK); rect(grid, x + 2, y + 4, 6, 5, accent2); frame(grid, x + 3, y, 4, 4, INK); dot(5,6,WHITE);
  } else if (category === "drink") {
    frame(grid, x + 2, y + 2, 6, 7, INK); rect(grid, x + 3, y + 4, 4, 4, accent2); frame(grid, x + 8, y + 4, 2, 4, INK); line(grid, x + 4, y + 1, x + 5, y, INK);
  } else if (category === "food") {
    rect(grid, x + 1, y + 3, 8, 6, INK); rect(grid, x + 2, y + 4, 6, 4, BG); rect(grid, x + 3, y + 5, 4, 2, accent2); line(grid,x+1,y+9,x+9,y+9,INK);
  } else if (category === "weather") {
    rect(grid, x + 3, y + 3, 5, 5, accent2); for (const [dx,dy] of [[5,0],[5,9],[0,5],[9,5],[2,2],[8,2],[2,8],[8,8]]) dot(dx,dy,INK); if (/cloud|rain|umbrella/.test(id)) { rect(grid,x+1,y+5,8,3,accent2); rect(grid,x+3,y+3,4,4,accent2); line(grid,x+5,y+7,x+5,y+10,INK); }
  } else if (category === "furniture") {
    rect(grid, x + 1, y + 4,8,4,accent2); frame(grid,x+1,y+2,8,6,INK); rect(grid,x+2,y+8,1,2,INK); rect(grid,x+7,y+8,1,2,INK);
  } else if (category === "heart") {
    rect(grid,x+2,y+2,3,3,accent2);rect(grid,x+5,y+2,3,3,accent2);rect(grid,x+1,y+4,8,2,accent2);rect(grid,x+3,y+6,4,2,accent2);rect(grid,x+4,y+8,2,1,accent2);
  } else if (category === "star") {
    dot(5,0,accent2);rect(grid,x+4,y+2,3,6,accent2);rect(grid,x+2,y+4,7,3,accent2);dot(1,5,INK);dot(9,5,INK);dot(5,9,INK);
  } else if (category === "shield") {
    rect(grid,x+2,y+1,6,2,INK);rect(grid,x+1,y+2,8,4,accent2);rect(grid,x+2,y+6,6,2,accent2);rect(grid,x+4,y+8,2,2,INK);
  } else if (category === "shoe") {
    rect(grid,x+1,y+5,6,3,accent2);rect(grid,x+5,y+3,3,4,accent2);rect(grid,x+1,y+8,9,2,INK);dot(7,5,WHITE);
  } else if (category === "nature") {
    rect(grid,x+4,y+5,2,5,INK);rect(grid,x+1,y+2,5,5,accent2);rect(grid,x+5,y+1,4,6,accent2);dot(4,3,WHITE);
  } else if (category === "wearable") {
    rect(grid,x+2,y+1,6,3,accent2);rect(grid,x+4,y+4,3,6,accent2);rect(grid,x+2,y+8,3,2,accent2);line(grid,x+2,y+4,x+8,y+4,INK);
  } else if (category === "sign") {
    frame(grid,x+1,y+1,8,8,INK);rect(grid,x+3,y+3,4,4,accent2);if (/check/.test(id)){line(grid,x+3,y+5,x+5,y+7,WHITE);line(grid,x+5,y+7,x+8,y+3,WHITE);}else{dot(5,5,WHITE)}
  }
}

function renderHair(grid, style, color, x, y) {
  rect(grid, x + 2, y, 16, 3, color); rect(grid, x, y + 2, 3, 9, color); rect(grid, x + 17, y + 2, 3, 9, color);
  const add = (dx, dy, w, h) => rect(grid, x + dx, y + dy, w, h, color);
  if (/bun/.test(style)) add(style === "double_bun" ? 0 : 13, -3, style === "double_bun" ? 4 : 6, 4);
  if (style === "double_bun") add(16, -3, 4, 4);
  if (/long|wave|ponytail|braided|half_up|shoulder/.test(style)) { add(0, 8, 3, 9); add(17, 8, 3, 9); }
  if (/ponytail|braided/.test(style)) add(19, 6, 3, 10);
  if (/curly|messy|shaggy|wavy/.test(style)) { add(3, -1, 4, 2); add(10, -2, 5, 3); add(17, 1, 2, 4); }
  if (/pixie|buzz|undercut|taper/.test(style)) { rect(grid,x,y+8,3,5,BG); rect(grid,x+17,y+8,3,5,BG); }
  if (/side_part|slick_back/.test(style)) line(grid,x+5,y,x+16,y+4,color);
  if (/middle_part/.test(style)) { put(grid,x+9,y,BG); put(grid,x+10,y,BG); }
}

function renderFace(grid, head, presentation) {
  const variant = head[presentation];
  const x = head.headAngle === "slight_side" ? 15 : 14;
  const y = head.headAngle === "slight_down" ? 15 : 14;
  rect(grid, x + 2, y + 1, 16, 19, INK);
  rect(grid, x + 1, y + 4, 18, 13, INK);
  rect(grid, x + 3, y + 3, 14, 15, head.skinMard);
  rect(grid, x + 2, y + 6, 16, 9, head.skinMard);
  renderHair(grid, variant.hairStyle, variant.hairColorMard, x, y);

  const eyeY = y + (head.headAngle === "slight_down" ? 10 : 9);
  const leftEye = head.headAngle === "slight_side" ? x + 8 : x + 6;
  const rightEye = head.headAngle === "slight_side" ? x + 14 : x + 13;
  const eye = (eyeX, style, wink = false) => {
    if (wink || style === "smiling" || style === "sleepy") line(grid, eyeX - 1, eyeY, eyeX + 1, eyeY, INK);
    else if (style === "wide" || style === "round") { rect(grid, eyeX - 1, eyeY - 1, 3, 3, WHITE); put(grid, eyeX, eyeY, INK); }
    else { rect(grid, eyeX, eyeY, style === "almond" ? 2 : 1, 2, INK); }
  };
  eye(leftEye, head.eyeStyle, head.expression === "wink"); eye(rightEye, head.eyeStyle);
  if (head.eyeStyle === "side_glance") { put(grid,leftEye + 1,eyeY,INK); put(grid,rightEye + 1,eyeY,INK); }

  const mouthY = y + 14;
  if (/open_laugh|bright_grin/.test(head.expression)) { rect(grid,x+7,mouthY,7,3,INK); rect(grid,x+8,mouthY,5,1,WHITE); }
  else if (/smile|grin|wink/.test(head.expression)) { line(grid,x+7,mouthY,x+9,mouthY+1,INK); line(grid,x+9,mouthY+1,x+13,mouthY-1,INK); }
  else if (head.expression === "curious_side") line(grid,x+9,mouthY,x+13,mouthY,INK);
  else if (head.expression === "focused_soft") line(grid,x+8,mouthY,x+12,mouthY,INK);
  else { line(grid,x+8,mouthY,x+12,mouthY+1,INK); }

  const accessory = variant.accessory;
  if (/glasses|frames/.test(accessory)) { frame(grid,leftEye-2,eyeY-2,5,5,NEUTRAL); frame(grid,rightEye-2,eyeY-2,5,5,NEUTRAL); line(grid,leftEye+2,eyeY,rightEye-2,eyeY,NEUTRAL); }
  if (accessory === "headphones") { rect(grid,x-1,y+7,3,8,NEUTRAL); rect(grid,x+18,y+7,3,8,NEUTRAL); line(grid,x,y+7,x+4,y+1,NEUTRAL); line(grid,x+19,y+7,x+15,y+1,NEUTRAL); }
  if (/clip/.test(accessory)) rect(grid,x + (accessory === "star_clip" ? 15 : 3),y+3,3,2,"A8");
  if (/ear|hoop|stud/.test(accessory)) put(grid,x+19,y+11,accessory === "gold_hoops" ? "A8" : "H9");
  if (accessory === "bandaid_cheek") rect(grid,x+13,y+12,3,1,"A23");
  if (accessory === "nose_stud") put(grid,x+11,y+11,"H9");
  if (accessory === "thin_headband") line(grid,x+2,y+3,x+17,y+3,"A23");
  if (accessory === "earbuds") { put(grid,x+19,y+11,WHITE); line(grid,x+19,y+12,x+19,y+16,WHITE); }
  if (accessory === "freckles" || variant.makeup === "freckles") { put(grid,x+5,y+12,"G13"); put(grid,x+15,y+12,"G13"); }
  if (/blush/.test(variant.makeup)) { put(grid,x+5,y+13,"E12"); put(grid,x+15,y+13,"E12"); }
  if (variant.makeup === "soft_lip") line(grid,x+8,mouthY+1,x+13,mouthY,"E4");
  if (/liner/.test(variant.makeup)) { put(grid,leftEye-2,eyeY,INK); put(grid,rightEye+2,eyeY,INK); }
  if (variant.makeup === "under_eye_dot") put(grid,rightEye+1,eyeY+2,"D7");
}

function countColors(grid) {
  const counts = {};
  for (const code of grid.flat()) counts[code] = (counts[code] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

function rawPixels(grid, scale, withGrid = false) {
  const width = 48 * scale;
  const buffer = Buffer.alloc(width * width * 3);
  for (let gy = 0; gy < 48; gy += 1) for (let gx = 0; gx < 48; gx += 1) {
    const hex = palette[grid[gy][gx]];
    const rgb = [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16));
    for (let py = 0; py < scale; py += 1) for (let px = 0; px < scale; px += 1) {
      const gridLine = withGrid && (px === 0 || py === 0);
      const color = gridLine ? [72, 70, 78] : rgb;
      const index = (((gy * scale + py) * width) + gx * scale + px) * 3;
      buffer[index] = color[0]; buffer[index + 1] = color[1]; buffer[index + 2] = color[2];
    }
  }
  return { buffer, width };
}

async function writePng(grid, target, withGrid = false) {
  const { buffer, width } = rawPixels(grid, outputScale, withGrid);
  await mkdir(dirname(target), { recursive: true });
  await sharp(buffer, { raw: { width, height: width, channels: 3 } }).png().toFile(target);
}

function buildMatrix(type, presentation) {
  const grid = matrix();
  spec.renderContract.surroundingSlots.forEach((slot, index) => {
    renderSymbol(grid, type.elements[index], slot.box, type.accentMard[index % type.accentMard.length]);
  });
  renderFace(grid, type.head, presentation);
  return grid;
}

const entries = [];
const matrices = [];
for (const type of spec.types) {
  for (const presentation of presentations) {
    const grid = buildMatrix(type, presentation);
    const basename = `${type.code.toLowerCase()}-${presentation}`;
    const portraitPath = `private-assets/results/v2/portraits/${basename}.png`;
    const perlerPngPath = `private-assets/results/v2/perler/${basename}-perler.png`;
    const perlerJsonPath = `src/content/perler/v2/${basename}-perler.json`;
    const counts = countColors(grid);
    const legend = Object.entries(counts).map(([mardCode, beadCount]) => ({ mardCode, hex: palette[mardCode], beadCount }));
    await writePng(grid, join(root, portraitPath));
    await writePng(grid, join(root, perlerPngPath), true);
    await mkdir(dirname(join(root, perlerJsonPath)), { recursive: true });
    await writeFile(join(root, perlerJsonPath), `${JSON.stringify({
      code: type.code,
      presentation,
      width: 48,
      height: 48,
      backgroundMardCode: BG,
      matrix: grid,
      colorCounts: counts,
      legend,
      portraitVersion: spec.version,
    }, null, 2)}\n`);
    matrices.push({ code: type.code, presentation, grid });
    entries.push({
      code: type.code,
      name_zh: type.zhName,
      name_en: type.enName,
      presentation,
      portrait: { logical_grid: "48x48", output_size: "768x768", format: "png", background_mard_code: BG, filename: `${basename}.png`, repo_path: portraitPath, status: "generated-production-candidate-v2" },
      perler: { grid: "48x48", png_filename: `${basename}-perler.png`, json_filename: `${basename}-perler.json`, png_repo_path: perlerPngPath, json_repo_path: perlerJsonPath, status: "generated-production-candidate-v2" },
    });
  }
}

const manifest = {
  project: "ROAMTYPE",
  version: "asset-production-manifest-v2",
  source_spec: spec.version,
  summary: { personality_types: 81, presentations_per_type: 2, portrait_assets: 162, perler_png_assets: 162, perler_json_assets: 162 },
  entries,
};
await writeFile(join(root, "src/content/results/restricted/asset-production-manifest-v2.json"), `${JSON.stringify(manifest, null, 2)}\n`);

if (process.argv.includes("--contact-sheets")) {
  const reviewDir = join(tmpdir(), "roamtype-square-v2-review");
  await mkdir(reviewDir, { recursive: true });
  for (const presentation of presentations) {
    const composites = [];
    for (const [index, type] of spec.types.entries()) {
      const image = await sharp(join(root, `private-assets/results/v2/portraits/${type.code.toLowerCase()}-${presentation}.png`)).resize(96, 96, { kernel: "nearest" }).toBuffer();
      const left = (index % 9) * 116 + 10, top = Math.floor(index / 9) * 126 + 5;
      composites.push({ input: image, left, top });
      composites.push({ input: Buffer.from(`<svg width="116" height="24"><text x="58" y="17" text-anchor="middle" font-family="monospace" font-size="13">${type.code}</text></svg>`), left: (index % 9) * 116, top: top + 98 });
    }
    await sharp({ create: { width: 1044, height: 1134, channels: 3, background: palette[BG] } }).composite(composites).png().toFile(join(reviewDir, `${presentation}.png`));
  }
  console.log(`Contact sheets: ${reviewDir}`);
}

const exact = new Set(matrices.map(({ grid }) => createHash("sha256").update(JSON.stringify(grid)).digest("hex")));
const similarityPairs = [];
for (const presentation of presentations) {
  const candidates = matrices.filter((entry) => entry.presentation === presentation);
  for (let left = 0; left < candidates.length; left += 1) for (let right = left + 1; right < candidates.length; right += 1) {
    let equal = 0;
    for (let y = 0; y < 48; y += 1) for (let x = 0; x < 48; x += 1) {
      if (candidates[left].grid[y][x] === candidates[right].grid[y][x]) equal += 1;
    }
    similarityPairs.push({
      presentation,
      codes: [candidates[left].code, candidates[right].code],
      matrixSimilarity: equal / 2304,
    });
  }
}
similarityPairs.sort((left, right) => right.matrixSimilarity - left.matrixSimilarity);
const suspiciousNearDuplicates = similarityPairs.filter(({ matrixSimilarity }) => matrixSimilarity >= 0.9);
console.log(JSON.stringify({
  types: spec.types.length,
  symbols: elementIds.length,
  entries: entries.length,
  uniqueMatrices: exact.size,
  maximumSamePresentationMatrixSimilarity: similarityPairs[0],
  suspiciousNearDuplicates: suspiciousNearDuplicates.length,
}, null, 2));
