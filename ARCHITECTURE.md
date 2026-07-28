# Study Abroad Personality Platform Architecture

This document describes the intended architecture and its evolution. Planned architecture is not the same as completed implementation; repository code and verified tests remain the source of truth for what currently exists.

## 1. Architecture Goals

The architecture should support a focused bilingual web MVP while creating credible engineering evidence for the creator's first University of Waterloo Co-op search. It should keep scoring transparent, content maintainable, privacy boundaries explicit, tests practical, and future platform reuse possible without prematurely building the WeChat Mini Program.

## 2. Current Version 1 Stack

Version 1 is planned as a mobile-first responsive website using Next.js, React, TypeScript, Tailwind CSS, PostgreSQL or Supabase, Vitest, Playwright, GitHub Actions, and Vercel. The repository currently contains only the initial Next.js scaffold and planning documents; the full product architecture described here has not yet been implemented.

## 3. Planned Code Boundaries

The intended structure is:

- `src/app/` — Next.js routes, layouts, and page composition.
- `src/components/` — Reusable web interface components.
- `src/content/` — Bilingual copy, questions, personality profiles, and recommendation content.
- `src/domain/` — Framework-independent TypeScript types, scoring logic, validation, and result selection.
- `src/lib/` — Web integrations, analytics, storage, API clients, and utility adapters.

These boundaries are plans and do not imply that every directory or module already exists.

`src/domain/` should not depend on React, Next.js, browser APIs, WeChat APIs, or database SDKs. Keeping it framework-independent will allow the scoring engine and related rules to be reused later.

## 4. Shared Domain Logic

The web application and future Mini Program should share TypeScript domain types, question data, personality profile data, recommendation content, validation rules, scoring rules, result-selection logic, and analytics event definitions where platform constraints permit. Shared logic should be deterministic, documented, and covered by automated tests. Platform-specific rendering, navigation, storage, and tracking should remain outside the shared domain layer.

## 5. Web Application Responsibilities

The Next.js application will own web routing, layouts, responsive presentation, accessible controls, bilingual navigation, browser state, web analytics adapters, and calls to backend APIs. It will provide the first complete MVP and primary recruiter-facing experience. Web-only concerns must not leak into shared domain logic.

## 6. Future WeChat Mini Program Responsibilities

The Mini Program is planned after the web MVP. It will have a separate user interface built for WeChat navigation, components, permissions, storage, and platform policies. It should reuse shared domain logic, bilingual content, validation, scoring, analytics definitions, and backend contracts. This plan does not claim that Mini Program code currently exists.

## 7. Backend and Data Strategy

PostgreSQL or Supabase will be selected after Version 1 data requirements and privacy needs are validated. A backend should be introduced only where persistence, controlled analytics, feedback, or cross-platform capabilities justify it.

When a backend is introduced, the website and Mini Program should call the same documented backend APIs. API contracts should validate trust boundaries, avoid platform-specific response shapes, and support controlled evolution.

## 8. International and Mainland-China Deployment Strategy

Vercel may be used for convenient international recruiter access. It must not be represented as guaranteeing reliable access from mainland China. Mainland-China-accessible deployment is a later phase requiring appropriate hosting, domain, regulatory, and operational review.

External fonts, scripts, analytics, images, or APIs that may be unreliable in mainland China should not become critical dependencies. No deployment platform can guarantee access on every network. Access claims must be verified using real devices and networks.

## 9. Privacy and Security Boundaries

The platform should collect only data required for documented purposes, disclose collection clearly in both supported languages, and avoid unnecessary identifiers. Questionnaire answers must not be sold or used for discriminatory profiling. Inputs crossing client or API boundaries should be validated, secrets must remain outside client bundles and source control, and beta evidence must be aggregated or shared with explicit permission.

## 10. Testing Strategy

Vitest is planned for domain logic, validation, scoring, and critical component behavior. Playwright is planned for bilingual end-to-end flows across representative viewports. GitHub Actions should run agreed lint, type, test, and build checks. Shared domain tests should run without React, Next.js, browser APIs, WeChat APIs, or database SDKs.

## 11. Recruiter-Facing Engineering Evidence

Planned evidence includes a publicly deployed website, a pinned GitHub repository, a recruiter-focused README, a short demo, scoring documentation, automated test results, accessibility work, deployment documentation, and honest measurable beta-user results.

AI tools may assist development, but every important change must be reviewed. The creator must understand and explain the core implementation. Metrics and engineering results must never be invented, and unnecessary AI-agent instruction files should not be published.

## 12. Planned Evolution

1. Deliver the bilingual responsive web MVP.
2. Add automated tests, privacy-conscious analytics, deployment, and beta feedback.
3. Establish a mainland-China-accessible deployment verified on real devices and networks.
4. Extract the shared core and build a separate WeChat Mini Program interface.
5. Complete compliance review before considering optional commercialization or real payment.

Each phase should be justified by verified evidence. Future plans must remain clearly labelled until implemented and tested.
