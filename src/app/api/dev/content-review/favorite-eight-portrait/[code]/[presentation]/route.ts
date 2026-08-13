import { isContentReviewEnabled } from "../../../../../../dev/content-review/availability";
import { isAvatarPresentation } from "../../../../../../../domain/avatar-presentation";
import { isPersonalityTypeCode } from "../../../../../../../domain/type-system";
import { renderFavoriteEightPortrait } from "../../../../../../../server/favorite-eight-portrait-compositor";
import { representativeFavoriteEightProfile } from "../../../../../../../server/favorite-eight-review-profile";
import { privateAssetNotFound, restrictedAssetResponse } from "../../../../../../../server/restricted-assets/response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: Readonly<{ params: Promise<Readonly<{ code: string; presentation: string }>> }>,
): Promise<Response> {
  if (!isContentReviewEnabled()) return privateAssetNotFound();
  const { code, presentation } = await context.params;
  if (!isPersonalityTypeCode(code) || !isAvatarPresentation(presentation)) return privateAssetNotFound();
  const asset = await renderFavoriteEightPortrait(
    code,
    presentation,
    representativeFavoriteEightProfile(code),
  );
  return asset ? restrictedAssetResponse(asset) : privateAssetNotFound();
}
