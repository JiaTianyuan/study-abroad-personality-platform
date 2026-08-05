# V2 Binary Scoring System

## Status and boundary

This document is the single approved scoring specification. The breaking
scoring-rules version is `binary-scoring-v1`. It supersedes the historical
four-option, Quick-20, Deep-50, and Deep primary/secondary weighted model.

The engine routes answers to one of 256 fixed entertainment results. It is not
a scientifically validated personality model, psychological diagnosis,
clinical instrument, ability measure, or estimate of a "true" personality.
Candidate A observable behavior drives scoring. Candidate B inner-monologue
writing and Candidate C sharing treatments never participate in scoring.

No formal 24-question Quick or 48-question Deep bank has been authored yet.
Automated tests use programmatic fixtures without user-facing question copy.

## Binary answer contract

- Every scoring question measures exactly one approved V2 dimension.
- Every question compares two different Styles in that same dimension.
- The localized question body must state both behaviors at the same decision
  point.
- `Yes / 是` means the first behavior and awards exactly one point to
  `yesStyleId`.
- `No / 否` means the second behavior and awards exactly one point to
  `noStyleId`.
- No never means no score, uncertain, neither behavior, or a bare rejection of
  the first behavior.
- Every valid answer awards exactly one point to exactly one Style.
- Quick and Deep use the same one-point rule.
- Negative, cross-dimension, multi-Style, primary/secondary, caller-weighted,
  random, and runtime-reversed scoring are invalid.
- Every question requires one valid `yes` or `no` answer.
- Question-bank Pair order and answer direction are fixed, versioned data.

## Approved Style Pairs

Pair order is canonical and used by deterministic tie resolution.

| Order | Exploration | Task/planning | Social connection | Uncertainty response |
| ---: | --- | --- | --- | --- |
| 1 | A–B | W–X | G–H | M–R |
| 2 | A–C | W–Y | G–K | M–U |
| 3 | A–D | W–Z | G–L | M–V |
| 4 | B–C | X–Y | H–K | R–U |
| 5 | B–D | X–Z | H–L | R–V |
| 6 | C–D | Y–Z | K–L | U–V |

## Quick Test

- Exactly 24 questions: six per dimension.
- Every dimension contains each of its six unordered Style Pairs once.
- Every Style participates in exactly three questions.
- Every Style has a 2/1 or 1/2 Yes/No mapping split.
- In each dimension two Styles receive the 2-Yes/1-No split and two receive
  1-Yes/2-No.
- Extra-Yes exposure rotates across dimensions. Across the four ordinal Style
  positions, each receives extra-Yes exposure in exactly two dimensions.
- Every Pair's sole question is its designated Pair tie-break question.

Quick has exactly four high-discrimination questions per dimension. Within
that subset every Style participates exactly twice.

## Deep Test

- Exactly 48 questions: twelve per dimension.
- Every unordered Style Pair appears in two different scenarios.
- The two questions for a Pair reverse their Yes/No mappings.
- Every Style participates in exactly six questions and maps to Yes three times
  and No three times.
- Exactly one question per Pair is designated as that Pair's tie-break
  evidence.

Deep has exactly six high-discrimination questions per dimension. Exactly one
of the two questions for every Pair is high-discrimination, so every Style
participates in exactly three high-discrimination questions.

High-discrimination metadata never changes normal points. It only supplies a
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

For two tied Styles, Quick uses their sole direct comparison. Deep combines
their two comparisons: a 2–0 result resolves the tie; a 1–1 split does not.

For three or four tied Styles, count only points earned in questions whose two
Styles are both among the tied candidates. Keep the highest internal
mini-league total. A non-transitive cycle such as A beating B, B beating C, and
C beating A is valid evidence, not an error; unresolved candidates continue.

### High-discrimination

Compare the remaining candidates' actual high-discrimination subtotals and
keep the highest.

### Designated Pair question

Inspect designated Pair questions in canonical Pair order. Use a question only
when both Styles in its Pair remain candidates. Eliminate the Style that lost
that actual question, then continue in the same fixed order until one candidate
remains or all relevant Pairs have been checked. A Style not present in a Pair
is never treated as scoring zero and cannot be eliminated by that Pair.

### Stable Style order

If necessary, select the first remaining Style in approved order:

- exploration: A → B → C → D
- task/planning: W → X → Y → Z
- social connection: G → H → K → L
- uncertainty response: M → R → U → V

Stable order guarantees reproducibility only. It is not better or more
accurate.

Results record total and high-discrimination scores, Pair-level head-to-head
scores, candidate changes at every tie layer, cycle detection, the final tie
level, and any deciding Pair and question IDs.

## Response-quality hints

The domain engine reports:

- all answers are Yes;
- all answers are No;
- a same-answer run reaches the fixed threshold of eight consecutive answers.

These are neutral quality hints, not personality or mental-health judgments.
They never invalidate answers, change points, change a type code, or force a
retest. Timing checks belong to a future UI or analytics layer and are not part
of this engine.

## Validation and errors

Validation returns all discovered issues without mutating input. It checks bank
version, counts, modes, unique question IDs, dimension and Style ownership,
canonical Pair keys and order, Pair occurrence counts, Style exposure, fixed
direction balance, high-discrimination balance, one designated question per
Pair, distinct Deep Pair scenarios, and Deep direction reversal.

Scoring rejects an invalid bank, missing or duplicate answers, unknown question
IDs, invalid binary values, and response-mode mismatch. It never silently
ignores malformed data.

Successful output includes type-system, scoring-rules, and question-bank
versions; mode; final four-letter code; per-dimension evidence and tie trace;
scored question count; and response-quality flags.

The same valid bank version and answers always produce the same result. Scoring
uses no React, Next.js, browser API, database SDK, random value, or runtime
answer-direction swap.
