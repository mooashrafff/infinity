-- Lets the site show "Few spots left" and "Sold out": how many places are free per upcoming date that has a seat limit.
-- Only the number of free places is public, never who booked. Safe to run more than once.
create or replace function public.seats_left()
returns table (departure_id uuid, seats_left int)
language sql stable security definer set search_path = '' as $$
  select d.id, greatest(d.seats - coalesce(sum(r.travellers) filter (where r.status <> 'cancelled'), 0), 0)::int
  from public.departures d
  join public.trip_options o on o.id = d.option_id
  join public.trips t on t.id = o.trip_id and t.published
  left join public.reservations r on r.departure_id = d.id
  where d.seats is not null and d.departs_on >= current_date
  group by d.id, d.seats
$$;

revoke all on function public.seats_left from public;
grant execute on function public.seats_left to anon, authenticated;

notify pgrst, 'reload schema';
