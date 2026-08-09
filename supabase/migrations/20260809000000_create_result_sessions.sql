create schema if not exists roamtype_private;

revoke all on schema roamtype_private from public;
revoke all on schema roamtype_private from anon, authenticated;

create table roamtype_private.result_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  owner_binding_hash text not null check (owner_binding_hash ~ '^[0-9a-f]{64}$'),
  assessment_mode text not null check (assessment_mode in ('quick', 'advanced')),
  question_bank_version text not null,
  scoring_version text not null,
  type_system_version text not null,
  assessment_evidence_digest text not null check (assessment_evidence_digest ~ '^[0-9a-f]{64}$'),
  type_code text not null check (type_code ~ '^[NBD][WXZ][GKL][CRU]$'),
  study_abroad_state jsonb not null check (jsonb_typeof(study_abroad_state) = 'object'),
  state_taxonomy_version text not null,
  avatar_presentation text not null check (avatar_presentation in ('masculine', 'feminine')),
  check (expires_at > created_at)
);

create index result_sessions_owner_id_idx
  on roamtype_private.result_sessions (owner_binding_hash, id);
create index result_sessions_expires_at_idx
  on roamtype_private.result_sessions (expires_at);

alter table roamtype_private.result_sessions enable row level security;
revoke all on table roamtype_private.result_sessions from public;
revoke all on table roamtype_private.result_sessions from anon, authenticated;

comment on table roamtype_private.result_sessions is
  'Server-only ROAMTYPE assessment result sessions. No raw visitor token, answers, payment, order, or entitlement data.';
