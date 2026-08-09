# Study Abroad Personality Platform — Product V2 Specification

## 1. Entertainment-First Identity

The product is a humorous, entertainment-first personality test themed around studying abroad and overseas life. It is designed primarily for jokes, emotional resonance, screenshots, avatar customization, and social sharing. The intended reaction is: “This is ridiculous, but why does it feel so accurate?”

It is not a serious study-abroad planning, counselling, or analysis service. It is not a psychological test, mental-health assessment, or diagnosis. It is not affiliated with MBTI, The Myers-Briggs Company, SBTI, or any other personality-test brand.

For the Identity layer, the approved editorial-feel balance is:

- Approximately 40% behavioral truth and personality mechanism
- Approximately 30% dramatic, playful, internet-native characterization
- Approximately 30% highly specific study-abroad and international-student texture

These percentages describe the overall editorial feel, not mechanical sentence
or word quotas. The target is high-specificity behavioral recognition—an
entertaining, surveillance-like familiarity that makes a reader feel closely
observed without implying surveillance, personal-data collection, diagnosis,
or scientific accuracy.

Do not use SBTI as the product name or copy any SBTI questions, wording, result names, report structure, artwork, interface, code, or branding. The same originality boundary applies to MBTI and every other personality-test product.

### Candidate landing-page positioning

The first screen must immediately feel relevant before, during, and after
studying abroad rather than appearing to serve applicants only. Candidate copy,
not production-final copy, is:

- Hero: `You changed countries. What changed in you?` / `留学这件事，到底把你的哪套“默认设置”改了？`
- Pre-Abroad: `Still comparing futures in 17 tabs?` / `还在十几个标签页里比较不同版本的未来？`
- In-Abroad: `Deadlines, group chats, and ‘what’s next’ all running at once?` / `DDL、群聊和‘下一步怎么办’同时后台运行？`
- Post-Abroad: `Came back, but some settings never switched back?` / `人回来了，但有些默认设置好像没切回来？`
- Assessment-entry prompt: `Choose a test to discover your study-abroad personality.` / `选择一个测试你的留学人格吧！`
- Assessment modes: `Quick Test` / `极速测试` and `Advanced Test` / `进阶测试`

The landing page keeps one primary conversion area, low text density, a mobile-first
composition, and visible relevance to all three stages. The supporting concept
is: before you go, while you are there, or after you come back, the assessment
should feel relevant.

## 2. Fixed Library of 81 Results

The model has exactly four result positions and exactly three possible values per position:

`3 × 3 × 3 × 3 = 81`

The approved system uses exactly 12 globally unique letters, three per position. It does not reuse MBTI meanings. Ambiguous glyphs such as O/0, I/l, and S/5 are avoided. There is no fifth badge.

The four positions and their permanent code order are:

1. **Exploration Approach / 新环境探索方式** — `N` Navigator / 定向者, `B` Browser / 试逛者, `D` Diver / 入场者
2. **Task and Planning Approach / 学习与任务推进方式** — `W` Coordinator / 统筹者, `X` Streamliner / 简化者, `Z` Pacer / 节奏调配者
3. **Social Connection Style / 社交连接与表达方式** — `G` Gatherer / 组局者, `K` Kindler / 点火者, `L` Responder / 回应者
4. **Uncertainty Response / 压力与变化应对方式** — `C` Clarifier / 理清者, `R` Rerouter / 换轨者, `U` Stabilizer / 缓冲者

Type codes always use exploration + task/planning + social connection + uncertainty response and match `[NBD][WXZ][GKL][CRU]`, for example `NWGC`, `BXLR`, and `DZKU`. The type-system version is `v3.0.0`. Old 256-type codes are invalid under this version and are never converted at runtime; any historical record preserves its original type-system and scoring versions. Observable behavior drives scoring. Entertainment writing and sharing treatments never participate in type-code calculation.

The product uses exactly 81 fixed, pre-authored personality-result records. This is an original entertainment-oriented behavioral framework, not a psychological diagnosis, scientifically validated personality measure, or ability ranking. Each record has a predetermined:

- Four-letter code
- Chinese name and English name
- Chinese and English taglines
- Pixel-art avatar
- Short bilingual public summary
- Share-card lines
- A reference to the shared entertainment disclaimer

Future paid or unlocked entertainment copy is versioned separately from this
minimal public identity. Its canonical structure is Identity, four familiar
real-life scenes, Superpower With Fine Print, Day in the Life, and the
commercially applicable perler area/status. Access or payment state is not
stored in either personality-content record.

### Result naming and editorial voice

The 12 Style names remain neutral behavioral labels. The 81 fixed result
identities use an original viral archetype layer: internet-native,
study-abroad-aware where useful, lightly exaggerated, memorable, and safe to
send to a roommate or group chat. Chinese and English are independently native
and preserve equivalent energy without forced literal translation. Humor comes
from recognizable behavior, never intelligence, maturity, moral worth,
protected-class stereotypes, diagnosis, humiliation, or imitation of another
personality project. `PERSONALITY_IDENTITIES_V1.md` and its restricted candidate
registry define all 81 final-candidate names, hooks, and internal rationales;
NWGC is anchored to `人形留学项目经理` / `The Groupchat General`. NWGC alone now
has a restricted `nwgc-result-content-v1-candidate.3` Identity and Full editorial
candidate frozen as the current gold-standard editorial benchmark. Six additional
restricted calibration candidates (`NWGR`, `NXLU`, `BWKC`, `BZLU`, `DWKR`, and
`DZGC`) stress-test that benchmark across distinct behavioral combinations. The
remaining 74 Full interpretations remain unauthored, and calibration candidates
require bilingual editorial review before they can be frozen.

