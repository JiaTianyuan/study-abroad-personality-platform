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

export const TYPE_SYSTEM_VERSION = "v2.0.0" as const;

export const DIMENSION_ORDER = [
  "exploration",
  "taskPlanning",
  "socialConnection",
  "uncertaintyResponse",
] as const satisfies readonly DimensionId[];

export const EXPLORATION_STYLE_IDS = ["A", "B", "C", "D"] as const;
export const TASK_PLANNING_STYLE_IDS = ["W", "X", "Y", "Z"] as const;
export const SOCIAL_CONNECTION_STYLE_IDS = ["G", "H", "K", "L"] as const;
export const UNCERTAINTY_RESPONSE_STYLE_IDS = ["M", "R", "U", "V"] as const;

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
    id: "A",
    dimensionId: "exploration",
    name: { en: "Anchor", zhCN: "落锚者" },
    definition: {
      en: "Establish a dependable reference first, then explore outward.",
      zhCN: "先确认一个可靠的落脚点、规则或参照，再向外探索。",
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
    id: "C",
    dimensionId: "exploration",
    name: { en: "Guide-Seeker", zhCN: "借路者" },
    definition: {
      en: "Use available people or guidance to gain traction in unfamiliar settings.",
      zhCN: "借助他人经验、说明或现成指引，快速理解陌生环境。",
    },
  },
  {
    id: "D",
    dimensionId: "exploration",
    name: { en: "Diver", zhCN: "先行者" },
    definition: {
      en: "Learn by entering the real activity quickly.",
      zhCN: "尽快开始真实行动，在过程中理解环境和规则。",
    },
  },
  {
    id: "W",
    dimensionId: "taskPlanning",
    name: { en: "Pathmaker", zhCN: "铺路者" },
    definition: {
      en: "Turn work into an ordered route with milestones.",
      zhCN: "先拆出顺序、时间点和里程碑，再沿计划推进。",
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
    id: "Y",
    dimensionId: "taskPlanning",
    name: { en: "Priority Keeper", zhCN: "主次守门员" },
    definition: {
      en: "Protect the most consequential task or constraint first.",
      zhCN: "先识别最重要的任务、截止时间或限制条件，并优先守住它。",
    },
  },
  {
    id: "Z",
    dimensionId: "taskPlanning",
    name: { en: "Rhythm Adapter", zhCN: "节奏调配者" },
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
    id: "H",
    dimensionId: "socialConnection",
    name: { en: "Harmonizer", zhCN: "调频者" },
    definition: {
      en: "Make room for different voices and interaction speeds.",
      zhCN: "留意不同人的节奏，帮助互动容纳更多表达方式。",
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
    name: { en: "Listener", zhCN: "接球者" },
    definition: {
      en: "Build connection through attention and well-timed responses.",
      zhCN: "通过观察、追问和适时回应建立理解与关系。",
    },
  },
  {
    id: "M",
    dimensionId: "uncertaintyResponse",
    name: { en: "Mapper", zhCN: "拆解者" },
    definition: {
      en: "Make uncertainty visible as facts, options, and next steps.",
      zhCN: "把混乱整理成事实、选项和下一步。",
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
    name: { en: "Stabilizer", zhCN: "稳场者" },
    definition: {
      en: "Lower immediate noise before choosing a response.",
      zhCN: "先降低现场噪音和冲动，在局面可判断后行动。",
    },
  },
  {
    id: "V",
    dimensionId: "uncertaintyResponse",
    name: { en: "Verifier", zhCN: "核验者" },
    definition: {
      en: "Confirm uncertain claims before committing.",
      zhCN: "先用可靠来源或直接检查确认关键信息，再作决定。",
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
