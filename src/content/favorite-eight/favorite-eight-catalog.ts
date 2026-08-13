import type {
  FavoriteEightCandidate,
  FavoriteEightCategory,
  FavoriteEightCategoryDefinition,
} from "./favorite-eight-types";

export const FAVORITE_EIGHT_CATALOG_VERSION =
  "favorite-eight-catalog-v1" as const;

export const FAVORITE_EIGHT_CATEGORY_DEFINITIONS: FavoriteEightCategoryDefinition[] =
  [
    {
      category: "fruit",
      position: "topLeft",
      labelZh: "本命水果",
      labelEn: "Signature Fruit",
      signalWeight: 1,
      typeWeight: 0.22,
      stateWeight: 0.05,
    },
    {
      category: "drink",
      position: "topCenter",
      labelZh: "本命饮料",
      labelEn: "Signature Drink",
      signalWeight: 1,
      typeWeight: 0.2,
      stateWeight: 0.08,
    },
    {
      category: "punctuation",
      position: "topRight",
      labelZh: "本命标点符号",
      labelEn: "Signature Punctuation",
      signalWeight: 1.1,
      typeWeight: 0.24,
      stateWeight: 0,
    },
    {
      category: "animal",
      position: "middleLeft",
      labelZh: "本命动物",
      labelEn: "Signature Animal",
      signalWeight: 1.15,
      typeWeight: 0.25,
      stateWeight: 0.02,
    },
    {
      category: "flower",
      position: "middleRight",
      labelZh: "本命花",
      labelEn: "Signature Flower",
      signalWeight: 0.95,
      typeWeight: 0.2,
      stateWeight: 0.06,
    },
    {
      category: "wakeUpTime",
      position: "bottomLeft",
      labelZh: "本命起床时间",
      labelEn: "Signature Wake-up Time",
      signalWeight: 1.15,
      typeWeight: 0.12,
      stateWeight: 0.15,
    },
    {
      category: "weather",
      position: "bottomCenter",
      labelZh: "本命天气",
      labelEn: "Signature Weather",
      signalWeight: 0.9,
      typeWeight: 0.18,
      stateWeight: 0.18,
    },
    {
      category: "season",
      position: "bottomRight",
      labelZh: "本命季节",
      labelEn: "Signature Season",
      signalWeight: 0.88,
      typeWeight: 0.16,
      stateWeight: 0.2,
    },
  ];

type FavoriteEightCandidateDraft = Omit<
  FavoriteEightCandidate,
  "explanationCueZh" | "explanationCueEn"
>;

const candidate = (
  value: FavoriteEightCandidateDraft,
): FavoriteEightCandidate => ({
  ...value,
  explanationCueZh: value.vibeZh,
  explanationCueEn: value.vibeEn,
});

/**
 * Bias convention:
 * + value => candidate favors HIGH signal
 * - value => candidate favors LOW signal
 *
 * Keep bias values roughly within -1.4..+1.4.
 * Signals should dominate over type-letter affinity.
 */
