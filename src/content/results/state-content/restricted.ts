import { STUDY_ABROAD_STATE_TAXONOMY_VERSION } from "../../../domain/study-abroad-state";
import type {
  LockedStateReveal,
  StateContentHeader,
  StatePhaseTitle,
} from "./types";
import { STATE_CONTENT_CONTRACT_VERSION, STATE_CONTENT_VERSION } from "./versions";

export const RESTRICTED_STATE_CONTENT_HEADER = Object.freeze({
  contractVersion: STATE_CONTENT_CONTRACT_VERSION,
  contentVersion: STATE_CONTENT_VERSION,
  stateTaxonomyVersion: STUDY_ABROAD_STATE_TAXONOMY_VERSION,
}) satisfies StateContentHeader;

export const LOCKED_STATE_REVEALS = Object.freeze([
  { stage: "pre-abroad", focus: "language-communication", lockedReveal: { en: "…your browser history strongly disagrees.", zhCN: "……你的浏览记录显然不同意。" } },
  { stage: "pre-abroad", focus: "applications-decisions", lockedReveal: { en: "…your browser has already prepared seventeen different versions of your future.", zhCN: "……你的浏览器已经替你准备好了十七种不同版本的未来。" } },
  { stage: "pre-abroad", focus: "moving-logistics", lockedReveal: { en: "…sorting itself into “confirmed,” “not confirmed,” and “I think I confirmed that.”", zhCN: "……按“确认了 / 还没确认 / 我记得好像确认了”分类。" } },
  { stage: "pre-abroad", focus: "academics-coursework", lockedReveal: { en: "…your current coursework clearly never received the “studying abroad soon” memo.", zhCN: "……你现在的课程显然没有收到“即将出国”的暂停通知。" } },
  { stage: "pre-abroad", focus: "social-belonging", lockedReveal: { en: "…your brain may already be quietly sorting out who could eventually become “your people.”", zhCN: "……你的脑子已经开始默默判断：这个人以后会不会变成“自己人”。" } },
  { stage: "pre-abroad", focus: "career-next-chapter", lockedReveal: { en: "…opening browser tabs on behalf of a version of yourself several years from now.", zhCN: "……替几年后的自己打开浏览器标签页了。" } },
  { stage: "in-abroad", focus: "language-communication", lockedReveal: { en: "…understanding—it is understanding perfectly and then suddenly having no idea what to say next.", zhCN: "……“听不懂”，而是听懂以后突然不知道该怎么接。" } },
  { stage: "in-abroad", focus: "applications-decisions", lockedReveal: { en: "…studying abroad seems to have simply divided it into fifteen smaller decisions and sent them back to you.", zhCN: "……留学生活只是把它拆成十五个更小的问题继续发给你。" } },
  { stage: "in-abroad", focus: "moving-logistics", lockedReveal: { en: "…life seems to have treated that as the prerequisite for unlocking even more logistics.", zhCN: "……生活似乎认为这只是解锁更多物流任务的前置条件。" } },
  { stage: "in-abroad", focus: "academics-coursework", lockedReveal: { en: "…know each other, introduce their friends, and eventually all show up in the same week.", zhCN: "……会互相认识、互相介绍，最后一起出现在同一周。" } },
  { stage: "in-abroad", focus: "social-belonging", lockedReveal: { en: "…hanging out no longer needs an event, a plan, or a reason—just “food?”", zhCN: "……你们终于不需要每次提前计划，随口一句“吃饭吗”也能见面。" } },
  { stage: "in-abroad", focus: "career-next-chapter", lockedReveal: { en: "…“finding a job someday” quietly turned into “should I apply to this one this week?”", zhCN: "……“以后找工作”悄悄变成了“这周要不要投这个”。" } },
  { stage: "post-abroad", focus: "language-communication", lockedReveal: { en: "…some of your language habits clearly never received the “we’re done here” memo.", zhCN: "……有些语言习惯显然没有收到“已经回来了”的通知。" } },
  { stage: "post-abroad", focus: "applications-decisions", lockedReveal: { en: "…reality seems to have upgraded “Where should I study?” into “Where exactly am I building the next part of my life?”", zhCN: "……现实只是把“我要去哪上学”升级成了“我接下来到底要去哪生活”。" } },
  { stage: "post-abroad", focus: "moving-logistics", lockedReveal: { en: "…it seems to require a small logistics department to pack the last few years back into them.", zhCN: "……你似乎需要一个小型物流部门才能把这些年重新装进去。" } },
  { stage: "post-abroad", focus: "academics-coursework", lockedReveal: { en: "…your brain may still occasionally scan ordinary dates to make sure they are not secretly deadlines.", zhCN: "……你的脑子偶尔还是会把普通日期扫描一遍，确认它是不是某种DDL。" } },
  { stage: "post-abroad", focus: "social-belonging", lockedReveal: { en: "…“food downstairs?” may have slowly turned into “what time is it where you are?”", zhCN: "……“下楼吃饭吗”已经慢慢变成了“你那边现在几点”。" } },
  { stage: "post-abroad", focus: "career-next-chapter", lockedReveal: { en: "…you have actually become the version of yourself who was supposed to figure it out later.", zhCN: "……你已经真的活到了当初那个负责“以后再看”的自己。" } },
] as const satisfies readonly LockedStateReveal[]);

