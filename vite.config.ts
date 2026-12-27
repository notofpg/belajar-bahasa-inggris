import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

// Versi cache service worker mengikuti isi build, supaya cache lama
// (aset ber-hash dari build sebelumnya) dibersihkan otomatis saat update.
function swCacheVersion(): Plugin {
  return {
    name: "eq-sw-cache-version",
    apply: "build",
    closeBundle() {
      const dist = join(process.cwd(), "dist");
      const hash = createHash("sha256");
      for (const name of readdirSync(join(dist, "assets")).sort()) hash.update(name);
      // Shell PWA ikut di-hash: perubahan index/manifest/ikon/tema awal
      // saja (tanpa perubahan JS/CSS) tetap mengganti nama cache, jadi
      // HP tidak menyajikan shell lama dari cache service worker.
      for (const name of ["index.html", "manifest.webmanifest", "theme-init.js", "sw.js"]) {
        hash.update(name);
        hash.update(readFileSync(join(dist, name)));
      }
      for (const name of readdirSync(join(dist, "icons")).sort()) {
        hash.update(name);
        hash.update(readFileSync(join(dist, "icons", name)));
      }
      const version = hash.digest("hex").slice(0, 10);
      const swPath = join(dist, "sw.js");
      const assetFiles = readdirSync(join(dist, "assets"))
        .filter((name) => /\.(js|css)$/.test(name))
        // Layar Video Tutorial + detail per video (thumbnail dan
        // Rangkuman Qori) tidak di-precache: videonya butuh internet,
        // jadi tidak ada thumbnail/rangkuman yang diunduh di latar di
        // HP pengguna. Detail satu video baru dimuat saat kartunya
        // mendekati layar atau tombol rangkumannya diketuk.
        // r87 P0 HP lemah: precache HANYA shell + bundle awal.
        // Chunk layar lazy (termasuk musik & cerita) dulu ikut
        // diunduh semua saat install, bersaing CPU/jaringan
        // dengan pemakaian pertama di HP kelas bawah. Sekarang
        // chunk lazy masuk runtime cache saat benar-benar dibuka.
        .filter((name) => name.startsWith("index-"))
        .sort()
        .map((name) => `./assets/${name}`);
      // Nama cache di public/sw.js adalah "belajar-bahasa-inggris-<versi>".
      // Regex lama (/english-quest-v\d+/) tidak pernah cocok, jadi nama
      // cache tidak pernah berubah dan aset build lama menumpuk selamanya
      // di HP pengguna (r6).
      writeFileSync(
        swPath,
        readFileSync(swPath, "utf8")
          .replace(/belajar-bahasa-inggris-[^"]+/, `belajar-bahasa-inggris-${version}`)
          .replace("/*__BUILD_ASSETS__*/ []", JSON.stringify(assetFiles)),
      );
    },
  };
}

// Belajar Bahasa Inggris standalone: SPA tanpa server sendiri (PWA).
// Untuk GitHub Pages di subpath repo, build dengan --base=/belajar-bahasa-inggris/
export default defineConfig({
  plugins: [react(), tailwindcss(), swCacheVersion()],
  build: { outDir: "dist", sourcemap: false },
  preview: { port: 4173 },
});
