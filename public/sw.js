// KlaroPH service worker. It only lets phones offer "Install app".
// Every request goes straight to the network: nothing is cached, so the app
// always shows the latest guides and does not claim to work offline.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  event.respondWith(fetch(event.request))
})
