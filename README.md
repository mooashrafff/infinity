# Infinity Vibes

Group trips out of Cairo. React + Vite front end, Supabase (Postgres) back end, deployed as a static SPA.

## Run locally

```bash
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Database

Schema lives in `supabase/migrations`, starter catalogue in `supabase/seed.sql`.

- `trips` → `trip_options` (durations) → `departures` (dates, optional seat cap), plus `packages` (hotel/board + price per person) of one duration (`option_id`, null = every duration). A duration without an upcoming date or a hotel stays off the site while another one is ready. `sold_out` on a trip or a departure closes its bookings while it stays on the site.
- `reservations` has RLS on and no policies, so the public key can't read or write it directly. Guests book through
  the `create_reservation` RPC, which checks the departure is upcoming, the package belongs to the trip, seats are left,
  and computes the total server side. A trigger caps bookings at 3 per phone per day and 15 per departure per hour.
- Trip photos: upload to Storage → `trips` bucket (webp/jpg/png, max 2 MB, e.g. `dahab/cover.webp`), then put that path in
  `trips.cover_image` (destination cards) and/or `trips.images` (trip page, first one shown). Full URLs also work.
- Edit trips and read reservations in the Supabase dashboard (Table editor). Admins set `status` from the dropdown:
  `new` → `confirmed` → `deposit_paid` (50% paid) → `paid` (full amount), or `cancelled`, which frees the seats.

First deploy of the database:

```bash
supabase link --project-ref <ref>
supabase db push
psql "<connection string>" -f supabase/seed.sql   # or paste it into the SQL editor, once
```

Check the live security rules and booking flow (leaves one `TEST check.mjs` reservation to delete):

```bash
node --env-file=.env supabase/check.mjs
```

### Admin app and phone notifications

On a phone `/admin` can be added to the home screen (button "Make it an app"). For a notification on every new reservation:
run `supabase/migrations/20261218000000_admin_push.sql` in the SQL editor, then deploy `supabase/functions/admin-push` as an Edge
Function named `admin-push`. There are no keys to fill in. Each admin then opens the
app and taps "Turn on notifications". An iPhone allows this only in the app on the home screen. Test: `node supabase/functions/admin-push/test.mjs`.

### Telegram alert for every booking

`20261217010000_telegram_alerts.sql` sends a Telegram message for each new reservation. Connect it once: create a bot with
@BotFather, send the bot a message (or add it to a group), then run `select private.connect_telegram('<bot token>');` in the SQL
editor. The token stays encrypted in Supabase Vault. If Telegram is down the booking is still saved, so `/admin` remains the
full list. Delivery log (last hours): `select * from net._http_response order by id desc;`

## Admin

`/admin` (not linked from the site, `noindex`) manages reservations (status, delete), trips, durations, departure
dates and seats, packages and photos. Access is enforced by RLS: only Supabase Auth users listed in `public.admins`
can get in, as `owner` (the main admin), `editor` or `viewer`. The main admin invites people by email in the **Team** tab:

1. SQL editor: run `supabase/migrations/20261219000000_admin_team.sql`. The first admin becomes the owner.
2. Deploy `supabase/functions/admin-team` as an Edge Function named `admin-team`. No keys to fill in.
3. Put the new `docs/contact-form.gs` in the team's Google script and deploy a new version: it sends the invitation emails.

Tests: `node supabase/functions/admin-team/test.mjs`. The very first admin is added by hand: Dashboard → Authentication → Users →
**Add user**, then `insert into public.admins (user_id, email, role) select id, email, 'owner' from auth.users where email = 'you@example.com';`

Turn off public sign-ups (Authentication → Sign In / Providers → "Allow new users to sign up") so nobody else can
create accounts; non-admin accounts can't do anything, but there's no reason to allow them.

### Website content

The **Events** and **Website** tabs edit every section: texts, photos, events, clients, reviews, FAQ, contact details and legal pages.
Each section is one JSON row in `public.page_content` (public read, admin write). A section without a row shows its built-in
content from `src/data/content.js`, which is also the fallback if the database can't be reached. Forms are described in
`src/admin/sections.js`. Photos are resized to max 1600 px in the browser and stored in the `trips` bucket under `site/`.

## Deploy

Needs Node 22.12 or newer (`.node-version` sets it on Cloudflare). On any host, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
in the build environment.

**Cloudflare Pages:** connect this repo, production branch `main`, build command `npm run build`, output folder `dist`.
`public/_headers` holds the security headers (incl. CSP allowing `*.supabase.co`) and caching. With no `404.html`, Pages serves
`index.html` for every route, which the router needs.

**Vercel:** `vercel.json` does the same there.

## Search engines

Titles and descriptions per page are in `src/data/seo.js` (trip pages build theirs in `TripPage.jsx`). The build writes one html file
per fixed page and `sitemap.xml` (see `vite.config.js`). The main address is `https://www.infinityvibes.net`; to change it, edit
`SITE` there plus `index.html` and `public/robots.txt`.
