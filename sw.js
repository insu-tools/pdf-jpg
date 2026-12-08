/* PDF·팩스→JPG 서비스워커 — 앱 화면·변환 도구를 기기에 저장해 두고 인터넷이 약해도 열리게 한다.
   PDF·TIF·JPG 내용은 저장하지 않는다(다른 앱에서 [공유]로 넘어온 파일만 잠깐 넘겨주고 바로 지움). */
const VER = 'pdfjpg-v7-20261209';
const CORE = [
  './', './index.html', './manifest.webmanifest',
  './vendor/pdf.min.js', './vendor/pdf.worker.min.js', './vendor/jszip.min.js', './vendor/pako_inflate.min.js', './vendor/utif.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/favicon-64.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('pdfjpg-v') && k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);

  // pptx/ 는 따로 설치되는 PPTX 앱 — 이 서비스워커는 손대지 않음
  if (url.origin === location.origin && url.pathname.startsWith(new URL('./pptx/', self.registration.scope).pathname)) return;

  // 다른 앱에서 [공유]로 넘어온 PDF·TIF → 잠깐 보관 후 화면으로
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      try {
        const fd = await req.formData();
        const c = await caches.open('pdfjpg-share');
        for (const k of await c.keys()) await c.delete(k);
        let i = 0;
        for (const f of fd.getAll('pdf')) {
          if (!(f instanceof File)) continue;
          const nm = f.name || 'shared.pdf';
          const ty = f.type || (/\.tiff?$/i.test(nm) ? 'image/tiff' : 'application/pdf');
          await c.put(new Request('./shared/' + (i++)), new Response(f, {headers: {'content-type': ty, 'x-name': encodeURIComponent(nm)}}));
        }
      } catch (err) {}
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
    })());
    return;
  }

  if (req.method !== 'GET') return;

  if (url.origin === location.origin) {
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
    e.respondWith(   // 도구·아이콘·글꼴 자료: 저장본 먼저
      caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VER).then(c => c.put(req, copy)); }
        return res;
      }))
    );
    return;
  }

  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(
      caches.open('pdfjpg-fonts').then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      })))
    );
  }
});
