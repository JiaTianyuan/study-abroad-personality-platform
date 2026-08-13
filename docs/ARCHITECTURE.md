# ROAMTYPE Architecture

## Flow

```mermaid
flowchart LR
  Browser --> NextApp[Next.js App Router]
  NextApp --> Assessment[Assessment Flow]
  Assessment --> Scoring[Deterministic Scoring]
  Scoring --> Session[Result Session]
  Session --> Auth[Server Authorization]
  Auth --> Content[Full Result Content + Favorite Eight]
  Content --> Portrait[Pixel Portrait Compositor]
  Operator --> PrivateAccess[Private Access]
  PrivateAccess --> Admin[Admin / Site Mode Controls]
```

## Trust boundaries

- The browser is untrusted.
- The server recomputes scores and decides result access.
- Portfolio sessions receive full access from the server-side entitlement source after the ownership check.
- Result assets and full content are delivered only after server-side access checks.
- Development preview overrides are gated behind `NODE_ENV !== "production"` and an explicit flag.
- Server secrets never enter the client bundle.

## Key directories

- `src/features/assessment` — assessment flow state
- `src/domain/scoring` — deterministic scoring engine
- `src/domain/type-system` — 81-type code model
- `src/content/favorite-eight` — Favorite Eight catalog and selection
- `src/server/result-sessions` — Result Session persistence boundary
- `src/server/result-assets` — protected asset delivery
- `src/server/site-mode.ts` — fail-closed operational mode authority
- `src/server/private-access.ts` — signed operator access
- `src/server/admin` — admin metrics aggregation
- `src/app/legal` — bilingual legal documents

## Data model

Result Sessions are the operational boundary for assessment results. Commerce, entitlement, analytics, and admin foundations are defined as typed contracts and SQL draft under `docs/design/sql/`; they are not connected to hosted production.
