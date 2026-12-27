/* sw.js - menyimpan berkas aplikasi agar SIPENILAI bisa dibuka tanpa internet.
   Selalu mencoba versi terbaru dari internet dulu; bila gagal atau lambat, pakai salinan. */
const CACHE = "sipenilai-app-v1";
const BERKAS = ["./", "index.html", "config.js", "api.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("sipenilai-") && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Permintaan ke Google Apps Script tidak disentuh
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  const dariInternet = fetch(e.request).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(url.origin + url.pathname, res.clone());
    return res;
  });
  const dariSalinan = () => caches.match(e.request, { ignoreSearch: true });

  e.respondWith(new Promise((selesai, gagal) => {
    // sinyal lemah: setelah 4 detik pakai salinan bila ada
    const timer = setTimeout(async () => { const s = await dariSalinan(); if (s) selesai(s); }, 4000);
    dariInternet.then(r => { clearTimeout(timer); selesai(r); })
      .catch(async (err) => { clearTimeout(timer); const s = await dariSalinan(); s ? selesai(s) : gagal(err); });
  }));
  e.waitUntil(dariInternet.catch(() => {}));
});
