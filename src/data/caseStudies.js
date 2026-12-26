// Events written here with their texts and photos. Each one is put at the top of the events of /admin once: the first time
// someone opens /admin -> Events, and it is saved with the next Save (events.moved for the first one, events.added for the others).
// Until then the site shows it from here (src/lib/events.js). The Arabic of these texts is in src/data/ar.js.
const pics = '/imgs/events/palestine-initiative'

const arabLeague = {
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

const quran = '/imgs/events/arab-parliament-quran'

const arabParliament = {
  name: 'Arab Parliament Holy Quran Memorization Competition: Closing Ceremony',
  short: 'Arab Parliament Quran Competition',
  address: 'arab-parliament-quran-competition',
  arabic_name: 'الحفل الختامي لمسابقة البرلمان العربي لحفظ القرآن الكريم',
  line: 'Every Guest, in the Right Seat',
  theme: 'Brand blue & lime',
  client: '', date: '25 December 2026', place: 'The St. Regis, Cairo', guests: '', category: 'Event Organizing & Attendance System',
  card: "Event organizing, guest check-in and live seating for the Arab Parliament's Quran competition closing ceremony.",
  cover: `${quran}/stage.jpg`,
  photos: ['hall.jpg', 'full-hall.jpg', 'guests.jpg', 'seating.jpg', 'welcome-screen.jpg', 'welcome-ahlan.jpg', 'attendance-system.jpg', 'team-guests.webp'].map((p) => `${quran}/${p}`),
  captions: ['The hall, ready for the guests', 'The full hall during the ceremony', 'Guests at the ceremony', 'Seating before the doors opened', 'Welcome screen at the entrance', 'A welcome at the hall doors', 'Our live attendance system', 'Our team with guests on the stage'],
  overview_title: '',
  about: "The ceremony closed the competition's first edition. Nineteen Arab countries sent 76 contestants, and ten of them went home as winners. Guests included the Speaker of the Arab Parliament, Egypt's Minister of Awqaf and several ambassadors.\n\nInfinity Vibes worked on the event's organization and ran guest attendance through our own system, from check-in to the final seat.",
  role: 'Event organizing, guest check-in, attendance system, seating coordination, on-ground team.',
  duties_title: '',
  cards: [
    { title: 'Event Organizing', body: 'Preparing the hall and the details around it before guests arrived.' },
    { title: 'Attendance System', body: 'Our own platform, showing arrivals as they happened.' },
    { title: 'Ticket Check-in', body: 'Scanning invitations and finding any guest in seconds.' },
    { title: 'Live Seat Map', body: 'A 3D view of the hall, seat by seat.' },
    { title: 'VIP Seating', body: 'Separate VVIP, VIP and public areas.' },
    { title: 'Guest Welcome', body: 'Receiving guests and guiding them to their seats.' },
  ],
  did: [],
  team: `${quran}/team.jpg`,
  team_title: '',
  team_text: 'Our team prepared the hall, received the guests and guided them to their seats.',
  closing: 'From the first arrival to the last seat, every guest was expected.',
  whatsapp: 'Hi Infinity Vibes! I would like your team and attendance system for my event.',
  search_title: 'Arab Parliament Quran Competition Ceremony | Infinity Vibes',
  search_text: 'How Infinity Vibes organized the Arab Parliament Quran competition closing ceremony in Cairo, with live check-in and seat-by-seat attendance.',
}

// the saved events with the ones above that were never added; null = nothing to add. An event deleted in /admin stays deleted
export function withNewEvents(value) {
  const added = value.added ?? []
  const fresh = [arabParliament].filter((e) => !added.includes(e.address))
  if (value.moved && !fresh.length) return null
  return { ...value, moved: true, added: [...added, ...fresh.map((e) => e.address)], items: [...fresh, ...(value.moved ? [] : [arabLeague]), ...(value.items ?? [])] }
}
