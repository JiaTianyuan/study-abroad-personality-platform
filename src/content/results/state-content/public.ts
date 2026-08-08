import { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "../../../domain/study-abroad-state";
import type { PublicStateTeaser, StateContentHeader } from "./types";
import { STATE_CONTENT_CONTRACT_VERSION, STATE_CONTENT_VERSION } from "./versions";

export const PUBLIC_STATE_CONTENT_HEADER = Object.freeze({
  contractVersion: STATE_CONTENT_CONTRACT_VERSION,
  contentVersion: STATE_CONTENT_VERSION,
  stateTaxonomyVersion: STUDY_ABROAD_STATE_TAXONOMY_VERSION,
}) satisfies StateContentHeader;

export const PUBLIC_STATE_TEASERS = Object.freeze([
  { stage: "pre-abroad", focus: "language-communication", teaserHook: { en: "Your study-abroad life may not have started yet, but…", zhCN: "你的留学生活可能还没正式开始，但……" } },
  { stage: "pre-abroad", focus: "applications-decisions", teaserHook: { en: "You may still be saying “I’m just looking,” but…", zhCN: "你嘴上可能还在说“我再看看”，但……" } },
  { stage: "pre-abroad", focus: "moving-logistics", teaserHook: { en: "You may not have left yet, but your life has already started…", zhCN: "你的人可能还没出发，但你的生活已经开始……" } },
  { stage: "pre-abroad", focus: "academics-coursework", teaserHook: { en: "Your brain may already be moving on to the next chapter, but…", zhCN: "你可能已经开始把注意力放到下一段生活了，但……" } },
  { stage: "pre-abroad", focus: "social-belonging", teaserHook: { en: "You may not have actually met your future classmates yet, but…", zhCN: "你可能还没真正见到未来的同学，但……" } },
  { stage: "pre-abroad", focus: "career-next-chapter", teaserHook: { en: "Your next chapter may not have even started yet, but you are already…", zhCN: "你的下一段生活可能还没正式开始，但你已经开始……" } },
  { stage: "in-abroad", focus: "language-communication", teaserHook: { en: "You may have discovered that after actually moving abroad, the hardest part is often not…", zhCN: "你可能已经发现，真正到了国外以后，最难处理的往往不是……" } },
  { stage: "in-abroad", focus: "applications-decisions", teaserHook: { en: "You may have successfully answered the big question of whether to study abroad, but…", zhCN: "你可能已经成功解决了“我要不要出国”这个大问题，但……" } },
  { stage: "in-abroad", focus: "moving-logistics", teaserHook: { en: "You may have successfully moved yourself to another country, but…", zhCN: "你可能已经成功把自己搬到了另一个国家，但……" } },
  { stage: "in-abroad", focus: "academics-coursework", teaserHook: { en: "You may have discovered that university deadlines rarely arrive one at a time—they tend to…", zhCN: "你可能已经发现，大学里的DDL并不是一个一个来的，而是……" } },
  { stage: "in-abroad", focus: "social-belonging", teaserHook: { en: "You may already know quite a few people, but feeling like you actually have “your people” here often starts when…", zhCN: "你可能已经认识了不少人，但真正开始觉得“我在这里有自己人了”往往要等到……" } },
  { stage: "in-abroad", focus: "career-next-chapter", teaserHook: { en: "You may have come here primarily to study, but at some point…", zhCN: "你可能本来只是来上学的，但不知道从什么时候开始……" } },
  { stage: "post-abroad", focus: "language-communication", teaserHook: { en: "Your study-abroad chapter may already be over, but…", zhCN: "你可能已经结束了那段留学生活，但……" } },
  { stage: "post-abroad", focus: "applications-decisions", teaserHook: { en: "You may have expected a lot of things to become clearer once studying abroad was over, but…", zhCN: "你可能原本以为，留学结束以后很多事情终于会变得明确，但……" } },
  { stage: "post-abroad", focus: "moving-logistics", teaserHook: { en: "You may have started this chapter with only a few suitcases, but now…", zhCN: "你当初可能只带着几个箱子开始这段生活，但现在……" } },
  { stage: "post-abroad", focus: "academics-coursework", teaserHook: { en: "You may have left that familiar academic routine behind, but…", zhCN: "你可能已经离开了那段熟悉的课程生活，但……" } },
  { stage: "post-abroad", focus: "social-belonging", teaserHook: { en: "You may not have actually lost the people you met while studying abroad, but…", zhCN: "你可能没有真正失去那些留学时认识的人，但……" } },
  { stage: "post-abroad", focus: "career-next-chapter", teaserHook: { en: "You may have said “I’ll figure it out after graduation” plenty of times, but now…", zhCN: "你以前可能说过很多次“毕业以后再看”，但现在……" } },
] as const satisfies readonly PublicStateTeaser[]);

export class PublicStateTeaserLookupError extends Error {
  constructor(stage: unknown, focus: unknown) {
    super(`No public State teaser exists for stage "${String(stage)}" and focus "${String(focus)}".`);
    this.name = "PublicStateTeaserLookupError";
  }
}

export function getPublicStateTeaser(stage: unknown, focus: unknown): PublicStateTeaser {
  const record = PUBLIC_STATE_TEASERS.find(
    (item) => item.stage === stage && item.focus === focus,
  );
  if (!record) throw new PublicStateTeaserLookupError(stage, focus);
  return record;
}
