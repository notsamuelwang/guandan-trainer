const prefix = 'guandan-trainer-' + self.registration.scope + '-',
  version = prefix + '__RELEASE__';
const files = [
  './',
  'index.html',
  'app.js',
  'core.js',
  'engine.js',
  'puzzles.js',
  'style.css',
  'ridges.svg',
  'aces.svg',
  'app.webmanifest',
  'dragon-32.png',
  'dragon-180.png',
  'dragon-192.png',
  'dragon-512.png',
  'guandan-rl-LICENSE.txt',
  'cloud.js',
  'config.js',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then(async (cache) => {
        const release = version.slice(prefix.length);
        await cache.addAll(
          files.map((file) => new Request(file + '?build=' + release, { cache: 'reload' })),
        );
        for (const path of ['./', 'index.html']) {
          const page = await cache.match(path, { ignoreSearch: true });
          if (!page || !(await page.text()).includes('data-build="' + release + '"')) {
            await caches.delete(version);
            throw Error('Waiting for matching Guandan files');
          }
        }
      })
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== version) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(version)
      .then(
        async (cache) => (await cache.match(e.request, { ignoreSearch: true })) || fetch(e.request),
      ),
  );
});
self.addEventListener('message', (e) => {
  if (e.data === 'guandan-version') e.ports[0]?.postMessage(version.slice(prefix.length));
});
