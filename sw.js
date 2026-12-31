// Guarda la app en el iPhone para que abra sin internet. Las canciones no pasan por aquí.
const CACHE = 'mi-musica';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Con internet se usa la versión nueva; sin internet (o si tarda mucho), la guardada.
self.addEventListener('fetch', e => {
  const pedido = e.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const respuesta = await fetch(pedido.url, { cache: 'no-cache', signal: AbortSignal.timeout(3000) });
      if (respuesta.ok) await cache.put(pedido, respuesta.clone());
      return respuesta;
    } catch (error) {
      const guardada = await cache.match(pedido, { ignoreSearch: true });
      if (guardada) return guardada;
      throw error;
    }
  })());
});
