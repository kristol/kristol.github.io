"use strict";

/*
 * Offline support. Raise VERSION whenever any file of the app changes:
 * installed copies keep using their cached files until this file is different.
 */
const VERSION = "v1";

// Other apps on the same domain share this cache storage, so the prefix makes
// sure that only Impostor's own old caches are ever deleted.
const CACHE_PREFIX = "impostor-";
const CACHE_NAME = CACHE_PREFIX + VERSION;

// Relative to this file, so the list works under any GitHub Pages subpath.
// Only these static files are cached. Game state never passes through here.
const APP_SHELL = [
  "./",
  "index.html",
  "style.css",
  "words.js",
  "script.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // "reload" skips the browser's HTTP cache, so a new version never
      // stores leftovers of the previous one.
      await cache.addAll(APP_SHELL.map((path) => new Request(path, { cache: "reload" })));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const outdated = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
      await Promise.all(outdated.map((name) => caches.delete(name)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(respond(request));
});

// Cache first, then network. If both fail, a page load still opens the app.
async function respond(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;

  try {
    return await fetch(request);
  } catch {
    const fallback = request.mode === "navigate" ? await cache.match("index.html") : undefined;
    return fallback ?? new Response("Offline", { status: 503, statusText: "Offline" });
  }
}
