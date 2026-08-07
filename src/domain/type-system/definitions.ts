import type {
  DimensionDefinition,
  DimensionId,
  ExplorationStyleId,
  SocialConnectionStyleId,
  StyleDefinition,
  StyleId,
  TaskPlanningStyleId,
  UncertaintyResponseStyleId,
} from "./types";

export const TYPE_SYSTEM_VERSION = "v3.0.0" as const;

export const DIMENSION_ORDER = [
  "exploration",
  "taskPlanning",
  "socialConnection",
  "uncertaintyResponse",
] as const satisfies readonly DimensionId[];

export const EXPLORATION_STYLE_IDS = ["N", "B", "D"] as const;
export const TASK_PLANNING_STYLE_IDS = ["W", "X", "Z"] as const;
export const SOCIAL_CONNECTION_STYLE_IDS = ["G", "K", "L"] as const;
export const UNCERTAINTY_RESPONSE_STYLE_IDS = ["C", "R", "U"] as const;

export const DIMENSIONS = [
  {
    id: "exploration",
    position: 1,
    name: { en: "Exploration Approach", zhCN: "新环境探索方式" },
    styleIds: EXPLORATION_STYLE_IDS,
  },
  {
    id: "taskPlanning",
    position: 2,
    name: { en: "Task and Planning Approach", zhCN: "学习与任务推进方式" },
    styleIds: TASK_PLANNING_STYLE_IDS,
  },
  {
    id: "socialConnection",
    position: 3,
    name: { en: "Social Connection Style", zhCN: "社交连接与表达方式" },
    styleIds: SOCIAL_CONNECTION_STYLE_IDS,
  },
  {
    id: "uncertaintyResponse",
    position: 4,
    name: { en: "Uncertainty Response", zhCN: "压力与变化应对方式" },
    styleIds: UNCERTAINTY_RESPONSE_STYLE_IDS,
  },
] as const satisfies readonly DimensionDefinition[];

export const STYLES = [
  {
    id: "N",
    dimensionId: "exploration",
    name: { en: "Navigator", zhCN: "定向者" },
    definition: {
      en: "Establish bearings through reliable references, instructions, or experienced people before exploring.",
      zhCN: "先借助可靠参照、说明或有经验的人确认方向，再开始探索。",
    },
  },
  {
    id: "B",
    dimensionId: "exploration",
    name: { en: "Browser", zhCN: "试逛者" },
    definition: {
      en: "Sample several options before settling on a preferred route.",
      zhCN: "先体验几条路线或几种方法，再决定长期选择。",
    },
  },
  {
    id: "D",
    dimensionId: "exploration",
    name: { en: "Diver", zhCN: "入场者" },
    definition: {
      en: "Learn by entering the real activity quickly.",
      zhCN: "尽快开始真实行动，在过程中理解环境和规则。",
    },
  },
  {
    id: "W",
    dimensionId: "taskPlanning",
    name: { en: "Coordinator", zhCN: "统筹者" },
    definition: {
      en: "Create an ordered route while protecting the most consequential task or deadline.",
      zhCN: "安排清晰的推进顺序，同时守住最关键的任务或截止时间。",
    },
  },
  {
    id: "X",
    dimensionId: "taskPlanning",
    name: { en: "Streamliner", zhCN: "简化者" },
    definition: {
      en: "Reduce repeated friction through tools and systems.",
      zhCN: "用模板、工具、批处理或固定流程降低重复成本。",
    },
  },
  {
    id: "Z",
    dimensionId: "taskPlanning",
    name: { en: "Pacer", zhCN: "节奏调配者" },
    definition: {
      en: "Adjust timing and intensity to current energy and urgency.",
      zhCN: "根据精力、难度和紧急度灵活安排冲刺、暂停和重启。",
    },
  },
  {
    id: "G",
    dimensionId: "socialConnection",
    name: { en: "Gatherer", zhCN: "组局者" },
    definition: {
      en: "Create a practical container in which people can participate.",
      zhCN: "通过邀请、安排或共同活动，为互动创造明确入口。",
    },
  },
  {
    id: "K",
    dimensionId: "socialConnection",
    name: { en: "Kindler", zhCN: "点火者" },
    definition: {
      en: "Create momentum through questions, humor, or introductions.",
      zhCN: "用问题、玩笑、介绍或提议启动交流和气氛。",
    },
  },
  {
    id: "L",
    dimensionId: "socialConnection",
    name: { en: "Responder", zhCN: "回应者" },
    definition: {
      en: "Build connection by noticing different voices, making room, and responding thoughtfully.",
      zhCN: "留意不同人的声音和节奏，通过留出空间与适时回应建立连接。",
    },
  },
  {
    id: "C",
    dimensionId: "uncertaintyResponse",
    name: { en: "Clarifier", zhCN: "理清者" },
    definition: {
      en: "Organize what is known and verify what is reliable before choosing a response.",
      zhCN: "先整理已知信息并核实可靠性，再决定如何回应。",
    },
  },
  {
    id: "R",
    dimensionId: "uncertaintyResponse",
    name: { en: "Rerouter", zhCN: "换轨者" },
    definition: {
      en: "Leave a blocked route and move to a workable alternative.",
      zhCN: "原路径受阻时，迅速转向可执行的替代方案。",
    },
  },
  {
    id: "U",
    dimensionId: "uncertaintyResponse",
    name: { en: "Stabilizer", zhCN: "缓冲者" },
    definition: {
      en: "Lower immediate noise before choosing a response.",
      zhCN: "先降低现场噪音和冲动，在局面可判断后行动。",
    },
  },
] as const satisfies readonly StyleDefinition[];

export const STYLE_DEFINITIONS_BY_ID = Object.freeze(
  Object.fromEntries(STYLES.map((style) => [style.id, style])) as Readonly<
    Record<StyleId, StyleDefinition>
  >,
);

export const STYLE_IDS_BY_DIMENSION = Object.freeze({
  exploration: EXPLORATION_STYLE_IDS,
  taskPlanning: TASK_PLANNING_STYLE_IDS,
  socialConnection: SOCIAL_CONNECTION_STYLE_IDS,
  uncertaintyResponse: UNCERTAINTY_RESPONSE_STYLE_IDS,
}) satisfies Readonly<{
  exploration: readonly ExplorationStyleId[];
  taskPlanning: readonly TaskPlanningStyleId[];
  socialConnection: readonly SocialConnectionStyleId[];
  uncertaintyResponse: readonly UncertaintyResponseStyleId[];
}>;
