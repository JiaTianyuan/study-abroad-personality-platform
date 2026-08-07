# Study Abroad Personality Platform — Product V2 Specification

## 1. Entertainment-First Identity

The product is a humorous, entertainment-first personality test themed around studying abroad and overseas life. It is designed primarily for jokes, emotional resonance, screenshots, avatar customization, and social sharing. The intended reaction is: “This is ridiculous, but why does it feel so accurate?”

It is not a serious study-abroad planning, counselling, or analysis service. It is not a psychological test, mental-health assessment, or diagnosis. It is not affiliated with MBTI, The Myers-Briggs Company, SBTI, or any other personality-test brand.

Recommended tone balance:

- Approximately 70% entertainment and jokes
- Approximately 20% relatable emotional resonance
- Approximately 10% light, non-professional suggestions

Do not use SBTI as the product name or copy any SBTI questions, wording, result names, report structure, artwork, interface, code, or branding. The same originality boundary applies to MBTI and every other personality-test product.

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
- Core humorous analysis and inner-monologue content
- Share-card lines
- Stage-specific content
- Quick-result content
- Deep-result content

### Result naming and editorial voice

The 12 Style names remain neutral behavioral labels. The 81 fixed result
identities use an English-first hybrid archetype system designed for result
pages and share cards, with independently edited Simplified Chinese versions.
Names may use light, affectionate study-abroad humor, but must never insult the
user or imply intelligence, maturity, courage, weakness, status, or social
value. Occupational or role-based language is permitted only when it does not
suggest superiority. Prefer concise names without a leading “The,” maintain
lexical variety across the library, and avoid formulaic combinations of the
four Style names.

Any example identity names are editorial references, not approved production
content. Every English name, Chinese name, tagline, analysis, and share-card
line requires manual bilingual editorial review before release.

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
- Every question presents two behaviors and accepts only `Yes / 是` or `No / 否`
- Yes selects the first behavior and No selects the second; every answer awards
  exactly one point to one same-dimension Style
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

Public wording may say: “More carefully captures your tendencies at your current stage.” It must not claim scientific precision, clinical accuracy, psychological validity, or guaranteed truth.

## 4. Study-Abroad Stage Selection

Before either assessment, the user selects:

1. Before studying abroad
2. During studying abroad
3. After studying abroad

Possible later sub-stages are:

- Before: application preparation, choosing schools or programs, waiting to depart
- During: newly arrived, adaptation period, stable study period, approaching graduation
- After: overseas job search, further study, staying abroad, returning home

Stage is a content and scenario branch, not a personality-code position, and does not add a fifth letter. All stages use the same 81 types. Questions use stage-relevant scenarios, and results load approved stage-specific content for the selected fixed result. Stage selection is not professional evaluation.

## 5. Emotionally Resonant Entertainment Writing

Deep results may contain:

- How you appear to other people
- Your actual inner monologue
- What you say you are doing
- What you are really worried about
- The need you rarely admit
- Your classic study-abroad disaster
- Your response under pressure
- Your overseas survival skill
- Your emotional weak point
- Your likely role in a group project
- The kind of person who can save you
- What you are avoiding at your current stage
- What you secretly want to prove
- One final affectionate roast
- One light, non-professional suggestion

Use humor, exaggeration, contrast, and recognizable situations without presenting emotional speculation as fact. Prefer “You may be the kind of person who...”, “Your inner monologue probably sounds like...”, and “This type often jokes about...”.

Avoid diagnosis, trauma claims, mental-health conclusions, humiliation, threats, discriminatory stereotypes, deterministic life predictions, and admissions, visa, employment, or immigration promises.

## 6. Fixed Result Data Structure

A record is conceptually similar to:

```ts
{
  code,
  chineseName,
  englishName,
  baseAvatar,
  chineseTagline,
  englishTagline,
  visiblePersona,
  innerMonologue,
  hiddenConcern,
  unspokenNeed,
  pressureResponse,
  classicDisaster,
  survivalSkill,
  emotionalWeakPoint,
  groupProjectRole,
  idealTeammate,
  finalRoast,
  lightSuggestion,
  beforeStudyAbroadContent,
  duringStudyAbroadContent,
  afterStudyAbroadContent,
  quickResultContent,
  deepResultContent,
  shareCardLines
}
```

