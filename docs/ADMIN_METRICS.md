# ROAMTYPE Admin Metrics

> Design exploration / not connected to live production.

## Sources of truth

- Completed tests: count of successfully created Result Sessions.
- ¥2.99 purchases: distinct paid `personality_reveal` orders.
- Full upgrades: distinct paid `full_result_upgrade` orders.
- Revenue: sum of `amount_minor` for paid orders.
- Refunds: sum of successful refund `amount_minor`.
- Revenue after refunds: gross collected minus successful refunds. This is not labeled profit.

## Funnel definitions

- Test → ¥2.99: paid reveal orders / eligible completed Result Sessions.
- ¥2.99 → Full: paid upgrade orders / paid reveal orders eligible for upgrade.
- Payment success rate: succeeded / (succeeded + failed + closed). Pending is excluded.

## Timezone

Admin reporting uses Asia/Shanghai day boundaries. Database values are `timestamptz` / UTC semantics.

## Operational vs optional analytics

Operational metrics come from Result Sessions, orders, payments, refunds, and entitlements.

Optional analytics events are written only when analytics consent is granted. The admin dashboard labels these as optional and does not treat them as complete visitor counts.

## Test/live isolation

Commerce entities include `environment` (`live` / `test`). Admin metrics default to `live` so dev fixtures never inflate production revenue.

## Provider split

WeChat Pay and Alipay are modeled but not connected. The dashboard can display count, amount, and failure count per provider once adapters exist.

## Production follow-up

Before launch:

- reconcile and deploy the migration history
- execute the additive SQL draft after review
- configure production admin/private secrets
- implement WeChat and Alipay adapters and webhook verification
- decide paid-result retention after Result Session expiry
- schedule payment/entitlement reconciliation
