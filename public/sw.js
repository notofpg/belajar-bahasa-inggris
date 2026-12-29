// Service worker Belajar Bahasa Inggris: app shell + aset ber-hash di-precache saat
// install (ditemukan dari index.html), jadi offline tetap jalan setelah
// kunjungan pertama. API Gemini tidak pernah di-cache (butuh internet, dan
// key tidak boleh tersimpan di cache).
const CACHE = "belajar-bahasa-inggris-2026.12.30-r100";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./theme-init.js",
  "./favicon.ico",
  "./apple-touch-icon.png",
  "./icons/qori-r32-32.png",
  "./icons/qori-r32-192.png",
  "./icons/qori-r32-384.png",
  "./icons/qori-r32-512.png",
  "./icons/qori-r32-maskable-192.png",
  "./icons/qori-r32-maskable-512.png",
  "./icons/qori-r32-apple-180.png",
];

// Daftar aset JS/CSS hasil build (termasuk chunk layar lazy) disuntik
// plugin Vite saat build menggantikan penanda di bawah, supaya semua
// layar tetap jalan offline setelah kunjungan pertama. File lagu
// TIDAK di-precache: ia dimuat lazy saat musik menyala, lalu masuk
// runtime cache.
const BUILD_ASSETS = /*__BUILD_ASSETS__*/ [];

async function precache(cache) {
  await cache.addAll(SHELL);
  try {
    if (BUILD_ASSETS.length) {
      await cache.addAll(BUILD_ASSETS);
    } else {
      // Cadangan bila penanda belum tersuntik: temukan dari index.html.
      const html = await (await fetch("./index.html")).text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
        .map((m) => m[1])
        .filter((u) => /\.(js|css)$/.test(u));
      if (assets.length) await cache.addAll(assets);
    }
  } catch {
    // Gagal menemukan aset: shell tetap ter-cache, runtime cache menyusul.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(precache).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Jangan cache HTML fallback SPA sebagai ikon/manifest/aset:
        // respons seperti itu meracuni cache (ikon Qori bisa berubah
        // jadi halaman HTML) dan menyembunyikan URL yang hilang.
        const type = response.headers.get("content-type") || "";
        const wantsHtml = event.request.mode === "navigate"
          || event.request.destination === "document";
        if (response.ok && (wantsHtml || !type.includes("text/html"))) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreVary: true, ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === "navigate") return caches.match("./index.html", { ignoreVary: true });
        throw new Error("offline");
      })
  );
});
