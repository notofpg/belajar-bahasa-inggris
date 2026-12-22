# Belajar Bahasa Inggris — Learn English. Play. Level Up. 🦉

Aplikasi belajar bahasa Inggris sambil main game: **fondasi A1–A2 menuju awal B1**
(materi B2/C1 sebagai pengenalan lanjutan, bukan jaminan mahir C1),
terinspirasi Duolingo: peta petualangan dari bawah ke atas, XP, streak,
hearts, koin **unlimited (∞)** supaya belajar tidak pernah berhenti
gara-gara koin habis, dan guru AI **Qori**.

## Satu sumber file

Website ini memakai **file aplikasi asli yang sama** dengan yang tampil di
Muse (Space `english-quest`): UI, avatar, layout, teks, kurikulum, dan
soal disalin persis, bukan digambar ulang. Muse adalah preview-nya;
perubahan dilakukan sekali pada source itu lalu disalin ke sini dan
di-push, sehingga Muse dan website selalu sama.

Yang diadaptasi HANYA lapisan penyimpanan/runtime (`src/api.ts`,
`src/main.tsx`, dan penyesuaian kecil impor SDK Muse di `App.tsx`,
`GeminiSettings.tsx`, `theme.css`):

- Progres tersimpan **lokal di browser perangkat** (localStorage), bukan
  server Muse — tiap HP/browser punya progres sendiri, tidak dicampur.
- AI bawaan Muse tidak ikut terbawa. Qori memakai **API key Gemini milik
  pengguna sendiri** yang ditempel di Profil > Pengaturan > Gemini AI
  Connection. Tanpa key, tutor/coach menjawab jujur belum terhubung;
  semua pelajaran/latihan tetap bisa dimainkan, termasuk offline setelah
  aplikasi dibuka sekali secara online.

## Fitur

- **Beranda simpel**: satu tombol besar Lanjut Main, target harian, streak/XP/koin ∞/hearts.
- **Adventure Map bawah-ke-atas**: jalur berkelok, node per pelajaran,
  checkpoint 👑 tiap akhir unit, level terkunci/sedang dikerjakan/selesai jelas.
- **Kurikulum 119 unit / 357 pelajaran** (sama persis dengan Muse), fondasi A1–A2 menuju B1 + pengenalan B2/C1 (penjelasan bahasa Indonesia,
  contoh + terjemahan, kosakata, latihan, tantangan unit), termasuk
  **bank kata 1.032 kata/frasa (1.012 unik)** (keluarga, makanan, rumah, sekolah,
  kerja, perjalanan, kesehatan, teknologi, bisnis, budaya, akademik, dll)
  yang dipakai pelajaran dan soal latihan. Cek level singkat untuk pengguna
  baru menentukan titik mulai; kesulitan adaptif mengikuti jawaban.
- **Belajar Verb** sebagai jalur sendiri: Level 1 verb dasar, Level 2
  verb 1/2/3 dan kapan dipakai (go → went → gone), Level 3 benar-vs-salah,
  daftar 28 verb dengan suara.
- **Latihan**: cepat, tantangan campuran, kuis verb, **Review Ingatan (SRS
  semua materi)**: materi benar maupun salah dijadwalkan ulang 1, 3, 7, 16,
  30, lalu 90 hari, dan di-review dengan mengingat aktif ketik/ucapkan
  tanpa pilihan jawaban.
- **Misi harian** sederhana (1 level, 10 soal, 3 kalimat bicara) dan
  **pencapaian** pribadi — hanya penyemangat diri sendiri, **tanpa liga/
  leaderboard/kompetisi antar pengguna**. Koin dan nyawa tetap ∞.
- **Pengingat belajar** opsional: jam diatur sendiri di Profil, bisa
  dimatikan kapan saja. Tanpa server, pengingat berbunyi saat aplikasi
  terbuka (banner Beranda + notifikasi bila diizinkan pengguna), bukan
  push saat aplikasi tertutup total.
- **Speaking Studio** 6 mode: percakapan sehari-hari, public speaking,
  pronunciation, free talk, debate, interpreter training. Mikrofon asli
  (Web Speech API) dengan cadangan ketik; skor dari kata yang dikenali,
  **bukan** penilaian fonetik/aksen.
- **Qori**: koreksi grammar + penjelasan Indonesia + versi natural.
- **Gemini paste-only**: cukup tempel API key, tanpa nama key/model.
  Format lama `AIza…` dan baru `AQ.…` didukung, model dideteksi otomatis
  dan diuji nyata (daftar model + generateContent), boleh simpan banyak
  key, error 401/403/404/429/500/503 dijelaskan penyebab + perbaikannya.