Runtime behavior is:

`User answers → deterministic scoring → one fixed result code → load the approved result record`

Requirements:

- No real-time AI-generated personality reports
- No dynamically invented names or avatars
- No random scoring or result selection
- Every code must be reachable through valid answers
- The same valid answer set always returns the same code
- The same code always loads the same approved core identity and base avatar
- Cosmetics remain separate and never change type, scoring, or interpretation

Avatars may be assembled from validated modular layers during development, but all 81 final combinations require fixed, reviewed appearances.

## 3. Two Assessment Modes

Both modes use the same four-position model, deterministic scoring rules, documented tie rules, and fixed 81-result library.

### Quick Test

- Exactly 24 required questions: six per result position
- Each dimension compares all three unordered pairs of its three Styles twice in distinct scenarios with reversed direction
- Every Style participates four times, mapping to Yes twice and No twice
- The current presentation candidate shows one short prompt and two explicit,
  equally weighted behavioral options labelled A and B
- A maps to the existing `yesStyleId` path and B maps to the existing
  `noStyleId` path; every answer still awards exactly one point to one
  same-dimension Style
- Intended completion time of approximately 3–5 minutes
- Routes into the same fixed 81-result library
- Produces a compact entertainment result
- Public wording calls it a “quick match” and never calls it inaccurate

### Deep Test

- Exactly 36 required questions: nine per result position
- Each dimension compares every Style Pair in three distinct scenarios with a
  fixed, globally balanced 2/1 direction orientation
- Every Style participates six times, mapping to Yes three times and No three times
- Every question accepts only `Yes / 是` or `No / 否`, with the same fixed
  one-point rule as Quick
- More indirect, situational, and emotionally revealing wording
- Better separation of close-scoring styles
- Routes into the same fixed 81-result library
- Produces the complete entertainment report

Public wording may say: “More carefully captures your tendencies in situations
like these.” It must not claim scientific precision, clinical accuracy,
psychological validity, or guaranteed truth.

### Product Rule 34 — Dual Assessment Entry

The Landing Page visibly presents two assessment modes immediately below the
prompt `Choose a test to discover your study-abroad personality.` /
`选择一个测试你的留学人格吧！`: `Quick Test` / `极速测试` and `Advanced Test` /
`进阶测试`. Simplified Chinese remains the default, and the shared language
control remains fixed as `中文 / EN`.

Quick is the currently implemented 28-screen assessment. Advanced is an
approved product mode with a 36-question personality bank candidate. Its
40-screen flow is available from the Landing at `mode=advanced` and appends the
same four non-scoring State questions used by Quick. Both modes share the same
81-type identities, deterministic scorer, State taxonomy, and locked Result
Gate. Existing internal `Deep Test` terminology may continue to describe the
longer assessment model, while the public English Landing label is `Advanced
Test` and the public Chinese label is `进阶测试`.

## 4. Study-Abroad Stage Compatibility

The audience includes people before, during, and after studying abroad. The
personality system and all 81 core identities remain stage-independent: stage
does not change question scoring, the four-letter code, or result selection.
Core and premium entertainment copy must remain understandable across all three
stages and must not assume that the reader currently lives abroad. Content may
use stage-aware scenarios where useful, but Beta does not require a stage field
or user profile solely to select personality content.

## 5. Emotionally Resonant Entertainment Writing

Future paid or unlocked result content is entertainment-first and may contain:

- An affectionate, recognizable state reveal
- A playful day-in-the-life timeline
- Short inner-monologue or inner-OS lines
- Relatable scenes from study, campus, moving, cities, housing, work, social
  life, and everyday routines
- Mild observational teasing and a playful closing line

The intended response is “this feels suspiciously like me,” not “this tells me
how to live my life.” Prefer observational scenes, playful contradictions, and
phrases such as “You might be the person who...”. Avoid therapy, coaching,
motivational-speaker, horoscope-certainty, deterministic, moralizing, or
authoritative tones.

Paid content must not provide life or self-improvement plans, career or
university matches, admissions or immigration guidance, psychological advice,
prescriptive recommendations, or predictions of success or failure. Do not use
“you should,” “you need to,” “you always,” or similar certainty as a substitute
for observation.

## 6. Fixed Result Data Structure

`src/content/results/` owns the platform-neutral contracts. The minimal public
identity and future premium entertainment content are separate, fixed bilingual
records keyed by the canonical type code. The premium contract contains no
payment or entitlement state; a future access system decides whether it may be
shown.

All content is authored and reviewed before release. Runtime code only selects
and displays approved content; it does not generate reports. Every result
receives bilingual editorial review for humor, cultural sensitivity,
stereotypes, offensive language, diagnostic or predictive claims, tone, and
translation equivalence. The entertainment disclaimer has shared English and
Simplified Chinese candidate copy and still requires launch legal review.

