/* Cross-origin isolation for static hosts (GitHub Pages cannot set COOP/COEP headers).
   Loaded as a page script it registers itself as a service worker; as the worker it adds the headers. */
if (typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', e => {
    const r = e.request;
    if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
    e.respondWith(fetch(r).then(res => {
      if (res.status === 0) return res;
      const h = new Headers(res.headers);
      h.set('Cross-Origin-Embedder-Policy', 'require-corp');
      h.set('Cross-Origin-Opener-Policy', 'same-origin');
      h.set('Cross-Origin-Resource-Policy', 'cross-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }).catch(() => fetch(r)));
  });
} else if (!window.crossOriginIsolated && window.isSecureContext && 'serviceWorker' in navigator) {
  // reload once so the worker can add the headers; never again, so an open edit is not thrown away
  const once = () => { try { if (sessionStorage.getItem('coi') || (window.__app && __app.S.cur && __app.S.cur.kind === 'user')) return; sessionStorage.setItem('coi', '1'); location.reload(); } catch (e) {} };
  navigator.serviceWorker.register(document.currentScript.src).then(() => navigator.serviceWorker.ready).then(once).catch(() => {});
}
