import {
  DIMENSION_ORDER,
  STYLE_DEFINITIONS_BY_ID,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  canonicalStylePair,
  createStylePairKey,
  HIGH_DISCRIMINATION_COUNTS_BY_MODE,
  HIGH_DISCRIMINATION_STYLE_EXPOSURES_BY_MODE,
  PAIR_OCCURRENCES_BY_MODE,
  pairOrderFor,
  QUESTION_COUNTS_BY_MODE,
  STYLE_EXPOSURES_BY_MODE,
  STYLE_PAIRS_BY_DIMENSION,
  TOTAL_QUESTION_COUNT_BY_MODE,
} from "./constants";
import type {
  BinaryQuestionBank,
  BinaryScoringQuestion,
  QuestionBankValidationIssue,
  QuestionBankValidationResult,
} from "./types";

function isDimensionId(value: string): value is DimensionId {
  return DIMENSION_ORDER.some((dimensionId) => dimensionId === value);
}

function isStyleId(value: string): value is StyleId {
  return Object.hasOwn(STYLE_DEFINITIONS_BY_ID, value);
}

function issue(
  issues: QuestionBankValidationIssue[],
  value: QuestionBankValidationIssue,
): void {
  issues.push(value);
}

function emptyStyleCounts(): Partial<Record<StyleId, number>> {
  return {};
}

function increment(
  counts: Partial<Record<StyleId, number>>,
  styleId: StyleId,
): void {
  counts[styleId] = (counts[styleId] ?? 0) + 1;
}

function questionsForDimension(
  questionBank: BinaryQuestionBank,
  dimensionId: DimensionId,
): readonly BinaryScoringQuestion[] {
  return questionBank.questions.filter(
    (question) => question.dimensionId === dimensionId,
  );
}

