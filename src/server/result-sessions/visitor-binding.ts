import { createHmac, randomBytes } from "node:crypto";

export const VISITOR_COOKIE_NAME = "roamtype_visitor";
const TOKEN_BYTES = 32;

export function createVisitorToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

export function isValidVisitorToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value) &&
    Buffer.from(value, "base64url").byteLength === TOKEN_BYTES;
}

export function visitorTokenFromCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === VISITOR_COOKIE_NAME) {
      const token = value.join("=");
      return isValidVisitorToken(token) ? token : null;
    }
  }
  return null;
}

export function visitorBindingSecret(): string {
  const secret = process.env.ROAMTYPE_VISITOR_BINDING_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ROAMTYPE_VISITOR_BINDING_SECRET must contain at least 32 characters.");
  }
  return secret;
}

export function hashVisitorToken(token: string, secret: string): string {
  return createHmac("sha256", secret).update(token).digest("hex");
}
