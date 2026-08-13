alter table roamtype_private.result_sessions
  add column favorite_eight_profile jsonb;

alter table roamtype_private.result_sessions
  add constraint result_sessions_favorite_eight_profile_object
  check (
    favorite_eight_profile is null
    or jsonb_typeof(favorite_eight_profile) = 'object'
  ) not valid;

alter table roamtype_private.result_sessions
  validate constraint result_sessions_favorite_eight_profile_object;

comment on column roamtype_private.result_sessions.favorite_eight_profile is
  'Derived Favorite Eight selections, rounded aggregate signals, and version metadata. Never raw question answers or replayable answer vectors.';

-- Rollback: alter table roamtype_private.result_sessions drop column favorite_eight_profile;
