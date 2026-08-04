# V2 Scoring System

## Status and boundary

The V2 MVP scoring rules in this document are approved for the deterministic
domain engine. They route answers to one of the 256 fixed entertainment results.
They are not a scientifically validated personality model, psychological
diagnosis, clinical instrument, measure of ability, or estimate of a "true"
personality. Candidate A observable-behavior options participate in scoring;
Candidate B inner-monologue writing and Candidate C sharing treatments do not.

No formal Quick or Deep question bank exists yet. Current automated tests use
programmatically generated fixtures with stable metadata keys and no user-facing
question or answer copy.

## Shared invariants

- Every question measures exactly one approved V2 dimension.
- Every scoring style belongs to that same dimension; cross-dimension scoring is
  invalid.
- Every question has exactly four options.
- Scores are non-negative and fixed by mode. Callers cannot supply arbitrary
  weights.
- All questions require exactly one valid answer.
- Scoring uses no random values. The same type-system version, scoring-rules
  version, question bank, and answers always produce the same result.
- The four winners are encoded in approved order: exploration, task/planning,
  social connection, uncertainty response.

## Quick Test

The final Quick Test contains exactly 20 questions: five for each dimension.
Each option has one primary style in its question's dimension. Selecting it adds
exactly `1` point to that style. Quick options cannot define a secondary style.
Each dimension requires at least one high-discrimination question.

## Deep Test

The final Deep Test contains exactly 50 questions, allocated in approved order:

| Dimension | Question count |
| --- | ---: |
| Exploration Approach | 13 |
| Task and Planning Approach | 12 |
| Social Connection Style | 13 |
| Uncertainty Response | 12 |

Each option has one primary style worth exactly `2` points. It may also have one
secondary style worth exactly `1` point. The secondary style is optional, must
belong to the same dimension, and cannot equal the primary style. Each dimension
requires at least two high-discrimination questions.

## High-discrimination questions

A high-discrimination question is approved metadata on a question designed to
separate nearby styles within one dimension. Its normal points contribute both
to the dimension total and to a separate high-discrimination subtotal. The
subtotal is used only when the highest overall totals are tied; it is not a
confidence percentage or accuracy claim.

## Deterministic tie resolution

Each dimension resolves its winner independently:

1. Select the style or styles with the highest total score.
2. If tied, compare only the tied styles' high-discrimination subtotals.
3. If still tied, inspect that dimension's designated tie-break questions in
   their unique positive-integer order. Each question may narrow the tied set.
4. If still tied, select the first remaining style in the approved type-system
   order: `A-B-C-D`, `W-X-Y-Z`, `G-H-K-L`, or `M-R-U-V`.

The result records whether it was decided by total score,
high-discrimination subtotal, a specific tie-break question, or stable style
order. Stable order exists only to make routing deterministic and must not be
presented as better, more accurate, or more desirable.

## Validation and errors

Question-bank validation returns all detected issues and does not mutate input.
It checks unique question IDs, four locally unique options, mode consistency,
dimension allocation, style ownership, high-discrimination minimums, and valid
unique tie-break ordering.

Scoring rejects invalid data rather than ignoring it. Domain errors distinguish:

- invalid question bank
- missing answer
- unknown question
- invalid option
- mode mismatch
- duplicate answer

Successful output includes type-system and scoring-rules versions, mode, final
four-letter code, per-dimension totals and high-discrimination subtotals, each
dimension winner and tie-break level, an applicable deciding tie-break question
ID, and the scored question count.
