import { AppIcon } from '../components/AppIcon'
import { ContactForm } from '../components/ContactForm'
import { Headline } from '../components/Headline'
import { useContent, waLink } from '../lib/content'
import { tr } from '../lib/lang'

const handle = (link) => link.match(/\.com\/(?:company\/)?@?([^/?]+)/)?.[1]

export default function ContactPage() {
  const page = useContent('contact_page')
  const { whatsapp, instagram, tiktok, linkedin, email } = useContent('contact')
  const digits = whatsapp.replace(/\D/g, '')
  const phone = `+${digits}`.replace(/^(\+20)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4')
  const ways = [
    email && { name: 'Email', text: email, href: `mailto:${email}` },
    { name: 'WhatsApp', text: phone, href: waLink(whatsapp), out: true },
    ...Object.entries({ Instagram: instagram, TikTok: tiktok, LinkedIn: linkedin }).map(([name, href]) => href && { name, text: handle(href) ? `@${handle(href)}` : name, href, out: true }),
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
              <span className="iv-contact__icon"><AppIcon name={w.name} /></span>
              <span><small>{tr(w.name)}</small><b dir="ltr">{w.text}</b></span>
            </a>
          </li>
        ))}
      </ul>
      <ContactForm title={page.form} email={email} />
    </section>
  )
}
