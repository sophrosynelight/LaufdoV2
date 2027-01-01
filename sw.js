// Macht die App offline nutzbar. Bei jeder neuen App-Version muss sich VERSION ändern.
const VERSION = 'laufdo-1.2.0', KARTE = 'laufdo-karte', WOCHE = 6048e5, MAX = 600;
const DATEIEN = ['./', 'index.html', 'app.css', 'laufdo.js'], DAZU = ['roboto.woff', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maske.png'];
addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(async c => { const r = d => new Request(d, { cache: 'reload' }); await c.addAll(DATEIEN.map(r)); await Promise.allSettled(DAZU.map(d => c.add(r(d)))); })));
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (/^laufdo-\d/.test(k) && k !== VERSION) await caches.delete(k); await clients.claim(); })()));
addEventListener('message', e => { if (e.data === 'los') skipWaiting(); });
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/teilen')) return e.respondWith(teilen(r));
  if (r.method !== 'GET') return; if (u.hostname === 'tile.openstreetmap.org') return e.respondWith(kachel(r, e)); if (u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(VERSION), t = await c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true }); return t || fetch(r); })());
});
// Kartenkacheln: bereits angesehene bleiben mindestens 7 Tage gespeichert, nichts wird im Voraus geladen
async function kachel(r, e) {
  const c = await caches.open(KARTE), a = await c.match(r.url), alter = a ? Date.now() - Date.parse(a.headers.get('date') || 0) : Infinity, frist = a ? Math.max(WOCHE, (+(a.headers.get('cache-control') || '').match(/max-age=(\d+)/)?.[1] || 0) * 1000) : 0;
  if (a && alter < frist) return a;
  try { const n = await fetch(r.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' }); if (n.ok && n.type !== 'opaque') { const k = n.clone(); e.waitUntil(c.put(r.url, k).then(async () => { const l = await c.keys(); for (const x of l.slice(0, Math.max(0, l.length - MAX))) await c.delete(x); })); } return n.ok || !a ? n : a; } catch { return a || Response.error(); }
}
// Dateien, die über «Teilen» an die App gehen (Android)
async function teilen(r) {
  const d = await r.formData(), c = await caches.open('laufdo-eingang'); let i = 0;
  for (const f of d.getAll('dateien')) if (f instanceof File) await c.put(`./eingang/${Date.now()}-${i++}`, new Response(f, { headers: { 'x-name': encodeURIComponent(f.name) } }));
  return Response.redirect('./#uebersicht', 303);
}
