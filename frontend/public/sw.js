const CACHE = "rd-fix-v1"

const PRECACHE = [
  "/",
  "/manifest.json",
  "/favicon.svg",
]

self.addEventListener("install", (event: ExtendableEvent) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).catch(() => {}),
  )
  void (self as unknown as ServiceWorkerGlobalScope).skipWaiting()
})

self.addEventListener("activate", (event: ExtendableEvent) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  )
  void (self as unknown as ServiceWorkerGlobalScope).clients.claim()
})

self.addEventListener("fetch", (event: FetchEvent) => {
  if (event.request.method !== "GET") return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(CACHE).then((cache) => cache.put(event.request, clone))
          }
          return response
        })
        .catch(() => cached || new Response("Offline", { status: 503 }))

      return cached || fetched
    }),
  )
})
