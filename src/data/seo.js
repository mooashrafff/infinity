// What Google and link previews (WhatsApp, Facebook) read for each page. Used by the app and, at build time, by vite.config.js.
export const SITE = 'https://www.infinityvibes.net'

// the same page in Arabic
export const arPath = (path) => (path === '/' ? '/ar' : `/ar${path}`)

export const pages = {
  '/': {
    title: 'Infinity Vibes | Group Trips in Egypt, Events and Brand Experiences',
    description: 'Living in Egypt or visiting from abroad? Join Infinity Vibes group trips from Cairo to Dahab, Siwa and more. We also create events and brand experiences.',
  },
  '/trips': {
    title: 'Egypt Group Trips from Cairo: Dahab, Siwa and More | Infinity Vibes',
    description: 'Group trips in Egypt for locals and visitors from abroad. Travel from Cairo to Dahab, Siwa and more. See dates, hotels and prices. Solo travellers welcome.',
  },
  '/events': {
    title: 'Event Planning, Ushers and Ticketing in Egypt | Infinity Vibes',
    description: 'Infinity Vibes plans, produces and runs events in Egypt: ushers, production, ticketing and attendance systems for any event.',
  },
  '/events/global-parliamentary-initiative-palestine': {
    title: 'Global Parliamentary Initiative for Palestine, Arab League Cairo | Infinity Vibes',
    description: 'Case study: Infinity Vibes ran guest management, VIP registration, access control and seating at the Arab League Headquarters in Cairo.',
  },
  '/marketing': {
    title: 'Marketing Services and Student Marketers in Egypt | Infinity Vibes',
    description: 'Marketing in Egypt, not the traditional way: 600+ student marketers, social media content, brand activations, launches, campaigns and partnerships.',
  },
  '/partners': {
    title: 'Partner With Us | Sponsor Trips and Events in Egypt | Infinity Vibes',
    description: 'Put your brand inside real trips and events in Egypt: product placement, content, on-trip activations and offers for young travellers. Partner with Infinity Vibes.',
  },
  '/about': {
    title: 'About Infinity Vibes | Travel, Events and Marketing',
    description: 'One vision, infinite experiences. Meet Infinity Vibes, the Cairo team behind group trips, events and marketing in Egypt.',
  },
  '/our-journey': {
    title: 'Our Journey, 2022 to Today | Infinity Vibes',
    description: 'Follow the Infinity Vibes bus from our first trips in 2022 through Dahab, Siwa, Fayoum and more, to the events and brand experiences we create today.',
  },
  '/contact': {
    title: 'Contact Infinity Vibes | Trips and Events in Egypt',
    description: 'Book a trip, plan an event or partner with us. Send Infinity Vibes a message, or reach us by email, WhatsApp or Instagram.',
  },
  '/faq': {
    title: 'Questions About Group Trips and Events in Egypt | Infinity Vibes',
    description: 'Answers about Infinity Vibes group trips from Cairo, events and partnerships: what is included, joining solo, group size, booking and payment.',
  },
  '/terms': { title: 'Terms & Conditions | Infinity Vibes', description: 'Terms and conditions for booking a trip with Infinity Vibes.' },
  '/privacy': { title: 'Privacy Policy | Infinity Vibes', description: 'How Infinity Vibes collects and uses your personal data.' },
}
