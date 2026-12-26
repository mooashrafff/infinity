import { withNewEvents } from '../data/caseStudies'

// The admin form for every section of src/data/content.js. Adding a field = a default there, a line here, and using it in the component.
// types: text, area (several lines), lines (one entry per line), number, tel, url, select, photo, photos, list (repeatable group of fields)
const text = (name, label, extra) => ({ name, label, type: 'text', ...extra })
const area = (name, label, extra) => ({ name, label, type: 'area', ...extra })
const must = { required: true }
const kicker = text('kicker', 'Title, first line')
const title = text('title', 'Title', must)
const title2 = text('title', 'Title, second line', must)
const cards = (one, extra) => ({
  name: 'items', label: `${one}s`, one, type: 'list',
  fields: [area('title', 'Title', { required: true, rows: 2 }), area('body', 'Text', must)],
  ...extra,
})

const home = [
  { key: 'hero', label: 'Top title & photo', fields: [
    area('title', 'Big title', { required: true, rows: 2, hint: 'The last line is green' }),
    area('text', 'Text', must), text('button', 'Button (opens Our Journey)', must),
    { name: 'photo', label: 'Background photo', type: 'photo', hint: 'Use a wide photo, best 1600 x 900. The site makes it blue so the words stay easy to read. "Remove" = plain blue.' },
  ] },
  { key: 'home_who', label: 'Who we are', hide: true, fields: [kicker, title2, area('text', 'Text', must), {
    name: 'items', label: 'Boxes', one: 'Box', type: 'list', max: 2, hint: 'The first opens the trips, the second opens Partners.',
    fields: [text('title', 'Title', must), area('body', 'Text', must), text('button', 'Link text', must)],
  }] },
  { key: 'home_services', label: 'What we do', hide: true, fields: [kicker, title2, {
    name: 'items', label: 'Services', one: 'Service', type: 'list', max: 3, hint: 'In this order they open Trips, Events and Marketing Services.',
    fields: [
      { name: 'photo', label: 'Photo', type: 'photo', hint: 'Without a photo, marketing shows the cut-out people and gifts from your events.' },
      text('title', 'Title', must), area('body', 'Text', must), { name: 'points', label: 'Examples', type: 'lines', hint: 'One per line' }, text('button', 'Link text', must),
    ],
  }] },
  { key: 'home_work', label: 'Our work', hide: true, fields: [kicker, title2,
    text('feature', 'First event: title', { hint: 'All events of the Events tab and all trips of the Trips tab show here by themselves. This title and text are only for the first event; empty = its own name and text.' }), area('text', 'First event: text'),
    { name: 'items', label: 'Past trips', one: 'Trip', type: 'list', hint: 'Trips you already did and no longer sell.', fields: [text('title', 'Title', must), area('body', 'Text'), { name: 'photos', label: 'Photos', type: 'photos', max: 1, hint: 'The cover of the card.' }] },
  ] },
  { key: 'home_community', label: 'Our community', hide: true, fields: [kicker, title2, area('text', 'Text'), { name: 'items', label: 'Who is in it', type: 'lines', hint: 'One per line' }] },
  { key: 'home_cta', label: 'Last call', hide: true, fields: [area('title', 'Title', { required: true, rows: 2 }), area('text', 'Text'), text('button', 'Button', must)] },
  { key: 'custom_trip', label: 'Customize your trip', hide: true, page: '/trips', fields: [title, area('text', 'Text', { hint: 'Shown on the trips pages' }), text('button', 'Button', must)] },
  { key: 'offer', label: 'Offer', fields: [
    text('big', 'Offer', { hint: 'Example: 20% OFF. Leave it empty when there is no offer.' }),
    text('small', 'Small text', { hint: 'Example: Till 31 January' }),
    text('button', 'Button', must),
  ] },
  { key: 'reviews', label: 'Reviews', hide: true, fields: [kicker, title2, {
    name: 'items', label: 'Reviews', one: 'Review', type: 'list',
    hint: 'Paste what the guest wrote, as they wrote it (WhatsApp, Instagram, Google). Real reviews only, and ask the guest first. The section appears on the home page once there is one.',
    fields: [text('name', 'Guest name', must), text('trip', 'Trip or event', { hint: 'Example: Siwa, January 2026' }), area('text', 'What they said', must)],
  }] },
]

