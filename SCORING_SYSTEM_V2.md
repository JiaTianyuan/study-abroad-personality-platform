# 81-Type Binary Scoring System

## Status and boundary

This document is the single approved scoring specification. The breaking
scoring-rules version is `binary-scoring-81-v1`, paired with type-system version
`v3.0.0`. It supersedes the 256-type `binary-scoring-v1` model as well as the
historical four-option, Quick-20, Deep-50, and weighted models.

The engine routes answers to one of 81 fixed entertainment results. It is not a
scientifically validated personality model, psychological diagnosis, clinical
instrument, ability measure, or estimate of a "true" personality. Observable
behavior drives scoring; entertainment copy and sharing treatments never
participate in type-code calculation.

The fixed bilingual Quick Release Candidate is version `quick-81-v1-rc.1`. It
contains 24 questions that passed structural validation and controlled
editorial review, but it is not the final production release. Questions are
fixed versioned content and are never generated at runtime. The 36-question
Advanced candidate bank is version `advanced-81-v1-candidate.2`; it uses the
existing internal `deep` scoring mode and is authored separately from its
future UI. Scoring tests continue to use programmatic fixtures where
user-facing content is not under test.

`quick-81-v1-rc.3` is a separate user-facing copy candidate. It preserves every
RC1 question ID, dimension, Style Pair, direction, discrimination flag, and
tie-break field, but presents each comparison as a short prompt plus explicit A
and B behavioral options. Its adapter maps A to the existing `yes` path and B
to the existing `no` path. RC1 remains unchanged and recoverable; RC3 and the
Advanced candidate 2 do not change this scoring specification. Their editorial
contract is documented in `ASSESSMENT_QUESTION_BANK_V1.md`.

## Type-code contract

The four positions and canonical Style order are:

1. Exploration: `N` Navigator, `B` Browser, `D` Diver
2. Task and planning: `W` Coordinator, `X` Streamliner, `Z` Pacer
3. Social connection: `G` Gatherer, `K` Kindler, `L` Responder
4. Uncertainty response: `C` Clarifier, `R` Rerouter, `U` Stabilizer

The code pattern is `[NBD][WXZ][GKL][CRU]`, producing exactly 81 valid codes.
Old 256-type codes are invalid under `v3.0.0`. Runtime code must not infer or
invent a conversion. Historical data, if retained, preserves its original
type-system and scoring versions.

## Fixed question-writing contract

Every formal question is pre-authored, reviewed, fixed within a versioned bank,
and selected by stable content key. Question wording is never generated,
paraphrased, or direction-swapped at runtime.

Each localized comparison must:

- present one concrete scenario and one same-dimension comparison;
- use plain international English and independently edited Simplified Chinese;
- make the first and second behaviors explicit, neutral, and independently
  readable in the active presentation;
- keep both behaviors plausible and free from moral or ability ranking;
- avoid psychological jargon, identity labels, absolutes, double negatives,
  translation-resistant idioms, and unnecessary background sentences.

English targets 14–22 words with a hard maximum of 28. Simplified Chinese
targets 22–36 characters with a hard maximum of 44. At the approved default
questionnaire typography on a 390px screen, copy targets two to three lines and
has a hard maximum of four; accessibility enlargement must reflow without
clipping.

## Binary answer contract

- Every scoring question measures exactly one approved dimension.
- Every question compares two different Styles in that same dimension.
- `Yes / 是` means the first behavior and awards one point to `yesStyleId`.
- `No / 否` means the second behavior and awards one point to `noStyleId`.
- No never means no score, uncertain, neither behavior, or a bare rejection of
  the first behavior.
- Every valid answer awards exactly one point to exactly one Style.
- Quick and Deep use the same one-point rule.
- Negative, cross-dimension, multi-Style, caller-weighted, random, and
  runtime-reversed scoring are invalid.
- Every question requires one valid `yes` or `no` answer.
- Pair order, scenario, answer direction, high-discrimination status, and
  designated-pair status are fixed, versioned data.

## Approved Style Pairs

Pair order is canonical and used by deterministic tie resolution.

| Order | Exploration | Task/planning | Social connection | Uncertainty response |
| ---: | --- | --- | --- | --- |
| 1 | N–B | W–X | G–K | C–R |
| 2 | N–D | W–Z | G–L | C–U |
| 3 | B–D | X–Z | K–L | R–U |

