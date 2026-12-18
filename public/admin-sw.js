// Only for the admin app: shows the notification when a reservation comes in, also when the app is closed. It keeps no copies of pages.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('push', (e) => {
  const { title = 'Infinity Vibes', body = 'Open the admin app', tag, count } = e.data?.json() ?? {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, { body, tag, icon: '/imgs/admin-512.png', badge: '/imgs/favicon-48.png' }),
    count ? self.navigator.setAppBadge?.(count)?.catch(() => {}) : undefined,
  ]))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find((c) => new URL(c.url).pathname.startsWith('/admin'))
    return open ? open.focus() : self.clients.openWindow('/admin')
  })())
})
