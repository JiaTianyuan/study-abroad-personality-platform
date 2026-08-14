# ROAMTYPE

ROAMTYPE is a bilingual full-stack personality assessment platform with deterministic 81-type scoring, dynamic pixel-art results, server-side access control, and extensive automated testing.

![CI](https://github.com/JiaTianyuan/study-abroad-personality-platform/actions/workflows/ci.yml/badge.svg?branch=main)

[Live Demo](https://roamtype.vercel.app/) | [Recruiter Tour](https://roamtype.vercel.app/recruiter) | [Sample Result](https://roamtype.vercel.app/recruiter/sample-result)

![Landing](docs/assets/landing.png)

![Recruiter tour](docs/assets/recruiter.png)

## Recruiter tour

- [Engineering tour](https://roamtype.vercel.app/recruiter)
- [Direct sample result](https://roamtype.vercel.app/recruiter/sample-result)
- [Try the Quick Test](https://roamtype.vercel.app/assessment?lang=zh-CN)
- [GitHub](https://github.com/JiaTianyuan/study-abroad-personality-platform)

## What it does

Users complete a 24-question Quick Test plus 4 Study Abroad State screens (28 total screens) and immediately receive the complete result: one of 81 deterministic personality types, a personalized Favorite Eight, and a pixel portrait. No payment or unlock step is required. Result delivery remains server-side and ownership-bound.

## Engineering at a glance

| Metric | Value |
|---|---|
| Personality types | 81 |
| Personality questions | 24 |
| Study Abroad State questions | 4 |
| Quick Test screens | 28 |
| Portrait combinations | 162 |
| Favorite Eight candidates | 41 |
| Locales | 2 |
| Entitlement states | 3 |
| Automated tests | 473 |
| Test files | 67 |
| CI | GitHub Actions |

## What I built

- Deterministic scoring architecture with typed question banks and no runtime LLM dependency
- Typed content system for personality types, Favorite Eight, and portrait assets
- Server-side Result Sessions with anonymous visitor binding and expiry
- Server-side result delivery with portfolio full access and result-asset routing
- Dynamic pixel portrait compositor
- Bilingual Chinese/English interface
- Automated tests, lint, build, and portfolio fact verification

## Technical challenges

### Deterministic 81-type scoring

Problem: results must be reproducible and testable.
Decision: typed question bank plus deterministic scoring.
Implementation: `src/domain/scoring/score.ts`.
Result: identical input always produces the same type.

### Server-side result authority

Problem: full results must render immediately without weakening session ownership.
Decision: portfolio sessions receive full access from the server-side entitlement source; the visitor cookie HMAC still protects every result and asset.
Implementation: `src/server/result-assets/entitlement-repository.ts`.
Result: the complete experience is public, while unauthorized or foreign-owned sessions still fail closed.

### Dynamic portrait compositor

Problem: 162 combinations are too many to hand-author.
Decision: compose portraits from typed assets at runtime.
Implementation: `src/server/favorite-eight-portrait-compositor.ts`.
Result: scalable, testable portrait generation.

### Fail-closed site control

Problem: operator needs an emergency control independent of database health.
Decision: `SITE_MODE` environment authority with fail-closed defaults.
Implementation: `src/server/site-mode.ts`.
Result: `live / maintenance / private` behavior is central and testable.

### Privacy-oriented result sessions

Problem: raw answers add privacy risk without product value.
Decision: store only derived result data and digests.
Implementation: `src/server/result-sessions/service.ts`.
Result: explicit privacy boundary.

## Key source files

- `src/domain/scoring/score.ts`
- `src/domain/type-system/code.ts`
- `src/content/favorite-eight/favorite-eight-generator.ts`
- `src/server/result-sessions/service.ts`
- `src/server/result-assets/handler.ts`
- `src/server/favorite-eight-portrait-compositor.ts`
- `src/server/site-mode.ts`
- `src/server/private-access.ts`

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/ENGINEERING_DECISIONS.md](docs/ENGINEERING_DECISIONS.md).

```mermaid
flowchart LR
  Browser --> NextApp[Next.js App Router]
  NextApp --> Assessment[Assessment Flow]
  Assessment --> Scoring[Deterministic Scoring]
  Scoring --> Session[Result Session]
  Session --> Gate[Entitlement / Access Gate]
  Gate --> Content[Result Content + Favorite Eight]
  Content --> Portrait[Pixel Portrait Compositor]
  Operator --> PrivateAccess[Private Access]
  PrivateAccess --> Admin[Admin / Site Mode Controls]
```

## Tech stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Vitest
- PostgreSQL / Supabase for optional persisted result sessions

## Testing and quality

```bash
npm ci
npm run verify:portfolio
npm test
npm run lint
npm run build
```

The suite covers scoring invariants, Result Session boundaries, Favorite Eight completeness, portrait compositor invariants, entitlement gating, dev/production separation, site modes, operator access, legal/paywall behavior, and admin metrics.

## Security and privacy

- Server-side entitlement authority
- Entitlement-gated result assets
- Fail-closed site modes
- Signed HttpOnly operator cookies
- No recoverable raw-answer storage
- Dev-only preview routes

## Local setup

```bash
git clone https://github.com/JiaTianyuan/study-abroad-personality-platform.git
cd study-abroad-personality-platform
npm ci
cp .env.example .env.local
npm run dev
```

The landing page, assessment, scoring simulator, content review, Favorite Eight assets, and recruiter sample result run without a database.

## Project status

Portfolio release. Feature-frozen. The complete personality result experience is available immediately and without payment. Commerce/payment architecture exists only as labeled design exploration and is not connected.

## AI-assisted engineering

AI coding tools were used selectively for code drafting, test scaffolding, and review. Architecture, product decisions, integration, debugging, validation, and final acceptance were owned by the project author; generated changes were reviewed and tested before acceptance.

## License

MIT — see [LICENSE](LICENSE).
