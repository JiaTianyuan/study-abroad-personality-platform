-- ROAMTYPE Commerce + Analytics + Admin foundation
-- DRAFT ONLY: intentionally kept outside the active migration chain because
-- the repository has known hosted/local migration-history divergence.
-- Do NOT execute against hosted Supabase until migration reconciliation is done.

create schema if not exists roamtype_private;
create schema if not exists roamtype_analytics;

revoke all on schema roamtype_private from anon, authenticated;
revoke all on schema roamtype_analytics from anon, authenticated;

create table roamtype_private.orders (
  id uuid primary key,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  result_session_id uuid not null references roamtype_private.result_sessions(id),
  product_code text not null check (product_code in ('personality_reveal', 'full_result_upgrade')),
  pricing_version text not null,
  currency text not null default 'CNY' check (currency = 'CNY'),
  amount_minor integer not null check (amount_minor > 0),
  status text not null check (status in (
    'created', 'pending', 'paid', 'failed', 'canceled', 'expired',
    'refunded', 'partially_refunded'
  )),
  provider text null check (provider in ('wechat', 'alipay')),
  idempotency_key text not null unique,
  expires_at timestamptz null,
  terms_version text not null,
  privacy_version text not null,
  refund_notice_version text not null,
  minors_notice_version text not null,
  payment_consent_at timestamptz not null,
  paid_at timestamptz null,
  failed_at timestamptz null,
  canceled_at timestamptz null,
  refunded_amount_minor integer not null default 0 check (
    refunded_amount_minor >= 0 and refunded_amount_minor <= amount_minor
  ),
  last_error_code text null,
  environment text not null default 'live' check (environment in ('live', 'test'))
);

create table roamtype_private.payments (
  id uuid primary key,
  order_id uuid not null references roamtype_private.orders(id),
  provider text not null check (provider in ('wechat', 'alipay')),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  status text not null check (status in (
    'initiated', 'pending', 'succeeded', 'failed', 'closed',
    'refunded', 'partially_refunded'
  )),
  provider_payment_id text null,
  provider_transaction_id text null,
  amount_minor integer not null check (amount_minor > 0),
  currency text not null default 'CNY' check (currency = 'CNY'),
  paid_at timestamptz null,
  failed_at timestamptz null,
  last_provider_event_id text null,
  last_callback_at timestamptz null,
  callback_count integer not null default 0 check (callback_count >= 0),
  last_error_code text null,
  environment text not null default 'live' check (environment in ('live', 'test')),
  unique (provider, provider_transaction_id)
);

create table roamtype_private.payment_events (
  id uuid primary key,
  created_at timestamptz not null,
  provider text not null check (provider in ('wechat', 'alipay')),
  provider_event_id text not null,
  order_id uuid null references roamtype_private.orders(id),
  payment_id uuid null references roamtype_private.payments(id),
  event_type text not null,
  processing_status text not null check (processing_status in (
    'received', 'verified', 'applied', 'duplicate', 'rejected'
  )),
  payload_digest text null,
  error_code text null,
  unique (provider, provider_event_id)
);

create table roamtype_private.refunds (
  id uuid primary key,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  order_id uuid not null references roamtype_private.orders(id),
  payment_id uuid not null references roamtype_private.payments(id),
  provider text not null check (provider in ('wechat', 'alipay')),
  amount_minor integer not null check (amount_minor > 0),
  status text not null check (status in (
    'requested', 'pending', 'succeeded', 'failed', 'canceled'
  )),
  reason_code text not null check (reason_code in (
    'duplicate_charge', 'paid_not_delivered', 'system_failure',
    'incorrect_amount', 'unauthorized_or_erroneous',
    'statutory_or_manual_review', 'other_reviewed'
  )),
  provider_refund_id text null,
  requested_at timestamptz not null,
  completed_at timestamptz null,
  operator_note text null,
  environment text not null default 'live' check (environment in ('live', 'test'))
);

create table roamtype_private.result_entitlements (
  result_session_id uuid primary key references roamtype_private.result_sessions(id),
  level text not null check (level in ('personality_reveal', 'full_result')),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  reveal_granted_at timestamptz null,
  full_result_granted_at timestamptz null,
  reveal_source_order_id uuid null references roamtype_private.orders(id),
  full_result_source_order_id uuid null references roamtype_private.orders(id),
  revoked_at timestamptz null,
  revocation_reason text null,
  environment text not null default 'live' check (environment in ('live', 'test'))
);

create table roamtype_private.entitlement_events (
  id uuid primary key,
  created_at timestamptz not null,
  result_session_id uuid not null references roamtype_private.result_sessions(id),
  from_level text null check (from_level in ('personality_reveal', 'full_result')),
  to_level text not null check (to_level in ('personality_reveal', 'full_result')),
  source text not null check (source in (
    'payment', 'refund_review', 'operator_correction', 'migration'
  )),
  source_order_id uuid null references roamtype_private.orders(id),
  reason_code text null,
  environment text not null default 'live' check (environment in ('live', 'test'))
);

create table roamtype_analytics.events (
  id uuid primary key,
  occurred_at timestamptz not null,
  event_name text not null check (event_name in (
    'landing_viewed',
    'assessment_started',
    'assessment_completed',
    'free_result_viewed',
    'personality_reveal_checkout_started',
    'personality_reveal_viewed',
    'full_result_upgrade_started',
    'full_result_viewed',
    'personality_reveal_purchase_completed',
    'full_result_purchase_completed'
  )),
  analytics_session_hash text null,
  result_session_id uuid null references roamtype_private.result_sessions(id),
  locale text null,
  device_category text not null default 'unknown' check (device_category in (
    'mobile', 'desktop', 'tablet', 'unknown'
  )),
  metadata jsonb not null default '{}'::jsonb
);

create index orders_created_at_idx on roamtype_private.orders (created_at);
create index orders_status_created_at_idx on roamtype_private.orders (status, created_at);
create index orders_product_status_created_at_idx on roamtype_private.orders (product_code, status, created_at);
create index orders_result_session_id_idx on roamtype_private.orders (result_session_id);
create index orders_provider_status_created_at_idx on roamtype_private.orders (provider, status, created_at);

create index payments_order_id_idx on roamtype_private.payments (order_id);
create index payments_status_created_at_idx on roamtype_private.payments (status, created_at);
create index payments_provider_status_created_at_idx on roamtype_private.payments (provider, status, created_at);

create index refunds_order_id_idx on roamtype_private.refunds (order_id);
create index refunds_status_created_at_idx on roamtype_private.refunds (status, created_at);

create index payment_events_created_at_idx on roamtype_private.payment_events (created_at);
create index entitlement_events_created_at_idx on roamtype_private.entitlement_events (created_at);

create index analytics_events_name_occurred_at_idx on roamtype_analytics.events (event_name, occurred_at);
create index analytics_events_result_session_id_idx on roamtype_analytics.events (result_session_id);

alter table roamtype_private.orders enable row level security;
alter table roamtype_private.payments enable row level security;
alter table roamtype_private.payment_events enable row level security;
alter table roamtype_private.refunds enable row level security;
alter table roamtype_private.result_entitlements enable row level security;
alter table roamtype_private.entitlement_events enable row level security;
alter table roamtype_analytics.events enable row level security;

-- No anonymous or authenticated browser policies. Server credentials only.
-- No security definer functions are used in this draft.
