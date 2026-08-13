import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

import { QUICK_V2_ASSESSMENT } from "../../content/assessment";
import { createStudyAbroadStateSnapshot } from "../../domain/study-abroad-state";
import { scoreAssessment } from "../../domain/scoring/score";
import type { ResultSessionCreationInput } from "../../domain/result-delivery/contract";
import type { NewResultSession, ResultSessionRepository, StoredResultSession } from "./model";
import { createResultSession, findOwnedResultSession, InvalidAssessmentEvidenceError, publicResultFor } from "./service";

class MemoryRepository implements ResultSessionRepository {
  rows: StoredResultSession[] = [];
  fail = false;
  async create(input: NewResultSession): Promise<StoredResultSession> {
    if (this.fail) throw new Error("database unavailable");
    const row = { ...input, id: randomUUID(), createdAt: new Date() };
    this.rows.push(row);
    return row;
  }
  async findOwnedActive(id: string, hash: string, now: Date) {
    if (this.fail) throw new Error("database unavailable");
    return this.rows.find((row) => row.id === id && row.ownerBindingHash === hash && row.expiresAt > now) ?? null;
  }
}

const state = createStudyAbroadStateSnapshot({
  stage: "in-abroad", primaryFocus: "academics-coursework", secondaryFocus: null, activityPhase: "active",
});

function validInput(): ResultSessionCreationInput {
  const bank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
  return {
    assessmentMode: "quick",
    personalityAnswers: bank.questions.map(({ id }, index) => ({ questionId: id, value: index % 2 ? "no" : "yes" })),
    studyAbroadState: state,
    avatarPresentation: "feminine",
  };
}

