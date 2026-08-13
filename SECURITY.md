# Security

## Security boundaries demonstrated

- Server-side entitlement authority: protected result content cannot be unlocked from the browser
- Raw answer minimization: recoverable questionnaire answers are not persisted
- Result Session ownership: opaque IDs and keyed HMAC visitor bindings
- Result asset delivery: confined asset paths, entitlement checks, and fail-closed responses
- Site mode: `SITE_MODE` defaults to maintenance in production when missing or invalid
- Operator access: HMAC-signed HttpOnly cookies with 12-hour expiry, `SameSite=strict`
- Development overrides: unavailable in production

## Environment handling

`.env.local` is ignored. `.env.example` contains placeholders only.

No production secrets should be committed. If a secret is found in the current tree, remove it and report the exposure.

## Portfolio status

This portfolio release demonstrates security boundaries and test coverage. It is not presented as a completed audited payment production system.
