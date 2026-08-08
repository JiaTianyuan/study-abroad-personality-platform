import type {
  StateFocusIdentity,
  StateFocusPersonalityMapping,
} from "./types";

export const STATE_FOCUS_IDENTITIES = Object.freeze([
  { focus: "language-communication", name: { en: "Subtitle Mode", zhCN: "脑内字幕模式" } },
  { focus: "applications-decisions", name: { en: "Decision Mode: 17 Tabs", zhCN: "选择模式：17个标签页" } },
  { focus: "moving-logistics", name: { en: "Life in Checklists", zhCN: "人生清单模式" } },
  { focus: "academics-coursework", name: { en: "Deadline Ecosystem", zhCN: "DDL生态系统" } },
  { focus: "social-belonging", name: { en: "Social Wi-Fi Searching", zhCN: "社交信号搜索中" } },
  { focus: "career-next-chapter", name: { en: "Next-Step Loading", zhCN: "下一步加载中" } },
] as const satisfies readonly StateFocusIdentity[]);

export const STATE_FOCUS_PERSONALITY_MAPPINGS = Object.freeze([
  { focus: "language-communication", dimensionId: "socialConnection", styleIds: ["G", "K", "L"] },
  { focus: "applications-decisions", dimensionId: "taskPlanning", styleIds: ["W", "X", "Z"] },
  { focus: "moving-logistics", dimensionId: "uncertaintyResponse", styleIds: ["C", "R", "U"] },
  { focus: "academics-coursework", dimensionId: "taskPlanning", styleIds: ["W", "X", "Z"] },
  { focus: "social-belonging", dimensionId: "socialConnection", styleIds: ["G", "K", "L"] },
  { focus: "career-next-chapter", dimensionId: "exploration", styleIds: ["N", "B", "D"] },
] as const satisfies readonly StateFocusPersonalityMapping[]);
