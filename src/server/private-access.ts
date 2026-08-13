export const PRIVATE_ACCESS_COOKIE_NAME = "roamtype_private_access";
export const PRIVATE_ACCESS_MAX_AGE_MS = 12 * 60 * 60 * 1000;

import {
  createSignedCookieValue,
  safeEqual,
  verifySignedCookieValue,
} from "./operator-session";

export function isPrivateAccessConfigured(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return Boolean(
    env.SITE_PRIVATE_ACCESS_PASSWORD &&
      env.SITE_PRIVATE_COOKIE_SECRET,
  );
}

export async function verifyPrivateAccessPassword(
  candidate: string,
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<boolean> {
  const expected = env.SITE_PRIVATE_ACCESS_PASSWORD;
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

export async function createPrivateAccessCookieValue(
  now = new Date(),
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<string> {
  const secret = env.SITE_PRIVATE_COOKIE_SECRET;
  if (!secret) throw new Error("SITE_PRIVATE_COOKIE_SECRET is not configured.");
  return createSignedCookieValue(secret, now);
}

export async function verifyPrivateAccessCookie(
  value: string | undefined,
  now = new Date(),
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<boolean> {
  const secret = env.SITE_PRIVATE_COOKIE_SECRET;
  if (!secret) return false;
  return verifySignedCookieValue(
    value,
    secret,
    PRIVATE_ACCESS_MAX_AGE_MS,
    now,
  );
}
