# Monetization and Historical Two-Platform Specification

> **Platform direction superseded.** Product Rule 40 cancels every WeChat Mini
> Program plan, phase, UI, adapter, and platform-specific payment instruction in
> this document. Those passages remain historical only and must not be
> implemented. ROAMTYPE has one production Web client. WeChat Pay and Alipay
> remain possible future Web payment directions subject to capability research
> and legal/provider approval; neither is guaranteed.

> **Superseded pricing proposal.** Product Rule 35 in
> [`ENTITLEMENT_PAYWALL_V1.md`](ENTITLEMENT_PAYWALL_V1.md) is the canonical
> authority for current Quick/Advanced pricing, packages, entitlement boundaries,
> result counts, and free Result Gate behavior. Conflicting 256-type, Quick/Deep,
> 20/50-question, ¥5.99, preview, or package statements below are retained only
> as historical planning context and must not be implemented.

## 1. Purpose and status

This document supplements `PRODUCT_V2.md`. It defines proposed pricing, paywall behavior, entitlements, payment architecture, web deployment, and WeChat Mini Program plans.

The entertainment-first, fixed 256-result product direction remains unchanged. The V2 type-system foundation is approved, but the monetization and platform proposals in this document are not final product approval. All prices in this document are initial test prices, not permanent promises. Payment implementation remains blocked until the legal, merchant-account, platform, privacy, tax, refund, security, and deployment requirements in this document have been verified. No payment code should be implemented before these compliance gates are satisfied.

## 2. Initial product packages

The amounts below are total package prices, inclusive of all content listed for that package.

### Quick Basic — ¥2.99

Includes:

- 20-question Quick Test
- Four-letter personality code
- Personality name
- Base pixel avatar
- Short entertainment roast
- One classic study-abroad moment
- Standard share card

### Quick Full — ¥5.99

Includes everything in Quick Basic, plus:

- Expanded `quickResultContent`
- Longer entertainment roast
- Additional stage-specific quick-result jokes
- Additional approved share-card lines
- One light, non-professional suggestion
- Full-resolution base-avatar PNG
- The same standard share-card format used by all paid packages

Quick Full does not include:

- Inner monologue
- Hidden concern
- Unspoken need
- Detailed pressure response
- Emotional weak point
- Group-project role
- Ideal teammate
- Full stage-specific deep analysis
- Any content defined by `PRODUCT_V2.md` as Deep-result-only content

These Deep-only fields remain available only through Deep Full.

### Deep Basic — ¥4.99

Includes:

- 50-question Deep Test
- Four-letter personality code
- Personality name
- Base pixel avatar
- Short entertainment roast
- One classic study-abroad moment
- Standard share card

### Deep Full — ¥8.99

Includes everything in Deep Basic, plus:

- Complete detailed entertainment analysis
- Current-stage-specific content
- The same standard share-card format used by all paid packages
- Printable perler-bead pixel-art pattern
- Colour identifier list
- Estimated bead quantities
- Board dimensions
- Personal-use licence for the pattern

A user who has purchased Basic pays only the difference when upgrading:

- Quick Basic to Quick Full: ¥3.00
- Deep Basic to Deep Full: ¥4.00

The product must not charge the full package price twice. Server-side entitlement and order logic must calculate and verify upgrade eligibility and price.

## 3. Price display and pre-test disclosure

Before an assessment starts, the interface must clearly disclose:

- Answering the questions is free.
- Viewing the complete result requires payment.
- Quick Test unlock starts at ¥2.99.
- Deep Test unlock starts at ¥4.99.
- The exact contents and total price of every package.
- Whether each displayed price includes all applicable charges.

The paywall must not be revealed for the first time only after completion. Basic and Full packages must be clearly distinguished in both language versions.

The product must not use fake discounts, crossed-out reference prices without a genuine basis, hidden fees, manipulative countdowns, or false scarcity. Pricing and package descriptions must be accurate at every purchase entry point.

## 4. Free result preview

After completion and before payment, users receive a limited but accurate preview. It may include:

- Confirmation that the assessment is complete
- A partially obscured or silhouette version of the avatar
- One short teaser line
- Confirmation that the user matched one of 256 fixed types
- A package comparison
- A watermarked, low-resolution perler-bead pattern preview for Deep Full