## Quick Test

- Exactly 24 questions: six per dimension.
- Every dimension contains each of its three unordered Pairs twice in distinct
  scenarios.
- The two questions for each Pair reverse their Yes/No mappings.
- Every Style participates in four questions and maps to Yes twice and No twice.
- Every Pair has exactly one high-discrimination question.
- Every Pair has exactly one designated Pair question, distinct from its
  high-discrimination question.

The three high-discrimination questions per dimension form a balanced direction
cycle. Every Style appears twice in that subset, once as Yes and once as No.

## Deep Test

- Exactly 36 questions: nine per dimension.
- Every dimension contains each of its three unordered Pairs three times in
  distinct scenarios.
- Each Pair uses a fixed 2/1 direction orientation: one Style maps to Yes twice
  and No once, while the other maps to Yes once and No twice.
- Extra-Yes direction forms a balanced cycle across the three Pairs, so every
  Style participates in six questions and maps to Yes three times and No three
  times.
- Every Pair has exactly one high-discrimination question.
- Every Pair has exactly one designated Pair question, distinct from its
  high-discrimination question.

As in Quick, the three high-discrimination questions per dimension give every
Style two appearances, once as Yes and once as No. Fixed direction is authored
bank data and never changes at runtime.

High-discrimination metadata never changes normal points. It supplies only a
subtotal during tie resolution.

## Deterministic tie resolution

Each dimension resolves independently in this fixed order:

1. `total-score`
2. `head-to-head`
3. `high-discrimination`
4. `designated-pair-question`
5. `style-order`

### Total score

Keep only the Style or Styles with the highest dimension total.

### Head-to-head

For two tied Styles, Quick combines their two comparisons: 2–0 resolves the
tie, while 1–1 does not. Deep combines three comparisons, producing a 3–0 or
2–1 majority.

For three tied Styles, count only points earned in questions whose two Styles
remain candidates. Keep the highest internal mini-league total. A
non-transitive cycle is valid evidence, not an error; unresolved candidates
continue to the next layer.

### High-discrimination

Compare the remaining candidates' actual high-discrimination subtotals and keep
the highest.

### Designated Pair question

Inspect designated Pair questions in canonical Pair order. Use a question only
when both Styles in its Pair remain candidates. Eliminate the Style that lost
that actual question, then continue until one candidate remains or all relevant
Pairs have been checked. A Style outside a Pair is never treated as scoring zero
and cannot be eliminated by that Pair.

The designated question is different from the high-discrimination question for
the same Pair, preserving independent evidence across tie layers.

### Stable Style order

If necessary, select the first remaining Style in approved order:

- exploration: N → B → D
- task/planning: W → X → Z
- social connection: G → K → L
- uncertainty response: C → R → U

Stable order guarantees reproducibility only. It is not better or more
accurate.

Results record total and high-discrimination scores, Pair-level head-to-head
scores, candidate changes at every tie layer, cycle detection, the final tie
level, and any deciding Pair and question IDs.

## Response-quality hints

The domain engine reports:

- all answers are Yes;
- all answers are No;
- a same-answer run reaches eight consecutive answers.

These are neutral quality hints, not personality or mental-health judgments.
They never invalidate answers, change points, change a type code, or force a
retest. Timing checks belong to a future UI or analytics layer.

## Validation and errors

Validation returns all discovered issues without mutating input. It checks bank
version, counts, modes, unique question IDs, dimension and Style ownership,
canonical Pair keys and order, Pair occurrence counts, distinct scenarios,
Style exposure, fixed direction balance, balanced high-discrimination evidence,
one designated question per Pair, and separation of the two tie-evidence roles.

Scoring rejects an invalid bank, missing or duplicate answers, unknown question
IDs, invalid binary values, and response-mode mismatch. It never silently
ignores malformed data.

Successful output includes type-system, scoring-rules, and question-bank
versions; mode; final four-letter code; per-dimension evidence and tie trace;
scored question count; and response-quality flags.

The same valid bank version and answers always produce the same result. Scoring
uses no React, Next.js, browser API, database SDK, random value, or runtime
answer-direction swap.