export const FAVORITE_EIGHT_CANDIDATES: FavoriteEightCandidate[] = [
  // ---------------------------------------------------------------------------
  // FRUIT
  // ---------------------------------------------------------------------------
  candidate({
    id: "fruit-mango",
    category: "fruit",
    labelZh: "芒果",
    labelEn: "Mango",
    vibeZh: "热情、外柔内浓、有存在感",
    vibeEn: "warm, expressive, soft outside and intense inside",
    semanticTags: ["warm", "expressive", "social", "bright"],
    bias: {
      signals: {
        socialEnergy: 0.8,
        emotionalExpressiveness: 0.85,
        noveltySeeking: 0.45,
        softnessWarmth: 0.35,
      },
    },
    visual: {
      visualKey: "fruit-mango",
      silhouette: "one whole golden mango with a single green leaf",
      paletteHint: ["gold", "orange", "leaf-green"],
    },
  }),
  candidate({
    id: "fruit-grape",
    category: "fruit",
    labelZh: "葡萄",
    labelEn: "Grape",
    vibeZh: "一颗一颗想很多，但最后能抱团成串",
    vibeEn: "many small thoughts that still form one coherent cluster",
    semanticTags: ["observant", "layered", "social-flexible"],
    bias: {
      signals: {
        imaginationStyle: 0.55,
        socialEnergy: 0.25,
        structureNeed: 0.15,
        emotionalExpressiveness: 0.15,
      },
    },
    visual: {
      visualKey: "fruit-grape",
      silhouette: "compact purple grape cluster with one leaf",
      paletteHint: ["purple", "green"],
    },
  }),
  candidate({
    id: "fruit-watermelon",
    category: "fruit",
    labelZh: "西瓜",
    labelEn: "Watermelon",
    vibeZh: "松弛、分享型、场子里自带降温效果",
    vibeEn: "relaxed, generous and naturally cooling in a group",
    semanticTags: ["relaxed", "social", "summer", "easygoing"],
    bias: {
      signals: {
        socialEnergy: 0.65,
        softnessWarmth: 0.55,
        pressureResilience: 0.45,
        structureNeed: -0.35,
      },
    },
    visual: {
      visualKey: "fruit-watermelon",
      silhouette: "one red triangular watermelon slice with green rind",
      paletteHint: ["red", "green", "black-seeds"],
    },
  }),
  candidate({
    id: "fruit-green-apple",
    category: "fruit",
    labelZh: "青苹果",
    labelEn: "Green Apple",
    vibeZh: "清醒、干脆、稍微带一点不服输的酸",
    vibeEn: "crisp, direct and just tart enough to be competitive",
    semanticTags: ["crisp", "disciplined", "direct", "fresh"],
    bias: {
      signals: {
        planningDiscipline: 0.75,
        structureNeed: 0.5,
        independence: 0.35,
        emotionalExpressiveness: -0.35,
      },
    },
    visual: {
      visualKey: "fruit-green-apple",
      silhouette: "simple bright green apple with brown stem and one leaf",
      paletteHint: ["green", "brown"],
    },
  }),
  candidate({
    id: "fruit-peach",
    category: "fruit",
    labelZh: "桃子",
    labelEn: "Peach",
    vibeZh: "柔和、亲近，但自己也有边界",
    vibeEn: "soft and approachable without losing personal boundaries",
    semanticTags: ["soft", "warm", "friendly"],
    bias: {
      signals: {
        softnessWarmth: 0.9,
        emotionalExpressiveness: 0.35,
        socialEnergy: 0.15,
        riskTolerance: -0.2,
      },
    },
    visual: {
      visualKey: "fruit-peach",
      silhouette: "round peach with central seam and one green leaf",
      paletteHint: ["peach-pink", "warm-orange", "green"],
    },
  }),
  candidate({
    id: "fruit-strawberry",
    category: "fruit",
    labelZh: "草莓",
    labelEn: "Strawberry",
    vibeZh: "可爱只是表面，行动速度其实不慢",
    vibeEn: "cute on the surface, surprisingly quick underneath",
    semanticTags: ["bright", "warm", "playful", "quick"],
    bias: {
      signals: {
        emotionalExpressiveness: 0.65,
        pacePreference: 0.55,
        noveltySeeking: 0.35,
        softnessWarmth: 0.5,
      },
    },
    visual: {
      visualKey: "fruit-strawberry",
      silhouette: "single red strawberry with green crown and visible seeds",
      paletteHint: ["red", "green", "cream-seeds"],
    },
  }),
  candidate({
    id: "fruit-orange",
    category: "fruit",
    labelZh: "橙子",
    labelEn: "Orange",
    vibeZh: "稳定输出型阳光，不一定吵但很会给气氛充电",
    vibeEn: "steady sunshine that recharges a room without needing to be loud",
    semanticTags: ["steady", "positive", "social"],
    bias: {
      signals: {
        pressureResilience: 0.6,
        socialEnergy: 0.45,
        softnessWarmth: 0.4,
        stabilityPreference: 0.25,
      },
    },
    visual: {
      visualKey: "fruit-orange",
      silhouette: "round orange with one small leaf",
      paletteHint: ["orange", "dark-green"],
    },
  }),
  candidate({
    id: "fruit-lemon",
    category: "fruit",
    labelZh: "柠檬",
    labelEn: "Lemon",
    vibeZh: "脑子清醒、反应快，偶尔说话自带一点酸度",
    vibeEn:
      "sharp-minded, quick and occasionally equipped with a little tartness",
    semanticTags: ["sharp", "quick", "direct", "independent"],
    bias: {
      signals: {
        independence: 0.7,
        pacePreference: 0.6,
        emotionalExpressiveness: -0.25,
        softnessWarmth: -0.25,
      },
    },
    visual: {
      visualKey: "fruit-lemon",
      silhouette: "bright yellow lemon with one green leaf",
      paletteHint: ["yellow", "green"],
    },
  }),
  candidate({
    id: "fruit-blueberry",
    category: "fruit",
    labelZh: "蓝莓",
    labelEn: "Blueberry",
    vibeZh: "低调、细节多，不抢镜但很耐品",
    vibeEn: "quiet, detail-rich and better the longer you pay attention",
    semanticTags: ["quiet", "observant", "subtle"],
    bias: {
      signals: {
        socialEnergy: -0.65,
        imaginationStyle: 0.4,
        emotionalExpressiveness: -0.35,
        independence: 0.25,
      },
    },
    visual: {
      visualKey: "fruit-blueberry",
      silhouette: "three dark-blue berries with star-shaped crowns",
      paletteHint: ["navy", "blue", "muted-green"],
    },
  }),
  candidate({
    id: "fruit-cherry",
    category: "fruit",
    labelZh: "樱桃",
    labelEn: "Cherry",
    vibeZh: "反应快、表达亮、喜欢把重点直接挂出来",
    vibeEn: "quick, vivid and fond of putting the main point on display",
    semanticTags: ["expressive", "quick", "bold"],
    bias: {
      signals: {
        emotionalExpressiveness: 0.85,
        pacePreference: 0.5,
        socialEnergy: 0.35,
        riskTolerance: 0.25,
      },
    },
    visual: {
      visualKey: "fruit-cherry",
      silhouette: "pair of red cherries joined by green stems",
      paletteHint: ["red", "green"],
    },
  }),
  candidate({
    id: "fruit-coconut",
    category: "fruit",
    labelZh: "椰子",
    labelEn: "Coconut",
    vibeZh: "外壳稳，里面其实很会放松",
    vibeEn: "solid shell, unexpectedly relaxed interior",
    semanticTags: ["independent", "calm", "resilient"],
    bias: {
      signals: {
        independence: 0.8,
        pressureResilience: 0.65,
        stabilityPreference: 0.35,
        emotionalExpressiveness: -0.4,
      },
    },
    visual: {
      visualKey: "fruit-coconut",
      silhouette: "half coconut showing white flesh beside a whole coconut",
      paletteHint: ["brown", "cream"],
    },
  }),
  candidate({
    id: "fruit-pear",
    category: "fruit",
    labelZh: "梨",
    labelEn: "Pear",
    vibeZh: "温和、稳定、看着不急其实很有自己的步骤",
    vibeEn: "gentle, steady and quietly committed to its own sequence",
    semanticTags: ["stable", "gentle", "measured"],
    bias: {
      signals: {
        stabilityPreference: 0.75,
        planningDiscipline: 0.4,
        pacePreference: -0.25,
        softnessWarmth: 0.45,
      },
    },
    visual: {
      visualKey: "fruit-pear",
      silhouette: "classic green pear shape with short stem",
      paletteHint: ["pear-green", "brown"],
    },
  }),

  // ---------------------------------------------------------------------------
  // DRINK
  // ---------------------------------------------------------------------------
  candidate({
    id: "drink-iced-americano",
    category: "drink",
    labelZh: "冰美式",
    labelEn: "Iced Americano",
    vibeZh: "清醒、效率优先、废话可以少一点",
    vibeEn: "awake, efficient and not especially interested in extra fluff",
    semanticTags: ["efficient", "direct", "disciplined"],
    bias: {
      signals: {
        planningDiscipline: 0.85,
        independence: 0.55,
        structureNeed: 0.4,
        emotionalExpressiveness: -0.45,
      },
    },
    visual: {
      visualKey: "drink-iced-americano",
      silhouette: "generic clear cup with dark iced coffee and ice cubes",
      avoidBranding: ["coffee-chain logos", "branded cup shapes"],
      paletteHint: ["dark-brown", "ice-blue", "clear"],
    },
  }),
  candidate({
    id: "drink-milk-tea",
    category: "drink",
    labelZh: "奶茶",
    labelEn: "Milk Tea",
    vibeZh: "情绪价值和快乐补给不能断货",
    vibeEn: "emotional value and joy refills should remain in stock",
    semanticTags: ["warm", "social", "comfort"],
    bias: {
      signals: {
        softnessWarmth: 0.8,
        emotionalExpressiveness: 0.6,
        socialEnergy: 0.35,
        stabilityPreference: 0.15,
      },
    },
    visual: {
      visualKey: "drink-milk-tea",
      silhouette: "generic transparent milk tea cup with round tapioca pearls",
      avoidBranding: ["brand logos", "trademark cup designs"],
      paletteHint: ["tea-brown", "cream", "black-pearls"],
    },
  }),
  candidate({
    id: "drink-sparkling-water",
    category: "drink",
    labelZh: "气泡水",
    labelEn: "Sparkling Water",
    vibeZh: "看着安静，脑内一直有小气泡在冒",
    vibeEn: "looks calm while the brain quietly keeps fizzing",
    semanticTags: ["creative", "subtle", "fresh"],
    bias: {
      signals: {
        imaginationStyle: 0.75,
        noveltySeeking: 0.55,
        socialEnergy: -0.1,
        emotionalExpressiveness: 0.05,
      },
    },
    visual: {
      visualKey: "drink-sparkling-water",
      silhouette: "unbranded clear glass bottle/cup with visible bubbles",
      paletteHint: ["clear-blue", "white"],
    },
  }),
  candidate({
    id: "drink-hot-latte",
    category: "drink",
    labelZh: "热拿铁",
    labelEn: "Hot Latte",
    vibeZh: "稳定、温和，还愿意给生活留一点仪式感",
    vibeEn: "steady, warm and willing to leave room for a little ritual",
    semanticTags: ["warm", "stable", "gentle"],
    bias: {
      signals: {
        stabilityPreference: 0.65,
        softnessWarmth: 0.75,
        pacePreference: -0.2,
        structureNeed: 0.15,
      },
    },
    visual: {
      visualKey: "drink-hot-latte",
      silhouette: "generic ceramic cup with pale foam and steam",
      avoidBranding: ["logos"],
      paletteHint: ["cream", "coffee-brown"],
    },
  }),
  candidate({
    id: "drink-lemon-tea",
    category: "drink",
    labelZh: "柠檬茶",
    labelEn: "Lemon Tea",
    vibeZh: "脑子清楚但不想把日子过得太苦",
    vibeEn:
      "clear-headed without insisting that life taste unnecessarily bitter",
    semanticTags: ["balanced", "fresh", "direct"],
    bias: {
      signals: {
        independence: 0.4,
        planningDiscipline: 0.35,
        softnessWarmth: 0.2,
        noveltySeeking: 0.2,
      },
    },
    visual: {
      visualKey: "drink-lemon-tea",
      silhouette: "generic iced tea cup with one lemon slice",
      paletteHint: ["amber", "yellow", "ice-blue"],
    },
  }),
  candidate({
    id: "drink-cola",
    category: "drink",
    labelZh: "可乐",
    labelEn: "Cola",
    vibeZh: "反应快、社交开机也快，快乐最好立刻到账",
    vibeEn: "fast reactions, fast social boot-up and preferably instant joy",
    semanticTags: ["fast", "social", "bold"],
    bias: {
      signals: {
        socialEnergy: 0.8,
        pacePreference: 0.75,
        emotionalExpressiveness: 0.6,
        riskTolerance: 0.25,
      },
    },
    visual: {
      visualKey: "drink-cola",
      silhouette: "generic dark fizzy drink in plain glass with bubbles",
      avoidBranding: ["cola brand logos", "signature bottle silhouettes"],
      paletteHint: ["dark-brown", "white-bubbles"],
    },
  }),
  candidate({
    id: "drink-matcha-latte",
    category: "drink",
    labelZh: "抹茶拿铁",
    labelEn: "Matcha Latte",
    vibeZh: "审美和秩序感握手言和的那一杯",
    vibeEn: "the drink where aesthetics and structure agree to cooperate",
    semanticTags: ["aesthetic", "structured", "calm"],
    bias: {
      signals: {
        structureNeed: 0.45,
        imaginationStyle: 0.45,
        stabilityPreference: 0.35,
        softnessWarmth: 0.35,
      },
    },
    visual: {
      visualKey: "drink-matcha-latte",
      silhouette: "generic pale-green latte in simple cup",
      paletteHint: ["matcha-green", "cream"],
    },
  }),
  candidate({
    id: "drink-yogurt",
    category: "drink",
    labelZh: "酸奶饮",
    labelEn: "Yogurt Drink",
    vibeZh: "温和但有主见，甜归甜，酸也没藏着",
    vibeEn: "gentle but opinionated; sweet, with the tartness left visible",
    semanticTags: ["soft", "balanced", "honest"],
    bias: {
      signals: {
        softnessWarmth: 0.7,
        independence: 0.25,
        emotionalExpressiveness: 0.2,
        stabilityPreference: 0.25,
      },
    },
    visual: {
      visualKey: "drink-yogurt",
      silhouette: "small generic pale yogurt bottle with plain cap",
      avoidBranding: ["commercial bottle labels"],
      paletteHint: ["white", "pale-blue"],
    },
  }),
  candidate({
    id: "drink-orange-soda",
    category: "drink",
    labelZh: "橙味汽水",
    labelEn: "Orange Soda",
    vibeZh: "能量外放，而且不太擅长假装自己没兴奋",
    vibeEn: "energy goes outward and excitement is not especially well hidden",
    semanticTags: ["bright", "expressive", "fast"],
    bias: {
      signals: {
        emotionalExpressiveness: 0.9,
        socialEnergy: 0.7,
        noveltySeeking: 0.45,
        pacePreference: 0.45,
      },
    },
    visual: {
      visualKey: "drink-orange-soda",
      silhouette: "plain orange fizzy drink in generic glass bottle",
      avoidBranding: ["brand labels"],
      paletteHint: ["orange", "white-bubbles"],
    },
  }),
  candidate({
    id: "drink-mineral-water",
    category: "drink",
    labelZh: "矿泉水",
    labelEn: "Mineral Water",
    vibeZh: "不爱加戏，稳定本身就是功能",
    vibeEn: "not interested in extra drama; reliability is already a feature",
    semanticTags: ["minimal", "stable", "independent"],
    bias: {
      signals: {
        stabilityPreference: 0.8,
        emotionalExpressiveness: -0.65,
        noveltySeeking: -0.45,
        structureNeed: 0.25,
      },
    },
    visual: {
      visualKey: "drink-mineral-water",
      silhouette: "plain unbranded clear water glass or bottle",
      avoidBranding: ["water brand labels"],
      paletteHint: ["clear", "pale-blue"],
    },
  }),
  candidate({
    id: "drink-hot-cocoa",
    category: "drink",
    labelZh: "热可可",
    labelEn: "Hot Cocoa",
    vibeZh: "压力来了先保温，世界可以晚五分钟再处理",
    vibeEn:
      "when pressure arrives, warmth first; the world can wait five minutes",
    semanticTags: ["comfort", "soft", "slow"],
    bias: {
      signals: {
        softnessWarmth: 0.95,
        pacePreference: -0.55,
        stabilityPreference: 0.55,
        pressureResilience: -0.15,
      },
    },
    visual: {
      visualKey: "drink-hot-cocoa",
      silhouette: "plain mug of dark cocoa with steam",
      paletteHint: ["cocoa-brown", "cream"],
    },
  }),
  candidate({
    id: "drink-fruit-tea",
    category: "drink",
    labelZh: "果茶",
    labelEn: "Fruit Tea",
    vibeZh: "喜欢变化，但变化最好是好喝又可控的",
    vibeEn: "likes variety, preferably the tasty and manageable kind",
    semanticTags: ["novel", "social-flexible", "bright"],
    bias: {
      signals: {
        noveltySeeking: 0.8,
        imaginationStyle: 0.5,
        socialEnergy: 0.25,
        structureNeed: -0.15,
      },
    },
    visual: {
      visualKey: "drink-fruit-tea",
      silhouette: "generic tea cup with two simple fruit slices",
      paletteHint: ["amber", "red", "yellow"],
    },
  }),

  // ---------------------------------------------------------------------------
  // PUNCTUATION
  // ---------------------------------------------------------------------------
  ...(
    [
      [
        "exclamation",
        "感叹号",
        "Exclamation Mark",
        "!",
        {
          emotionalExpressiveness: 1.1,
          socialEnergy: 0.7,
          pacePreference: 0.55,
        },
      ],
      [
        "question",
        "问号",
        "Question Mark",
        "?",
        { noveltySeeking: 0.8, imaginationStyle: 0.75, structureNeed: -0.15 },
      ],
      [
        "ellipsis",
        "省略号",
        "Ellipsis",
        "…",
        {
          imaginationStyle: 0.8,
          emotionalExpressiveness: -0.35,
          pacePreference: -0.35,
        },
      ],
      [
        "period",
        "句号",
        "Period",
        ".",
        {
          structureNeed: 0.9,
          planningDiscipline: 0.65,
          emotionalExpressiveness: -0.55,
        },
      ],
      [
        "comma",
        "逗号",
        "Comma",
        ",",
        {
          stabilityPreference: 0.35,
          softnessWarmth: 0.4,
          pacePreference: -0.15,
        },
      ],
      [
        "semicolon",
        "分号",
        "Semicolon",
        ";",
        {
          structureNeed: 0.75,
          imaginationStyle: 0.4,
          planningDiscipline: 0.45,
        },
      ],
      [
        "tilde",
        "波浪号",
        "Tilde",
        "~",
        {
          softnessWarmth: 0.65,
          structureNeed: -0.55,
          emotionalExpressiveness: 0.45,
        },
      ],
      [
        "slash",
        "斜杠",
        "Slash",
        "/",
        { independence: 0.65, pacePreference: 0.5, noveltySeeking: 0.3 },
      ],
      [
        "parentheses",
        "括号",
        "Parentheses",
        "()",
        { imaginationStyle: 0.55, socialEnergy: -0.25, softnessWarmth: 0.25 },
      ],
      [
        "dash",
        "破折号",
        "Dash",
        "—",
        {
          emotionalExpressiveness: 0.4,
          structureNeed: 0.35,
          pacePreference: 0.35,
        },
      ],
      [
        "colon",
        "冒号",
        "Colon",
        ":",
        { structureNeed: 0.8, planningDiscipline: 0.6, independence: 0.15 },
      ],
      [
        "plus",
        "加号",
        "Plus Sign",
        "+",
        { socialEnergy: 0.45, noveltySeeking: 0.55, softnessWarmth: 0.25 },
      ],
    ] as const
  ).map(([id, zh, en, symbol, signals]) =>
    candidate({
      id: `punctuation-${id}`,
      category: "punctuation",
      labelZh: zh,
      labelEn: en,
      vibeZh: `你的表达节奏更像「${symbol}」`,
      vibeEn: `your expression rhythm resembles "${symbol}"`,
      semanticTags: ["expression", "rhythm", "symbol"],
      bias: { signals },
      visual: {
        visualKey: `punctuation-${id}`,
        silhouette: `large high-contrast pixel ${symbol} on a plain small card`,
        avoidBranding: ["logos", "font trademarks"],
        paletteHint: ["ink-black", "cream-card"],
      },
    }),
  ),

  // ---------------------------------------------------------------------------
  // ANIMAL
  // ---------------------------------------------------------------------------
  candidate({
    id: "animal-cat",
    category: "animal",
    labelZh: "猫",
    labelEn: "Cat",
    vibeZh: "有自己的距离感，也有自己的突然亲近",
    vibeEn: "has its own distance and its own sudden moments of closeness",
    semanticTags: ["independent", "observant", "soft"],
    bias: {
      signals: {
        independence: 0.8,
        socialEnergy: -0.35,
        imaginationStyle: 0.35,
        softnessWarmth: 0.25,
      },
    },
    visual: {
      visualKey: "animal-cat",
      silhouette: "generic sitting cat with triangular ears and curled tail",
      avoidBranding: ["famous cartoon cat traits"],
      paletteHint: ["gray", "cream"],
    },
  }),
  candidate({
    id: "animal-dog",
    category: "animal",
    labelZh: "狗",
    labelEn: "Dog",
    vibeZh: "社交开机快，认准的人和事也挺长情",
    vibeEn: "socially quick to boot and loyal once it commits",
    semanticTags: ["social", "loyal", "energetic"],
    bias: {
      signals: {
        socialEnergy: 1.0,
        softnessWarmth: 0.7,
        emotionalExpressiveness: 0.55,
        stabilityPreference: 0.25,
      },
    },
    visual: {
      visualKey: "animal-dog",
      silhouette: "generic friendly medium-eared dog, simple sitting pose",
      avoidBranding: ["recognizable mascot breeds/styling"],
      paletteHint: ["warm-brown", "cream"],
    },
  }),
  candidate({
    id: "animal-fox",
    category: "animal",
    labelZh: "狐狸",
    labelEn: "Fox",
    vibeZh: "先看懂局面再动，不等于狡猾，主要是懒得白忙",
    vibeEn:
      "reads the room before moving; less cunning, more allergic to wasted effort",
    semanticTags: ["strategic", "independent", "observant"],
    bias: {
      signals: {
        independence: 0.75,
        planningDiscipline: 0.55,
        riskTolerance: 0.25,
        socialEnergy: 0.1,
      },
    },
    visual: {
      visualKey: "animal-fox",
      silhouette: "generic orange fox with pointed ears and large tail",
      avoidBranding: ["animated fox character styling"],
      paletteHint: ["orange", "cream", "dark-brown"],
    },
  }),
  candidate({
    id: "animal-rabbit",
    category: "animal",
    labelZh: "兔子",
    labelEn: "Rabbit",
    vibeZh: "看起来软，雷达其实一直开着",
    vibeEn: "looks soft while the internal radar stays permanently online",
    semanticTags: ["sensitive", "quick", "soft"],
    bias: {
      signals: {
        softnessWarmth: 0.9,
        pressureResilience: -0.35,
        pacePreference: 0.4,
        socialEnergy: -0.05,
      },
    },
    visual: {
      visualKey: "animal-rabbit",
      silhouette: "generic rabbit with long ears, side-facing compact pose",
      paletteHint: ["cream", "light-brown"],
    },
  }),
  candidate({
    id: "animal-owl",
    category: "animal",
    labelZh: "猫头鹰",
    labelEn: "Owl",
    vibeZh: "观察比抢话快，没说不代表没看见",
    vibeEn: "observation arrives before interruption; silence is not blindness",
    semanticTags: ["observant", "calm", "structured"],
    bias: {
      signals: {
        socialEnergy: -0.65,
        imaginationStyle: 0.5,
        planningDiscipline: 0.45,
        emotionalExpressiveness: -0.55,
      },
    },
    visual: {
      visualKey: "animal-owl",
      silhouette: "generic round owl with large eyes and small ear tufts",
      avoidBranding: ["school/brand mascot details"],
      paletteHint: ["brown", "cream", "gold"],
    },
  }),
  candidate({
    id: "animal-capybara",
    category: "animal",
    labelZh: "水豚",
    labelEn: "Capybara",
    vibeZh: "情绪波动可以有，但表面最好先保持一个“嗯，行”",
    vibeEn:
      'feelings may fluctuate, but the surface prefers a calm "sure, okay"',
    semanticTags: ["calm", "resilient", "easygoing"],
    bias: {
      signals: {
        pressureResilience: 0.85,
        pacePreference: -0.4,
        softnessWarmth: 0.6,
        structureNeed: -0.25,
      },
    },
    visual: {
      visualKey: "animal-capybara",
      silhouette: "generic blocky capybara profile with small rounded ears",
      paletteHint: ["warm-brown"],
    },
  }),
  candidate({
    id: "animal-penguin",
    category: "animal",
    labelZh: "企鹅",
    labelEn: "Penguin",
    vibeZh: "表面规整，熟了之后会发现你其实挺会整活",
    vibeEn: "tidy on the outside, unexpectedly playful once familiar",
    semanticTags: ["structured", "social-selective", "playful"],
    bias: {
      signals: {
        structureNeed: 0.55,
        stabilityPreference: 0.45,
        emotionalExpressiveness: 0.15,
        noveltySeeking: 0.15,
      },
    },
    visual: {
      visualKey: "animal-penguin",
      silhouette: "generic upright black-and-white penguin",
      avoidBranding: ["animated penguin character details"],
      paletteHint: ["black", "white", "orange"],
    },
  }),
  candidate({
    id: "animal-bear",
    category: "animal",
    labelZh: "小熊",
    labelEn: "Bear",
    vibeZh: "平时稳，真需要扛事的时候体积突然就出来了",
    vibeEn:
      "usually calm, suddenly very substantial when something needs carrying",
    semanticTags: ["stable", "warm", "resilient"],
    bias: {
      signals: {
        stabilityPreference: 0.8,
        pressureResilience: 0.75,
        softnessWarmth: 0.55,
        pacePreference: -0.25,
      },
    },
    visual: {
      visualKey: "animal-bear",
      silhouette: "generic small brown bear with round ears",
      avoidBranding: ["famous teddy/cartoon bear details"],
      paletteHint: ["brown", "cream"],
    },
  }),
  candidate({
    id: "animal-deer",
    category: "animal",
    labelZh: "小鹿",
    labelEn: "Deer",
    vibeZh: "温和、敏锐，环境一变你通常比别人先察觉",
    vibeEn:
      "gentle and alert; environmental shifts rarely sneak past unnoticed",
    semanticTags: ["sensitive", "gentle", "observant"],
    bias: {
      signals: {
        softnessWarmth: 0.75,
        imaginationStyle: 0.35,
        pressureResilience: -0.2,
        socialEnergy: -0.15,
      },
    },
    visual: {
      visualKey: "animal-deer",
      silhouette: "generic young deer with simple antlers or no antlers",
      paletteHint: ["tan", "cream"],
    },
  }),
  candidate({
    id: "animal-dolphin",
    category: "animal",
    labelZh: "海豚",
    labelEn: "Dolphin",
    vibeZh: "聪明、社交、喜欢一边玩一边把事情搞明白",
    vibeEn:
      "smart, social and fond of understanding things while still having fun",
    semanticTags: ["social", "quick", "curious"],
    bias: {
      signals: {
        socialEnergy: 0.85,
        noveltySeeking: 0.7,
        imaginationStyle: 0.45,
        pacePreference: 0.4,
      },
    },
    visual: {
      visualKey: "animal-dolphin",
      silhouette: "generic jumping dolphin side profile",
      paletteHint: ["blue-gray", "white"],
    },
  }),
  candidate({
    id: "animal-turtle",
    category: "animal",
    labelZh: "乌龟",
    labelEn: "Turtle",
    vibeZh: "慢不是没方向，是你不爱把节奏交给别人",
    vibeEn:
      "slow is not directionless; the pace simply stays under personal ownership",
    semanticTags: ["steady", "independent", "slow"],
    bias: {
      signals: {
        pacePreference: -0.9,
        stabilityPreference: 0.85,
        independence: 0.5,
        riskTolerance: -0.45,
      },
    },
    visual: {
      visualKey: "animal-turtle",
      silhouette: "generic small turtle with visible shell pattern",
      paletteHint: ["green", "olive", "brown"],
    },
  }),
  candidate({
    id: "animal-squirrel",
    category: "animal",
    labelZh: "松鼠",
    labelEn: "Squirrel",
    vibeZh: "脑内待办很多，跑起来的时候效率也是真的快",
    vibeEn: "many mental tabs open, but genuinely fast once movement starts",
    semanticTags: ["fast", "prepared", "busy"],
    bias: {
      signals: {
        pacePreference: 0.85,
        planningDiscipline: 0.55,
        structureNeed: 0.3,
        noveltySeeking: 0.2,
      },
    },
    visual: {
      visualKey: "animal-squirrel",
      silhouette: "generic squirrel with large curled tail and one acorn",
      paletteHint: ["rust-brown", "cream"],
    },
  }),

  // ---------------------------------------------------------------------------
  // FLOWER
  // ---------------------------------------------------------------------------
  ...(
    [
      [
        "sunflower",
        "向日葵",
        "Sunflower",
        {
          socialEnergy: 0.7,
          emotionalExpressiveness: 0.55,
          pressureResilience: 0.55,
        },
        "large yellow sunflower head with green stem and two leaves",
      ],
      [
        "tulip",
        "郁金香",
        "Tulip",
        {
          structureNeed: 0.35,
          softnessWarmth: 0.45,
          emotionalExpressiveness: 0.15,
        },
        "single clean tulip bloom with two leaves",
      ],
      [
        "rose",
        "玫瑰",
        "Rose",
        {
          emotionalExpressiveness: 0.75,
          independence: 0.45,
          softnessWarmth: 0.2,
        },
        "generic red rose bloom with stem and two leaves, no decorative emblem",
      ],
      [
        "lily",
        "百合",
        "Lily",
        {
          stabilityPreference: 0.4,
          softnessWarmth: 0.6,
          emotionalExpressiveness: -0.1,
        },
        "single pale lily with simple petals and stem",
      ],
      [
        "jasmine",
        "茉莉",
        "Jasmine",
        { softnessWarmth: 0.85, socialEnergy: -0.15, imaginationStyle: 0.25 },
        "small cluster of white jasmine flowers with green leaves",
      ],
      [
        "hydrangea",
        "绣球",
        "Hydrangea",
        { imaginationStyle: 0.65, softnessWarmth: 0.6, noveltySeeking: 0.25 },
        "round cluster of many small blue-purple blossoms",
      ],
      [
        "babys-breath",
        "满天星",
        "Baby's Breath",
        {
          softnessWarmth: 0.7,
          emotionalExpressiveness: -0.25,
          imaginationStyle: 0.45,
        },
        "small airy cluster of white tiny flowers",
      ],
      [
        "daisy",
        "雏菊",
        "Daisy",
        { noveltySeeking: 0.25, softnessWarmth: 0.5, pressureResilience: 0.35 },
        "single white daisy with yellow center",
      ],
      [
        "lavender",
        "薰衣草",
        "Lavender",
        {
          pacePreference: -0.35,
          softnessWarmth: 0.65,
          stabilityPreference: 0.45,
        },
        "small purple lavender sprig",
      ],
      [
        "camellia",
        "山茶花",
        "Camellia",
        {
          independence: 0.35,
          stabilityPreference: 0.55,
          emotionalExpressiveness: 0.2,
        },
        "single layered camellia bloom with dark green leaves",
      ],
      [
        "plum-blossom",
        "梅花",
        "Plum Blossom",
        { pressureResilience: 0.95, independence: 0.5, softnessWarmth: -0.05 },
        "small branch with several five-petal plum blossoms",
      ],
      [
        "osmanthus",
        "桂花",
        "Osmanthus",
        { stabilityPreference: 0.6, softnessWarmth: 0.55, socialEnergy: -0.2 },
        "small branch with tiny golden osmanthus blossoms",
      ],
    ] as const
  ).map(([id, zh, en, signals, silhouette]) =>
    candidate({
      id: `flower-${id}`,
      category: "flower",
      labelZh: zh,
      labelEn: en,
      vibeZh: `${zh}代表一种与答题节奏匹配的气质`,
      vibeEn: `${en} represents a mood aligned with the answer pattern`,
      semanticTags: ["flower", "mood", "aesthetic"],
      bias: { signals },
      visual: {
        visualKey: `flower-${id}`,
        silhouette,
        avoidBranding: ["logos", "licensed floral mascots"],
      },
    }),
  ),

  // ---------------------------------------------------------------------------
  // WAKE-UP TIME
  // ---------------------------------------------------------------------------
  ...(
    [
      ["0630", "06:30", 1.15, 1.0, 0.65],
      ["0700", "07:00", 1.0, 0.85, 0.55],
      ["0730", "07:30", 0.85, 0.7, 0.45],
      ["0800", "08:00", 0.65, 0.5, 0.25],
      ["0830", "08:30", 0.45, 0.25, 0.1],
      ["0900", "09:00", 0.2, 0.0, 0.0],
      ["0930", "09:30", -0.05, -0.25, -0.15],
      ["1000", "10:00", -0.25, -0.5, -0.3],
      ["1030", "10:30", -0.45, -0.7, -0.45],
      ["1100", "11:00", -0.65, -0.9, -0.55],
    ] as const
  ).map(([id, time, discipline, pace, structure]) =>
    candidate({
      id: `wake-${id}`,
      category: "wakeUpTime",
      labelZh: time,
      labelEn: time,
      vibeZh: `${time} 更像你的默认开机时间`,
      vibeEn: `${time} looks like your default boot time`,
      semanticTags: ["time", "routine", "pace"],
      bias: {
        signals: {
          planningDiscipline: discipline,
          pacePreference: pace,
          structureNeed: structure,
        },
      },
      visual: {
        visualKey: `wake-${id}`,
        silhouette: `generic pixel alarm clock clearly displaying ${time}`,
        avoidBranding: ["device-brand UI", "proprietary clock faces"],
        paletteHint: ["dark-green", "cream", "black-digits"],
      },
    }),
  ),

  // ---------------------------------------------------------------------------
  // WEATHER
  // ---------------------------------------------------------------------------
  ...(
    [
      [
        "sunny",
        "晴天",
        "Sunny",
        {
          emotionalExpressiveness: 0.7,
          socialEnergy: 0.45,
          pressureResilience: 0.5,
        },
        "yellow sun with short rays",
      ],
      [
        "cloudy",
        "多云",
        "Cloudy",
        {
          stabilityPreference: 0.45,
          emotionalExpressiveness: -0.2,
          pacePreference: -0.1,
        },
        "two soft gray-white clouds",
      ],
      [
        "light-rain",
        "小雨",
        "Light Rain",
        { softnessWarmth: 0.55, imaginationStyle: 0.45, socialEnergy: -0.3 },
        "small cloud with three blue raindrops",
      ],
      [
        "thunderstorm",
        "雷阵雨",
        "Thunderstorm",
        {
          emotionalExpressiveness: 0.9,
          riskTolerance: 0.6,
          noveltySeeking: 0.45,
        },
        "dark cloud with one yellow lightning bolt",
      ],
      [
        "windy",
        "有风",
        "Windy",
        { independence: 0.55, noveltySeeking: 0.45, structureNeed: -0.35 },
        "three simple curling wind lines with one small leaf",
      ],
      [
        "foggy",
        "起雾",
        "Foggy",
        {
          imaginationStyle: 0.8,
          socialEnergy: -0.45,
          emotionalExpressiveness: -0.25,
        },
        "three pale horizontal mist bands",
      ],
      [
        "snowing",
        "下雪",
        "Snowing",
        { softnessWarmth: 0.6, pacePreference: -0.45, noveltySeeking: 0.25 },
        "small cloud with three distinct snowflakes",
      ],
      [
        "after-rain",
        "雨后放晴",
        "Clearing After Rain",
        {
          pressureResilience: 0.9,
          emotionalExpressiveness: 0.35,
          stabilityPreference: 0.3,
        },
        "sun peeking from behind a cloud with one raindrop",
      ],
      [
        "drizzle",
        "毛毛雨",
        "Drizzle",
        { softnessWarmth: 0.7, imaginationStyle: 0.55, pacePreference: -0.25 },
        "tiny pale cloud with fine short rain pixels",
      ],
      [
        "cool-clear",
        "凉爽大晴天",
        "Cool Clear Day",
        {
          planningDiscipline: 0.45,
          pressureResilience: 0.55,
          emotionalExpressiveness: 0.25,
        },
        "small crisp sun with one pale-blue breeze mark",
      ],
    ] as const
  ).map(([id, zh, en, signals, silhouette]) =>
    candidate({
      id: `weather-${id}`,
      category: "weather",
      labelZh: zh,
      labelEn: en,
      vibeZh: `${zh}和你的情绪节奏更对拍`,
      vibeEn: `${en} matches your emotional rhythm`,
      semanticTags: ["weather", "mood", "pace"],
      bias: { signals },
      visual: {
        visualKey: `weather-${id}`,
        silhouette,
        avoidBranding: ["weather-app proprietary icons"],
      },
    }),
  ),

  // ---------------------------------------------------------------------------
  // SEASON
  // ---------------------------------------------------------------------------
  ...(
    [
      [
        "spring",
        "春天",
        "Spring",
        {
          noveltySeeking: 0.55,
          softnessWarmth: 0.45,
          emotionalExpressiveness: 0.25,
        },
        "one fresh green sprout with two leaves",
      ],
      [
        "summer",
        "夏天",
        "Summer",
        {
          socialEnergy: 0.75,
          emotionalExpressiveness: 0.65,
          pacePreference: 0.45,
        },
        "bright sun plus one simple green leaf",
      ],
      [
        "autumn",
        "秋天",
        "Autumn",
        {
          stabilityPreference: 0.5,
          imaginationStyle: 0.45,
          pacePreference: -0.15,
        },
        "single orange-red maple-like leaf, generic botanical shape",
      ],
      [
        "winter",
        "冬天",
        "Winter",
        { independence: 0.45, socialEnergy: -0.45, structureNeed: 0.3 },
        "single geometric snowflake",
      ],
      [
        "early-summer",
        "初夏",
        "Early Summer",
        { softnessWarmth: 0.65, noveltySeeking: 0.45, socialEnergy: 0.25 },
        "small sun with fresh green leaf and one light flower",
      ],
      [
        "late-autumn",
        "深秋",
        "Late Autumn",
        { imaginationStyle: 0.65, socialEnergy: -0.35, pacePreference: -0.35 },
        "two muted orange-brown falling leaves",
      ],
      [
        "rainy-season",
        "梅雨季",
        "Rainy Season",
        {
          imaginationStyle: 0.75,
          softnessWarmth: 0.55,
          stabilityPreference: 0.15,
        },
        "small pale cloud with rain beside a green leaf",
      ],
      [
        "first-snow",
        "初雪时节",
        "First Snow",
        {
          softnessWarmth: 0.6,
          noveltySeeking: 0.4,
          emotionalExpressiveness: 0.15,
        },
        "one large snowflake with two tiny sparkle pixels",
      ],
    ] as const
  ).map(([id, zh, en, signals, silhouette]) =>
    candidate({
      id: `season-${id}`,
      category: "season",
      labelZh: zh,
      labelEn: en,
      vibeZh: `${zh}更像你舒服时的生活底色`,
      vibeEn: `${en} feels closer to your preferred background rhythm`,
      semanticTags: ["season", "mood", "rhythm"],
      bias: { signals },
      visual: {
        visualKey: `season-${id}`,
        silhouette,
        avoidBranding: ["commercial seasonal icons"],
      },
    }),
  ),
];

export const FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY =
  FAVORITE_EIGHT_CANDIDATES.reduce(
    (acc, item) => {
      (acc[item.category] ??= []).push(item);
      return acc;
    },
    {} as Record<FavoriteEightCategory, FavoriteEightCandidate[]>,
  );

export function getFavoriteEightCandidates(
  category: FavoriteEightCategory,
): FavoriteEightCandidate[] {
  return FAVORITE_EIGHT_CANDIDATES_BY_CATEGORY[category] ?? [];
}

export function getFavoriteEightCategoryDefinition(
  category: FavoriteEightCategory,
): FavoriteEightCategoryDefinition {
  const definition = FAVORITE_EIGHT_CATEGORY_DEFINITIONS.find(
    (item) => item.category === category,
  );

  if (!definition) {
    throw new Error(`Missing Favorite Eight category definition: ${category}`);
  }

  return definition;
}