The preview must not reveal:

- The full four-letter code
- The full personality name
- The unobscured base avatar
- The full result analysis
- A reproducible high-resolution perler-bead pattern

The preview must truthfully represent the product being sold. Obscuration and watermarking must not imply details, quality, or content absent from the paid package.

## 5. Perler-bead pattern preview and delivery

Deep Full should prominently promote its perler-bead pattern.

The preview must:

- Show a recognizable finished-design preview
- Use a visible watermark
- Use resolution too low for direct reproduction
- Avoid falsely representing details absent from the purchased pattern

Paid delivery includes:

- Printable grid
- Palette or colour identifiers
- Estimated bead quantities
- Board dimensions
- Finished-design reference image
- File version
- Personal-use licence notice

The initial product does not promise physical materials or shipping. Physical kits, partnerships, and co-branded products remain future scope.

### Standard paid share-card deliverable

Every paid package includes the same standard share card:

- Format: PNG
- Dimensions: 1080×1350 pixels
- Orientation: portrait 4:5
- Downloadable after purchase
- Built from the approved result, active locale, base avatar, selected free cosmetics, and template ID
- Contains a small product attribution mark
- Does not contain private questionnaire answers or payment information

There is no Basic-versus-Full resolution difference and no Full-only share-card download right. Deep Full is differentiated by its detailed result and perler-bead pattern, not by a different share-card resolution.

## 6. Entitlement model

Entitlements are separate from payment transactions. Suggested entitlement IDs are:

- `quick-basic`
- `quick-full`
- `deep-basic`
- `deep-full`

Requirements:

- A verified successful purchase creates an entitlement.
- Content access checks use server-verified entitlements, not client-side payment messages.
- Quick Full includes Quick Basic access.
- Deep Full includes Deep Basic access.
- Entitlements support upgrade-price calculations.
- Purchased access can be restored after closing the browser or Mini Program.
- Refreshes and temporary network failures must not remove purchased access.
- Refund effects on entitlements must be documented before launch.
- Entitlement grants and revocations must be auditable and idempotent.

Cosmetic accessories never affect result codes, scoring, or analysis.

## 7. Server-verified payment flow

The required server-verified payment flow is:

1. The client requests an order from the server.
2. The server creates a unique pending order.
3. The server returns provider-approved payment parameters.
4. The user pays through WeChat Pay or Alipay.
5. The payment provider sends a signed server-to-server notification.
6. The server verifies the signature, merchant identity, order number, expected amount, currency, payment status, and duplicate-notification state.
7. The server updates the order idempotently.
8. The server grants the correct entitlement.
9. The client queries the server for final order and entitlement state.

Requirements:

- Never unlock content from only a browser redirect or client success message.
- Never trust an amount supplied by the client.
- Never place merchant secrets in client code.
- Use idempotency to prevent duplicate fulfillment.
- Store a versioned package ID and price snapshot on every order.
- Support `pending`, `paid`, `failed`, `cancelled`, `refunded`, and `disputed` states.
- Provide recovery for interrupted payments.
- Maintain appropriate audit records.
- Validate payment-callback timestamps and reject callbacks outside the documented freshness window.
- Use replay protection in addition to idempotent fulfillment.
- Document and test payment-provider certificate and key rotation procedures.
- Run scheduled reconciliation between internal orders and provider transaction records.
- Alert authorized operators to payment-state mismatches.
- Deliver paid perler-pattern files through signed, time-limited download links.
- Authorize each paid download using an active entitlement.

## 8. Initial payment methods

The proposed initial methods are WeChat Pay and Alipay.

Requirements:

- Use formal merchant integrations.
- Do not use personal payment QR codes.
- Verify the eligible business entity, merchant category, account type, and submitted qualifications before implementation.
- The web version may use provider-approved QR-code or redirect flows.
- The WeChat Mini Program uses the platform-supported WeChat Pay flow.
- Do not assume Alipay is permitted inside a WeChat Mini Program; review current platform restrictions.
- Global users without WeChat Pay or Alipay may access the product but may be unable to purchase.