const events = [
  { key: 'events', label: 'Events & photos', hide: true, start: withNewEvents, fields: [{
    name: 'items', label: 'Events', one: 'Event', type: 'list',
    hint: 'Every event gets its own page. Only the name is required: empty parts are left out. Only what our team really did, and real photos of the event.',
    fields: [
      text('name', 'Event name', must), text('short', 'Short name', { hint: 'On the cards, when the name is long. Empty = the name.' }),
      text('address', 'Page address', { hint: 'The end of the link, for example wave-x-launching. Empty = made from the name. Changing it breaks old links.' }),
      text('arabic_name', 'Arabic name above the title', { hint: 'Shown on the English page only, for example for an Arabic event name.' }),
      text('line', 'Headline', { hint: 'One short line under the name, for example: Managing the People Behind the Experience.' }),
      { name: 'theme', label: 'Colours', type: 'select', options: ['Brand blue & lime', 'Red & green'] },
      text('client', 'Client'), text('date', 'Date', { hint: 'Example: March 2026' }),
      text('place', 'Place'), text('guests', 'Guests', { hint: 'Example: 300+. Real numbers only.' }), text('category', 'Category', { hint: 'Example: Event Operations & Guest Management' }),
      area('card', 'Text on the home card', { rows: 2, hint: 'Empty = the first lines of About the event.' }),
      { name: 'cover', label: 'Cover photo', type: 'photo', hint: 'Top of the event page and the card, at home and on the Events page. Best 1600 x 1200. Empty = the first photo below.' },
      { name: 'photos', label: 'Gallery photos', type: 'photos', hint: 'Real photos of the event only. The first one shows biggest.' },
      { name: 'captions', label: 'Photo captions', type: 'lines', hint: 'Optional. One per line, in the same order as the gallery photos.' },
      text('overview_title', 'Overview title', { hint: 'Optional big line above About the event.' }),
      area('about', 'About the event', { rows: 4, hint: 'An empty line starts a new paragraph.' }),
      area('role', 'Our role', { rows: 2, hint: 'Optional grey box: what we were responsible for, in one sentence.' }),
      text('duties_title', 'Title above the cards', { hint: 'Empty: What we did.' }),
      { name: 'cards', label: 'What we did, with a text', one: 'Card', type: 'list', hint: 'Each card has a title and a short text. When there are cards, the simple list below is not used.',
        fields: [text('title', 'Title', must), area('body', 'Text', { rows: 2 })] },
      { name: 'did', label: 'What we did', type: 'lines', hint: 'Simple version: one per line, each one becomes a card.' },
      { name: 'team', label: 'Team photo', type: 'photo', hint: 'Our team at the event. Empty = no team part.' },
      text('team_title', 'Team title', { hint: 'Empty: The people behind it.' }),
      area('team_text', 'About the team', { rows: 2 }),
      text('closing', 'Closing line', { hint: 'Big line at the end of the page. Empty: Have an event in mind?' }),
      text('whatsapp', 'WhatsApp message', { hint: 'What the Plan your event button types for the visitor. Empty = a general message.' }),
      text('search_title', 'Title on Google', { hint: 'Optional, about 60 letters. Empty = the short name.' }),
      area('search_text', 'Text on Google', { rows: 2, hint: 'Optional, about 150 letters. Empty = the first lines of About the event.' }),
    ],
  }] },
  { key: 'event_tech', label: 'Ticketing & attendance', hide: true, fields: [
    text('tag', 'Small label'), kicker, title2, area('text', 'Text'), cards('Card'), text('button', 'Button', must),
  ] },
  { key: 'clients', label: 'Client logos', hide: true, fields: [title, {
    name: 'items', label: 'Clients', one: 'Client', type: 'list',
    hint: 'Only companies you really worked with. The strip moves from 6 clients up. Without a logo it shows the first letters of the name.',
    fields: [text('name', 'Company name', must), { name: 'logo', label: 'Logo', type: 'photo' }],
  }] },
  { key: 'events_page', label: 'Text & steps', fields: [
    kicker, title2, area('text', 'Text'), text('how', 'Steps title', must), cards('Step'),
    text('cta', 'Blue card title', must), text('button', 'Blue card button', must),
  ] },
]

