# Engineering Decisions

## A. Deterministic scoring instead of runtime LLM generation

- Decision: Use a fixed typed question bank and deterministic scoring.
- Why: Results must be reproducible, testable, and cheap to operate.
- Alternative: Runtime LLM-generated reports.
- Trade-off: Less freeform copy; far stronger correctness guarantees.
- Result: The same input always produces the same type, protected by regression tests.

## B. Fixed 81-type system with dynamic Favorite Eight composition

- Decision: Define 81 canonical types and compose Favorite Eight items from typed catalogs.
- Why: Content can be reviewed and tested without generating every narrative at runtime.
- Alternative: Hand-author every possible full result.
- Trade-off: More system complexity; dramatically less content duplication.
- Result: Personalized results stay coherent while content remains maintainable.

## C. Dynamic portrait composition instead of pre-rendering all combinations

- Decision: Compose pixel portraits server-side from semantic assets.
- Why: 162 type/presentation combinations would be expensive to maintain as static files.
- Alternative: Pre-render every combination.
- Trade-off: Requires a deterministic compositor and asset tests.
- Result: Portraits are generated from approved source material with regression coverage.

## D. Server-side result authority instead of client-only gating

- Decision: Result content and assets are authorized server-side; portfolio
  sessions receive full access automatically, while ownership remains bound to
  the anonymous visitor cookie.
- Why: Client state cannot be trusted.
- Alternative: Hide content with React state only.
- Trade-off: More server code and session plumbing.
- Result: The complete result renders immediately for an owned session, and
  missing, expired, or foreign-owned sessions still fail closed.

## E. Fail-closed site mode and signed operator access

- Decision: `SITE_MODE` defaults to maintenance in production when missing and operator access uses signed HttpOnly cookies.
- Why: Emergency control must work even when other systems fail.
- Alternative: Database-backed settings or client-side mode flags.
- Trade-off: Deployment restart is required for mode changes.
- Result: `live / maintenance / private` behavior is central, testable, and fail-closed.

## F. Do not persist recoverable raw answers

- Decision: Store only derived result sessions and integrity digests.
- Why: Privacy risk is reduced and the product does not need raw answers after scoring.
- Alternative: Keep answer records for analytics.
- Trade-off: Less post-hoc analysis.
- Result: The privacy boundary is explicit and enforced by the repository contract.

## G. Separate operational commerce from optional analytics

- Decision: Orders/payments/refunds are operational; product analytics are optional and consent-gated.
- Why: Revenue truth must never depend on client analytics.
- Alternative: Use analytics events as business metrics.
- Trade-off: More contracts.
- Result: The admin metrics layer labels optional analytics separately.
