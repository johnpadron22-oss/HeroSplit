-- Rename the hero / anime / villain programs to clearer, trademark-safe names
-- and fix the scrambled tab (type) + badge (series) categorization.
--
-- Keeps the three Home tabs (type: hero | anime | villain). Rule applied:
--   * Anime tab  = every anime character (hero or villain)
--   * Heroes tab = non-anime heroes
--   * Villains tab = non-anime villains
-- series is normalized to the source medium: Comics | Anime | Games & Film.
--
-- Slugs are the stable key and are NOT changed, so every URL, RLS policy,
-- workout_logs row and get_workout(slug) call keeps working. Display name,
-- type and series are the only columns touched. Idempotent: re-running it
-- just re-asserts the same values. This mirrors scripts/seed-supabase.mjs.

update public.workouts as w
set
  name   = v.name,
  type   = v.type,
  series = v.series
from (values
    ('night-acrobat', 'Night Acrobat', 'hero', 'Comics'),
    ('agile-climber', 'Web-Slinger', 'hero', 'Comics'),
    ('night-detective', 'Caped Detective', 'hero', 'Comics'),
    ('solar-sentinel', 'Solar Sentinel', 'hero', 'Comics'),
    ('hooded-brawler', 'Crimson Hood', 'villain', 'Comics'),
    ('banished-prince', 'Banished Prince', 'anime', 'Anime'),
    ('tactical-agent', 'Tactical Agent', 'hero', 'Games & Film'),
    ('hooded-archer', 'Hooded Archer', 'hero', 'Comics'),
    ('sensory-fighter', 'Blind Vigilante', 'hero', 'Comics'),
    ('cursed-hunter', 'Demon Blade', 'anime', 'Anime'),
    ('underground-fighter', 'Underground Fighter', 'anime', 'Anime'),
    ('shadow-hunter', 'Shadow Monarch', 'anime', 'Anime'),
    ('everyday-hero', 'One-Punch Everyman', 'anime', 'Anime'),
    ('rabbit-brawler', 'Rabbit Striker', 'anime', 'Anime'),
    ('rogue-brawler', 'Rogue Ninja', 'anime', 'Anime'),
    ('alien-warlord', 'Alien Emperor', 'anime', 'Anime'),
    ('storm-bringer', 'Thunder God', 'hero', 'Comics'),
    ('armored-inventor', 'Armored Inventor', 'hero', 'Comics'),
    ('vampire-lord', 'Vampire Lord', 'anime', 'Anime'),
    ('jungle-king', 'Jungle Lord', 'hero', 'Games & Film'),
    ('golden-challenger', 'Golden King', 'anime', 'Anime'),
    ('lethal-brute', 'Symbiote Brute', 'villain', 'Comics'),
    ('proud-prince', 'Explosive Prodigy', 'anime', 'Anime'),
    ('cursed-king', 'King of Curses', 'anime', 'Anime'),
    ('legendary-warlord', 'Legendary Berserker', 'anime', 'Anime'),
    ('nine-tails-ninja', 'Nine-Tails Ninja', 'anime', 'Anime'),
    ('rubber-pirate', 'Rubber Pirate', 'anime', 'Anime'),
    ('speedster', 'Lightning Speedster', 'hero', 'Comics'),
    ('regenerating-mercenary', 'Regenerating Merc', 'villain', 'Comics'),
    ('mad-giant', 'Mad Titan', 'villain', 'Comics'),
    ('ocean-king', 'Ocean King', 'hero', 'Comics'),
    ('retired-assassin', 'Retired Assassin', 'hero', 'Games & Film'),
    ('spartan-warrior', 'Spartan of War', 'hero', 'Games & Film'),
    ('elite-scout', 'Elite Scout', 'anime', 'Anime'),
    ('blindfolded-sorcerer', 'Blindfolded Sorcerer', 'anime', 'Anime'),
    ('shield-soldier', 'Shield Soldier', 'hero', 'Comics'),
    ('feral-brawler', 'Clawed Berserker', 'hero', 'Comics'),
    ('masked-titan', 'Masked Breaker', 'villain', 'Comics'),
    ('energy-warrior', 'Ki Warrior', 'anime', 'Anime'),
    ('gamma-hero', 'Gamma Giant', 'hero', 'Comics')
) as v(slug, name, type, series)
where w.slug = v.slug;

-- Sanity check: expect 17 hero / 18 anime / 5 villain after this runs.
--   select type, count(*) from public.workouts group by type order by type;
