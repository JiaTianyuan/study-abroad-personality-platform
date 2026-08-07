# Data, Privacy, Analytics, and Referral V1

## Status and authority

This document is the canonical implementation contract for anonymous assessment
storage, per-answer persistence, partial sessions, consent, product analytics,
sharing, referral attribution, owner-only access, retention, and deletion for the
Study Abroad Personality August 12 Beta target.

It defines product and engineering requirements, not completed implementation or
legal compliance. Database and hosting vendors remain unselected. Actual launch
jurisdictions, hosting regions, processors, cross-border transfers, Mini Program
policy, and public privacy notices require qualified review before release.

[`SCORING_SYSTEM_V2.md`](SCORING_SYSTEM_V2.md) remains the sole scoring
specification. Persistence, analytics, timing, quality hints, sharing, and
referral attribution never award points or change deterministic results.

## 1. Non-negotiable privacy boundary

Raw Yes/No answers may only be persistently stored for sessions where anonymous
assessment-storage consent is granted. This permission is optional and must not
be inferred from starting the test, analytics consent, sharing, referral entry,
platform identity, or any other action.

Analytics consent is separate from raw-answer-storage consent. Either choice may
be declined without blocking the assessment or fixed result.

The coarse Study Abroad State snapshot follows the same assessment-storage
consent boundary. Without that consent it may be used transiently to compose a
result but must not be persistently stored. It contains no identity, school,
employer, visa, exact destination, or exact-location fields, and is not public
by default. Analytics consent remains separate.

The anonymous Beta requires no login and does not collect or retain:

- Names
- Email addresses
- Phone numbers
- School identity by default
- WeChat OpenID
- Exact location
- Date of birth
- Government identity
- Raw retained IP addresses
- Device fingerprints
- Hidden identity matches

Campaign and source values describe acquisition channels, not people. Anonymous
IDs are still private pseudonymous data and receive the same access, retention,
and deletion discipline as other private records.

The product owner may privately inspect explicitly consented anonymous
assessment records. Normal users and public share visitors may never access raw
answers, incomplete sessions, consent records, response-quality flags, private
timestamps, administrative analytics, or attribution internals.

## 2. Cross-platform ownership

### Shared

The website and WeChat Mini Program share one versioned contract for:

- Identifier formats and token rules
- Consent keys and notice versions
- Session, answer, share, referral, and event schemas
- Per-answer persistence and retry semantics
- Session lifecycle and the 24-hour abandonment rule
- Question-level funnel definitions
- Event names and metric formulas
- Source, campaign, and referral attribution
- Retention and deletion
- Owner-only access and audit requirements
- Public-safe share payloads
- Small-cohort suppression
- Privacy restrictions

The shared contract must not depend on React, Next.js, browser APIs, WeChat APIs,
or a specific database SDK. Platform shells adapt navigation, local pending
storage, sharing, and presentation without changing the underlying semantics.

### Website-only

- English is the default public language; Simplified Chinese is supported.
- Persistent locale routes are `/en/` and `/zh-CN/`.
- A consented pending-answer queue may use private first-party web application
  storage.
- Sharing uses a public result URL, Web Share API when available, copy-link
  fallback, and clean result-card download fallback.
- Open Graph rendering reads only the public-safe share projection.
- Referral URLs contain only an opaque referral code and locale-safe path data.

### WeChat Mini Program-only

- Simplified Chinese is the default public language; English is supported.
- A consented pending-answer queue may use private Mini Program local storage.
- Native sharing uses a public result-preview path containing only an opaque
  referral code.
- Chinese-first share copy is the default inside WeChat.
- The clean result poster follows the shared 4:5 identity-card contract.
- Anonymous Beta participation and attribution do not require OpenID.
- Platform sharing APIs, privacy declarations, and review requirements must be
  reverified before submission.

## 3. Concise public interface

Public data and privacy interfaces remain simple, spacious, and low-text. Use one
primary action per screen where practical, one short sentence instead of a
paragraph, and progressive disclosure for complete privacy and legal details.

Do not expose database, session, analytics, referral, tracking, or internal token
terminology in the assessment interface. Show only one language at a time.

Questionnaire screens prioritize:

1. Progress
2. Question
3. Neutral, equally weighted Yes and No controls
4. Minimal Back, Exit, and language navigation

### Website consent summary

- `Take the test without an account.`
- `Save my anonymous answers for research`
- Helper: `Stores each Yes/No answer as you go.`
- `Allow anonymous usage analytics`
- `Both choices are optional.`
- `Privacy`
- Primary action: `Continue`

### Mini Program consent summary

- `无需登录即可测试。`
- `保存匿名答案用于产品研究`
- Helper: `每次作答后保存“是/否”答案。`
- `允许匿名使用情况分析`
- `两项均为自愿选择。`
- `隐私说明`
- Primary action: `继续`

Both optional controls are off by default. The full layered notice identifies
the operator, exact fields and purposes, processors, hosting region, cross-border
handling, retention, deletion, public sharing, contact method, and material risks
once those details are known.

Permitted transient save messages are:

- `Saving…`
- `Saved`
- `You’re offline. Your answer will be saved when you reconnect.`
- `We couldn’t save that answer. Try again.`

Equivalent approved Simplified Chinese messages are:

- `正在保存…`
- `已保存`
- `当前离线，恢复连接后会自动保存。`
- `暂时无法保存，请重试。`

## 4. Identifier and capability contract

All identifiers are opaque, non-sequential, generated from a cryptographically
secure random source, and contain at least 128 bits of entropy. They must not
encode an answer pattern, result, timestamp, platform identity, database
sequence, or user identity.

| Identifier | Visibility | Purpose |
| --- | --- | --- |
| `session_id` | Private | Internal assessment relationship key |
| `installation_id` | Private and analytics-consent-gated | Anonymous repeat-installation analysis |
| `session_capability` | Client bearer secret | Write answers for one active session |
| `deletion_capability` | User-held bearer secret | Request anonymous deletion |
| `share_id` | Private | Internal share record |
| `referral_code` | Public | Resolve one public-safe share |
| `referral_visit_id` | Private | Short-lived attribution and deduplication |
| `event_id` | Private | Analytics idempotency |
| `answer_write_id` | Private | Answer-write idempotency |

Store capability and referral secrets as a cryptographic hash or server-keyed
HMAC. Plaintext bearer values never appear in analytics, logs, error messages,
admin tables, or exports.

Create a persistent `installation_id` only when analytics consent is active. The
website generates a random first-party value; the Mini Program generates a
separate random local value. Neither derives from fingerprinting, IP address,
OpenID, or device characteristics.

## 5. Consent contract

The two independent consent keys are:

- `anonymous_assessment_storage`
- `anonymous_product_analytics`

A versioned consent receipt records:

| Field | Requirement |
| --- | --- |
| `consent_receipt_id` | Random private ID |
| `session_id` | Nullable private reference |
| `installation_id` | Nullable, analytics-consent only |
| `privacy_notice_version` | Required |
| `assessment_storage_choice` | Required Boolean |
| `analytics_choice` | Required Boolean |
| `referral_measurement_choice` | Required; normally follows analytics choice |
| `locale` | Locale in which the notice appeared |
| `platform` | Website or Mini Program |
| `recorded_at` | Server UTC timestamp |
| `withdrawn_at` | Nullable |
| `supersedes_receipt_id` | Nullable prior receipt reference |

Consent history is append-only. A changed choice creates a new receipt rather
than overwriting the prior decision.

If assessment-storage consent is declined:

- Keep raw answers only in volatile application memory.
- Do not create persistent answer rows.
- Do not place answers in a durable retry queue.
- Do not support answer recovery after application termination.
- Continue deterministic scoring without persistent raw storage.

If analytics consent is declined:

- Do not create a persistent installation ID.
- Do not emit the persistent product-analytics event stream.
- Do not link visits across sessions.
- Do not reconstruct attribution with identity or fingerprinting.

Security and rate-limiting processing remains operationally separate and may not
be repurposed as product analytics.

## 6. Private data inventory

### Anonymous installation

This record exists only with analytics consent.

