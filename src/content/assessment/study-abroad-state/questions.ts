import {
  STUDY_ABROAD_ACTIVITY_PHASE_DEFINITIONS,
  STUDY_ABROAD_FOCUS_DEFINITIONS,
  STUDY_ABROAD_STAGE_DEFINITIONS,
} from "../../../domain/study-abroad-state";
import type {
  BilingualStateQuestion,
  BilingualStateQuestionOption,
} from "../types";

const stageOptions = STUDY_ABROAD_STAGE_DEFINITIONS.map(({ id, label, description }) =>
  Object.freeze({ value: id, label, description }),
) satisfies readonly BilingualStateQuestionOption[];

const focusOptions = STUDY_ABROAD_FOCUS_DEFINITIONS.map(({ id, label, description }) =>
  Object.freeze({ value: id, label, description }),
) satisfies readonly BilingualStateQuestionOption[];

const activityPhaseOptions = STUDY_ABROAD_ACTIVITY_PHASE_DEFINITIONS.map(
  ({ id, label, description }) => Object.freeze({ value: id, label, description }),
) satisfies readonly BilingualStateQuestionOption[];

const noSecondaryFocusOption = Object.freeze({
  value: null,
  label: { en: "No secondary focus", zhCN: "没有第二关注点" },
  description: {
    en: "Nothing else needs to be included right now.",
    zhCN: "目前没有其他需要纳入的关注点。",
  },
}) satisfies BilingualStateQuestionOption;

export const STUDY_ABROAD_STATE_QUESTIONS = Object.freeze([
  Object.freeze({
    id: "question:study-abroad-state:stage",
    sequence: 25,
    kind: "stage",
    prompt: {
      en: "Where are you in your study-abroad journey right now?",
      zhCN: "你目前处于留学旅程的哪个阶段？",
    },
    required: true,
    selection: "single",
    scoring: "none",
    options: Object.freeze(stageOptions),
  }),
  Object.freeze({
    id: "question:study-abroad-state:primary-focus",
    sequence: 26,
    kind: "primary-focus",
    prompt: {
      en: "What is taking up most of your attention right now?",
      zhCN: "目前最占据你注意力的是什么？",
    },
    required: true,
    selection: "single",
    scoring: "none",
    options: Object.freeze(focusOptions),
  }),
  Object.freeze({
    id: "question:study-abroad-state:secondary-focus",
    sequence: 27,
    kind: "secondary-focus",
    prompt: {
      en: "Anything else running in the background?",
      zhCN: "还有什么也在你心里挂着吗？",
    },
    required: false,
    selection: "single",
    scoring: "none",
    options: Object.freeze([...focusOptions, noSecondaryFocusOption]),
  }),
  Object.freeze({
    id: "question:study-abroad-state:activity-phase",
    sequence: 28,
    kind: "activity-phase",
    prompt: {
      en: "What phase does that main thing feel like right now?",
      zhCN: "这件最主要的事目前处于什么状态？",
    },
    required: true,
    selection: "single",
    scoring: "none",
    options: Object.freeze(activityPhaseOptions),
  }),
] as const satisfies readonly BilingualStateQuestion[]);
