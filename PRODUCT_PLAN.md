# Study Abroad Personality Platform

## 1. Project Overview

Study Abroad Personality Platform is a mobile-first responsive website that helps Chinese-speaking students reflect on how their preferences, habits, and decision-making styles may affect the experience of studying abroad. Through original scenario-based questions, users receive one of eight original personality profiles and practical, non-diagnostic guidance for preparing, choosing between offers, and adapting to their first year overseas.

The primary goal is to maximize the project's value for the creator's first University of Waterloo Co-op search. The product will therefore emphasize a focused user problem, thoughtful product decisions, production-quality engineering, clear documentation, and evidence from real beta-user feedback.

Version 1 will be available in Simplified Chinese and English.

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
- A WeChat Mini Program.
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

- [x] Define the Version 1 audience, purpose, scope, non-goals, and ethical boundaries.
- [ ] Validate the problem and proposed flow through interviews or lightweight research with eligible users.
- [ ] Define the scoring dimensions and write transparent scoring documentation.
- [ ] Draft and review original scenario-based questions in Simplified Chinese and English.
- [ ] Draft all eight original profile reports and conduct a legal and ethical content review.
- [ ] Create mobile-first wireframes and an accessible bilingual design system.
- [ ] Scaffold the Next.js, React, TypeScript, and Tailwind CSS application.
- [ ] Select PostgreSQL or Supabase based on documented Version 1 data requirements.
- [ ] Implement bilingual routing, content management, and language switching.
- [ ] Build the questionnaire, progress state, validation, and restart behavior.
- [ ] Implement the documented scoring engine and profile results experience.
- [ ] Add privacy disclosures, consent where required, and clear product limitations.
- [ ] Add privacy-conscious analytics and document the event schema.
- [ ] Add Vitest unit and integration tests for scoring and critical UI logic.
- [ ] Add Playwright tests for the core bilingual user flow.
- [ ] Configure GitHub Actions to run formatting, type, test, and build checks.
- [ ] Perform responsive, cross-browser, accessibility, and content quality assurance.
- [ ] Deploy a production candidate to Vercel and verify the deployed core flow.
- [ ] Conduct beta testing with real eligible users and document feedback themes.
- [ ] Prioritize and implement justified improvements from beta feedback.
- [ ] Complete portfolio-grade setup, architecture, scoring, testing, privacy, and deployment documentation.
- [ ] Publish the Version 1 case study using only verified evidence and measured results.
