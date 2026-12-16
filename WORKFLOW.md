# Aturan Kerja Tetap — Belajar Bahasa Inggris

Satu nama di semua tempat: **Belajar Bahasa Inggris**
(Space Muse, repo private `notofpg/belajar-bahasa-inggris`, proyek Vercel
`belajar-bahasa-inggris`, website belajar-bahasa-inggris-app.vercel.app).
Belajar Public Speaking adalah aplikasi terpisah, dikerjakan di obrolannya sendiri.

## Cara kerja

1. **Laporkan dulu, baru kerjakan.** Rencana dilaporkan ke user, dikerjakan
   satu-satu dengan hati-hati setelah user setuju.
2. **Push hanya setelah user setuju.** Tidak ada push diam-diam. Push hanya
   file yang berubah, repo tetap private, tanpa force push / hapus branch.
3. **Error = rollback** ke titik aman terakhir yang terverifikasi
   (titik aman 2026-12-16: commit live `9bc293f`, backup
   `workspace/backups/belajar-bahasa-inggris-rollback-9bc293f-2026-12-16.tar.gz`).
   Perbarui titik aman ini setiap versi live terverifikasi.
4. **Satu sumber file.** File asli Muse Space `english-quest`
   (`client/src`) adalah sumbernya; Muse adalah preview, file yang sama
   di-push ke GitHub, Vercel menjadikannya website. Sinkronisasi memakai
   `node scripts/sync-from-muse.mjs` (dry-run dulu, `--apply` hanya setelah
   user setuju). Pengecualian yang tidak pernah ditimpa sinkronisasi:
   `.env`/secret dan runtime adapter standalone (`App.tsx`,
   `GeminiSettings.tsx`, `api.ts`, `main.tsx`, `theme.css`, `gemini.ts`,
   `vite-env.d.ts`) — progres website tersimpan per Chrome pengguna,
   HP baru mulai dari 0, tidak dicampur progres Muse/pengguna lain.
5. **Secret scan bersih** sebelum push. API key/token tidak pernah masuk
   repo; key Gemini hanya ditempel user di aplikasinya sendiri.
6. **Screenshot berdampingan** Muse vs website (HP 390px) sebelum klaim
   parity/sama. Audit teks saja tidak membuktikan tampilan sama.
7. **Cek HP asli adalah penentu.** Mikrofon, suara/TTS, key Gemini asli,
   install PWA, dan rasa simpel hanya terbukti di HP user. Jangan klaim
   bagus/selesai dari audit saja.

## Aturan produk yang tidak boleh dilanggar

- Tanpa rank/liga/leaderboard/kompetisi antar pengguna.
- Avatar karakter bernama + gelembung bicara di setiap layar belajar;
  percakapan dua avatar bergantian. Cast orisinal tetap: Qori, Nara,
  Bu Sari, Bu Ratna, Emma, Kamu.
- Beranda satu tombol utama yang jelas, ukuran pas jempol; tampilan simpel,
  tidak kebanyakan kotak; Belajar Verb mudah ditemukan; koin unlimited ∞,
  gamifikasi tidak pernah menghalangi belajar.
- Alur masuk: sambutan dulu, lalu cek level atau mulai dari nol; isi dan
  kesulitan beda tiap level; materi/latihan banyak dan tidak pelit, tanpa
  materi duplikat/kosong demi angka; penyebutan untuk tiap kata; latihan
  bicara dengan AI adalah tujuan akhir (bisa ngomong/komunikasi nyata,
  bukan sekadar XP).
- Suara ketuk lembut pendek dengan pengaturan on/off yang jelas.
- API key Gemini cukup tempel (format AIza dan AQ), deteksi model otomatis,
  tanpa batas jumlah key, error dijelaskan penyebab + perbaikannya.

## Urutan rilis

Perbaiki di Muse → screenshot berdampingan → sinkron dry-run → user setuju →
`--apply` → tes/typecheck/build + secret scan → push file berubah saja →
Vercel deploy otomatis → verifikasi URL live → catat titik aman baru →
user cek di HP asli.
