# ROAMTYPE

ROAMTYPE is a bilingual personality assessment platform with deterministic 81-type scoring, personalized pixel-art results, server-side access controls, and an automated test suite.

![CI](https://github.com/JiaTianyuan/study-abroad-personality-platform/actions/workflows/ci.yml/badge.svg?branch=main)

![Landing](docs/assets/landing.png)

## What it does

Users complete a Quick Test, receive a deterministic 81-type personality result, and can progress through a server-enforced `FREE → Personality Reveal → Full Result` access model. Results include a personalized pixel portrait and a Favorite Eight set generated from typed content registries.

## Engineering highlights

- Deterministic 81-type scoring with typed question banks and no runtime LLM result generation
- Dynamic server-side pixel portrait compositor covering 162 type/presentation combinations
- Favorite Eight personalization backed by a typed candidate catalog
- Privacy-conscious Result Sessions with no recoverable raw answer storage
- Fail-closed `live / maintenance / private` site control and signed HttpOnly operator access
- Bilingual zh-CN / English product surface

## Demo

![Reveal](docs/assets/reveal.png)

![Full result](docs/assets/full-result.png)

![Admin](docs/assets/admin.png)

Local reviewer demo: `/dev/demo`

Assessment: `/assessment?lang=zh-CN`

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full diagram and trust boundaries.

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

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- Vitest
- PostgreSQL / Supabase for optional persisted result sessions
- No runtime LLM dependency

## Testing

The suite covers scoring invariants, Result Session boundaries, Favorite Eight completeness, portrait compositor invariants, entitlement gating, dev/production separation, kill switch/private access, legal/paywall behavior, and admin analytics.

```bash
npm ci
npm test
npm run verify:portfolio
npm run lint
npm run build
```

Exact test count as of the portfolio release: 486 tests passing.

## Security & privacy

- Server-side entitlement authority; the browser cannot grant itself access
- Development entitlement overrides are ignored in production
- Raw questionnaire answers are not stored as recoverable records
- Operator access uses HMAC-signed HttpOnly cookies with 12-hour expiry
- Site mode fails closed to maintenance when production configuration is missing or invalid

## Local setup

```bash
git clone https://github.com/JiaTianyuan/study-abroad-personality-platform.git
cd study-abroad-personality-platform
npm ci
cp .env.example .env.local
npm run dev
```

Landing, assessment, scoring simulator, content review, and Favorite Eight asset pages run without a database. Result-session persistence and full result delivery require `DATABASE_URL` and `ROAMTYPE_VISITOR_BINDING_SECRET`; those are optional for local review.

## AI-assisted engineering

AI coding tools were used selectively for code drafting, test scaffolding, and review. Architecture, product decisions, integration, debugging, validation, and final acceptance were owned by the project author; generated changes were reviewed and tested before acceptance.

## Project status

Portfolio release / feature frozen. No claim of live payments, public production deployment, or production traffic.

## Author

Tianyuan Jia