describe("server-authoritative result sessions", () => {
  it("accepts exact canonical Quick evidence and persists the frozen versions", async () => {
    const repository = new MemoryRepository();
    const response = await createResultSession(validInput(), "a".repeat(64), repository, new Date("2026-08-09T00:00:00Z"));
    expect(response.publicResult.assessmentMode).toBe("quick");
    expect(repository.rows[0].questionBankVersion).toBe("quick-81-v1-rc.3");
    expect(repository.rows[0]).toMatchObject({ scoringVersion: "binary-scoring-81-v1", typeSystemVersion: "v3.0.0", stateTaxonomyVersion: "study-abroad-state-v1" });
    expect(repository.rows[0].expiresAt.toISOString()).toBe("2026-09-08T00:00:00.000Z");
    expect(repository.rows[0].favoriteEightProfile?.items).toHaveLength(8);
    expect(repository.rows[0].favoriteEightProfile?.metadata.mode).toBe("quick");
  });

  it.each([
    ["missing", (input: ResultSessionCreationInput) => ({ ...input, personalityAnswers: input.personalityAnswers.slice(1) })],
    ["duplicate", (input: ResultSessionCreationInput) => ({ ...input, personalityAnswers: [...input.personalityAnswers.slice(0, -1), input.personalityAnswers[0]] })],
    ["unknown", (input: ResultSessionCreationInput) => ({ ...input, personalityAnswers: [...input.personalityAnswers.slice(0, -1), { questionId: "question:unknown", value: "yes" }] })],
    ["invalid option", (input: ResultSessionCreationInput) => ({ ...input, personalityAnswers: [{ ...input.personalityAnswers[0], value: "maybe" }, ...input.personalityAnswers.slice(1)] })],
  ])("rejects %s answer evidence", async (_label, mutate) => {
    await expect(createResultSession(mutate(validInput()) as unknown, "a".repeat(64), new MemoryRepository())).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
  });

  it("rejects non-Quick assessment modes", async () => {
    await expect(
      createResultSession(
        { ...validInput(), assessmentMode: "advanced" } as unknown,
        "a".repeat(64),
        new MemoryRepository(),
      ),
    ).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
  });

  it.each(["typeCode", "personalityName", "paid", "entitlement", "score"])("rejects forbidden client field %s", async (field) => {
    await expect(createResultSession({ ...validInput(), [field]: "NWGC" }, "a".repeat(64), new MemoryRepository())).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
  });

  it("rejects invalid State, extra State fields, and invalid avatar presentation", async () => {
    await expect(createResultSession({ ...validInput(), studyAbroadState: { ...state, stage: "unknown" } }, "a".repeat(64), new MemoryRepository())).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
    await expect(createResultSession({ ...validInput(), studyAbroadState: { ...state, school: "private" } }, "a".repeat(64), new MemoryRepository())).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
    await expect(createResultSession({ ...validInput(), avatarPresentation: "neutral" }, "a".repeat(64), new MemoryRepository())).rejects.toBeInstanceOf(InvalidAssessmentEvidenceError);
  });

  it("canonicalizes answer order for a stable evidence digest", async () => {
    const first = new MemoryRepository();
    const second = new MemoryRepository();
    const input = validInput();
    await createResultSession(input, "a".repeat(64), first);
    await createResultSession({ ...input, personalityAnswers: [...input.personalityAnswers].reverse() }, "a".repeat(64), second);
    expect(first.rows[0].assessmentEvidenceDigest).toBe(second.rows[0].assessmentEvidenceDigest);
    expect(first.rows[0].favoriteEightProfile).toEqual(second.rows[0].favoriteEightProfile);
  });

  it("never exposes the server-computed identity in the free payload", async () => {
    const repository = new MemoryRepository();
    const { publicResult } = await createResultSession(validInput(), "a".repeat(64), repository);
    expect(repository.rows[0].typeCode).toMatch(/^[NBD][WXZ][GKL][CRU]$/);
    expect(JSON.stringify(publicResult)).not.toContain(repository.rows[0].typeCode);
    expect(JSON.stringify(publicResult)).not.toContain("favoriteEight");
    expect(publicResult.resultGate.identityLocked).toBe(true);
  });

  it("computes the canonical Quick score on the server from submitted evidence", async () => {
    const repository = new MemoryRepository();
    const input = validInput();
    await createResultSession(input, "a".repeat(64), repository);
    const bank = QUICK_V2_ASSESSMENT.personalityQuestionBank;
    const expected = scoreAssessment(bank, { mode: "quick", answers: input.personalityAnswers });
    expect(repository.rows[0].typeCode).toBe(expected.typeCode);
  });

  it("persists only the digest, never the raw personality answers", async () => {
    const repository = new MemoryRepository();
    await createResultSession(validInput(), "a".repeat(64), repository);
    expect(repository.rows[0]).not.toHaveProperty("personalityAnswers");
    expect(repository.rows[0]).not.toHaveProperty("answers");
    expect(repository.rows[0].assessmentEvidenceDigest).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(repository.rows[0].favoriteEightProfile)).not.toMatch(
      /sourceId|selectionScore|primarySignals|personalityAnswers|rawAnswers/,
    );
  });

  it("restores only a matching, unexpired owner session", async () => {
    const repository = new MemoryRepository();
    const { resultSessionId } = await createResultSession(validInput(), "a".repeat(64), repository);
    expect(await findOwnedResultSession(resultSessionId, "a".repeat(64), repository)).not.toBeNull();
    expect(await findOwnedResultSession(resultSessionId, "b".repeat(64), repository)).toBeNull();
    expect(await findOwnedResultSession(resultSessionId, "a".repeat(64), repository, new Date("2100-01-01"))).toBeNull();
    expect(await findOwnedResultSession("not-a-uuid", "a".repeat(64), repository)).toBeNull();
  });

  it("fails closed when persistence is unavailable", async () => {
    const repository = new MemoryRepository(); repository.fail = true;
    await expect(createResultSession(validInput(), "a".repeat(64), repository)).rejects.toThrow("database unavailable");
    await expect(findOwnedResultSession(randomUUID(), "a".repeat(64), repository)).rejects.toThrow("database unavailable");
  });

  it("projects prices from the canonical entitlement contract", async () => {
    const repository = new MemoryRepository();
    await createResultSession(validInput(), "a".repeat(64), repository);
    expect(publicResultFor(repository.rows[0]).unlockOffers).toEqual([
      { id: "personality-reveal", amountFen: 299, currency: "CNY" },
    ]);
  });
});