## 7. Public Versus Premium Entertainment Content

A minimal public result includes:

- Code, bilingual title, pixel avatar, and bilingual tagline
- Bilingual short summary
- Entertainment disclaimer
- Privacy-safe share treatment

A future paid or unlocked entertainment result may additionally include:

- State reveal
- Day-in-the-life timeline
- Inner-OS lines
- Relatable moments
- Playful closing observation

Both remain entertainment-oriented and non-advisory. Assessment mode and access
status do not alter the underlying personality type or its fixed identity.

### Natural transition into a future paid unlock

After assessment completion, the product should move naturally from the free
teaser into a future unlock: the result has already been generated and is
waiting, while only the first half of one teaser sentence is readable for free.
The continuation, personality code, personality name, full pixel avatar, full
State reveal, and premium entertainment content remain locked.

The intended feeling is: “You have already finished the interesting part. Your
result is waiting.” Avoid aggressive sales language, claims such as “cheap” or
“best value,” fake scarcity, countdowns, and false discounts. Exact pricing
remains unresolved. “One-time unlock” and “no subscription” may appear only if
those commercial rules are approved at the payment milestone. Payment and
entitlement affect access only; they never affect scoring, personality identity,
or State classification.

## 8. Questionnaire and Scoring Principles

The deterministic V2 MVP scoring rules and their approved implementation status
are maintained in [`SCORING_SYSTEM_V2.md`](SCORING_SYSTEM_V2.md). That document is
the single scoring specification; this section retains only product-level
principles.

For both modes:

- Use original questions only; copy no MBTI or SBTI questions
- Compare two reasonable observable behaviors from one dimension in every
  question
- Keep the two compared behaviors explicit and equally weighted in the active
  presentation contract
- Preserve the binary scorer adapter: the first option maps to `yes` and the
  second option maps to `no`
- Use fixed, validated direction balance; never reverse meanings at runtime
- Show no result letters in questions
- Avoid obviously good or bad answers and easy code-forcing
- Use deterministic, framework-independent TypeScript scoring
- Use no randomness; identical answers produce identical results
- Require all questions
- Return explicit typed errors for incomplete, invalid, or malformed input
- Document score calculation and deterministic tie resolution
- Test scoring without React, Next.js, browser APIs, or database SDKs

The approved breaking scoring-rules version is `binary-scoring-81-v1`. Quick uses
24 questions and Deep uses 36. Both award exactly one point per answer and use
the deterministic Pair and tie rules in `SCORING_SYSTEM_V2.md`. The fixed
bilingual Quick bank `quick-81-v1-rc.1` has passed structural validation and
controlled editorial review. Its status is Release Candidate, not final
production, and its frozen prompt SHA-256 remains
`53fdb79b1df1cbe1ee5b9a32d4781f7e0a7a45b3e8753219255269619fb9af57`.
The `quick-81-v1-rc.3` candidate preserves every RC1 scoring field and direction
while refining all 24 explicit A/B scenarios for stronger behavioral
discrimination, balanced desirability, and mobile readability. The separately
authored `advanced-81-v1-candidate.2` applies the same standard across 36 richer
scenarios without changing the scoring model. Every formal
question must be fixed, pre-authored, versioned, concise, and never generated or
paraphrased at runtime. English targets 14–22 words with a hard maximum of 28;
independently edited Simplified Chinese targets 22–36 characters with a hard
maximum of 44. At 390px, copy targets two to three lines and has a hard maximum
of four at the approved default typography.

For the Beta, `quick-81-v2-candidate.3` composes the 24-question
`quick-81-v1-rc.3` A/B candidate with four non-scoring
current-state screens. The original `quick-81-v1-rc.1` bank remains unchanged
and recoverable as the frozen scoring-copy baseline.
Those screens record one of three journey stages, primary and optional distinct
secondary focuses from six fixed categories, and one of four generic activity
phases. This coarse snapshot personalizes future result content only; it never
changes Style scores, tie-breaks, or the four-letter personality code.

### Product Rule 35 — Entitlement and paywall contract

Both Quick and Advanced remain free to complete, and unpaid users receive only
the approved public Result Gate teaser. Quick personality identity unlock is
¥2.99; Quick full entertainment result is ¥7.99; its optional perler-pattern
add-on is exactly ¥1.00, making Quick full plus perler ¥8.99 total. Advanced
personality identity unlock is ¥4.99; Advanced full entertainment result is
¥8.99 and includes its perler pattern. All prices are RMB. There is no
subscription. WeChat Pay and Alipay remain possible future Web payment
directions, subject to capability research and legal/provider review; neither
is guaranteed or integrated.

Entitlement controls content access only and cannot affect personality scoring
or State classification. The paid identity includes the personality code, name,
and complete full-body portrait. In future unlocked layout, the personality name
appears directly below the portrait; code placement remains unfrozen. Locked
payloads must be withheld at a server-authorized boundary, never shipped and
concealed with CSS or client state. The full canonical pricing, capability,
security, sharing, layout, and refund-candidate contract is
[`ENTITLEMENT_PAYWALL_V1.md`](ENTITLEMENT_PAYWALL_V1.md).

