import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const directory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(directory, "../../..");

function filesUnder(path: string): string[] {
  if (!existsSync(path)) return [];
  return readdirSync(path, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

describe("restricted personality asset static exposure", () => {
  it("keeps every portrait and Perler library out of public static delivery", () => {
    const publicFiles = filesUnder(join(repositoryRoot, "public"));
    expect(publicFiles.some((path) => /assets[\\/](portraits|perler)/.test(path))).toBe(false);
    expect(existsSync(join(repositoryRoot, "public/assets/portraits/v3"))).toBe(false);
    expect(existsSync(join(repositoryRoot, "public/assets/perler/v3"))).toBe(false);
  });

  it("retains frozen V1/V2 history and every approved V3 PNG in private storage", () => {
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v1/portraits"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v1/perler"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v2/portraits"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v2/perler"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v3/portraits"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v3/perler/preview"))).toHaveLength(162);
    expect(filesUnder(join(repositoryRoot, "private-assets/results/v3/perler/pattern"))).toHaveLength(162);
  });

  it("keeps restricted manifests and private paths out of production client components", () => {
    const clientSources = filesUnder(join(repositoryRoot, "src/app"))
      .filter((path) => /\.(ts|tsx)$/.test(path))
      .map((path) => readFileSync(path, "utf8"))
      .filter((source) => source.startsWith('"use client"'));

    for (const source of clientSources) {
      expect(source).not.toMatch(/asset-production-manifest-v[123]|private-assets\/results/);
    }
  });
});
