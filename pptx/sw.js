/* PPTX 열기·편집·변환 서비스워커 — 앱 화면·도구를 기기에 저장해 두고 인터넷이 약해도 열리게 한다.
   PPTX·사진 내용은 저장하지 않는다(다른 앱에서 [공유]로 넘어온 파일만 잠깐 넘겨주고 바로 지움). */
const VER = 'pptx-v2-20261208';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './vendor/jszip.min.js', './vendor/pptxtojson.min.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/favicon-64.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('pptx-v') && k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);

  // 다른 앱에서 [공유]로 넘어온 PPTX·사진 → 잠깐 보관 후 화면으로
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData();
        const c = await caches.open('pptx-share');
        for (const k of await c.keys()) await c.delete(k);
        let i = 0;
        for (const f of fd.getAll('file')) {
          if (!(f instanceof File)) continue;
          const nm = f.name || 'shared.pptx';
          await c.put(new Request('./shared/' + (i++)), new Response(f, {headers: {'content-type': f.type || 'application/octet-stream', 'x-name': encodeURIComponent(nm)}}));
        }
      } catch (err) {}
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
    })());
    return;
  }

  if (req.method !== 'GET') return;

  if (url.origin === location.origin) {
    const scopePath = new URL(self.registration.scope).pathname, shared = new URL('../vendor/', self.registration.scope).pathname;
    if (!url.pathname.startsWith(scopePath) && !url.pathname.startsWith(shared)) return;   // ../vendor/ = 같은 사이트 PDF 앱의 pdf.js (PDF→PPTX용)
    if (req.mode === 'navigate') {   // 화면: 온라인이면 최신, 오프라인이면 저장본
      e.respondWith(
        fetch(req).then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(VER).then(c => c.put('./index.html', copy)); }
          return res;
        }).catch(() => caches.match('./index.html'))
      );
      return;
    }
    if (url.pathname.endsWith('/index.html') || url.pathname.endsWith('/sw.js')) return;
    e.respondWith(   // 도구·아이콘: 저장본 먼저
      caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VER).then(c => c.put(req, copy)); }
        return res;
      }))
    );
    return;
  }

  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(
      caches.open('pptx-fonts').then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      })))
    );
  }
});