- **PWA**: bisa di-install di Chrome (manifest + ikon Qori semua ukuran +
  service worker); bar status mengikuti tema terang/gelap, splash + bar
  navigasi PWA terpasang memakai warna manifest gelap, materi dan progres
  tetap jalan offline setelah dibuka sekali online; AI butuh internet.
  Ikon/bar lama yang belum berganti: buka-tutup aplikasi sambil dicas +
  Wi-Fi; bila tetap lama, Export Progres dulu lalu pasang ulang PWA-nya.
- **Karakter Kamu cowok/cewek** (r10): dipilih di sambutan, bisa
  diganti kapan saja di Profil/Pengaturan, tersimpan bersama progres
  lokal, tampil di pelajaran, percakapan dua avatar, hasil, dan
  Profil. Pengguna lama tetap cowok sampai menggantinya sendiri.
- **Musik latar + Musik Sendiri**: backsound bawaan "Belajar Santai"
  (file loop kecil, dimuat lazy) atau lagu pilihan pengguna dari HP
  (MP3/Opus/AAC/M4A/OGG/WAV bila browser mendukung) di Profil >
  Pengaturan. Musik Sendiri disimpan hanya lokal di browser perangkat
  ini (IndexedDB) — tidak di-upload ke server/GitHub dan tidak ikut
  export progres/API key. Nama + ukuran tampil, file di atas 5 MB
  diperingatkan, bisa diganti/dihapus kembali ke lagu bawaan, file rusak
  jatuh ke lagu bawaan. Tombol Musik + volume sama, otomatis pelan saat
  suara belajar/mikrofon/AI bicara.

## Menjalankan lokal

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # tes logika inti
npm run typecheck
npm run build      # hasil di dist/
npm run preview    # http://localhost:4173
```

Butuh Node.js >= 20. Tidak ada file `.env` yang diperlukan
(lihat `.env.example`).

## Deploy

- **Vercel**: import repository ini; `vercel.json` sudah mengatur build
  Vite, output `dist`, rewrite SPA, dan header service worker/manifest.
  PWA installable membutuhkan HTTPS (Vercel menyediakannya).
- **Hosting statis lain**: unggah isi `dist/` ke server HTTPS mana pun.
- **GitHub Pages** (subpath): `npm run build -- --base=/english-quest/`.

## GitHub Actions

- `ci.yml`: setiap push ke `main`/PR — tes, typecheck, build, dan paket
  `english-quest-dist.zip` sebagai artifact yang bisa diunduh
  (artifact-nya zip berisi zip: ekstrak dua kali).
- `release.yml`: push tag `v*` (mis. `v1.0.0`) — build lalu lampirkan
  zip ke GitHub Release.

## Keamanan API key

- Key **tidak pernah** ada di kode sumber/repository.
- Key yang ditempel pengguna tersimpan hanya di localStorage browser
  perangkat itu dan dikirim lewat header `x-goog-api-key` ke endpoint
  resmi Google (`generativelanguage.googleapis.com`) saja.
- Karena aplikasi berjalan sepenuhnya di browser, siapa pun yang bisa
  membuka perangkat/browser itu secara teknis bisa melihat key tersimpan.
  Jangan pakai key yang sama untuk layanan berbayar sensitif; buat key
  khusus di [Google AI Studio](https://aistudio.google.com/app/apikey).
- Key dari proyek Google yang sama berbagi kuota yang sama.

## Struktur

```
src/App.tsx      UI: Beranda, Adventure Map, Latihan, Speaking Studio, Profil
src/curriculum.ts Kurikulum 115 unit/345 pelajaran (file asli Space Muse)
src/wordbank.ts  Bank kata 576 kata (file asli Space Muse)
src/api.ts       Adaptasi penyimpanan website: localStorage per browser
src/gemini.ts    Deteksi format key, model discovery, tes koneksi, diagnostik error
public/          manifest PWA + service worker (ikon dibuat scripts/)
scripts/         Pembuat ikon PWA dari kode
tests/           Tes otomatis logika inti
.github/         CI + Release workflows
vercel.json      Konfigurasi deploy Vercel
```

## Batasan jujur

- Mikrofon/TTS bergantung browser & perangkat; sebagian speech recognition
  butuh internet. Belum teruji di semua HP.
- 357 pelajaran mengantar ke pintu B1 (fondasi A1–A2 kuat), bukan jaminan
  mahir B2/C1 atau sertifikasi CEFR. Bank kata ~1.012 unik; menuju mahir
  masih butuh 3.000+ kata, listening/reading autentik, dan produksi bebas
  yang dinilai manusia/AI.
- Progres website hanya di Chrome ini dan hilang bila data browser
  dibersihkan/ganti perangkat. Gunakan **Profil > Pengaturan > Export
  Progres** untuk cadangan file dan Import untuk memulihkannya (file tidak
  berisi Gemini API key). Versi aplikasi terlihat di tempat yang sama.
