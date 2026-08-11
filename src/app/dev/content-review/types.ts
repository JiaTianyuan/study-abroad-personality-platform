export const REVIEW_STATUSES = [
  "UNREVIEWED",
  "PASS",
  "NEEDS COPY REVIEW",
  "NEEDS ART REVIEW",
  "NEEDS BOTH",
] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export type ReviewLocalizedText = Readonly<{ zhCN: string; en: string }>;

export type ReviewAsset = Readonly<{
  src: string;
  repositoryPath: string;
  status: string;
  exists: boolean;
}>;

export type ReviewPresentationAssets = Readonly<{
  presentation: "masculine" | "feminine";
  portrait: ReviewAsset;
  perlerPng: ReviewAsset;
  perlerPrintablePng: ReviewAsset;
  perlerJson: ReviewAsset & Readonly<{
    grid: string;
    totalBeads: number;
    backgroundBeadCount: number;
    nonBackgroundBeadCount: number;
    legend: readonly Readonly<{ mardCode: string; hex: string; beadCount: number }>[];
  }>;
}>;

export type ReviewContentItem = Readonly<{
  heading: ReviewLocalizedText;
  body: ReviewLocalizedText;
}>;

export type ReviewPersonality = Readonly<{
  code: string;
  name: ReviewLocalizedText;
  version: string;
  editorialStatus: string;
  identity: Readonly<{
    tagline: ReviewLocalizedText;
    description: ReviewLocalizedText;
  }>;
  fourStyleInteraction: readonly (ReviewContentItem & Readonly<{ letter: string }>)[];
  familiarScenes: readonly ReviewContentItem[];
  superpower: Readonly<{
    heading: ReviewLocalizedText;
    intro: ReviewLocalizedText;
    items: readonly (ReviewContentItem & Readonly<{ finePrint: ReviewLocalizedText }>)[];
  }>;
  dayInLife: Readonly<{
    heading: ReviewLocalizedText;
    moments: readonly (ReviewContentItem & Readonly<{ daypart: string }>)[];
  }>;
  semanticElements: readonly string[];
  assets: readonly ReviewPresentationAssets[];
  issues: readonly string[];
}>;
