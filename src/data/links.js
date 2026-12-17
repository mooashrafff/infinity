export const links = [
  { label: 'Home', href: '/' },
  { label: 'Trips', href: '/trips' },
  { label: 'Events', href: '/events' },
  { label: 'Marketing Services', href: '/marketing' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Journey', href: '/our-journey' },
  { label: 'Contact Us', href: '/contact' },
]

// The contact form posts here: the web app link of docs/contact-form.gs, deployed in the team's own Google account.
// Public by design, it can only send to the inbox written in the script. Empty = the form opens the visitor's email app instead.
export const MAIL_FORM = 'https://script.google.com/macros/s/AKfycbwLOvP8G3MVLM5pKzqihthGZaMafAv0oOcodGKPXilrs5bzkUeXPwW6YE0PpBznsn2U-A/exec'

// the three services by position: experiences, events, marketing
export const servicePages = ['/trips', '/events', '/marketing']
