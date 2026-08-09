import type { GoldPersonalityResultCandidate } from "./gold-result-contract";

export const NWGC_GOLD_RESULT_VERSION =
  "nwgc-result-content-v1-candidate.3" as const;

/**
 * Restricted NWGC gold-standard editorial candidate. Chinese copy and the
 * production briefs are approved; English remains candidate.3. It must never
 * be exported from the public result barrel or imported into a client component.
 */
export const NWGC_GOLD_RESULT = Object.freeze({
  code: "NWGC",
  version: NWGC_GOLD_RESULT_VERSION,
  identityStatus: "editorial-candidate",
  fullContentStatus: "editorial-candidate",
  identity: {
    name: {
      zhCN: "人形留学项目经理",
      en: "The Groupchat General",
    },
    viralTagline: {
      zhCN: "你一进陌生环境，第一反应不是“我好紧张”，而是“先看哪条信息是真的”。",
      en: "Airport Wi-Fi connects, and you already know who needs a transit card, who cannot find residence, and who only reacts with emojis.",
    },
    shortSummary: {
      zhCN: `别人刚落地还在机场连 Wi-Fi、问“现在到底去哪”，你已经在看地图、翻邮件、对比群公告，顺手把最靠谱的版本拎出来。再过十分钟，一个临时群、一个集合点、一个备用方案、一个“谁还没办交通卡”的提醒，可能就都齐了。

你不是天生爱当负责人。

你只是很难忍受一群人同时处在“好像都知道、其实谁都没说清”的状态里。

所以别人嘴上还在说“改天约”“到时候看”“应该差不多”，你已经把它自动翻译成：

具体哪天？
几点？
哪个门见？
下雨怎么办？
谁负责最后确认？

久而久之，你会变成那种很有留学味的人：

刚到一座城市三天，气质已经像在这里活了三年。

迎新群乱了找你，作业局散了找你，行程崩了也找你。

你一边觉得“怎么又是我”，一边还是会把最新版、负责人和 Plan B 整理好。

好用，真的非常好用。

代价也很真实：事情一旦被你理顺过一次，大家就会默认下一次也还是你来。`,
      en: "You are not obsessed with being in charge. You just cannot watch six people stand on a foreign street with six maps open and nobody naming the next move. One “does anyone know?” in the orientation chat sends you digging for the official email. A friend says, “Dinner sometime?” and while you type “yes!”, your brain has already opened two time slots and a restaurant that can seat everyone. Your most revealing little habit: ten minutes after posting the meeting point, you return with “react with a 1 so I know you saw this.” Things start acquiring next steps around you. Unfortunately, people start treating you like the next step too.",
    },
    letterInterpretation: [
      {
        letter: "N",
        style: { zhCN: "定向者", en: "Navigator" },
        contribution: {
          zhCN: `你最受不了的，不一定是陌生，
而是版本太多。

课程时间三版、集合地点两版、学长建议五种说法、租房群里每个人都在讲“我觉得”。

这时候你会先抓一条最可信的线，像在雾里钉下一根桩：

哪条通知是真的？
哪封邮件最晚？
谁的话算数？

先把坐标定住，你整个人才算正式上线。

别人看到的是你冷静。

你自己知道：

不是不慌，是你连慌都要先确认参照系。`,
          en: "When a third classroom number appears in the course chat, N stops forwarding screenshots and checks the portal. You do not need every answer; you need the version everyone can safely leave from.",
        },
      },
      {
        letter: "W",
        style: { zhCN: "统筹者", en: "Coordinator" },
        contribution: {
          zhCN: `方向一旦成立，你的大脑就会自动开始排兵布阵。

先做什么，后做什么；
谁来接这一段；
哪一步再拖下去就会全局爆炸；
什么可以随缘，什么不能“到时候再说”。

别人说一句“周末聚一下吧”，
你脑子里可能已经跳出：

周五还是周六
校内还是校外
午饭还是晚饭
晴天版还是下雨版
有没有新人不方便单独来

你不是控制狂。

你只是很清楚：

留学生生活里最容易翻车的，不是大事，是所有人都以为会有人处理的小事。`,
          en: "W turns “bank account, bedding, and that form” into a route for today—and quietly notices which office closes at 4:30.",
        },
      },
      {
        letter: "G",
        style: { zhCN: "组局者", en: "Gatherer" },
        contribution: {
          zhCN: `你有一种很烦但也很有用的能力：

能把客套话听成待执行事项。

别人说：“改天一起吃饭。”

你听见的是：“请生成时间、地点、人数和群二维码。”

别人说：“以后可以一起复习。”

你脑内已经出现：“周三图书馆三楼，能来的回 1。”

你会给新人入口，
给沉默的人一个不尴尬的加入方式，
给场子一个真的能启动的理由。

所以很多局并不是你非要当局长，
而是没有你，这个局大概率真的会永远停在“下次一定”。

说白了，你很像那种人：

别人负责有想法，你负责让想法别烂在聊天记录里。`,
          en: "G does not post a vague “anyone?” You say, “React with 1 for the city Saturday—new people welcome,” giving the person who joined three days ago an actual way in.",
        },
      },
      {
        letter: "C",
        style: { zhCN: "理清者", en: "Clarifier" },
        contribution: {
          zhCN: `你特别会盯住那些最后一分钟会炸锅的小问号。

签证材料到底交扫描件还是原件？
DDL 写周五，是本地时间还是系统时间？
房东那句 “should be fine” 到底算确认了吗？
这次集合改地点，是全体改了，还是只有一部分人改了？

你追问不是为了找茬，
而是你太知道留学生的崩溃经常长什么样：

不是天塌了，
而是“差一点点，但没人说清楚”。

别人可能觉得“先这样吧”。

你会觉得：

“先这样吧”就是很多灾难的开场白。`,
          en: "C spots the fine print designed to explode five minutes before a deadline: which time zone, one file or three, Wi-Fi included or not. Other people call it detailed; you call it preventing a group-wide plot twist.",
        },
      },
    ],
  },
  full: {
    inRealLife: {
      heading: { zhCN: "现实里的你：四个熟悉现场", en: "In Real Life: Four Familiar Scenes" },
      scenes: [
        {
          heading: { zhCN: "小组作业", en: "The Group Project" },
          body: {
            zhCN: "老师说完“自由分组”，你已经把要求拆成可认领的小块。你会问每个人想做什么，也会注意没开口的人；可如果大家连续两天只回复表情，你的礼貌会逐渐长出催稿口吻。",
            en: "The professor says “form your own groups,” and you are already breaking the brief into pieces people can claim. You ask what everyone wants and notice the person who has not spoken. If the chat replies with nothing but reaction emojis for two days, your friendly tone starts sounding suspiciously like a deadline reminder.",
          },
        },
        {
          heading: { zhCN: "“改天约”", en: "The Casual Hangout" },
          body: {
            zhCN: "朋友说“周末找时间吃饭吧”，你脑子里会自动出现人数、区域和两个时间窗。你不是非要做局长，只是知道没人先放下一块砖，这顿饭就可能永远停在客气话里。",
            en: "A friend says, “We should get dinner this weekend,” and your mind quietly generates a headcount, an area, and two possible windows. You are not campaigning to host. You just know dinner may remain a lovely sentence forever unless someone names a time.",
          },
        },
        {
          heading: { zhCN: "陌生城市", en: "The Unfamiliar City" },
          body: {
            zhCN: "你可以接受走错路，却很难接受六个人站在路口同时打开不同地图。你会找一条靠谱路线，报出下一站，再把沿途值得看的东西留给临场决定。方向清楚和行程僵硬，从来不是一回事。",
            en: "You can tolerate a wrong turn. Six people opening six maps at the same intersection is harder. You pick a sensible route and name the next stop, leaving the interesting detours open. Direction and a rigid itinerary are not the same thing to you.",
          },
        },
        {
          heading: { zhCN: "合租与行政迷宫", en: "Shared Life and Administrative Fog" },
          body: {
            zhCN: "账单没人知道怎么算、表格缺一页、房东说“晚点回复”，这些事会让你进入查询模式。你会找原邮件、问截止日期、写清需要谁确认。麻烦本身未必最累，悬着没人管才是。",
            en: "Nobody knows how the bill is split, a form is missing a page, and the landlord will reply “later.” You find the original message, check the deadline, and ask the person who can settle it. The hassle is manageable. Being left to guess is what gets you.",
          },
        },
      ],
    },
    superpowerWithFinePrint: {
      heading: { zhCN: "你的超能力（请同时阅读小字）", en: "Your Superpower, With Fine Print" },
      intro: {
        zhCN: "同一套能力，顺光看是救场，逆光看也会留下影子。",
        en: "Every rescue looks like magic until the group starts treating your magic like campus infrastructure.",
      },
      tensions: [
        {
          heading: { zhCN: "快速搭结构", en: "You build structure fast" },
          gift: { zhCN: "迎新、组队、约饭、赶材料，到了你手里，很快就能从“大家先聊聊”变成“现在按这版走”。\n\n别人还在问 orientation 到底集合哪版，你已经把楼号、时间、迟到入口和备用方案放在一条消息里。", en: "Course registration, moving, and a group presentation collide; one convenience-store coffee later, all three have an entrance." },
          cost: { zhCN: "你搭得太快时，别人可能还没想清楚自己到底想不想来，你这边已经像开了半场项目例会。\n\n久了，大家会默认你自带组织权限。", en: "Everyone is still saying “let’s discuss ideas,” and you have built the sheet—including a column for discussing ideas." },
        },
        {
          heading: { zhCN: "把问题问明白", en: "You clarify the fuzzy parts" },
          gift: { zhCN: "你会把含糊的话追成可执行版本。\n\n“尽快提交”在你这里会变成：\n\n“今晚 11:59 前？本地时间？PDF？发这个邮箱？不用纸质版，对吗？”", en: "You ask whether “due Friday” means local time or Beijing time and prevent a 2 a.m. group scream." },
          cost: { zhCN: "在松弛派耳朵里，这种精确有时会像审计。\n\n你越认真，越容易被误会成“压迫感来源”，尽管你真正想避免的，只是全员最后一刻一起爆炸。", en: "Your roommate says the utilities are “about right,” and your next question sounds like an international billing inquiry." },
        },
        {
          heading: { zhCN: "把人真正组起来", en: "You turn people into a group" },
          gift: { zhCN: "你不是那种最吵的人，但你很会让一个局真的开始运转。\n\n你会让刚来的新生知道自己怎么加入，也会让沉默的人有一个具体到能回的入口。\n\n所以很多看起来“自然成形”的局，背后其实都有你的手。", en: "You remember to pull in the newcomer who is still nervous about speaking quickly, so “welcome” becomes more than a slogan." },
          cost: { zhCN: "问题是你太会接住场面，很容易顺手把别人的责任也接了。\n\n最后别人在吃饭，你在盯人数、看迟到消息、想下雨预案。", en: "After one successful weekend plan, every “what are we doing?” arrives in your inbox like an assigned ticket." },
        },
        {
          heading: { zhCN: "守住共同版本", en: "You protect the shared version" },
          gift: { zhCN: "谁答应了什么，谁还没回，哪条通知失效了，哪版路线还有效——\n\n你脑子里像有个自动更新的置顶区。\n\n留学生活那些最烦的碎事，在你这里会被整理出秩序感。", en: "Room changed, entrance moved, filename updated—you keep the latest version alive under forty unrelated messages." },
          cost: { zhCN: "但当所有人都开始等你提醒，你就会从“参与者”慢慢变成“群公告本体”。\n\n最危险的不是忙，而是你已经在替一整群人记事，而他们觉得这很自然。", en: "Eventually people wait for you to remember their own promises. You came abroad to study and became the groupchat’s human cloud backup." },
        },
      ],
    },
    dayInTheLife: {
      heading: { zhCN: "你的一天：群聊在后台持续运行", en: "A Day in Your Life: Groupchat Running in the Background" },
      moments: [
        {
          daypart: "morning",
          heading: { zhCN: "早上｜先确认今天按哪一版", en: "Morning | Which version is today?" },
          body: {
            zhCN: "闹钟响后，课程群里有人问教室是不是换了。\n\n你没有转发传闻，而是先翻教学系统，再回去发一句：“B204，九点开始，别跑错。”\n\n洗漱没结束，另一边迎新群又在问办卡地点是不是改了。\n\n你顺手把最新地址和营业时间贴进去，附一句“需要交通卡的可以一起走”。\n\n早饭还没吃完，群里已经出现三条“救命谢谢”和一条“你怎么什么都知道”。",
            en: "Before breakfast, the course chat asks whether the room changed. You check the portal instead of forwarding the rumor and post, “B204, still nine o’clock.” Three grateful messages arrive before the toast is gone. Apparently room numbers count as emergency services now.",
          },
        },
        {
          daypart: "daytime",
          heading: { zhCN: "白天｜作业、手续和人同时上线", en: "Daytime | Tasks, forms, and humans" },
          body: {
            zhCN: "中午前要交小组提纲，下午还得搞清一封语气很模糊的邮件到底是什么意思。\n\n你一边把提纲缺的部分圈出来，一边给办公室发消息确认“this Friday”到底按哪个时区算。\n\n路上朋友说这周末想去逛超市顺便吃饭，你嘴上回“可以啊”，脑子里已经开始自动分流：\n\n谁住得近，谁要买锅，谁第一次去，走路还是坐公交。\n\n你并没有正式开机，但现实已经默认你在线。",
            en: "A group outline is due, an administrative email has a suspiciously vague deadline, and a friend suggests an exhibition this weekend. You mark the missing paragraph, ask which time zone “Friday” means, and promise your friend two possible times. Your mind is less a calendar than a row of small circles waiting to close.",
          },
        },
        {
          daypart: "evening",
          heading: { zhCN: "晚上｜终于开局，然后大家看向你", en: "Evening | The plan happens" },
          body: {
            zhCN: "晚饭局真的成了。\n\n你确认迟到的人知道新桌号，也提醒一个刚到的新生别坐反方向地铁。\n\n坐下之后你终于把手机扣在桌上，感觉自己可以像个普通人一样吃两口饭。\n\n结果聊到一半，有人问：“下周还来吗？”\n\n整桌人下意识看向你。\n\n你笑了一下，说：“可以啊，谁来建群？”\n\n空气安静两秒。\n\n最后群还是建了。\n\n只不过这一次，不是在你手上——\n\n而是在你的注视下。",
            en: "Dinner happens. You make sure the late arrival has the new table number, then turn your phone face down. Halfway through, someone asks, “Same time next week?” The table looks at you. You smile: “Sure—who wants to make the chat?” Two seconds pass. Someone volunteers, helped along by your eye contact.",
          },
        },
      ],
    },
  },
  stateExtension: {
    status: "not-authored",
    attachmentPoint: "after-base-personality-result",
    note: "A future Study Abroad State interpretation attaches after the complete base personality result as a sibling personalization layer. It must use the existing State taxonomy and must not alter NWGC identity or scoring.",
  },
  visualBrief: {
    status: "brief-only",
    silhouette: "人形留学项目经理｜The Groupchat General\n\n- full-body\n- transparent background\n- no scenery\n- low-pixel\n- premium collectible look\n- strong readable silhouette\n- bead-friendly\n- masculine/feminine variants share the same NWGC visual DNA",
    posture: "略带忙碌感，但不狼狈。\n\n不是高冷。\n\n应该是：\n\n“我已经知道下一步了。”",
    outfit: "Optional wearable:\n背包或斜挎包。",
    props: [
      "One hand:\n手机",
      "Only ONE visually dominant readable prop:\n\n手机\n\nPhone may subtly imply:\n\n- groupchat\n- pinned information\n- confirmed time/location",
      "Other hand:\n活页夹 / 行程单 / 文件袋中的一种。",
      "At most ONE secondary small prop:\n\n- 交通卡\n- 行李牌\n- 文件夹",
    ],
    paletteMood: "- 刚落地但已经开工\n- 可靠、清醒、能接住场面\n- 有点疲惫，但仍然在线\n- 不是班长气质\n- “事情会自己围着这个人变清楚”的气质\n\n不是“领导者”。\n\n而是：\n\n“落地第一周就开始替大家接住现实的人”。",
    exclusions: [
      "Do not overload the character.",
      "no scenery",
      "Only ONE visually dominant readable prop: 手机",
      "At most ONE secondary small prop: 交通卡 / 行李牌 / 文件夹",
    ],
  },
  perlerBrief: {
    status: "brief-only",
    requirement: "人形留学项目经理｜拼豆版\n\n可爱但不能幼稚。\n\n一眼能看出“靠谱、在处理事情、刚落地就进入状态”。\n\n适合做成单人立牌感。\n\n必须保持 bead-friendly，可读性强。\n\n全身站姿。\n\n身体略微前倾，像正准备处理下一件事。\n\n表情：冷静、专注、略带“这件事我来收口吧”的无奈感。\n\n头部和身体比例略夸张，便于可爱化。\n\n手机\n\n手机必须是最清楚、最强的人格识别物。\n\nOnly ONE of:\n\n- 交通卡\n- 文件夹\n- 行李牌\n\n刚落地、还没彻底安顿好，但已经开始替全场整理版本。",
    exclusions: [
      "Do NOT create a character carrying all of:\n\n- map\n- laptop\n- documents\n- suitcase\n- coffee\n- passport",
      "Do NOT overload props.",
      "Do NOT make the bead design visually noisy.",
    ],
  },
} as const satisfies GoldPersonalityResultCandidate);
