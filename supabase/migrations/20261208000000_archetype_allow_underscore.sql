-- The onboarding quiz saves archetypes with an underscore (all_rounder), which
-- the original format check rejected, so choosing "All-Rounder" failed to save
-- the profile. Allow underscores; everything else stays lowercase a-z, 0-9, '-'.
alter table public.user_profiles drop constraint if exists user_profiles_archetype_fmt;
alter table public.user_profiles
  add constraint user_profiles_archetype_fmt
  check (archetype is null or archetype ~ '^[a-z0-9_-]{1,40}$') not valid;
