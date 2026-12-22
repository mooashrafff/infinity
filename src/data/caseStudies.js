// The Arab League event, written before events could have all these parts in /admin. It is now an event of /admin:
// the first time someone opens /admin -> Events, it is put at the top of the list and saved with the next Save (events.moved).
// Until then the site shows it from here (src/lib/events.js). The Arabic of these texts is in src/data/ar.js.
const pics = '/imgs/events/palestine-initiative'

export const arabLeague = {
  name: 'Global Parliamentary Initiative to Support and Champion the Palestinian Question',
  short: 'Global Parliamentary Initiative for Palestine',
  address: 'global-parliamentary-initiative-palestine',
  arabic_name: 'المبادرة البرلمانية العالمية لدعم ونصرة القضية الفلسطينية',
  line: 'Managing the People Behind the Experience.',
  theme: 'Red & green',
  client: '', date: '2026', place: 'Arab League Headquarters, Cairo', guests: '', category: 'Event Operations & Guest Management',
  card: 'Guest management, VIP registration, access control and seating at the Arab League Headquarters.',
  cover: `${pics}/courtyard-team.jpg`,
  photos: ['conference-hall', 'headquarters', 'team-inside', 'lounge', 'team-four'].map((p) => `${pics}/${p}.jpg`),
  captions: ['The main conference hall', 'The Arab League Headquarters', 'Our team inside the headquarters', 'A guest lounge', 'Our team at the event'],
  overview_title: 'A significant initiative, hosted at the Arab League Headquarters in Cairo.',
  about: 'The Global Parliamentary Initiative to Support and Champion the Palestinian Question is dedicated to supporting and championing the Palestinian cause.\n\nInfinity Vibes was responsible for guest operations and on-ground attendee coordination, so the guests had an organised and seamless experience throughout the event.',
  role: 'Guest management, VIP registration, access control, attendee flow, seating coordination and our on-ground team.',
  duties_title: 'Six things, done right, for every guest.',
  cards: [
    { title: 'Guest Management', body: 'Organising and managing the attendee lists, so every guest was expected and accounted for.' },
    { title: 'VIP Registration', body: 'Registering and checking in VIP guests with care, from arrival to their seats.' },
    { title: 'Access Control', body: 'Monitoring guest access and controlling who entered and left the event.' },
    { title: 'Attendee Flow', body: 'Organising arrivals, departures and movement through the venue.' },
    { title: 'Seating Coordination', body: 'Directing attendees to their designated seating areas.' },
    { title: 'On-Ground Operations', body: 'Deploying and coordinating our team members throughout the venue.' },
  ],
  did: [],
  team: `${pics}/team.jpg`,
  team_title: 'The people who made every interaction count.',
  team_text: 'Our team was placed across the venue, at registration, the entrances and the seating areas, guiding every guest from arrival to departure.',
  closing: 'From guest registration to on-ground coordination, we make every interaction count.',
  whatsapp: 'Hi Infinity Vibes! I would like your team for guest management at my event.',
}

// what /admin shows when it opens Events: the saved events, with this one added once
export const withArabLeague = (value) => (value.moved ? null : { ...value, moved: true, items: [arabLeague, ...(value.items ?? [])] })
