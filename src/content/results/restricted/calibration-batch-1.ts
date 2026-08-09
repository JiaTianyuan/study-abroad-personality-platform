import type { CalibrationPersonalityResultCandidate } from "./gold-result-contract";

const sharedStateExtension = {
  status: "not-authored",
  attachmentPoint: "after-base-personality-result",
  note: "A future Study Abroad State interpretation attaches after the complete base personality result as a sibling personalization layer. It must use the existing State taxonomy and must not alter personality identity or scoring.",
} as const;

const sharedPerlerExclusions = [
  "no pattern data in this milestone",
  "no commercial bead brand or color-code selection",
  "no pattern detached from the selected approved portrait variant",
] as const;

export const NWGR_RESULT_VERSION = "nwgr-result-content-v1-candidate.2" as const;
export const NXLU_RESULT_VERSION = "nxlu-result-content-v1-candidate.2" as const;
export const BWKC_RESULT_VERSION = "bwkc-result-content-v1-candidate.2" as const;
export const BZLU_RESULT_VERSION = "bzlu-result-content-v1-candidate.2" as const;
export const DWKR_RESULT_VERSION = "dwkr-result-content-v1-candidate.2" as const;
export const DZGC_RESULT_VERSION = "dzgc-result-content-v1-candidate.2" as const;

