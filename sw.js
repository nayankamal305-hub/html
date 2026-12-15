// Offline support for the whole gallery.
//
// One worker at the site root covers the index and every app under apps/, so a
// page you have opened once keeps working when the phone is offline.
// The network is always tried first for pages, so a new deploy shows up on the
// next visit; the cache is the fallback. Bump CACHE_NAME when the shell changes
// in a way that must invalidate old copies.
const CACHE_NAME = "gallery-v2";
const SHELL = ["./", "./index.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

function remember(request, response) {
  if (!response || !response.ok) return response;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Everything goes to the network first, so a new deploy is what people get,
  // and a page never runs new markup against an old script. The cache is only
  // the offline copy.
  event.respondWith(
    fetch(request)
      .then((response) => remember(request, response))
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === "navigate") return caches.match("./index.html");
          return Response.error();
        })
      )
  );
});
