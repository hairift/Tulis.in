const CACHE = "tulis-in-v1";
const AWAL = ["/", "/manifest.webmanifest", "/favicon.svg", "/brand/logomark.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(AWAL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((kunci) =>
      Promise.all(kunci.filter((item) => item !== CACHE).map((item) => caches.delete(item))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const permintaan = event.request;
  if (permintaan.method !== "GET") {
    return;
  }

  event.respondWith(
    fetch(permintaan)
      .then((respons) => {
        const salinan = respons.clone();
        void caches.open(CACHE).then((cache) => cache.put(permintaan, salinan));
        return respons;
      })
      .catch(() => caches.match(permintaan).then((tersimpan) => tersimpan || caches.match("/"))),
  );
});
