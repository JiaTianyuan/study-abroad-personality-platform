# Entitlement + Paywall Contract V1

## 1. Status and authority

This document freezes Product Rule 35. It is the canonical authority for
ROAMTYPE pricing, unlock tiers, and entitlement boundaries. It supersedes all
conflicting package names, prices, result counts, and free-preview proposals in
`MONETIZATION_PLATFORM_SPEC.md`.

This milestone defines product and domain contracts only. It does not implement
checkout, payment collection, provider APIs, transaction state, account
restoration, or production entitlement verification.

## 2. Product Rule 35 — pay for result content, not assessment completion

Both assessments are free to complete. The existing public Result Gate teaser
is also free. All prices are RMB and use integer fen in application contracts.
There is no subscription.

| Mode | Offer | Price | Entitlements |
| --- | --- | ---: | --- |
| Quick / `极速测试` | Base personality unlock | ¥2.99 | Canonical identity, personality code, personality name, complete full-body personality pixel portrait, and currently approved basic unlocked identity information |
| Quick / `极速测试` | Full entertainment result | ¥7.99 | Quick base plus the approved premium entertainment result layers |
| Quick / `极速测试` | Perler add-on to Quick full | +¥1.00 | Matching perler-bead pattern; requires Quick full |
| Quick / `极速测试` | Full result plus perler | ¥8.99 total | Quick full plus matching perler-bead pattern |
| Advanced / `进阶测试` | Base personality unlock | ¥4.99 | Canonical identity, personality code, personality name, complete full-body personality pixel portrait, and currently approved basic unlocked identity information |
| Advanced / `进阶测试` | Full entertainment result | ¥8.99 | Advanced base, approved premium entertainment result layers, and matching perler-bead pattern |

Quick Full does not include the perler pattern. A user who already has Quick
Full pays exactly the ¥1.00 add-on, not another ¥8.99. Advanced Full includes
the pattern and has no additional add-on or higher tier.

The approved premium entertainment layers are the existing result-content
concepts: complete Study Abroad State interpretation, Inner OS, day-in-life
content, relatable moments, playful closing, and other already approved premium
content. This contract does not author or expand that content.

## 3. Entitlement boundary

The framework-independent capability model distinguishes:

- `personality-identity`: canonical personality identity, code, name, and
  approved basic unlocked identity information;
- `full-personality-avatar`: complete full-body personality pixel portrait;
- `full-entertainment-result`: approved premium entertainment result layers;
- `perler-pattern`: matching perler-bead pattern.

Free completion grants none of these capabilities. For both Quick and Advanced,
an unpaid client may receive only the approved public Result Gate teaser. It
must not receive the personality code, personality name, full title, tagline,
summary, final avatar, perler pattern, restricted State continuation, Inner OS,
day-in-life content, relatable moments, or premium closing content.

Entitlements are access capabilities, not transaction states. Payment provider
records, orders, settlement, refunds, and account persistence are intentionally
outside this V1 domain contract. Future server code must derive capabilities
from verified active entitlements and return only the authorized payload.

## 4. Unlocked identity layout

When `personality-identity` and `full-personality-avatar` are authorized, the
complete full-body pixel portrait is displayed prominently and the personality
name appears directly below it. The portrait and name form one collectible
identity unit before subsequent identity or result information.

The personality name must not be placed beside, above, or inside the portrait,
or only in a distant text panel. The personality code remains paid identity
content, but its final placement is deliberately unfrozen. None of this content
is exposed by the current unpaid Result Gate.

## 5. Payment direction and paywall conduct

Future intended providers are WeChat Pay and Alipay. No other provider is
approved. Neither provider is integrated by this milestone.

Future paywall work must remain low-pressure: no fake scarcity, countdowns,
false limited offers, misleading discounts, crossed-out prices without a real
basis, “most popular” manipulation, preselected expensive options, guilt copy,
or subscription dark patterns. The conceptual transition may use `题已经做完了，剩下的只是看看它到底说中了什么。`
or `Your result is ready.` Exact checkout UI remains unfrozen.

## 6. Refund product-policy candidate

**Product policy candidate — requires legal/payment-provider review before
production.** After successful payment and digital delivery/unlock, ordinary
no-reason refunds are not planned. Exceptions must be supported conceptually for
duplicate charges, payment or system failures, failure to deliver after
confirmed payment, and other legitimate payment errors. This is not final legal
language or Terms of Service.

## 7. Sharing boundary

Unpaid sharing must not reveal locked personality identity. A future paid,
authorized share card may contain approved public-safe identity elements such as
the personality name and portrait, but never the complete premium report. This
milestone does not implement sharing.

## 8. Security boundary

Protect the product, expose the engineering. CSS blur, hidden DOM, client-side
flags, minification, and obfuscation are not authorization boundaries.
Obfuscation may add friction only. Future production services must verify
entitlement server-side and withhold unauthorized payloads and protected assets;
they must not ship locked data and depend on the client to conceal it. The
product does not claim that content can be made impossible to copy.

The current unpaid Result Gate remains unchanged and continues importing only
the public teaser boundary. Both Quick and Advanced continue using the same 81
canonical personality types, `binary-scoring-81-v1`, State taxonomy, and locked
Result Gate. Entitlement changes access only; it never changes scoring or State.

Product Rule 41 makes `SERVER_RESULT_ENTITLEMENT_V1.md` the canonical transport
and enforcement design for these capabilities. Future services must recompute
the canonical result from validated assessment evidence, derive capabilities
from server-verified entitlement state, return capability-specific payloads,
and authorize protected portrait/perler delivery. A result-session identifier,
client selection, or client payment-success claim grants nothing by itself.
