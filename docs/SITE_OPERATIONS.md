# ROAMTYPE Site Operations

This document describes the production site control implemented by the kill
switch. It is driven entirely by server environment variables and does not
depend on Supabase or a database table.

## Modes

- `SITE_MODE=live` — normal public operation.
- `SITE_MODE=maintenance` — public site paused; legal pages remain available;
  no new assessment/result-session/order activity.
- `SITE_MODE=private` — public access closed; the operator enters through
  `/private-access` with a password.
- Infrastructure shutdown — if the operator wants ROAMTYPE fully offline, stop
  or disable the hosting deployment/CDN/server. This is separate from the
  maintenance page.

## Normal operation

```env
SITE_MODE=live
```

## Pause the site

```env
SITE_MODE=maintenance
```

Redeploy/restart according to the hosting platform.

Expected result:

- public app shows `/maintenance`
- no new commercial activity
- legal pages remain accessible
- future payment callback routes remain reachable

## Make the site private

```env
SITE_MODE=private
SITE_PRIVATE_ACCESS_PASSWORD=<operator password>
SITE_PRIVATE_COOKIE_SECRET=<strong random secret>
```

Both secrets are server-only and must never be prefixed with `NEXT_PUBLIC_`.
Do not commit actual secret values.

Expected result:

- public visitors are redirected to `/private-access`
- the operator enters the private password
- a signed HttpOnly cookie is issued for up to 12 hours
- `/private-access/logout` clears the cookie

## Production missing configuration

If `SITE_MODE` is missing or invalid in production, ROAMTYPE fails closed to
`maintenance`.

If `SITE_MODE=private` is set without both private secrets, private mode fails
closed and the app is not exposed publicly.

## Future payment callbacks

Provider callbacks must not be blocked by maintenance/private mode so already
issued payments can settle. The current allowlist covers:

```text
/api/payments/wechat/notify
/api/payments/alipay/notify
```

New checkout/order initiation must call `assertCommercialOperationsAllowed()`
and reject when the mode is not `live`.

## Admin access

`/admin` requires a separate server-only admin credential:

```env
ADMIN_ACCESS_PASSWORD=<operator admin password>
ADMIN_COOKIE_SECRET=<strong random secret>
```

The admin cookie is signed, HttpOnly, `SameSite=strict`, and expires after 12
hours. `/admin/logout` clears it. Admin remains available to an authenticated
operator in live, maintenance, and private modes.
