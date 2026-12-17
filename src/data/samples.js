// Example events, clients and team: they show the design until real ones are added in /admin -> Events.
// Development only, never on the live site, and never loaded into the admin forms (so they can't be saved by mistake).
const DEV = import.meta.env.DEV

export const sampleEvents = DEV ? [
  {
    name: 'Event name 1', client: 'Client name', date: 'Month 2026', place: 'Venue, Cairo', guests: '000',
    photos: ['/imgs/about-group.jpg', '/imgs/about-sunset.jpg', '/imgs/hero.jpeg'],
    about: 'Sample text: two or three sentences about the event, what the client wanted and how it went.',
    did: ['Concept and planning', 'Production and setup', 'Ushers and guest check-in', 'Running the event day'],
  },
  {
    name: 'Event name 2', client: 'Client name', date: 'Month 2026', place: 'Venue, Cairo',
    photos: ['/imgs/gallery-snorkel-wide.jpg', '/imgs/about-group.jpg'],
    about: 'Sample text: two or three sentences about the event.', did: ['Planning', 'Ushers'],
  },
  {
    name: 'Event name 3', date: 'Month 2026', photos: ['/imgs/about-sunset.jpg'],
    about: 'Sample text: an event with only one photo and fewer details.', did: ['Production'],
  },
  {
    name: 'Event name 4', client: 'Client name', photos: ['/imgs/hero.jpeg', '/imgs/gallery-snorkel-tall.jpg'],
    about: 'Sample text: two or three sentences about the event.', did: ['Organising', 'Ushers'],
  },
] : []

export const sampleClients = DEV ? Array.from({ length: 8 }, (_, i) => ({ name: `Client ${i + 1}` })) : []

export const sampleTeam = DEV ? ['/imgs/hero.jpeg', '/imgs/gallery-snorkel-tall.jpg', '', '/imgs/about-group.jpg', '/imgs/hero.jpeg', '', '/imgs/gallery-snorkel-tall.jpg'].map((photo, i) => ({ name: `Member ${i + 1}`, title: i % 2 ? 'Title' : 'A longer title', photo })) : []