const journey = [
  { key: 'journey', label: 'Our Journey', page: '/our-journey', fields: [kicker, text('title', 'Big title', must), area('text', 'Text', must), text('button', 'Button', must), text('start', 'Small text on the first sign'),
    { name: 'stops', label: 'Milestones', one: 'Milestone', type: 'list', hint: 'In the order of the road.', fields: [
      text('name', 'Name on the sign', must), { name: 'scene', label: 'Drawing', type: 'select', options: ['station', 'dahab', 'nuweiba', 'siwa', 'sokhna', 'alexandria', 'luxor', 'aswan', 'fayoum', 'white', 'cairo', 'city'] },
      text('title', 'Title', must), area('text', 'Text', must), { name: 'photos', label: 'Photos', type: 'photos', max: 2, hint: 'Up to 2 real photos of this place.' },
    ] },
    text('now_title', '2026: title', must), text('now_lead', '2026: second line'), area('now_text', '2026: text', must), text('now_sign', '2026: text on the sign'),
    { name: 'pillars', label: '2026: the three services', one: 'Service', type: 'list', max: 3, hint: 'They open Trips, Events and Marketing Services.', fields: [text('title', 'Title', must), area('body', 'Text', must), { name: 'photo', label: 'Photo', type: 'photo', hint: 'Without a photo, marketing shows the cut-out people and gifts from your events.' }] },
    text('end_title', 'Last part: title', must), text('end_text', 'Last part: text'), text('end_button', 'Last part: button', must),
  ] },
]

const about = [
  { key: 'about_intro', label: 'Top text & photos', fields: [
    kicker, title2, area('text', 'Text', { rows: 4 }),
    { name: 'photos', label: 'Floating photos', type: 'photos', max: 4, hint: 'Up to 4. Phones show the first 3.' },
  ] },
  { key: 'about_photo', label: 'Big photo', hide: true, fields: [
    { name: 'photo', label: 'Photo', type: 'photo', required: true },
    text('title', 'Title on the photo', must), area('heading', 'Second title', { rows: 2, required: true }), area('text', 'Text'),
  ] },
  { key: 'vision', label: 'Our vision', hide: true, fields: [
    kicker, title2, area('text1', 'First text', { hint: 'The home page pop-up uses these texts too' }),
    { name: 'items', label: 'Lines', one: 'Line', type: 'list', fields: [text('start', 'Start', must), text('end', 'Bold end', must)] },
    area('text2', 'Second text'),
    text('close1', 'Green box, line 1'), text('close2', 'Green box, line 2', must), text('sign', 'Green box, small text'),
  ] },
  { key: 'team', label: 'Meet the team', hide: true, page: '/about#team', fields: [kicker, title2, area('text', 'Text'), {
    name: 'items', label: 'Team members', one: 'Member', type: 'list', hint: 'Shown in this order. The section appears on the site once you add the first member.',
    fields: [
      text('name', 'Name', must), text('title', 'Title', { required: true, hint: 'Example: Events Manager' }),
      { name: 'email', label: 'Email', type: 'email', hint: 'Shown to everyone on the site. Leave it empty to show no email.' },
      { name: 'photo', label: 'Photo', type: 'photo', hint: 'A portrait photo with the face near the top, about 800 x 1000. Without a photo the badge shows the initials.' },
    ],
  }] },
  { key: 'values', label: 'What a trip feels like', hide: true, page: '/trips', fields: [title, cards('Card')] },
  { key: 'numbers', label: 'Numbers', hide: true, fields: [{
    name: 'items', label: 'Numbers', one: 'Number', type: 'list',
    fields: [text('label', 'Label', must), { name: 'to', label: 'Number', type: 'number', required: true }, text('suffix', 'After the number', { hint: 'Example: +' })],
  }] },
  { key: 'gallery', label: 'Moments from the road', hide: true, fields: [title, { name: 'photos', label: 'Photos', type: 'photos', hint: 'The home page ring adds your trip photos after these.' }] },
  { key: 'faq', label: 'Questions & answers', hide: true, fields: [kicker, title2, {
    name: 'items', label: 'Questions', one: 'Question', type: 'list', hint: 'Trip pages show the "Trips" questions only.',
    fields: [text('q', 'Question', must), { name: 'topic', label: 'Topic', type: 'select', options: ['Trips', 'Events', 'Partners & sponsors'] }, area('a', 'Answer', must)],
  }] },
  { key: 'cta', label: 'Last call', hide: true, fields: [title, text('button', 'Button', must)] },
]

