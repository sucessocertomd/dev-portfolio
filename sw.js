/**
 * Service Worker - Dev Portfolio PWA
 * Cache-first strategy com fallback
 */

const CACHE_NAME = 'dev-portfolio-v1';
const STATIC_ASSETS = [
    './',
    './index.html',
    './css/styles.css',
    './js/main.js',
    './manifest.json',
    './assets/favicon.svg'
];

// Instalação - cache assets estáticos
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Ativação - limpa caches antigos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames
                    .filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch - cache-first para assets, network-first para API
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Estratégia: Cache First para assets estáticos
    if (request.method === 'GET' && (
        url.pathname.endsWith('.css') ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('.svg') ||
        url.pathname.endsWith('.png') ||
        url.pathname.endsWith('.jpg') ||
        url.pathname === '/'
    )) {
        event.respondWith(
            caches.match(request).then(cached => {
                if (cached) {
                    // Atualiza cache em background
                    fetch(request).then(response => {
                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, response.clone());
                        });
                    }).catch(() => {});
                    return cached;
                }

                return fetch(request).then(response => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, clone);
                    });
                    return response;
                });
            }).catch(() => {
                // Fallback para offline
                if (request.mode === 'navigate') {
                    return caches.match('./index.html');
                }
            })
        );
    }
});
