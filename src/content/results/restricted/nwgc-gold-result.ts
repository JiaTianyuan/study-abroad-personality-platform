import type { GoldPersonalityResultCandidate } from "./gold-result-contract";

export const NWGC_GOLD_RESULT_VERSION =
  "nwgc-result-content-v1-candidate.2" as const;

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
      zhCN: "机场 Wi-Fi 刚连上，群、表格和 Plan B 已经齐了。",
      en: "Airport Wi-Fi connects; the groupchat, spreadsheet, and backup plan already exist.",
    },
    shortSummary: {
      zhCN: "进入陌生环境时，你会先找到一条可信的线：地图、流程，或过来人的一句话。方向一旦成立，你自然会把事情拆开、把散落的人拉进同一个群，再问清最要紧的未知。于是“改天约”常常在你手里变成时间、地点和备选方案。好用，但也有代价：做得太顺以后，大家很容易默认下一次还是你来。",
      en: "In unfamiliar territory, you look for one solid thread first: a map, a process, or someone who has done this before. Once the direction makes sense, you sort out what matters, pull the relevant people into one chat, and ask the question everyone else has skipped. That is how “we should hang out sometime” becomes a date, a place, and a rain plan. It is genuinely useful—and slightly dangerous. Organize one thing well, and somehow the next dinner, trip, or group project is yours too.",
    },
    letterInterpretation: [
      {
        letter: "N",
        style: { zhCN: "定向者", en: "Navigator" },
        contribution: {
          zhCN: "N 先替整个系统找参照。不是为了把所有可能都研究完，而是确认“我们现在从哪里出发、哪条信息可信”。",
          en: "N finds the reference point: not every possible answer, just enough solid information to know where everyone is starting.",
        },
      },
      {
        letter: "W",
        style: { zhCN: "统筹者", en: "Coordinator" },
        contribution: {
          zhCN: "W 把方向压成顺序：先做什么、谁来接、哪个节点不能掉。它让 N 找到的路真正走得起来。",
          en: "W gives that direction an order—what happens first, who is doing what, and which deadline cannot quietly disappear.",
        },
      },
      {
        letter: "G",
        style: { zhCN: "组局者", en: "Gatherer" },
        contribution: {
          zhCN: "G 不让计划只活在你的脑内。它会给人一个容易加入的入口，把“有人吗”变成一个真的有人回应的小队。",
          en: "G gives other people an easy way in. The plan leaves your notes, enters the chat, and becomes something a real group can join.",
        },
      },
      {
        letter: "C",
        style: { zhCN: "理清者", en: "Clarifier" },
        contribution: {
          zhCN: "C 负责追问那些会在最后一分钟爆炸的小问号。它不是拒绝变化，而是想先知道到底变了什么，再把新版安排好。",
          en: "C catches the question marks most likely to explode later. It does not reject change; it wants to know what changed before everyone heads off again.",
        },
      },
    ],
    shareableQuote: {
      zhCN: "别人还在群里问“所以现在到底怎么弄”，你已经把最新版、负责人和 Plan B 置顶了。",
      en: "Everyone else is still asking, “Wait, what are we doing?” You’ve already pinned the latest version, the owner, and Plan B.",
    },
  },
  full: {
    coldOpen: {
      heading: { zhCN: "开场：刚落地，已经开工", en: "Cold Open: Landed, Logged In, Organizing" },
      body: {
        zhCN: "你刚到一座陌生城市，行李轮子还在和石板路搏斗，迎新群里已经同时出现三版集合时间。别人发“啊？”，你翻出官方邮件，确认地点，顺手问谁还没办交通卡。十分钟后，六个互不认识的人有了集合点、清单和下雨备用方案。你并没有宣布自己负责；事情只是莫名其妙地开始围着你变清楚。",
        en: "You have just arrived in a city you barely know. Your suitcase is losing a fight with the pavement, and the orientation chat has produced three meeting times. While everyone else posts variations of “wait, what?”, you find the official email, confirm the building, and ask who still needs a transit card. Ten minutes later, six strangers have a meeting point, a shared checklist, and a rain plan. You never said you were in charge. Things just started making sense around you.",
      },
    },
    innerOs: {
      heading: { zhCN: "你的内置系统：先把世界变成可执行版本", en: "Your Inner OS: Make It Usable" },
      body: {
        zhCN: "你的内置流程是：先找参照，把散乱信息排出先后；再确认什么能做、需要哪些人；最后问清那个会卡住行动的问题。N 给方向，W 排顺序，G 把人接进来，C 防止未知留到最后爆炸。这不等于你想控制每个细节。你要的只是大家能加入的起点；它一旦成立，你反而愿意把空间留给现场。",
        en: "Your inner sequence is quick: find your bearings, sort the loose pieces, work out who needs to be involved, and ask the one question that could trip everyone later. N points the way. W gives it an order. G brings people in. C refuses to leave the crucial unknown until five minutes before departure. This is not a need to control every detail. You want a starting point people can actually join; once it exists, you are often happy to let the day breathe.",
      },
    },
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
        en: "The same move can save a situation and cast a shadow. Both versions are part of the picture.",
      },
      tensions: [
        {
          heading: { zhCN: "快速搭结构", en: "You build structure fast" },
          gift: { zhCN: "散乱的事情很快就有入口，大家不再原地转圈。", en: "A scattered situation gets an entrance, and people stop circling the same uncertainty." },
          cost: { zhCN: "有时你搭得比大家想得快，别人还没决定想要什么，表格已经有三列了。", en: "Sometimes the structure arrives before the group has decided what it wants. The spreadsheet has three columns; the preference conversation has barely begun." },
        },
        {
          heading: { zhCN: "把问题问明白", en: "You clarify the fuzzy parts" },
          gift: { zhCN: "隐藏条件早点出现，临门一脚时少一点集体震惊。", en: "Hidden conditions surface early, which prevents a last-minute chorus of shocked messages." },
          cost: { zhCN: "当别人觉得“先这样吧”已经够用，你的下一句确认可能听起来像审核。", en: "When everyone else considers “we’ll figure it out” sufficient, one more clarifying question can sound like an audit." },
        },
        {
          heading: { zhCN: "把人真正组起来", en: "You turn people into a group" },
          gift: { zhCN: "你会给新人入口、给沉默的人一个具体问题，让“大家”真的包含每个人。", en: "You give newcomers an entry point and quiet people a concrete question, making “everyone” more than a vague noun." },
          cost: { zhCN: "局一旦顺利，大家很容易把下一次也默默分配给你。", en: "Once the gathering works, the next one can be silently assigned to you before anyone says so." },
        },
        {
          heading: { zhCN: "守住共同版本", en: "You protect the shared version" },
          gift: { zhCN: "截止日期、谁答应了什么、临时变更，都不容易掉出视线。", en: "Deadlines, promises, and sudden changes are less likely to vanish between messages." },
          cost: { zhCN: "当所有人都等你提醒，你会从参与者变成群里的默认备忘录。", en: "When everyone waits for your reminder, you stop being another participant and become the chat’s unpaid memory." },
        },
      ],
    },
    secretDrains: {
      heading: { zhCN: "那些偷偷耗掉你的事", en: "Things That Secretly Drain You" },
      intro: {
        zhCN: "你未必怕事情多；更费电的是事情不少，却没有人肯把一句话说完整：",
        en: "A pile of tasks can feel easier than one important question nobody will answer directly. Your particular battery thieves include:",
      },
      items: [
        { zhCN: "十个人轮流说“都行”，却没有一个人回应时间和地点。", en: "Ten people saying “anything works” while avoiding both the time and the place." },
        { zhCN: "计划已经改了三遍，但最新版本只存在于某个人的脑内。", en: "A plan revised three times, with the current version stored only in someone’s head." },
        { zhCN: "最后一分钟可以变更，解释却只有一句“情况有变”。", en: "A last-minute change explained only as “something came up.”" },
        { zhCN: "你要对结果负责，关键决定却轮不到你确认。", en: "Being held responsible for a choice you were not allowed to make." },
        { zhCN: "因为上次组织得不错，从此所有聚会默认由你召唤。", en: "Organizing one successful event and accidentally accepting a lifetime appointment." },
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
    groupchatMode: {
      heading: { zhCN: "群聊模式：已读不回不是答案", en: "Groupchat Mode: Silence Is Not a Decision" },
      body: {
        zhCN: "你在群里未必最吵，但一旦有事需要落地，就会把散开的讨论收成几个选项。沉默不会立刻冒犯你，却会让你怀疑大家根本没看到藏在四十条消息里的问题。于是你缩短句子、给个时间、@最相关的人。计划往往就在这一刻从聊天记录里站起来。你的典型消息不是命令，更像把球稳稳发到该接的人手里：",
        en: "You are not necessarily the loudest person in a chat. You become very visible when something needs to happen. A loose conversation turns into two options; a buried question comes back; the people affected get tagged. Silence does not offend you so much as make you wonder whether anyone saw the actual question hiding under forty messages. So you make it shorter and easier to answer. That is often when a plan finally climbs out of the chat history. Your messages are not commands; they put the ball where someone can catch it:",
      },
      sampleMessages: [
        { zhCN: "“先确认一下：明天按 10:30、北门这版，对吗？”", en: "“Quick check: tomorrow is 10:30 at the north entrance, right?”" },
        { zhCN: "“能来的回 1；今晚八点我按人数订。”", en: "“React by eight if you’re in, and I’ll book for that number.”" },
        { zhCN: "“下雨就改室内，两个地址都放置顶了。”", en: "“If it rains, we switch indoors. Both addresses are pinned.”" },
        { zhCN: "“这题需要本人决定，我先不替你选。”", en: "“This part needs your decision—I’m not choosing it for you.”" },
      ],
    },
    whenThePlanBreaks: {
      heading: { zhCN: "计划崩了以后：先告诉我到底崩在哪", en: "When the Plan Breaks: What Changed?" },
      body: {
        zhCN: "你并不排斥改计划，真正让你卡住的是所有人已经转弯，却没人说清为什么、接着往哪走。你的第一反应通常不是立刻即兴，而是确认：哪一部分失效？什么没变？谁知道实情？答案一出现，你就能重排顺序、通知相关的人。和直接边走边试的人相比，你多花的那几分钟不是不会变通，而是在避免全队各自变通到不同地方。",
        en: "You can change plans. What stalls you is watching everyone turn without saying why or where they are going now. Your first questions are practical: What failed? What still holds? Who actually knows? Once that is clear, you can reshuffle the order and tell the people affected. Someone else may improvise sooner; you spend an extra minute checking the facts so the group does not improvise its way to five different places.",
      },
    },
    whatOthersNotice: {
      heading: { zhCN: "别人眼里的你：事情终于有下文了", en: "What Other People Notice: Things Actually Happen" },
      body: {
        zhCN: "朋友会发现，你能把“我们应该聚聚”变成真实邀请，也会给新人一个不尴尬的入口。混乱时，大家自然来问你；久而久之，连本该一起做的选择也可能变成“你决定就好”。你不一定想掌权。很多时候，你只是全场唯一一个还在等明确回答的人。",
        en: "Friends notice that you can turn “we should all meet up” into an invitation and give a newcomer a way into the room. When logistics get messy, people come to you. Eventually, even choices that belong to everyone can come back as “whatever you think.” You may look like the authority without wanting the job. Sometimes you are simply the only person still waiting for an answer.",
      },
    },
    plotTwist: {
      heading: { zhCN: "剧情反转：结构不是目的，是扶手", en: "The Plot Twist: Structure Is a Handrail" },
      body: {
        zhCN: "你从外面看起来像随身带着控制台，但那些清单、确认和群公告未必来自“必须掌控”。更多时候，它们是你在陌生环境里临时搭起的扶手：让方向可见，让人能靠近，让未知缩小到可以处理。熟悉以后，你反而可能比别人想象中更松。结构不是目的，是扶手；你只是不喜欢全场同时假装没看见那个悬着的问题。",
        en: "From the outside, you can look like someone carrying a control panel everywhere. But the lists, check-ins, and pinned messages are not always about control. They are often handrails in unfamiliar territory: something that makes the direction visible, gives people a way in, and brings the unknown down to size. Once a place or group feels familiar, you may be much looser than expected. Structure is not the destination; it is the handrail. You just dislike watching a whole room pretend not to see the question hanging in the air.",
      },
    },
    closing: {
      heading: { zhCN: "最后一页：请把下一次分工也置顶", en: "Closing Note: Pin the Next Division of Labor" },
      body: {
        zhCN: "人形留学项目经理最像你的地方，不是永远有答案，而是你会让答案有地方出现：一条可信的信息、一个能加入的群、一句终于问到点上的问题。于是陌生城市有了坐标，散落的人开始像一队，模糊的“以后”长出日期。还有一件事：当大家又说“你决定就好”时，那也可以是一个等待被理清的问题。最像你的好计划，不该把所有人都安排进去，却忘了给自己留一个只负责出现的位置。",
        en: "The most NWGC thing about you is not having every answer. It is making room for answers to appear: one solid source, one chat people can enter, one question that finally reaches the point. An unfamiliar city gains coordinates, scattered people start feeling like a group, and a vague “sometime” grows a date. One last thing deserves pinning: when everyone says, “You decide,” that is also a question waiting to be cleared up—not a permanent job. A good plan with your fingerprints on it should not place everyone perfectly and forget to leave you one role where you can simply show up.",
      },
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
