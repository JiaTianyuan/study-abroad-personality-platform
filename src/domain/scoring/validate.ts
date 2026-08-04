import {
  DIMENSION_ORDER,
  STYLE_DEFINITIONS_BY_ID,
  STYLE_IDS_BY_DIMENSION,
  type DimensionId,
  type StyleId,
} from "../type-system";
import {
  MIN_HIGH_DISCRIMINATION_BY_MODE,
  QUESTION_COUNTS_BY_MODE,
  TOTAL_QUESTION_COUNT_BY_MODE,
} from "./constants";
import type {
  QuestionBank,
  QuestionBankValidationIssue,
  QuestionBankValidationResult,
  ScoringQuestion,
} from "./types";

function isDimensionId(value: string): value is DimensionId {
  return DIMENSION_ORDER.some((dimensionId) => dimensionId === value);
}

function isStyleId(value: string): value is StyleId {
  return Object.hasOwn(STYLE_DEFINITIONS_BY_ID, value);
}

function addIssue(
  issues: QuestionBankValidationIssue[],
  issue: QuestionBankValidationIssue,
): void {
  issues.push(issue);
}

export function validateQuestionBank(
  questionBank: QuestionBank,
): QuestionBankValidationResult {
  const issues: QuestionBankValidationIssue[] = [];
  const seenQuestionIds = new Set<string>();
  const dimensionCounts = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, 0]),
  ) as Record<DimensionId, number>;
  const highDiscriminationCounts = Object.fromEntries(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, 0]),
  ) as Record<DimensionId, number>;
  const tieBreakOrders = new Map<DimensionId, Set<number>>(
    DIMENSION_ORDER.map((dimensionId) => [dimensionId, new Set<number>()]),
  );

  if (questionBank.questions.length !== TOTAL_QUESTION_COUNT_BY_MODE[questionBank.mode]) {
    addIssue(issues, {
      code: "invalid-question-count",
      message: `${questionBank.mode} question bank must contain exactly ${TOTAL_QUESTION_COUNT_BY_MODE[questionBank.mode]} questions.`,
    });
  }

  for (const question of questionBank.questions as readonly ScoringQuestion[]) {
    if (seenQuestionIds.has(question.id)) {
      addIssue(issues, {
        code: "duplicate-question-id",
        message: `Question ID "${question.id}" is duplicated.`,
        questionId: question.id,
      });
    }
    seenQuestionIds.add(question.id);

    if (question.mode !== questionBank.mode) {
      addIssue(issues, {
        code: "mode-mismatch",
        message: `Question "${question.id}" uses mode "${question.mode}" in a "${questionBank.mode}" bank.`,
        questionId: question.id,
      });
    }

    const rawDimensionId: string = question.dimensionId;
    const dimensionIsValid = isDimensionId(rawDimensionId);
    if (!dimensionIsValid) {
      addIssue(issues, {
        code: "invalid-dimension",
        message: `Question "${question.id}" has invalid dimension "${rawDimensionId}".`,
        questionId: question.id,
        dimensionId: rawDimensionId,
      });
    } else {
      dimensionCounts[rawDimensionId] += 1;
      if (question.isHighDiscrimination) {
        highDiscriminationCounts[rawDimensionId] += 1;
      }
    }

    if (question.options.length !== 4) {
      addIssue(issues, {
        code: "invalid-option-count",
        message: `Question "${question.id}" must contain exactly four options.`,
        questionId: question.id,
      });
    }

    const seenOptionIds = new Set<string>();
    for (const option of question.options) {
      if (seenOptionIds.has(option.id)) {
        addIssue(issues, {
          code: "duplicate-option-id",
          message: `Option ID "${option.id}" is duplicated within question "${question.id}".`,
          questionId: question.id,
          optionId: option.id,
        });
      }
      seenOptionIds.add(option.id);

      const rawPrimaryStyleId: string = option.primaryStyleId;
      if (!isStyleId(rawPrimaryStyleId)) {
        addIssue(issues, {
          code: "invalid-style",
          message: `Option "${option.id}" has invalid primary style "${rawPrimaryStyleId}".`,
          questionId: question.id,
          optionId: option.id,
        });
      } else if (
        dimensionIsValid &&
        !STYLE_IDS_BY_DIMENSION[rawDimensionId].some(
          (styleId) => styleId === rawPrimaryStyleId,
        )
      ) {
        addIssue(issues, {
          code: "cross-dimension-style",
          message: `Primary style "${rawPrimaryStyleId}" does not belong to dimension "${rawDimensionId}".`,
          questionId: question.id,
          optionId: option.id,
          dimensionId: rawDimensionId,
        });
      }

      const secondaryStyleId = (option as { secondaryStyleId?: string })
        .secondaryStyleId;
      if (questionBank.mode === "quick" && secondaryStyleId !== undefined) {
        addIssue(issues, {
          code: "quick-secondary-style",
          message: `Quick option "${option.id}" cannot define a secondary style.`,
          questionId: question.id,
          optionId: option.id,
        });
      }

      if (secondaryStyleId !== undefined) {
        if (!isStyleId(secondaryStyleId)) {
          addIssue(issues, {
            code: "invalid-style",
            message: `Option "${option.id}" has invalid secondary style "${secondaryStyleId}".`,
            questionId: question.id,
            optionId: option.id,
          });
        } else {
          if (secondaryStyleId === rawPrimaryStyleId) {
            addIssue(issues, {
              code: "same-primary-secondary-style",
              message: `Option "${option.id}" cannot use the same primary and secondary style.`,
              questionId: question.id,
              optionId: option.id,
            });
          }
          if (
            dimensionIsValid &&
            !STYLE_IDS_BY_DIMENSION[rawDimensionId].some(
              (styleId) => styleId === secondaryStyleId,
            )
          ) {
            addIssue(issues, {
              code: "cross-dimension-style",
              message: `Secondary style "${secondaryStyleId}" does not belong to dimension "${rawDimensionId}".`,
              questionId: question.id,
              optionId: option.id,
              dimensionId: rawDimensionId,
            });
          }
        }
      }
    }

    const tieBreakOrder = (question as { tieBreakOrder?: number }).tieBreakOrder;
    if (question.isTieBreak) {
      if (
        tieBreakOrder === undefined ||
        !Number.isInteger(tieBreakOrder) ||
        tieBreakOrder <= 0
      ) {
        addIssue(issues, {
          code: "invalid-tie-break-order",
          message: `Tie-break question "${question.id}" must have a positive integer order.`,
          questionId: question.id,
        });
      } else if (dimensionIsValid) {
        const usedOrders = tieBreakOrders.get(rawDimensionId)!;
        if (usedOrders.has(tieBreakOrder)) {
          addIssue(issues, {
            code: "duplicate-tie-break-order",
            message: `Tie-break order ${tieBreakOrder} is duplicated in dimension "${rawDimensionId}".`,
            questionId: question.id,
            dimensionId: rawDimensionId,
          });
        }
        usedOrders.add(tieBreakOrder);
      }
    } else if (tieBreakOrder !== undefined) {
      addIssue(issues, {
        code: "unexpected-tie-break-order",
        message: `Non-tie-break question "${question.id}" cannot define a tie-break order.`,
        questionId: question.id,
      });
    }
  }

  for (const dimensionId of DIMENSION_ORDER) {
    const expectedCount = QUESTION_COUNTS_BY_MODE[questionBank.mode][dimensionId];
    if (dimensionCounts[dimensionId] !== expectedCount) {
      addIssue(issues, {
        code: "invalid-dimension-count",
        message: `Dimension "${dimensionId}" must contain exactly ${expectedCount} ${questionBank.mode} questions.`,
        dimensionId,
      });
    }

    const minimumHighDiscrimination =
      MIN_HIGH_DISCRIMINATION_BY_MODE[questionBank.mode];
    if (highDiscriminationCounts[dimensionId] < minimumHighDiscrimination) {
      addIssue(issues, {
        code: "insufficient-high-discrimination",
        message: `Dimension "${dimensionId}" requires at least ${minimumHighDiscrimination} high-discrimination questions.`,
        dimensionId,
      });
    }
  }

  return issues.length === 0
    ? { valid: true, issues: [] }
    : { valid: false, issues };
}
