export type DimensionId =
  | "exploration"
  | "taskPlanning"
  | "socialConnection"
  | "uncertaintyResponse";

export type ExplorationStyleId = "A" | "B" | "C" | "D";
export type TaskPlanningStyleId = "W" | "X" | "Y" | "Z";
export type SocialConnectionStyleId = "G" | "H" | "K" | "L";
export type UncertaintyResponseStyleId = "M" | "R" | "U" | "V";

export type StyleId =
  | ExplorationStyleId
  | TaskPlanningStyleId
  | SocialConnectionStyleId
  | UncertaintyResponseStyleId;

export type PersonalityTypeCode =
  `${ExplorationStyleId}${TaskPlanningStyleId}${SocialConnectionStyleId}${UncertaintyResponseStyleId}`;

export type Locale = "zh-CN" | "en";
export type TestMode = "quick" | "deep";
export type StudyStage = "before" | "during" | "after";

export type LocalizedText = Readonly<{
  en: string;
  zhCN: string;
}>;

export type StyleDefinition<TStyleId extends StyleId = StyleId> = Readonly<{
  id: TStyleId;
  dimensionId: DimensionId;
  name: LocalizedText;
  definition: LocalizedText;
}>;

export type DimensionDefinition<
  TStyleId extends StyleId = StyleId,
> = Readonly<{
  id: DimensionId;
  position: 1 | 2 | 3 | 4;
  name: LocalizedText;
  styleIds: readonly TStyleId[];
}>;

export type PersonalityStyleSelection = readonly [
  ExplorationStyleId,
  TaskPlanningStyleId,
  SocialConnectionStyleId,
  UncertaintyResponseStyleId,
];
