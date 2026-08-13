import { isContentReviewEnabled } from "../../../../dev/content-review/availability";
import { renderFavoriteEightIcon } from "../../../../../server/favorite-eight-portrait-compositor";
import { privateAssetNotFound, restrictedAssetResponse } from "../../../../../server/restricted-assets/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: Readonly<{ params: Promise<Readonly<{ visualKey: string }>> }>,
): Promise<Response> {
  if (!isContentReviewEnabled()) return privateAssetNotFound();
  const asset = await renderFavoriteEightIcon((await context.params).visualKey);
  return asset ? restrictedAssetResponse(asset) : privateAssetNotFound();
}
