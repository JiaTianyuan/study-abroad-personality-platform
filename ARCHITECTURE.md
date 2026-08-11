# Study Abroad Personality Platform Architecture

## 1. Purpose and authority

This document defines the implementation architecture for the Web-only ROAMTYPE product. Product Rule 40 cancels the former simultaneous Website and WeChat Mini Program target. `WEB_PLATFORM_COMPATIBILITY_V1.md` is the compatibility authority, and `SERVER_RESULT_ENTITLEMENT_V1.md` is the protected result-delivery authority.

The governing documents are, in order:

1. `SCORING_SYSTEM_V2.md` — scoring authority.
2. `DATA_PRIVACY_ANALYTICS_V1.md` — data, privacy, consent, persistence, and analytics authority.
3. `PRODUCT_V2.md` — product and Beta-scope authority.
4. `ARCHITECTURE.md` — implementation architecture aligned with the above.

If this document conflicts with a higher authority, the higher authority takes precedence and this document must be corrected.

## 2. Architecture goals

The architecture must:

- support one responsive Web production client;
- keep one framework-independent TypeScript domain and contract layer;
- produce identical deterministic results from identical versioned inputs;
- keep public clients separated from the private database;
- support consented per-answer persistence and incomplete sessions;
- preserve privacy-safe sharing and referral attribution;
- allow owner-only analytics and consented raw-session inspection;
- remain concise, testable, vendor-neutral, and suitable for international engineering review.

The Beta architecture is intentionally minimal. It should establish durable shared boundaries without prematurely designing a large administration system or selecting a database provider.

## 3. Approved Beta topology

```text
ROAMTYPE Web
              ↓
      Versioned backend API
              ↓
Assessment / Analytics / Share-Referral modules
              ↓
      Private relational database
```

The Web client uses versioned backend contracts. It must never connect directly to the private relational database or receive database credentials. Database vendor selection is outside this document.

## 4. Shared Web/backend core

The Web client and future backend services share the following authoritative TypeScript contracts and logic:

- the four-dimension, 81-type `v3.0.0` type system;
- the deterministic binary scoring engine;
- question-bank contracts and version identifiers;
- result-content contracts and version identifiers;
- bilingual content keys;
- analytics event vocabulary;
- consent and privacy contracts;
- referral and acquisition semantics;
- versioned backend API contracts;
- private database contracts.

Shared domain code must remain independent of React, Next.js, browser APIs, payment-provider APIs, database SDKs, and UI state libraries. Web adapters may connect shared contracts to routing, storage, networking, and sharing APIs, but must not create independent scoring, question, result, analytics, consent, or referral systems.

Scoring behavior is defined in `SCORING_SYSTEM_V2.md`. Data, privacy, consent, persistence, and analytics behavior is defined in `DATA_PRIVACY_ANALYTICS_V1.md`.

## 5. Logical ownership boundaries

The implementation should maintain these conceptual boundaries:

### Shared domain and content

- type-system definitions and type-code utilities;
- binary scoring types, validation, scoring, tie-breaks, and quality flags;
- versioned assessment and result-content contracts;
- bilingual content keys and locale-independent identifiers;
- shared API, analytics, consent, privacy, referral, and data contracts.

### Web adapters

- Website routing, browser persistence, networking, and Web sharing;
- responsive presentation and accessibility behavior across supported devices and browsers.

The Web shell owns responsive presentation and interaction adapters. Shared
content and action priority remain consistent, and layouts must reflow for
phone, tablet, laptop, desktop, and large-display constraints rather than
depending on desktop dimensions, hover, precise pointers, or browser-only
interaction as a critical path. See Product Rule 29 in `PRODUCT_V2.md`.

### Backend modules

- Assessment session and answer persistence;
- Analytics event ingestion and aggregation;
- Share and referral attribution;
- private owner access and audit operations.

These are ownership boundaries, not a required folder layout or deployment topology.

## 6. Website architecture

