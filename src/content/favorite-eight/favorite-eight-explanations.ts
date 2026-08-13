import type {
  FavoriteEightCategory,
  FavoriteEightExplanationContext,
} from "./favorite-eight-types";

export const FAVORITE_EIGHT_EXPLANATION_VERSION =
  "favorite-eight-copy-v2" as const;

type BilingualTemplate = Readonly<{
  zh: (ctx: FavoriteEightExplanationContext) => string;
  en: (ctx: FavoriteEightExplanationContext) => string;
}>;

const paceZh: Readonly<Record<string, string>> = {
  W: "会先把顺序理清",
  X: "总能砍掉多余步骤",
  Z: "很会挑准发力时机",
};
const socialZh: Readonly<Record<string, string>> = {
  G: "能自然把人聚起来",
  K: "懂得给场面点一下火",
  L: "会留意别人没说出口的信号",
};
const pressureZh: Readonly<Record<string, string>> = {
  C: "乱起来反而想先看清楚",
  R: "路堵了就换一条继续走",
  U: "碰到波动会先让现场降噪",
};
const openingZh: Readonly<Record<string, string>> = {
  N: "你习惯先认清方向",
  B: "你愿意先尝几种可能",
  D: "你更相信上手以后得到的答案",
};

const trait = (ctx: FavoriteEightExplanationContext, index: number) => {
  const letter = ctx.typeCode[index];
  if (index === 0) return openingZh[letter];
  if (index === 1) return paceZh[letter];
  if (index === 2) return socialZh[letter];
  return pressureZh[letter];
};

const cueZh = (ctx: FavoriteEightExplanationContext) =>
  ctx.candidate.explanationCueZh;
const cueEn = (ctx: FavoriteEightExplanationContext) =>
  ctx.candidate.explanationCueEn;

const templates: Readonly<Record<FavoriteEightCategory, BilingualTemplate>> = {
  fruit: {
    zh: (ctx) =>
      `${trait(ctx, 0)}，待人又${trait(ctx, 2)}；${ctx.candidate.labelZh}这股${cueZh(ctx)}的劲，放在你身上刚好。`,
    en: (ctx) =>
      `You meet new ground in your own way and connect without forcing it; ${ctx.candidate.labelEn}'s ${cueEn(ctx)} character fits you neatly.`,
  },
  drink: {
    zh: (ctx) =>
      `${trait(ctx, 1)}，忙起来也${trait(ctx, 3)}；${ctx.candidate.labelZh}这种${cueZh(ctx)}，很像你给一天续航的方式。`,
    en: (ctx) =>
      `You keep a distinct pace when the day gets busy; the ${cueEn(ctx)} energy of ${ctx.candidate.labelEn} feels like your kind of fuel.`,
  },
  punctuation: {
    zh: (ctx) =>
      `${trait(ctx, 2)}，说话也总有自己的拍子；比起千篇一律的句号，你更像${ctx.candidate.labelZh}——${cueZh(ctx)}。`,
    en: (ctx) =>
      `Your conversations have their own rhythm; rather than a predictable full stop, you read like ${ctx.candidate.labelEn}: ${cueEn(ctx)}.`,
  },
  animal: {
    zh: (ctx) =>
      `${trait(ctx, 0)}，在人群里又${trait(ctx, 2)}；${ctx.candidate.labelZh}那种${cueZh(ctx)}，确实很有你的影子。`,
    en: (ctx) =>
      `You explore and read a room in a distinctive way; ${ctx.candidate.labelEn}'s ${cueEn(ctx)} behavior has a recognizable trace of you.`,
  },
  flower: {
    zh: (ctx) =>
      `你给人的感觉不靠抢镜，更多是${trait(ctx, 2)}；${ctx.candidate.labelZh}的${cueZh(ctx)}，正好接住这份存在感。`,
    en: (ctx) =>
      `Your presence does not need to shout; the ${cueEn(ctx)} quality of ${ctx.candidate.labelEn} catches that particular way you fill a room.`,
  },
  wakeUpTime: {
    zh: (ctx) =>
      `你做事${trait(ctx, 1)}，启动时也${trait(ctx, 3)}；${ctx.candidate.labelZh}像你的开机点——不演苦行僧，醒了就接得上今天。`,
    en: (ctx) =>
      `Your day starts in a rhythm that suits how you move under pressure; ${ctx.candidate.labelEn} feels like your honest boot time—awake enough to join the day.`,
  },
  weather: {
    zh: (ctx) =>
      `${trait(ctx, 3)}，同时又${trait(ctx, 2)}；${ctx.candidate.labelZh}这种${cueZh(ctx)}，就是你的人格天气预报。`,
    en: (ctx) =>
      `The way you handle pressure changes the atmosphere around you; ${ctx.candidate.labelEn}'s ${cueEn(ctx)} mood is your personality forecast.`,
  },
  season: {
    zh: (ctx) =>
      `${trait(ctx, 0)}，行动时又${trait(ctx, 1)}；${ctx.candidate.labelZh}的${cueZh(ctx)}，很像你舒服状态下的生活底色。`,
    en: (ctx) =>
      `Your curiosity and pace create a recognizable emotional temperature; ${ctx.candidate.labelEn}'s ${cueEn(ctx)} quality feels like your natural backdrop.`,
  },
};

export function renderFavoriteEightExplanation(
  ctx: FavoriteEightExplanationContext,
): { zh: string; en: string } {
  const template = templates[ctx.category];
  return { zh: template.zh(ctx), en: template.en(ctx) };
}
