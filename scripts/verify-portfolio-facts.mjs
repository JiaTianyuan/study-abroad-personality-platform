import { readFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  const path = join(root, relativePath);
  if (!existsSync(path)) throw new Error(`Missing source: ${relativePath}`);
  return readFileSync(path, "utf8");
}

const avatarSource = read("src/domain/avatar-presentation.ts");
const typeCount = Number(
  /PERSONALITY_TYPE_COUNT\s*=\s*(\d+)/.exec(avatarSource)?.[1],
);
const presentations = (
  /AVATAR_PRESENTATIONS\s*=\s*\[([^\]]+)\]/.exec(avatarSource)?.[1] ?? ""
)
  .split(",")
  .map((item) => item.trim().replace(/["']/g, ""))
  .filter(Boolean);
const portraitCombinations = typeCount * presentations.length;

const catalogSource = read(
  "src/content/favorite-eight/favorite-eight-catalog.ts",
);
const favoriteEightCandidates = (catalogSource.match(/candidate\(\{/g) ?? [])
  .length;

const entitlementSource = read("src/domain/entitlements/contract.ts");
const entitlementStates = (
  /ENTITLEMENT_STATES\s*=\s*\[([^\]]+)\]/.exec(entitlementSource)?.[1] ?? ""
)
  .split(",")
  .map((item) => item.trim().replace(/["']/g, ""))
  .filter(Boolean);
const activeAssessmentModes = /EntitlementAssessmentMode\s*=\s*"quick"/
  .test(entitlementSource)
  ? 1
  : 0;

const flowSource = read("src/features/assessment/flow.ts");
const localeCount = /AssessmentLocale\s*=\s*"en"\s*\|\s*"zhCN"/.test(
  flowSource,
)
  ? 2
  : 0;

const tempDir = mkdtempSync(join(tmpdir(), "roamtype-verify-"));
const vitestJsonPath = join(tempDir, "vitest-results.json");
const vitestBin = join(
  root,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "vitest.cmd" : "vitest",
);
const testRun = spawnSync(
  vitestBin,
  ["run", "--reporter=json", `--outputFile=${vitestJsonPath}`],
  {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    env: { ...process.env, CI: "1", FORCE_COLOR: "0", NO_COLOR: "1" },
  },
);
let vitestResult = null;
if (existsSync(vitestJsonPath)) {
  try {
    vitestResult = JSON.parse(readFileSync(vitestJsonPath, "utf8"));
  } catch {
    vitestResult = null;
  }
}
rmSync(tempDir, { recursive: true, force: true });
const testCount = vitestResult?.numPassedTests ?? 0;
const testsPassed =
  testRun.status === 0 &&
  vitestResult?.success === true &&
  (vitestResult.numFailedTests ?? 0) === 0 &&
  (vitestResult.numFailedTestSuites ?? 0) === 0;

const facts = {
  activeAssessmentModes,
  personalityTypeCount: typeCount,
  favoriteEightCandidates,
  portraitCombinations,
  locales: localeCount,
  entitlementStates: entitlementStates.length,
  automatedTests: testCount,
};

const expected = {
  activeAssessmentModes: 1,
  personalityTypeCount: 81,
  favoriteEightCandidates: 41,
  portraitCombinations: 162,
  locales: 2,
  entitlementStates: 3,
};

const failures = [];
for (const [key, value] of Object.entries(expected)) {
  if (facts[key] !== value) failures.push(`${key}: expected ${value}, got ${facts[key]}`);
}
if (facts.automatedTests < 1) failures.push("automatedTests: could not detect a passing test count");

console.log(JSON.stringify(facts, null, 2));
if (!testsPassed) {
  console.error("Vitest did not pass during fact verification.");
  process.exit(1);
}
if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}
