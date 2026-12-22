// Ikon PWA Belajar Bahasa Inggris r27: Qori si rubah guru bersyal hijau
// berbintang di latar lembut, nama file berversi agar PWA terpasang
// mengenali ikon baru (bukan huruf Q, keluhan pengguna 2026-12-21).
// Gambarnya dikemas base64 di icon-data.mjs supaya repository hanya
// berisi file teks; skrip ini menuliskannya jadi PNG saat dev/build.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "./icon-data.mjs";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");
mkdirSync(outDir, { recursive: true });
for (const [name, b64] of Object.entries(ICONS)) {
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(b64, "base64"));
}
console.log("Ikon Qori ditulis:", Object.keys(ICONS).join(", "));