The shared locked Result Gate now includes Result Unlock Selection UI V1 for
internal QA. Quick presents Identity and Full tiers with an optional, initially
unselected perler add-on available only with Full. Advanced presents Identity
and Full tiers, with perler included in Full. Selection is volatile UI state,
does not create an order or entitlement, and reveals no locked payload. Payment
providers remain unconnected; the action reports that payment is unavailable.

### Product Rule 39 — Minimal Result Gate

The unpaid Result Gate uses only three primary product sections: the public
Study Abroad State teaser, the locked abstract personality silhouette, and the
unlock-selection UI. The former large completion introduction and duplicated
premium-content summary panel are intentionally removed. This reduces
redundancy and keeps attention on the sequence teaser → locked identity → unlock
choice without changing the public/restricted content boundary.

State Result Content is modular and candidate-versioned: 18 Stage × Focus
teaser/locked-continuation pairs and 72 Stage × Focus × Activity Phase titles.
An unpaid response exposes only its teaser; locked continuations, phase titles,
and restricted focus identities must not be shipped to an unpaid client and
then hidden visually. Personality identity remains independent. Secondary focus
is reserved for a future short “Background Tab,” not a second full report.
Long-form State copy remains un-authored.

### Product Rule 40 — Web-Only Universal Compatibility

ROAMTYPE has exactly one production frontend: the responsive Web application.
The WeChat Mini Program roadmap, UI, adapters, assessment/result/payment flows,
and parity requirement are cancelled. Normal HTTPS Web links should remain
usable in the WeChat in-app WebView where modern standards are supported; this
does not create a Mini Program. `WEB_PLATFORM_COMPATIBILITY_V1.md` defines the
canonical device, browser, input, accessibility, network, performance, asset-
delivery, release-matrix, and compatibility-severity contract.

### Product Rule 41 — Server-Side Result Delivery & Entitlement Enforcement

The Web client receives only the minimum result payload authorized for its
current server-verified entitlement. Production result issuance uses the shared
deterministic scorer, but the server validates the submitted assessment evidence
and recomputes the canonical result; it never trusts a client-claimed
PersonalityTypeCode, entitlement, or payment outcome. Opaque result-session IDs
identify records but do not grant access. Public, Identity, Full, and Perler
payloads are structurally separate, and protected portrait/perler references
are delivered only after authorization. The canonical trust, payload, API,
asset, privacy, and threat-control contract is
`SERVER_RESULT_ENTITLEMENT_V1.md`.

Deep questions may be indirect, but not deceptive, coercive, or clinically framed. Do not present close scores as unsupported scientific percentages.

## 9. Pixel Avatars, Customization, and Share Cards

### Pixel-avatar contract

Use original data-driven pixel art on a logical 64×64 grid. Standard export is 256×256; optional large export is 512×512. Use nearest-neighbor scaling, no source antialiasing, transparent backgrounds, a controlled indexed palette, shared anchors, and explicit z-order.

The four result positions control four separate personality layers. Result and cosmetic layers are separate. All 81 base combinations must be automatically generated and validated, then manually reviewed in a contact sheet. CSS motifs are secondary decoration only.

### Product Rule 28 — Low-pixel, bead-friendly portrait art

Production personality portraits must be deliberately low-pixel but visually
high quality. Each portrait needs a strong silhouette, large coherent color
regions, minimal one-pixel noise, minimal micro-detail, and restrained flat
shading. Gradients and source antialiasing are not allowed. Portraits use a
limited reusable palette, nearest-neighbor scaling, and an isolated asset with
no background or environment; transparency is used where appropriate.

The palette must be designed so that a future perler-bead pattern can map its
colors to common colors sold in the Chinese hobby market. This rule does not
freeze brand or bead color codes yet. The production goal is consistently
low-pixel, high-quality, and bead-friendly artwork.

### Product Rule 30 — Full-body, distinct, stereotype-safe portraits

Every production personality portrait is full-body rather than a bust. The 81
portraits should become visibly collectible and distinct through clothing,
posture, shoes, bags, carried objects, and accessories. Props should vary and
remain meaningful instead of accumulating as visual clutter.

Portrait design must not encode or imply moral value, intelligence, wealth,
race, nationality, medical status, or diagnosis. The current landing-page
portrait is only an illustrative specimen; it is not an approved personality
identity, result code, or substitute for the eventual reviewed 81-portrait
library.

### Product Rule 33 — Locked pixel silhouette clarity

The locked Result Gate uses a clearly readable but non-identifying pixel
silhouette as a preview of the future collectible portrait. It uses a strong
outer contour, moderately dense pixel blocks, simple interior color and depth
separation, and a crisp pixel-native shadow. The placeholder remains abstract,
bead-friendly, and subordinate to the surrounding result hierarchy while
creating curiosity about the actual full-body portrait.

This rule applies only to the locked placeholder. It does not replace Product
Rules 28 and 30 for final production personality portraits.

### Free MVP customization

The MVP includes a small free avatar editor and a complete usable base avatar. Users may preview, apply, and remove a limited free cosmetic set. Cosmetic IDs are stored separately and never alter result content or analysis.