| Field | Requirement |
| --- | --- |
| `installation_id` | Random private ID |
| `platform` | `web` or `wechat-mini-program` |
| `created_at` | UTC timestamp |
| `last_seen_at` | UTC timestamp |
| `analytics_consent_receipt_id` | Required |
| `locale_first_seen` | `en` or `zh-CN` |
| `withdrawn_at` | Nullable |
| `deleted_at` | Nullable |

### Assessment session

Create the persistent session when a storage-consented user enters Question 1;
do not wait for completion.

| Field | Requirement |
| --- | --- |
| `session_id` | Random private ID |
| `installation_id` | Nullable and analytics-consent-gated |
| `assessment_consent_receipt_id` | Required for persistent answers |
| `platform` | `web` or `wechat-mini-program` |
| `locale` | `en` or `zh-CN` |
| `test_mode` | `quick` or `deep` |
| `study_stage` | Approved stage enum when used |
| `type_system_version` | Required |
| `scoring_rules_version` | Required |
| `question_bank_version` | Required |
| `result_content_version` | Required |
| `started_at` | Server UTC timestamp |
| `last_activity_at` | Server UTC timestamp |
| `last_answered_question_sequence` | Nullable integer |
| `answered_question_count` | Distinct current-answer count |
| `completion_state` | Approved lifecycle state |
| `completed_at` | Nullable UTC timestamp |
| `abandoned_at` | Nullable deterministic timestamp |
| `result_type_code` | Nullable until completion |
| `response_quality_flags` | Private, completed sessions only |
| `source` | Normalized acquisition category |
| `campaign` | Nullable controlled campaign code |
| `attributed_share_id` | Nullable private share reference |
| `created_at` | UTC timestamp |
| `deleted_at` | Nullable |

### Assessment answer

There is exactly one current answer per:

`session_id + question_id`

| Field | Requirement |
| --- | --- |
| `session_id` | Private foreign key |
| `question_id` | Stable versioned question ID |
| `question_sequence` | Validated position in the bank |
| `answer_value` | `yes` or `no` |
| `revision` | Current accepted revision |
| `first_answered_at` | First successful server save |
| `last_updated_at` | Most recent accepted change |
| `revision_count` | Number of accepted versions |
| `response_duration_bucket` | Optional approved bucket |

Question text is resolved from the versioned question bank and is not duplicated
into answer rows. Beta stores the current accepted answer, timestamps, and
revision count, not a complete historical replay of every changed value.

Optional duration buckets are:

- `under_2s`
- `2_to_5s`
- `5_to_15s`
- `15_to_60s`
- `over_60s`

Do not store exact keypress timing, pointer paths, scroll history, or other
behavioral-fingerprint telemetry.

## 7. Immediate per-answer persistence

For an assessment-storage-consented session:

1. Create the session at assessment start.
2. Save Question 1 immediately after the user answers.
3. Repeat after every answer through Question 24 or 36.
4. Keep all successfully saved answers when the user closes early.
5. Upsert a Back-edited answer into the existing current-answer row.
6. Update session progress atomically with each accepted answer.
7. Do not mark completion until every required write is acknowledged and the
   scoring input validates.

Each logical answer-write request contains:

- Session capability
- `question_id`
- `question_sequence`
- `answer_value`
- Monotonic per-question `answer_revision`
- Random `answer_write_id`
- `question_bank_version`

The server owns authoritative timestamps and validates the question, sequence,
mode, bank version, answer value, session state, and capability.

### Idempotent upsert rules

1. Replaying the same `answer_write_id` returns its original result.
2. Same question, revision, and value returns success without another mutation.
3. Same question and revision with a different value returns a conflict.
4. A lower revision cannot overwrite a higher stored revision.
5. A higher valid revision replaces the current value.
6. A duplicate request cannot increase the distinct answer count.
7. Answer and session-progress updates occur in one transaction.
8. Completion is idempotent and occurs once per session.

Internal write results may distinguish:

- `saved`
- `duplicate_acknowledged`
- `stale_revision_ignored`
- `revision_conflict`
- `invalid_question`
- `version_mismatch`
- `invalid_session`
- `session_closed`

Public errors remain short and reveal no record existence or internal key.

### Back edits

An accepted change:

- Keeps `first_answered_at`
- Updates `last_updated_at`
- Increments `revision_count`
- Leaves `answered_question_count` unchanged
- Leaves the highest saved progress unchanged
- Causes scoring to use only the latest accepted value

