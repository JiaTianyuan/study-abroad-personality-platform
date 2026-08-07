import type {
  LocalizedText,
  PersonalityTypeCode,
  TYPE_SYSTEM_VERSION,
} from "../../domain/type-system";
import type { VersionIdentifier } from "../../domain/platform-contracts";
import type { RESULT_CONTENT_CONTRACT_VERSION } from "./versions";
import type { AssessmentScoreResult } from "../../domain/scoring";
import type { StudyAbroadStateSnapshot } from "../../domain/study-abroad-state";

export type PublicAvatarAssetReference = `result-avatars/${string}`;
export type EntertainmentDisclaimerContentKey = `results.disclaimer.${string}`;

/**
 * Public, fixed identity content for one canonical personality type.
 *
 * Style definitions remain owned by the type system and are intentionally not
 * repeated here. Private assessment or session data must never be added here.
 */
export type ResultIdentity = Readonly<{
  code: PersonalityTypeCode;
  title: LocalizedText;
  tagline: LocalizedText;
  shortSummary: LocalizedText;
  publicAvatarAssetReference: PublicAvatarAssetReference;
  entertainmentDisclaimerContentKey: EntertainmentDisclaimerContentKey;
}>;

/** A complete, immutable release of all public identities for one type system. */
export type ResultContentLibrary = Readonly<{
  contractVersion: typeof RESULT_CONTENT_CONTRACT_VERSION;
  contentVersion: VersionIdentifier;
  typeSystemVersion: typeof TYPE_SYSTEM_VERSION;
  results: readonly ResultIdentity[];
}>;

/** Sibling assessment outputs for future result composition. Access is separate. */
export type AssessmentResultCompositionInput = Readonly<{
  personalityResult: AssessmentScoreResult;
  studyAbroadState: StudyAbroadStateSnapshot;
}>;
