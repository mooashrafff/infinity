// Events written here in full, with their own texts. All other events come from /admin -> Events (src/lib/events.js).
// Both show on the same page (src/pages/CaseStudyPage.jsx). English here, the Arabic is in src/data/ar.js.
// Photos: real photos of the event only. Empty = that part of the page is not shown.
const pics = '/imgs/events/palestine-initiative'

export const palestineInitiative = {
  slug: 'global-parliamentary-initiative-palestine',
  path: '/events/global-parliamentary-initiative-palestine',
  theme: 'palestine', // its own red and green, from the theme of the event
  name: 'Global Parliamentary Initiative to Support and Champion the Palestinian Question',
  short: 'Global Parliamentary Initiative for Palestine', // on the cards
  arabicName: 'المبادرة البرلمانية العالمية لدعم ونصرة القضية الفلسطينية',
  place: 'Arab League Headquarters, Cairo',
  tag: '2026',
  line: 'Managing the People Behind the Experience.',
  card: 'Guest management, VIP registration, access control and seating at the Arab League Headquarters.',
  facts: [['Venue', 'Arab League Headquarters, Cairo'], ['Category', 'Event Operations & Guest Management'], ['Year', '2026']],
  overviewTitle: 'A significant initiative, hosted at the Arab League Headquarters in Cairo.',
  paragraphs: [
    'The Global Parliamentary Initiative to Support and Champion the Palestinian Question is dedicated to supporting and championing the Palestinian cause.',
    'Infinity Vibes was responsible for guest operations and on-ground attendee coordination, so the guests had an organised and seamless experience throughout the event.',
  ],
  role: 'Guest management, VIP registration, access control, attendee flow, seating coordination and our on-ground team.',
  dutiesTitle: 'Six things, done right, for every guest.',
  duties: [
    { icon: 'list', title: 'Guest Management', body: 'Organising and managing the attendee lists, so every guest was expected and accounted for.' },
    { icon: 'vip', title: 'VIP Registration', body: 'Registering and checking in VIP guests with care, from arrival to their seats.' },
    { icon: 'access', title: 'Access Control', body: 'Monitoring guest access and controlling who entered and left the event.' },
    { icon: 'flow', title: 'Attendee Flow', body: 'Organising arrivals, departures and movement through the venue.' },
    { icon: 'seat', title: 'Seating Coordination', body: 'Directing attendees to their designated seating areas.' },
    { icon: 'team', title: 'On-Ground Operations', body: 'Deploying and coordinating our team members throughout the venue.' },
  ],
  cover: `${pics}/courtyard-team.jpg`,
  coverAlt: '{name} at the Arab League Headquarters, Cairo',
  gallery: [ // the first one is the big one
    { src: `${pics}/conference-hall.jpg`, caption: 'The main conference hall' },
    { src: `${pics}/headquarters.jpg`, caption: 'The Arab League Headquarters' },
    { src: `${pics}/team-inside.jpg`, caption: 'Our team inside the headquarters' },
    { src: `${pics}/lounge.jpg`, caption: 'A guest lounge' },
    { src: `${pics}/team-four.jpg`, caption: 'Our team at the event' },
  ],
  team: `${pics}/team.jpg`,
  teamAlt: 'The Infinity Vibes team at the Arab League Headquarters',
  teamTitle: 'The people who made every interaction count.',
  teamText: 'Our team was placed across the venue, at registration, the entrances and the seating areas, guiding every guest from arrival to departure.',
  closing: 'From guest registration to on-ground coordination, we make every interaction count.',
  whatsapp: 'Hi Infinity Vibes! I would like your team for guest management at my event.',
}

export const caseStudies = [palestineInitiative]
