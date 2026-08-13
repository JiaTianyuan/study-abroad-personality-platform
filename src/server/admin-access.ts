import {
  createSignedCookieValue,
  safeEqual,
  verifySignedCookieValue,
} from "./operator-session";

export const ADMIN_ACCESS_COOKIE_NAME = "roamtype_admin_access";
export const ADMIN_ACCESS_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function isAdminAccessConfigured(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return Boolean(env.ADMIN_ACCESS_PASSWORD && env.ADMIN_COOKIE_SECRET);
}

export async function verifyAdminAccessPassword(
  candidate: string,
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<boolean> {
  const expected = env.ADMIN_ACCESS_PASSWORD;
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

export async function createAdminAccessCookieValue(
  now = new Date(),
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<string> {
  const secret = env.ADMIN_COOKIE_SECRET;
  if (!secret) throw new Error("ADMIN_COOKIE_SECRET is not configured.");
  return createSignedCookieValue(secret, now);
}

export async function verifyAdminAccessCookie(
  value: string | undefined,
  now = new Date(),
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<boolean> {
  const secret = env.ADMIN_COOKIE_SECRET;
  if (!secret) return false;
  return verifySignedCookieValue(
    value,
    secret,
    ADMIN_ACCESS_MAX_AGE_MS,
    now,
  );
}