The Website uses Next.js and provides:

- a Simplified-Chinese-default, English-supported experience;
- a polished international presentation suitable for Canadian and international recruiter review;
- responsive, accessible web layouts;
- web-specific routing and locale handling;
- web-specific sharing adapters, such as link copy, Web Share where available, and privacy-safe share-card delivery;
- API integration through the shared versioned backend contracts.

The Website must not contain a separate scoring implementation or connect directly to the private database.

## 7. Cancelled second-client direction

There is no planned Mini Program UI, navigation shell, adapter, assessment,
result, payment flow, or separate roadmap. WeChat in-app WebView compatibility
means opening the normal HTTPS Web product and does not create a second client.

## 8. Versioned backend API

One versioned backend API serves the Web client. It coordinates four conceptual modules:

- **Assessment:** consented session creation, idempotent answer writes, lifecycle updates, and result persistence;
- **Result Delivery:** server-validated scoring recomputation, opaque result sessions, entitlement-aware payload projection, and protected asset authorization;
- **Analytics:** consent-aware event ingestion and owner-only aggregate reporting;
- **Share-Referral:** privacy-safe share records, referral attribution, and acquisition semantics.

The API must validate versioned contracts at its boundaries and reject incompatible or invalid payloads. Server credentials and database access remain private. Public responses expose only the minimum data required by the client.

Future protected material—including locked personality copy, State locked
continuations, premium entertainment modules, entitlement logic, payment
verification, complete protected registries, and protected avatar delivery
where practical—should remain server-side whenever the client does not need it.
Authenticated and authorized API access, server-side entitlement checks, rate
limits, anti-bulk-scraping controls, and controlled asset delivery may be added
in their approved milestones. Production minification and optional obfuscation
may increase copying effort, but obfuscation is not a security boundary.

Detailed schemas, consent rules, event definitions, retention behavior, and deletion requirements belong to `DATA_PRIVACY_ANALYTICS_V1.md` and are not duplicated here.

## 9. Assessment persistence and scoring independence

### Result-session persistence V1

Completed assessments now cross a server-authoritative boundary at
`POST /api/result-sessions`. The browser submits only the selected assessment
mode, canonical personality answers, normalized Study Abroad State input, and
avatar presentation. The server validates the exact frozen bank, orders the
evidence canonically, recomputes the shared deterministic score, and stores a
30-day result session. The browser is then routed by opaque UUID to
`/result/{id}`; refresh and retrieval require the same anonymous owner binding.

Persistence uses PostgreSQL through the server-only `postgres` driver and
`DATABASE_URL`. The target is Supabase Postgres, but no Supabase browser SDK,
service-role key, ORM, or provider-specific database API is used. Postgres.js is
configured with prepared statements disabled so the same adapter supports a
Supabase transaction-mode pooler URL; direct database URLs remain appropriate
for migrations. The adapter also exposes an explicit transaction wrapper for
future payment/order/entitlement work.

Apply `supabase/migrations/20260809000000_create_result_sessions.sql` with the
normal Supabase migration workflow before enabling the route. The table is in
the non-public `roamtype_private` schema, has RLS enabled with no public
policies, and revokes access from `public`, `anon`, and `authenticated`. The
runtime database role in `DATABASE_URL` must have access to that private table.

Required server-only environment variables:

- `DATABASE_URL`: PostgreSQL connection URL. For a serverless deployment on
  Supabase, use the transaction pooler URL and retain TLS settings supplied by
  Supabase.
- `ROAMTYPE_VISITOR_BINDING_SECRET`: a private HMAC secret with at least 32
  high-entropy characters (use 32 or more random bytes in production). Rotate
  only with an explicit session-invalidation plan.
- `ROAMTYPE_DEV_RESULT_PREVIEW=1`: optional non-production-only Full-result
  preview gate. It is hard-disabled when `NODE_ENV=production` and still
  requires a valid, unexpired, owner-bound result session.

