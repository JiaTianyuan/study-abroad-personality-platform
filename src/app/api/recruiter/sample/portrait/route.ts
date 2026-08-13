import { favoriteEightForAuthorizedDelivery } from "../../../../../content/favorite-eight";
import { renderFavoriteEightPortrait } from "../../../../../server/favorite-eight-portrait-compositor";
import {
  resultAssetNotFound,
  resultAssetResponse,
} from "../../../../../server/result-assets/response";
import { recruiterSampleFavoriteEightProfile } from "../../../../../server/recruiter-sample";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const asset = await renderFavoriteEightPortrait(
    "NWGC",
    "feminine",
    favoriteEightForAuthorizedDelivery(recruiterSampleFavoriteEightProfile()),
  );
  return asset ? resultAssetResponse(asset) : resultAssetNotFound();
}
