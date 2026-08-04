# UI Design Brief: Study Abroad Personality Platform

> **Superseded design brief:** This brief targets the former eight-profile product
> direction and must not be used as the current V2 implementation specification.
> Its general accessibility and responsive-design principles remain reference
> material; V2 page design requires a separately approved brief.

This brief defines the intended redesign for 留学人格图鉴. It is a design specification, not a claim that the interface or assessment has already been implemented.

## 1. Design Objective

Create a distinctive, recruiter-ready landing page that immediately reads as a thoughtful personality-assessment product for studying abroad, not a generic information website. Above the fold, the page should establish an emotionally relevant question, present one obvious path into the future assessment, and show a tangible preview of the original results users may eventually receive.

The design should demonstrate product judgment, responsive composition, accessible interaction design, bilingual planning, and a restrained visual system appropriate for a University of Waterloo Co-op portfolio. It must make no unsupported claims about users, outcomes, performance, access, or recruiter response.

## 2. Target Audience

The primary audience is Chinese-speaking adults aged 18 or older who are preparing for undergraduate study abroad, choosing between offers, or beginning their first year overseas. They may feel excited, uncertain, or overwhelmed and need language that is practical, respectful, and non-diagnostic.

A secondary audience is technical recruiters and hiring teams reviewing the project as evidence of product thinking and front-end engineering. The interface should be visually memorable in screenshots while remaining credible as a real student product.

## 3. Brand Personality

The brand should feel:

- **Warm:** supportive without becoming sentimental or childish.
- **Insightful:** interested in reflection rather than fixed labels.
- **Premium:** deliberate in typography, spacing, colour, and composition.
- **Editorial:** confident hierarchy and carefully shaped reading flow.
- **Modern:** crisp, responsive, and technically polished.
- **Personality-driven:** individual profiles and differences are visually central.
- **Honest:** limitations and non-diagnostic boundaries are easy to find.

The voice should be calm, direct, and encouraging. It should avoid institutional bureaucracy, admissions-marketing hype, diagnostic authority, and guaranteed outcomes.

## 4. Visual Direction

Use a warm off-white canvas, near-black navy typography, restrained teal for primary actions and trust, and warm orange for selective emphasis. Build identity through editorial composition, typographic contrast, fine borders, compact information density, and CSS-only geometric motifs associated with result profiles.

The page must not resemble a university department, government service, generic SaaS template, or AI-generated landing page. Sections should have clear rhythm without oversized empty bands. Corners should be modest rather than universally pill-shaped. Decorative treatments must reinforce the personality-result concept.

Use system fonts only. Do not depend on external images, fonts, scripts, analytics, or APIs. Do not use globe, airplane, graduation-cap, passport, map, or stock-student imagery.

## 5. Homepage Information Architecture

1. **Compact header**
   - Text logo: 留学人格图鉴.
   - Small navigation items linked to page sections.
   - Reserved location for a future language switch.
   - Main action button.
2. **Hero section**
   - Small category label.
   - Emotionally engaging Chinese headline.
   - Short supporting paragraph.
   - Primary button: 开始测试.
   - Secondary link: 查看示例结果.
   - One-line disclaimer.
   - Three layered personality-result preview cards on the right on desktop; cards stack below the text on mobile.
3. **Trust and clarity strip**
   - 原创情境 / Original scenarios.
   - 透明计分 / Transparent scoring.
   - 隐私友好 / Privacy-conscious design.
   - No invented users, percentages, ratings, or performance claims.
4. **How it works**
   - 选择你的阶段 / Choose your stage.
   - 回答留学情境 / Answer study-abroad scenarios.
   - 获得实用画像 / Receive a practical profile.
5. **Personality preview**
   - Preview four of the eight original profiles.
   - Give each a visual identifier, concise description, and practical focus.
   - Do not reproduce MBTI letters, names, colours, report structure, or branding.
6. **Audience-stage section**
   - Preparing to study abroad.
   - Choosing between offers.
   - Beginning the first year overseas.
7. **Final call to action**
   - Start assessment.
   - Show a clear non-diagnostic disclaimer.

## 6. Desktop Hero Layout

At the Desktop breakpoint, exactly 1024px and above, use a two-column hero inside the 1180px maximum-width container. Allocate 55% of the available content width to the message and 45% to the result-card composition.

The left column contains the category label, a Chinese headline limited to three lines, one supporting paragraph, primary and secondary actions, and a one-line disclaimer. The text column has a maximum width of 620px.

The right column uses a preview frame with these exact values:

- Width: 430px.
- Height: 500px.
- Position: relative.
- Horizontal overflow: hidden; no content may overflow the frame or viewport horizontally.

Place three cards inside the frame:

**Front card**

- Width: 360px.
- Min-height: 430px.
- Position: absolute.
- Left: 35px.
- Top: 34px.
- Transform: rotate(0deg).
- z-index: 3.

**Rear teal card**

- Width: 360px.
- Min-height: 430px.
- Position: absolute.
- Left: 3px.
- Top: 58px.
- Transform: rotate(-2deg).
- z-index: 1.

**Rear orange card**

- Width: 360px.
- Min-height: 430px.
- Position: absolute.
- Left: 66px.
- Top: 8px.
- Transform: rotate(2deg).
- z-index: 2.

At least 28px of each rear card must remain visibly exposed. The front card remains fully readable. Rear cards reveal a profile title, colour identifier, and geometric motif without obscuring front-card content.

## 7. Mobile Hero Layout

Below 1024px, place the result preview below the hero text in the normal page flow.

The preview frame uses:

- Width: 100%.
- Maximum width: 320px.
- Height: 455px.
- Horizontal margin: auto.
- Position: relative.
- Horizontal overflow: hidden.

**Front card**

- Width: calc(100% - 24px).
- Min-height: 390px.
- Position: absolute.
- Left: 12px.
- Top: 34px.
- Transform: rotate(0deg).
- z-index: 3.

**Rear teal card**

- Width: calc(100% - 24px).
- Min-height: 390px.
- Position: absolute.
- Left: 0.
- Top: 52px.
- Transform: rotate(-1.5deg).
- z-index: 1.

**Rear orange card**

- Width: calc(100% - 24px).
- Min-height: 390px.
- Position: absolute.
- Left: 24px.
- Top: 16px.
- Transform: rotate(1.5deg).
- z-index: 2.

At a 320px viewport, use a 16px page gutter. No card may extend outside the viewport, no horizontal scrolling is permitted, and at least 16px of each rear card must remain visible.

From 0–479px, place 开始测试 at full available width. Display 查看示例结果 below it. From 480px upward, use the button's intrinsic width and place the secondary link beside it. The disclaimer follows the actions. Every interactive target has a minimum height of 44px.

## 8. Result-Card Preview Concept

Each original result preview contains:

- A short profile title such as 稳步规划者 or 主动探索者.
- A small original category code such as PATH-01 or MODE-03, never an MBTI code.
- A concise Chinese description framed as a tendency, not a fixed identity.
- One labelled strength: 你的优势.
- One labelled preparation focus: 准备重点.
- A restrained CSS-only geometric motif.

The motif uses circles, lines, blocks, arcs, or grids linked to the profile identifier. Variants may adjust geometry and the controlled teal-orange balance but must not create an MBTI-like colour taxonomy.

Every result card uses these exact construction values:

- Border-radius: 10px.
- Border: 1px solid the documented Borders token, #D8D2C7.
- Box-shadow: 6px 8px 0 rgba(20, 33, 43, 0.10).
- Internal padding: 28px.
- Surface: the documented Surface token, #FFFCF6.
- No blur-heavy shadow.
- No glass effect.

Desktop and mobile card dimensions, positions, rotations, and stacking orders are defined in Sections 6 and 7. Avoid glossy effects, large avatars, pseudo-scientific charts, unexplained scores, and any implication that a preview is a real user result.

## 9. Colour System

| Token | Hex | Intended use |
| --- | --- | --- |
| Page background | `#F5F1E8` | Warm off-white page canvas |
| Surface | `#FFFCF6` | Cards, header, and elevated content |
| Primary text | `#14212B` | Headings and important body copy |
| Secondary text | `#5F6B70` | Supporting copy and metadata |
| Teal accent | `#176B67` | Primary action, links, and trust cues |
| Orange accent | `#C96832` | Selective emphasis and profile motifs |
| Borders | `#D8D2C7` | Dividers and card outlines |
| Focus ring | `#0A7F78` | High-visibility keyboard focus |
| Success | `#2F7457` | Confirmed or completed states |
| Warning | `#A85D22` | Important limitations and cautions |

Primary text on the page background and button text on teal must meet WCAG AA contrast. Orange must not communicate essential meaning alone and should generally accent rather than carry small body text.

## 10. Typography System