export const NWGR_RESULT = Object.freeze({
  code: "NWGR",
  version: NWGR_RESULT_VERSION,
  identityStatus: "editorial-candidate",
  fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "Plan B总指挥", en: "The Backup Plan Dealer" },
    viralTagline: {
      zhCN: "原路线刚卡住，三个替代方案已经发进群。",
      en: "The original route stalls; three usable backups land in the chat.",
    },
    shortSummary: {
      zhCN: "你对 Plan A 没有感情洁癖。火车停运、预约写错、受访者放鸽子时，别人还在群里发“完了”，你已经把真正要保住的东西拆出来：是想见面、想交作业，还是想让这趟周末别白跑。你最像被装了监控的小动作，是取消通知刚弹出就立刻打开地图收藏夹。五分钟后，新站台、新地点和“带箱子的走哪条线”都发好了。你救得了整天，也可能快到让朋友来不及为原计划难过。",
      en: "You have no emotional loyalty to Plan A. A train is cancelled, the booking date is wrong, or an interviewee disappears; while the chat is still posting “we’re doomed,” you are separating the point from the route. Were we trying to meet, submit, or stop the weekend becoming a write-off? Your suspiciously specific habit is opening your saved map the second a cancellation notification appears. Five minutes later, the new platform, venue, and luggage-friendly route are posted. You can save the day—and move so fast that somebody has not finished mourning the first version.",
    },
    letterInterpretation: [
      { letter: "N", style: { zhCN: "定向者", en: "Navigator" }, contribution: { zhCN: "N 守住真正要去的方向，让临时改道不等于乱跑。", en: "N holds onto the real destination, so a detour does not become aimless wandering." } },
      { letter: "W", style: { zhCN: "统筹者", en: "Coordinator" }, contribution: { zhCN: "W 把替代路线排成能执行的顺序，而不是只扔出一堆可能。", en: "W turns alternatives into an order people can follow instead of tossing out a pile of maybes." } },
      { letter: "G", style: { zhCN: "组局者", en: "Gatherer" }, contribution: { zhCN: "G 重新把人接回局里，确保改道后不是只剩你一个人走。", en: "G gathers the people again, making sure the new route still feels like a shared plan." } },
      { letter: "R", style: { zhCN: "换轨者", en: "Rerouter" }, contribution: { zhCN: "R 不要求旧方案先被彻底解释，眼前有路就愿意让它上位。", en: "R does not need a full postmortem before moving; if another route works, it can take over." } },
    ],
  },
  full: {
    inRealLife: {
      heading: { zhCN: "现实里的你：不让卡住变成散场", en: "In Real Life: Refusing to Let Stuck Mean Over" },
      scenes: [
        { heading: { zhCN: "小组作业换题", en: "The Project That Changes Shape" }, body: { zhCN: "资料找不到、受访者临时取消，你不会让全组继续围着坏消息开会。你会先保住老师真正要看的成果，再换案例、换分工，把今晚能推进的部分重新发出去。代价是有人可能刚打磨好的那一页突然没位置了。", en: "The source disappears or an interview falls through. You keep the assignment’s actual goal, swap the case, redistribute what can be done tonight, and end the meeting before it becomes a wake. The work survives. The awkward part is that someone’s carefully polished page may no longer have a home." } },
        { heading: { zhCN: "旅行临时改道", en: "The Travel Detour" }, body: { zhCN: "车停运时，你不会执着证明原攻略本来有多完美。你先看谁带着大箱子、谁必须按时回来，再决定改乘、步行还是干脆换目的地。你的备选不是收藏品，是要当场能用。", en: "When transit stops, you do not spend twenty minutes proving the original itinerary was excellent. You check who has luggage, who must be back on time, and whether the smarter move is another line, a walk, or a different destination. Your backups are not collectibles. They have to work on the pavement." } },
        { heading: { zhCN: "朋友局少了两个人", en: "The Shrinking Hangout" }, body: { zhCN: "临出门两个人取消，你很少把这理解成整晚报废。六人桌可以变成四人小馆，桌游局可以变成散步加甜品。你会让留下的人仍然觉得这是一个完整的晚上，而不是失败活动的残片。", en: "Two people cancel just before everyone leaves. You rarely treat that as a ruined night. A six-person table becomes a small restaurant; game night becomes a walk and dessert. You help the people who remain feel like they still have an evening, not the leftovers of a failed event." } },
        { heading: { zhCN: "共享生活里的故障", en: "Shared-Life Malfunctions" }, body: { zhCN: "洗衣机坏了、公共厨房临时关闭、室友的钥匙丢了，你会先搭一个今天能过下去的办法。长期问题可以明天处理，但今晚谁去哪洗衣服、怎么进门，最好现在就有答案。", en: "The laundry room closes, the shared kitchen breaks, or a roommate loses a key. You build a way through tonight first. The permanent fix can wait until morning; right now, people need clean clothes, dinner, or a way through the door." } },
      ],
    },
    superpowerWithFinePrint: {
      heading: { zhCN: "超能力与改签须知", en: "Your Superpower, With Rerouting Fees" },
      intro: { zhCN: "你最会救的不是原计划，而是原计划想带来的那件事。", en: "You are less interested in saving the original plan than in saving what it was meant to give people." },
      tensions: [
        { heading: { zhCN: "迅速换轨", en: "Fast rerouting" }, gift: { zhCN: "一个入口关掉，不会拖垮整天。", en: "One closed door does not take the entire day down with it." }, cost: { zhCN: "你宣布新版时，有人可能还没接受旧版真的结束了。", en: "You may announce the replacement before someone has accepted that the first plan is gone." } },
        { heading: { zhCN: "备选够具体", en: "Backups with actual legs" }, gift: { zhCN: "你给的不是“再看看”，而是时间、距离和能不能成。", en: "You offer a time, distance, and realistic chance—not “maybe we’ll find something.”" }, cost: { zhCN: "选择太快摆上桌，也可能让人没机会提出完全不同的想法。", en: "Putting workable choices down fast can crowd out a completely different idea." } },
        { heading: { zhCN: "重新把人叫齐", en: "Keeping the group intact" }, gift: { zhCN: "变动后，没人需要靠猜测追队伍。", en: "Nobody has to guess where the group went after the change." }, cost: { zhCN: "你很容易又变成负责通知、订位和收尾的那个人。", en: "You can end up handling the update, the booking, and the cleanup all over again." } },
        { heading: { zhCN: "不恋战", en: "Knowing when to stop saving it" }, gift: { zhCN: "你不会把全部精力花在一条已经堵死的路上。", en: "You do not burn the whole evening rescuing a route that is clearly blocked." }, cost: { zhCN: "有些值得多试一次的东西，也可能被你过早判定出局。", en: "Occasionally, something worth one more attempt gets written off too soon." } },
      ],
    },
    dayInTheLife: {
      heading: { zhCN: "一天之内，路线可以换三次", en: "A Day with Three Acceptable Versions" },
      moments: [
        { daypart: "morning", heading: { zhCN: "早上｜计划还很像计划", en: "Morning | Everything still looks official" }, body: { zhCN: "你出门前确认课程、交通和晚上碰面的区域。不是为了把每分钟锁死，而是先知道今天往哪边走。第一班车取消时，你看一眼时间，换条线，给同行的人发新站台。抱怨可以路上再说。", en: "Before leaving, you check class, transit, and which part of town everyone is meeting in. Not every minute needs locking down; you just want the day pointing somewhere. The first train is cancelled. You find another line, send the new platform, and save the complaining for the ride." } },
        { daypart: "daytime", heading: { zhCN: "白天｜原方案开始掉零件", en: "Daytime | The plan starts losing pieces" }, body: { zhCN: "午后的展示临时少一位组员。你把她的部分拆给两个人，删掉一个不影响结论的环节，再确认她的名字还在成果里。展示不是原版，但也没有因此变成凑合。", en: "A teammate misses the afternoon presentation. You split their section between two people, cut one piece that does not affect the point, and make sure their name stays on the work. The presentation is no longer the original. It is also not a sloppy substitute." } },
        { daypart: "evening", heading: { zhCN: "晚上｜目的地退休，晚餐继续", en: "Evening | The venue retires; dinner continues" }, body: { zhCN: "约好的地方临时包场，你扫一眼附近收藏，问大家能不能多走十分钟。有人想安静吃饭，有人只想快点坐下，你挑了能兼顾的那家。等菜上桌，大家已经开始说今天运气不错。只有你记得原本根本不是来这里。", en: "The booked venue has a private event. You check your saved map and ask whether everyone can walk ten more minutes. One person wants quiet; another just wants a chair. You pick the place that covers both. By the time food arrives, everyone is calling the evening lucky. Only you remember this was not the destination." } },
      ],
    },
  },
  stateExtension: sharedStateExtension,
  visualBrief: {
    status: "brief-only",
    silhouette: "Forward-leaning full-body silhouette with one diagonal route-fold shape; masculine and feminine variants share quick, practical rerouting energy.",
    posture: "One foot already changing direction, torso turned back enough to include the group rather than sprint away from it.",
    outfit: "Light travel jacket, relaxed trousers, and sturdy low-profile shoes in large bead-readable blocks.",
    props: ["one folded backup-route card as the primary prop", "optional small transit-pass clip"],
    paletteMood: "Route blue, alert coral, parchment cream, and charcoal with one bright directional accent.",
    exclusions: ["no phone or clipboard", "no military command imagery", "no readable map labels or country symbols", "no scenery, logos, or multiple travel props"],
  },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved NWGR portrait variant and preserve its turning silhouette and folded-route prop.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const NXLU_RESULT = Object.freeze({
  code: "NXLU",
  version: NXLU_RESULT_VERSION,
  identityStatus: "editorial-candidate",
  fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "社交省电常驻户", en: "The Social Battery Saver" },
    viralTagline: { zhCN: "消息看得懂、重点接得住，但绝不把电量一次花完。", en: "You catch the important message without spending the whole social battery." },
    shortSummary: {
      zhCN: "你不是不社交，你只是拒绝为了证明自己合群，把整晚电量烧在破冰游戏和跨城三次换乘上。迎新活动里你会先找到靠边、听得清又不用持续点头的位置；真正聊得来的人出现后，你反而能把一句“最近还好吗”听到完整版。你的小动作非常诚实：群里看到聚会地址，先查回程末班车，再决定自己能热情到几点。你让人舒服，却也安静得容易被误读成“不想来”。",
      en: "You are social; you just refuse to burn an entire battery proving it through icebreakers and three transfers across town. At orientation, you find the side spot where you can hear without nodding for two straight hours. When the right person appears, you can listen to the full version of “I’m fine.” Your giveaway habit is checking the last train home before deciding how enthusiastic to sound in the groupchat. People relax around you, but your low-pressure style can be misread as not wanting the invitation.",
    },
    letterInterpretation: [
      { letter: "N", style: { zhCN: "定向者", en: "Navigator" }, contribution: { zhCN: "N 先找一个让你安心落脚的参照，而不是把整间屋子都摸透。", en: "N finds one dependable point to settle around instead of mapping the entire room." } },
      { letter: "X", style: { zhCN: "简化者", en: "Streamliner" }, contribution: { zhCN: "X 会删掉不必要的来回、仪式和复杂安排，把见面变轻。", en: "X removes unnecessary logistics and performance, making connection easier to enter." } },
      { letter: "L", style: { zhCN: "回应者", en: "Responder" }, contribution: { zhCN: "L 不急着点燃全场，但会认真接住来到面前的人和话。", en: "L does not ignite the whole room; it meets the person and story that arrive nearby." } },
      { letter: "U", style: { zhCN: "缓冲者", en: "Stabilizer" }, contribution: { zhCN: "U 把音量和压力降下来，让沉默也不用被立刻修复。", en: "U lowers pressure and lets silence exist without treating it as damage." } },
    ],
  },
  full: {
    inRealLife: {
      heading: { zhCN: "现实里的你：连接不必大声发生", en: "In Real Life: Connection at a Human Volume" },
      scenes: [
        { heading: { zhCN: "课前五分钟", en: "Five Minutes Before Class" }, body: { zhCN: "你不会站起来主持全班破冰，却会在邻座问“这周阅读是不是很多”时认真回一句。几周后，你们自然开始互相留座、补笔记。关系没有开幕式，只是慢慢变得可靠。", en: "You do not host an icebreaker before class. You answer when the person beside you asks whether the reading was brutal. A few weeks later, you are saving seats and sharing missed notes. The friendship never had an opening ceremony. It simply became dependable." } },
        { heading: { zhCN: "简单的见面方案", en: "The Low-Friction Hangout" }, body: { zhCN: "比起横跨城市、换三次车、还要提前选穿搭的聚会，你更喜欢“在附近走走，饿了就吃”。不是因为你对生活没兴趣，而是安排越轻，注意力越能留给眼前的人。", en: "A plan involving three trains, a dress code, and six decisions before noon is not your ideal connection. “Walk nearby and eat when we get hungry” works beautifully. Not because you lack interest, but because lighter logistics leave more attention for the person in front of you." } },
        { heading: { zhCN: "合租空间", en: "Shared Housing" }, body: { zhCN: "厨房气氛有点僵时，你未必召开室友大会。你可能先把音乐关小、把挡路的东西挪开，再用一句具体而不带火药味的话打开问题。你处理的不是所有矛盾，而是让下一句话更容易说出口。", en: "When the shared kitchen feels tense, you probably do not call a house summit. You lower the music, move the thing blocking the counter, and open with one specific sentence that carries no extra heat. You may not solve the whole conflict. You make the next sentence easier to say." } },
        { heading: { zhCN: "活动散场后", en: "After the Event" }, body: { zhCN: "别人还在拍大合照，你常在门口等那个落单收东西的人。一起走到车站的十分钟，反而可能比活动的两个小时聊得更真。你擅长的不是占据中心，而是发现中心之外还有谁。", en: "While everyone arranges the big group photo, you may wait by the door for the person packing up alone. The ten-minute walk to transit can become more honest than the two-hour event. Your gift is not occupying the center. It is noticing who still exists beyond it." } },
      ],
    },
    superpowerWithFinePrint: {
      heading: { zhCN: "超能力与低电量提示", en: "Your Superpower, With a Low-Battery Notice" },
      intro: { zhCN: "你让连接变轻，但轻并不等于没有代价。", en: "You make connection feel lighter, but lightness has its own fine print." },
      tensions: [
        { heading: { zhCN: "降低社交压力", en: "Lowering the pressure" }, gift: { zhCN: "别人不需要有趣到发光，也能在你身边待着。", en: "People do not have to sparkle on command to feel welcome beside you." }, cost: { zhCN: "你太少表达期待时，对方可能不知道你其实很想再见。", en: "When you express very little expectation, someone may not realize you genuinely want to meet again." } },
        { heading: { zhCN: "简化安排", en: "Keeping plans simple" }, gift: { zhCN: "见面不需要先完成一份复杂任务。", en: "Seeing each other does not require completing a logistical obstacle course." }, cost: { zhCN: "值得多花一点力气的特别体验，也可能被你先嫌麻烦。", en: "An experience worth the extra effort can get dismissed as too much work." } },
        { heading: { zhCN: "认真回应", en: "Responding with care" }, gift: { zhCN: "你不抢话，别人更容易把真正想说的部分说完。", en: "Because you do not rush in, people often reach the part they actually meant." }, cost: { zhCN: "你习惯等信号，对方也在等时，两个有好感的人可以安静很久。", en: "If both people are waiting for a signal, two interested humans can remain politely silent for ages." } },
        { heading: { zhCN: "稳住空间", en: "Steadying the room" }, gift: { zhCN: "尴尬不会被你放大成紧急事件。", en: "An awkward pause does not become an emergency around you." }, cost: { zhCN: "你把不舒服消化得太安静时，别人可能以为一切都没问题。", en: "If you absorb discomfort too quietly, others may assume nothing needs changing." } },
      ],
    },
    dayInTheLife: {
      heading: { zhCN: "一天的电量，要花在有回声的地方", en: "A Day Spent Where the Signal Comes Back" },
      moments: [
        { daypart: "morning", heading: { zhCN: "早上｜先找到自己的坐标", en: "Morning | Find your coordinates" }, body: { zhCN: "你提早几分钟到教室，挑了一个看得清屏幕、旁边不太挤的位置。熟悉的同学坐过来，你把昨晚整理得最简单的阅读重点给她看。没有热烈开场，但一天已经稳稳接上。", en: "You reach class a few minutes early and choose a seat with a clear screen and a little breathing room. A familiar classmate joins you. You show them the cleanest note you made from last night’s reading. There is no dramatic greeting, but the day has connected." } },
        { daypart: "daytime", heading: { zhCN: "白天｜少一点步骤，多一点余量", en: "Daytime | Fewer steps, more room" }, body: { zhCN: "午饭不去最火却要排一小时的店，你和一个朋友在校园附近找了家有空桌的小馆。对方说最近有点累，你没有急着给方案，只问“是事情太多，还是每件事都得重新适应？”这顿简单的饭忽然有了重量。", en: "You skip the famous hour-long lunch queue and find an open table near campus with one friend. They say they have been tired lately. Instead of producing advice, you ask, “Too many things, or does every single thing still feel new?” A simple meal quietly acquires weight." } },
        { daypart: "evening", heading: { zhCN: "晚上｜出现，但不透支", en: "Evening | Present, not depleted" }, body: { zhCN: "晚上的活动你待了一个多小时，认真聊了两段，也帮刚来的人找到认识的面孔。音量开始超过你的处理范围时，你道别、回家、在路上回复一条真正想回的消息。你没有撑到最后，却也没有错过自己想要的连接。", en: "You stay at the evening event for over an hour, have two real conversations, and help a newcomer locate someone they know. When the volume exceeds your processing budget, you say goodbye and answer one message you actually care about on the way home. You did not stay until the end. You did not miss the connection you came for either." } },
      ],
    },
  },
  stateExtension: sharedStateExtension,
  visualBrief: {
    status: "brief-only",
    silhouette: "Relaxed narrow full-body silhouette with clear negative space and a soft shoulder line; both portrait variants share calm, available presence.",
    posture: "Weight settled on one leg, torso slightly turned toward an imagined companion, hands relaxed rather than closed off.",
    outfit: "Soft layered knit or overshirt, straight relaxed trousers, simple sneakers; few large shapes and no fussy trim.",
    props: ["one reusable drink cup as the primary prop", "optional small canvas tote worn flat"],
    paletteMood: "Moss green, oat cream, dusk blue, and one low-saturation peach accent.",
    exclusions: ["no phone, headphones, or hiding-behind-a-book shorthand", "no sad or isolated pose", "no scenery, readable text, logos, or clutter"],
  },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved NXLU portrait variant and preserve its relaxed silhouette and single drink-cup prop.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const BWKC_RESULT = Object.freeze({
  code: "BWKC", version: BWKC_RESULT_VERSION, identityStatus: "editorial-candidate", fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "好玩的都要试一圈", en: "The Vibe Scout" },
    viralTagline: { zhCN: "每个局先试播十分钟，回来就能讲出哪场最有戏。", en: "You sample every scene for ten minutes and return with the definitive vibe report." },
    shortSummary: { zhCN: "你嘴里的“我先随便看看”，通常会变成一份带现场证据的民间测评。迎新周别人拿着宣传册纠结报哪个社团，你已经试了攀岩、和摄影社的人聊过，还发现国际晚餐海报很土但菜单真香。你会顺手记价格、排队时间、现场到底有没有人在认真玩，再回来告诉朋友“这个适合你，那个只是拍照好看”。你不是选择困难，你是在做实地尽调；只是全员已经买票时，你的眼睛还会忍不住扫描隔壁入口。", en: "Your “I’ll just look around” usually becomes an unofficial field report with receipts. While everyone studies welcome-week flyers, you have tried climbing, talked to the photography club, and discovered that the international dinner has terrible branding but excellent food. You clock the price, queue, and whether anyone is genuinely having fun, then return with “this one fits you; that one only photographs well.” You are not indecisive. You are doing field research—though even after everyone buys a ticket, your eyes may still scan the door next door." },
    letterInterpretation: [
      { letter: "B", style: { zhCN: "试逛者", en: "Browser" }, contribution: { zhCN: "B 要看过几个真实选项，推荐才有手感。", en: "B samples real options so the recommendation comes from experience, not a blurb." } },
      { letter: "W", style: { zhCN: "统筹者", en: "Coordinator" }, contribution: { zhCN: "W 给探索留出顺序和边界，不让一圈试下来错过正事。", en: "W gives the sampling an order and a limit, so exploration does not swallow the day." } },
      { letter: "K", style: { zhCN: "点火者", en: "Kindler" }, contribution: { zhCN: "K 把发现变成感染力，让别人也想亲自去看看。", en: "K turns discovery into contagious interest and gets other people curious too." } },
      { letter: "C", style: { zhCN: "理清者", en: "Clarifier" }, contribution: { zhCN: "C 追问那些决定“好玩”到底适不适合这群人的细节。", en: "C checks the details that decide whether “fun” is actually right for this group." } },
    ],
  },
  full: {
    inRealLife: { heading: { zhCN: "现实里的你：好奇心也有路线图", en: "In Real Life: Curiosity with a Route" }, scenes: [
      { heading: { zhCN: "选课试听", en: "Course Shopping" }, body: { zhCN: "你会听两位老师的第一堂课、翻真实作业要求，再决定哪门更有意思。课程名不能骗你，网上一句“水课”也不够。你要知道课堂到底怎么活起来。", en: "You sit through two first lectures and inspect the real assignments before choosing. A clever course title cannot charm you, and one online comment saying “easy class” is not evidence. You want to know how the room actually comes alive." } },
      { heading: { zhCN: "城市周末", en: "A Weekend in the City" }, body: { zhCN: "你不会只去榜单第一名。主街、侧巷、临时市集都想扫一眼，再根据天气、人流和同行者把路线收回来。朋友得到的是精选版，却不知道你脑内淘汰了多少候选。", en: "You rarely visit only the top-ranked place. You scan the main street, side lane, and temporary market, then narrow the route around weather, crowds, and company. Friends receive the edited version and never see how many candidates failed the audition." } },
      { heading: { zhCN: "社交活动", en: "The Social Event" }, body: { zhCN: "你会在几个小圈之间自然走动，不是为了认识最多的人，而是想找到今晚最有意思的频率。找到以后，你会把两个可能聊得来的人顺手接上。", en: "You move between a few small circles, not to collect the most contacts but to find the most interesting frequency in the room. Once you find it, you often connect two people who might enjoy each other." } },
      { heading: { zhCN: "朋友求推荐", en: "The Recommendation Request" }, body: { zhCN: "别人问“哪家好”时，你先问预算、距离和想热闹还是想聊天。你不愿把自己的最爱假装成所有人的标准。你的答案可能比问题长，但通常确实能用。", en: "When someone asks, “Which place is good?”, you ask budget, distance, and whether they want noise or conversation. You refuse to pretend your favorite is universal. Your answer may be longer than the question, but it is usually useful." } },
    ] },
    superpowerWithFinePrint: { heading: { zhCN: "超能力与体验报告小字", en: "Your Superpower, With Field-Report Footnotes" }, intro: { zhCN: "你把“我听说”变成“我去过，适合这种情况”。", en: "You turn “I heard it’s good” into “I tried it, and here is who it suits.”" }, tensions: [
      { heading: { zhCN: "多看几个", en: "Seeing the range" }, gift: { zhCN: "你容易发现被热门选项挡住的小惊喜。", en: "You find small surprises hidden behind the obvious choice." }, cost: { zhCN: "别人准备回家时，你可能还想“最后再看一个”。", en: "When everyone is ready to leave, you may still want one final look." } },
      { heading: { zhCN: "有热情也有筛选", en: "Enthusiasm with filters" }, gift: { zhCN: "你能把真正值得期待的部分讲得很有感染力。", en: "You make the genuinely promising part sound exciting." }, cost: { zhCN: "你讲得太有戏时，普通体验也可能背上过高期待。", en: "Your delivery can give an ordinary experience dangerously high expectations." } },
      { heading: { zhCN: "问到适配", en: "Checking the fit" }, gift: { zhCN: "推荐会考虑同行者，不只是你的口味。", en: "Your recommendation accounts for the people coming, not only your taste." }, cost: { zhCN: "一个简单决定有时会被你问出问卷长度。", en: "A simple choice can occasionally acquire survey-length follow-up questions." } },
      { heading: { zhCN: "把发现整理出来", en: "Editing the discoveries" }, gift: { zhCN: "零散体验最后能变成别人用得上的路线。", en: "Scattered experiences become a route somebody else can use." }, cost: { zhCN: "你可能把休闲也过成半场评审会。", en: "Leisure can quietly become a judging panel in your head." } },
    ] },
    dayInTheLife: { heading: { zhCN: "你的一天：每段都有一个候选", en: "A Day with Several Promising Candidates" }, moments: [
      { daypart: "morning", heading: { zhCN: "早上｜先听两种版本", en: "Morning | Hear two versions" }, body: { zhCN: "上午有两场重叠讲座，你各听一段，记下哪位讲者真的回答了学生问题。你没有追求全勤，而是在找值得把注意力留给谁。", en: "Two talks overlap. You hear part of each and notice which speaker actually answers student questions. You are not chasing perfect attendance; you are deciding who deserves the rest of your attention." } },
      { daypart: "daytime", heading: { zhCN: "白天｜绕路五分钟有新发现", en: "Daytime | A five-minute detour earns its keep" }, body: { zhCN: "午饭路上看见临时展览，你进去转了一圈，确认不是只有漂亮海报，再发给两个会喜欢的朋友。探索没有拖垮下午，因为你知道几点必须离开。", en: "On the way to lunch, a temporary exhibition catches you. You make one loop, confirm it is more than a nice poster, and send it to two friends who would care. Exploration does not wreck the afternoon because you know exactly when to leave." } },
      { daypart: "evening", heading: { zhCN: "晚上｜终于给出精选版", en: "Evening | The edited recommendation" }, body: { zhCN: "朋友问周末去哪，你删掉两个“照片好看但现场一般”的地方，留下一个适合热闹、一个适合聊天。选择终于落地，而你已经开始好奇下次没来得及看的角落。", en: "Friends ask about the weekend. You remove two places that photograph better than they feel and leave one lively choice and one conversational one. A decision lands. Somewhere in the background, you remain curious about the corner you did not reach." } },
    ] },
  },
  stateExtension: sharedStateExtension,
  visualBrief: { status: "brief-only", silhouette: "Bright, upright full-body silhouette with a small forward tilt and a fan-like ticket shape; both variants share observant, ready-to-report energy.", posture: "Mid-step with head turned toward a newly noticed option, free hand open in an inviting gesture.", outfit: "Color-block campus jacket, cropped straight trousers, and practical walking shoes with one distinctive collar shape.", props: ["one small ticket/pass bundle as the primary prop", "optional single enamel-style badge shape without a logo"], paletteMood: "Electric teal, citrus yellow, brick pink, and ink navy in crisp blocks.", exclusions: ["no phone, camera, influencer pose, or selfie stick", "no readable tickets, brand marks, country symbols, or scenery", "no pile of souvenirs"] },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved BWKC portrait variant and preserve its alert stepping silhouette and ticket-bundle prop.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const BZLU_RESULT = Object.freeze({
  code: "BZLU", version: BZLU_RESULT_VERSION, identityStatus: "editorial-candidate", fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "边缘位最佳陪聊", en: "The Side-Seat Bestie" }, viralTagline: { zhCN: "不抢中心位，但谁坐到旁边都能聊得很舒服。", en: "You never take center stage, but the seat beside you is always the best one." },
    shortSummary: { zhCN: "大合照里你可能站在边上，散场后却常常拿到故事的未剪辑版。你会记得谁刚搬来、谁听口音有点吃力、谁在热闹里已经偷偷没电，然后自然地留个旁边的位置。最像你的小动作，是活动结束时不急着抢车，而是问那个独自收东西的人：“你往哪边走？”两站路以后，对方已经从“今天人好多”讲到想家。你不是背景板；只是你的主场经常在别人以为活动已经结束以后。", en: "You may stand at the edge of the group photo and still receive the uncut story on the walk home. You remember who just moved here, who is struggling with the accent, and who has quietly run out of battery, then leave a seat without making it a ceremony. Your signature move happens after the event: instead of racing for transit, you ask the person packing up alone, “Which way are you heading?” Two stops later, “that was crowded” has become homesickness. You are not background. Your best scene just starts after everyone thinks the event is over." },
    letterInterpretation: [
      { letter: "B", style: { zhCN: "试逛者", en: "Browser" }, contribution: { zhCN: "B 先感受几处人与空间，不急着把自己固定在一个圈里。", en: "B reads several pockets of the room before settling into one." } },
      { letter: "Z", style: { zhCN: "节奏调配者", en: "Pacer" }, contribution: { zhCN: "Z 让靠近按舒服的速度发生，热起来也不用抢拍。", en: "Z lets closeness develop at a pace that matches the moment." } },
      { letter: "L", style: { zhCN: "回应者", en: "Responder" }, contribution: { zhCN: "L 在真实的话来到面前时，会认真接住并继续往深处走。", en: "L meets a real opening with attention and carries it somewhere deeper." } },
      { letter: "U", style: { zhCN: "缓冲者", en: "Stabilizer" }, contribution: { zhCN: "U 不催着填满停顿，让两个人都能放松留在现场。", en: "U keeps pauses from becoming pressure and lets both people remain at ease." } },
    ],
  },
  full: {
    inRealLife: { heading: { zhCN: "现实里的你：好关系常在侧边长出来", en: "In Real Life: Good Things Grow Sideways" }, scenes: [
      { heading: { zhCN: "大课里的固定邻座", en: "The Familiar Seat in a Large Lecture" }, body: { zhCN: "你不一定加入全班群里最热闹的讨论，却会和每周坐附近的人慢慢建立默契。借一次充电线、交换一次漏记的重点，最后变成下课一起走。", en: "You may skip the loudest class-chat thread and slowly build a rhythm with the person who sits nearby each week. A borrowed charger and one exchanged note eventually become walking out together." } },
      { heading: { zhCN: "旅行里的慢半拍", en: "The Slower Part of a Trip" }, body: { zhCN: "大家冲去下个景点时，你会注意谁落在后面。你陪他慢一点，不急着把安静解释成扫兴。后来你们可能记得的不是景点，而是途中那段没赶时间的路。", en: "As everyone rushes toward the next sight, you notice who has fallen behind. You match their pace without treating quietness as bad mood. Later, what both of you remember may be the unhurried road between attractions." } },
      { heading: { zhCN: "朋友情绪低落", en: "A Friend Having a Rough Day" }, body: { zhCN: "你不急着把对方变开心，也不会连续发十条建议。你可以一起买点吃的、坐一会儿，等那句真正想说的话自己出现。你的陪伴不是修复工程。", en: "You do not rush to make them cheerful or send ten solutions. You can buy food, sit nearby, and let the sentence they actually mean arrive in its own time. Your company is not a repair project." } },
      { heading: { zhCN: "松一点的周末", en: "The Loose Weekend" }, body: { zhCN: "你喜欢先定一个大概区域，走累了再找地方坐。计划留白不会让你不安，反而让同行的人有空间说“其实我今天更想这样”。", en: "You choose a general area and find somewhere to sit when walking stops being fun. Blank space in the plan does not alarm you; it gives companions room to admit what they actually feel like doing." } },
    ] },
    superpowerWithFinePrint: { heading: { zhCN: "超能力与边缘位小字", en: "Your Superpower, With Side-Seat Fine Print" }, intro: { zhCN: "你给人的不是聚光灯，而是一块不用争取的空间。", en: "You offer people something quieter than a spotlight: space they do not have to earn." }, tensions: [
      { heading: { zhCN: "让沉默舒服", en: "Comfortable silence" }, gift: { zhCN: "别人不用不停说话证明关系还在。", en: "Nobody has to keep talking to prove the connection survives." }, cost: { zhCN: "有些需要主动问出口的事，也可能一直留在沉默里。", en: "Something that needs a direct question can remain hidden inside that comfort." } },
      { heading: { zhCN: "按人调整节奏", en: "Matching the person’s pace" }, gift: { zhCN: "慢热的人不会被你拖进中心。", en: "Slow-to-open people are not dragged into the center around you." }, cost: { zhCN: "你的节奏常跟着别人，自己的偏好容易排到后面。", en: "You can match others so well that your own preference arrives last." } },
      { heading: { zhCN: "深度回应", en: "Deep response" }, gift: { zhCN: "一句普通开头，有机会被你听到真正的下文。", en: "An ordinary opening can reach its honest second half with you." }, cost: { zhCN: "别人可能把你当成随时可用的情绪休息区。", en: "People may treat you as an always-open emotional rest stop." } },
      { heading: { zhCN: "保持松动", en: "Leaving room" }, gift: { zhCN: "计划能随体力和心情自然变化。", en: "Plans can follow energy and mood instead of overruling them." }, cost: { zhCN: "所有人都说“到时候看”时，你也可能错过需要提前订的体验。", en: "If everyone says “we’ll see,” you can miss the thing that genuinely required booking." } },
    ] },
    dayInTheLife: { heading: { zhCN: "你的一天：精彩常发生在转场", en: "A Day Where the In-Between Parts Matter" }, moments: [
      { daypart: "morning", heading: { zhCN: "早上｜熟悉的位置", en: "Morning | The familiar seat" }, body: { zhCN: "你在课前坐到常坐的位置，旁边同学把咖啡往里挪了一点。你们聊了两句昨晚的雨和今天的阅读。没有大新闻，但陌生城市因为这种小重复变得可住。", en: "Before class, you take the usual seat. The student beside you shifts their coffee to make room. You exchange two lines about last night’s rain and today’s reading. Nothing major happens, yet this small repetition makes the unfamiliar city more inhabitable." } },
      { daypart: "daytime", heading: { zhCN: "白天｜边走边说", en: "Daytime | Talking while walking" }, body: { zhCN: "午后你和同学一起去办手续。面对面等候时没说多少，回程并肩走着，对方忽然讲起最近为什么总缺课。你没有抢着下结论，只把步速慢了一点。", en: "You accompany a classmate to an appointment. Face to face in the waiting area, little is said. Walking back side by side, they explain why they have missed class. You do not rush toward a conclusion. You slow your pace slightly." } },
      { daypart: "evening", heading: { zhCN: "晚上｜散场后的完整版", en: "Evening | The uncut version after everyone leaves" }, body: { zhCN: "晚上的聚会你没有成为照片中心，却帮忙把空杯拿到厨房。另一个人也留下收东西，你们从吐槽音乐聊到各自最想念的食物。主活动结束了，你的一天才出现最像故事的一段。", en: "You are not in the center of the party photos, but you carry empty cups to the kitchen. Somebody else stays to clean. Complaining about the music becomes a conversation about the food each of you misses most. The main event ends, and the most story-like part of your day begins." } },
    ] },
  },
  stateExtension: sharedStateExtension,
  visualBrief: { status: "brief-only", silhouette: "Low-key asymmetrical full-body silhouette with one relaxed shoulder and a clean side-facing profile; variants share warm edge-seat presence.", posture: "Slightly angled as if making room beside them, feet settled rather than retreating.", outfit: "Soft long overshirt or cardigan, simple tee, relaxed trousers, and flat shoes with broad bead-readable hems.", props: ["one slim closed notebook as the primary prop", "optional small key-ring loop"], paletteMood: "Plum, muted denim, warm grey, and soft apricot with low-contrast comfort.", exclusions: ["no phone, drink cup, lonely curled pose, or headphones", "no bench or environmental scenery", "no readable writing, brands, or country markers"] },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved BZLU portrait variant and preserve its room-making posture and closed-notebook prop.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const DWKR_RESULT = Object.freeze({
  code: "DWKR", version: DWKR_RESULT_VERSION, identityStatus: "editorial-candidate", fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "计划崩了接着嗨", en: "The Improv Party MVP" }, viralTagline: { zhCN: "节目单没了没关系，你本人就是下一个环节。", en: "The schedule disappears; good thing you are apparently the next activity." },
    shortSummary: { zhCN: "场地锁门时，别人刷新邮件，你已经在问隔壁楼大厅能不能坐。你对“现在怎么办”的回答通常不是再开十分钟会，而是先搬音箱、把人围起来、试一个不用桌子的玩法。留学生活里那些交通改线、活动翻车、临时少人，在你手里很容易从事故变成素材。你最暴露的小动作，是新方案刚有一点反应就立刻加码：“那要不我们干脆……”你能救活现场，也可能在别人情绪还停在上一幕时，独自演到下一幕。", en: "The venue is locked; everyone refreshes email while you ask whether the next building’s lobby is open. Your answer to “what now?” is rarely another ten-minute meeting. You move the speaker, circle the group, and test something that needs no tables. Transit changes, failed events, and missing people become usable material in your hands. Your giveaway is escalating the instant a replacement gets one laugh: “Wait—what if we also…” You revive a room brilliantly and can reach the next scene while somebody else is still emotionally in the last one." },
    letterInterpretation: [
      { letter: "D", style: { zhCN: "入场者", en: "Diver" }, contribution: { zhCN: "D 让你先进入现场，用参与而不是旁观理解发生了什么。", en: "D puts you inside the situation, learning through participation rather than observation." } },
      { letter: "W", style: { zhCN: "统筹者", en: "Coordinator" }, contribution: { zhCN: "W 在移动中抓住关键顺序，让即兴仍然有人知道下一拍。", en: "W catches the crucial order while moving, giving improvisation a usable next beat." } },
      { letter: "K", style: { zhCN: "点火者", en: "Kindler" }, contribution: { zhCN: "K 会给低下来的现场一个新火花，让人愿意重新参与。", en: "K gives a deflated room a fresh spark and makes participation attractive again." } },
      { letter: "R", style: { zhCN: "换轨者", en: "Rerouter" }, contribution: { zhCN: "R 不和失败环节恋战，手边有新材料就能接着演。", en: "R does not argue with a dead segment; available material can become the new scene." } },
    ],
  },
  full: {
    inRealLife: { heading: { zhCN: "现实里的你：边走边把现场接回来", en: "In Real Life: Fixing It from Inside the Action" }, scenes: [
      { heading: { zhCN: "课堂展示失灵", en: "The Presentation Glitch" }, body: { zhCN: "投影打不开时，你不会让全组围着线材沉默。你先口头接开场，让队友继续排查，再把需要画面的一段挪到后面。观众甚至可能以为这就是设计。", en: "When the projector fails, you do not let the group gather silently around a cable. You open verbally, let a teammate troubleshoot, and move the visual section later. The audience may assume the recovery was designed." } },
      { heading: { zhCN: "陌生城市的临时机会", en: "The Unexpected Opening" }, body: { zhCN: "原本去看的活动取消，旁边广场正好有公开演出。你先走过去听一首，再决定要不要留下。你不会因为不在攻略里，就假装眼前的东西不存在。", en: "The planned event is cancelled and a public performance is happening nearby. You walk over for one song before deciding whether to stay. Something does not become invisible merely because it missed the itinerary." } },
      { heading: { zhCN: "聚会气氛掉线", en: "The Party Loses Signal" }, body: { zhCN: "一个游戏冷场，你不会逼大家把规则再读一遍。你换成更简单的玩法，或者干脆让刚才的失败变成笑点。你会救气氛，但偶尔也该允许一件事安静结束。", en: "A game dies. You do not force everyone through the rules again. You simplify it or let the failure become the joke that starts something else. You can rescue energy, though occasionally an activity deserves to end quietly." } },
      { heading: { zhCN: "临时缺人", en: "The Missing Pair of Hands" }, body: { zhCN: "准备现场有人没来，你先补最紧的空，再边做边把任务分出去。你不会站着等完美分工表，但也不是一个人硬扛；你的组织发生在动作里。", en: "Someone fails to show during setup. You fill the urgent gap and distribute tasks while working. You do not wait for a perfect assignment chart, and you do not heroically carry everything alone. Your coordination happens in motion." } },
    ] },
    superpowerWithFinePrint: { heading: { zhCN: "超能力与即兴演出须知", en: "Your Superpower, With Improv Warnings" }, intro: { zhCN: "你能把断掉的现场续上，但每个人换频道的速度不同。", en: "You can continue a broken scene, but not everyone changes channels at your speed." }, tensions: [
      { heading: { zhCN: "先入场", en: "Entering quickly" }, gift: { zhCN: "问题很快从抽象变成可以动手的东西。", en: "The problem becomes something tangible instead of a theory." }, cost: { zhCN: "你可能在关键信息出现前已经开始改。", en: "You can start changing things before a key fact arrives." } },
      { heading: { zhCN: "现场统筹", en: "Coordinating live" }, gift: { zhCN: "没有完整准备，也能让人知道此刻做什么。", en: "People can act even without perfect preparation." }, cost: { zhCN: "跟不上你口头更新的人容易错过新版。", en: "Anyone who misses a spoken update can fall out of the new version." } },
      { heading: { zhCN: "重新点火", en: "Restarting the energy" }, gift: { zhCN: "失误不会自动变成全场尴尬。", en: "A mistake does not automatically become the room’s mood." }, cost: { zhCN: "太快把失望变成笑点，可能让当事人觉得没被看见。", en: "Turning disappointment into a joke too fast can make somebody feel unseen." } },
      { heading: { zhCN: "快速换轨", en: "Fast pivots" }, gift: { zhCN: "可用的新材料马上能获得生命。", en: "Available material becomes a real alternative quickly." }, cost: { zhCN: "新鲜感也可能让你放弃一个其实还能修的方案。", en: "Novelty can tempt you away from something that was still fixable." } },
    ] },
    dayInTheLife: { heading: { zhCN: "你的一天：没有按剧本，但没有停", en: "A Day Off-Script and Still Moving" }, moments: [
      { daypart: "morning", heading: { zhCN: "早上｜先到现场再理解", en: "Morning | Learn by arriving" }, body: { zhCN: "你去帮活动布置，说明还没看完就已经搬起第一张桌子。做两分钟后，你知道入口太窄，于是直接换方向，也叫旁边的人一起调整。", en: "You arrive to help with event setup and lift the first table before finishing the instructions. Two minutes of doing reveals that the entrance is too narrow, so you turn it and bring the person beside you into the adjustment." } },
      { daypart: "daytime", heading: { zhCN: "白天｜故障变成临场题", en: "Daytime | The glitch becomes the prompt" }, body: { zhCN: "课堂展示的视频没有声音，你接着画面现场讲解，还请台下猜其中一个细节。故障没消失，但它不再只是故障。结束后你才和组员一起找真正原因。", en: "The presentation video has no sound. You narrate it live and ask the room to guess one detail. The glitch remains, but it is no longer only a glitch. You investigate the real cause with your group afterward." } },
      { daypart: "evening", heading: { zhCN: "晚上｜节目单自己长出来", en: "Evening | The schedule grows a new limb" }, body: { zhCN: "晚间活动的表演者迟到，你先拉大家做一个两分钟挑战，又让现场最会讲故事的人接下一段。等原节目到场，大家已经热起来。你终于坐下，像刚才什么都没发生。", en: "The evening performer is late. You start a two-minute challenge and invite the room’s best storyteller into the next beat. By the time the original act arrives, people are warm. You finally sit down as if none of this required effort." } },
    ] },
  },
  stateExtension: sharedStateExtension,
  visualBrief: { status: "brief-only", silhouette: "Dynamic wide-step full-body silhouette with one raised forearm and a bold asymmetrical jacket hem; variants share mid-action spark.", posture: "Weight moving forward, torso open to the group, free hand signaling an inviting next beat rather than commanding.", outfit: "Sporty campus windbreaker, plain top, flexible trousers, and sturdy sneakers in large high-contrast blocks.", props: ["one compact portable speaker as the primary prop", "optional single wristband shape"], paletteMood: "Hot coral, cobalt, warm white, and deep aubergine with high-energy contrast.", exclusions: ["no alcohol, reckless stunt imagery, microphone, or phone", "no stage scenery, readable controls, logos, or multiple party props", "no superhero pose"] },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved DWKR portrait variant and preserve its mid-step silhouette and compact-speaker prop.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const DZGC_RESULT = Object.freeze({
  code: "DZGC", version: DZGC_RESULT_VERSION, identityStatus: "editorial-candidate", fullContentStatus: "editorial-candidate",
  identity: {
    name: { zhCN: "冲刺期自动成团", en: "The Sprint-Week Ringleader" }, viralTagline: { zhCN: "越到最后一周，你越能把人和任务一起带进节奏。", en: "The final week hits and you pull both people and tasks into one workable rhythm." },
    shortSummary: { zhCN: "DDL 还在下周时，你的呼吸很正常；一旦倒数进入二十六小时，群里六个头像会突然跟着你一起亮。你不爱长期假装紧张，却很会在关键窗口问出那句：“现在唯一会让我们交不出去的是什么？”然后有人查数据、有人收结构、有人确认到底要交几个文件。你的小动作是共享文档开着、自己的部分做着，还会每隔一阵扫一眼谁的光标没动。你能把恐慌变成合拍，也可能忘了不是每个人都能在同一晚自动满电。", en: "A deadline next week leaves your breathing untouched. Once it enters the twenty-six-hour zone, all six profile icons suddenly light up around you. You dislike performing urgency for days, but inside the real window you ask the useful question: “What is the one thing that could stop submission?” Someone checks data, someone fixes structure, someone confirms how many files exist. Your revealing habit is working in the shared document while periodically checking whose cursor has stopped moving. You turn panic into rhythm—and may forget that not every human automatically reaches full charge on the same night." },
    letterInterpretation: [
      { letter: "D", style: { zhCN: "入场者", en: "Diver" }, contribution: { zhCN: "D 让你在压力真实以后直接进入任务，从做中发现缺口。", en: "D enters the task once pressure becomes real and finds gaps through doing." } },
      { letter: "Z", style: { zhCN: "节奏调配者", en: "Pacer" }, contribution: { zhCN: "Z 不要求每天同速，而是把力气放到真正需要加速的窗口。", en: "Z varies intensity instead of demanding the same speed every day." } },
      { letter: "G", style: { zhCN: "组局者", en: "Gatherer" }, contribution: { zhCN: "G 在需要协同时把人叫齐，让冲刺不是各自熬夜。", en: "G brings the right people together so crunch time is not six separate all-nighters." } },
      { letter: "C", style: { zhCN: "理清者", en: "Clarifier" }, contribution: { zhCN: "C 在压力里问准那个真正卡住交付的问题。", en: "C names the exact question blocking delivery when pressure narrows attention." } },
    ],
  },
  full: {
    inRealLife: { heading: { zhCN: "现实里的你：压力到点，协作上线", en: "In Real Life: Coordination Arrives with the Moment" }, scenes: [
      { heading: { zhCN: "期末复习", en: "Finals Review" }, body: { zhCN: "学期中你各看各的，考前几天却会突然问谁缺哪一章，把笔记、题型和空教室接起来。不是建立永久学习组织，而是为眼前这场考试临时成团。", en: "During term, everyone studies separately. Days before the exam, you ask who is missing which chapter and connect notes, question types, and an empty room. It is not a permanent study society. It is the right group for this exam." } },
      { heading: { zhCN: "搬家最后阶段", en: "The Final Moving Push" }, body: { zhCN: "前几周箱子慢慢装，最后一天下午你突然进入高效模式：谁有车、谁能搬重物、哪袋先走。你会把帮忙的人照顾进节奏，也可能忘记有人已经连续搬了三趟。", en: "Boxes fill slowly for weeks. On the final afternoon, you switch on: who has a car, who can lift, which bags leave first. You fold helpers into the rhythm, though you may miss that somebody has already carried three loads." } },
      { heading: { zhCN: "活动前一小时", en: "One Hour Before the Event" }, body: { zhCN: "报名数字终于变成真的人流，你会马上到入口帮忙，抓住最会沟通和最熟流程的人组成临时小队。你的组局不是为了热闹，而是为了此刻真的需要一起做。", en: "Registration numbers become an actual crowd. You step to the entrance and pull together the person who communicates best and the one who knows the process. This gathering is not social decoration; the moment genuinely needs shared hands." } },
      { heading: { zhCN: "朋友一起赶事", en: "The Friend Crunch" }, body: { zhCN: "你很会把“我们都好多事”变成一个两小时并肩工作局。大家各做自己的，卡住时才出声，结束再一起吃点东西。陪伴和效率不用互相取消。", en: "You can turn “we all have too much to do” into a two-hour work-together session. Everyone handles their own task and speaks when stuck, then gets food afterward. Company and progress do not have to cancel each other out." } },
    ] },
    superpowerWithFinePrint: { heading: { zhCN: "超能力与冲刺期使用说明", en: "Your Superpower, With Sprint-Week Fine Print" }, intro: { zhCN: "你会把关键时刻的压力变成共同节奏，但节奏不是越快越好。", en: "You turn timely pressure into shared rhythm, but faster is not automatically better." }, tensions: [
      { heading: { zhCN: "按时机加速", en: "Timed acceleration" }, gift: { zhCN: "力气集中在最能改变结果的阶段。", en: "Effort lands where it can still change the outcome." }, cost: { zhCN: "窗口判断偏晚时，所有余量都会一起消失。", en: "If the window is read late, every margin disappears at once." } },
      { heading: { zhCN: "直接入场", en: "Entering the work" }, gift: { zhCN: "真实阻碍很快会从任务里暴露出来。", en: "The real blocker reveals itself through the work." }, cost: { zhCN: "你可能先做了，才发现别人早已处理同一部分。", en: "You may begin before noticing someone already handled the same piece." } },
      { heading: { zhCN: "关键时刻成团", en: "Gathering at crunch time" }, gift: { zhCN: "大家不再独自对着同一场压力。", en: "People stop facing the same pressure in isolation." }, cost: { zhCN: "不是每个人都在同一时间有空或有电。", en: "Not everyone has time or energy at the same hour." } },
      { heading: { zhCN: "问准阻塞点", en: "Naming the blocker" }, gift: { zhCN: "讨论会从泛泛焦虑回到能解决的问题。", en: "General panic becomes a problem somebody can solve." }, cost: { zhCN: "你太聚焦交付时，可能把值得保留的细节一起剪掉。", en: "Focusing hard on delivery can cut a detail that deserved to stay." } },
    ] },
    dayInTheLife: { heading: { zhCN: "你的一天：速度会随倒数变化", en: "A Day Whose Speed Follows the Countdown" }, moments: [
      { daypart: "morning", heading: { zhCN: "早上｜先保留一点电", en: "Morning | Keep some charge" }, body: { zhCN: "你看过今天的任务，先做一个能进入状态的小部分，没有因为晚上要交就从起床开始慌。你知道下午会需要更高强度，上午的稳定不是偷懒。", en: "You review the day and begin with a piece that gets you inside the task. An evening deadline does not require panic from breakfast. The afternoon will need more intensity; a steady morning is not laziness." } },
      { daypart: "daytime", heading: { zhCN: "白天｜阻塞点终于露面", en: "Daytime | The blocker shows itself" }, body: { zhCN: "做到一半发现关键数据格式不一致。你没有让每个人各改一遍，而是把最懂数据的两个人叫进来，先统一一小段，再把方法发给其他人。", en: "Halfway through, the key data turns out to use conflicting formats. Instead of making everyone fix it separately, you pull in the two people who know it best, standardize one section, and share the method." } },
      { daypart: "evening", heading: { zhCN: "晚上｜所有人进入同一个拍子", en: "Evening | The group catches one beat" }, body: { zhCN: "交付前两小时，群里不再泛泛问“怎么样了”。每个人只报完成、卡点或需要谁。你一边做自己的部分，一边确认最后一个缺口有人接。提交后大家忽然安静，接着同时发出六个表情。", en: "Two hours before submission, nobody asks the vague “how’s it going?” Each person reports done, blocked, or who they need. You work on your piece while checking that the final gap has a person. After submission, the chat goes silent, then releases six reaction emojis at once." } },
    ] },
  },
  stateExtension: sharedStateExtension,
  visualBrief: { status: "brief-only", silhouette: "Compact forward-set full-body silhouette with sleeves pushed up and one strong stack shape; both variants share focused late-stage momentum.", posture: "Leaning into a shared task with feet planted, one hand supporting the primary prop and the other inviting someone closer.", outfit: "Layered campus sweatshirt or rolled overshirt, practical straight trousers, and simple trainers with bold cuffs.", props: ["one compact stack of study cards as the primary prop", "optional single timer-shaped pin without markings"], paletteMood: "Deep violet, deadline red-orange, pale mint, and warm paper white.", exclusions: ["no coffee-cup cliché, phone, clipboard, or exhausted collapse", "no readable notes, clock numbers, logos, or scenery", "no glorification of all-nighters"] },
  perlerBrief: { status: "brief-only", requirement: "The future pattern must match the selected approved DZGC portrait variant and preserve its planted working posture and study-card stack.", exclusions: sharedPerlerExclusions },
} as const satisfies CalibrationPersonalityResultCandidate);

export const CALIBRATION_BATCH_1_RESULTS = Object.freeze([
  NWGR_RESULT,
  NXLU_RESULT,
  BWKC_RESULT,
  BZLU_RESULT,
  DWKR_RESULT,
  DZGC_RESULT,
] as const);
