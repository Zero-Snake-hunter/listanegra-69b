// v2 (dic-2026): red primero y solo archivos propios. La v1 guardaba todo con
// "caché primero", incluidas las respuestas de la API, y dejaba a los
// visitantes con la página vieja (URL de Railway) y resultados viejos.
// v3 (2026-12-10): index.html reintenta mientras la API de Render despierta.
// v4 (2026-12-10): escape de HTML, validación de RFC y apertura de PDFs sin bloqueo.
// v5 (2026-12-26): contenido informativo, aviso de privacidad y huecos de anuncio ocultos.
const CACHE = "listanegra-v5";
const ASSETS = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // API, contador, AdSense y demás dominios: directo a la red, sin caché.
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
