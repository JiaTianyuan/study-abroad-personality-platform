# Study Abroad Personality Platform

> **Deprecated product direction:** This document preserves the original
> eight-profile Version 1 plan for historical context. The approved V2 type-system
> decisions are recorded in `PRODUCT_V2.md` and supersede its profile count,
> and Product Rule 40 cancels every WeChat Mini Program plan below. Mini Program
> references are superseded history and must not be implemented; the canonical
> production client is Web only. See `WEB_PLATFORM_COMPATIBILITY_V1.md`.
> assessment model, and positioning. Unapproved deployment, payment, and future
> platform plans remain proposals.

## 1. Project Overview

Study Abroad Personality Platform is a mobile-first responsive website that helps Chinese-speaking students reflect on how their preferences, habits, and decision-making styles may affect the experience of studying abroad. Through original scenario-based questions, users receive one of eight original personality profiles and practical, non-diagnostic guidance for preparing, choosing between offers, and adapting to their first year overseas.

The primary goal is to maximize the project's value for the creator's first University of Waterloo Co-op search. The product will therefore emphasize a focused user problem, thoughtful product decisions, production-quality engineering, clear documentation, and evidence from real beta-user feedback.

Version 1 remains a bilingual responsive web MVP available in Simplified Chinese and English. A WeChat Mini Program is planned only after the web MVP has established the product flow and reusable domain rules.

## 2. Problem Statement

Preparing to study abroad involves decisions about academic environments, independence, social adjustment, communication, and daily life. Prospective and new students may find general advice too broad, while personality tests may provide labels without connecting them to realistic study-abroad situations.

This project will address that gap with an accessible reflection experience built around original scenarios. It will help users identify relevant tendencies and turn them into practical questions and preparation ideas. It will not make decisions for users or predict outcomes.

## 3. Target Users

Version 1 targets Chinese-speaking users aged 18 or older who are:

- Preparing for undergraduate study abroad.
- Choosing between undergraduate offers.
- Beginning their first year overseas.

Users may access the platform on phones, tablets, or desktop computers, but the primary design context is mobile. The bilingual interface will support users who prefer Simplified Chinese while also making the project accessible in English.

## 4. Version 1 Scope

Version 1 will include:

- A mobile-first, responsive bilingual website in Simplified Chinese and English.
- A clear introduction explaining the product's purpose, limits, and privacy approach.
- An original questionnaire based on realistic study-abroad scenarios.
- Transparent, deterministic scoring logic that can be documented and tested.
- Eight original personality profiles with strengths, possible challenges, reflection prompts, and practical preparation suggestions.
- A results experience that explains why a profile was assigned without presenting it as a diagnosis.
- The ability to restart the questionnaire and switch languages.
- Accessible navigation, form controls, content structure, contrast, and keyboard interactions.
- Privacy-conscious product analytics for understanding aggregate usage and completion behavior.
- Automated unit, integration, and end-to-end tests for critical paths.
- Continuous integration, production deployment, and maintainable technical and product documentation.
- Structured beta testing and incorporation of real user feedback.

## 5. Version 1 Non-Goals

Version 1 will not include:

- Real payment or paid subscriptions.
- A WeChat Mini Program during the web MVP; it is planned as a later phase.
- French-language support.
- AI-generated advising or conversational AI guidance.
- A large university database or comprehensive university-matching engine.
- Official admissions, visa, employment, or immigration advice.
- Clinical or diagnostic psychological assessment.
- Social networking, public profiles, or direct messaging.

These exclusions keep the first release focused, testable, and achievable while preserving clear opportunities for future iteration.

## 6. Core User Flow

1. The user opens the landing page on a mobile or desktop device.
2. The user selects Simplified Chinese or English and reads a concise explanation of the experience and its limitations.
3. The user gives any required privacy acknowledgement and starts the questionnaire.
4. The user answers original scenario-based questions, with visible progress and accessible controls.
5. The application applies documented scoring rules to the answers.
6. The user receives one of eight original profiles, including a scoring explanation, relevant strengths, possible challenges, reflection prompts, and practical preparation suggestions.
7. The user can review the result, switch its language, restart the experience, and optionally provide beta feedback.

