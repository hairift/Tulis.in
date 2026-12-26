const CACHE = "tulis-in-v3";
const AWAL = [
  "/",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/brand/logomark.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(AWAL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((kunci) =>
        Promise.all(
          kunci
            .filter((item) => item.startsWith("tulis-in-v") && item !== CACHE)
            .map((item) => caches.delete(item)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const permintaan = event.request;
  const url = new URL(permintaan.url);
  const halaman = permintaan.mode === "navigate" && url.pathname === "/";
  if (
    permintaan.method !== "GET" ||
    url.origin !== self.location.origin ||
    (!halaman &&
      !url.pathname.startsWith("/_next/static/") &&
      !url.pathname.startsWith("/icons/") &&
      !AWAL.slice(1).includes(url.pathname))
  )
    return;

  const kunci = halaman ? "/" : permintaan;
  const jaringan = fetch(permintaan);
  event.waitUntil(
    jaringan
      .then((respons) => {
        if (respons.status !== 200 || respons.redirected) return;
        const salinan = respons.clone();
        return caches.open(CACHE).then((cache) => cache.put(kunci, salinan));
      })
      .catch(() => undefined),
  );
  event.respondWith(
    jaringan.catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(kunci)) || Response.error();
    }),
  );
});
