"use client";

import { useMemo, useState } from "react";

import type {
  BilingualBehavioralQuickQuestion,
  BilingualBehavioralQuickQuestionBank,
} from "../../../content/assessment";
import {
  scoreAssessment,
  type BinaryAnswerValue,
  type DimensionScoreResult,
  type QuestionId,
} from "../../../domain/scoring";
import {
  buildFavoriteEightSignalObservations,
  generateFavoriteEightProfile,
} from "../../../content/favorite-eight";
import {
  DIMENSION_ORDER,
  STYLE_DEFINITIONS_BY_ID,
  type LocalizedText,
  type PersonalityTypeCode,
} from "../../../domain/type-system";

type Answers = Partial<Record<QuestionId, BinaryAnswerValue>>;

type Props = Readonly<{
  questionBank: Omit<BilingualBehavioralQuickQuestionBank, "questions"> &
    Readonly<{ questions: readonly BilingualBehavioralQuickQuestion[] }>;
  typeNames: Readonly<Partial<Record<PersonalityTypeCode, LocalizedText>>>;
}>;

function formatTotals(dimension: DimensionScoreResult): string {
  return Object.entries(dimension.totals)
    .map(([symbol, score]) => `${symbol}=${score}`)
    .join(" · ");
}

function tieBreakSummary(dimension: DimensionScoreResult): string {
  if (dimension.tieBreakLevel === "total-score") return "No tie-break required / 无需破同分";
  const details = [
    dimension.tieBreakLevel,
    dimension.decidingPairKey,
    dimension.decidingQuestionId,
    dimension.cycleDetected ? "cycle detected" : undefined,
  ].filter(Boolean);
  return `Tie-break: ${details.join(" · ")}`;
}

