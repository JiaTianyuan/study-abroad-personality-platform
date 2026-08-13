import type { AvatarPresentation } from "../../domain/avatar-presentation";
import type { FavoriteEightProfile } from "../../content/favorite-eight";
import type { EntitlementAssessmentMode } from "../../domain/entitlements";
import type { PersonalityTypeCode } from "../../domain/type-system";
import type { StudyAbroadStateSnapshot } from "../../domain/study-abroad-state";

export const RESULT_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type StoredResultSession = Readonly<{
  id: string;
  createdAt: Date;
  expiresAt: Date;
  ownerBindingHash: string;
  assessmentMode: EntitlementAssessmentMode;
  questionBankVersion: string;
  scoringVersion: string;
  typeSystemVersion: string;
  assessmentEvidenceDigest: string;
  typeCode: PersonalityTypeCode;
  studyAbroadState: StudyAbroadStateSnapshot;
  stateTaxonomyVersion: string;
  avatarPresentation: AvatarPresentation;
  favoriteEightProfile: FavoriteEightProfile | null;
}>;

export type NewResultSession = Omit<
  StoredResultSession,
  "id" | "createdAt" | "favoriteEightProfile"
> & Readonly<{ favoriteEightProfile: FavoriteEightProfile }>;

export interface ResultSessionRepository {
  create(input: NewResultSession): Promise<StoredResultSession>;
  findOwnedActive(
    id: string,
    ownerBindingHash: string,
    now: Date,
  ): Promise<StoredResultSession | null>;
}
