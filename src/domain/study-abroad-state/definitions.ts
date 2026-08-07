import type {
  StudyAbroadActivityPhase,
  StudyAbroadFocus,
  StudyAbroadStage,
  StudyAbroadStateDefinition,
} from "./types";

export const STUDY_ABROAD_STAGES = [
  "pre-abroad",
  "in-abroad",
  "post-abroad",
] as const satisfies readonly StudyAbroadStage[];

export const STUDY_ABROAD_FOCUSES = [
  "language-communication",
  "applications-decisions",
  "moving-logistics",
  "academics-coursework",
  "social-belonging",
  "career-next-chapter",
] as const satisfies readonly StudyAbroadFocus[];

export const STUDY_ABROAD_ACTIVITY_PHASES = [
  "preparing",
  "active",
  "waiting",
  "transitioning",
] as const satisfies readonly StudyAbroadActivityPhase[];

export const STUDY_ABROAD_STAGE_DEFINITIONS = [
  {
    id: "pre-abroad",
    label: { en: "Before Studying Abroad", zhCN: "留学前" },
    description: {
      en: "Preparing, applying, deciding, or waiting to leave.",
      zhCN: "正在准备、申请、做决定或等待出发。",
    },
  },
  {
    id: "in-abroad",
    label: { en: "Currently Abroad", zhCN: "正在留学" },
    description: {
      en: "Studying, settling in, working, or transitioning abroad.",
      zhCN: "正在海外学习、适应生活、工作或经历转折。",
    },
  },
  {
    id: "post-abroad",
    label: { en: "After Studying Abroad", zhCN: "留学后" },
    description: {
      en: "Graduated, returned, working, or deciding what comes next.",
      zhCN: "已经毕业、回国、工作或思考下一阶段。",
    },
  },
] as const satisfies readonly StudyAbroadStateDefinition<StudyAbroadStage>[];

export const STUDY_ABROAD_FOCUS_DEFINITIONS = [
  {
    id: "language-communication",
    label: { en: "Language & Communication", zhCN: "语言与沟通" },
    description: {
      en: "Language preparation, IELTS, academic English, or everyday communication.",
      zhCN: "语言准备、雅思、学术英语或日常沟通。",
    },
  },
  {
    id: "applications-decisions",
    label: { en: "Applications & Decisions", zhCN: "申请与选择" },
    description: {
      en: "Applications, offers, or choosing a school, program, or next option.",
      zhCN: "申请、录取，或选择学校、项目和下一步方向。",
    },
  },
  {
    id: "moving-logistics",
    label: { en: "Moving & Logistics", zhCN: "搬迁与行前安排" },
    description: {
      en: "Documents, housing, travel, packing, arrival, or moving home.",
      zhCN: "材料、住宿、出行、打包、抵达或回程安排。",
    },
  },
  {
    id: "academics-coursework",
    label: { en: "Academics & Coursework", zhCN: "学业与课程" },
    description: {
      en: "Classes, assignments, exams, grades, or research workload.",
      zhCN: "课程、作业、考试、成绩或研究任务。",
    },
  },
  {
    id: "social-belonging",
    label: { en: "Social Life & Belonging", zhCN: "社交与归属感" },
    description: {
      en: "Friends, roommates, clubs, shared living, or finding community.",
      zhCN: "朋友、室友、社团、合住生活或寻找归属感。",
    },
  },
  {
    id: "career-next-chapter",
    label: { en: "Career & Next Chapter", zhCN: "职业与下一阶段" },
    description: {
      en: "Internships, co-op, job search, graduation, work, or what comes next.",
      zhCN: "实习、带薪实习、求职、毕业、工作或下一阶段。",
    },
  },
] as const satisfies readonly StudyAbroadStateDefinition<StudyAbroadFocus>[];

export const STUDY_ABROAD_ACTIVITY_PHASE_DEFINITIONS = [
  {
    id: "preparing",
    label: { en: "Preparing", zhCN: "准备中" },
    description: {
      en: "Getting ready to begin or take the next step.",
      zhCN: "正在为开始或下一步做准备。",
    },
  },
  {
    id: "active",
    label: { en: "Actively Handling It", zhCN: "正在进行" },
    description: {
      en: "It is taking active attention right now.",
      zhCN: "这件事正在占据主要注意力。",
    },
  },
  {
    id: "waiting",
    label: { en: "Waiting", zhCN: "等待中" },
    description: {
      en: "Waiting for a decision, date, response, or next move.",
      zhCN: "正在等待决定、日期、回复或下一步。",
    },
  },
  {
    id: "transitioning",
    label: { en: "Transitioning", zhCN: "转换中" },
    description: {
      en: "Closing one chapter and moving into another.",
      zhCN: "正在结束一个阶段并进入下一个阶段。",
    },
  },
] as const satisfies readonly StudyAbroadStateDefinition<StudyAbroadActivityPhase>[];

function includes<TValue extends string>(
  values: readonly TValue[],
  value: unknown,
): value is TValue {
  return typeof value === "string" && values.some((item) => item === value);
}

export function isStudyAbroadStage(value: unknown): value is StudyAbroadStage {
  return includes(STUDY_ABROAD_STAGES, value);
}

export function isStudyAbroadFocus(value: unknown): value is StudyAbroadFocus {
  return includes(STUDY_ABROAD_FOCUSES, value);
}

export function isStudyAbroadActivityPhase(
  value: unknown,
): value is StudyAbroadActivityPhase {
  return includes(STUDY_ABROAD_ACTIVITY_PHASES, value);
}
