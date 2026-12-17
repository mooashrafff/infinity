// Built-in content for every section. Whatever is saved in /admin (table page_content) replaces it field by field.
// Photos: a site path ('/imgs/x.jpg'), a full URL, or a path in the "trips" Storage bucket.
// `hidden: true` takes a section off the site. The admin form for each section is in src/admin/sections.js.
import { legal } from './legal'

export const defaults = {
  contact: {
    whatsapp: '201043216775', // international format
    instagram: 'https://www.instagram.com/infinityvibes.eg/',
    email: 'info@infinityvibes.net',
    footer: 'Group trips out of Cairo, and events from idea to reality.',
  },
  payment: { link: '', address: '', deposit: 0 }, // InstaPay. Both empty = no payment step after booking
  trip_links: {}, // Google Drive links: { package id: hotel photos, trip id: program }. Edited in /admin, Trips

  /* home */
  hero: {
    title: 'Travel together\nfeel the vibe',
    text: 'Infinity Vibes creates trips, events and brand experiences out of Cairo. Join a trip, plan your event, or partner with us.',
    photo: '', // empty = the built-in photo with the cut-out effect
  },
  vision_popup: { button: "Let's go" },
  custom_trip: {
    title: 'Customize your trip',
    text: "Can't find your date or destination? Tell us where, when and your budget, and we will plan it around you.",
    button: 'Plan my trip',
  },
  steps: {
    title: 'Journey made simple',
    text: 'Three steps from scrolling Instagram to splashing in the sea.',
    items: [
      { title: 'Find your\ndestination', body: 'Browse the active trips out of Cairo and pick a place and a date.' },
      { title: 'Book\nby request', body: 'Message us on WhatsApp or Instagram with your dates and group size. We confirm your seats.' },
      { title: 'Pay & start\nthe journey', body: 'Pay to lock your seat, meet the group in Cairo and go.' },
    ],
  },
  offer: { big: '', small: '', button: 'Book a trip now' },
  events_banner: {
    title: 'We do events too',
    text: 'From the first idea to the event day: planning, production, ushers, ticketing and attendance systems.',
    button: 'See our events',
  },
  reviews: { kicker: 'Real vibes', title: 'Travellers say', items: [] },

  /* events */
  events: { items: [] },
  event_tech: {
    tag: 'For any event', kicker: 'Ticketing &', title: 'attendance systems',
    text: 'Running your own event? You can use our systems on their own, even if we are not organising it.',
    items: [
      { title: 'Ticketing system', body: 'Manage the tickets for your event in one place instead of chats and spreadsheets.' },
      { title: 'Attendance system', body: 'Check your guests in and know who has arrived.' },
    ],
    button: 'Get it for your event',
  },
  clients: { title: 'Brands we worked with', items: [] },
  events_page: {
    kicker: 'Events, from', title: 'idea to reality',
    text: 'We do more than trips. We plan, produce and run full events, including events for Wave X. Our team has 4 years of experience working with leading agencies in Egypt.',
    how: 'How we do it',
    items: [
      { title: 'The idea', body: 'Tell us what you have in mind, even if it is one sentence. We shape it into a clear concept.' },
      { title: 'Planning', body: 'Venue, budget, schedule and suppliers, all organised before the day.' },
      { title: 'Production', body: 'We build and set up what the event needs, and manage the suppliers behind it.' },
      { title: 'Ushers & crew', body: 'We provide the ushers and the team who welcome your guests and look after them.' },
      { title: 'Event day', body: 'We run everything on the ground from setup to the last guest, so you can enjoy it.' },
    ],
    cta: 'Have an event in mind?', button: 'Plan it on WhatsApp',
  },

  /* about */
  about_intro: {
    kicker: 'Made for people', title: 'who create the vibe',
    text: 'Infinity Vibes brings people, ideas and brands together. We run group trips, create events from idea to reality, and help brands become part of the experience.',
    photos: ['/imgs/hero.jpeg', '/imgs/about-sunset.jpg', '/imgs/about-group.jpg', '/imgs/about-group.jpg'],
  },
  about_photo: {
    photo: '/imgs/about-group.jpg', title: 'Feel the vibe', heading: 'Good people.\nGood places.',
    text: 'Every trip starts with a group of strangers and ends with a group of friends.',
  },
  vision: {
    kicker: 'One vision.', title: 'Infinite experiences',
    text1: 'We believe experiences are more than moments. They are connections, movements, and memories waiting to happen.',
    items: [
      { start: "We don't just plan trips,", end: 'we create journeys.' },
      { start: "We don't just organize events,", end: 'we build experiences.' },
      { start: "We don't just market brands,", end: 'we make them part of something bigger.' },
    ],
    text2: 'From travel to events, from marketing to partnerships, we bring people, ideas, and brands together.',
    close1: "We don't follow the vibe.", close2: 'We create it.', sign: 'This is Infinity Vibes.',
  },
  team: { kicker: 'Meet', title: 'the team', text: 'The people behind every trip, event and vibe.', items: [] },
  values: {
    title: 'What a trip with us feels like',
    items: [
      { title: 'Good people', body: 'Strangers arrive, friends leave. Our groups are friendly and easy to join, and solo travellers are always welcome.' },
      { title: 'Zero planning stress', body: 'The plan is handled, so all you bring is the energy. Pick a place, pick a date, and we take care of the rest.' },
      { title: 'Real moments', body: 'Sunsets, desert nights and sea days, not tourist traps. The kind of trip you still talk about months later.' },
    ],
  },
  numbers: {
    items: [
      { to: 25, suffix: '+', label: 'Trips run' },
      { to: 500, suffix: '+', label: 'Happy travellers' },
      { to: 4, suffix: '', label: 'Destinations' },
      { to: 5, suffix: '+', label: 'Events' },
      { to: 4, suffix: '', label: 'Years in events' },
    ],
  },

  /* marketing services */
  marketing: {
    kicker: 'Marketing services', title: 'powered by students',
    text: 'We help brands reach students across Egypt through people their own age, and through the trips and events they love.',
    number: 600, reach: 'Student marketers all over Egypt',
    reach_text: 'A network of students ready to spread the word about your brand to the people around them.',
    button: 'Ask about marketing',
  },
  marketing_services: {
    kicker: 'We do everything in marketing.', title: 'Just not the traditional way',
    text: 'We are not a traditional agency. We put your brand inside real experiences, with real people who talk about it.',
    old_label: 'Traditional agency', our_label: 'Infinity Vibes',
    items: [
      { title: 'Student marketing', old: 'Posters and flyers nobody reads.', ours: 'Students who tell other students about you, face to face and online.' },
      { title: 'Social media & content', old: 'Stock photos and scripted ads.', ours: 'Reels, stories and photos of real people living the moment with your brand.' },
      { title: 'Brand activations', old: 'A booth people walk past.', ours: 'Games, challenges and experiences people want to join.' },
      { title: 'Product launches', old: 'A press release and a banner.', ours: 'Your product in the hands of the right people, on a trip or at an event.' },
      { title: 'Event marketing', old: 'Buy ads and hope people come.', ours: 'A community that invites its friends and fills the place with energy.' },
      { title: 'Full campaigns', old: 'The same plan for every brand.', ours: 'One idea built around you, from the first thought to the last post.' },
    ],
  },
  partners: {
    kicker: 'What can a partnership', title: 'look like?',
    items: [
      { title: 'Product Placement & Gifting', body: 'Put your products directly into the trip experience through welcome kits, giveaways, samples, or travel essentials.' },
      { title: 'Content & Social Media', body: 'Collaborate on reels, stories, photos, and creative content that brings your brand into the trip narrative.' },
      { title: 'On-Trip Brand Activations', body: 'Create interactive experiences, product trials, games, challenges, or special moments for our travelers.' },
      { title: 'Exclusive Offers & Experiences', body: 'Give travelers access to special discounts, exclusive offers, and experiences designed around your brand.' },
    ],
    form: "Let's work together",
    interests: ['Run a marketing campaign', 'Sponsor an event', 'Sponsor a trip', 'Become a partner', 'Something else'],
  },

  /* about */
  gallery: {
    title: 'Moments from the road',
    photos: ['/imgs/gallery-snorkel-tall.jpg', '/imgs/about-group.jpg', '/imgs/about-sunset.jpg'],
  },
  faq: {
    kicker: 'Questions?', title: 'Answered',
    items: [
      { topic: 'Trips', q: 'What is included in the trip price?', a: 'Transport from Cairo, accommodation, a trip leader and the planned activities. Meals and extras are listed on each trip page.' },
      { topic: 'Trips', q: 'Can I join solo?', a: 'Absolutely. Most of our travellers come alone and leave with new friends.' },
      { topic: 'Trips', q: 'How big are the groups?', a: 'Usually 10 to 25 people, small enough to feel close and big enough to be fun.' },
      { topic: 'Trips', q: 'What is the cancellation policy?', a: 'It depends on the trip, so we confirm the cancellation and refund conditions in writing when we confirm your booking. If your plans change, tell us as early as possible. We may be able to move you to another date.' },
      { topic: 'Trips', q: 'How do I book and pay?', a: 'Pick a trip, send us a message and we confirm your spot. A small deposit secures it.' },
      { topic: 'Events', q: 'What kind of help do you offer for events?', a: 'We can take an event from idea to reality: the concept, planning, production, organising, ushers and running the day itself.' },
      { topic: 'Events', q: 'I only have an idea. Is that enough to start?', a: 'Yes. Tell us what you have in mind and we will help you shape it into a clear plan.' },
      { topic: 'Events', q: 'Can I book only ushers or one part of the event?', a: 'Tell us exactly what you need and we will let you know how we can help, whether it is one part or the whole event.' },
      { topic: 'Events', q: 'Can I use your ticketing or attendance system for my own event?', a: 'Yes. Both are available for any event, even if we are not organising it. Message us on WhatsApp with your event details.' },
      { topic: 'Events', q: 'How much does an event cost?', a: 'It depends on the size, place, date and what you need from us. Send us the details and we will discuss a quote with you.' },
      { topic: 'Events', q: 'How do I plan an event with you?', a: 'Open the Events page and choose "Plan it on WhatsApp". Share the type of event, the date, the place and the number of guests if you know them.' },
      { topic: 'Partners & sponsors', q: 'How can my brand work with Infinity Vibes?', a: 'You can sponsor an event, sponsor a trip or become a partner. If you have a different idea, we would love to hear it.' },
      { topic: 'Partners & sponsors', q: 'What can a sponsorship include?', a: 'Product placement and gifts, social media content, brand activities during the trip or event, and special offers for our community. We agree on the details together.' },
      { topic: 'Partners & sponsors', q: 'What is the difference between a sponsor and a partner?', a: 'A sponsor usually supports one event or trip. A partner works with us over a longer time, across more than one experience.' },
      { topic: 'Partners & sponsors', q: 'How do I send a partnership request?', a: 'Fill in the short form on the Marketing Services page, under Partners. It opens WhatsApp with your message ready, and you just press send. The form does not save your details on our website.' },
    ],
  },
  cta: { title: 'Your next trip is already on the calendar', button: 'Browse all trips' },

  contact_page: {
    kicker: 'Contact', title: 'us',
    text: 'Book a trip, plan an event or partner with us. Send a message here, or reach us directly.',
    form: 'Send us a message',
  },

  /* legal */
  terms: legal.terms,
  privacy: legal.privacy,
}