### Pending-write queue

For consented sessions only, the client records each logical answer in a durable
private pending queue before sending it. The queue stores only the session
capability, question ID, sequence, answer, revision, write ID, and bank version.

Remove a queue item only after server acknowledgement. Retry after approximately
1, 2, 4, 8, 16, and 30 seconds, then at a maximum 30-second interval with small
jitter. Retry after reconnection and application resume while preserving the
original write ID and revision.

The interface may advance optimistically only if the local pending queue accepts
the answer. If the queue itself fails, do not advance silently. If required
writes remain pending at the end, show locally complete but still saving; do not
claim server-confirmed completion or create a server result from an incomplete
saved set.

## 8. Session lifecycle

### `started`

The persistent session exists, no answer has been successfully saved, and it has
not completed, expired, withdrawn, or been deleted.

### `active`

At least one answer is successfully saved, fewer than 24 or 36 answers are
saved, and less than 24 hours have passed since `last_activity_at`.

### `completed`

All required distinct answers are saved, the bank validates, deterministic
scoring succeeds, the result code is stored, and the completion transaction is
acknowledged. Set `completed_at` to server time.

### `abandoned`

For Beta, an incomplete `started` or `active` session becomes abandoned exactly
24 hours after its last successful activity:

`current_time >= last_activity_at + 24 hours`

Set `abandoned_at` to `last_activity_at + 24 hours`, not the later scheduled-job
execution time. A pause of several minutes or hours therefore remains active.

Abandonment is terminal for Beta. A user returning after the threshold starts a
new session. Long-term resume is deferred.

### `withdrawn`

Assessment-storage consent has been withdrawn. Stop future persistent writes,
delete or schedule deletion of stored answers, and continue only in volatile
mode if the assessment remains open.

### `deleted`

Use only as a temporary deletion-workflow state if required. Completed deletion
leaves no raw answers or active private linkage.

### Activity timestamp rules

Update `last_activity_at` only for successful session creation, accepted new
answer, accepted answer revision, explicit authorized resume, or successful
completion. Passive polling, failed writes, dashboard reads, exports, background
refreshes, and share opens do not extend an assessment session.

After each accepted answer, atomically update:

- `last_activity_at`
- `last_answered_question_sequence`
- `answered_question_count`
- `completion_state`

`answered_question_count` is the number of distinct current answers.
`last_answered_question_sequence` is the highest successfully saved sequence.
Production flow is sequential; validation reports gaps rather than treating them
as normal progress.

## 9. Shared analytics vocabulary

Product analytics uses an explicit allowlist and contains no raw answers,
question text, answer sequence, response-quality flags, capabilities, plaintext
referral tokens, raw IP addresses, or free-form user text.

Common event fields are a random `event_id`, allowlisted `event_name`,
`event_version`, UTC occurrence time, platform, locale, consent-gated session and
installation references, optional share/referral references, test mode, and
strict event-specific properties.

| Event | Meaning | August 12 |
| --- | --- | --- |
| `landing_viewed` | Eligible landing route became visible | Must have |
| `test_started` | User entered Question 1 with a mode | Must have |
| `test_completed` | All answers validated and scored | Must have |
| `result_viewed` | Fixed result identity became visible | Must have |
| `share_initiated` | User deliberately activated sharing | Must have |
| `share_completed` | Adapter reports successful handoff, copy, or download, not delivery | Can wait |
| `referral_opened` | Valid referral opened a public destination | Must have |
| `referred_test_started` | Attributed referral visitor started | Must have |
| `referred_test_completed` | Attributed referred session completed | Must have |

Event idempotency permits one `test_started`, `test_completed`, and
`referred_test_completed` event per session; one `result_viewed` per session and
result-content version; one `share_initiated` per activation; and deduplicated
referral reporting without overwriting raw short-retention evidence.

`share_completed` never means recipient delivery. Do not emit it on a platform
without a documented, honest handoff signal.

## 10. Question-level funnel definitions

Raw-answer funnel metrics default to the assessment-storage-consented cohort and
must never be labelled as the complete participant population.

Let `Q` be 24 or 36.