const p = (
  stage: StatePhaseTitle["stage"], focus: StatePhaseTitle["focus"],
  activityPhase: StatePhaseTitle["activityPhase"], en: string, zhCN: string,
): StatePhaseTitle => ({ stage, focus, activityPhase, title: { en, zhCN } });

export const STATE_PHASE_TITLES = Object.freeze([
  p("pre-abroad", "language-communication", "preparing", "English Tabs Multiplying", "英语标签页正在繁殖"),
  p("pre-abroad", "language-communication", "active", "Language Grind: Currently Running", "语言副本正在运行"),
  p("pre-abroad", "language-communication", "waiting", "Score Refresh Season", "成绩刷新季"),
  p("pre-abroad", "language-communication", "transitioning", "Okay… Now It’s Real", "好，现在真要出发了"),
  p("pre-abroad", "applications-decisions", "preparing", "Research Rabbit Hole", "选校兔子洞"),
  p("pre-abroad", "applications-decisions", "active", "Application Factory: Open", "申请流水线营业中"),
  p("pre-abroad", "applications-decisions", "waiting", "Portal Refresh Season", "申请系统刷新季"),
  p("pre-abroad", "applications-decisions", "transitioning", "Offer Accepted, Brain Not Yet", "Offer到了，脑子还没到"),
  p("pre-abroad", "moving-logistics", "preparing", "Checklist Population Boom", "清单人口爆炸"),
  p("pre-abroad", "moving-logistics", "active", "Admin Side Quest Marathon", "手续支线马拉松"),
  p("pre-abroad", "moving-logistics", "waiting", "Confirmation Pending", "等待确认中"),
  p("pre-abroad", "moving-logistics", "transitioning", "Departure Mode: Real", "出发模式：来真的了"),
  p("pre-abroad", "academics-coursework", "preparing", "Academic Buffering", "学业缓冲加载中"),
  p("pre-abroad", "academics-coursework", "active", "Two-Calendar Semester", "双日历学期"),
  p("pre-abroad", "academics-coursework", "waiting", "Grade Portal Suspense", "成绩页面悬念"),
  p("pre-abroad", "academics-coursework", "transitioning", "Last-Semester Physics", "最后阶段物理学"),
  p("pre-abroad", "social-belonging", "preparing", "People Preview Mode", "真人预览模式"),
  p("pre-abroad", "social-belonging", "active", "Group Chat Field Test", "群聊实战测试"),
  p("pre-abroad", "social-belonging", "waiting", "Reply Pending", "回复待加载"),
  p("pre-abroad", "social-belonging", "transitioning", "Online to Real Life", "网友即将线下加载"),
  p("pre-abroad", "career-next-chapter", "preparing", "Future Tab Collection", "未来标签页收藏夹"),
  p("pre-abroad", "career-next-chapter", "active", "Career Side Quest Started", "职业支线已开启"),
  p("pre-abroad", "career-next-chapter", "waiting", "Application Status: Existing", "申请状态：它还在"),
  p("pre-abroad", "career-next-chapter", "transitioning", "Next Chapter Detected", "下一阶段已检测"),
  p("in-abroad", "language-communication", "preparing", "Sentence Preloading", "句子预加载"),
  p("in-abroad", "language-communication", "active", "Live Language Mode", "实时语言模式"),
  p("in-abroad", "language-communication", "waiting", "Message Tone Laboratory", "消息语气实验室"),
  p("in-abroad", "language-communication", "transitioning", "Thinking Without Subtitles", "字幕开始消失"),
  p("in-abroad", "applications-decisions", "preparing", "Option Inventory", "选项盘点中"),
  p("in-abroad", "applications-decisions", "active", "Decision Stack Overflow", "选择堆栈溢出"),
  p("in-abroad", "applications-decisions", "waiting", "Decision Made, Consequences Loading", "决定已做，后续加载中"),
  p("in-abroad", "applications-decisions", "transitioning", "Old Plan, New Version", "原计划，新版本"),
  p("in-abroad", "moving-logistics", "preparing", "Move Number Two", "第二次搬家预加载"),
  p("in-abroad", "moving-logistics", "active", "Adulting Side Quest", "生活支线进行中"),
  p("in-abroad", "moving-logistics", "waiting", "Someone Else Has the Package", "东西现在在别人手里"),
  p("in-abroad", "moving-logistics", "transitioning", "Home, Version 2", "住处更新到V2"),
  p("in-abroad", "academics-coursework", "preparing", "Academic Threat Detection", "学业雷达已开启"),
  p("in-abroad", "academics-coursework", "active", "Deadline Ecosystem: Live", "DDL生态：运行中"),
  p("in-abroad", "academics-coursework", "waiting", "Grade Portal Theatre", "成绩页面剧场"),
  p("in-abroad", "academics-coursework", "transitioning", "Post-Deadline Amnesia", "DDL后失忆期"),
  p("in-abroad", "social-belonging", "preparing", "Social Battery Scheduling", "社交电量排期中"),
  p("in-abroad", "social-belonging", "active", "Plans Became People", "活动开始变成人"),
  p("in-abroad", "social-belonging", "waiting", "Group Chat Schrödinger Mode", "群聊薛定谔状态"),
  p("in-abroad", "social-belonging", "transitioning", "Somewhere Started Feeling Normal", "这里开始像日常了"),
  p("in-abroad", "career-next-chapter", "preparing", "Résumé Version 17", "简历第17版"),
  p("in-abroad", "career-next-chapter", "active", "Application Tabs: Live", "投递标签页：运行中"),
  p("in-abroad", "career-next-chapter", "waiting", "Inbox Heart-Rate Mode", "邮箱心率模式"),
  p("in-abroad", "career-next-chapter", "transitioning", "Student Mode, Plus One", "学生模式 +1"),
  p("post-abroad", "language-communication", "preparing", "Language Mode Reboot", "语言模式重新启动"),
  p("post-abroad", "language-communication", "active", "Code-Switching Installed", "双语切换已安装"),
  p("post-abroad", "language-communication", "waiting", "Sent Message, Still Editing", "消息发完，脑子还在改"),
  p("post-abroad", "language-communication", "transitioning", "Home Language, New Settings", "母语系统，新设置"),
  p("post-abroad", "applications-decisions", "preparing", "Next-Chapter Research Hole", "下一章资料黑洞"),
  p("post-abroad", "applications-decisions", "active", "Decision Board: Live", "人生选择面板：运行中"),
  p("post-abroad", "applications-decisions", "waiting", "Future Pending", "未来状态：待定"),
  p("post-abroad", "applications-decisions", "transitioning", "New Default Loading", "新默认生活加载中"),
  p("post-abroad", "moving-logistics", "preparing", "Exit Checklist Spawning", "离场清单正在繁殖"),
  p("post-abroad", "moving-logistics", "active", "Apartment Deconstruction Mode", "房间拆解模式"),
  p("post-abroad", "moving-logistics", "waiting", "Deposit Pending", "押金状态：处理中"),
  p("post-abroad", "moving-logistics", "transitioning", "Home, But Different", "回来了，但不是原样"),
  p("post-abroad", "academics-coursework", "preparing", "Student Mode Reinstall", "学生模式重新安装"),
  p("post-abroad", "academics-coursework", "active", "DDL Ecosystem: Reopened", "DDL生态：重新营业"),
  p("post-abroad", "academics-coursework", "waiting", "Result Pending, Again", "结果待出，又来了"),
  p("post-abroad", "academics-coursework", "transitioning", "No Homework, Now What?", "没有作业了，然后呢"),
  p("post-abroad", "social-belonging", "preparing", "Reunion Logistics", "重聚物流规划中"),
  p("post-abroad", "social-belonging", "active", "Old Friends, New Coordinates", "老朋友，新坐标"),
  p("post-abroad", "social-belonging", "waiting", "Group Chat Still Alive", "群聊尚未死亡"),
  p("post-abroad", "social-belonging", "transitioning", "Belonging, Multiple Locations", "归属感，多地运行"),
  p("post-abroad", "career-next-chapter", "preparing", "Professional Mode Booting", "职业模式启动中"),
  p("post-abroad", "career-next-chapter", "active", "Future Me Is Clocked In", "未来的我已经打卡"),
  p("post-abroad", "career-next-chapter", "waiting", "Next Move Pending", "下一步状态：待更新"),
  p("post-abroad", "career-next-chapter", "transitioning", "Student Label Uninstalled", "学生标签已卸载"),
] satisfies readonly StatePhaseTitle[]);

export class RestrictedStateContentLookupError extends Error {
  constructor(kind: string, keys: readonly unknown[]) {
    super(`No restricted State ${kind} exists for ${keys.map(String).join(" / ")}.`);
    this.name = "RestrictedStateContentLookupError";
  }
}

export function getLockedStateReveal(stage: unknown, focus: unknown): LockedStateReveal {
  const record = LOCKED_STATE_REVEALS.find(
    (item) => item.stage === stage && item.focus === focus,
  );
  if (!record) throw new RestrictedStateContentLookupError("reveal", [stage, focus]);
  return record;
}

export function getStatePhaseTitle(
  stage: unknown, focus: unknown, activityPhase: unknown,
): StatePhaseTitle {
  const record = STATE_PHASE_TITLES.find(
    (item) => item.stage === stage && item.focus === focus && item.activityPhase === activityPhase,
  );
  if (!record) {
    throw new RestrictedStateContentLookupError("phase title", [stage, focus, activityPhase]);
  }
  return record;
}