All fields are authored and reviewed before release. Runtime code only selects and displays approved content. Localized fields must exist in Simplified Chinese and English. Modular writing tools may assist internal production, but the public product does not generate reports in real time. Every public result receives human editorial review for humor, cultural sensitivity, stereotypes, offensive language, diagnostic claims, tone, and translation equivalence.

## 7. Quick-Result Versus Deep-Result Content

A quick result includes:

- Code, name, pixel avatar, and tagline
- Short roast
- One classic study-abroad moment
- One survival skill
- One share card

A deep result additionally includes:

- Inner monologue
- Hidden concern
- Unspoken need
- Pressure response
- Emotional weak point
- Group-project role
- Ideal teammate
- Stage-specific analysis
- Final affectionate roast
- Light suggestion
- Expanded share-card options

Both remain entertainment-oriented.

## 8. Questionnaire and Scoring Principles

The deterministic V2 MVP scoring rules and their approved implementation status
are maintained in [`SCORING_SYSTEM_V2.md`](SCORING_SYSTEM_V2.md). That document is
the single scoring specification; this section retains only product-level
principles.

For both modes:

- Use original questions only; copy no MBTI or SBTI questions
- Compare two reasonable observable behaviors from one dimension in every
  question
- Show only `Yes / 是` and `No / 否`; the question body states both behaviors
- Yes means the first behavior and No means the second behavior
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
production. No formal 36-question Deep bank has been authored. Every formal
question must be fixed, pre-authored, versioned, concise, and never generated or
paraphrased at runtime. English targets 14–22 words with a hard maximum of 28;
independently edited Simplified Chinese targets 22–36 characters with a hard
maximum of 44. At 390px, copy targets two to three lines and has a hard maximum
of four at the approved default typography.

Deep questions may be indirect, but not deceptive, coercive, or clinically framed. Do not present close scores as unsupported scientific percentages.

## 9. Pixel Avatars, Customization, and Share Cards

### Pixel-avatar contract

Use original data-driven pixel art on a logical 64×64 grid. Standard export is 256×256; optional large export is 512×512. Use nearest-neighbor scaling, no source antialiasing, transparent backgrounds, a controlled indexed palette, shared anchors, and explicit z-order.

The four result positions control four separate personality layers. Result and cosmetic layers are separate. All 81 base combinations must be automatically generated and validated, then manually reviewed in a contact sheet. CSS motifs are secondary decoration only.

### Free MVP customization

The MVP includes a small free avatar editor and a complete usable base avatar. Users may preview, apply, and remove a limited free cosmetic set. Cosmetic IDs are stored separately and never alter result content or analysis.

### Share-card contract

The MVP has one PNG format: 1080×1350 pixels, portrait 4:5. A serializable platform-independent model uses result code, locale, cosmetic IDs, and template ID. The initial web implementation uses a server-side image endpoint, making output reproducible from the same inputs.

Cards use original local assets and approved localized content. They may show product name, code, name, avatar, tagline, one humorous insight, cosmetics, and an entertainment disclaimer. They exclude answers, emails, account IDs, and sensitive analytics identifiers. Shared links preserve locale.

### Privacy-safe sharing and referral loop

Sharing is an approved product-growth loop on both the website and WeChat Mini
Program:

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

## 10. Cross-Platform Beta, Localization, Privacy, and Engineering

The website and WeChat Mini Program are both targeted for the August 12 Beta.
This simultaneous target supersedes earlier web-first sequencing proposals but
does not mark either interface, deployment, privacy infrastructure, or platform
review as complete.

### Shared

Both platforms must use the same versioned:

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
produce the same result code on both platforms. Platform-specific presentation,
navigation, local storage, sharing APIs, and accessibility adapters remain in
separate shells and must not fork the shared product logic.

[`DATA_PRIVACY_ANALYTICS_V1.md`](DATA_PRIVACY_ANALYTICS_V1.md) is the canonical
implementation contract for consented assessment storage, analytics, referral
attribution, private records, owner access, retention, deletion, and the August
12 data scope. [`SCORING_SYSTEM_V2.md`](SCORING_SYSTEM_V2.md) remains the sole
scoring specification.

### Website-only

