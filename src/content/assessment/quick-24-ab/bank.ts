import type { BinaryAnswerValue } from "../../../domain/scoring";
import type { LocalizedText } from "../../../domain/type-system";
import { QUICK_24_QUESTION_BANK } from "../quick-24";
import type {
  BehavioralChoice,
  BilingualBehavioralQuickQuestion,
  BilingualBehavioralQuickQuestionBank,
} from "../types";

export const QUICK_24_AB_BANK_VERSION = "quick-81-v1-rc.2" as const;

type BehavioralCopy = Readonly<{
  prompt: LocalizedText;
  optionA: LocalizedText;
  optionB: LocalizedText;
}>;

const BEHAVIORAL_COPY = [
  {
    prompt: { en: "With a free hour in a new neighbourhood, how do you begin?", zhCN: "陌生街区里有一小时空闲，你会怎么开始？" },
    optionA: { en: "Start from one chosen landmark and explore around it.", zhCN: "选定一个地标，围绕它慢慢探索" },
    optionB: { en: "Sample several streets and see what catches your attention.", zhCN: "先逛几条街，看看哪里更吸引你" },
  },
  {
    prompt: { en: "You have an open afternoon for studying. How do you choose what comes first?", zhCN: "下午可以自由学习，你会怎样安排先后？" },
    optionA: { en: "Choose tasks according to your energy in the moment.", zhCN: "按当下精力选择要做的任务" },
    optionB: { en: "Follow an order you decided beforehand.", zhCN: "照提前定好的顺序逐项进行" },
  },
  {
    prompt: { en: "A group chat has gone quiet. What do you naturally do?", zhCN: "群聊慢下来时，你通常会怎么接？" },
    optionA: { en: "Introduce a fresh question or topic.", zhCN: "抛出一个新问题或新话题" },
    optionB: { en: "Respond to the last message and build from there.", zhCN: "回应上一条消息，顺着聊下去" },
  },
  {
    prompt: { en: "An optional event description feels vague. What is your next move?", zhCN: "可选活动介绍得有点模糊，你会怎么做？" },
    optionA: { en: "Choose a different activity that already feels workable.", zhCN: "换一个更容易直接决定的活动" },
    optionB: { en: "Look more closely at this activity before deciding.", zhCN: "再了解一下这个活动的具体情况" },
  },
  {
    prompt: { en: "At a casual craft workshop, how do you get started?", zhCN: "参加轻松手作活动时，你会怎么开始？" },
    optionA: { en: "Use the example card to orient yourself first.", zhCN: "先看看示例卡，找到大致方向" },
    optionB: { en: "Begin making something and learn through the process.", zhCN: "直接动手，在制作中慢慢了解" },
  },
  {
    prompt: { en: "You have a flexible study session ahead. How do you shape it?", zhCN: "一段学习时间可以自由安排，你会怎么组织？" },
    optionA: { en: "Arrange tasks around your current energy.", zhCN: "根据当下精力安排不同任务" },
    optionB: { en: "Use a process you can repeat across study sessions.", zhCN: "沿用一套可以反复使用的流程" },
  },
  {
    prompt: { en: "An optional online discussion needs a starting point. What do you suggest?", zhCN: "轻松的线上讨论需要开场，你会提议什么？" },
    optionA: { en: "Open with a playful question for anyone to pick up.", zhCN: "先抛出一个有趣问题，让大家自由接话" },
    optionB: { en: "Invite everyone to share one recent discovery in turn.", zhCN: "请大家轮流分享一个最近的新发现" },
  },
  {
    prompt: { en: "A non-urgent group chat suddenly gets busy. What helps first?", zhCN: "不用马上回应的群聊突然很热闹，你会先做什么？" },
    optionA: { en: "Silence notifications briefly and make some room.", zhCN: "先短暂静音，给自己留一点空间" },
    optionB: { en: "Organize the messages into a clear outline.", zhCN: "先把消息整理出清晰的脉络" },
  },
  {
    prompt: { en: "You arrive at a club fair. How do you choose where to spend time?", zhCN: "到了社团招新现场，你会怎样选择？" },
    optionA: { en: "Browse several groups before settling on one.", zhCN: "先看看几个社团，再决定停在哪里" },
    optionB: { en: "Join the first activity that catches your attention.", zhCN: "加入第一个吸引你的现场活动" },
  },
  {
    prompt: { en: "You are setting up a personal study project. What gives it structure?", zhCN: "开始一个个人学习项目时，你会用什么来组织？" },
    optionA: { en: "Build the project around a series of milestones.", zhCN: "围绕一个个阶段节点向前推进" },
    optionB: { en: "Build the project around reusable templates and routines.", zhCN: "围绕可复用的模板和固定流程推进" },
  },
  {
    prompt: { en: "A casual group discussion is underway. How do you contribute?", zhCN: "轻松的小组讨论正在进行，你会怎样加入？" },
    optionA: { en: "Pick up a point already raised and develop it.", zhCN: "接住已有观点，再把它往下展开" },
    optionB: { en: "Suggest a quick round so everyone can share a view.", zhCN: "提议大家轮流说说各自的看法" },
  },
  {
    prompt: { en: "A casual study session starts to feel scattered. What do you do?", zhCN: "轻松学习时思路有些散，你会怎么处理？" },
    optionA: { en: "Narrow your attention to one part for a while.", zhCN: "把注意力收回到其中一个部分" },
    optionB: { en: "Switch to a different study approach.", zhCN: "换一种学习方式重新进入状态" },
  },
  {
    prompt: { en: "You are choosing a study spot for a free afternoon. How do you decide?", zhCN: "空闲下午要选学习地点，你会怎么决定？" },
    optionA: { en: "Try several spots and compare how they feel.", zhCN: "先试几个地方，感受一下再决定" },
    optionB: { en: "Start with one place that was recommended to you.", zhCN: "从别人推荐的一个地点开始" },
  },
  {
    prompt: { en: "Several optional errands could fit into your weekend. How do you approach them?", zhCN: "周末有几件可选小事，你会怎样安排？" },
    optionA: { en: "Choose their order before the day begins.", zhCN: "提前排好先后顺序" },
    optionB: { en: "Decide on the day according to your energy.", zhCN: "当天根据精力再决定做什么" },
  },
  {
    prompt: { en: "Someone shares an everyday mishap. How do you respond?", zhCN: "别人说起一件日常小插曲，你会怎么回应？" },
    optionA: { en: "Respond directly to the point they were making.", zhCN: "回应对方真正想说的重点" },
    optionB: { en: "Use a little humor to keep the exchange moving.", zhCN: "用一点幽默让交流继续下去" },
  },
  {
    prompt: { en: "A casual plan could take two different forms. How do you move forward?", zhCN: "一项轻松安排有两种形式，你会怎么推进？" },
    optionA: { en: "Compare the details of both forms before choosing.", zhCN: "先比较两种形式的具体细节" },
    optionB: { en: "Choose one form and shape the plan around it.", zhCN: "先选一种，再围绕它继续安排" },
  },
  {
    prompt: { en: "You arrive at orientation. How do you find your way into it?", zhCN: "到了迎新活动现场，你会怎样进入状态？" },
    optionA: { en: "Join the first activity and learn as you go.", zhCN: "先加入一个活动，边参与边了解" },
    optionB: { en: "Read through the schedule and choose from the overview.", zhCN: "先看完整体流程，再从中选择" },
  },
  {
    prompt: { en: "You are practising a new hobby over several days. What keeps it going?", zhCN: "连续几天练习新爱好时，你会怎么持续？" },
    optionA: { en: "Reuse the same session format each day.", zhCN: "每天沿用同一套练习流程" },
    optionB: { en: "Vary each session with your energy that day.", zhCN: "根据当天状态改变练习安排" },
  },
  {
    prompt: { en: "A casual welcome gathering is beginning. What opening feels natural?", zhCN: "轻松的欢迎活动刚开始，你会怎样开场？" },
    optionA: { en: "Suggest a quick round of introductions.", zhCN: "提议大家简单轮流介绍自己" },
    optionB: { en: "Open with a playful question for the group.", zhCN: "先向大家抛出一个有趣问题" },
  },
  {
    prompt: { en: "A low-stakes choice is making your thoughts feel crowded. What helps first?", zhCN: "一个小选择让思绪有些拥挤，你会先做什么？" },
    optionA: { en: "Map out the details you already know.", zhCN: "把已经知道的细节整理出来" },
    optionB: { en: "Create a quieter moment before engaging with it.", zhCN: "先留出安静片刻，再回来处理" },
  },
  {
    prompt: { en: "It is your first free afternoon in a new area. What do you do?", zhCN: "在新地方迎来第一个空闲下午，你会怎么过？" },
    optionA: { en: "Choose one nearby place and explore it directly.", zhCN: "选一个附近的地方，直接去探索" },
    optionB: { en: "Compare several possible destinations before choosing.", zhCN: "先比较几个目的地，再做选择" },
  },
  {
    prompt: { en: "You are organizing a month of optional reading. What system fits?", zhCN: "安排一个月的自选阅读时，你会用哪种方式？" },
    optionA: { en: "Use one repeatable system to track the reading.", zhCN: "用一套可复用的系统持续记录" },
    optionB: { en: "Map the reading into a series of stages.", zhCN: "把阅读内容划成几个阶段推进" },
  },
  {
    prompt: { en: "A new club chat is finding its rhythm. How do you join in?", zhCN: "新的社团群聊正在热起来，你会怎样参与？" },
    optionA: { en: "Invite everyone to share around one topic.", zhCN: "邀请大家围绕一个话题分享" },
    optionB: { en: "Develop a theme that is already emerging.", zhCN: "顺着已经出现的主题继续展开" },
  },
  {
    prompt: { en: "A free-afternoon plan has become scattered. What gets it moving again?", zhCN: "空闲下午的安排有些散乱，你会怎么调整？" },
    optionA: { en: "Switch to a different approach for the afternoon.", zhCN: "换一种方式重新安排这个下午" },
    optionB: { en: "Narrow the current plan to one main focus.", zhCN: "把当前安排收拢到一个重点" },
  },
] as const satisfies readonly BehavioralCopy[];

