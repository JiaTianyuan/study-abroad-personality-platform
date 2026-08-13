import {
  FAVORITE_EIGHT_CATEGORY_DEFINITIONS,
  FAVORITE_EIGHT_CATALOG_VERSION,
  getFavoriteEightCandidates,
} from "./favorite-eight-catalog";
import {
  FAVORITE_EIGHT_EXPLANATION_VERSION,
  renderFavoriteEightExplanation,
} from "./favorite-eight-explanations";
import {
  FAVORITE_EIGHT_SIGNAL_VERSION,
  deriveFavoriteEightSignals,
  getStrongestFavoriteEightSignals,
  roundFavoriteEightSignalsForPersistence,
} from "./favorite-eight-signals";
import {
  FAVORITE_EIGHT_VERSION,
  type FavoriteEightCandidate,
  type FavoriteEightExplanationStyle,
  type FavoriteEightGenerationInput,
  type FavoriteEightItemResult,
  type FavoriteEightProfile,
  type FavoriteEightSignalKey,
  type FavoriteEightSignals,
} from "./favorite-eight-types";
import { isPersonalityTypeCode } from "../../domain/type-system";
import { FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE } from "./question-signal-adapter";

const STYLES: FavoriteEightExplanationStyle[] = [
  "verdict",
  "gentleRoast",
  "observation",
  "contrast",
  "metaphor",
  "evidence",
  "exaggeration",
  "warmSummary",
];

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/**
 * Tiny deterministic hash. This is NOT cryptography.
 * It is used only for stable tie-breaking and copy-style rotation.
 *
 * Security must continue to rely on the project's existing server-side
 * owner-binding secret / HMAC mechanisms, not on this hash.
 */