The website is English-first and Simplified-Chinese-supported. Initial routes
are `/en/` and `/zh-CN/`; URL locale is authoritative, and the website default
and missing-locale fallback are English. A first-party preference may remember
the last valid locale. The server renders the correct `html lang`, metadata,
Open Graph result preview, and canonical share URL.

Website sharing uses the Web Share API when available, with copy-link and clean
result-card download fallbacks. Referral URLs contain only the public opaque
referral code and locale-safe public path data.

### WeChat Mini Program-only

The WeChat Mini Program is Simplified-Chinese-first and English-supported. It
uses native Mini Program navigation and sharing capabilities, a share path that
contains only the opaque referral code, and Chinese-first share copy by default.
It may generate the same clean result poster through a platform-specific
adapter. Anonymous Beta use does not require WeChat OpenID.

### Concise public interface

The public interface must remain simple, spacious, calm, and low-text:

- Use one primary action per screen where practical.
- Prefer one short sentence over an explanatory paragraph.
- Use progressive disclosure for full privacy and legal information.
- Do not expose database, session, analytics, referral, or tracking terminology
  in the assessment interface.
- Show only one language at a time.
- Questionnaire screens prioritize progress, the question, neutral and equally
  weighted Yes and No controls, and minimal Back/Exit/language navigation.
- Pixel art supports identity and sharing without reducing reading clarity.

The website uses a functional, keyboard-accessible globe-style selector in the
header. The Mini Program uses a platform-appropriate accessible language
control. Only one language is visible at a time. Questions, answers, results,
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
WeChat OpenID, exact location, raw retained IP addresses, device fingerprints,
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

- Simultaneous website and WeChat Mini Program August 12 Beta targets
- English-first, Chinese-supported website presentation
- Chinese-first, English-supported Mini Program presentation
- Functional locale switching with only one language visible at a time
- Stage selection
- 24-question binary quick test and 36-question binary deep test
- Deterministic scoring and a fixed library of 81 records
- Reachability validation for every code
- One approved base pixel avatar per type
- Quick and deep templates with stage-specific content
- Small free avatar editor and one share-card format
- Responsive, accessible flows
- Automated tests and CI
- Public deployment only after compliance gates
- Separate anonymous assessment-storage and analytics consent choices
- Immediate idempotent persistence of every consented answer
- Stored incomplete consented sessions and a deterministic 24-hour abandonment rule
- Owner-only aggregate analytics and separately protected raw-session inspection
- Privacy-safe website and Mini Program sharing and referral attribution
- Anonymous use without login, OpenID, or unnecessary identity data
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

Producing and reviewing 81 fixed results, two languages, three stages, quick and deep variants, and 81 avatars is the largest schedule risk.

Required stages:

1. Finalize the four positions and 16 letters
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
- The repository homepage remains the initial `Hello world!` scaffold; no product page, questionnaire, result library, or avatar system has been implemented.
- The framework-independent V2 type-system foundation is the first approved implementation layer.
- The framework-independent scoring data contract, validator, and deterministic engine implement `binary-scoring-81-v1` as documented in `SCORING_SYSTEM_V2.md`; fixed bilingual Quick bank `quick-81-v1-rc.1` is a validated Release Candidate rather than a final production bank, and no formal 36-question Deep bank has been authored.
- Direction A — Field Guide Editorial is the active visual direction; page and component implementation have not begun.
- The website and WeChat Mini Program now share an approved simultaneous August 12 Beta target, but neither platform shell or deployment has been implemented.
- `DATA_PRIVACY_ANALYTICS_V1.md` records the approved anonymous consent, per-answer persistence, partial-session, owner-access, analytics, sharing, referral, retention, and deletion contract; no database or API has been implemented and no database vendor is selected.
- Payment and monetization proposals are not marked complete by this approval.

## 15. Open Decisions

Unresolved decisions include:

- Final bilingual entertainment identities and manually reviewed copy for all 81 results
- Stage-specific question allocation
- Result-specific versus reviewed modular long-form content
- Avatar-layer assignments, palette, and production workflow
- Free cosmetic catalog and editor limits
- Share-card endpoint, caching, and abuse controls
- Whether any future feature requires accounts
- Database and hosting vendor selection
- Mainland-China deployment and cross-border data approach
- Future payment, consumer, and physical-product compliance
