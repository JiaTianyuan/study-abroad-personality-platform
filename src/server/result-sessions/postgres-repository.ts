import type { ResultSessionRepository, NewResultSession, StoredResultSession } from "./model";
import { resultSessionDatabase } from "./database";
import type { JSONValue } from "postgres";

type ResultSessionRow = {
  id: string; created_at: Date; expires_at: Date; owner_binding_hash: string;
  assessment_mode: "quick"; question_bank_version: string;
  scoring_version: string; type_system_version: string; assessment_evidence_digest: string;
  type_code: StoredResultSession["typeCode"];
  study_abroad_state: StoredResultSession["studyAbroadState"];
  state_taxonomy_version: string; avatar_presentation: StoredResultSession["avatarPresentation"];
  favorite_eight_profile: StoredResultSession["favoriteEightProfile"];
};

function fromRow(row: ResultSessionRow): StoredResultSession {
  return {
    id: row.id, createdAt: row.created_at, expiresAt: row.expires_at,
    ownerBindingHash: row.owner_binding_hash, assessmentMode: row.assessment_mode,
    questionBankVersion: row.question_bank_version, scoringVersion: row.scoring_version,
    typeSystemVersion: row.type_system_version,
    assessmentEvidenceDigest: row.assessment_evidence_digest, typeCode: row.type_code,
    studyAbroadState: row.study_abroad_state, stateTaxonomyVersion: row.state_taxonomy_version,
    avatarPresentation: row.avatar_presentation,
    favoriteEightProfile: row.favorite_eight_profile,
  };
}

export const postgresResultSessionRepository: ResultSessionRepository = {
  async create(input: NewResultSession) {
    const sql = resultSessionDatabase();
    const rows = await sql<ResultSessionRow[]>`
      insert into roamtype_private.result_sessions (
        expires_at, owner_binding_hash, assessment_mode, question_bank_version,
        scoring_version, type_system_version, assessment_evidence_digest, type_code,
        study_abroad_state, state_taxonomy_version, avatar_presentation,
        favorite_eight_profile
      ) values (
        ${input.expiresAt}, ${input.ownerBindingHash}, ${input.assessmentMode},
        ${input.questionBankVersion}, ${input.scoringVersion}, ${input.typeSystemVersion},
        ${input.assessmentEvidenceDigest}, ${input.typeCode},
        ${sql.json(input.studyAbroadState)}, ${input.stateTaxonomyVersion},
        ${input.avatarPresentation}, ${sql.json(input.favoriteEightProfile as unknown as JSONValue)}
      ) returning *
    `;
    return fromRow(rows[0]);
  },
  async findOwnedActive(id, ownerBindingHash, now) {
    const sql = resultSessionDatabase();
    const rows = await sql<ResultSessionRow[]>`
      select * from roamtype_private.result_sessions
      where id = ${id} and owner_binding_hash = ${ownerBindingHash}
        and expires_at > ${now}
      limit 1
    `;
    return rows[0] ? fromRow(rows[0]) : null;
  },
};