export function ScoringSimulator({ questionBank, typeNames }: Props) {
  const [answers, setAnswers] = useState<Answers>({});
  const unanswered = questionBank.questions.filter(({ id }) => answers[id] === undefined);
  const result = useMemo(() => {
    if (unanswered.length > 0) return null;
    return scoreAssessment(questionBank, {
      mode: "quick",
      answers: questionBank.questions.map(({ id }) => ({
        questionId: id,
        value: answers[id]!,
      })),
    });
  }, [answers, questionBank, unanswered.length]);
  const favoriteEight = useMemo(() => {
    if (!result) return null;
    const canonicalAnswers = questionBank.questions.map(({ id }) => ({
      questionId: id,
      value: answers[id]!,
    }));
    return generateFavoriteEightProfile({
      mode: "quick",
      typeCode: result.typeCode,
      stableSeed: `dev-simulator|${canonicalAnswers.map(({ value }) => value).join("|")}`,
      signalObservations: buildFavoriteEightSignalObservations(
        questionBank,
        canonicalAnswers,
      ),
    });
  }, [answers, questionBank, result]);

  return (
    <main className="scoring-simulator">
      <header>
        <p>DEV ONLY · 开发专用</p>
        <h1>Quick 24 Scoring Simulator / 极速 24 题评分模拟器</h1>
        <p>
          The 24 questions below determine the four-letter personality type. The four Study Abroad State
          questions are separate and do not participate in this scoring.
        </p>
        <p>以下 24 题决定四字母人格类型；另外 4 道留学状态题独立存在，不参与人格评分。</p>
        <dl className="scoring-simulator__versions">
          <div><dt>Question bank</dt><dd>{questionBank.version}</dd></div>
          <div><dt>Scoring</dt><dd>{questionBank.scoringRulesVersion}</dd></div>
        </dl>
      </header>

      <section className="scoring-simulator__status" aria-live="polite">
        <strong>{unanswered.length === 0 ? "24 / 24 answered" : `${unanswered.length} unanswered / 未回答`}</strong>
        {unanswered.length > 0 ? <span>{unanswered.map(({ sequence }) => `Q${String(sequence).padStart(2, "0")}`).join(", ")}</span> : null}
        <button type="button" onClick={() => setAnswers({})}>Reset / 重置</button>
      </section>

      <ol className="scoring-simulator__questions">
        {questionBank.questions.map((question) => {
          const value = answers[question.id];
          return (
            <li className={value === undefined ? "is-unanswered" : ""} key={question.id}>
              <div className="scoring-simulator__question-meta">
                <strong>Q{String(question.sequence).padStart(2, "0")}</strong>
                <code>{question.id}</code>
              </div>
              <p>{question.prompt.zhCN}</p>
              <p lang="en">{question.prompt.en}</p>
              <div className="scoring-simulator__answers">
                {(["yes", "no"] as const).map((answer) => (
                  <button
                    aria-pressed={value === answer}
                    key={answer}
                    onClick={() => setAnswers((current) => ({ ...current, [question.id]: answer }))}
                    type="button"
                  >
                    <strong>{answer === "yes" ? "Yes / 是" : "No / 否"}</strong>
                    <span>
                      {question.options[answer === "yes" ? 0 : 1].text.zhCN} /{" "}
                      {question.options[answer === "yes" ? 0 : 1].text.en}
                    </span>
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>

      <section className="scoring-simulator__result" aria-live="polite">
        <h2>24 answers → dimension results → final type</h2>
        {result ? (
          <>
            <div className="scoring-simulator__type">
              <strong>{result.typeCode}</strong>
              {typeNames[result.typeCode] ? (
                <span>{typeNames[result.typeCode]!.zhCN} / {typeNames[result.typeCode]!.en}</span>
              ) : null}
            </div>
            <div className="scoring-simulator__dimensions">
              {DIMENSION_ORDER.map((dimensionId) => {
                const dimension = result.dimensions[dimensionId];
                const winner = STYLE_DEFINITIONS_BY_ID[dimension.winningStyleId];
                return (
                  <article key={dimensionId}>
                    <h3>{dimensionId}</h3>
                    <p>{formatTotals(dimension)}</p>
                    <strong>Winner: {dimension.winningStyleId} · {winner.name.zhCN} / {winner.name.en}</strong>
                    <small>{tieBreakSummary(dimension)}</small>
                  </article>
                );
              })}
            </div>
            <dl className="scoring-simulator__versions">
              <div><dt>Scoring version</dt><dd>{result.scoringRulesVersion}</dd></div>
              <div><dt>Question-bank version</dt><dd>{result.questionBankVersion}</dd></div>
            </dl>
            <pre>{questionBank.questions.map(({ id, sequence }) =>
              `Q${String(sequence).padStart(2, "0")}=${answers[id] === "yes" ? "Yes" : "No"}`,
            ).join("\n")}</pre>
            {favoriteEight ? (
              <section className="scoring-simulator__favorite-eight">
                <h2>Favorite Eight / 本命八大件</h2>
                <p>
                  DEV diagnostics only: transient derived signals, selection scores, and bilingual copy.
                  No answer vector is persisted here.
                </p>
                <dl className="scoring-simulator__signals">
                  {Object.entries(favoriteEight.derivedSignals).map(([signal, value]) => (
                    <div key={signal}><dt>{signal}</dt><dd>{value.toFixed(2)}</dd></div>
                  ))}
                </dl>
                <div className="scoring-simulator__favorite-grid">
                  {favoriteEight.items.map((item) => (
                    <article key={item.category}>
                      <small>{item.position} · {item.category}</small>
                      <h3>{item.labelZh} / {item.labelEn}</h3>
                      <code>{item.visualKey}</code>
                      <p>{item.explanationZh}</p>
                      <p lang="en">{item.explanationEn}</p>
                      <dl>
                        <div><dt>score</dt><dd>{item.reason?.selectionScore.toFixed(4)}</dd></div>
                        <div><dt>signals</dt><dd>{item.reason?.primarySignals.join(", ")}</dd></div>
                      </dl>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : (
          <p>Complete all 24 answers to calculate a result. / 完成全部 24 题后才会计算结果。</p>
        )}
      </section>
    </main>
  );
}
