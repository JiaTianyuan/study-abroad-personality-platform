# ROAMTYPE Web Platform Compatibility V1

## 1. Authority and scope

This document defines Product Rule 40 and is the canonical compatibility
contract for every production-facing ROAMTYPE interface. ROAMTYPE has exactly
one production client: the Web application. The previously planned WeChat Mini
Program, its UI, adapters, assessment and result flows, payment flow, and
roadmap are cancelled. A normal HTTPS ROAMTYPE link may still be opened in the
WeChat in-app WebView; that is Web compatibility, not a Mini Program.

The Web client contains Landing, Quick and Advanced assessments, Avatar
Presentation, Result Gate, Unlock UI, Legal pages, and the future authorized
result experience. Future backend/API services may provide persistence,
entitlement, orders/payment, result delivery, and controlled assets without
creating a second frontend.

## 2. Responsive device contract

Production QA covers these CSS viewport widths at minimum:

| Class | Widths |
| --- | --- |
| Phone | 320, 360, 375, 390, 430 |
| Tablet / small laptop | 768, 820, 1024 |
| Desktop | 1280, 1440 |
| Large display | 1920 and above |

Layouts adapt rather than shrink. Wide editorial columns may reorganize or
stack on smaller screens. No critical flow may require horizontal scrolling;
ROAMTYPE currently has no approved horizontal-only workflow.

## 3. Browser release matrix

Target modern maintained browsers: the current major version and, where
practical, the previous major version.

- **iOS:** Safari and Chrome.
- **iPadOS:** Safari.
- **Android:** Chrome; Samsung Internet where practical.
- **macOS:** Safari, Chrome, and Firefox.
- **Windows:** Chrome, Edge, and Firefox.
- **Modern Chinese environments:** 360 Browser in modern Chromium mode, QQ
  Browser, UC Browser where practical, representative Android manufacturer
  browsers, and the WeChat in-app WebView opening a normal Web link.

Internet Explorer, IE mode, and obsolete engines are unsupported. Prefer
graceful degradation or future upgrade messaging over weakening the modern Web
architecture. Do not use browser-name conditions or user-agent sniffing without
a reproduced, unavoidable defect; use standards, semantic HTML, progressive
enhancement, and feature detection.

## 4. Input and accessibility contract

Landing, language control, Quick, Advanced, back/edit, Avatar Presentation,
Result Gate, tier selection, refund acknowledgement, legal links, and
navigation must support touch, mouse, and keyboard where applicable. Critical
content or actions must not depend on hover. Preserve semantic controls,
logical heading and focus order, visible focus, touch-safe targets, reduced
motion, adequate contrast, and state cues that do not rely on color alone.
WCAG 2.2 AA remains the production direction across supported devices and
browsers.

## 5. Viewport and browser fallback contract

Prefer resilient mobile viewport units such as `svh`/`dvh`, with layout
fallbacks where a verified target requires them. Final iOS testing must check
browser chrome, focus, scroll restoration, safe areas, and fixed or sticky
elements. Unsupported optional APIs must degrade without blocking the core
flow. Web Share, downloads, and similar enhancements need ordinary Web
fallbacks. The product must not require a WeChat SDK for basic browsing.

## 6. Language and typography

Simplified Chinese is the default and English is first-class. Every shared
switch keeps the visible fixed order `中文 / EN`. QA must include longer English
copy on Landing, both assessments, Avatar Presentation, Result Gate, Unlock UI,
and Legal pages.

Core text must remain readable when a preferred font is unavailable. Current
CSS uses system/local fallback stacks with Chinese coverage through `Noto Serif
SC`, `Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`, and generic serif/sans
fallbacks. No critical font is fetched from a remote font service by the
current application. Any future self-hosted font requires a verified licence
and must not block useful rendering.

## 7. Region and network resilience

Self-host application JavaScript and CSS and control critical APIs, result
content, portraits, and download assets. Core rendering must not require
Google-hosted resources, China-only SDKs, nonessential analytics, or other
region-restricted third parties. Nonessential analytics must never block the
assessment or result path. Use timeouts, explicit recoverable states, and
idempotent retry only when persistence or payment services are implemented.

The same region-neutral Web application should remain deployable through
infrastructure later selected for acceptable performance and legal compliance.
Mainland-China hosting, filing, data-localization, and cross-border decisions
remain future reviewed deployment choices. No ICP status or hosting topology is
currently claimed.

## 8. Performance and controlled assets

Prioritize a fast useful first render, route/component splitting supported by
Next.js, stable image dimensions, responsive images, lazy loading of heavy
below-the-fold media, and minimal layout shift. Do not invent Lighthouse or
field-performance scores; measure them at release.

The future 81 types × 2 Avatar Presentations contract produces 162 portraits
and 162 matching perler patterns. Never preload or publish the complete sets to
every visitor. Landing requests Landing assets; assessment requests assessment
assets. The locked Result Gate must not download the real portrait. After
server authorization, `PersonalityTypeCode + avatarPresentation` selects only
the matching portrait and, when entitled, the matching perler asset.

## 9. Current compatibility audit

- **Must fix now:** remove the cancelled Mini Program from the canonical
  platform enum and active product/architecture/data/monetization direction.
- **Final real-browser QA:** Safari mobile chrome and safe areas; Firefox and
  Safari rendering/focus; Samsung Internet; representative QQ, UC, 360 modern
  mode and Android manufacturer browsers; WeChat WebView; slow and lossy
  networks; region-specific API/CDN reachability.
- **No meaningful current concern:** server-render use of browser globals,
  Web Storage dependence, hover-only critical actions, fixed-position workflow
  controls, external browser-loaded scripts/fonts/images, timezone-dependent
  product logic, image-format lock-in, or unguarded optional browser APIs.

## 10. Final release process

The manual matrix covers every listed environment and: Landing, language
switch, Quick, Advanced, back/edit, Avatar Presentation, Result Gate, pricing
selection, refund acknowledgement, legal links, keyboard where applicable, and
touch where applicable. Run automated lint, unit tests, production build,
responsive overflow checks, console checks, and accessibility review first;
then record real device/browser, network, locale, flow, result, and defect ID.

Compatibility severity:

- **BLOCKER:** cannot start/complete an assessment, select an answer, reach the
  Result Gate, use unlock selection or legal acknowledgement; broken language
  control; operation-blocking horizontal layout; serious content/security leak.
- **MAJOR:** significant overlap or clipping, broken focus, major layout
  degradation, or an asset failure that materially harms the result experience.
- **MINOR:** small spacing/font differences or harmless engine variation.

Production release requires zero known BLOCKER compatibility defects. It also
requires real-browser/device evidence; Chromium automation alone cannot claim
Safari, Firefox, Chinese-browser, or physical-device validation.

## 11. Payment boundary

Rule 40 does not change Rules 35–39, pricing, entitlement, legal notices, or the
locked Result Gate. Real payment remains disconnected. WeChat Pay and Alipay
remain possible Web payment directions only, subject to provider capability,
implementation research, operator eligibility, security, and qualified legal
and provider review; neither is guaranteed by this contract.