### Share-card contract

The MVP has one PNG format: 1080×1350 pixels, portrait 4:5. A serializable platform-independent model uses result code, locale, cosmetic IDs, and template ID. The initial web implementation uses a server-side image endpoint, making output reproducible from the same inputs.

Cards use original local assets and approved localized content. They may show product name, code, name, avatar, tagline, one humorous insight, cosmetics, and an entertainment disclaimer. They exclude answers, emails, account IDs, and sensitive analytics identifiers. Shared links preserve locale.

### Privacy-safe sharing and referral loop

Sharing is an approved product-growth loop on the Web product:

1. A user completes a test and receives a fixed result name, code, description,
   and pixel avatar.
2. The user deliberately selects Share Result.
3. The platform creates a public-safe share record and an opaque random referral
   code that reveals no session, identity, answer, timestamp, or database
   sequence.
4. The destination shows the approved result preview and the call to action
   `Find your study-abroad type` in the active locale.
5. A referred visitor may start without login, and consented referral progress
   uses the shared attribution semantics in
   [`DATA_PRIVACY_ANALYTICS_V1.md`](DATA_PRIVACY_ANALYTICS_V1.md).

Public result and share surfaces must never expose raw answers, private session
IDs, consent choices, response-quality flags, account identity, exact timestamps,
or hidden attribution metadata. The first clean 4:5 identity card contains no QR
code. Any future acquisition-poster variant requires a separate template and
review.

## 10. Web Product, Localization, Privacy, and Engineering

Product Rule 40 establishes ROAMTYPE as one Web-only production product. The
former simultaneous Website and WeChat Mini Program target is cancelled. The
Web interface, deployment, privacy infrastructure, and browser/device review
remain subject to their applicable completion gates. See
`WEB_PLATFORM_COMPATIBILITY_V1.md`.

### Shared

The Web product and future backend services use the same versioned:

- Four-dimension type system and 81 fixed result codes
- Deterministic `binary-scoring-81-v1` implementation
- Question-bank data and question-bank versions
- Result records and result-content versions
- Analytics event vocabulary and metric definitions
- Consent keys, privacy rules, retention rules, and deletion semantics
- Anonymous session and per-answer persistence contracts
- Public-safe share payload and referral-token rules
- Acquisition and referral attribution semantics
- Backend data contracts and validation rules

The same valid answer set, question-bank version, and scoring-rules version must
always produce the same result code. Web presentation, navigation, storage,
sharing, and accessibility adapters must not fork the domain logic.

### Product Rule 29 — Universal responsive presentation

The Web product must treat phone, tablet, laptop, desktop, and large-display
viewports as first-class presentation targets. Responsive behavior is not a
desktop layout scaled down: layouts must reflow and reprioritize for the
available viewport while preserving every important action. Review at roughly
320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, and 1920+ CSS pixels.

No critical interaction may depend on hover, a precise mouse pointer, or a wide
viewport. Optional browser capabilities require a standards-based fallback.
Touch targets must remain usable, text readable, and layouts free of horizontal
overflow. Phone presentation is a product requirement, not a secondary
adaptation. The Web product defaults to Simplified Chinese and supports English.

### Product Rule 31 — Consistent language-switch order

Every shared ROAMTYPE bilingual language control uses the fixed visual order
`中文 / EN`: Chinese is on the left and English is on the right. The positions
never swap when the selected language changes. Simplified Chinese remains the
default locale, and English remains supported across website, assessment,
future result, paywall, recruiter-facing, and legal interfaces wherever this
shared switch appears.

### Product Rule 32 — One focus decision per screen

Primary Focus and Secondary Focus are two separate assessment screens. Q26 is
the required Primary Focus decision. Q27 is the optional Secondary Focus
decision and includes an explicit none option; it must exclude or clearly
disable the already-selected Primary Focus. They may not be combined into a
multi-select interaction or one shared screen. One decision per screen lowers
cognitive load, clarifies hierarchy, improves mobile interaction, and preserves
the distinction between primary and secondary attention. The assessment remains
exactly 28 question screens.

[`DATA_PRIVACY_ANALYTICS_V1.md`](DATA_PRIVACY_ANALYTICS_V1.md) is the canonical
implementation contract for consented assessment storage, analytics, referral
attribution, private records, owner access, retention, deletion, and the August
12 data scope. [`SCORING_SYSTEM_V2.md`](SCORING_SYSTEM_V2.md) remains the sole
scoring specification.

### Website-only

The website defaults to Simplified Chinese and supports English. Initial routes
are `/en/` and `/zh-CN/`; URL locale is authoritative, and the website default
and missing-locale fallback are Simplified Chinese. A first-party preference may remember
the last valid locale. The server renders the correct `html lang`, metadata,
Open Graph result preview, and canonical share URL.

Website sharing uses the Web Share API when available, with copy-link and clean
result-card download fallbacks. Referral URLs contain only the public opaque
referral code and locale-safe public path data.

### Concise public interface

The public interface must remain simple, spacious, calm, and low-text:

- Use one primary action per screen where practical.
- Prefer one short sentence over an explanatory paragraph.
- Use progressive disclosure for full privacy and legal information.
- Do not expose database, session, analytics, referral, or tracking terminology
  in the assessment interface.
