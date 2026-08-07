import type { Locale } from "../type-system";

export const PLATFORMS = ["web", "wechat-mini-program"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const SUPPORTED_LOCALES = ["en", "zh-CN"] as const satisfies readonly Locale[];

export type IsoUtcTimestamp = string;
export type VersionIdentifier = string;

export function isPlatform(value: unknown): value is Platform {
  return (
    typeof value === "string" &&
    PLATFORMS.some((platform) => platform === value)
  );
}

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    SUPPORTED_LOCALES.some((locale) => locale === value)
  );
}