### Started

Count distinct persistent session IDs created in the selected cohort.

### Completed

Count distinct sessions where `completion_state = completed`.

### Current incomplete

Count sessions where `completion_state` is `started` or `active`.

### Reached Question N

- Question 1: count started sessions.
- Question N greater than 1: count sessions with a successfully saved answer for
  Question N minus 1.

No separate question-view tracking event is required for Beta.

### Answered Question N

Count sessions with a current successfully saved answer for Question N.

### Continued after Question N

- Before the final question: count sessions with a saved answer for Question N
  plus 1.
- Final question: count completed sessions.

### Dropped after Question N

Before the final question, count sessions where Question N is saved, Question N
plus 1 is absent, and the session is abandoned. A session abandoned with no
answer is `dropped_before_question_1`.

For the final question, count abandoned sessions with the final answer saved but
completion unacknowledged. This should normally be zero and indicates a possible
completion-path defect.

### Rates

- Question N drop-off rate = dropped after N / answered N.
- Continuation rate after N = continued after N / answered N.
- Reach rate for N = reached N / started sessions.
- Answer rate for N = answered N / reached N.
- Completion rate = completed sessions / started sessions.

If a denominator is zero, report no value rather than zero percent.

Apply the completion formula independently for Quick, Deep, website, Mini
Program, English, Simplified Chinese, direct, referral, and each approved
campaign cohort.

For abandoned sessions:

- Average progress = sum of `answered_question_count` / abandoned-session count.
- Median progress uses the standard middle ordered value or mean of the two
  middle values.

Completion duration is `completed_at - started_at`. Report distributions and
median, 25th, 75th, and 90th percentiles; do not interpret speed as ability or
result quality.

## 11. Acquisition and referral attribution

Approved acquisition categories are `direct`, `referral`,
`school_or_group_campaign`, `other_approved_campaign`, and `unknown`. Campaign
codes are controlled, length-limited values and cannot contain a name, school
identity, phone number, or other free-form personal identifier.

A share record contains a random private `share_id`, hash/HMAC of the public
referral code, origin platform, fixed result code, private nullable source
session reference, locale, result-content version, avatar version, template ID,
creation time, optional expiry, revocation time, and status.

The public-safe projection contains only version, result code, localized name
and tagline, public avatar asset, result-content and avatar versions, template,
locale, canonical URL, referral code, and entertainment disclaimer.

It never contains a session or installation ID, answers, quality flags, consent
choices, exact completion time, campaign history, or deletion capability.

### Attribution rule

Use the last valid referral before test start:

1. A valid referral creates a short-lived referral visit.
2. Attribution lasts seven days.
3. A later valid referral may replace an earlier one only before `test_started`.
4. Once the test starts, `attributed_share_id` is immutable.
5. Direct visits do not erase a valid referral.
6. One test session has at most one attributed share.

Cross-platform attribution requires the referral code in the destination URL or
Mini Program path. If the code is lost, attribution is lost rather than
reconstructed through identity or fingerprinting.

For reporting, count at most one unique referral open per share and referral
visit in 24 hours, and one referred start and completion per assessment session.
Repeated event IDs are ignored. Refreshing a destination does not create a new
referral visit.

If consented installation evidence indicates a self-referral, mark it suspected,
do not block the user, and exclude it from viral reporting. Never use IP or
fingerprinting to infer self-referral.

Limit Beta share creation to five active share records per completed session per
24 hours. Referral incentives, leaderboards, and paid rewards are prohibited in
Beta.

## 12. Private database and access contract

Neither public client connects directly to the database. The approved boundary
is platform shell, versioned backend API, validation and authorization, then
private database.

Least-privilege roles are:

1. Assessment writer: create sessions and upsert answers; no arbitrary export.
2. Analytics writer: append allowlisted events; no raw-answer read.
3. Public share resolver: read only the public-safe projection.
4. Retention worker: delete expired records; no export.
5. Owner analyst: read approved private views; no schema modification.
6. Migration operator: schema changes only; not used at runtime.
7. Backup operator: backup and restore only.

Requirements:

- No public database read access
- No public raw-answer access
- Separate administrator authentication with MFA
- Reauthentication before raw-answer view or export
- Server-side credentials only
- No privileged secret in client bundles, Mini Program packages, source control,
  analytics, or logs
- Encrypted transport
- Encryption at rest and encrypted backups where supported
- Secret rotation and revocation
- Runtime input validation
- Parameterized database operations
- Event and property allowlists
- Rate limiting and idempotency
- Safe non-enumerating errors
- Development, preview, and production separation
- Synthetic development data only
- Regular backup restore tests
- Security alerts for failed admin access, unusual queries, large exports, and
  retention failures

Public API roles cannot select assessment answers. Public share lookup goes only
through the dedicated projection. A session capability permits writes only to
its one active session. A deletion capability requests deletion but cannot read
data. Revoked, expired, deleted, and unknown capabilities return equivalent
public errors.

Infrastructure may use a raw IP transiently in memory for security rate limiting
but does not retain it in the product database. If a persistent limiter key is
unavoidable, use a daily rotating server-keyed HMAC, retain it no longer than 24
hours, keep it outside analytics, and never use it for participant profiling.

## 13. Owner-only analytics and raw-session inspection

The normal public product has no link to the owner dashboard. The dashboard uses
separate authentication, MFA, short sessions, no search indexing, read-only
aggregate views by default, a separate raw-answer permission, and access audit
logging. `noindex` is not an authorization control.

Keep the dashboard visually simple, with a clear date range, cohort limitation,
metric-definition version, filters, accessible tables, and minimal decoration.

### Overview

- Tests started
- Tests completed
- Completion rate
- Active incomplete sessions
- Abandoned sessions

### Question funnel

Provide a 24-step Quick or 36-step Deep view. Every step shows reached, answered,
continued, dropped, and drop-off rate, plus an accessible table using the exact
definitions in this document.

### Platform, language, and acquisition

Break down started, active, completed, abandoned, completion rate, and median
abandoned progress by website/Mini Program, English/Simplified Chinese, and
direct/referral/campaign source.

### Results

Show completed result-code distribution only. Suppress cohorts smaller than 10
completed sessions and combine them under `Other low-volume results`. Filters
must not permit reconstruction of an individual record.

### Raw sessions

This separately authorized view may show only explicitly consented records:

- Anonymous session ID
- Mode
- Platform
- Locale
- Progress
- Current Yes/No answers
- Start time
- Last activity
- Completion state
- Source and campaign
- Result if completed
- Question and scoring versions
- First-save, last-update, and revision-count evidence

Never display capabilities, plaintext referral tokens, names, email, phone,
school identity, OpenID, exact location, raw IP, or fingerprint data. Raw access
requires reauthentication and audit logging. Unrestricted CSV export is not part
of Beta.

## 14. Audit logging

Administrative audit events record authenticated actor, allowlisted action,
object type and private reference, UTC time, success, and required reason for
exports or overrides. Audit logs never contain raw answer bodies, credentials,
capabilities, or bearer tokens.

Audit at minimum:

- Admin authentication success and failure
- Raw-session view
- Aggregate query export
- Raw-answer export if later approved
- Consent override
- Deletion processing and override
- Share revocation
- Retention configuration change
- Schema migration
- Secret rotation and authorization failure

Protect audit logs from ordinary application modification and restrict access to
the product owner or approved security operator.

## 15. Retention and deletion

Recommended Beta retention, subject to formal jurisdictional review:

| Data | Retention |
| --- | --- |
| Unconsented in-progress answers | Volatile only; no persistent raw storage |
| Consented current raw answers and timing buckets | 90 days after completion or abandonment |
| Private session metadata | 180 days |
| Product analytics events | 180 days |
| Installation linkage | 180 days after last activity |
| Share and referral records | 180 days after creation or last valid open |
| Expired public projection | Revoke or delete at expiry |
| Consent receipts | Session lifetime plus 24 months, subject to review |
| Admin audit logs | 12 months, subject to review |
| Encrypted rotating backups | Maximum 30 days |
| Irreversibly aggregated statistics | Longer only when individual reconstruction is not reasonably possible |

At persistent session creation, generate a high-entropy deletion capability,
store only its hash/HMAC, and offer the plaintext once as a deletion code or
privacy receipt. Provide a bilingual `Delete my anonymous data` workflow.