- Show only one language at a time.
- Questionnaire screens prioritize progress, the question, neutral and equally
  weighted behavioral choices, and minimal Back/Exit/language navigation.
- Pixel art supports identity and sharing without reducing reading clarity.

The website uses a functional, keyboard-accessible language selector in the
header. Only one language is visible at a time. Questions, answers, results,
avatars, accessories, controls, and share cards follow the active locale.
Automated checks require complete translations.

All flows require semantic HTML, keyboard operation, visible focus, adequate contrast, logical focus order, responsive layouts, reduced-motion support where applicable, accessible errors, and pre-deployment accessibility review.

Anonymous use and no-login Beta participation are required. Raw Yes/No answers
may be persistently stored only for sessions where anonymous
assessment-storage consent is granted. Analytics consent is a separate optional
choice and never grants raw-answer-storage permission.

For a storage-consented assessment, create the private session when the test
begins and persist every answer immediately through the approved idempotent
upsert and retry contract. Incomplete consented sessions are first-class private
records. A Back action safely updates the one current answer for that question;
temporary network failure must not silently lose a consented answer. Scoring
remains deterministic and independent from storage and analytics.

The product owner requires MFA-protected, audited access to owner-only aggregate
analytics and a separately protected raw-session view for explicitly consented
records, including incomplete tests. Public users and share visitors can never
read private assessment records.

Do not collect names, emails, phone numbers, school identity by default,
exact location, raw retained IP addresses, device fingerprints,
or hidden identity matches. Ordinary analytics events never contain raw answer
sequences. Answer-level research is governed by the separate assessment-storage
choice and the canonical privacy contract.

Domain modules may include `src/domain/questions`, `scoring`, `results`, `avatar`, and `share-card`, plus `src/content/locales`, `results`, and `accessories`. Domain logic has no React or Next.js dependency; scoring has no browser or database SDK dependency. Use strong TypeScript types and runtime validation.

Tests cover scoring, ties, typed errors, reachability of all 81 codes, malformed codes, record completeness, translations, avatar layers, cosmetic separation, and reproducible share cards. CI runs linting, type checks, tests, and production builds. Deployment and privacy-safe analytics are documented.

### Approved UI quality bar

The final UI must be original rather than imitating official MBTI pages,
polished, youthful, lightly entertaining, collectible in feel, and suitable for
public release and a professional Co-op portfolio. Pixel art is a core brand
element within a coherent visual system, not decoration added to unrelated
components. Design is mobile-first while remaining strong on desktop;
Chinese and English typography must both feel natural. Motion is restrained,
smooth, purposeful, and compatible with reduced-motion preferences. Pages must
load quickly, preserve adequate text contrast, support keyboard use and basic
accessibility, keep the questionnaire flow easy to follow, and produce result
views designed for screenshots and sharing.

The implementation must not retain the default Create Next App appearance, use
a generic SaaS dashboard treatment, rely on cheap large AI-style gradients, or
pile up glass effects, glowing borders, and purposeless animation. Pixel styling
must never reduce readability, and an off-the-shelf template with copy swapped
in is not acceptable.

UI work is a separate staged effort: visual-direction exploration, design
tokens, core components, high-fidelity landing-page prototype, high-fidelity
questionnaire prototype, high-fidelity result-page prototype, mobile review,
and real browser interaction testing. This approval records the quality bar; it
does not mark any UI implementation complete.

## 11. Legal and Compliance Gates

### Intellectual property

- All questions, answers, codes, names, reports, avatars, accessories, layouts, and assets must be original or properly licensed
- Do not copy MBTI, SBTI, or another personality-test product
- Do not use another product’s trademark in the product name, domain, logo, or marketing
- Maintain asset, font, icon, and code licence records
- Conduct trademark and domain checks before public launch

### Repository privacy and proprietary implementation

The production and commercial repository remains private for now. Co-op
applications do not imply publishing the complete repository. Before applying,
deliberately choose whether to create a recruiter-safe showcase repository, a
selectively published code sample, or another controlled technical
demonstration. Never automatically expose the full commercial repository,
proprietary content library, payment logic, restricted result content, or
private infrastructure.

Client-side code must not be described as impossible to copy through “frontend
encryption.” Valuable implementation or content that does not need to exist on
the client should remain server-side. Obfuscation is not a security boundary;
at most, it is an optional inconvenience layer alongside copyright and Terms
restrictions. Concrete protection mechanisms require later implementation and
review.

### Protect the product, expose the engineering

Protecting proprietary product and content assets and showing genuine
engineering ability to recruiters are complementary goals. The commercial
repository remains private, while a future recruiter-facing experience should
make the implemented engineering legible without exposing the complete source
or protected content library.

Recruiters must not have to complete all 28 questions to evaluate the project.
A future fast path—such as `View Demo Result`, `View Technical Case Study`, or
`How This Was Built`—should communicate product quality and engineering depth
within roughly the first minute:

- 0–10 seconds: understand the product;
- 10–30 seconds: see real interaction or a concise assessment preview;
- 30–45 seconds: open a representative demo result;
- 45–60 seconds: see architecture, engineering decisions, tests, and technical
  evidence.

