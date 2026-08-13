import { isContentReviewEnabled } from "../../../../../../../dev/content-review/availability";
import { isAvatarPresentation } from "../../../../../../../../domain/avatar-presentation";
import { isPersonalityTypeCode } from "../../../../../../../../domain/type-system";
import {
  isV3AssetKind,
  loadV3Asset,
} from "../../../../../../../../server/result-assets/v3-asset-store";
import {
  resultAssetNotFound,
  resultAssetResponse,
} from "../../../../../../../../server/result-assets/response";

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
  if (!isContentReviewEnabled()) return resultAssetNotFound();

  const { assetKind, code, presentation } = await context.params;
  if (
    !isV3AssetKind(assetKind) ||
    !isPersonalityTypeCode(code) ||
    !isAvatarPresentation(presentation)
  ) {
    return resultAssetNotFound();
  }

  const asset = await loadV3Asset(code, presentation, assetKind);
  return asset ? resultAssetResponse(asset) : resultAssetNotFound();
}
