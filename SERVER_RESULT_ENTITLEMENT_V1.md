# Server-Side Result Delivery & Entitlement Enforcement V1

## 1. Status and authority

This document freezes Product Rule 41. It is the canonical architecture and
security contract for future ROAMTYPE result-session creation, entitlement
enforcement, protected result delivery, and protected asset delivery. It does
not implement API routes, storage, accounts, payment, portraits, or perler
patterns. Rule 40 remains in force: Web is the only production client.

The browser receives only the minimum payload authorized for the current
entitlement. Authorization never relies on CSS blur, hidden DOM, React state,
browser storage, query parameters, disabled controls, minification, or
obfuscation. The server is authoritative.

## 2. Trust boundary

Everything submitted or retained by the Web client is untrusted, including
answers, mode, locale, avatar presentation, Study Abroad State input, product
selection, claimed entitlement, query parameters, local state, browser storage,
cookies without server validation, and every request field.

The server is authoritative for the canonical scoring result, normalized and
validated State, active entitlement capabilities, verified order/payment state,
authorized content projection, and protected asset access. The client may
choose `masculine | feminine`; the server accepts only a validated value. That
choice selects an authorized visual variant and cannot change scoring,
PersonalityTypeCode, State, entitlement, or price.

Production scoring should use the existing shared deterministic core while the
server independently validates the canonical mode and contract versions and
recomputes the result from submitted answers. This preserves one tested scoring
implementation without trusting a client-produced type code. A result-creation
request must never accept a claimed PersonalityTypeCode as scoring evidence.

## 3. Capability and payload matrix

The commercial offers and prices remain defined by
`ENTITLEMENT_PAYWALL_V1.md`: Quick Identity 299 fen, Quick Full 799 fen, Quick
perler add-on 100 fen, Quick Full plus perler 899 fen total, Advanced Identity
499 fen, and Advanced Full 899 fen with perler included. No tier is added here.

| Access | May receive | Must not receive |
| --- | --- | --- |
| Free | public State teaser, generic Result Gate copy, abstract locked-placeholder metadata, required unlock-offer metadata | PersonalityTypeCode, name/title/tagline/summary, portrait reference, premium fields, restricted State continuation, perler reference, hidden protected fields |
| Identity | code, bilingual name/title, approved basic summary, selected full-body portrait reference | premium analysis, restricted continuation, perler |
| Full | all Identity content, approved premium result content, entitled State interpretation and detailed sections | perler unless the offer also grants it |
| Perler | matching authorized perler reference | any other result record or asset mapping |

Quick Full does not imply perler. Quick perler requires Full plus the add-on.
Advanced Full includes perler. The TypeScript contracts use distinct authorized
payload shapes rather than one object with optional protected fields.

## 4. Result-session lifecycle

The future flow is:

1. The Web client submits completion evidence: canonical-version identifiers,
   answers, State input, and avatar-presentation preference.
2. The server validates the input and supported versions, recomputes scoring,
   normalizes State, and creates a result session.
3. The server returns an opaque, high-entropy, non-sequential result-session ID
   and only `PublicResultPayload`.
4. A later verified provider callback may update an order and grant entitlement.
5. A result fetch re-evaluates current server-side entitlement and returns the
   matching capability-specific payload.

Possession, guessing, sharing, or reloading a result-session ID never grants
identity, premium, or asset access. Future binding or restoration policy may
use a server-validated session mechanism without requiring an account, but is
not frozen here. Result requests must be safe under retry and must not infer
authorization from a client-selected tier.

## 5. Candidate API contract

### `POST /api/result-sessions`

Accepts `ResultSessionCreationInput` as untrusted evidence. The server validates
the assessment mode, question-bank/scoring versions, completeness and uniqueness
of answers, State values, and avatar presentation; recomputes the canonical
result; creates the server-side session; and returns only
`PublicResultPayload`. It does not accept `typeCode`, entitlement, order status,
or a client claim that payment succeeded.

### `GET /api/result-sessions/:id`

Validates the opaque identifier and the caller's server-recognized access
context, re-evaluates active capabilities, and returns exactly one authorized
payload projection. It must not serialize a complete internal record and delete
fields afterward.

### Future payment endpoints

`POST /api/orders` and provider-specific `/api/payments/...` callbacks are
design placeholders only. No fake payment API is part of Rule 41. A future
callback must authenticate and verify provider evidence server-side before any
order or entitlement transition.

## 6. Response contracts and safe errors

`src/domain/result-delivery/contract.ts` defines:

- `PublicResultPayload`
- `IdentityResultPayload`
- `FullResultPayload`
- `PerlerResultPayload`
- `FullWithPerlerResultPayload`
- `ResultSessionCreationInput`
- `ResultSessionId`

Safe error codes are `INVALID_ASSESSMENT`, `RESULT_SESSION_NOT_FOUND`,
`INVALID_AVATAR_PRESENTATION`, `ENTITLEMENT_REQUIRED`, `INVALID_ENTITLEMENT`,
and `RESULT_CONTENT_UNAVAILABLE`. Public errors use stable codes and generic
messages. They never expose stack traces, database details, provider secrets,
protected content, asset paths, or whether a guessed identifier maps to a more
valuable result. Authentication and authorization failures should be
operationally logged without leaking internals to the client.

## 7. Public and restricted content boundaries

Public content contains only safe teaser and paywall-display fields. Restricted
server-only content contains identity records, premium results, protected State
continuations, portrait mappings, and perler mappings. Client modules must
import explicit public entry points; a broad barrel must not re-export
restricted registries into client-reachable code.

Current classification:

- **A — must change during implementation:**
  `src/features/assessment/flow.ts` currently runs scoring in the client and
  stores `AssessmentScoreResult`, including `typeCode`, in completion state.
  Replace result issuance with the result-session request before production
  protected delivery. `src/content/results/index.ts` is a broad barrel that
  exports identity lookup and premium validation contracts; server-only
  registries must never be added to or consumed from this client-reachable
  entry point. Rename the misleading “public identity” terminology in
  `src/content/results/types.ts` when splitting real identity content into a
  server-only registry.
- **B — safe currently:** `src/app/assessment/result-gate.tsx` receives only the
  normalized State snapshot and imports
  `src/content/results/state-content/public.ts`. It receives no type code,
  personality name, real portrait, premium result, restricted continuation, or
  perler mapping. No production portrait/perler registry currently exists.
  Restricted State copy is isolated behind
  `src/content/results/state-content/restricted-index.ts` and is not imported by
  runtime client components.
- **C — future concern:** ensure Next.js server/client import boundaries,
  generated manifests, share-card code, observability, source maps, caches, and
  storage adapters cannot serialize or enumerate complete restricted
  registries.

### Current leakage severity

- **Critical:** none observed.
- **High:** the browser currently computes and retains the protected
  PersonalityTypeCode in `src/features/assessment/flow.ts`, even though
  `ResultGate` does not receive or render it. This is acceptable only for the
  current pre-backend prototype and must be removed before production
  entitlement delivery.
- **Medium:** the broad `src/content/results/index.ts` export surface could make
  a future accidental client import of restricted content easier. It currently
  exports contracts/lookup utilities, not an authored 81-result registry.
- **Low:** protected State modules live in the same source tree as public copy;
  current explicit imports and boundary tests keep them out of the Result Gate,
  but future bundle checks should enforce that separation.

## 8. Protected assets

The locked Result Gate must contain neither real protected URLs nor real
portrait preloads. Public JavaScript and free responses must not expose a full
portrait/perler registry, filenames, or path conventions. After authorization,
the server maps:

`verified PersonalityTypeCode + validated avatarPresentation`

to exactly one authorized portrait variant, and, when entitled, to exactly one
matching perler pattern. The 162 portraits and 162 perler patterns must never be
eagerly sent or downloaded.

Provider selection is deferred. Future delivery may use short-lived signed URLs
or an authenticated authorization endpoint. Cache keys must include an
authorization-safe asset identity; private responses should prevent shared
cache leakage, expiry should limit replay, and refresh should require another
entitlement check. Expiry is not revocation by itself, and a user can copy an
asset already legitimately displayed.

## 9. Threat model and controls

| Attacker action | Future server-side control |
| --- | --- |
| Modify React state, storage, or query parameters | Ignore client entitlement and type claims; authorize every response server-side |
| Edit answers, mode, State, or avatar fields in a request | Runtime validation, supported-version checks, completeness/uniqueness checks, server recomputation |
| Guess or share a result-session ID | Opaque high-entropy IDs plus an independently validated access context; generic not-found/unauthorized responses |
| Request a protected asset path directly | Non-public mapping, entitlement-aware issuance, expiring delivery reference, cache isolation |
| Claim another tier or combine invalid offers | Derive capabilities from verified active entitlements and enforce Quick/Advanced dependencies server-side |
| Enumerate all personality results | No bulk registry endpoint, rate limits, anomaly detection, non-sequential IDs, minimum projections |
| Reload or open a shared result URL | Re-evaluate current server-side access; possession of URL is insufficient |
| Claim that payment succeeded | Accept only authenticated, replay-safe, provider-verified server callback evidence |

Future controls should include rate limits for result-session creation, result
fetches, and protected assets; request-size limits; basic abuse signals; and
operational monitoring. There is no endpoint that returns all 81 identities or
premium results. Obfuscation is never treated as authorization.

The protected assets are canonical results, premium copy, State continuations,
portrait/perler mappings, verified entitlements, order state, and server
credentials. The primary trust boundaries are browser-to-server,
server-to-storage, server-to-payment-provider, and protected asset delivery.
Critical failure means broad or unauthenticated disclosure/granting of paid
content or payment capabilities; High includes reliable single-session
entitlement bypass or protected identity disclosure; Medium includes bounded
enumeration or leakage that materially aids scraping; Low includes limited
metadata exposure without protected content or privilege gain.

## 10. Data minimization and retention

Result-session creation does not require legal name, email, phone, school,
employer, exact location, exact destination, exact date of birth, or account.
Collect only the answers, mode/version data, State fields, avatar presentation,
and operational metadata strictly needed to validate and deliver the result.
Logging must avoid raw answers and protected content unless an approved,
consented operational purpose requires them.

No production persistence is implemented. A retention period is deliberately
unfrozen and must later align with functionality, consent, the privacy policy,
order/payment obligations, deletion behavior, and applicable law. Rule 41 does
not add permanent browser or database storage.

## 11. Payment, refunds, and entitlement state

The only valid future transition is:

`provider callback → server verifies evidence → order marked paid → entitlement granted → authorized payload available`

Never grant entitlement because a client reports success. WeChat Pay and Alipay
remain possible Web payment directions, not Mini Program work, and neither is
integrated here. Refunds, provider errors, charge anomalies, and redelivery may
affect future order and entitlement status, but automatic revocation policy is
not frozen. Rules 36 and 37 and future legal/provider review remain controlling.

## 12. Implementation gates

Before production protected delivery:

- move result issuance to server-verified recomputation;
- create explicit server-only restricted registries and public projections;
- add runtime validation and authorization at every transport boundary;
- choose storage and protected asset delivery deliberately;
- define server-recognized access/restoration and CSRF/replay controls as
  appropriate to that mechanism;
- add rate limits, safe logging, monitoring, and bundle/response leakage tests;
- integrate payment only in a separately approved milestone.
