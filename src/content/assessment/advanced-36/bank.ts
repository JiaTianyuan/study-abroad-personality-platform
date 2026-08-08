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
  "advanced-81-v1-candidate.2" as const;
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
  defineQuestion({ sequence: 1, dimensionId: "exploration", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:new-city-route", scenarioScope: "study-abroad", optionAStyleId: "N", prompt: { en: "A free morning opens in a city you barely know. What gives it shape?", zhCN: "陌生城市突然空出一个上午，什么方式最容易展开？" }, optionA: { en: "Choose one trusted reference point and build outward.", zhCN: "选一个可靠参照点，再从那里向外走" }, optionB: { en: "Sample several nearby areas before giving one more time.", zhCN: "先试逛几个区域，再把时间留给其中一个" } }),
  defineQuestion({ sequence: 2, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:project-launch", scenarioScope: "general", optionAStyleId: "W", prompt: { en: "A project has moving parts and repeated tasks. What do you establish first?", zhCN: "项目既有关键节点，也有重复任务，你先搭什么？" }, optionA: { en: "The order that protects its most consequential milestone.", zhCN: "先排出守住关键节点的推进顺序" }, optionB: { en: "A reusable setup that makes each repeated step lighter.", zhCN: "先做一套让重复步骤更轻的通用设置" } }),
  defineQuestion({ sequence: 3, dimensionId: "socialConnection", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:weekend-group", scenarioScope: "general", optionAStyleId: "G", prompt: { en: "Six friends want a weekend plan, but preferences are still scattered. What do you send?", zhCN: "六个人都想约周末，但偏好还很散，你会发什么？" }, optionA: { en: "A concrete time and loose activity people can join.", zhCN: "给一个具体时间和宽松活动，方便大家加入" }, optionB: { en: "A lively prompt that lets the strongest idea emerge.", zhCN: "抛一个好接的问题，让最有共鸣的点子浮出来" } }),
  defineQuestion({ sequence: 4, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 1, contextKey: "advanced-context:changed-booking", scenarioScope: "study-abroad", optionAStyleId: "C", prompt: { en: "A booking changes and the notice leaves gaps. What bothers you enough to act first?", zhCN: "预订突然变动，通知还有缺口，哪件事会让你先行动？" }, optionA: { en: "Not knowing which details are reliable, so you verify them.", zhCN: "不知道哪些信息可信，所以先核实" }, optionB: { en: "Losing usable alternatives, so you secure another route.", zhCN: "担心替代选项消失，所以先换一条可行路线" } }),
  defineQuestion({ sequence: 5, dimensionId: "exploration", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:software-workshop", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "A workshop uses software you have never opened. How do you learn the first ten minutes?", zhCN: "工作坊要用从没打开过的软件，前十分钟你会怎么学？" }, optionA: { en: "Take the first real task and learn through the clicks.", zhCN: "直接接第一个任务，边点边学" }, optionB: { en: "Watch one reliable walkthrough before touching the task.", zhCN: "先看一遍可靠演示，再碰任务" } }),
  defineQuestion({ sequence: 6, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:deadline-week", scenarioScope: "study-abroad", optionAStyleId: "Z", prompt: { en: "Three coursework deadlines land together, and your energy varies by day. What guides the week?", zhCN: "三项课程DDL撞在一起，每天电量还不同，你怎么带节奏？" }, optionA: { en: "Move effort toward the urgent task that fits today's capacity.", zhCN: "把力气投向今天做得动又紧急的任务" }, optionB: { en: "Fix a sequence around the deadline with the biggest consequence.", zhCN: "围绕影响最大的截止日固定推进顺序" } }),
  defineQuestion({ sequence: 7, dimensionId: "socialConnection", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:quiet-teammate", scenarioScope: "general", optionAStyleId: "L", prompt: { en: "A capable teammate has barely spoken. What creates the better opening?", zhCN: "一位靠谱队友几乎没说话，怎样更容易给他入口？" }, optionA: { en: "Respond to something they already signalled and leave room.", zhCN: "接住他已经透露的线索，再留出空间" }, optionB: { en: "Give the group a shared task with a clear way in.", zhCN: "给全组一个入口明确的共同小任务" } }),
  defineQuestion({ sequence: 8, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 1, contextKey: "advanced-context:conflicting-messages", scenarioScope: "general", optionAStyleId: "U", prompt: { en: "Two messages conflict during a noisy afternoon. What do you protect first?", zhCN: "忙乱下午收到两条冲突消息，你会先保护什么？" }, optionA: { en: "Enough mental space to respond without adding more noise.", zhCN: "先腾出不添乱的思考空间" }, optionB: { en: "A verified picture of which instruction currently applies.", zhCN: "先核实当前到底该按哪条执行" } }),
  defineQuestion({ sequence: 9, dimensionId: "exploration", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:market-visit", scenarioScope: "study-abroad", optionAStyleId: "B", prompt: { en: "A huge local market has no obvious starting point. How do you spend the first twenty minutes?", zhCN: "大型本地市集没有明显入口，前二十分钟怎么逛？" }, optionA: { en: "Sample several sections and follow the strongest pull.", zhCN: "先试逛几个区域，再跟着最强兴趣走" }, optionB: { en: "Choose one vivid section and learn the market from inside it.", zhCN: "挑一个最有感觉的区域，直接从里面认识市集" } }),
  defineQuestion({ sequence: 10, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:weekly-admin", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "Small admin tasks return every week, but your schedule keeps changing. What survives best?", zhCN: "小事务每周都来，但日程总变，什么方式最能坚持？" }, optionA: { en: "One compact routine that clears similar work together.", zhCN: "用一套短流程集中清掉同类事务" }, optionB: { en: "A flexible slot that expands or shrinks with your energy.", zhCN: "留一个能随电量伸缩的弹性时段" } }),
  defineQuestion({ sequence: 11, dimensionId: "socialConnection", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:new-chat", scenarioScope: "general", optionAStyleId: "K", prompt: { en: "A new chat is polite but lifeless. Which contribution feels natural?", zhCN: "新群聊很客气，但没什么生命力，你会自然地做什么？" }, optionA: { en: "Add a specific, playful angle people can quickly answer.", zhCN: "加一个具体又轻松的角度，让人容易接话" }, optionB: { en: "Pick up one person's detail and make space for more.", zhCN: "接住某个人的细节，给对方继续说的空间" } }),
  defineQuestion({ sequence: 12, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 1, contextKey: "advanced-context:event-cancelled", scenarioScope: "general", optionAStyleId: "R", prompt: { en: "A planned evening disappears at the last minute. What restores your footing?", zhCN: "原定晚间安排临时消失，什么最能让你找回落点？" }, optionA: { en: "Choose another workable use for the time while options remain.", zhCN: "趁选项还在，马上换一个可行安排" }, optionB: { en: "Let the disappointment settle before deciding what fits.", zhCN: "先让失落感落下去，再决定什么合适" } }),
  defineQuestion({ sequence: 13, dimensionId: "exploration", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:elective-list", scenarioScope: "study-abroad", optionAStyleId: "B", prompt: { en: "An unfamiliar elective list offers too many plausible choices. How do you narrow it?", zhCN: "陌生选修课里可选项都挺合理，你怎么缩小范围？" }, optionA: { en: "Sample materials from several courses and compare the experience.", zhCN: "试看几门课的材料，比较实际感受" }, optionB: { en: "Start from advice by someone who understands the courses.", zhCN: "从真正了解课程的人给的建议开始" } }),
  defineQuestion({ sequence: 14, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:team-updates", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "A team repeats the same progress update every Friday. What makes it sustainable?", zhCN: "团队每周五都要同步同类进度，怎样更容易长期做？" }, optionA: { en: "Use one short template that removes setup each week.", zhCN: "固定一份短模板，省掉每周准备" }, optionB: { en: "Reorder the update around whatever matters most that week.", zhCN: "每周围绕最重要的事项重新排顺序" } }),
  defineQuestion({ sequence: 15, dimensionId: "socialConnection", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:community-meetup", scenarioScope: "study-abroad", optionAStyleId: "K", prompt: { en: "At an international meetup, people stay inside familiar pairs. What do you try?", zhCN: "国际交流活动里大家都守着熟人，你会试什么？" }, optionA: { en: "Make one introduction around a surprising shared detail.", zhCN: "围绕一个意外共同点做介绍，把话题点起来" }, optionB: { en: "Create a simple activity that gives everyone an entry.", zhCN: "安排一个人人都有入口的小活动" } }),
  defineQuestion({ sequence: 16, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 2, contextKey: "advanced-context:missing-file", scenarioScope: "general", optionAStyleId: "R", prompt: { en: "A source file vanishes just before your next task. Which loss feels worse?", zhCN: "下个任务前源文件突然消失，哪种损失更难受？" }, optionA: { en: "Losing momentum, so you switch to another usable source.", zhCN: "怕进度停住，所以先换可用来源" }, optionB: { en: "Losing the explanation, so you trace what happened first.", zhCN: "怕原因不明，所以先追查发生了什么" } }),
  defineQuestion({ sequence: 17, dimensionId: "exploration", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:fitness-class", scenarioScope: "general", optionAStyleId: "N", prompt: { en: "A class begins with an unfamiliar sequence. How do you avoid wasting the first round?", zhCN: "课程一开始就是陌生动作，怎样不浪费第一轮？" }, optionA: { en: "Watch one complete demonstration and anchor the pattern.", zhCN: "先看完整示范，抓住动作参照" }, optionB: { en: "Join immediately and use mistakes as live instructions.", zhCN: "马上跟上，把出错当成现场说明" } }),
  defineQuestion({ sequence: 18, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:personal-goal", scenarioScope: "general", optionAStyleId: "W", prompt: { en: "You want a month-long habit to survive one predictably busy week. What do you set?", zhCN: "想让一个月的新习惯熬过注定很忙的一周，你会怎么设？" }, optionA: { en: "Milestones that keep the month moving through the busy patch.", zhCN: "设阶段节点，让整个月跨过忙碌期" }, optionB: { en: "Daily amounts that can flex with changing capacity.", zhCN: "每天按实际电量灵活调整份量" } }),
  defineQuestion({ sequence: 19, dimensionId: "socialConnection", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:dinner-invitation", scenarioScope: "study-abroad", optionAStyleId: "G", prompt: { en: "A new classmate says, “We should get food sometime.” What makes it real?", zhCN: "新同学说“改天一起吃饭”，你怎么让这句话落地？" }, optionA: { en: "Offer a low-pressure time and place they can accept.", zhCN: "给一个低压力的时间地点，让对方直接接" }, optionB: { en: "Ask about their preferences and follow the detail they give.", zhCN: "先问偏好，再顺着对方给的细节往下聊" } }),
  defineQuestion({ sequence: 20, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 2, contextKey: "advanced-context:unclear-feedback", scenarioScope: "general", optionAStyleId: "C", prompt: { en: "Draft feedback says “push this further” and nothing else. What do you need first?", zhCN: "草稿反馈只有一句“再深入一点”，你先需要什么？" }, optionA: { en: "Examples or criteria that make the request concrete.", zhCN: "要例子或标准，把要求变具体" }, optionB: { en: "Distance from the draft so the comment feels less noisy.", zhCN: "先离开草稿，让这句话没那么吵" } }),
  defineQuestion({ sequence: 21, dimensionId: "exploration", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:recipe-night", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "Tonight is your only chance to try a new recipe. How do you choose?", zhCN: "今晚只有一次机会试新菜，你会怎么选？" }, optionA: { en: "Pick the most inviting one and learn through cooking it.", zhCN: "挑最有感觉的一道，直接从做中学" }, optionB: { en: "Compare a few options before spending the evening on one.", zhCN: "先比较几份，再把晚上交给其中一道" } }),
  defineQuestion({ sequence: 22, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:busy-afternoon", scenarioScope: "general", optionAStyleId: "Z", prompt: { en: "Your afternoon contains messages, errands, and focused work. What decides each transition?", zhCN: "下午混着消息、跑腿和专注任务，每次切换由什么决定？" }, optionA: { en: "Current energy and urgency determine the next move.", zhCN: "看当下电量和紧急度决定下一步" }, optionB: { en: "A streamlined routine clears each category in batches.", zhCN: "按固定流程把同类任务批量清掉" } }),
  defineQuestion({ sequence: 23, dimensionId: "socialConnection", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:friend-story", scenarioScope: "general", optionAStyleId: "L", prompt: { en: "A friend's complicated story keeps changing direction. How do you stay with it?", zhCN: "朋友讲一件复杂的事，方向一直变，你怎么跟住？" }, optionA: { en: "Track the details they return to and respond there.", zhCN: "留意他反复回到的细节，在那里回应" }, optionB: { en: "Add a fresh angle that gives the story new momentum.", zhCN: "加一个新角度，让故事重新有推进感" } }),
  defineQuestion({ sequence: 24, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 2, contextKey: "advanced-context:delayed-train", scenarioScope: "study-abroad", optionAStyleId: "U", prompt: { en: "Delay updates keep changing while everyone crowds the platform. What do you do first?", zhCN: "延误通知不停变化，站台还越来越挤，你先做什么？" }, optionA: { en: "Move somewhere calmer and wait for a usable signal.", zhCN: "先移到安静一点的地方，等可用信息" }, optionB: { en: "Switch to another transport option before it fills.", zhCN: "趁其他交通还没满，马上换路线" } }),
  defineQuestion({ sequence: 25, dimensionId: "exploration", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:bookstore", scenarioScope: "general", optionAStyleId: "N", prompt: { en: "A large bookstore has nothing you came specifically to find. Where do you begin?", zhCN: "逛大型书店时没有明确目标，你会从哪里开始？" }, optionA: { en: "Use a curated shelf to establish a direction.", zhCN: "从精选书架建立一个方向" }, optionB: { en: "Drift through several sections until a pattern appears.", zhCN: "先穿过几个区域，等兴趣规律自己出现" } }),
  defineQuestion({ sequence: 26, dimensionId: "taskPlanning", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:shared-move", scenarioScope: "study-abroad", optionAStyleId: "W", prompt: { en: "Housemates must move out on the same weekend. What do you contribute first?", zhCN: "室友们同一周末搬家，你最先贡献什么？" }, optionA: { en: "A sequence that protects keys, transport, and handover times.", zhCN: "先排出钥匙、交通和交接时间的关键顺序" }, optionB: { en: "A shared label system that makes every box easier to handle.", zhCN: "先建共享标签系统，让每个箱子更好处理" } }),
  defineQuestion({ sequence: 27, dimensionId: "socialConnection", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:lunch-table", scenarioScope: "general", optionAStyleId: "G", prompt: { en: "Several people reach a lunch table carrying different conversations. What do you do?", zhCN: "几个人带着不同话题坐到同一桌，你会怎么做？" }, optionA: { en: "Give the table one easy shared point to gather around.", zhCN: "给全桌一个容易加入的共同落点" }, optionB: { en: "Throw in a lively connection between two existing threads.", zhCN: "把两个已有话题接出一个有趣连接" } }),
  defineQuestion({ sequence: 28, dimensionId: "uncertaintyResponse", pairOrder: 1, occurrence: 3, contextKey: "advanced-context:plan-conflict", scenarioScope: "general", optionAStyleId: "C", prompt: { en: "Two important parts of a plan no longer fit together. What earns your first effort?", zhCN: "计划里两个重要部分突然无法共存，你先把力气花在哪？" }, optionA: { en: "Find the exact constraint creating the mismatch.", zhCN: "找出真正造成冲突的限制条件" }, optionB: { en: "Release the blocked route and preserve a workable outcome.", zhCN: "放掉受阻路线，先保住可行结果" } }),
  defineQuestion({ sequence: 29, dimensionId: "exploration", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:volunteer-shift", scenarioScope: "general", optionAStyleId: "D", prompt: { en: "Your first volunteer shift starts before anyone can explain everything. How do you learn safely?", zhCN: "第一次做志愿岗位，没人来得及讲完，你怎么稳妥上手？" }, optionA: { en: "Take one bounded task and learn from real feedback.", zhCN: "先接一个边界清楚的任务，从真实反馈里学" }, optionB: { en: "Observe one full example and establish the process first.", zhCN: "先看完一个完整示范，建立流程参照" } }),
  defineQuestion({ sequence: 30, dimensionId: "taskPlanning", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:exam-prep", scenarioScope: "study-abroad", optionAStyleId: "Z", prompt: { en: "An important exam is two weeks away, and weak spots keep shifting. How do you revise?", zhCN: "重要考试还有两周，薄弱点却一直变化，你怎么复习？" }, optionA: { en: "Adjust each session around today's capacity and newest weakness.", zhCN: "每次按当天电量和最新薄弱点调整" }, optionB: { en: "Follow milestones that guarantee full coverage before the date.", zhCN: "按阶段节点推进，确保考前覆盖完整" } }),
  defineQuestion({ sequence: 31, dimensionId: "socialConnection", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:shared-kitchen", scenarioScope: "study-abroad", optionAStyleId: "L", prompt: { en: "Shared-kitchen habits are creating quiet tension. What makes the conversation useful?", zhCN: "公共厨房的习惯让气氛悄悄变紧，怎样聊才有用？" }, optionA: { en: "Hear each concern and respond to the specific friction.", zhCN: "听清每个人的具体不适，再逐一回应" }, optionB: { en: "Call a short discussion around a few shared rules.", zhCN: "约一次短讨论，围绕几条共同规则落地" } }),
  defineQuestion({ sequence: 32, dimensionId: "uncertaintyResponse", pairOrder: 2, occurrence: 3, contextKey: "advanced-context:unexpected-request", scenarioScope: "general", optionAStyleId: "U", prompt: { en: "An unexpected request lands in the middle of focused work. What do you restore first?", zhCN: "专注工作中突然插进一个请求，你先恢复什么？" }, optionA: { en: "A quiet gap so your response is not purely reactive.", zhCN: "先留一个安静空档，避免纯反应式回答" }, optionB: { en: "Clarity about the request, deadline, and priority.", zhCN: "先弄清内容、截止时间和优先级" } }),
  defineQuestion({ sequence: 33, dimensionId: "exploration", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:weekend-hobby", scenarioScope: "general", optionAStyleId: "B", prompt: { en: "You want a weekend hobby but cannot judge any from descriptions alone. What next?", zhCN: "想找周末爱好，但光看介绍判断不了，你会怎么做？" }, optionA: { en: "Try several short introductions before choosing.", zhCN: "先试几个短体验，再决定继续哪个" }, optionB: { en: "Enter the most compelling one and stay long enough to learn.", zhCN: "进入最吸引人的那个，待够时间再判断" } }),
  defineQuestion({ sequence: 34, dimensionId: "taskPlanning", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:content-library", scenarioScope: "general", optionAStyleId: "X", prompt: { en: "Saved articles and notes have become a second inbox. What would you maintain?", zhCN: "收藏文章和笔记已经变成第二个收件箱，你能维持哪种整理？" }, optionA: { en: "A minimal tagging and review routine that repeats.", zhCN: "一套最小化、可重复的标签回顾流程" }, optionB: { en: "Flexible sorting bursts when the right energy appears.", zhCN: "有合适电量时再做弹性整理冲刺" } }),
  defineQuestion({ sequence: 35, dimensionId: "socialConnection", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:online-discussion", scenarioScope: "general", optionAStyleId: "K", prompt: { en: "An online discussion is fading after several thoughtful replies. How do you re-enter?", zhCN: "线上讨论有几条认真回复后慢慢变冷，你怎么重新进入？" }, optionA: { en: "Introduce a fresh tension people can react to quickly.", zhCN: "抛一个能快速回应的新张力点" }, optionB: { en: "Develop one person's point and invite them further.", zhCN: "展开某个人的观点，再邀请对方往下说" } }),
  defineQuestion({ sequence: 36, dimensionId: "uncertaintyResponse", pairOrder: 3, occurrence: 3, contextKey: "advanced-context:weather-change", scenarioScope: "study-abroad", optionAStyleId: "R", prompt: { en: "Bad weather erases a day trip everyone anticipated. What creates recovery?", zhCN: "坏天气取消了大家期待的短途行程，怎样更容易恢复？" }, optionA: { en: "Switch to a workable indoor plan while the group is available.", zhCN: "趁人还齐，换成一个可行室内安排" }, optionB: { en: "Let the disappointment settle before choosing the next shape.", zhCN: "先让失落落下去，再决定下一种形状" } }),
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