After valid proof:

1. Create an auditable deletion request.
2. Delete live answers, private session data, installation linkage, and
   linkable analytics.
3. Revoke or disconnect public shares according to approved user choice.
4. Clear private source-session references from any share allowed to remain.
5. Complete live-system deletion within the operational target of seven days.
6. Allow encrypted backups to expire within 30 days.
7. Return a non-identifying completion receipt.

If the user loses the deletion capability, the product may be unable to locate
the anonymous record without collecting identity. Disclose this limitation.
Irreversibly aggregated statistics cannot later be separated into an individual
record and must be explained in the full notice.

Withdrawing assessment-storage consent stops future persistent writes and
deletes or schedules deletion of retained raw answers. Withdrawing analytics
consent stops future events, clears local installation linkage, and deletes or
de-links prior installation-linked events where operationally feasible.

## 16. Growth metrics

Metrics are calculated only over clearly labelled consented cohorts and never
presented as complete-population truth.

- Test start rate = unique consented test starts / eligible consented landing
  views.
- Test completion rate = completed sessions / started sessions.
- Result-view rate = result-viewed sessions / completed sessions.
- Share initiation rate = sessions with share initiation / result-viewed
  sessions.
- Share handoff success = completed handoffs / initiated share attempts, only
  where the adapter has honest semantics.
- Referral-open rate = deduplicated referral opens / eligible created or
  successfully handed-off shares, with denominator labelled.
- Referred-test start rate = attributed referred starts / deduplicated referral
  opens.
- Referred-test completion rate = attributed referred completions / attributed
  referred starts.
- Completion-based viral coefficient = eligible unique referred completions /
  eligible unique originating completions.

Exclude confirmed automated traffic, duplicates, suspected self-referrals,
revoked shares, and events without required analytics consent. Do not invent
targets or external benchmarks.

## 17. August 12 Beta scope

### Must have

- A separately selected and approved private data platform that satisfies this
  contract; this document does not choose the vendor
- Concise English website and Chinese Mini Program consent summaries
- Separate optional assessment-storage and analytics choices, off by default
- Complete bilingual Privacy detail through progressive disclosure
- Versioned consent receipt
- Persistent session creation at consented test start
- Immediate per-answer upsert
- One current row per session and question
- Revision and idempotency enforcement
- Atomic session-progress updates
- Durable consented pending queue and retry
- Visible non-silent save failure
- Completed and partial session support
- Required progress fields and 24-hour abandonment worker
- Started, completed, active, abandoned, question drop-off, mode, platform,
  locale, and source reporting
- Core event allowlist
- Opaque referral code and seven-day attribution
- Public-safe website URL and Mini Program path
- Private API-only database boundary
- Owner MFA, read-only analytics views, raw-answer separation, and audit logging
- Retention and anonymous deletion workflow
- Environment separation, encrypted transport, protected backups, rate limiting,
  and input validation

If these privacy and security controls are not operational, raw-answer storage
must remain disabled for Beta and the storage opt-in must not be shown.

### Can wait

- Polished custom owner dashboard
- Data warehouse or external analytics platform
- Unrestricted CSV export
- Exact response timing
- Complete historical answer-value replay
- Cross-device attribution
- OpenID or user accounts
- Device fingerprinting
- Session replay, heatmaps, and pointer tracking
- Predictive abandonment or participant segmentation
- Multi-touch attribution
- Referral incentives and leaderboards
- Long-term resume after abandonment
- Advanced campaign hierarchy
- Acquisition-poster QR or Mini Program code
- `share_completed` where honest platform semantics are unavailable

## 18. Consistency and release gates

The website and Mini Program must produce the same result for the same answers,
the same result code, result-content version, public-safe payload, attribution
meaning, event meaning, consent meaning, and lifecycle state. Deployment rejects
incompatible client, bank, scoring, content, event, or payload versions rather
than silently mixing them.

This contract does not authorize database implementation, vendor selection,
formal question-bank creation, public launch, or raw-answer collection by itself.
Implementation begins only after the applicable architecture, security, privacy,
hosting-region, platform-policy, and legal-review gates are approved.
