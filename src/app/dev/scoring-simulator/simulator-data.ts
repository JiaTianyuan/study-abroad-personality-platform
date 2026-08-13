import "server-only";

import { QUICK_V2_ASSESSMENT } from "../../../content/assessment";
import { PERSONALITY_IDENTITY_CANDIDATES } from "../../../content/results/restricted/identity-candidates";

export function buildScoringSimulatorData() {
  return {
    questionBank: QUICK_V2_ASSESSMENT.personalityQuestionBank,
    typeNames: Object.fromEntries(
      PERSONALITY_IDENTITY_CANDIDATES.map(({ code, name }) => [code, name]),
    ),
  };
}
