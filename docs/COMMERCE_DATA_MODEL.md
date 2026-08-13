# ROAMTYPE Commerce Data Model

> Design exploration / not connected to live production.

## Product and pricing

- Quick Test only.
- `personality_reveal` = CNY 299 minor units.
- `full_result_upgrade` = CNY 200 minor units.
- Full Result total = CNY 499 minor units.
- No Advanced, Perler, subscription, or auto-renewal.

Pricing source of truth lives in `src/domain/commerce/pricing.ts`.

## Order state machine

`created → pending → paid`, with terminal/error states `failed`, `canceled`, `expired`, and post-paid states `refunded` / `partially_refunded`.

Orders store:

- Result Session ID
- product code
- pricing version
- currency and amount in minor units
- idempotency key
- legal versions accepted
- payment consent timestamp
- environment (`live` / `test`)

The browser may identify a product, but the server derives price and currency.

## Payment state machine

`initiated → pending → succeeded`, with `failed` and `closed` terminal states, plus `refunded` / `partially_refunded`.

Provider references are normalized into `payments`. Callback processing is idempotent: the same provider event/transaction must not create duplicate entitlements, revenue, or orders.

## Entitlement transitions

```text
FREE
→ paid personality_reveal
→ PERSONALITY_REVEAL
→ paid full_result_upgrade
→ FULL_RESULT
```

`full_result` inherently includes `personality_reveal`.

## Refunds

Refund amounts cannot exceed the original paid amount. Successful refunds update aggregate metrics exactly once.

## Legal consent evidence

Every order stores:

- `terms_version`
- `privacy_version`
- `refund_notice_version`
- `minors_notice_version`
- `payment_consent_at`

Versions are pinned in `src/content/legal.ts` as `LEGAL_DOCUMENT_VERSIONS`.

## Retention

Commerce, payment, refund, and entitlement audit records have separate accounting/legal retention requirements from Result Session privacy retention. The draft does not cascade-delete paid commerce records when a Result Session expires.

## Current Result Session expiration question

The current product still expires Result Sessions after 30 days. What happens to a paid user's result after expiration is a product/legal delivery decision and is intentionally not solved in this task.
