import type {
  DevelopmentPreviewResultPayload,
  ResultImageAsset,
} from "../../domain/result-delivery/full-experience";
import type { LocalizedText, PersonalityTypeCode } from "../../domain/type-system";

export type PersonalityRevealPayload = Readonly<{
  code: PersonalityTypeCode;
  identity: Readonly<{
    name: LocalizedText;
    viralTagline: LocalizedText;
  }>;
  portraitAsset: ResultImageAsset;
}>;

export function personalityRevealPayloadFor(
  fullDevResult: DevelopmentPreviewResultPayload,
): PersonalityRevealPayload {
  return {
    code: fullDevResult.code,
    identity: {
      name: fullDevResult.identity.name,
      viralTagline: fullDevResult.identity.viralTagline,
    },
    portraitAsset: fullDevResult.portraitAsset,
  };
}