International card payments are outside the initial scope.

## 9. Order and entitlement data

### Order

A conceptual order record contains:

- `orderId`
- `userOrSessionReference`
- `platform`
- `packageId`
- `packageVersion`
- `amount`
- `currency`
- `paymentProvider`
- `providerTransactionId`
- `status`
- `createdAt`
- `paidAt`
- `refundedAt`
- `locale`
- `scoringVersion`
- `resultCodeReference`

### Entitlement

A conceptual entitlement record contains:

- `entitlementId`
- `ownerReference`
- `packageId`
- `sourceOrderId`
- `grantedAt`
- `revokedAt`
- `status`

Privacy requirements:

- Store no more identity information than necessary.
- Do not store full questionnaire answers in an order.
- Separate payment identifiers from entertainment analytics where practical.
- Define retention, deletion, and legally required recordkeeping before launch.
- Restrict payment and entitlement data access using least privilege.

## 10. Refunds, failed delivery, and customer support

Before monetization, document:

- Refund eligibility
- Duplicate-payment handling
- Failed-content-delivery handling
- Incorrect-package handling
- Pattern-file corruption handling
- Customer-support contact method
- Complaint process
- Response-time target
- Entitlement state after refund
- Transaction and refund records
- Invoice and tax handling

Do not claim all digital purchases are automatically non-refundable without legal and platform review. User-facing policies must match actual support operations and applicable law.

## 11. Shared product architecture

The product uses one shared core with two clients:

```text
Shared TypeScript domain and content
├── Responsive global web application
└── WeChat Mini Program
```

Shared modules include:

- Question definitions
- Quick and Deep scoring
- 256 fixed result records
- Localization data
- Avatar configuration
- Perler-pattern metadata
- Package definitions
- Entitlement rules
- Order-state types
- Share-card data
- Validation and tests

Shared domain code must not depend on React, Next.js, browser-only APIs, WeChat APIs, Alipay APIs, or database SDKs. Platform-specific payment adapters remain outside shared domain logic. Both clients call the same documented backend APIs and use the same scoring and content versions.

## 12. Responsive global web application

The web application supports:

- Desktop and mobile browsers
- Simplified Chinese and English
- Locale-preserving URLs
- Responsive assessment and result flows
- WeChat Pay and Alipay after approval
- Server-side order verification
- Secure entitlement checks
- Downloadable share cards and perler patterns

Accessibility remains mandatory across assessment, payment, result, restoration, and download flows.

“Globally accessible” means tested on representative networks and browsers. It is not a promise that every country, network, device, or provider always works. Payment availability may differ from content availability.

## 13. WeChat Mini Program

The WeChat Mini Program should support:

- Chinese mobile users
- Quick and Deep Test flows
- Stage selection
- WeChat-compatible sharing
- WeChat Pay after merchant and platform approval
- Server-verified entitlement restoration
- The same fixed 256-result library
- The same scoring rules
- The same approved Chinese content
- Mini Program-specific accessibility and UI review

Requirements:

- Do not fork scoring logic.
- Do not maintain a separate incompatible result system.
- Do not assume web payment or download behavior is permitted inside the Mini Program.
- Review current platform rules for category, virtual content, payment, sharing, file downloads, privacy, and content before implementation.

The Mini Program is post-web-MVP unless the product schedule is formally changed.

## 14. Deployment strategy

The initial goal is a responsive web product tested in mainland China and representative international regions, followed later by a WeChat Mini Program using the same backend and domain logic.

Before selecting mainland-China hosting, review:

- ICP filing or licensing requirements
- Commercial internet-information-service implications
- Domain and server requirements
- Data localization and cross-border transfer
- CDN availability
- Payment callback reachability
- Security and logging obligations

No platform or architecture may promise universal availability.

## 15. Security requirements

Before payment launch, require:

- HTTPS
- Server-side secret management
- Signed callback verification
- CSRF and replay protection where applicable
- Rate limiting
- Input validation
- Idempotent order processing
- Least-privilege database access
- Dependency and vulnerability review
- Audit logging
- Backup and recovery
- Administrative access controls
- No payment secrets in GitHub or client bundles
- Payment-callback timestamp and freshness validation
- Replay protection
- Payment-provider certificate and key rotation procedures
- Scheduled order-to-provider reconciliation
- Alerts for payment-state mismatches
- Signed, time-limited perler-pattern download links
- Active-entitlement checks for every paid download

