# Study Abroad Personality Platform Architecture

## 1. Purpose and authority

This document defines the implementation architecture for the simultaneous Website and WeChat Mini Program Beta targeted for August 12. It translates approved product, scoring, data, privacy, and analytics decisions into clear platform boundaries without selecting infrastructure vendors or duplicating canonical contracts.

The governing documents are, in order:

1. `SCORING_SYSTEM_V2.md` — scoring authority.
2. `DATA_PRIVACY_ANALYTICS_V1.md` — data, privacy, consent, persistence, and analytics authority.
3. `PRODUCT_V2.md` — product and Beta-scope authority.
4. `ARCHITECTURE.md` — implementation architecture aligned with the above.

If this document conflicts with a higher authority, the higher authority takes precedence and this document must be corrected.

## 2. Architecture goals

The architecture must:

- support a simultaneous Website and WeChat Mini Program Beta;
- keep one shared TypeScript domain and contract layer across both platforms;
- produce identical deterministic results from identical versioned inputs;
- keep public clients separated from the private database;
- support consented per-answer persistence and incomplete sessions;
- preserve privacy-safe sharing and referral attribution;
- allow owner-only analytics and consented raw-session inspection;
- remain concise, testable, vendor-neutral, and suitable for international engineering review.

The Beta architecture is intentionally minimal. It should establish durable shared boundaries without prematurely designing a large administration system or selecting a database provider.

## 3. Approved Beta topology

```text
Website / WeChat Mini Program
              ↓
      Versioned backend API
              ↓
Assessment / Analytics / Share-Referral modules
              ↓
      Private relational database
```

Both public clients use the same versioned backend contracts. They must never connect directly to the private relational database or receive database credentials. Database vendor selection is outside this document.

## 4. Shared cross-platform core

The Website and WeChat Mini Program must share the following authoritative TypeScript contracts and logic:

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

Shared domain code must remain independent of React, Next.js, WeChat APIs, browser APIs, database SDKs, and UI state libraries. Platform shells may adapt shared contracts to platform-specific navigation, storage, networking, and sharing APIs, but must not create independent scoring, question, result, analytics, consent, or referral systems.

Scoring behavior is defined in `SCORING_SYSTEM_V2.md`. Data, privacy, consent, persistence, and analytics behavior is defined in `DATA_PRIVACY_ANALYTICS_V1.md`.

## 5. Logical ownership boundaries

The implementation should maintain these conceptual boundaries:

### Shared domain and content

- type-system definitions and type-code utilities;
- binary scoring types, validation, scoring, tie-breaks, and quality flags;
- versioned assessment and result-content contracts;
- bilingual content keys and locale-independent identifiers;
- shared API, analytics, consent, privacy, referral, and data contracts.

### Platform adapters

- Website routing, browser persistence, networking, and web sharing;
- Mini Program navigation, local persistence, networking, and native WeChat sharing;
- platform-specific presentation and accessibility behavior.

Each platform shell owns its responsive presentation and native interaction
adapter. Shared content and action priority remain consistent, but shells must
reflow for phone, tablet, desktop, and Mini Program constraints rather than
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

## 7. WeChat Mini Program architecture

The WeChat Mini Program provides:

- a Simplified-Chinese-default, English-supported experience;
- a platform-specific Mini Program UI and navigation shell;
- platform-specific local queue and retry adapters;
- a native WeChat sharing adapter;
- API integration through the same versioned backend contracts used by the Website;
- the same question-bank, scoring, result, consent, analytics, referral, and data semantics as the Website.

The Mini Program must not contain a separate scoring or content system, connect directly to the private database, or require OpenID for the August 12 Beta unless a later approved specification explicitly changes that boundary.

## 8. Versioned backend API

One versioned backend API serves both public clients. It coordinates three conceptual modules:

- **Assessment:** consented session creation, idempotent answer writes, lifecycle updates, and result persistence;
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

The architecture must support:

- creation of a consented assessment session when a test starts;
- immediate persistence after every consented Yes/No answer;
- incomplete sessions as first-class stored records;
- idempotent answer writes so retries do not create duplicate logical answers;
- a platform-specific pending-write queue with safe retry behavior;
- deterministic scoring that does not depend on database availability or persistence timing;
- the approved 24-hour abandonment semantics.

Raw Yes/No answers may be persistently stored only when anonymous assessment-storage consent has been granted. Analytics consent remains separate.

The scoring engine consumes validated question-bank and answer data and must produce the same result regardless of platform or persistence state. See `SCORING_SYSTEM_V2.md` for scoring rules and `DATA_PRIVACY_ANALYTICS_V1.md` for lifecycle and persistence contracts.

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

Privacy and security requirements apply consistently across both platforms:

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

## 12. Cross-platform consistency and testing

Given the same question-bank version, result-content version, validated answers, and scoring version, both platforms must produce the same type code and tie-break trace.

Testing should cover:

- shared domain invariants without requiring either UI framework;
- contract compatibility between both clients and the backend API;
- platform-adapter behavior for navigation, persistence queues, locale selection, and sharing;
- consent enforcement and private/public boundary checks;
- end-to-end assessment, incomplete-session, result, and referral flows on both platforms.

Platform-specific tests supplement shared contract tests; they do not redefine shared behavior.

## 13. August 12 Beta scope

The approved target is a simultaneous Website and WeChat Mini Program Beta. The Beta architecture includes:

- both bilingual platform shells;
- the shared deterministic type and scoring core;
- versioned question-bank and result-content contracts;
- consented per-answer persistence and incomplete-session handling;
- privacy-safe results, sharing, and referral attribution;
- owner-only analytics and authorized raw-session inspection boundaries.

Earlier proposals that sequenced the Website before the Mini Program, placed the Mini Program or referral tracking outside the Beta, or persisted assessment data only after completion are superseded.

The Beta should remain intentionally minimal. Pricing, payment, login, infrastructure vendor selection, and a fully designed administration dashboard require separate approval. Current implementation status is recorded in `PRODUCT_V2.md`; inclusion in this architecture does not imply that a feature is already implemented.

## 14. Evolution after Beta

Post-Beta work should evolve the shared contracts rather than fork platform behavior. Likely areas include stronger operational monitoring, richer owner analytics, refined content-version workflows, and infrastructure scaling based on observed usage. Any change to scoring, privacy, consent, or product scope must first update its canonical authority document.
