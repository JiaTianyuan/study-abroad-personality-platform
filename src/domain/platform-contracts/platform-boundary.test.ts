import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const MODULE_FILES = [
  "types.ts",
  "session.ts",
  "consent.ts",
  "analytics.ts",
  "sharing.ts",
  "versions.ts",
  "index.ts",
] as const;

const FORBIDDEN_IMPORT =
  /from\s+["'](?:react|react-dom|next(?:\/[^"']*)?|@?weixin|wx-server-sdk|@supabase\/[^"']*|@prisma\/[^"']*)["']/;
const FORBIDDEN_PLATFORM_API = /\b(?:window|document|localStorage|sessionStorage|wx)\s*[.[]/;

describe("platform-contract module boundary", () => {
  it("has no framework, browser, WeChat, or database dependency", () => {
    const directory = dirname(fileURLToPath(import.meta.url));

    for (const file of MODULE_FILES) {
      const source = readFileSync(join(directory, file), "utf8");
      expect(source, `${file} has a forbidden import`).not.toMatch(
        FORBIDDEN_IMPORT,
      );
      expect(source, `${file} uses a platform-specific API`).not.toMatch(
        FORBIDDEN_PLATFORM_API,
      );
    }
  });
});
