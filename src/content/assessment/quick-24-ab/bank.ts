import type { BinaryAnswerValue } from "../../../domain/scoring";
import type { LocalizedText } from "../../../domain/type-system";
import { QUICK_24_QUESTION_BANK } from "../quick-24";
import type {
  AssessmentScenarioScope,
  BehavioralChoice,
  BilingualBehavioralQuickQuestion,
  BilingualBehavioralQuickQuestionBank,
} from "../types";

export const QUICK_24_AB_BANK_VERSION = "quick-81-v1-rc.3" as const;

type BehavioralCopy = Readonly<{
  scenarioScope: AssessmentScenarioScope;
  prompt: LocalizedText;
  optionA: LocalizedText;
  optionB: LocalizedText;
}>;

const BEHAVIORAL_COPY = [
  {
    scenarioScope: "study-abroad",
    prompt: { en: "Your first hour in an unfamiliar neighbourhood is open. What feels useful?", zhCN: "在陌生街区的第一个小时空着，怎么用最顺手？" },
    optionA: { en: "Pin one reliable landmark, then branch out from there.", zhCN: "先定一个可靠地标，再从那里向外走" },
    optionB: { en: "Walk a few directions first, then choose where to linger.", zhCN: "先走几个方向，再决定哪里值得多逛" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "Three useful tasks could fill your afternoon. How do you begin?", zhCN: "下午有三件都值得做的事，你会怎么开头？" },
    optionA: { en: "Start with the task that fits your current energy.", zhCN: "先做最符合当下精力的那件" },
    optionB: { en: "Lock the order around the task with the biggest consequence.", zhCN: "围绕影响最大的那件排定顺序" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A group chat has stalled after one unfinished story. What do you send?", zhCN: "群聊停在一个没讲完的故事上，你会发什么？" },
    optionA: { en: "A specific, slightly unexpected question to restart it.", zhCN: "抛一个具体又有点意外的问题重新开场" },
    optionB: { en: "A reply that picks up the detail left hanging.", zhCN: "接住刚才悬着的细节继续聊" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "Your train changes platforms with no clear reason. What comes first?", zhCN: "列车突然换站台，原因还不清楚，你先做什么？" },
    optionA: { en: "Take the next workable route while it is available.", zhCN: "趁替代路线还能走，先换过去" },
    optionB: { en: "Check what changed and which update is reliable.", zhCN: "先确认哪里变了、哪条通知可信" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "You need an unfamiliar campus shuttle. How do you get moving?", zhCN: "第一次坐校园接驳车，你会怎么上手？" },
    optionA: { en: "Check the stops and one reliable instruction before boarding.", zhCN: "先看站点和一条可靠说明再上车" },
    optionB: { en: "Board the useful direction and learn the system on the ride.", zhCN: "先坐上方向合适的车，路上再摸清" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A flexible study block has no fixed shape. What keeps it usable?", zhCN: "一段学习时间没有固定安排，什么方式更顺？" },
    optionA: { en: "Shift formats as your concentration rises and falls.", zhCN: "跟着专注度变化切换任务形式" },
    optionB: { en: "Use one repeatable setup that removes small decisions.", zhCN: "用一套固定开场省掉小决定" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "New classmates say they should meet sometime. How do you respond?", zhCN: "新同学说改天聚一下，你会怎么接？" },
    optionA: { en: "Send a playful question that reveals what people fancy.", zhCN: "发个轻松问题，看看大家真正想玩什么" },
    optionB: { en: "Offer a low-pressure time and place people can join.", zhCN: "给出一个低压力的时间地点，方便加入" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "A non-urgent admin email is unclear late at night. What helps first?", zhCN: "深夜收到一封不紧急但看不懂的行政邮件，你先怎样处理？" },
    optionA: { en: "Leave it until your head is quieter, then return.", zhCN: "先放到脑子安静时再回来处理" },
    optionB: { en: "List what is known and what still needs confirming.", zhCN: "先列出已知内容和待确认事项" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "At a fair full of unfamiliar clubs, where do you spend your first ten minutes?", zhCN: "活动现场全是陌生社团，前十分钟你会怎么用？" },
    optionA: { en: "Visit several booths and collect quick impressions.", zhCN: "逛几个摊位，快速收集第一印象" },
    optionB: { en: "Join one promising activity long enough to feel it properly.", zhCN: "加入一个有兴趣的活动，认真体验一会儿" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A group project is starting from zero. What structure appears first?", zhCN: "小组项目从零开始，你会先搭什么结构？" },
    optionA: { en: "Milestones that protect the consequential deadline.", zhCN: "围绕关键截止日设几个阶段节点" },
    optionB: { en: "A shared template that makes repeated work lighter.", zhCN: "做一份共享模板，让重复工作更省力" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A shared-house discussion has several different concerns. How do you join?", zhCN: "合住讨论里大家在意的点都不一样，你会怎么加入？" },
    optionA: { en: "Respond to concerns as each person reveals them.", zhCN: "随着每个人说出的重点逐一回应" },
    optionB: { en: "Give everyone a clear turn around the same decision.", zhCN: "让大家围绕同一决定轮流表达" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A study meetup loses its shape halfway through. What feels better?", zhCN: "学习碰面进行一半开始散掉，你会怎么救？" },
    optionA: { en: "Lower the noise and settle on one manageable piece.", zhCN: "先把干扰降下来，收拢到一小块" },
    optionB: { en: "Offer a different format that could restart momentum.", zhCN: "换一种形式，让事情重新动起来" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "In an unfamiliar supermarket, how do you find your regular route?", zhCN: "第一次逛陌生超市，你会怎么找到固定路线？" },
    optionA: { en: "Browse a few aisles and compare what each offers.", zhCN: "先逛几条货架，比较各区有什么" },
    optionB: { en: "Start from a recommended list and build around it.", zhCN: "从一份靠谱清单开始，再慢慢扩展" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "Several deadlines share the same week. What guides today's order?", zhCN: "几项DDL挤在同一周，今天先做什么由什么决定？" },
    optionA: { en: "The sequence around the most consequential deadline.", zhCN: "围绕影响最大的截止日排顺序" },
    optionB: { en: "The mix of urgency and energy available today.", zhCN: "看今天的紧急度和电量怎么搭配" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A friend tells an awkward story and pauses. What do you add?", zhCN: "朋友讲完一件尴尬事停住了，你会接什么？" },
    optionA: { en: "A response to the detail that seems to matter most.", zhCN: "回应那个看起来最在意的细节" },
    optionB: { en: "A light angle that helps the conversation breathe.", zhCN: "加一点轻松角度，让对话继续呼吸" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "A campus app shows two different room numbers. What do you do?", zhCN: "校园App显示两个不同教室，你会怎么处理？" },
    optionA: { en: "Confirm the source and time attached to each update.", zhCN: "确认两条更新各自的来源和时间" },
    optionB: { en: "Head to the workable room and adjust if needed.", zhCN: "先去更可行的那个，到了再调整" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "Orientation offers a session you barely understand. How do you enter it?", zhCN: "迎新活动有一场你几乎看不懂的环节，你怎么进去？" },
    optionA: { en: "Join the session and learn its rules from inside.", zhCN: "先参加，从现场摸清规则" },
    optionB: { en: "Scan the schedule or ask someone experienced first.", zhCN: "先看流程或问有经验的人" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A recurring household task keeps returning. What keeps it manageable?", zhCN: "一件家务每周都会回来，怎么做最省心？" },
    optionA: { en: "Use the same tool and sequence each time.", zhCN: "每次用同一套工具和顺序" },
    optionB: { en: "Resize the task around the week's available energy.", zhCN: "根据这周的电量调整任务大小" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A welcome gathering is polite but stiff. What do you try first?", zhCN: "欢迎活动很客气，但也有点僵，你会先试什么？" },
    optionA: { en: "Give people a small shared activity with an easy entry.", zhCN: "给大家一个容易加入的小活动" },
    optionB: { en: "Offer an unexpected prompt that invites quick replies.", zhCN: "抛个意外但好接的话题" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "Feedback on your draft is vague enough to be distracting. What comes first?", zhCN: "草稿反馈模糊得让人分心，你会先怎么做？" },
    optionA: { en: "Sort the comments and identify the missing information.", zhCN: "整理评论，找出缺的关键信息" },
    optionB: { en: "Step away briefly so the noise drops before rereading.", zhCN: "先离开一会儿，等杂音降下来再看" },
  },
  {
    scenarioScope: "study-abroad",
    prompt: { en: "Your first free afternoon in a new city arrives. How do you use it?", zhCN: "新城市的第一个空闲下午来了，你会怎么过？" },
    optionA: { en: "Pick one nearby place and learn it by being there.", zhCN: "选一个附近地点，到了现场再认识它" },
    optionB: { en: "Sample a shortlist of areas before committing the afternoon.", zhCN: "先看几个候选区域，再决定把下午给哪里" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A weekly assignment has many repeated steps. What do you build around it?", zhCN: "每周作业有很多重复步骤，你会围绕什么推进？" },
    optionA: { en: "A reusable checklist that removes repeated setup.", zhCN: "做一份可复用清单，省掉重复准备" },
    optionB: { en: "A sequence of stages leading to the due date.", zhCN: "按截止日前的几个阶段往前走" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "Two classmates seem disconnected from the wider group. What do you do?", zhCN: "两位同学和大群有点断线，你会怎么做？" },
    optionA: { en: "Create a specific study slot that anyone can join.", zhCN: "建一个任何人都能加入的具体学习时段" },
    optionB: { en: "Reach out from something each person has already shared.", zhCN: "从他们说过的内容出发分别接上" },
  },
  {
    scenarioScope: "general",
    prompt: { en: "A group outing falls apart an hour before meeting. What helps first?", zhCN: "出门前一小时，集体安排突然散了，你先怎么救？" },
    optionA: { en: "Put forward another workable plan while people are available.", zhCN: "趁大家还在，马上给一个可行替代方案" },
    optionB: { en: "Pause the thread briefly, then choose once the noise settles.", zhCN: "让群里先停一下，杂音降了再决定" },
  },
] as const satisfies readonly BehavioralCopy[];

if (BEHAVIORAL_COPY.length !== QUICK_24_QUESTION_BANK.questions.length) {
  throw new Error("The RC3 behavioral copy must cover all 24 RC1 questions.");
}

const QUESTIONS = QUICK_24_QUESTION_BANK.questions.map((question, index) => {
  const copy = BEHAVIORAL_COPY[index];
  return Object.freeze({
    ...question,
    scenarioScope: copy.scenarioScope,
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
