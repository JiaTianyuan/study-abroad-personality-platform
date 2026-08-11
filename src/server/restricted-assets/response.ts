import "server-only";

import type { RestrictedAssetFile } from "./types";

export function restrictedAssetResponse(asset: RestrictedAssetFile): Response {
  const body = new ArrayBuffer(asset.bytes.byteLength);
  new Uint8Array(body).set(asset.bytes);
  return new Response(body, {
    status: 200,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Disposition": `inline; filename="${asset.downloadName}"`,
      "Content-Length": String(asset.bytes.byteLength),
      "Content-Type": asset.contentType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function privateAssetNotFound(): Response {
  return new Response(null, {
    status: 404,
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}