if (BEHAVIORAL_COPY.length !== QUICK_24_QUESTION_BANK.questions.length) {
  throw new Error("The RC2 behavioral copy must cover all 24 RC1 questions.");
}

const QUESTIONS = QUICK_24_QUESTION_BANK.questions.map((question, index) => {
  const copy = BEHAVIORAL_COPY[index];
  return Object.freeze({
    ...question,
    prompt: Object.freeze(copy.prompt),
    options: Object.freeze([
      Object.freeze({ choice: "a" as const, scoreAs: "yes" as const, text: Object.freeze(copy.optionA) }),
      Object.freeze({ choice: "b" as const, scoreAs: "no" as const, text: Object.freeze(copy.optionB) }),
    ] as const),
  }) satisfies BilingualBehavioralQuickQuestion;
});

export const QUICK_24_AB_QUESTION_BANK = Object.freeze({
  ...QUICK_24_QUESTION_BANK,
  version: QUICK_24_AB_BANK_VERSION,
  questions: Object.freeze(QUESTIONS),
}) satisfies BilingualBehavioralQuickQuestionBank;

export function binaryValueForBehavioralChoice(
  question: BilingualBehavioralQuickQuestion,
  choice: BehavioralChoice,
): BinaryAnswerValue {
  const option = question.options.find((candidate) => candidate.choice === choice);
  if (!option) throw new Error(`Unknown behavioral choice "${choice}".`);
  return option.scoreAs;
}
