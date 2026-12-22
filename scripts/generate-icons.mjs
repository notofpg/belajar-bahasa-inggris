// Ikon PWA Belajar Bahasa Inggris r32: Qori si rubah guru bersyal hijau
// berbintang di latar lembut, nama file berversi agar PWA terpasang
// mengenali ikon baru (bukan huruf Q, keluhan pengguna 2026-12-21/22).
// Gambarnya dikemas base64 di icon-data.mjs supaya repository hanya
// berisi file teks; skrip ini menuliskannya jadi PNG saat dev/build,
// plus favicon.ico multi-ukuran dan apple-touch-icon.png di root untuk
// browser yang mencarinya tanpa membaca index.html.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS } from "./icon-data.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "icons");
mkdirSync(outDir, { recursive: true });

// Ikon generasi lama tidak boleh ikut terbit lagi: URL lama yang masih
// dipegang WebAPK lama harus 404 jujur, bukan menyajikan huruf Q /
// latar hijau terang, dan dist tidak membawa file basi.
for (const legacy of [
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "qori-r27-192.png",
  "qori-r27-384.png",
  "qori-r27-512.png",
  "qori-r27-apple-180.png",
  "qori-r27-maskable-512.png",
]) {
  rmSync(join(outDir, legacy), { force: true });
}

for (const [name, b64] of Object.entries(ICONS)) {
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(b64, "base64"));
}

// favicon.ico berisi frame PNG 16/32/48 (format ICO modern menerima
// PNG di dalam container-nya), supaya tab/bookmark lama tetap Qori.
const frames = [16, 32, 48].map((size) => ({
  size,
  png: Buffer.from(ICONS[`qori-r32-${size}`], "base64"),
}));
const header = Buffer.alloc(6 + frames.length * 16);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach(({ size, png }, i) => {
  const at = 6 + i * 16;
  header.writeUInt8(size >= 256 ? 0 : size, at);
  header.writeUInt8(size >= 256 ? 0 : size, at + 1);
  header.writeUInt8(0, at + 2); // palette
  header.writeUInt8(0, at + 3); // reserved
  header.writeUInt16LE(1, at + 4); // color planes
  header.writeUInt16LE(32, at + 6); // bits per pixel
  header.writeUInt32LE(png.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += png.length;
});
writeFileSync(
  join(root, "public", "favicon.ico"),
  Buffer.concat([header, ...frames.map((f) => f.png)]),
);
writeFileSync(
  join(root, "public", "apple-touch-icon.png"),
  Buffer.from(ICONS["qori-r32-apple-180"], "base64"),
);
console.log("Ikon Qori r32 ditulis:", Object.keys(ICONS).join(", "), "+ favicon.ico + apple-touch-icon.png");