The exact route or format remains unresolved; candidates include `/recruiter`,
`/engineering`, `/how-it-was-built`, a technical case study, or a recruiter-safe
public code-sample repository. Where actually implemented, it should explain
the deterministic 81-type system, Quick V2 composition, Study Abroad State
Layer and scoring isolation, versioned assessment and content contracts,
bilingual and shared-core architecture, automated testing, privacy and
protected-content boundaries, and performance, accessibility, and deployment
evidence. Entitlement, backend, payment, and usage evidence may be shown only
after they genuinely exist; metrics must never be fabricated or frozen into
permanent marketing copy when they will change.

Future résumé and case-study positioning should present this as a full-stack
engineered product—not merely an “MBTI website” or “personality quiz”—and should
emphasize verified implementation: deterministic architecture, separate
current-state personalization, validation and testing, deployment,
privacy/security, protected commercial content, and Web/backend shared-core
design where implemented. MBTI must not be used as the product brand, and final
résumé claims wait until their underlying features exist.

### Claims

- Clearly label the product as entertainment
- Do not claim scientific validity, clinical accuracy, diagnosis, or professional guidance
- Do not guarantee admissions, visas, employment, immigration, relationships, or life outcomes
- Marketing statements must accurately describe the product

### Users

- MVP users are aged 18+
- Do not market to children
- Opening to minors requires separate legal, privacy, content, and payment review

### Privacy

- Anonymous use should be possible by default
- Do not require names, precise birthdays, contacts, health data, immigration documents, or sensitive identity information
- Do not collect full answer sequences in ordinary analytics
- Provide a privacy policy and deletion process before public launch
- Review cross-border data handling before serving mainland-China users
- Answer-level research requires separate consent

### Content safety

- Do not target jokes at protected or sensitive traits
- Do not humiliate users or imply therapy or psychological treatment
- Do not encourage self-harm or dangerous behavior
- Provide a visible report and complaint channel before public launch

### Monetization

- No payment in MVP
- Future cosmetics use clear direct prices
- No blind boxes, loot boxes, paid random draws, fake scarcity, or manipulative countdowns
- Payment, tax, consumer, refund, platform, and business-registration review is required before monetization

### Mandatory launch gate

Do not publicly launch or monetize until completing the applicable gates:

- Product-name and trademark review
- Domain review
- Asset and font licence records
- Privacy policy and terms of use
- Data-flow map and security review
- Humor and content-safety review
- Accessibility and platform-policy review
- Payment and refund review before monetization
- Qualified legal review for actual launch jurisdictions

No specification or review can guarantee zero legal risk.

## 12. MVP Scope

The MVP includes:

- One Web-only production client
- Simplified-Chinese-default, English-supported website presentation
- Functional locale switching with only one language visible at a time
- 24-question binary quick test and 36-question binary deep test
- Deterministic scoring and a fixed library of 81 records
- Reachability validation for every code
- One approved base pixel avatar per type
- Stage-compatible result content that does not alter scoring
- Small free avatar editor and one share-card format
- Responsive, accessible flows
- Automated tests and CI
- Public deployment only after compliance gates
- Separate anonymous assessment-storage and analytics consent choices
- Immediate idempotent persistence of every consented answer
- Stored incomplete consented sessions and a deterministic 24-hour abandonment rule
- Owner-only aggregate analytics and separately protected raw-session inspection
- Privacy-safe Web sharing and referral attribution
- Use without login or unnecessary identity data
- Small beta with honestly reported feedback

The MVP excludes:

- Real-time AI-generated reports
- Payments, paid cosmetics, and a large marketplace
- Physical products and perler-bead export
- Additional languages
- User accounts or login requirements
- Referral incentives, leaderboards, or cross-device identity matching
- A large analytics platform beyond the approved minimal Beta contract

Engineering depth and review quality take priority over feature quantity.

## 13. Content-Production Risk and Staged Delivery

Producing and reviewing 81 fixed results, two languages, stage-compatible
entertainment copy, and 81 avatars is the largest schedule risk.

Required stages:

1. Finalize the four positions and 12 Styles
2. Validate scoring with a small result subset
3. Complete 12 representative result records
4. Review tone and sharing performance
5. Expand to 27 results
6. Expand to all 81 results
7. Perform complete bilingual, legal, cultural, and visual review

The final product remains an 81-result system. Internal development and beta may use smaller reviewed batches clearly marked incomplete. Public launch requires the complete library and applicable launch gates.

## 14. Existing-Project Status

- `PRODUCT_PLAN.md` preserves the deprecated eight-profile direction for historical context.
- `UI_DESIGN_BRIEF.md` targets that former direction and is superseded as a V2 implementation brief.
- `TYPE_SYSTEM_V2_CANDIDATES.md` preserves the candidate analyses and records the completed type-system review.
- The repository homepage now contains the bilingual ROAMTYPE landing-page V2
  prototype and one explicitly illustrative portrait specimen. The Quick and
  Advanced questionnaire flows are implemented; no result library or production
  avatar system has been implemented.
