const encoder = new TextEncoder();

function bytesToBase64Url(bytes: ArrayBuffer): string {
  const binary = Array.from(new Uint8Array(bytes), (byte) =>
    String.fromCharCode(byte),
  ).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function safeEqual(left: string, right: string): boolean {
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  if (leftBytes.length !== rightBytes.length) return false;
  let difference = 0;
  for (let index = 0; index < leftBytes.length; index += 1) {
    difference |= leftBytes[index] ^ rightBytes[index];
  }
  return difference === 0;
}

async function hmacSign(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message),
  );
  return bytesToBase64Url(signature);
}

export async function createSignedCookieValue(
  secret: string,
  now = new Date(),
): Promise<string> {
  const payload = `v1:${now.getTime()}`;
  const signature = await hmacSign(payload, secret);
  return `${payload}.${signature}`;
}

export async function verifySignedCookieValue(
  value: string | undefined,
  secret: string,
  maxAgeMs: number,
  now = new Date(),
): Promise<boolean> {
  if (!secret || !value) return false;
  const separator = value.lastIndexOf(".");
  if (separator <= 0 || separator === value.length - 1) return false;
  const payload = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  const expectedSignature = await hmacSign(payload, secret);
  if (!safeEqual(signature, expectedSignature)) return false;
  const match = /^v1:(\d+)$/.exec(payload);
  if (!match) return false;
  const issuedAt = Number(match[1]);
  const age = now.getTime() - issuedAt;
  return Number.isFinite(issuedAt) && age >= 0 && age <= maxAgeMs;
}