Use this system-font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif`.

- **Mobile h1:** 40px, line-height 1.08, weight 750.
- **Desktop h1 at 1024px and above:** 68px, line-height 1.02, weight 750.
- **Mobile h2:** 30px, line-height 1.15, weight 700.
- **Desktop h2 at 1024px and above:** 44px, line-height 1.1, weight 700.
- **Normal body:** 16px, line-height 1.7, weight 400.
- **Desktop hero lead at 1024px and above:** 18px, line-height 1.7, weight 400.
- **Small labels:** 12px, line-height 1.4, weight 700, letter-spacing 0.08em.
- **Buttons:** 16px, line-height 1, weight 700.
- **Navigation:** 14px, line-height 1.4, weight 600.

Chinese headlines drive the hierarchy. Do not uppercase Chinese. English becomes visible only after a real language-switching system is implemented, except for necessary proper nouns such as GitHub.

## 11. Spacing and Layout System

Use a 4px base spacing scale with steps of 4, 8, 12, 16, 20, 24, 32, 48, 64, 80, 96, 112, and 144px.

- Maximum content width: 1180px.
- Page gutter at 0–479px: 16px.
- Page gutter at 480–767px: 24px.
- Page gutter at 768–1023px: 32px.
- Page gutter at 1024px and above: 40px.
- Hero top padding at 0–767px: 48px.
- Hero top padding at 768–1023px: 72px.
- Hero top padding at 1024px and above: 96px.
- Hero bottom padding below 1024px: 72px.
- Hero bottom padding at 1024px and above: 112px.
- Main section gap below 1024px: 96px.
- Main section gap at 1024px and above: 144px.
- Result-card internal padding: 28px.
- Long-form text maximum measure: 38 Chinese characters or 68 Latin characters per line.

Use alignment, borders, and the specified result-card overlap to create rhythm. Do not use oversized blank areas to imply premium design.

## 12. Components

- **Site header:** compact logo, anchored navigation at Tablet and above, reserved future switch location, and assessment CTA.
- **Category label:** rectangular label with a 4px radius above the hero heading.
- **Primary button:** filled teal with the exact sizing and states below.
- **Secondary link:** permanently underlined text link with the exact states below.
- **Result preview card:** identity, concise copy, practical fields, and CSS motif using the geometry in Sections 6–8.
- **Trust item:** short label with a simple CSS marker rather than an icon library.
- **Numbered process step:** compact marker, title, and one-sentence explanation.
- **Profile summary card:** original profile identifier, description, and preparation focus.
- **Audience-stage item:** stage title and relevant reflection prompt.
- **Disclaimer:** visually distinct readable text, never hidden only in a tooltip or footer.
- **Final CTA block:** repeated primary action and non-diagnostic boundary.

The primary hero button is full width from 0–479px and intrinsic width at 480px and above. It has a minimum height of 48px, 24px horizontal padding at 480px and above, and an 8px border radius.

The secondary action is a text link, not a second filled button. It appears below the primary button from 0–479px and beside it from 480px upward.

Components need specific roles. Do not turn every paragraph into a rounded card.

## 13. Interaction States

**Primary button**

- Default background: Teal accent token, #176B67.
- Default text: #FFFFFF.
- Hover background: #115E59.
- Active background: #134E4A.
- Disabled background: #CBD5D1.
- Disabled text: #6B7280.
- Disabled cursor: not-allowed.
- Do not use opacity as the only disabled treatment.

**Secondary text link**

- Default colour: Primary text token, #14212B.
- Always underlined.
- Text-decoration thickness: 1.5px.
- Text-underline offset: 4px.
- Hover colour: Orange accent token, #C96832.
- Active colour: #9A3412.

**Navigation links**

- Default colour: Secondary text token, #5F6B70.
- Hover colour: Primary text token, #14212B.
- Active colour: Primary text token, #14212B.
- Hover underline thickness: 1px.
- Text-underline offset: 5px.

**Keyboard focus for every interactive element**

- Outline: 3px solid the Focus ring token, #0A7F78.
- Outline offset: 3px.
- Focus must never be removed without an equivalent replacement.

A linked card may make its full surface clickable only when it has one destination and a clear accessible name. The future language switch must expose selected state programmatically and support keyboard use when implemented. No motion is required; any later motion must respect `prefers-reduced-motion`.

## 14. Accessibility Requirements

- Use semantic header, navigation, main, section, and footer landmarks where appropriate.
- Use exactly one h1 and a logical heading hierarchy.
- Make every control keyboard reachable and operable.
- Keep visible focus states that are not removed by hover styles.
- Meet WCAG AA colour contrast for text and controls.
- Keep touch targets at least 44 by 44px where practical.
- Never communicate meaning through colour alone.
- Set Chinese as the default document language and mark isolated language changes when necessary.
- Keep disclaimers readable at normal zoom and screen-reader accessible.
- Support 200% text resizing without content loss or horizontal scrolling.
- Avoid auto-playing motion, timed interactions, and hover-only disclosure.

## 15. Responsive Behaviour

Use these exact responsive breakpoints:

- **Base:** 0–479px.
- **Small:** 480px and above.
- **Tablet:** 768px and above.
- **Desktop:** 1024px and above.
- **Wide:** 1440px and above.

The hero changes to its two-column layout at exactly 1024px.

**Header at 0–767px**

- Show the 留学人格图鉴 text logo.
- Show one compact 开始测试 button.
- Hide navigation links.
- Do not add a hamburger menu.
- Do not show a language switch until it is implemented.
- Use a minimum header height of 64px.

**Header at 768px and above**

- Show the 留学人格图鉴 text logo.
- Show navigation links labelled 测试方式, 人格预览, and 适合谁.
- Reserve layout space in the design specification for a future language switch, but do not render a non-functional control or empty placeholder.
- Show the 开始测试 button.
- Use a minimum header height of 72px.

Header content uses the same 1180px maximum-width container and responsive gutters as the page. The header is not sticky in the first implementation.

At 320px, use the Base layout, 16px gutters, stacked actions, and the mobile result-card frame from Section 7. At 768px, use Tablet gutters and allow two-column process or profile grids where content fits. At 1440px, keep content centred within 1180px rather than stretching sections indefinitely. No supported viewport may have horizontal scrolling.

## 16. Content and Language Strategy

Simplified Chinese is the only default visible interface language. English becomes visible only after a real language-switching system is implemented. The initial redesigned page must not render English beside Chinese sentences.

Any slash-separated Chinese and English wording inside UI_DESIGN_BRIEF.md is explanatory translation for developers and designers. It does not specify simultaneous visible interface copy.

Profile language describes tendencies and prompts, not fixed identities. Use original terminology and scenarios. Do not use MBTI names, codes, official questions, report language, artwork, colours, or affiliation claims.

Every claim must be supportable. Do not invent user counts, ratings, completion rates, performance measurements, business results, or recruiter outcomes. Clearly label examples as previews. Do not claim psychological diagnosis or guaranteed admissions, visa, employment, or immigration outcomes.

## 17. Visual Anti-Patterns

Avoid:

- University-department, government-portal, generic SaaS, or AI-template aesthetics.
- Globe, airplane, graduation-cap, passport, map, or stock-student illustrations.
- External images, fonts, scripts, APIs, or critical third-party visual dependencies.
- Excessive gradients, glassmorphism, neon, blur, glow, and animation.
- A page composed entirely of large rounded cards.
- Oversized empty hero areas that push useful content below the fold.
- Generic icon grids without meaningful product content.
- Fake testimonials, logos, counts, ratings, charts, or success statistics.
- Pseudo-scientific diagrams or unexplained scores.
- English duplicated beneath every Chinese sentence.
- MBTI-like letters, names, colours, report layouts, or branding.

## 18. Recruiter-Facing Design Evidence

The future implementation should provide honest, inspectable evidence of:

- A clear audience-specific problem and content strategy.
- Responsive behaviour at 320px, 768px, and 1440px.
- Semantic structure, keyboard support, visible focus, and contrast discipline.
- A reusable component and token system without unnecessary dependencies.
- Original profile concepts and CSS-only visual motifs.
- Separation between content, web components, and future domain logic.
- Screenshots suitable for a résumé entry, GitHub README, and LinkedIn post.
- Documented decisions and trade-offs the creator can explain in an interview.

Evidence must reflect completed and verified work. This brief is not proof that those outcomes have been achieved.

## 19. Acceptance Criteria

- [ ] The area above the fold has a strong focal point built around the Chinese headline and layered result previews.
- [ ] 开始测试 is the one obvious primary action.
- [ ] Simplified Chinese is the default and is not duplicated sentence by sentence with English.
- [ ] The page clearly resembles a personality-assessment product, not a generic information site.
- [ ] Three result cards appear beside the hero on desktop and stack safely below it on mobile.
- [ ] The trust strip, process, four-profile preview, audience stages, and final CTA are present.
- [ ] No unsupported user, performance, business, access, or recruiter claims appear.
- [ ] No official MBTI affiliation, copied terminology, or diagnostic claim appears.
- [ ] All controls are keyboard accessible with visible focus states.
- [ ] Text and controls meet WCAG AA colour contrast.
- [ ] The page is visually clean and intentional at 320px, 768px, and 1440px.
- [ ] No viewport has unintended horizontal scrolling.
- [ ] There is no critical external image, font, script, analytics, or API dependency.
- [ ] The design uses system fonts and restrained CSS-only motifs.
- [ ] Result previews are identified as illustrative, not real user results.
- [ ] The page is suitable for screenshots in a résumé, GitHub README, and LinkedIn without implying guaranteed recruiter interest or outcomes.
- [ ] The creator can explain the hierarchy, responsive decisions, accessibility choices, and component boundaries.