- The framework-independent V2 type-system foundation is the first approved implementation layer.
- The framework-independent scoring data contract, validator, and deterministic engine implement `binary-scoring-81-v1` as documented in `SCORING_SYSTEM_V2.md`; fixed bilingual Quick bank `quick-81-v1-rc.1` remains the frozen baseline, `quick-81-v1-rc.3` is its behavioral-discrimination A/B candidate, and `advanced-81-v1-candidate.2` is the separate 36-question Advanced candidate used by the available 40-screen Advanced flow.
- ROAMTYPE uses the approved field-guide editorial direction on the implemented
  landing prototype; broader page and component implementation has not begun.
- Product Rule 40 cancels the WeChat Mini Program roadmap. The responsive Web
  application is the canonical and only production client; final deployment
  and real-browser/device compatibility review remain incomplete.
- `DATA_PRIVACY_ANALYTICS_V1.md` records the approved anonymous consent, per-answer persistence, partial-session, owner-access, analytics, sharing, referral, retention, and deletion contract; no database or API has been implemented and no database vendor is selected.
- `src/content/results/` defines the result contracts and the restricted
  final-candidate 81-name registry; no premium-content library or production
  portrait library has been authored.
- The platform-neutral Study Abroad State foundation defines three stages, six
  focuses, four activity phases, and the `quick-81-v2-candidate.3` composition;
  no State-specific result copy or persistence has been implemented.
- Payment and monetization proposals are not marked complete by this approval.

## 15. Open Decisions

Unresolved decisions include:

- Final bilingual entertainment identities and manually reviewed copy for all 81 results
- Whether future optional stage-aware scenarios are needed without changing scoring
- Result-specific versus reviewed modular long-form content
- Avatar-layer assignments, palette, and production workflow
- Free cosmetic catalog and editor limits
- Share-card endpoint, caching, and abuse controls
- Whether any future feature requires accounts
- Database and hosting vendor selection
- Mainland-China deployment and cross-border data approach
- Future payment, consumer, and physical-product compliance

## 16. Rule 36 — Digital Content Delivery and Refund Acknowledgement

Before any future unlock transaction can proceed, the Result Unlock interface
must show a concise bilingual notice and require a separate, unchecked
acknowledgement that immediate digital delivery may begin. Properly delivered
digital content may not qualify for seven-day no-reason returns, subject to
applicable law. This acknowledgement never removes statutory remedies,
including review of duplicate charges, payment without delivery, system
failure, incorrect amounts, legitimate unauthorized or erroneous transactions,
or cases required by law or a payment provider. Payment remains disconnected.
This is a candidate product contract requiring qualified PRC legal and payment-
provider review before monetization.

## 17. Rule 37 — China-Facing Legal Presentation

The website provides Simplified-Chinese-default, English-supported routes at
`/legal/terms`, `/legal/privacy`, `/legal/digital-content-refund`, and
`/legal/minors`. The drafts describe the entertainment-only result boundary,
deterministic rules without proprietary detail, price and delivery model,
privacy choices, consumer exceptions, and protections for users under 18 and
especially children under 14. Real operator name, registration, address, and
contact information remain a production blocker and must not be invented.
These pages are candidate drafts, not legal advice, and require qualified legal
review for the actual operator, payment providers, data flows, and launch
jurisdictions.

## 18. Rule 38 — Avatar Presentation

After Quick Q28 or Advanced Q40, and before the Result Gate, the client shows
one uncounted bilingual presentation choice. The canonical domain values are
exactly `masculine` and `feminine`; there is no neutral value and no default
selection. This volatile React-session choice changes only the future portrait
presentation and must never alter personality scoring or Study Abroad State.
The future production target is 81 personality types × 2 presentations = 162
portraits and 162 matching perler-bead patterns. No production portrait or
perler assets are introduced by this rule, and the locked silhouette remains
generic.

## 19. Rule 42 — High-Specificity Result Editorial Contract

The approved canonical unlocked personality result contains exactly:

1. Personality Identity: name, punchy short description, and four-style interaction
2. Four Familiar Scenes: exactly four observed behavioral situations
3. Superpower With Fine Print: useful side and annoying or costly side
4. Day in the Life: Morning, Daytime, and Evening micro-behaviors
5. Perler area/status where commercially applicable

The previous standalone Cold Open, Inner OS, Things That Drain You, Groupchat
Mode or signature module, Plan Break, What Others Notice, Plot Twist, Closing,
and shareable quote are removed. Strong observations from those modules may be
rewritten into the retained sections only when they increase personality
density; the old essay sequence must not survive indirectly.

Each result should feel shorter but more exposing: contemporary, playful,
emotionally legible, and grounded in the specific routines of international
student life. “Surveillance-like familiarity” is an editorial metaphor for
recognizing small behaviors such as checking the last train, rereading an
administrative deadline, switching languages, or watching a shared-document
cursor. It never represents actual surveillance, hidden collection, diagnosis,
or a scientific claim. Chinese and English should produce equivalent emotional
impact through native writing rather than literal slang translation.

Four Familiar Scenes and Day in the Life are the core high-recognition modules;
the perler commercial area remains part of the experience. Study Abroad State
questions, normalization, public teaser, and future architecture remain intact,
but the unlocked Full result currently renders no State placeholder.