None of these variables may use a `NEXT_PUBLIC_` prefix. The anonymous browser
cookie contains a random 256-bit token; only its keyed HMAC is stored. The
result-session record stores the computed type code server-side but stores no
raw answers, payment/order data, or entitlements. Public creation and retrieval
responses omit the type code, identity, protected copy, protected assets,
scoring traces, and raw evidence.

### Deferred production abuse protection

Public deployment requires distributed, Vercel-compatible abuse protection;
an in-memory process-local limiter is not an acceptable production boundary.
The primary protected operation is `POST /api/result-sessions`, where limiting
must happen before assessment scoring and the database insert. Read protection
must also cover `GET /api/result-sessions/{id}`,
`GET /result/{id}`, and
`GET /api/result-sessions/{id}/assets/{assetKind}` so repeated database reads,
authorization probes, and asset bandwidth cannot be amplified.

The later implementation must use one shared enforcement source across
instances, apply separate short-burst and sustained route buckets, return a
generic `429` with `Retry-After`, and avoid storing raw IP addresses. Any
provider-supplied client network signal must be trusted only at the platform
boundary and immediately reduced to a short-lived keyed digest. Owner-bound
session identifiers may supplement that digest after a valid cookie exists but
must not replace network-level protection. Thresholds must be configured from
observed launch traffic and load tests, not hard-coded speculatively. Limiter
failure behavior, retention, monitoring, and operator override procedures must
be explicit before public launch. Runtime behavior remains unchanged until
that distributed control is implemented and verified.

The architecture must support:

- creation of a consented assessment session when a test starts;
- immediate persistence after every consented Yes/No answer;
- incomplete sessions as first-class stored records;
- idempotent answer writes so retries do not create duplicate logical answers;
- a platform-specific pending-write queue with safe retry behavior;
- deterministic scoring that does not depend on database availability or persistence timing;
- the approved 24-hour abandonment semantics.

Raw Yes/No answers may be persistently stored only when anonymous assessment-storage consent has been granted. Analytics consent remains separate.

The scoring engine consumes validated question-bank and answer data and must produce the same result regardless of presentation or persistence state. Production protected-result issuance runs the shared deterministic core on the server after validating submitted completion evidence; a client-produced type code is never trusted. See `SCORING_SYSTEM_V2.md` for scoring rules, `DATA_PRIVACY_ANALYTICS_V1.md` for lifecycle and persistence contracts, and `SERVER_RESULT_ENTITLEMENT_V1.md` for result-session and payload boundaries.

Quick V2 keeps personality and current Study Abroad State as sibling outputs.
The first 24 screens reuse the frozen Quick RC personality bank; four factual,
non-scoring State screens follow. State is never passed into personality
scoring. Future result rendering may consume both outputs, while entitlement
affects access to content only.

State result content has separate public and restricted module boundaries. The
public module contains only Stage × Focus teaser hooks. Locked continuations,
phase titles, and restricted metadata use a separate entry point that unpaid
client bundles must not import. A future API must omit locked content from
unpaid responses rather than send it and rely on CSS or client-side hiding.

## 10. Private administration boundary

Private administration capabilities must be separated from all public product routes and credentials. The architecture must support:

- owner-only aggregate analytics;
- separately authorized owner-only access to consented raw-session records;
- multi-factor authentication;
- explicit authorization checks for every private operation;
- audit logging for sensitive administrative access and actions;
- no public database access.

Raw-session inspection should be read-only by default and limited to the minimum fields required for authorized product analysis. This document does not design the dashboard UI or choose an administration framework.

## 11. Privacy and security boundaries

Privacy and security requirements apply consistently across the Web client and backend:

- no names, email addresses, phone numbers, school identity, OpenID, exact location, retained raw IP addresses, device fingerprinting, or hidden identity matching by default;
- no raw answers, session identifiers, or sensitive metadata in public result pages, share cards, referral links, logs, or analytics payloads outside their approved purpose;
- server secrets and database credentials remain server-side;
- transport encryption, input validation, rate controls, retention, deletion, and audit requirements apply at the appropriate boundaries;
- public result and share surfaces use privacy-safe projections rather than private assessment records.
- clients receive only the minimum protected content and assets they are
  authorized to display; unpaid responses must omit locked fields entirely.

The canonical rules are in `DATA_PRIVACY_ANALYTICS_V1.md`.

The production/commercial source repository is private project infrastructure,
not a runtime control and not automatically a Co-op portfolio artifact. Any
future public showcase repository or code sample must be deliberately scoped so
it excludes proprietary content, payment logic, restricted registries, secrets,
and private infrastructure.

### Three-layer exposure model

The project uses three conceptual exposure layers:

1. **Public Product:** real users can view the landing page, take the
   assessment, use the normal deployed experience, and receive only content
   authorized for their access level. The working deployment itself is product
   and engineering evidence.
2. **Recruiter / Engineering Showcase:** a future recruiter-facing route, case
   study, or sanitized code-sample repository explains implemented architecture
   and engineering without exposing commercial assets. It may selectively show
   scoring, State contracts, validation, representative tests, architecture
   documentation, and sanitized TypeScript modules.
3. **Private Core:** the complete commercial repository, proprietary result and
   premium State libraries, complete avatar library where practical, payment
   verification, entitlement implementation, private backend infrastructure,
   database configuration and credentials, secrets, sensitive anti-abuse
   details, and private operational data remain protected.

Selective exposure must exclude paid content, full commercial asset libraries,
secrets and production credentials, sensitive payment internals, private
backend/database configuration, user data, and proprietary operational
information. The rule is: expose engineering evidence, not the entire
commercial asset base. Do not assume the production repository will ever be
public.

Protection prioritizes server-side storage of unnecessary client assets,
minimum authorized payloads, server-side authorization and entitlement checks,
controlled protected-content delivery, backend-verified payment, and
appropriate rate limits and anti-bulk-scraping controls. Minification, disabling
production source maps where appropriate, and optional obfuscation are secondary
friction measures. Obfuscation is an inconvenience layer, not a security
boundary. The realistic goal is to prevent easy bulk extraction of the complete
commercial system and content library, not to promise that visible client
content is impossible to copy. These controls are future architecture, not
implemented by this documentation approval.

## 12. Web/backend consistency and testing

Given the same question-bank version, result-content version, validated answers, and scoring version, the system must produce the same type code and tie-break trace.

Testing should cover:

- shared domain invariants without requiring the UI framework;
- contract compatibility between the Web client and backend API;
- Web-adapter behavior for navigation, persistence queues, locale selection, and sharing;
- consent enforcement and private/public boundary checks;
- end-to-end Web assessment, incomplete-session, result, and referral flows.

Platform-specific tests supplement shared contract tests; they do not redefine shared behavior.

## 13. August 12 Beta scope

The approved target is one Web-only product. The architecture includes:

- the bilingual responsive Web shell;
- the shared deterministic type and scoring core;
- versioned question-bank and result-content contracts;
- consented per-answer persistence and incomplete-session handling;
- privacy-safe results, sharing, and referral attribution;
- owner-only analytics and authorized raw-session inspection boundaries.

Earlier proposals for a Mini Program are superseded by Product Rule 40. Earlier persistence proposals that waited until completion are also superseded.

The Beta should remain intentionally minimal. Pricing, payment, login, infrastructure vendor selection, and a fully designed administration dashboard require separate approval. Current implementation status is recorded in `PRODUCT_V2.md`; inclusion in this architecture does not imply that a feature is already implemented.

## 14. Evolution after Beta

Post-Beta work should evolve the shared contracts rather than fork platform behavior. Likely areas include stronger operational monitoring, richer owner analytics, refined content-version workflows, and infrastructure scaling based on observed usage. Any change to scoring, privacy, consent, or product scope must first update its canonical authority document.