const marketing = [
  { key: 'marketing', label: 'Top text & student marketers', fields: [
    kicker, title2, area('text', 'Text'),
    { name: 'number', label: 'Number of student marketers', type: 'number', required: true, hint: 'The site adds the +' },
    text('reach', 'Title next to the number', must), area('reach_text', 'Text next to the number'), text('button', 'Button', must),
  ] },
  { key: 'marketing_proof', label: 'Photos of brands', hide: true, fields: [
    kicker, title2, area('text', 'Text'),
    { name: 'items', label: 'Photos', one: 'Photo', type: 'list', hint: '4 photos look best.', fields: [text('title', 'Text under the photo', must), { name: 'photo', label: 'Photo', type: 'photo', hint: 'Standing photos look best.' }] },
  ] },
  { key: 'marketing_services', label: 'What we do', hide: true, page: '/marketing#services', fields: [
    kicker, title2, area('text', 'Text'), text('old_label', 'Label for the traditional way', must), text('our_label', 'Label for our way', must),
    { name: 'items', label: 'Services', one: 'Service', type: 'list', fields: [text('title', 'Service', must), area('old', 'The traditional way (crossed out)'), area('ours', 'Our way', must)] },
  ] },
  { key: 'partners', label: 'Partners & brand form', page: '/partners', fields: [
    kicker, title2, cards('Card'), text('form', 'Form title', must),
    { name: 'interests', label: '"I want to" choices', type: 'lines', required: true, hint: 'One per line' },
  ] },
]

const legal = [['terms', 'Terms & Conditions'], ['privacy', 'Privacy Policy']].map(([key, label]) => ({
  key, label, page: `/${key}`, fields: [
    title, text('updated', 'Last updated', must), area('intro', 'Intro', must),
    { name: 'sections', label: 'Sections', one: 'Section', type: 'list', fields: [
      text('h', 'Title', must), { name: 'p', label: 'Paragraphs', type: 'lines', rows: 6, required: true, hint: 'Each line is a paragraph' },
    ] },
  ],
}))

const site = [
  { key: 'contact', label: 'Contact & footer', fields: [
    { name: 'whatsapp', label: 'WhatsApp number', type: 'tel', required: true, hint: 'With the country code, for example +20 10 1234 5678. Every WhatsApp button uses it.' },
    { name: 'instagram', label: 'Instagram link', type: 'url' },
    { name: 'tiktok', label: 'TikTok link', type: 'url' },
    { name: 'linkedin', label: 'LinkedIn link', type: 'url' },
    text('email', 'Email', { required: true, hint: 'Shown on the contact page and in the footer. The contact form always sends to the inbox set in its Google script.' }),
    area('footer', 'Footer text'),
  ] },
  { key: 'payment', label: 'InstaPay payment', page: '/trips', fields: [
    { name: 'link', label: 'InstaPay payment link', type: 'url', hint: 'In the InstaPay app, share your payment link and paste it here. Guests see it after they book. Leave the link and the address empty to switch payment off.' },
    text('address', 'InstaPay address', { hint: 'Example: name@instapay. Guests can copy it if the link does not open.' }),
    { name: 'deposit', label: 'Deposit to pay now, in %', type: 'number', hint: 'Example: 50. Write 0 to ask for the full price.' },
  ] },
  { key: 'contact_page', label: 'Contact page', page: '/contact', fields: [kicker, title2, area('text', 'Text'), text('form', 'Form title', must)] },
  ...legal,
]

// hide: the section can be switched off. The path is where "View on site" goes (page overrides it for one section)
export const groups = [
  { name: 'Home page', page: '/', sections: home },
  { name: 'Events', page: '/events', sections: events },
  { name: 'Marketing & partners', page: '/marketing', sections: marketing },
  { name: 'About us', page: '/about', sections: about },
  { name: 'Our Journey', page: '/our-journey', sections: journey },
  { name: 'Whole site', page: '/', sections: site },
]

// a text that needs Arabic, and every text of a trip that visitors read
export const hasWords = (v) => /[a-z]{2}/i.test(v) && !/^Infinity( Vibes)?$|^\S+@\S+$/.test(v)
export const tripTexts = (t) => [t.name, t.description ?? '', t.meeting_point ?? '', ...t.inclusions, ...(t.extras ?? []), ...t.trip_options.map((o) => o.label), ...t.packages.flatMap((p) => [p.name, p.board ?? ''])]
