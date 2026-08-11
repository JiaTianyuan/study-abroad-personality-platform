import { isContentReviewEnabled } from "../../../../../../../dev/content-review/availability";
import { isAvatarPresentation } from "../../../../../../../../domain/avatar-presentation";
import { isPersonalityTypeCode } from "../../../../../../../../domain/type-system";
import { loadPrivateV3Asset } from "../../../../../../../../server/restricted-assets/private-v3-store";
import {
  privateAssetNotFound,
  restrictedAssetResponse,
} from "../../../../../../../../server/restricted-assets/response";
import { isRestrictedResultAssetKind } from "../../../../../../../../server/restricted-assets/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = Readonly<{
  params: Promise<Readonly<{
    assetKind: string;
    code: string;
    presentation: string;
  }>>;
}>;

export async function GET(_request: Request, context: Context): Promise<Response> {
  if (!isContentReviewEnabled()) return privateAssetNotFound();

  const { assetKind, code, presentation } = await context.params;
  if (
    !isRestrictedResultAssetKind(assetKind) ||
    !isPersonalityTypeCode(code) ||
    !isAvatarPresentation(presentation)
  ) {
    return privateAssetNotFound();
  }

  const asset = await loadPrivateV3Asset(code, presentation, assetKind);
  return asset ? restrictedAssetResponse(asset) : privateAssetNotFound();
}