## 7. Eight Planned Personality Profiles

The profile names below are original working titles and are not MBTI types. Each profile will describe flexible tendencies rather than fixed identity categories.

1. **The Structured Navigator** — Prefers advance planning, clear expectations, and organized preparation.
2. **The Adaptive Explorer** — Responds comfortably to change and learns through direct experience.
3. **The Community Builder** — Draws energy from relationships, shared activities, and mutual support.
4. **The Independent Pathfinder** — Values autonomy, personal space, and self-directed problem-solving.
5. **The Thoughtful Observer** — Processes unfamiliar settings carefully before deciding or participating.
6. **The Bold Initiator** — Acts readily, starts conversations, and experiments with new opportunities.
7. **The Practical Problem-Solver** — Focuses on concrete constraints, workable options, and immediate next steps.
8. **The Values-Led Dreamer** — Weighs purpose, personal meaning, and long-term possibilities heavily.

Profiles may overlap in real life. Version 1 will present a primary result while explaining that context, growth, and changing circumstances can affect behavior.

## 8. Planned Technology Stack

- **Application framework:** Next.js
- **User interface:** React and Tailwind CSS
- **Programming language:** TypeScript
- **Data layer:** PostgreSQL or Supabase, selected after validating Version 1 data and privacy requirements
- **Unit and integration testing:** Vitest
- **End-to-end testing:** Playwright
- **Continuous integration:** GitHub Actions
- **Deployment:** Vercel

The implementation will prioritize responsive design, transparent scoring logic, automated tests, accessibility, privacy-conscious analytics, reliable deployment, and clear documentation.

Vercel may be used to provide convenient international access for recruiters. It must not be described as guaranteeing reliable access from mainland China. Mainland-China access will be addressed as a later deployment phase and verified using real devices and networks. No deployment platform can guarantee access on every network.

The later WeChat Mini Program should reuse shared TypeScript domain logic, question data, profile data, validation rules, scoring rules, analytics definitions, and documented backend APIs. Its user interface will remain separate from the web interface so that each platform can follow its own interaction and accessibility conventions.

## 9. Privacy, Legal, and Ethical Boundaries

- All questionnaire scenarios and profile content will be original. The product must not copy official MBTI questions, terminology, reports, artwork, or branding.
- The platform will not describe itself as MBTI, imply official affiliation, or use protected branding to market the experience.
- Results are for self-reflection and general educational information, not psychological or medical diagnosis.
- The platform must not claim to provide guaranteed admission, visa, employment, or immigration outcomes.
- The platform will avoid presenting personality as fixed, universally predictive, or a measure of personal worth.
- Advice will be framed as optional reflection and preparation prompts, with important decisions referred to qualified institutional, legal, medical, or immigration professionals as appropriate.
- Only data necessary for defined product purposes will be collected. The product will clearly disclose what is collected, why it is collected, and how long it is retained.
- Sensitive questionnaire answers will not be sold or used for discriminatory profiling.
- Analytics will be privacy-conscious and designed to avoid unnecessary personal identification.
- Users will receive clear, understandable consent and privacy information in both supported languages.
- Beta feedback will be voluntary, and publication of quotes or identifying details will require explicit permission.

## 10. Co-op Portfolio Goals

The primary success criterion remains maximizing the project's value for the creator's first University of Waterloo Co-op search.

The project should provide credible evidence for the creator's first University of Waterloo Co-op search by demonstrating:

- Product thinking grounded in a specific audience and a controlled Version 1 scope.
- Mobile-first responsive design across common screen sizes.
- A typed, maintainable React and Next.js architecture.
- Transparent scoring logic with documented rules and test coverage.
- Automated unit, integration, and end-to-end testing.
- Accessibility work that is visible in both implementation and documentation.
- Privacy-conscious analytics and evidence-based iteration.
- Continuous integration and a stable Vercel deployment.
- Professional product, architecture, testing, and setup documentation.
- Real beta-user feedback, documented themes, and justified product improvements.

