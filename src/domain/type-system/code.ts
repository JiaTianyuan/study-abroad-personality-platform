import {
  EXPLORATION_STYLE_IDS,
  SOCIAL_CONNECTION_STYLE_IDS,
  STYLE_DEFINITIONS_BY_ID,
  TASK_PLANNING_STYLE_IDS,
  UNCERTAINTY_RESPONSE_STYLE_IDS,
} from "./definitions";
import type {
  ExplorationStyleId,
  PersonalityStyleSelection,
  PersonalityTypeCode,
  SocialConnectionStyleId,
  StyleDefinition,
  TaskPlanningStyleId,
  UncertaintyResponseStyleId,
} from "./types";

export type TypeCodeErrorReason = "invalid-length" | "invalid-character-order";

export class TypeCodeError extends Error {
  readonly reason: TypeCodeErrorReason;
  readonly input: string;

  constructor(input: string, reason: TypeCodeErrorReason) {
    const message =
      reason === "invalid-length"
        ? `Personality type code must contain exactly four characters; received ${input.length}.`
        : `Personality type code contains a character that is invalid for its position: "${input}".`;

    super(message);
    this.name = "TypeCodeError";
    this.reason = reason;
    this.input = input;
  }
}

function includesStyle<TStyleId extends string>(
  allowed: readonly TStyleId[],
  value: string,
): value is TStyleId {
  return allowed.some((styleId) => styleId === value);
}

export function createPersonalityTypeCode(
  exploration: ExplorationStyleId,
  taskPlanning: TaskPlanningStyleId,
  socialConnection: SocialConnectionStyleId,
  uncertaintyResponse: UncertaintyResponseStyleId,
): PersonalityTypeCode {
  return `${exploration}${taskPlanning}${socialConnection}${uncertaintyResponse}`;
}

export function isPersonalityTypeCode(
  value: string,
): value is PersonalityTypeCode {
  if (value.length !== 4) {
    return false;
  }

  return (
    includesStyle(EXPLORATION_STYLE_IDS, value[0]) &&
    includesStyle(TASK_PLANNING_STYLE_IDS, value[1]) &&
    includesStyle(SOCIAL_CONNECTION_STYLE_IDS, value[2]) &&
    includesStyle(UNCERTAINTY_RESPONSE_STYLE_IDS, value[3])
  );
}

export function parsePersonalityTypeCode(
  value: string,
): PersonalityStyleSelection {
  if (value.length !== 4) {
    throw new TypeCodeError(value, "invalid-length");
  }

  if (!isPersonalityTypeCode(value)) {
    throw new TypeCodeError(value, "invalid-character-order");
  }

  return [
    value[0] as ExplorationStyleId,
    value[1] as TaskPlanningStyleId,
    value[2] as SocialConnectionStyleId,
    value[3] as UncertaintyResponseStyleId,
  ];
}

export function generateAllPersonalityTypeCodes(): readonly PersonalityTypeCode[] {
  const codes: PersonalityTypeCode[] = [];

  for (const exploration of EXPLORATION_STYLE_IDS) {
    for (const taskPlanning of TASK_PLANNING_STYLE_IDS) {
      for (const socialConnection of SOCIAL_CONNECTION_STYLE_IDS) {
        for (const uncertaintyResponse of UNCERTAINTY_RESPONSE_STYLE_IDS) {
          codes.push(
            createPersonalityTypeCode(
              exploration,
              taskPlanning,
              socialConnection,
              uncertaintyResponse,
            ),
          );
        }
      }
    }
  }

  return codes;
}

export function getStyleDefinitionsForCode(
  code: PersonalityTypeCode,
): readonly [
  StyleDefinition<ExplorationStyleId>,
  StyleDefinition<TaskPlanningStyleId>,
  StyleDefinition<SocialConnectionStyleId>,
  StyleDefinition<UncertaintyResponseStyleId>,
] {
  const [exploration, taskPlanning, socialConnection, uncertaintyResponse] =
    parsePersonalityTypeCode(code);

  return [
    STYLE_DEFINITIONS_BY_ID[exploration] as StyleDefinition<ExplorationStyleId>,
    STYLE_DEFINITIONS_BY_ID[taskPlanning] as StyleDefinition<TaskPlanningStyleId>,
    STYLE_DEFINITIONS_BY_ID[
      socialConnection
    ] as StyleDefinition<SocialConnectionStyleId>,
    STYLE_DEFINITIONS_BY_ID[
      uncertaintyResponse
    ] as StyleDefinition<UncertaintyResponseStyleId>,
  ];
}