Security controls must be tested against the actual deployment and provider integrations.

## 16. Legal and compliance gates

No payment implementation or public monetization may begin until completing:

- Business or merchant-entity review
- WeChat Pay merchant eligibility review
- Alipay merchant eligibility review
- Website and Mini Program category review
- Trademark and product-name review
- Domain review
- Original-asset and licence records
- Terms of use
- Privacy policy
- Price and package disclosure review
- Consumer-rights review
- Refund and failed-delivery policy
- Tax and invoice review
- Data-flow map
- Data-retention policy
- Cross-border data review
- Hosting-region review
- ICP filing or licensing assessment
- Mainland-China commercial internet-service assessment
- Domain and server eligibility review
- Cross-border data-transfer review
- Payment-callback network reachability testing
- CDN and mainland-network performance testing
- Security review
- Content and humor review
- Accessibility review
- Qualified legal review for actual launch jurisdictions

No specification guarantees zero legal risk. Laws, provider rules, and platform requirements can change and must be rechecked immediately before implementation and launch.

## 17. MVP and rollout sequence

### Roadmap precedence

`MONETIZATION_PLATFORM_SPEC.md` proposes a commercialization sequence that differs from the older sequence in `ARCHITECTURE.md`. Web monetization may occur before the WeChat Mini Program, but that rollout decision is not yet approved. The framework-independent shared-domain architecture in `ARCHITECTURE.md` remains valid. `ARCHITECTURE.md` has not yet been migrated and must be updated in a later approved task.

### Phase 1 — Internal web prototype and limited free beta

- Landing page
- Stage selection
- 20-question Quick Test
- 50-question Deep Test
- Deterministic scoring
- Small reviewed subset of fixed results
- Result UI
- Base pixel-avatar proof of concept
- Share-card proof of concept
- No payment

This phase is not the complete V2 MVP. It validates scoring, tone, UI, sharing, and avatar architecture. Subset results must be clearly marked as internal development or limited beta content.

### Phase 2 — Complete V2 MVP and full result library

- All 256 fixed result records
- Approved Chinese and English content
- All 256 approved base avatars
- Quick and Deep result templates
- Stage-specific content
- Share-card validation
- Accessibility and responsive validation
- Automated tests and CI
- Public deployment only after applicable compliance gates

Public monetization cannot begin until Phase 2 is complete and all applicable payment and compliance gates have been approved.

### Phase 3 — Web monetization

- Formal merchant accounts
- Order service
- WeChat Pay
- Alipay
- Basic and Full entitlements
- Upgrade pricing
- Refund and support operations
- Perler-pattern delivery

### Phase 4 — WeChat Mini Program

- Reuse shared domain logic
- Complete platform review
- Implement Mini Program UI
- Integrate the approved WeChat Pay flow
- Complete Mini Program release review

### Phase 5 — Future products

- Paid cosmetic packs
- Physical perler-bead kits
- Partnerships
- Co-branded products
- Additional payment methods
- Additional languages

## 18. Open decisions

Unresolved decisions are:

- Whether Quick Full remains ¥5.99 after pricing tests
- Whether users can buy Deep Full directly without Deep Basic
- How anonymous purchases restore access across devices
- Whether lightweight accounts are required for paid access
- Exact refund rules
- Exact merchant and business entity
- Hosting region
- Mainland-China filing or licence requirements
- Whether perler-pattern files are generated or pre-exported
- Pattern personal-use licence wording
- Mini Program category
- File-download behavior inside the Mini Program
- Tax and invoice handling
- Customer-support channel
- Beta pricing and refund experiment
- Treatment of users who received free beta access before monetization

Before monetization, the product owner must decide whether free beta users keep permanent access, receive a temporary grandfathered entitlement, receive a discount, or must purchase the public paid package. This policy must be disclosed clearly and must not remove previously promised access without notice. This document does not select a final policy.
