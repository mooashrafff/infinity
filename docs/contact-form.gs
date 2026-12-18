// Runs in the Infinity Vibes Google account (script.google.com), not on the website.
// It emails every message from the Contact Us page to the inbox below and stores nothing.
// It also sends the invitations to the admin (supabase/functions/admin-team).
// After changing it: Deploy -> Manage deployments -> Edit -> New version.

const INBOX = 'info@infinityvibes.net'
const TEAM = 'https://cuqqpoyohgrzsdqrumqf.supabase.co/functions/v1/admin-team'
const KEY = 'sb_publishable_FAf1Px5UakQIRb0HcMNEjA_sVSm4JEY' // the public key of the site

function doPost(e) {
  try {
    const m = JSON.parse(e.postData.contents)
    if (m.invite) return reply({ ok: sendInvite(String(m.invite)) })
    const get = (key, max) => String(m[key] || '').trim().slice(0, max)
    if (get('website', 100)) return reply({ ok: true }) // a hidden field people never see: only spam robots fill it in

    const name = get('name', 120).replace(/[\r\n]+/g, ' ')
    const email = get('email', 254)
    const message = get('message', 3000)
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ ok: false })

    MailApp.sendEmail({
      to: INBOX, // fixed here, so nobody can use the form to email someone else
      replyTo: email, // pressing Reply answers the visitor
      name: 'Infinity Vibes website',
      subject: `Website message: ${get('topic', 60).replace(/[\r\n]+/g, ' ') || 'Contact'} - ${name}`,
      body: [`Name: ${name}`, `Email: ${email}`, `Phone: ${get('phone', 30) || '-'}`, `About: ${get('topic', 60) || '-'}`, '', message].join('\n'),
    })
    return reply({ ok: true })
  } catch (error) {
    return reply({ ok: false })
  }
}

// The address and the text come from our own database, never from the caller: the code works once and only for a few seconds
function sendInvite(code) {
  const res = UrlFetchApp.fetch(TEAM, {
    method: 'post', contentType: 'application/json', headers: { Authorization: `Bearer ${KEY}` },
    payload: JSON.stringify({ action: 'mail', code: code }), muteHttpExceptions: true,
  })
  if (res.getResponseCode() !== 200) return false
  const m = JSON.parse(res.getContentText())
  MailApp.sendEmail({ to: m.to, name: 'Infinity Vibes', subject: m.subject, body: m.text, htmlBody: m.html })
  return true
}

const reply = (data) => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)
