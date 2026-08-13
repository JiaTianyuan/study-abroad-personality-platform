# Testing

## What the suite protects

- Scoring invariants: deterministic output, tie-breaking, 81-type coverage
- Result Session boundary: opaque IDs, ownership binding, expiry
- Favorite Eight completeness: catalog uniqueness, category coverage, bilingual content
- Portrait compositor invariants: deterministic output, private asset confinement
- Entitlement gating: FREE cannot read protected content; reveal/upgrade transitions are correct
- Dev/production separation: development preview routes fail closed in production
- Kill switch/private access: mode parsing, fail-closed defaults, signed cookies, forged/expired rejection
- Legal/paywall behavior: consent required, legal links, refund wording, no obsolete pricing
- Admin/analytics: exact metrics, no secrets, consent-gated optional analytics

## Commands

```bash
npm ci
npm test
npm run lint
npm run build
git diff --check
```

## Portfolio release status

486 automated tests passing at the portfolio release.

No coverage badge is published unless it can be verified as accurate and relevant.
