import {
  createStylePairKey,
  SCORING_RULES_VERSION,
  STYLE_PAIRS_BY_DIMENSION,
  type DeepBinaryScoringQuestion,
  type PairOrder,
} from "../../../domain/scoring";
import {
  TYPE_SYSTEM_VERSION,
  type DimensionId,
  type LocalizedText,
  type StyleId,
} from "../../../domain/type-system";
import type {
  AdvancedQuestionContextKey,
  AdvancedScenarioScope,
  BehavioralChoice,
  BilingualBehavioralAdvancedQuestion,
  BilingualBehavioralAdvancedQuestionBank,
} from "../types";

export const ADVANCED_36_BANK_VERSION =
  "advanced-81-v1-candidate.1" as const;
export const ADVANCED_36_BANK_STATUS = "production-candidate" as const;

type AdvancedQuestionInput = Readonly<{
  sequence: number;
  dimensionId: DimensionId;
  pairOrder: PairOrder;
  occurrence: 1 | 2 | 3;
  contextKey: AdvancedQuestionContextKey;
  scenarioScope: AdvancedScenarioScope;
  optionAStyleId: StyleId;
  prompt: LocalizedText;
  optionA: LocalizedText;
  optionB: LocalizedText;
}>;

function defineQuestion(
  input: AdvancedQuestionInput,
): BilingualBehavioralAdvancedQuestion {
  const pair = STYLE_PAIRS_BY_DIMENSION[input.dimensionId][input.pairOrder - 1];
  const optionBStyleId = pair.find(
    (styleId) => styleId !== input.optionAStyleId,
  );
  if (!pair.includes(input.optionAStyleId) || optionBStyleId === undefined) {
    throw new Error(`Invalid Advanced style mapping at question ${input.sequence}.`);
  }

  const position = String(input.sequence).padStart(2, "0");
  const scoringQuestion: DeepBinaryScoringQuestion = {
    id: `question:advanced-81-v1:${position}`,
    contentKey: `scoring.advanced-81-v1.question-${position}`,
    scenarioKey: `scenario.advanced-81-v1.${input.contextKey.slice("advanced-context:".length)}`,
    mode: "deep",
    dimensionId: input.dimensionId,
    pair,
    pairKey: createStylePairKey(input.dimensionId, pair),
    pairOrder: input.pairOrder,
    yesStyleId: input.optionAStyleId,
    noStyleId: optionBStyleId,
    isHighDiscrimination: input.occurrence === 1,
    isDesignatedPairTieBreak: input.occurrence === 2,
  };

  return Object.freeze({
    ...scoringQuestion,
    sequence: input.sequence,
    contextKey: input.contextKey,
    scenarioScope: input.scenarioScope,
    prompt: Object.freeze(input.prompt),
    options: Object.freeze([
      Object.freeze({ choice: "a", scoreAs: "yes", text: Object.freeze(input.optionA) }),
      Object.freeze({ choice: "b", scoreAs: "no", text: Object.freeze(input.optionB) }),
    ] as const),
  });
}

