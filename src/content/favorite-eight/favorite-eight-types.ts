/**
 * ROAMTYPE — Favorite Eight / 本命八大件
 *
 * Draft contract for post-launch integration.
 *
 * Design goals:
 * - The center portrait remains the existing approved ROAMTYPE portrait.
 * - Exactly eight surrounding objects are selected deterministically.
 * - Selection is derived from canonical scoring evidence + final type vibe.
 * - Raw answers MUST NOT be persisted in FavoriteEightProfile.
 * - The same Result Session must always resolve to the same eight items.
 * - Public UI may render the eight objects without text; explanations live in
 *   the result details / legend area.
 */

export const FAVORITE_EIGHT_VERSION = "favorite-eight-v1" as const;

export const FAVORITE_EIGHT_CATEGORIES = [
  "fruit",
  "drink",
  "punctuation",
  "animal",
  "flower",
  "wakeUpTime",
  "weather",
  "season",
] as const;

export type FavoriteEightCategory = (typeof FAVORITE_EIGHT_CATEGORIES)[number];

export const FAVORITE_EIGHT_POSITIONS = [
  "topLeft",
  "topCenter",
  "topRight",
  "middleLeft",
  "middleRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
] as const;

export type FavoriteEightPosition = (typeof FAVORITE_EIGHT_POSITIONS)[number];

export const FAVORITE_EIGHT_SIGNAL_KEYS = [
  "socialEnergy",
  "noveltySeeking",
  "planningDiscipline",
  "emotionalExpressiveness",
  "stabilityPreference",
  "imaginationStyle",
  "softnessWarmth",
  "pressureResilience",
  "independence",
  "pacePreference",
  "riskTolerance",
  "structureNeed",
] as const;

export type FavoriteEightSignalKey =
  (typeof FAVORITE_EIGHT_SIGNAL_KEYS)[number];

/**
 * Every signal is normalized to 0..1.
 *
 * Suggested interpretation:
 * 0.00 = very low evidence
 * 0.50 = neutral / mixed
 * 1.00 = very high evidence
 */
export type FavoriteEightSignals = Record<FavoriteEightSignalKey, number>;

export interface FavoriteEightSignalObservation {
  /**
   * Stable canonical source identifier, e.g. canonical question id.
   * This may be used transiently while scoring, but should not be persisted
   * inside the public FavoriteEightProfile.
   */
  sourceId: string;
  signal: FavoriteEightSignalKey;

  /**
   * Contribution in the range -1..1.
   * Positive pushes the normalized signal higher; negative pushes it lower.
   */
  delta: number;

  /**
   * Optional confidence/weight in the range 0..1.
   * Default = 1.
   */
  weight?: number;
}

export interface FavoriteEightCandidateBias {
  /**
   * Desired direction for a signal.
   * Positive = this candidate likes a HIGH signal.
   * Negative = this candidate likes a LOW signal.
   * Magnitude indicates importance.
   *
   * Example:
   * planningDiscipline: 1.1  -> favors planners
   * structureNeed: -0.8      -> favors low structure need
   */
  signals?: Partial<Record<FavoriteEightSignalKey, number>>;

  /**
   * Optional additive affinity for final type letters.
   * Keep these small: the user's answer-derived signals should dominate.
   *
   * Example:
   * { N: 0.10, W: 0.05, G: 0.10, C: -0.02 }
   */
  typeLetters?: Partial<Record<string, number>>;

  /**
   * Optional affinity for Study Abroad State taxonomy values.
   * These should map to the project's existing state identifiers.
   */
  stateTags?: Record<string, number>;
}

export interface FavoriteEightVisualSpec {
  /**
   * Stable key used by the asset layer.
   * Do not embed a filename/path here if the project already has a manifest.
   */
  visualKey: string;

  /**
   * Short visual brief for future asset production.
   * The final production system should map visualKey -> approved pixel asset.
   */
  silhouette: string;

  /**
   * Helps avoid brand/IP confusion.
   */
  avoidBranding?: string[];

  /**
   * Optional simple palette guidance, not a hard requirement.
   */
  paletteHint?: string[];
}

export interface FavoriteEightCandidate {
  id: string;
  category: FavoriteEightCategory;
  labelZh: string;
  labelEn: string;

  /**
   * A short, human-readable semantic summary used only for authoring/debugging.
   */
  vibeZh: string;
  vibeEn: string;
  /** Item-specific authored cue used by the public explanation copy. */
  explanationCueZh: string;
  explanationCueEn: string;

  semanticTags: string[];
  bias: FavoriteEightCandidateBias;
  visual: FavoriteEightVisualSpec;
}

export type FavoriteEightExplanationStyle =
  | "verdict"
  | "gentleRoast"
  | "observation"
  | "contrast"
  | "metaphor"
  | "evidence"
  | "exaggeration"
  | "warmSummary";

export interface FavoriteEightExplanationContext {
  category: FavoriteEightCategory;
  candidate: FavoriteEightCandidate;
  signals: FavoriteEightSignals;
  typeCode: string;
  mode: "quick" | "advanced";
  stateTags: readonly string[];

  /**
   * A few strongest signals, sorted by absolute distance from neutral (0.5).
   * Used to make explanations feel grounded rather than random.
   */
  strongestSignals: Array<{
    key: FavoriteEightSignalKey;
    value: number;
    direction: "high" | "low";
  }>;

  style: FavoriteEightExplanationStyle;
}

export interface FavoriteEightItemResult {
  category: FavoriteEightCategory;
  position: FavoriteEightPosition;
  candidateId: string;
  labelZh: string;
  labelEn: string;
  visualKey: string;
  explanationZh: string;
  explanationEn: string;

  /**
   * Debug-only reason summary. Keep out of public payload if desired.
   * This is derived, not raw answer content.
   */
  reason?: {
    primarySignals: FavoriteEightSignalKey[];
    selectionScore: number;
  };
}

export interface FavoriteEightProfile {
  version: typeof FAVORITE_EIGHT_VERSION;
  items: readonly FavoriteEightItemResult[];

  /**
   * These are normalized, irreversible aggregate traits.
   * If privacy requirements are stricter, persist only a coarse/rounded form
   * or omit them and persist only the selected eight items.
   */
  derivedSignals: FavoriteEightSignals;

  /**
   * Stable identifiers only. Never store raw answers here.
   */
  metadata: {
    mode: "quick" | "advanced";
    typeCode: string;
    signalVersion: "favorite-eight-signals-v1";
    catalogVersion: "favorite-eight-catalog-v1";
    explanationVersion: "favorite-eight-copy-v2";
  };
}

export interface FavoriteEightGenerationInput {
  mode: "quick" | "advanced";
  typeCode: string;

  /**
   * Stable non-secret seed. Recommended source:
   * server-side evidence digest OR a hash derived from the Result Session.
   * Do not expose the digest publicly.
   */
  stableSeed: string;

  /**
   * Derived from canonical scoring evidence in-memory.
   * This layer must never require storing raw answers.
   */
  signalObservations: readonly FavoriteEightSignalObservation[];

  /**
   * Existing Study Abroad State tags/ids.
   * Keep this bounded and non-sensitive.
   */
  stateTags?: readonly string[];
}

export interface FavoriteEightCategoryDefinition {
  category: FavoriteEightCategory;
  position: FavoriteEightPosition;
  labelZh: string;
  labelEn: string;

  /**
   * Relative importance of answer-derived signals vs type vibe.
   * Recommended: signalWeight > typeWeight.
   */
  signalWeight: number;
  typeWeight: number;
  stateWeight: number;
}
