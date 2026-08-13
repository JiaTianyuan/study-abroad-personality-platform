import {
  FAVORITE_EIGHT_SIGNAL_KEYS,
  type FavoriteEightSignalKey,
  type FavoriteEightSignalObservation,
  type FavoriteEightSignals,
} from "./favorite-eight-types";

export const FAVORITE_EIGHT_SIGNAL_VERSION =
  "favorite-eight-signals-v1" as const;

const clamp01 = (value: number): number =>
  Math.max(0, Math.min(1, value));

export const neutralFavoriteEightSignals = (): FavoriteEightSignals =>
  Object.fromEntries(
    FAVORITE_EIGHT_SIGNAL_KEYS.map((key) => [key, 0.5]),
  ) as FavoriteEightSignals;

/**
 * Convert transient canonical evidence contributions into normalized 0..1
 * aggregate signals.
 *
 * IMPORTANT INTEGRATION RULE:
 * The caller must build FavoriteEightSignalObservation[] from the project's
 * actual canonical scoring/question metadata.
 *
 * DO NOT infer signal direction by NLP-reading question text.
 * DO NOT duplicate the personality scorer.
 *
 * Each canonical question should have an explicit, reviewed mapping such as:
 *
 * {
 *   questionId: "quick-q01",
 *   yes: [
 *     { signal: "planningDiscipline", delta: +0.7 },
 *     { signal: "structureNeed", delta: +0.4 },
 *   ],
 *   no: [
 *     { signal: "planningDiscipline", delta: -0.4 },
 *   ],
 * }
 *
 * That adapter belongs next to the canonical question-bank/domain layer so
 * future question edits cannot silently desynchronize this feature.
 */
export function deriveFavoriteEightSignals(
  observations: readonly FavoriteEightSignalObservation[],
): FavoriteEightSignals {
  const totals = new Map<
    FavoriteEightSignalKey,
    { weightedDelta: number; weight: number }
  >();

  for (const key of FAVORITE_EIGHT_SIGNAL_KEYS) {
    totals.set(key, { weightedDelta: 0, weight: 0 });
  }

  for (const observation of observations) {
    const weight = clamp01(observation.weight ?? 1);
    const delta = Math.max(-1, Math.min(1, observation.delta));
    const bucket = totals.get(observation.signal);

    if (!bucket || weight === 0) {
      continue;
    }

    bucket.weightedDelta += delta * weight;
    bucket.weight += weight;
  }

  const signals = neutralFavoriteEightSignals();

  for (const key of FAVORITE_EIGHT_SIGNAL_KEYS) {
    const bucket = totals.get(key);
    if (!bucket || bucket.weight === 0) {
      signals[key] = 0.5;
      continue;
    }

    // Weighted mean is -1..1; map to 0..1.
    const mean = bucket.weightedDelta / bucket.weight;
    signals[key] = clamp01((mean + 1) / 2);
  }

  return signals;
}

/**
 * Strongest non-neutral traits used for grounded copy.
 * Example:
 * 0.91 planningDiscipline -> high
 * 0.14 socialEnergy      -> low
 */
export function getStrongestFavoriteEightSignals(
  signals: FavoriteEightSignals,
  limit = 4,
): Array<{
  key: FavoriteEightSignalKey;
  value: number;
  direction: "high" | "low";
}> {
  return FAVORITE_EIGHT_SIGNAL_KEYS.map((key) => ({
    key,
    value: signals[key],
    direction: signals[key] >= 0.5 ? ("high" as const) : ("low" as const),
    distance: Math.abs(signals[key] - 0.5),
  }))
    .sort((a, b) => b.distance - a.distance)
    .slice(0, limit)
    .map(({ key, value, direction }) => ({ key, value, direction }));
}

/**
 * Keep persistence coarse enough that it cannot act like an answer replay log.
 * The server may persist only the final selected items instead.
 */
export function roundFavoriteEightSignalsForPersistence(
  signals: FavoriteEightSignals,
): FavoriteEightSignals {
  return Object.fromEntries(
    FAVORITE_EIGHT_SIGNAL_KEYS.map((key) => [
      key,
      Math.round(signals[key] * 20) / 20, // 0.05 steps
    ]),
  ) as FavoriteEightSignals;
}