Recruiter-facing delivery is planned to include a publicly deployed website, a pinned GitHub repository, a recruiter-focused README, a short demo, and honest measurable beta-user results.

AI tools may assist development, subject to the following standards:

- Every important change must be reviewed.
- The creator must understand and be able to explain the core implementation.
- User metrics, engineering results, and business outcomes must never be invented.
- Unnecessary AI-agent instruction files should not be published in the public repository.

Portfolio materials must distinguish measured evidence from goals and must not invent user numbers, performance figures, or business results.

## 11. Measurable Success Criteria

Success criteria will be evaluated using real repository, test, deployment, accessibility, analytics, and beta-testing evidence. No result will be reported until it has been measured.

- The complete core user flow works in both Simplified Chinese and English.
- The interface is usable at defined mobile, tablet, and desktop viewport checks without unintended horizontal scrolling or blocked actions.
- Every profile outcome can be traced to documented scoring rules.
- Scoring functions and critical UI behavior have automated Vitest coverage.
- The full questionnaire-to-result path passes automated Playwright tests in continuous integration.
- GitHub Actions runs the agreed quality checks for proposed changes.
- A production build is deployed successfully to Vercel and can complete the core flow.
- Critical pages are reviewed for keyboard access, semantic structure, form labels, focus behavior, and color contrast, with identified high-severity issues resolved before release.
- Privacy disclosures and product limitations are available in both supported languages before users submit questionnaire responses.
- Analytics can measure key funnel events, such as starting and completing the questionnaire, without collecting unnecessary personal data.
- Feedback is collected from real eligible beta users, synthesized into documented themes, and linked to at least one justified product decision or improvement.
- The repository contains accurate setup, architecture, scoring, testing, privacy, and deployment documentation by the Version 1 release.

Numeric targets for beta participation, completion, performance, and other outcomes will be set only after a baseline measurement or a documented testing plan exists.

## 12. Development Roadmap

### Phase 1: Bilingual responsive web MVP

- [x] Define the Version 1 audience, purpose, scope, non-goals, and ethical boundaries.
- [x] Scaffold the Next.js, React, TypeScript, and Tailwind CSS application.
- [ ] Validate the problem and proposed flow with eligible users.
- [ ] Define and document the scoring dimensions.
- [ ] Draft original bilingual questions and all eight profiles.
- [ ] Create mobile-first wireframes and an accessible bilingual design system.
- [ ] Implement bilingual navigation, questionnaire flow, scoring, results, and required privacy notices.

### Phase 2: Automated tests, analytics, deployment, and beta feedback

- [ ] Add Vitest and Playwright coverage for critical logic and flows.
- [ ] Configure GitHub Actions quality checks.
- [ ] Add privacy-conscious analytics and document the event schema.
- [ ] Complete responsive, cross-browser, accessibility, and content QA.
- [ ] Deploy an international production candidate and verify its core flow.
- [ ] Collect real beta feedback and prepare honest recruiter-facing evidence.

### Phase 3: Mainland-China-accessible deployment

- [ ] Audit critical external dependencies for mainland-China reliability.
- [ ] Select an appropriate deployment approach without claiming universal access.
- [ ] Verify the core flow using real devices and networks in mainland China.

### Phase 4: Shared-core extraction and WeChat Mini Program

- [ ] Extract framework-independent TypeScript domain logic and shared content contracts.
- [ ] Document shared backend APIs and analytics definitions.
- [ ] Build a separate Mini Program interface that reuses shared logic, content, validation, scoring, analytics definitions, and APIs.

### Phase 5: Compliance review and optional commercialization

- [ ] Review privacy, platform, content, analytics, and mainland-China compliance requirements with qualified guidance where needed.
- [ ] Evaluate optional commercialization only after compliance review and validated user value.
- [ ] Keep real payment outside Version 1 and introduce it only through a separately reviewed future scope.