function stableHash(input: string): number {
  let hash = 2166136261;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function stableUnitFloat(input: string): number {
  return stableHash(input) / 0xffffffff;
}

function scoreSignalBias(
  candidate: FavoriteEightCandidate,
  signals: FavoriteEightSignals,
): number {
  const entries = Object.entries(candidate.bias.signals ?? {}) as Array<
    [FavoriteEightSignalKey, number]
  >;

  if (entries.length === 0) {
    return 0;
  }

  let total = 0;
  let totalWeight = 0;

  for (const [key, desired] of entries) {
    /**
     * Convert 0..1 signal to -1..1.
     * High signal -> positive.
     * Low signal  -> negative.
     */
    const actual = signals[key] * 2 - 1;
    const magnitude = Math.abs(desired);
    const desiredDirection = desired >= 0 ? 1 : -1;

    total += actual * desiredDirection * magnitude;
    totalWeight += magnitude;
  }

  return totalWeight === 0 ? 0 : total / totalWeight;
}

function scoreTypeBias(
  candidate: FavoriteEightCandidate,
  typeCode: string,
): number {
  const affinities = candidate.bias.typeLetters ?? {};
  let score = 0;

  for (const letter of typeCode.toUpperCase()) {
    score += affinities[letter] ?? 0;
  }

  const typeSignalPrior = Object.fromEntries(
    Object.values(FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE)
      .flat()
      .map(({ signal }) => [signal, 0]),
  ) as Record<FavoriteEightSignalKey, number>;
  for (const letter of typeCode.toUpperCase()) {
    const contributions = FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE[
      letter as keyof typeof FAVORITE_EIGHT_SIGNAL_CONTRIBUTIONS_BY_STYLE
    ];
    for (const { signal, delta } of contributions ?? []) {
      typeSignalPrior[signal] += delta;
    }
  }
  score += scoreDirectionalBias(candidate, typeSignalPrior);

  return clamp(score, -1, 1);
}

const STATE_SIGNAL_PRIORS: Readonly<Record<string, Partial<FavoriteEightSignals>>> = {
  "pre-abroad": { noveltySeeking: 0.2, planningDiscipline: 0.25 },
  "in-abroad": { noveltySeeking: 0.2, pressureResilience: 0.2 },
  "post-abroad": { stabilityPreference: 0.25, independence: 0.2 },
  "academics-coursework": { planningDiscipline: 0.3, structureNeed: 0.25 },
  "applications-admissions": { planningDiscipline: 0.35, structureNeed: 0.3 },
  "logistics-settling": { planningDiscipline: 0.3, stabilityPreference: 0.2 },
  "language-communication": { noveltySeeking: 0.2, emotionalExpressiveness: 0.25 },
  "social-belonging": { socialEnergy: 0.35, softnessWarmth: 0.3 },
  "career-next-step": { independence: 0.3, planningDiscipline: 0.25 },
  preparing: { planningDiscipline: 0.45, structureNeed: 0.35 },
  active: { pacePreference: 0.4, pressureResilience: 0.25 },
  waiting: { pacePreference: -0.4, stabilityPreference: 0.3 },
  transitioning: { noveltySeeking: 0.35, stabilityPreference: -0.3 },
};

function scoreDirectionalBias(
  candidate: FavoriteEightCandidate,
  prior: Partial<FavoriteEightSignals>,
): number {
  const entries = Object.entries(candidate.bias.signals ?? {}) as Array<
    [FavoriteEightSignalKey, number]
  >;
  let total = 0;
  let totalWeight = 0;
  for (const [signal, desired] of entries) {
    const magnitude = Math.abs(desired);
    total += (prior[signal] ?? 0) * Math.sign(desired) * magnitude;
    totalWeight += magnitude;
  }
  return totalWeight === 0 ? 0 : total / totalWeight;
}

function scoreStateBias(
  candidate: FavoriteEightCandidate,
  stateTags: readonly string[],
): number {
  const affinities = candidate.bias.stateTags ?? {};
  const direct = stateTags.reduce((sum, tag) => sum + (affinities[tag] ?? 0), 0);
  const prior = stateTags.reduce<Partial<FavoriteEightSignals>>((aggregate, tag) => {
    for (const [signal, value] of Object.entries(STATE_SIGNAL_PRIORS[tag] ?? {})) {
      const key = signal as FavoriteEightSignalKey;
      aggregate[key] = (aggregate[key] ?? 0) + (value ?? 0);
    }
    return aggregate;
  }, {});
  return clamp(direct + scoreDirectionalBias(candidate, prior), -1, 1);
}

function pickStyle(
  seed: string,
  category: string,
  index: number,
): FavoriteEightExplanationStyle {
  /**
   * Offset by index so one profile cannot accidentally use one style 8 times.
   */
  const base = stableHash(`${seed}|style|${category}`) % STYLES.length;
  return STYLES[(base + index * 3) % STYLES.length];
}

function selectCandidate(params: {
  candidates: FavoriteEightCandidate[];
  signals: FavoriteEightSignals;
  typeCode: string;
  stateTags: readonly string[];
  stableSeed: string;
  signalWeight: number;
  typeWeight: number;
  stateWeight: number;
}): { candidate: FavoriteEightCandidate; score: number } {
  const ranked = params.candidates
    .map((candidate) => {
      const signalScore = scoreSignalBias(candidate, params.signals);
      const typeScore = scoreTypeBias(candidate, params.typeCode);
      const stateScore = scoreStateBias(candidate, params.stateTags);

      /**
       * Tiny deterministic tie-breaker.
       * It is intentionally too small to overpower semantic matching.
       */
      const tieBreaker =
        (stableUnitFloat(
          `${params.stableSeed}|${candidate.category}|${candidate.id}`,
        ) -
          0.5) *
        0.04;

      const score =
        signalScore * params.signalWeight +
        typeScore * params.typeWeight +
        stateScore * params.stateWeight +
        tieBreaker;

      return { candidate, score };
    })
    .sort((a, b) => {
      if (Math.abs(b.score - a.score) > 1e-9) {
        return b.score - a.score;
      }

      return a.candidate.id.localeCompare(b.candidate.id);
    });

  const winner = ranked[0];

  if (!winner) {
    throw new Error("Favorite Eight candidate pool is empty.");
  }

  return winner;
}

function primaryReasonSignals(
  candidate: FavoriteEightCandidate,
  signals: FavoriteEightSignals,
  limit = 2,
): FavoriteEightSignalKey[] {
  return (
    Object.entries(candidate.bias.signals ?? {}) as Array<
      [FavoriteEightSignalKey, number]
    >
  )
    .map(([key, desired]) => {
      const actual = signals[key] * 2 - 1;
      const direction = desired >= 0 ? 1 : -1;

      return {
        key,
        match: actual * direction * Math.abs(desired),
      };
    })
    .sort((a, b) => b.match - a.match)
    .slice(0, limit)
    .map((item) => item.key);
}

/**
 * Main pure generator.
 *
 * IMPORTANT:
 * - Call only after the canonical scorer has produced the final type.
 * - Build signalObservations from canonical answer evidence in-memory.
 * - Do not persist raw answers.
 * - Persist either the returned FavoriteEightProfile or only its `items`.
 */
export function generateFavoriteEightProfile(
  input: FavoriteEightGenerationInput,
): FavoriteEightProfile {
  if (!isPersonalityTypeCode(input.typeCode)) {
    throw new Error("Favorite Eight requires a valid 4-letter type code.");
  }

  if (!input.stableSeed) {
    throw new Error("Favorite Eight requires a stable seed.");
  }

  const signals = deriveFavoriteEightSignals(input.signalObservations);
  const strongestSignals = getStrongestFavoriteEightSignals(signals, 4);
  const stateTags = input.stateTags ?? [];

  const items: FavoriteEightItemResult[] =
    FAVORITE_EIGHT_CATEGORY_DEFINITIONS.map((definition, index) => {
      const candidates = getFavoriteEightCandidates(definition.category);

      const { candidate, score } = selectCandidate({
        candidates,
        signals,
        typeCode: input.typeCode,
        stateTags,
        stableSeed: input.stableSeed,
        signalWeight: definition.signalWeight,
        typeWeight: definition.typeWeight,
        stateWeight: definition.stateWeight,
      });

      const style = pickStyle(
        input.stableSeed,
        definition.category,
        index,
      );

      const explanation = renderFavoriteEightExplanation({
        category: definition.category,
        candidate,
        signals,
        typeCode: input.typeCode,
        mode: input.mode,
        stateTags,
        strongestSignals,
        style,
      });

      return {
        category: definition.category,
        position: definition.position,
        candidateId: candidate.id,
        labelZh: candidate.labelZh,
        labelEn: candidate.labelEn,
        visualKey: candidate.visual.visualKey,
        explanationZh: explanation.zh,
        explanationEn: explanation.en,
        reason: {
          primarySignals: primaryReasonSignals(candidate, signals),
          selectionScore: Number(clamp(score, -9, 9).toFixed(4)),
        },
      };
    });

  if (items.length !== 8) {
    throw new Error(
      `Favorite Eight invariant failed: expected 8 items, got ${items.length}.`,
    );
  }

  if (new Set(items.map((item) => item.category)).size !== 8) {
    throw new Error("Favorite Eight invariant failed: duplicate category.");
  }

  return {
    version: FAVORITE_EIGHT_VERSION,
    items,
    derivedSignals: roundFavoriteEightSignalsForPersistence(signals),
    metadata: {
      mode: input.mode,
      typeCode: input.typeCode.toUpperCase(),
      signalVersion: FAVORITE_EIGHT_SIGNAL_VERSION,
      catalogVersion: FAVORITE_EIGHT_CATALOG_VERSION,
      explanationVersion: FAVORITE_EIGHT_EXPLANATION_VERSION,
    },
  };
}

/** Remove DEV selection diagnostics before persistence or authorized delivery. */
export function withoutFavoriteEightDebugReasons(
  profile: FavoriteEightProfile,
): FavoriteEightProfile {
  return {
    ...profile,
    items: profile.items.map((item) => ({
      category: item.category,
      position: item.position,
      candidateId: item.candidateId,
      labelZh: item.labelZh,
      labelEn: item.labelEn,
      visualKey: item.visualKey,
      explanationZh: item.explanationZh,
      explanationEn: item.explanationEn,
    })),
  };
}
