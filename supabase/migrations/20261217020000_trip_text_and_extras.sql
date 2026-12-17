-- description: a short text per trip, shown on the trip card and at the top of the trip page
-- extras: what the price does not include, one entry per line. Safe to run more than once.
alter table public.trips
  add column if not exists description text check (char_length(description) <= 2000),
  add column if not exists extras text[] not null default '{}';

notify pgrst, 'reload schema';
