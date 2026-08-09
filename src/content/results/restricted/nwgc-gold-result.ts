import type { GoldPersonalityResultCandidate } from "./gold-result-contract";

export const NWGC_GOLD_RESULT_VERSION =
  "nwgc-result-content-v1-candidate.3" as const;

/**
 * Restricted NWGC gold-standard editorial candidate. It must never be exported
 * from the public result barrel or imported into a client component.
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
      zhCN: "机场 Wi-Fi 刚连上，你已经知道谁没办交通卡、谁找不到宿舍、谁只会在群里回表情。",
      en: "Airport Wi-Fi connects, and you already know who needs a transit card, who cannot find residence, and who only reacts with emojis.",
    },
    shortSummary: {
      zhCN: "你不是天生爱管事，你只是看不得六个人站在异国街头同时打开六张地图，还没人肯说下一步。迎新群里一句“有人知道吗”，会让你默默翻出官方邮件；朋友说“改天吃饭”，你嘴上回“好啊”，脑子里已经出现两个时间窗和一家能坐下所有人的店。你最离谱的小动作，是发完集合信息还会过十分钟回来补一句：“大家看到回个 1。”事情一到你手里就开始有下文；副作用是，大家也很快默认你就是那个下文。",
      en: "You are not obsessed with being in charge. You just cannot watch six people stand on a foreign street with six maps open and nobody naming the next move. One “does anyone know?” in the orientation chat sends you digging for the official email. A friend says, “Dinner sometime?” and while you type “yes!”, your brain has already opened two time slots and a restaurant that can seat everyone. Your most revealing little habit: ten minutes after posting the meeting point, you return with “react with a 1 so I know you saw this.” Things start acquiring next steps around you. Unfortunately, people start treating you like the next step too.",
    },
    letterInterpretation: [
      {
        letter: "N",
        style: { zhCN: "定向者", en: "Navigator" },
        contribution: {
          zhCN: "N 会在课程群传出第三版教室号时，停止转发截图，直接去教学系统找原始通知。你不需要知道全世界，只需要先确认大家到底从哪一版出发。",
          en: "When a third classroom number appears in the course chat, N stops forwarding screenshots and checks the portal. You do not need every answer; you need the version everyone can safely leave from.",
        },
      },
      {
        letter: "W",
        style: { zhCN: "统筹者", en: "Coordinator" },
        contribution: {
          zhCN: "W 会把“我们得办银行卡、买被子、交表格”自动排成今天能走的路线，还顺手判断哪家办公室四点半就关门。",
          en: "W turns “bank account, bedding, and that form” into a route for today—and quietly notices which office closes at 4:30.",
        },
      },
      {
        letter: "G",
        style: { zhCN: "组局者", en: "Gatherer" },
        contribution: {
          zhCN: "G 不发空泛的“有人吗”。你会说“周六想去市中心的回 1，不认识也可以来”，让刚进群三天、还没开过口的人也知道怎么加入。",
          en: "G does not post a vague “anyone?” You say, “React with 1 for the city Saturday—new people welcome,” giving the person who joined three days ago an actual way in.",
        },
      },
      {
        letter: "C",
        style: { zhCN: "理清者", en: "Clarifier" },
        contribution: {
          zhCN: "C 专门盯住那些会在截止前五分钟爆炸的小字：到底按哪个时区、要交一个文件还是三个、房租里包不包网。别人嫌你问细，你只是不想全群一起震惊。",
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
        zhCN: "你每次救场都很像魔法，直到大家开始把你的魔法当校园公共设施。",
        en: "Every rescue looks like magic until the group starts treating your magic like campus infrastructure.",
      },
      tensions: [
        {
          heading: { zhCN: "快速搭结构", en: "You build structure fast" },
          gift: { zhCN: "选课、搬家、小组展示同时袭来，你能在一杯便利店咖啡的时间里让三件事都出现入口。", en: "Course registration, moving, and a group presentation collide; one convenience-store coffee later, all three have an entrance." },
          cost: { zhCN: "别人还在说“先聊聊想法”，你已经建好表格，甚至给“先聊聊”留了一列。", en: "Everyone is still saying “let’s discuss ideas,” and you have built the sheet—including a column for discussing ideas." },
        },
        {
          heading: { zhCN: "把问题问明白", en: "You clarify the fuzzy parts" },
          gift: { zhCN: "你会问清“周五截止”到底是本地时间还是北京时间，替全组省下一场凌晨集体尖叫。", en: "You ask whether “due Friday” means local time or Beijing time and prevent a 2 a.m. group scream." },
          cost: { zhCN: "室友只想说“水电费差不多吧”，你下一句已经像在主持跨国账目听证会。", en: "Your roommate says the utilities are “about right,” and your next question sounds like an international billing inquiry." },
        },
        {
          heading: { zhCN: "把人真正组起来", en: "You turn people into a group" },
          gift: { zhCN: "你会记得把刚来、英语还不敢说太快的人拉进话题，而不是让“欢迎新同学”停在口号里。", en: "You remember to pull in the newcomer who is still nervous about speaking quickly, so “welcome” becomes more than a slogan." },
          cost: { zhCN: "你成功组过一次周末局以后，群里所有“这周干嘛”都会像工单一样自动派给你。", en: "After one successful weekend plan, every “what are we doing?” arrives in your inbox like an assigned ticket." },
        },
        {
          heading: { zhCN: "守住共同版本", en: "You protect the shared version" },
          gift: { zhCN: "教室改了、集合口换了、文件名又有新要求，你总能让最新版从四十条废话里活着出来。", en: "Room changed, entrance moved, filename updated—you keep the latest version alive under forty unrelated messages." },
          cost: { zhCN: "久而久之，别人连自己答应过什么都等你提醒；你从留学生变成了群聊的人形云端备份。", en: "Eventually people wait for you to remember their own promises. You came abroad to study and became the groupchat’s human cloud backup." },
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
            zhCN: "闹钟响后，课程群里有人问教室是不是换了。你没有转发传闻，而是翻到教学系统确认，再发一句“B204，九点开始”。早餐还没吃完，群里已经出现三个“救命谢谢”。",
            en: "Before breakfast, the course chat asks whether the room changed. You check the portal instead of forwarding the rumor and post, “B204, still nine o’clock.” Three grateful messages arrive before the toast is gone. Apparently room numbers count as emergency services now.",
          },
        },
        {
          daypart: "daytime",
          heading: { zhCN: "白天｜作业、手续和人同时上线", en: "Daytime | Tasks, forms, and humans" },
          body: {
            zhCN: "课间要交小组提纲，午后还得处理一封截止日期含糊的邮件。你圈出提纲缺口，又问办公室“本周五”到底按哪个时区。朋友路过说周末想逛展，你回：“可以，我晚点发两个时间。”你的脑内不是日程表，更像几个等着合上的小圆圈。",
            en: "A group outline is due, an administrative email has a suspiciously vague deadline, and a friend suggests an exhibition this weekend. You mark the missing paragraph, ask which time zone “Friday” means, and promise your friend two possible times. Your mind is less a calendar than a row of small circles waiting to close.",
          },
        },
        {
          daypart: "evening",
          heading: { zhCN: "晚上｜终于开局，然后有人问下一局", en: "Evening | The plan happens" },
          body: {
            zhCN: "晚饭局真的成了。你确认迟到的人知道新桌号，终于把手机扣在桌上。聊到一半，有人说“下周还来吗”，全桌一起看你。你笑着问：“可以啊，谁来建群？”空气安静两秒。最后还是有人建了——在你的注视下。",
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
    silhouette: "Compact, readable full-body silhouette with a slightly squared outer shape and one clean prop-side interruption; masculine and feminine variants share the same unmistakable coordinator energy.",
    posture: "Grounded three-quarter stance, weight settled, one arm holding the primary prop and the other ready to gesture a group forward; alert rather than commanding.",
    outfit: "Simple campus-travel layers: structured overshirt or light jacket, straight trousers, practical shoes, and a clean backpack or cross-body strap. Keep large color blocks bead-friendly.",
    props: [
      "phone showing an abstract groupchat grid",
      "folded itinerary or compact clipboard",
      "single practical backpack or tote",
    ],
    paletteMood: "Deep transit-map blue, warm signal orange, soft paper cream, and one muted green accent; clear contrast without corporate navy-suit energy.",
    exclusions: [
      "no military uniform, rank marks, weapons, or authoritarian pose",
      "no business suit, headset, or corporate project-manager caricature",
      "no cluttered wall of charts, flags, landmarks, or country-specific symbols",
      "no readable personal information, platform logos, or real chat UI",
    ],
  },
  perlerBrief: {
    status: "brief-only",
    requirement: "A future perler pattern must match the selected approved NWGC masculine or feminine portrait variant, preserving its silhouette, outfit blocks, palette relationships, and chosen prop at bead-readable resolution.",
    exclusions: [
      "no pattern data in this milestone",
      "no commercial bead brand or color-code selection",
      "no generic NWGC pattern detached from the selected portrait variant",
    ],
  },
} as const satisfies GoldPersonalityResultCandidate);
