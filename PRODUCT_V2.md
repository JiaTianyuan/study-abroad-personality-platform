# Study Abroad Personality Platform — Product V2 Specification

## 1. Entertainment-First Identity

The product is a humorous, entertainment-first personality test themed around studying abroad and overseas life. It is designed primarily for jokes, emotional resonance, screenshots, avatar customization, and social sharing. The intended reaction is: “This is ridiculous, but why does it feel so accurate?”

It is not a serious study-abroad planning, counselling, or analysis service. It is not a psychological test, mental-health assessment, or diagnosis. It is not affiliated with MBTI, The Myers-Briggs Company, SBTI, or any other personality-test brand.

Recommended tone balance:

- Approximately 70% entertainment and jokes
- Approximately 20% relatable emotional resonance
- Approximately 10% light, non-professional suggestions

Do not use SBTI as the product name or copy any SBTI questions, wording, result names, report structure, artwork, interface, code, or branding. The same originality boundary applies to MBTI and every other personality-test product.

## 2. Fixed Library of 256 Results

The model has exactly four result positions and exactly four possible values per position:

`4 × 4 × 4 × 4 = 256`

The approved system uses exactly 16 globally unique letters, four per position. It does not reuse MBTI meanings or the letters E, I, S, N, T, F, J, or P. Ambiguous glyphs such as O/0 and I/1 are avoided. There is no fifth badge.

The four positions and their permanent code order are:

1. **Exploration Approach / 新环境探索方式** — `A` Anchor / 落锚者, `B` Browser / 试逛者, `C` Guide-Seeker / 借路者, `D` Diver / 先行者
2. **Task and Planning Approach / 学习与任务推进方式** — `W` Pathmaker / 铺路者, `X` Streamliner / 简化者, `Y` Priority Keeper / 主次守门员, `Z` Rhythm Adapter / 节奏调配者
3. **Social Connection Style / 社交连接与表达方式** — `G` Gatherer / 组局者, `H` Harmonizer / 调频者, `K` Kindler / 点火者, `L` Listener / 接球者
4. **Uncertainty Response / 压力与变化应对方式** — `M` Mapper / 拆解者, `R` Rerouter / 换轨者, `U` Stabilizer / 稳场者, `V` Verifier / 核验者

Type codes always use exploration + task/planning + social connection + uncertainty response, for example `AWGM`, `DXKR`, and `BZLV`. Candidate A's observable-behavior framework drives scoring. Candidate B contributes only pre-authored inner-monologue result copy, and Candidate C contributes only pre-authored share-card, result-page, and promotional packaging. Candidate B and Candidate C never participate in type-code calculation.

The product uses exactly 256 fixed, pre-authored personality-result records. This is an original entertainment-oriented behavioral framework, not a psychological diagnosis, scientifically validated personality measure, or ability ranking. Each record has a predetermined:

- Four-letter code
- Chinese name and English name
- Chinese and English taglines
- Pixel-art avatar
- Core humorous analysis and inner-monologue content
- Share-card lines
- Stage-specific content
- Quick-result content
- Deep-result content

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

Avatars may be assembled from validated modular layers during development, but all 256 final combinations require fixed, reviewed appearances.

## 3. Two Assessment Modes

Both modes use the same four-position model, deterministic scoring rules, documented tie rules, and fixed 256-result library.

### Quick Test

- Exactly 24 required questions: six per result position
- Each dimension compares all six unordered pairs of its four Styles once
- Every question presents two behaviors and accepts only `Yes / 是` or `No / 否`
- Yes selects the first behavior and No selects the second; every answer awards
  exactly one point to one same-dimension Style
- Intended completion time of approximately 3–5 minutes
- Routes into the same fixed 256-result library
- Produces a compact entertainment result
- Public wording calls it a “quick match” and never calls it inaccurate

### Deep Test

- Exactly 48 required questions: twelve per result position
- Each dimension compares every Style Pair in two different scenarios with
  reversed Yes/No direction
- Every question accepts only `Yes / 是` or `No / 否`, with the same fixed
  one-point rule as Quick
- More indirect, situational, and emotionally revealing wording
- Better separation of close-scoring styles
- Routes into the same fixed 256-result library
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

Stage is a content and scenario branch, not a personality-code position, and does not add a fifth letter. All stages use the same 256 types. Questions use stage-relevant scenarios, and results load approved stage-specific content for the selected fixed result. Stage selection is not professional evaluation.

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

The approved breaking scoring-rules version is `binary-scoring-v1`. Quick uses
24 questions and Deep uses 48. Both award exactly one point per answer and use
the deterministic Pair and tie rules in `SCORING_SYSTEM_V2.md`. No formal
24-question or 48-question user-facing bank has been authored yet.

Deep questions may be indirect, but not deceptive, coercive, or clinically framed. Do not present close scores as unsupported scientific percentages.

## 9. Pixel Avatars, Customization, and Share Cards

### Pixel-avatar contract

Use original data-driven pixel art on a logical 64×64 grid. Standard export is 256×256; optional large export is 512×512. Use nearest-neighbor scaling, no source antialiasing, transparent backgrounds, a controlled indexed palette, shared anchors, and explicit z-order.