export function validateQuestionBank(
  questionBank: BinaryQuestionBank,
): QuestionBankValidationResult {
  const issues: QuestionBankValidationIssue[] = [];
  const seenQuestionIds = new Set<string>();

  if (
    typeof questionBank.version !== "string" ||
    questionBank.version.trim() === ""
  ) {
    issue(issues, {
      code: "invalid-bank-version",
      message: "Binary question bank version must be non-empty.",
    });
  }

  if (
    questionBank.questions.length !==
    TOTAL_QUESTION_COUNT_BY_MODE[questionBank.mode]
  ) {
    issue(issues, {
      code: "invalid-question-count",
      message: `${questionBank.mode} question bank must contain exactly ${TOTAL_QUESTION_COUNT_BY_MODE[questionBank.mode]} questions.`,
    });
  }

  for (const question of questionBank.questions as readonly BinaryScoringQuestion[]) {
    if (seenQuestionIds.has(question.id)) {
      issue(issues, {
        code: "duplicate-question-id",
        message: `Question ID "${question.id}" is duplicated.`,
        questionId: question.id,
      });
    }
    seenQuestionIds.add(question.id);

    if (question.mode !== questionBank.mode) {
      issue(issues, {
        code: "mode-mismatch",
        message: `Question "${question.id}" uses mode "${question.mode}" in a "${questionBank.mode}" bank.`,
        questionId: question.id,
      });
    }

    const rawDimensionId: string = question.dimensionId;
    if (!isDimensionId(rawDimensionId)) {
      issue(issues, {
        code: "invalid-dimension",
        message: `Question "${question.id}" has invalid dimension "${rawDimensionId}".`,
        questionId: question.id,
        dimensionId: rawDimensionId,
      });
      continue;
    }

    const rawYesStyleId: string = question.yesStyleId;
    const rawNoStyleId: string = question.noStyleId;
    const yesIsValid = isStyleId(rawYesStyleId);
    const noIsValid = isStyleId(rawNoStyleId);

    for (const [direction, rawStyleId, valid] of [
      ["Yes", rawYesStyleId, yesIsValid],
      ["No", rawNoStyleId, noIsValid],
    ] as const) {
      if (!valid) {
        issue(issues, {
          code: "invalid-style",
          message: `${direction} mapping on question "${question.id}" uses invalid style "${rawStyleId}".`,
          questionId: question.id,
          dimensionId: rawDimensionId,
          styleId: rawStyleId,
        });
      } else if (
        !STYLE_IDS_BY_DIMENSION[rawDimensionId].some(
          (styleId) => styleId === rawStyleId,
        )
      ) {
        issue(issues, {
          code: "cross-dimension-style",
          message: `${direction} style "${rawStyleId}" does not belong to dimension "${rawDimensionId}".`,
          questionId: question.id,
          dimensionId: rawDimensionId,
          styleId: rawStyleId,
        });
      }
    }

    if (rawYesStyleId === rawNoStyleId) {
      issue(issues, {
        code: "same-style-pair",
        message: `Question "${question.id}" must compare two different styles.`,
        questionId: question.id,
        dimensionId: rawDimensionId,
        styleId: rawYesStyleId,
      });
    }

    if (!yesIsValid || !noIsValid || rawYesStyleId === rawNoStyleId) {
      continue;
    }

    const canonicalPair = canonicalStylePair(
      rawDimensionId,
      rawYesStyleId,
      rawNoStyleId,
    );
    if (!canonicalPair) {
      issue(issues, {
        code: "invalid-pair",
        message: `Question "${question.id}" does not define a valid same-dimension style pair.`,
        questionId: question.id,
        dimensionId: rawDimensionId,
      });
      continue;
    }

    const rawPair: unknown = question.pair;
    if (
      !Array.isArray(rawPair) ||
      rawPair.length !== 2 ||
      rawPair[0] !== canonicalPair[0] ||
      rawPair[1] !== canonicalPair[1]
    ) {
      issue(issues, {
        code: "invalid-pair",
        message: `Question "${question.id}" pair must use canonical approved style order.`,
        questionId: question.id,
        dimensionId: rawDimensionId,
      });
    }

    const expectedPairKey = createStylePairKey(rawDimensionId, canonicalPair);
    if (question.pairKey !== expectedPairKey) {
      issue(issues, {
        code: "invalid-pair-key",
        message: `Question "${question.id}" must use pair key "${expectedPairKey}".`,
        questionId: question.id,
        dimensionId: rawDimensionId,
        pairKey: question.pairKey,
      });
    }

    const expectedPairOrder = pairOrderFor(rawDimensionId, canonicalPair);
    if (question.pairOrder !== expectedPairOrder) {
      issue(issues, {
        code: "invalid-pair-order",
        message: `Question "${question.id}" must use pair order ${expectedPairOrder}.`,
        questionId: question.id,
        dimensionId: rawDimensionId,
        pairKey: expectedPairKey,
      });
    }
  }

  for (const dimensionId of DIMENSION_ORDER) {
    const questions = questionsForDimension(questionBank, dimensionId);
    const expectedQuestionCount =
      QUESTION_COUNTS_BY_MODE[questionBank.mode][dimensionId];
    if (questions.length !== expectedQuestionCount) {
      issue(issues, {
        code: "invalid-dimension-count",
        message: `Dimension "${dimensionId}" must contain exactly ${expectedQuestionCount} ${questionBank.mode} questions.`,
        dimensionId,
      });
    }

    const exposureCounts = emptyStyleCounts();
    const yesCounts = emptyStyleCounts();
    const noCounts = emptyStyleCounts();
    const highExposureCounts = emptyStyleCounts();
    const highYesCounts = emptyStyleCounts();
    const highNoCounts = emptyStyleCounts();
    const validQuestions = questions.filter((question) =>
      STYLE_IDS_BY_DIMENSION[dimensionId].some(
        (styleId) => styleId === question.yesStyleId,
      ) &&
      STYLE_IDS_BY_DIMENSION[dimensionId].some(
        (styleId) => styleId === question.noStyleId,
      ),
    );

    for (const question of validQuestions) {
      increment(exposureCounts, question.yesStyleId);
      increment(exposureCounts, question.noStyleId);
      increment(yesCounts, question.yesStyleId);
      increment(noCounts, question.noStyleId);
      if (question.isHighDiscrimination) {
        increment(highExposureCounts, question.yesStyleId);
        increment(highExposureCounts, question.noStyleId);
        increment(highYesCounts, question.yesStyleId);
        increment(highNoCounts, question.noStyleId);
      }
    }

    for (const styleId of STYLE_IDS_BY_DIMENSION[dimensionId]) {
      const expectedExposure = STYLE_EXPOSURES_BY_MODE[questionBank.mode];
      if ((exposureCounts[styleId] ?? 0) !== expectedExposure) {
        issue(issues, {
          code: "invalid-style-exposure",
          message: `Style "${styleId}" in dimension "${dimensionId}" must participate in exactly ${expectedExposure} ${questionBank.mode} questions.`,
          dimensionId,
          styleId,
        });
      }

      const yesCount = yesCounts[styleId] ?? 0;
      const noCount = noCounts[styleId] ?? 0;
      if (
        questionBank.mode === "quick" &&
        (yesCount !== 2 || noCount !== 2)
      ) {
        issue(issues, {
          code: "invalid-direction-balance",
          message: `Quick style "${styleId}" must map to Yes exactly twice and No exactly twice.`,
          dimensionId,
          styleId,
        });
      }
      if (
        questionBank.mode === "deep" &&
        (yesCount !== 3 || noCount !== 3)
      ) {
        issue(issues, {
          code: "invalid-direction-balance",
          message: `Deep style "${styleId}" must map to Yes exactly three times and No exactly three times.`,
          dimensionId,
          styleId,
        });
      }

      const expectedHighExposure =
        HIGH_DISCRIMINATION_STYLE_EXPOSURES_BY_MODE[questionBank.mode];
      if ((highExposureCounts[styleId] ?? 0) !== expectedHighExposure) {
        issue(issues, {
          code: "invalid-high-discrimination-exposure",
          message: `Style "${styleId}" in dimension "${dimensionId}" must participate in exactly ${expectedHighExposure} high-discrimination questions.`,
          dimensionId,
          styleId,
        });
      }
      if (
        (highYesCounts[styleId] ?? 0) !== 1 ||
        (highNoCounts[styleId] ?? 0) !== 1
      ) {
        issue(issues, {
          code: "invalid-high-discrimination-direction-balance",
          message: `Style "${styleId}" in dimension "${dimensionId}" must map to Yes once and No once in high-discrimination questions.`,
          dimensionId,
          styleId,
        });
      }
    }

    const highCount = questions.filter(
      (question) => question.isHighDiscrimination,
    ).length;
    const expectedHighCount =
      HIGH_DISCRIMINATION_COUNTS_BY_MODE[questionBank.mode];
    if (highCount !== expectedHighCount) {
      issue(issues, {
        code: "invalid-high-discrimination-count",
        message: `Dimension "${dimensionId}" must contain exactly ${expectedHighCount} high-discrimination ${questionBank.mode} questions.`,
        dimensionId,
      });
    }

    for (const pair of STYLE_PAIRS_BY_DIMENSION[dimensionId]) {
      const pairKey = createStylePairKey(dimensionId, pair);
      const pairQuestions = questions.filter(
        (question) => question.pairKey === pairKey,
      );
      const expectedPairCount = PAIR_OCCURRENCES_BY_MODE[questionBank.mode];
      if (pairQuestions.length !== expectedPairCount) {
        issue(issues, {
          code: "invalid-pair-count",
          message: `Pair "${pairKey}" must appear exactly ${expectedPairCount} time(s) in ${questionBank.mode} mode.`,
          dimensionId,
          pairKey,
        });
      }

      const designatedCount = pairQuestions.filter(
        (question) => question.isDesignatedPairTieBreak,
      ).length;
      if (designatedCount !== 1) {
        issue(issues, {
          code: "invalid-designated-pair-tie-break-count",
          message: `Pair "${pairKey}" must designate exactly one tie-break question.`,
          dimensionId,
          pairKey,
        });
      }

      if (
        new Set(pairQuestions.map((question) => question.scenarioKey)).size !==
        pairQuestions.length
      ) {
        issue(issues, {
          code: "duplicate-pair-scenario",
          message: `Pair "${pairKey}" must use a different scenario for every question.`,
          dimensionId,
          pairKey,
        });
      }

      const highDiscriminationQuestions = pairQuestions.filter(
        (question) => question.isHighDiscrimination,
      );
      if (highDiscriminationQuestions.length !== 1) {
        issue(issues, {
          code: "invalid-high-discrimination-count",
          message: `Pair "${pairKey}" must contain exactly one high-discrimination question.`,
          dimensionId,
          pairKey,
        });
      }

      const designatedQuestion = pairQuestions.find(
        (question) => question.isDesignatedPairTieBreak,
      );
      if (
        highDiscriminationQuestions.length === 1 &&
        designatedQuestion !== undefined &&
        highDiscriminationQuestions[0].id === designatedQuestion.id
      ) {
        issue(issues, {
          code: "overlapping-tie-break-evidence",
          message: `Pair "${pairKey}" must use different questions for high-discrimination and designated-pair evidence.`,
          dimensionId,
          pairKey,
        });
      }

      if (questionBank.mode === "quick" && pairQuestions.length === 2) {
        if (
          pairQuestions[0].yesStyleId !== pairQuestions[1].noStyleId ||
          pairQuestions[0].noStyleId !== pairQuestions[1].yesStyleId
        ) {
          issue(issues, {
            code: "invalid-quick-direction-reversal",
            message: `Quick pair "${pairKey}" must reverse Yes/No mapping between its two questions.`,
            dimensionId,
            pairKey,
          });
        }
      }

      if (questionBank.mode === "deep" && pairQuestions.length === 3) {
        const firstStyleYesCount = pairQuestions.filter(
          (question) => question.yesStyleId === pair[0],
        ).length;
        if (firstStyleYesCount !== 1 && firstStyleYesCount !== 2) {
          issue(issues, {
            code: "invalid-deep-direction-orientation",
            message: `Deep pair "${pairKey}" must use a stable 2/1 Yes/No direction split.`,
            dimensionId,
            pairKey,
          });
        }
      }
    }
  }

  return issues.length === 0
    ? { valid: true, issues: [] }
    : { valid: false, issues };
}
