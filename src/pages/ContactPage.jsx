import { Mail, MessageCircle } from 'lucide-react'
import { ContactForm } from '../components/ContactForm'
import { Headline } from '../components/Headline'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

// lucide has no brand icons
const Instagram = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".6" />
  </svg>
)

export default function ContactPage() {
  const page = useContent('contact_page')
  const { whatsapp, instagram, email } = useContent('contact')
  const digits = whatsapp.replace(/\D/g, '')
  const phone = `+${digits}`.replace(/^(\+20)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4')
  const handle = instagram?.match(/instagram\.com\/([^/?]+)/)?.[1]
  const ways = [
    email && { name: 'Email', text: email, href: `mailto:${email}`, icon: <Mail size={24} strokeWidth={2.25} aria-hidden="true" /> },
    { name: 'WhatsApp', text: phone, href: waLink(whatsapp), out: true, icon: <MessageCircle size={24} strokeWidth={2.25} aria-hidden="true" /> },
    instagram && { name: 'Instagram', text: handle ? `@${handle}` : 'Instagram', href: instagram, out: true, icon: <Instagram /> },
  ].filter(Boolean)

  return (
    <section className="iv-contact">
      <div className="iv-contact__head">
        <Headline as="h1" size="xl" kicker={page.kicker}>{page.title}<span className="iv-dot">.</span></Headline>
        <p className="body-l">{page.text}</p>
      </div>
      <ul className="iv-contact__ways">
        {ways.map((w) => (
          <li key={w.name}>
            <a href={w.href} {...(w.out && { target: '_blank', rel: 'noreferrer' })}>
              <span className="iv-contact__icon">{w.icon}</span>
              <span><small>{tr(w.name)}</small><b dir="ltr">{w.text}</b></span>
            </a>
          </li>
        ))}
      </ul>
      <ContactForm title={page.form} email={email} />
    </section>
  )
}
