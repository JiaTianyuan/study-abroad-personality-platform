# ROAMTYPE Web Platform Compatibility V1

## 1. Authority and scope

This document defines Product Rule 40 and is the canonical compatibility
contract for every production-facing ROAMTYPE interface. ROAMTYPE has exactly
one production client: the Web application. The previously planned WeChat Mini
Program, its UI, adapters, assessment and result flows, payment flow, and
roadmap are cancelled. A normal HTTPS ROAMTYPE link may still be opened in the
WeChat in-app WebView; that is Web compatibility, not a Mini Program.

The current product is Quick-only. The active flow contains Landing, Quick
Assessment, Avatar Presentation, Result Gate, legal-consent UI, Legal pages,
and the authorized result experience. Advanced and Perler are not active
products in the current runtime.

## 2. Responsive device contract

Production QA covers these CSS viewport widths at minimum:

| Class | Widths |
| --- | --- |
| Phone | 320, 360, 375, 390, 430 |
| Tablet / small laptop | 768, 820, 1024 |
| Desktop | 1280, 1440 |
| Large display | 1920 and above |

Layouts adapt rather than shrink. No critical flow may require horizontal
scrolling.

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

Internet Explorer and obsolete engines are unsupported. Use standards,
semantic HTML, progressive enhancement, and feature detection.

## 4. Input and accessibility contract

Landing, language control, Quick, back/edit, Avatar Presentation, Result Gate,
legal consent, legal links, and navigation must support touch, mouse, and
keyboard where applicable. Preserve semantic controls, logical heading and
focus order, visible focus, touch-safe targets, reduced motion, adequate
contrast, and state cues that do not rely on color alone. WCAG 2.2 AA remains
the production direction.

## 5. Viewport and browser fallback contract

Prefer resilient mobile viewport units such as `svh`/`dvh`, with layout
fallbacks where a verified target requires them. Unsupported optional APIs must
degrade without blocking the core flow. The product must not require a WeChat
SDK for basic browsing.

## 6. Language and typography

Simplified Chinese is the default and English is first-class. Every shared
switch keeps the visible fixed order `中文 / EN`.

Core text must remain readable when a preferred font is unavailable. Current
CSS uses system/local fallback stacks with Chinese coverage through `Noto Serif
SC`, `Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`, and generic serif/sans
fallbacks.

## 7. Region and network resilience

Self-host application JavaScript and CSS and control critical APIs, result
content, portraits, and download assets. Nonessential analytics must never
block the assessment or result path.

Mainland-China hosting, filing, data-localization, and cross-border decisions
remain future reviewed deployment choices. No ICP status or hosting topology is
currently claimed.

## 8. Performance and controlled assets

Prioritize a fast useful first render, route/component splitting supported by
Next.js, stable image dimensions, responsive images, lazy loading of heavy
below-the-fold media, and minimal layout shift.

The future 81 types × 2 Avatar Presentations contract produces 162 portraits
 and 162 matching perler patterns in the historical asset registry. Never preload or publish the complete sets to every visitor. The locked Result Gate
must not download the real portrait. After server authorization,
`PersonalityTypeCode + avatarPresentation` selects only the matching portrait.

## 9. Current compatibility audit

- **Must fix now:** remove the cancelled Mini Program from the canonical
  platform enum and active product/architecture/data/monetization direction.
- **Final real-browser QA:** Safari mobile chrome and safe areas; Firefox and
  Safari rendering/focus; Samsung Internet; representative QQ, UC, 360 modern
  mode and Android manufacturer browsers; WeChat WebView; slow and lossy
  networks.
- **No meaningful current concern:** server-render use of browser globals,
  Web Storage dependence, hover-only critical actions, fixed-position workflow
  controls, external browser-loaded scripts/fonts/images, timezone-dependent
  product logic, image-format lock-in, or unguarded optional browser APIs.

## 10. Final release process

The manual matrix covers every listed environment and: Landing, language
switch, Quick, back/edit, Avatar Presentation, Result Gate, legal consent,
legal links, keyboard where applicable, and touch where applicable. Run
automated lint, unit tests, production build, responsive overflow checks,
console checks, and accessibility review first.

Compatibility severity:

- **BLOCKER:** cannot start/complete an assessment, select an answer, reach the
  Result Gate, use legal consent, or reach legal pages; broken language
  control; operation-blocking horizontal layout; serious content/security leak.
- **MAJOR:** significant overlap or clipping, broken focus, major layout
  degradation, or an asset failure that materially harms the result experience.
- **MINOR:** small spacing/font differences or harmless engine variation.

Production release requires zero known BLOCKER compatibility defects and
real-browser/device evidence.

## 11. Payment boundary

Real payment remains disconnected. WeChat Pay and Alipay remain possible Web
payment directions only, subject to provider capability, implementation
research, operator eligibility, security, and qualified legal and provider
review; neither is guaranteed by this contract.