The four result positions control four separate personality layers. Result and cosmetic layers are separate. All 256 base combinations must be automatically generated and validated, then manually reviewed in a contact sheet. CSS motifs are secondary decoration only.

### Free MVP customization

The MVP includes a small free avatar editor and a complete usable base avatar. Users may preview, apply, and remove a limited free cosmetic set. Cosmetic IDs are stored separately and never alter result content or analysis.

### Share-card contract

The MVP has one PNG format: 1080×1350 pixels, portrait 4:5. A serializable platform-independent model uses result code, locale, cosmetic IDs, and template ID. The initial web implementation uses a server-side image endpoint, making output reproducible from the same inputs.

Cards use original local assets and approved localized content. They may show product name, code, name, avatar, tagline, one humorous insight, cosmetics, and an entertainment disclaimer. They exclude answers, emails, account IDs, and sensitive analytics identifiers. Shared links preserve locale.

## 10. Localization, Accessibility, Privacy, and Engineering

Initial routes are `/zh-CN/` and `/en/`. URL locale is authoritative; a cookie may remember the last valid choice. Unsupported or missing locales fall back to `zh-CN`. The server renders correct `html lang` and metadata.

A functional, keyboard-accessible globe-style selector appears at the header’s top right. Only one language is visible at a time. Questions, answers, results, avatars, accessories, controls, and share cards follow the active locale. Automated checks require complete translations.

All flows require semantic HTML, keyboard operation, visible focus, adequate contrast, logical focus order, responsive layouts, reduced-motion support where applicable, accessible errors, and pre-deployment accessibility review.

Anonymous use is default. Analytics use an explicit allowlist and exclude full answer sequences. Do not collect names, emails, health or immigration data, private destinations, precise birthdays, contacts, or unnecessary fingerprints. Answer-level research requires separate consent and privacy review.

Domain modules may include `src/domain/questions`, `scoring`, `results`, `avatar`, and `share-card`, plus `src/content/locales`, `results`, and `accessories`. Domain logic has no React or Next.js dependency; scoring has no browser or database SDK dependency. Use strong TypeScript types and runtime validation.

Tests cover scoring, ties, typed errors, reachability of all 256 codes, malformed codes, record completeness, translations, avatar layers, cosmetic separation, and reproducible share cards. CI runs linting, type checks, tests, and production builds. Deployment and privacy-safe analytics are documented.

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

- Simplified Chinese and English with functional switching
- Stage selection
- 24-question binary quick test and 48-question binary deep test
- Deterministic scoring and a fixed library of 256 records
- Reachability validation for every code
- One approved base pixel avatar per type
- Quick and deep templates with stage-specific content
- Small free avatar editor and one share-card format
- Responsive, accessible flows
- Automated tests and CI
- Public deployment only after compliance gates
- Minimal privacy-safe analytics
- Small beta with honestly reported feedback

The MVP excludes:

- Real-time AI-generated reports
- Payments, paid cosmetics, and a large marketplace
- Physical products and perler-bead export
- Mini Program, social network, and referral tracking
- Additional languages
- Unnecessary accounts

Engineering depth and review quality take priority over feature quantity.

## 13. Content-Production Risk and Staged Delivery

Producing and reviewing 256 fixed results, two languages, three stages, quick and deep variants, and 256 avatars is the largest schedule risk.

Required stages:

1. Finalize the four positions and 16 letters
2. Validate scoring with a small result subset
3. Complete 16 representative result records
4. Review tone and sharing performance
5. Expand to 64 results
6. Expand to all 256 results
7. Perform complete bilingual, legal, cultural, and visual review

The final product remains a 256-result system. Internal development and beta may use smaller reviewed batches clearly marked incomplete. Public launch requires the complete library and applicable launch gates.

## 14. Existing-Project Status

- `PRODUCT_PLAN.md` preserves the deprecated eight-profile direction for historical context.
- `UI_DESIGN_BRIEF.md` targets that former direction and is superseded as a V2 implementation brief.
- `TYPE_SYSTEM_V2_CANDIDATES.md` preserves the candidate analyses and records the completed type-system review.
- The repository homepage remains the initial `Hello world!` scaffold; no product page, questionnaire, result library, or avatar system has been implemented.
- The framework-independent V2 type-system foundation is the first approved implementation layer.
- The framework-independent scoring data contract, validator, and deterministic engine implement `binary-scoring-v1` as documented in `SCORING_SYSTEM_V2.md`; no formal 24-question Quick or 48-question Deep bank has been authored.
- Payment, deployment, and WeChat Mini Program proposals are not marked complete by this approval.

## 15. Open Decisions

Unresolved decisions include:

- Bilingual style names and naming rules for all 256 results
- Stage-specific question allocation
- Result-specific versus reviewed modular long-form content
- Avatar-layer assignments, palette, and production workflow
- Free cosmetic catalog and editor limits
- Share-card endpoint, caching, and abuse controls
- Whether any future feature requires accounts
- Mainland-China deployment and cross-border data approach
- Future payment, consumer, and physical-product compliance