const QUESTIONS = [
  defineQuestion({ sequence: 1, dimensionId: "exploration", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:new-city-route", scenarioScope: "study-abroad", optionAStyleId: "N", prompt: { en: "You have one free morning in a new city. How do you choose a route?", zhCN: "在新城市有一个空闲上午，你会怎么选路线？" }, optionA: { en: "Start from a trusted local recommendation.", zhCN: "从可靠的本地推荐开始" }, optionB: { en: "Browse several nearby areas before settling.", zhCN: "先逛几个附近区域再决定" } }),
  defineQuestion({ sequence: 2, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:project-launch", scenarioScope: "general", optionAStyleId: "W", prompt: { en: "A new project has several moving parts. What do you set up first?", zhCN: "新项目有好几个部分，你会先怎么开始？" }, optionA: { en: "Set priorities and an order for the work.", zhCN: "排好重点和推进顺序" }, optionB: { en: "Create a simple system for repeated tasks.", zhCN: "为重复任务搭一套简单流程" } }),
  defineQuestion({ sequence: 3, dimensionId: "socialConnection", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:weekend-group", scenarioScope: "general", optionAStyleId: "G", prompt: { en: "Friends are undecided about the weekend. How do you help the plan form?", zhCN: "朋友还没定周末安排，你会怎么推动？" }, optionA: { en: "Suggest a time and invite people to join.", zhCN: "提个时间，邀请大家参加" }, optionB: { en: "Ask a lively question to spark ideas.", zhCN: "抛个有趣问题带出想法" } }),
  defineQuestion({ sequence: 4, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:changed-booking", scenarioScope: "study-abroad", optionAStyleId: "C", prompt: { en: "A travel booking changes without a clear explanation. What do you do first?", zhCN: "旅行预订突然变动，原因不清楚，你先做什么？" }, optionA: { en: "Check the notice and confirm the details.", zhCN: "查看通知并确认具体信息" }, optionB: { en: "Find another workable booking right away.", zhCN: "马上寻找其他可行预订" } }),
  defineQuestion({ sequence: 5, dimensionId: "exploration", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:software-workshop", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "A workshop introduces unfamiliar software. How do you begin learning it?", zhCN: "工作坊要用陌生软件，你会怎么上手？" }, optionA: { en: "Open it and learn through the first task.", zhCN: "直接打开，用第一个任务边做边学" }, optionB: { en: "Follow a reliable walkthrough before trying it.", zhCN: "先跟着可靠教程了解基本操作" } }),
  defineQuestion({ sequence: 6, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:deadline-week", scenarioScope: "study-abroad", optionAStyleId: "Z", prompt: { en: "Several coursework deadlines land in one week. How do you pace the work?", zhCN: "几项课程作业同周截止，你会怎么安排节奏？" }, optionA: { en: "Match each task to your energy and urgency.", zhCN: "按精力和紧急度调配任务" }, optionB: { en: "Set a clear order around the key deadline.", zhCN: "围绕关键截止日排出清晰顺序" } }),
  defineQuestion({ sequence: 7, dimensionId: "socialConnection", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:quiet-teammate", scenarioScope: "general", optionAStyleId: "L", prompt: { en: "One teammate has stayed quiet during a discussion. How do you help them join in?", zhCN: "讨论中有位队友一直很安静，你会怎么让他参与进来？" }, optionA: { en: "Give them some space, then invite them to share.", zhCN: "给他一点空间，再邀请他分享想法" }, optionB: { en: "Suggest a small activity everyone can join.", zhCN: "提议一个大家都能参与的小环节" } }),
  defineQuestion({ sequence: 8, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:conflicting-messages", scenarioScope: "general", optionAStyleId: "U", prompt: { en: "Two messages give different instructions. What do you do first?", zhCN: "两条消息给的安排不一样，你会先怎么处理？" }, optionA: { en: "Pause for a moment and clear your head.", zhCN: "先停一下，等自己理清再处理" }, optionB: { en: "Compare them and confirm which one to follow.", zhCN: "把两条消息对照一下，确认该听哪条" } }),
  defineQuestion({ sequence: 9, dimensionId: "exploration", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:market-visit", scenarioScope: "study-abroad", optionAStyleId: "B", prompt: { en: "You're visiting a large local market for the first time. How do you start?", zhCN: "第一次逛大型本地市集，你会怎么开始？" }, optionA: { en: "Walk through a few sections before choosing where to stay longer.", zhCN: "先把几个区域都逛一遍，再决定哪里多待一会儿" }, optionB: { en: "Pick the most interesting section and explore it in depth.", zhCN: "先挑一个最感兴趣的区域，进去慢慢逛" } }),
  defineQuestion({ sequence: 10, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:weekly-admin", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "Small admin tasks keep returning each week. How do you manage them?", zhCN: "每周都有重复的小事务，你会怎么处理？" }, optionA: { en: "Bundle them into one repeatable routine.", zhCN: "把它们集中成一套固定流程" }, optionB: { en: "Fit them around your energy each week.", zhCN: "每周按当时精力灵活穿插" } }),
  defineQuestion({ sequence: 11, dimensionId: "socialConnection", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:new-chat", scenarioScope: "general", optionAStyleId: "K", prompt: { en: "A new group chat feels slightly stiff. What comes naturally?", zhCN: "新群聊的气氛有点拘谨，你会怎么加入？" }, optionA: { en: "Share a light prompt that gets replies moving.", zhCN: "发个轻松话题带动回应" }, optionB: { en: "Notice an existing comment and respond thoughtfully.", zhCN: "留意已有发言并认真回应" } }),
  defineQuestion({ sequence: 12, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:event-cancelled", scenarioScope: "general", optionAStyleId: "R", prompt: { en: "A planned activity gets cancelled at the last minute. What do you do with the free time?", zhCN: "原定活动临时取消，你会怎么处理空出来的时间？" }, optionA: { en: "Switch to another plan that still works.", zhCN: "换一个现在还能做的安排" }, optionB: { en: "Take a short pause, then decide what feels right next.", zhCN: "先停一会儿，缓一缓再决定" } }),
  defineQuestion({ sequence: 13, dimensionId: "exploration", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:elective-list", scenarioScope: "study-abroad", optionAStyleId: "B", prompt: { en: "You are choosing from many unfamiliar electives. How do you narrow the list?", zhCN: "面对许多陌生选修课，你会怎么缩小范围？" }, optionA: { en: "Sample several class materials and compare them.", zhCN: "试看几门课的材料再比较" }, optionB: { en: "Use advice from someone who knows the courses.", zhCN: "参考熟悉课程的人给的建议" } }),
  defineQuestion({ sequence: 14, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:team-updates", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "Your team needs regular progress check-ins. How do you keep them simple?", zhCN: "团队需要定期同步进度，你会怎么让这件事更省事？" }, optionA: { en: "Use the same short template each time.", zhCN: "每次都用同一份简短模板" }, optionB: { en: "Start with the few things that matter most.", zhCN: "每次先排出最需要同步的几件事" } }),
  defineQuestion({ sequence: 15, dimensionId: "socialConnection", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:community-meetup", scenarioScope: "study-abroad", optionAStyleId: "K", prompt: { en: "People at a community meetup have not mixed yet. What do you try?", zhCN: "社区聚会里大家还没聊开，你会怎么做？" }, optionA: { en: "Make an introduction that starts a conversation.", zhCN: "做个介绍，让对话自然开始" }, optionB: { en: "Set up a simple activity people can join.", zhCN: "安排一个大家能加入的小活动" } }),
  defineQuestion({ sequence: 16, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:missing-file", scenarioScope: "general", optionAStyleId: "R", prompt: { en: "A file you need cannot be found. What do you do first?", zhCN: "需要的文件突然找不到，你会先做什么？" }, optionA: { en: "Use another source that can keep work moving.", zhCN: "改用其他来源继续推进" }, optionB: { en: "Trace the file history and confirm what happened.", zhCN: "查看文件记录并确认发生了什么" } }),
  defineQuestion({ sequence: 17, dimensionId: "exploration", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:fitness-class", scenarioScope: "general", optionAStyleId: "N", prompt: { en: "You join a fitness class with unfamiliar routines. How do you start?", zhCN: "参加动作陌生的健身课，你会怎么开始？" }, optionA: { en: "Watch the instructor's full demonstration first.", zhCN: "先看教练完整示范" }, optionB: { en: "Join the first round and adjust as you go.", zhCN: "直接跟第一轮，边做边调整" } }),
  defineQuestion({ sequence: 18, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:personal-goal", scenarioScope: "general", optionAStyleId: "W", prompt: { en: "You want to stick with a new habit for a month. How do you plan it?", zhCN: "想坚持一个月的新习惯，你会怎么安排？" }, optionA: { en: "Set a few milestones and follow the plan.", zhCN: "先定几个阶段节点，按计划推进" }, optionB: { en: "Adjust each day's amount based on how you're doing.", zhCN: "每天根据自己的状态调整当天的量" } }),
  defineQuestion({ sequence: 19, dimensionId: "socialConnection", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:dinner-invitation", scenarioScope: "study-abroad", optionAStyleId: "G", prompt: { en: "A new classmate says you should get food sometime. How do you respond?", zhCN: "新同学说改天一起吃饭，你通常怎么接？" }, optionA: { en: "Suggest a time and place and make it concrete.", zhCN: "直接提个时间和地点，把约饭定下来" }, optionB: { en: "Ask what everyone wants to eat, then decide from there.", zhCN: "先问问大家想吃什么，再根据意见决定" } }),
  defineQuestion({ sequence: 20, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:unclear-feedback", scenarioScope: "general", optionAStyleId: "C", prompt: { en: "Feedback on your draft is brief and unclear. What do you do next?", zhCN: "草稿反馈很简短也不明确，你接下来怎么做？" }, optionA: { en: "Sort the comments and ask what needs changing.", zhCN: "整理意见并确认需要修改的部分" }, optionB: { en: "Take a short break before revisiting the draft.", zhCN: "先休息片刻，再回来看草稿" } }),
  defineQuestion({ sequence: 21, dimensionId: "exploration", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:recipe-night", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "You want to cook something new tonight. How do you choose?", zhCN: "今晚想做一道新菜，你会怎么选？" }, optionA: { en: "Pick one appealing recipe and begin cooking.", zhCN: "选一道顺眼的菜谱直接开做" }, optionB: { en: "Compare a few recipes before choosing one.", zhCN: "先比较几份菜谱再决定" } }),
  defineQuestion({ sequence: 22, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:busy-afternoon", scenarioScope: "general", optionAStyleId: "Z", prompt: { en: "Your afternoon includes several small tasks. How do you work through them?", zhCN: "下午有几件小任务，你会怎么推进？" }, optionA: { en: "Choose the next task by energy and urgency.", zhCN: "按精力和紧急度选择下一项" }, optionB: { en: "Use a streamlined routine to clear similar tasks.", zhCN: "用简化流程集中处理同类任务" } }),
  defineQuestion({ sequence: 23, dimensionId: "socialConnection", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:friend-story", scenarioScope: "general", optionAStyleId: "L", prompt: { en: "A friend shares a complicated story. How do you stay connected?", zhCN: "朋友讲起一件复杂的事，你会怎么回应？" }, optionA: { en: "Follow their details and respond to what matters.", zhCN: "跟着细节，回应对方在意的部分" }, optionB: { en: "Add warmth or humor to lift the exchange.", zhCN: "加一点轻松或幽默带动交流" } }),
  defineQuestion({ sequence: 24, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:delayed-train", scenarioScope: "study-abroad", optionAStyleId: "U", prompt: { en: "Your train is delayed and updates keep changing. What do you do first?", zhCN: "列车延误，通知不断变化，你会先怎么做？" }, optionA: { en: "Find a calmer spot and wait for clarity.", zhCN: "找个安静位置，等信息更明确" }, optionB: { en: "Move quickly to another transport option.", zhCN: "迅速改用其他交通方式" } }),
  defineQuestion({ sequence: 25, dimensionId: "exploration", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:bookstore", scenarioScope: "general", optionAStyleId: "N", prompt: { en: "You're browsing a big bookstore with nothing specific in mind. Where do you start?", zhCN: "逛大型书店时没有特别想买的书，你会从哪里开始？" }, optionA: { en: "Start with staff picks or recommendation shelves.", zhCN: "先看推荐书架或店员精选" }, optionB: { en: "Browse a few sections and stop when something catches your eye.", zhCN: "先逛几个区域，看到感兴趣的再停下来" } }),
  defineQuestion({ sequence: 26, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:shared-move", scenarioScope: "study-abroad", optionAStyleId: "W", prompt: { en: "Housemates are preparing for a shared move. How do you organize your part?", zhCN: "室友们准备一起搬家，你会怎么安排自己的部分？" }, optionA: { en: "List the key steps and handle them in order.", zhCN: "列出关键步骤并按顺序完成" }, optionB: { en: "Set up labels and a repeatable packing system.", zhCN: "用标签和固定方法整理打包" } }),
  defineQuestion({ sequence: 27, dimensionId: "socialConnection", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:lunch-table", scenarioScope: "general", optionAStyleId: "G", prompt: { en: "A few people have just gathered and the mood feels awkward. How do you break the ice?", zhCN: "几个人刚聚到一起，气氛有点尴尬，你会怎么破冰？" }, optionA: { en: "Help everyone settle in and bring the group together.", zhCN: "招呼大家坐到一起，把人自然地聚起来" }, optionB: { en: "Say something light to loosen the mood.", zhCN: "先说句轻松的话，让气氛松下来" } }),
  defineQuestion({ sequence: 28, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:plan-conflict", scenarioScope: "general", optionAStyleId: "C", prompt: { en: "Two parts of a plan no longer fit together. What is your first response?", zhCN: "计划里的两个部分突然冲突，你会先怎么处理？" }, optionA: { en: "Lay out the constraints and find the mismatch.", zhCN: "列出限制条件，找出冲突点" }, optionB: { en: "Drop the blocked route and choose another.", zhCN: "放下受阻路线，改走另一条" } }),
  defineQuestion({ sequence: 29, dimensionId: "exploration", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:volunteer-shift", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "You arrive for a volunteer role you have never done. How do you learn?", zhCN: "第一次做志愿岗位，你会怎么熟悉工作？" }, optionA: { en: "Take a simple task and learn while doing it.", zhCN: "先接一项简单任务，边做边学" }, optionB: { en: "Ask for the process and observe an example.", zhCN: "先问清流程并观察示范" } }),
  defineQuestion({ sequence: 30, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:exam-prep", scenarioScope: "study-abroad", optionAStyleId: "Z", prompt: { en: "An important exam is two weeks away. How do you plan your revision?", zhCN: "重要考试还有两周，你会怎么安排复习？" }, optionA: { en: "Adjust each day's pace around your energy and weak spots.", zhCN: "根据每天的状态和薄弱点调整复习节奏" }, optionB: { en: "Set milestones and work through them in order.", zhCN: "先定好阶段节点，按顺序推进" } }),
  defineQuestion({ sequence: 31, dimensionId: "socialConnection", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:shared-kitchen", scenarioScope: "study-abroad", optionAStyleId: "L", prompt: { en: "Shared-kitchen habits are causing some tension. How do you talk it through?", zhCN: "公共厨房的使用习惯让大家有点不舒服，你会怎么聊？" }, optionA: { en: "Hear what each person cares about and respond to the specific concerns.", zhCN: "先听每个人最在意什么，再回应具体问题" }, optionB: { en: "Set up a short discussion and focus on the few things to resolve.", zhCN: "约大家快速聊一次，把要解决的几件事说清楚" } }),
  defineQuestion({ sequence: 32, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:unexpected-request", scenarioScope: "general", optionAStyleId: "U", prompt: { en: "An unexpected request arrives during a busy moment. What helps first?", zhCN: "忙碌时突然收到新请求，你会先怎么应对？" }, optionA: { en: "Create a quiet moment before answering.", zhCN: "先留出安静片刻再回应" }, optionB: { en: "Clarify the request and confirm its priority.", zhCN: "弄清请求内容并确认优先级" } }),
  defineQuestion({ sequence: 33, dimensionId: "exploration", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:weekend-hobby", scenarioScope: "general", optionAStyleId: "B", prompt: { en: "You want to pick up a new weekend hobby. How do you choose?", zhCN: "周末想培养一个新爱好，你会怎么选？" }, optionA: { en: "Try a few introductory classes before deciding.", zhCN: "先试几个体验课，再决定继续哪个" }, optionB: { en: "Pick the one that interests you most and commit to it for a while.", zhCN: "挑一个最感兴趣的，先认真学一阵子" } }),
  defineQuestion({ sequence: 34, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:content-library", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "Your saved articles and notes are becoming hard to manage. What do you do?", zhCN: "收藏的文章和笔记越来越多，你会怎么整理？" }, optionA: { en: "Build a simple tagging and review routine.", zhCN: "建立简单的标签和回顾流程" }, optionB: { en: "Tackle sections when you have matching energy.", zhCN: "按当时精力分批整理不同部分" } }),
  defineQuestion({ sequence: 35, dimensionId: "socialConnection", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:online-discussion", scenarioScope: "general", optionAStyleId: "K", prompt: { en: "An online discussion has gone quiet. How do you jump back in?", zhCN: "线上讨论慢慢冷下来，你会怎么重新开口？" }, optionA: { en: "Introduce a fresh angle that gives people something to respond to.", zhCN: "抛一个新话题，让大家有东西可接" }, optionB: { en: "Pick up someone's point and take it a little deeper.", zhCN: "接着某个人的观点继续聊深一点" } }),
  defineQuestion({ sequence: 36, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:weather-change", scenarioScope: "study-abroad", optionAStyleId: "R", prompt: { en: "Bad weather disrupts a planned day trip. What do you do first?", zhCN: "坏天气打乱了原本的短途出行，你会先怎么处理？" }, optionA: { en: "Switch to an indoor plan that still works.", zhCN: "换成一个现在仍然可行的室内安排" }, optionB: { en: "Give yourself a little time to adjust, then decide what to do next.", zhCN: "先给自己一点时间适应变化，再决定接下来做什么" } }),
] as const;

export const ADVANCED_36_QUESTION_BANK = Object.freeze({
  version: ADVANCED_36_BANK_VERSION,
  status: ADVANCED_36_BANK_STATUS,
  typeSystemVersion: TYPE_SYSTEM_VERSION,
  scoringRulesVersion: SCORING_RULES_VERSION,
  mode: "deep",
  questions: Object.freeze(QUESTIONS),
}) satisfies BilingualBehavioralAdvancedQuestionBank;

export function binaryValueForAdvancedChoice(
  question: BilingualBehavioralAdvancedQuestion,
  choice: BehavioralChoice,
) {
  const option = question.options.find((candidate) => candidate.choice === choice);
  if (!option) throw new Error(`Unknown behavioral choice "${choice}".`);
  return option.scoreAs;
}
