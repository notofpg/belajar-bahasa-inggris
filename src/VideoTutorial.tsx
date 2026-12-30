// Video Tutorial: kurasi video YouTube kreator sungguhan A1-C1,
// nyambung ke pelajaran jalur satu pintu. Ini video MILIK MEREKA —
// tidak diunduh, tidak di-reupload, tidak diklaim sendiri. Diputar
// lewat embed resmi YouTube LANGSUNG DI DALAM aplikasi: ketuk
// thumbnail -> pemutar dimuat di tempat yang sama dan langsung
// berputar (autoplay+playsinline), satu pemutar saja dalam satu
// waktu, musik latar dimatikan selama video jalan.
//
// Ringan internet (r36, permintaan pengguna): tidak ada unduhan
// video/thumbnail/pemutar di awal. Layar ini sendiri lazy dari
// Beranda. Thumbnail + Rangkuman Qori tiap video hidup di chunk
// detailnya sendiri (video-details/) dan baru dimuat saat kartunya
// mendekati layar atau tombol Rangkuman diketuk. Iframe YouTube
// baru dibuat sesudah thumbnail diketuk; tidak ada preconnect,
// prefetch, atau preload ke YouTube di mana pun. referrerPolicy
// strict-origin (bukan no-referrer): pemutar YouTube menolak jalan
// (error 153) bila asal halaman disembunyikan total.
//
// Audit r36 (2026-12-22): 11 video lama (10 A1 + 1 A2) dicek ulang
// satu per satu — oEmbed resmi YouTube (judul, kanal),
// playableInEmbed=true, durasi persis, deskripsi dibaca untuk
// topik+level — semuanya masih benar dan dipertahankan. Lubangnya:
// tidak ada B1-C1 dan topik rencana/perjalanan, pengalaman, opini,
// cerita, kerja, presentasi, diskusi, media kosong. Ditambah 17
// video terverifikasi yang sama (BBC Learning English, British
// Council, VOA): A2 x3, B1 x4, B2 x5, C1 x5. Sebelas di antaranya
// muncul sendiri di jalur satu pintu tepat di pelajarannya.
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { Mascot, SpeechRow } from "./Mascot";
import { pronounceGuide } from "./pronounce";
import { bestDeviceVoice, chunkForSpeech, duckMusic, notifySpeechEnded, notifySpeechStarted, speak, stopSpeaking } from "./speech";
import { VIDEO_DETAIL_LOADERS } from "./video-thumbs";
import type { RangkumanQori, VideoDetail, VideoLevel } from "./video-types";

export type { RangkumanQori, VideoLevel };

export interface VideoTutorialItem {
  id: string;
  judul: string;
  kanal: string;
  detik: number;
  bahasa: "Indonesia" | "Inggris pelan" | "Inggris";
  level: VideoLevel;
  topik: string;
  unit: string;
  kenapa: string;
  poin: [string, string, string];
  latihan: string;
  /** Latihan asli di aplikasi yang dibuka tombol sesudah menonton. */
  praktik: string;
  praktikLabel: string;
}

export const VIDEO_LEVEL = ["A1", "A2", "B1", "B2", "C1"] as const;

export const VIDEO_TOPIK = [
  "Kosakata Dasar",
  "Verb 1, 2, 3",
  "Percakapan Dasar",
  "Pengucapan",
  "Grammar Dasar",
  "Listening Pemula",
  "Rencana & Perjalanan",
  "Grammar Lanjutan",
  "Pengalaman & Opini",
  "Cerita & Listening",
  "Kerja & Presentasi",
  "Diskusi & Media",
] as const;

export const VIDEO_TUTORIAL: VideoTutorialItem[] = [
  {"id": "wgWIlZV1OII", "judul": "Phrases English Speakers Use Every Day", "kanal": "Learn English with Bob the Canadian", "detik": 628, "bahasa": "Inggris pelan", "level": "A1", "topik": "Kosakata Dasar", "unit": "Unit Salam & Perkenalan", "kenapa": "Bob bicara pelan dan jelas seperti guru sabar. Frasa utuh yang dipakai penutur asli tiap hari lebih berguna daripada kata lepas.", "poin": ["Frasa sehari-hari penutur asli, bukan bahasa buku", "Diucapkan pelan supaya bisa ditirukan", "Hafalkan sebagai satu bongkahan kalimat"], "latihan": "Tirukan 3 frasa favoritmu sampai lancar tanpa membaca, lalu pakai di Simulasi Percakapan.", "praktik": "conversation", "praktikLabel": "Simulasi percakapan"},
  {"id": "I_tRSrPru94", "judul": "How to introduce yourself: Easy English Conversations 💬 Episode 1", "kanal": "BBC Learning English", "detik": 157, "bahasa": "Inggris pelan", "level": "A1", "topik": "Percakapan Dasar", "unit": "Unit Salam & Perkenalan", "kenapa": "Cuma dua setengah menit dari BBC: apa yang benar-benar dikatakan penutur Inggris saat pertama bertemu. Pendek, asli, bisa diulang-ulang.", "poin": ["Salam dan tanya nama versi penutur asli", "Percakapan mudah dengan beberapa presenter BBC", "Ada worksheet gratis di situs BBC"], "latihan": "Jawab pertanyaan BBC-nya keras-keras: What's your name? Lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "_WVCYP6441g", "judul": "Percakapan Bahasa Inggris Sehari-hari || Ungkapan Bahasa Inggris yang Sering Digunakan", "kanal": "English Class by Tari", "detik": 620, "bahasa": "Indonesia", "level": "A1", "topik": "Percakapan Dasar", "unit": "Unit Salam & Perkenalan · Kota & Arah", "kenapa": "Dengar lalu tirukan ungkapan yang sering dipakai sehari-hari. Metodenya persis yang bikin mulut berani ngomong.", "poin": ["Ungkapan percakapan sehari-hari", "Latihan mendengarkan dan menirukan", "Yang sering dipakai, jadi mudah dihafal"], "latihan": "Putar ulang bagian favoritmu dan tirukan bersamaan (shadowing), lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "GpSvNpoq_js", "judul": "CARA MENGUCAPKAN/PRONUNCIATION BUNYI \"th\" DALAM BAHASA INGGRIS", "kanal": "MS S2's English", "detik": 175, "bahasa": "Indonesia", "level": "A1", "topik": "Pengucapan", "unit": "Unit Suara & Alfabet · Bunyi yang Sering Tertukar", "kenapa": "Bunyi th tidak ada di bahasa Indonesia, jadi think sering jadi tink dan thank jadi teng. Tiga menit bahasa Indonesia: th tipis dan th tebal, persis pelajaran Bunyi yang Sering Tertukar di peta.", "poin": ["Dua bunyi th: tipis (think, thank) dan tebal (this, mother)", "Posisi lidah di antara gigi, bukan di gusi", "Kenapa simbol bunyi di kamus menolong"], "latihan": "Ucapkan pelan di depan cermin: think, thank, three, lalu this, that, mother. Lanjut Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "0kNMry0iRIk", "judul": "3 RAHASIA PENGUCAPAN BAHASA INGGRIS", "kanal": "Aaron’s English", "detik": 194, "bahasa": "Indonesia", "level": "A1", "topik": "Pengucapan", "unit": "Semua unit · tombol suara tiap kata", "kenapa": "Tiga menit yang menenangkan: pengucapan itu susah untuk semua murid, dan Aaron kasih 3 rahasia plus cara penutur asli sebenarnya menilai aksenmu.", "poin": ["3 rahasia pengucapan yang baik", "Apa yang penutur asli pikirkan soal aksen", "Jelas lebih penting daripada terdengar bule"], "latihan": "Latihan Bicara 6 soal: ucapkan pelan dan jelas, jangan buru-buru.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "M7RWlZJSNKA", "judul": "Eps 1 - Belajar Grammar Bahasa Inggris untuk Pemula: to be untuk present simple 01", "kanal": "Ritueli Daeli", "detik": 429, "bahasa": "Indonesia", "level": "A1", "topik": "Grammar Dasar", "unit": "Unit Salam & Perkenalan · Keluarga & Rumah", "kenapa": "Kelas grammar dari nol, episode pertama: am/is/are. Ritueli mengajar pelan dan urut seperti guru sungguhan, ada kuisnya juga.", "poin": ["To be (am, is, are) untuk present simple", "Pasangan subjek yang benar", "Episode 1 dari kelas grammar berurutan"], "latihan": "Buat 5 kalimat I am / She is / They are tentang keluargamu, lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "pGkmRjXiKq4", "judul": "Pengertian dan Penggunaan Present Continuous Tense | TEATU with Mr Diaz - Kampung Inggris LC", "kanal": "Kampung Inggris LC - Language Center", "detik": 662, "bahasa": "Indonesia", "level": "A1", "topik": "Grammar Dasar", "unit": "Unit Rutinitas & Waktu · Sedang Apa?", "kenapa": "Tenses kedua yang kamu temui di peta, bukan enam belas sekaligus: sedang terjadi sekarang (I am learning). Mr Diaz Kampung Inggris LC menjelaskan pengertian dan pemakaiannya bahasa Indonesia.", "poin": ["Present continuous untuk yang sedang terjadi sekarang", "Rumusnya: am/is/are + verb-ing", "Beda dengan kebiasaan sehari-hari (simple present)"], "latihan": "Sebutkan 3 hal yang sedang terjadi di sekitarmu: I am sitting. She is cooking. Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "WR9_nsLyaEY", "judul": "Let's Learn English Lesson 1 - Welcome!", "kanal": "VOA Learning English", "detik": 230, "bahasa": "Inggris pelan", "level": "A1", "topik": "Listening Pemula", "unit": "Unit Salam & Perkenalan", "kenapa": "Serial pemula VOA yang memang dibuat untuk yang mulai dari nol: bicara sangat pelan, kata terbatas, cerita bersambung Anna.", "poin": ["Pelajaran 1: salam dan sambutan", "Bahasa Inggris pelan khusus pemula", "Cerita pendek yang gampang diikuti"], "latihan": "Tonton sekali tanpa subtitle, sekali dengan subtitle. Lalu Listening Lab.", "praktik": "listening", "praktikLabel": "Listening Lab"},
  {"id": "1-U7o9xjWQc", "judul": "Let's Learn English Lesson 2: Hello, I'm Anna!", "kanal": "VOA Learning English", "detik": 240, "bahasa": "Inggris pelan", "level": "A1", "topik": "Listening Pemula", "unit": "Unit Salam & Perkenalan", "kenapa": "Lanjutannya langsung: Anna memperkenalkan diri. Empat menit listening yang tidak membuat kuping menyerah.", "poin": ["Perkenalan diri dalam cerita", "Kalimat pendek diulang dengan jelas", "Kosakata salam yang sama dengan unit 1"], "latihan": "Tirukan kalimat Anna dengan namamu sendiri, lalu Listening Lab.", "praktik": "listening", "praktikLabel": "Listening Lab"},
  {"id": "bq6GBbh3uhU", "judul": "How to talk about your daily routine: Easy English Conversations 💬 Episode 4", "kanal": "BBC Learning English", "detik": 297, "bahasa": "Inggris pelan", "level": "A1", "topik": "Listening Pemula", "unit": "Unit Rutinitas & Waktu · Makanan & Minuman", "kenapa": "Presenter BBC cerita kegiatan dan sarapan mereka dengan verb dasar. Listening asli yang tetap mudah.", "poin": ["Verb dasar rutinitas harian", "Apa yang mereka makan saat sarapan", "Pertanyaan untuk kamu jawab sendiri"], "latihan": "Jawab: What do you do every day? What do you eat for breakfast? Lalu Listening Lab.", "praktik": "listening", "praktikLabel": "Listening Lab"},
  {"id": "fN0K-wrGIlk", "judul": "Cara TERMUDAH Ngerti Verb 1, 2, 3, dan Verb ING - Basic English #9|  Belajar sama Bule", "kanal": "Belajar sama Bule", "detik": 376, "bahasa": "Indonesia", "level": "A2", "topik": "Verb 1, 2, 3", "unit": "Belajar Verb · Unit Kemarin & Masa Lalu", "kenapa": "Mulai dari sini: cuma 6 menit, dijelaskan bahasa Indonesia santai tanpa grammar mumet, persis untuk yang sering ketuker verb 1/2/3.", "poin": ["Verb 1 dipakai kapan", "Kenapa verb 2 itu masa lalu, dan verb 3 sebenarnya buat apa", "Kapan harus pakai verb + ING"], "latihan": "Langsung buktikan: kuis Verb 1, 2, 3 di aplikasi ini, 8 soal saja.", "praktik": "verb-bentuk", "praktikLabel": "Kuis Verb 1, 2, 3"},
  {"id": "jcAX1RtKq3U", "judul": "Talking about the future - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 366, "bahasa": "Inggris", "level": "A2", "topik": "Rencana & Perjalanan", "unit": "Tahap 2 · Besok Saya Akan... (u6l1)", "kenapa": "Empat cara bicara masa depan dalam enam menit BBC: will untuk keputusan spontan, going to untuk rencana, might untuk mungkin, be likely to untuk kemungkinan besar.", "poin": ["Will: keputusan dan janji saat bicara", "Going to: rencana yang sudah ada", "Might vs be likely to: mungkin vs kemungkinan besar"], "latihan": "Sebutkan rencana besokmu dengan going to, lalu satu kemungkinan dengan might. Lanjut Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "JgB6-RWnV9M", "judul": "Talking about travel: 🚴🚗🚆 Real Easy English", "kanal": "BBC Learning English", "detik": 302, "bahasa": "Inggris pelan", "level": "A2", "topik": "Rencana & Perjalanan", "unit": "Tahap 2 · Naik Kendaraan (u16l1)", "kenapa": "Presenter BBC bercerita perjalanan mereka dengan kalimat sederhana. Persis bekal untuk cerita berangkat kerja dan bepergian.", "poin": ["How do you travel to work?", "By bus / by train / on foot", "It takes … untuk lama perjalanan"], "latihan": "Jawab keras-keras: How do you travel? Berapa lama perjalananmu? Lalu Listening Lab.", "praktik": "listening", "praktikLabel": "Listening Lab"},
  {"id": "FAhpT7BH7GE", "judul": "Comparatives and superlatives - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 368, "bahasa": "Inggris", "level": "A2", "topik": "Grammar Lanjutan", "unit": "Tahap 2 · Lebih Besar, Paling Besar (u7l3)", "kenapa": "Lebih dan paling dijelaskan BBC dengan kuis di akhir, termasuk keluarga tidak beraturan good-better-best yang wajib hafal.", "poin": ["Bigger than untuk dua hal", "The biggest untuk yang paling", "Good → better → best"], "latihan": "Bandingkan tiga benda di sekitarmu: bigger, the biggest. Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "o-GWYDA4IQY", "judul": "Present perfect with 'ever' and 'never' - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 368, "bahasa": "Inggris", "level": "B1", "topik": "Pengalaman & Opini", "unit": "Tahap 3 · Pernahkah Kamu...? (u8l1)", "kenapa": "Pintu masuk B1: bertanya pengalaman seumur hidup dengan have you ever, dan menjawab belum pernah dengan never.", "poin": ["Have/has + verb 3", "Ever di pertanyaan pengalaman", "Never di kalimat berita"], "latihan": "Tanya dirimu keras-keras: Have I ever flown? Jawab dengan never atau twice. Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "jLFz5rzzEJE", "judul": "Speaking skills practice: Different opinions (Intermediate B1)", "kanal": "British Council | LearnEnglish Teens", "detik": 323, "bahasa": "Inggris", "level": "B1", "topik": "Pengalaman & Opini", "unit": "Tahap 3 · Menurut Saya... (u9l1)", "kenapa": "British Council melabelinya sendiri Intermediate B1: menyampaikan pendapat berbeda dengan sopan, lengkap dengan alasan.", "poin": ["I think / In my opinion", "I agree because …", "I see your point, but …"], "latihan": "Sampaikan pendapatmu tentang belajar online: pendapat, alasan, penutup. Lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "uTB5I8V9Eog", "judul": "Past simple and past continuous - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 378, "bahasa": "Inggris", "level": "B1", "topik": "Cerita & Listening", "unit": "Tahap 3 · Sedang Terjadi Saat Itu (u17l3)", "kenapa": "Kunci bercerita hidup: latar yang sedang berjalan bertemu kejadian yang memotongnya. BBC membedakannya dengan jelas.", "poin": ["Past simple: kejadian selesai", "Was/were + verb-ing: latar", "I was cooking when the phone rang"], "latihan": "Ceritakan satu kejadian kemarin dengan latar: I was … when … Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "4XaAE5NRHVM", "judul": "Let's Learn English - Level 2 - Lesson 1: Budget Cuts", "kanal": "VOA Learning English", "detik": 300, "bahasa": "Inggris pelan", "level": "B1", "topik": "Cerita & Listening", "unit": "Tahap 3 · Kerja B1 (b-kerja-b1-1l1)", "kenapa": "Naik kelas dari VOA Level 1: cerita kantor Anna dengan kalimat lebih panjang, rumor anggaran, dan kata kerja dunia kerja.", "poin": ["Cerita bersambung Level 2", "Budget cuts dan rumor kantor", "Get fired: dipecat"], "latihan": "Tonton sekali tanpa subtitle, sekali dengan subtitle. Ceritakan kembali siapa yang cemas dan kenapa. Lalu Listening Lab.", "praktik": "listening", "praktikLabel": "Listening Lab"},
  {"id": "0bHeJbPkAHA", "judul": "The second conditional - Grammar: Conditionals with Georgie", "kanal": "BBC Learning English", "detik": 186, "bahasa": "Inggris", "level": "B2", "topik": "Grammar Lanjutan", "unit": "Tahap 4 · Seandainya Saya Kaya (u11l1)", "kenapa": "Tiga menit Georgie BBC: membayangkan yang kecil kemungkinannya, plus rumus saran If I were you yang dipakai seumur hidup.", "poin": ["If + verb 2, would + verb 1", "Andaian, bukan masa lalu", "If I were you untuk saran"], "latihan": "Buat tiga kalimat seandainya tentang hidupmu, lalu satu saran If I were you. Lanjut Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "L-wTVCByxzk", "judul": "How to use reported speech - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 368, "bahasa": "Inggris", "level": "B2", "topik": "Grammar Lanjutan", "unit": "Tahap 4 · Kata Orang... (u11l3)", "kenapa": "Menyampaikan ucapan orang lain tanpa mengutip persis: tense mundur selangkah, kata ganti menyesuaikan, say vs tell.", "poin": ["Is → was, will → would", "Kata ganti mengikuti pembicara", "Said that vs told me that"], "latihan": "Sampaikan tiga ucapan orang di sekitarmu hari ini dengan reported speech. Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "38QqDrckyxM", "judul": "How to use the active and passive voice - 6 Minute Grammar", "kanal": "BBC Learning English", "detik": 370, "bahasa": "Inggris", "level": "B2", "topik": "Grammar Lanjutan", "unit": "Tahap 4 · Dunia Digital & ulangan pasif (u12l3)", "kenapa": "Pasif adalah bahasa berita, proses, dan tulisan resmi. BBC menunjukkan kapan pelaku ditonjolkan dan kapan hasil yang penting.", "poin": ["Aktif: pelaku di depan", "Pasif: be + verb 3", "My wallet was stolen"], "latihan": "Ubah tiga kalimat aktif tentang benda di rumahmu menjadi pasif. Lalu Grammar Training.", "praktik": "grammar", "praktikLabel": "Latihan grammar"},
  {"id": "aO3Det4ir8U", "judul": "Writing an email – 18 – English at Work has the words for perfect emails", "kanal": "BBC Learning English", "detik": 244, "bahasa": "Inggris", "level": "B2", "topik": "Kerja & Presentasi", "unit": "Tahap 4 · Email Sopan (u12l2)", "kenapa": "Anna belajar bahasa chat tidak pantas untuk email kerja. Empat menit yang menyelamatkan kesan profesionalmu.", "poin": ["Dear … untuk sapaan resmi", "I am writing about …", "Kind regards untuk penutup"], "latihan": "Tulis email pendek lima kalimat: sapaan, maksud, permintaan, penutup. Lalu Writing Practice.", "praktik": "writing", "praktikLabel": "Latihan menulis"},
  {"id": "1afHeCHquf0", "judul": "Opening a presentation – 12 – English at Work helps you start the right way", "kanal": "BBC Learning English", "detik": 238, "bahasa": "Inggris", "level": "B2", "topik": "Kerja & Presentasi", "unit": "Tahap 4 · Membuka Presentasi (u18l1)", "kenapa": "Anna membuka presentasi produk di depan klien: sapa, peta jalan first-then-finally, dan tetap tenang saat terganggu.", "poin": ["Today I am going to …", "First … Then … Finally …", "Tenang saat ada gangguan"], "latihan": "Buka presentasi satu menit tentang pekerjaan atau hobimu dengan peta jalan. Lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "KMoepo9Uxv4", "judul": "🤐 Stop Saying... Are English phrasal verbs ever formal?", "kanal": "BBC Learning English", "detik": 231, "bahasa": "Inggris", "level": "C1", "topik": "Diskusi & Media", "unit": "Tahap 5 · Phrasal Verbs (u13l1)", "kenapa": "Nuansa C1: phrasal verb tidak selalu santai. Memilih put off atau postpone menunjukkan kamu menguasai nada, bukan cuma arti.", "poin": ["Phrasal verb bisa netral", "Put off → postpone (resmi)", "Pilih nada sesuai pendengar"], "latihan": "Ubah tiga kalimat santai menjadi resmi dengan kata tunggal. Lalu latihan kosakata.", "praktik": "vocabulary", "praktikLabel": "Latihan kosakata"},
  {"id": "oeoQU26Lx0A", "judul": "Is it OK to disagree? ⏲️ 6 Minute English", "kanal": "BBC Learning English", "detik": 376, "bahasa": "Inggris", "level": "C1", "topik": "Diskusi & Media", "unit": "Tahap 5 · Opini Bernuansa & Menyela (u20l1-u20l2)", "kenapa": "Diskusi BBC kecepatan asli tentang tidak setuju dengan sehat: dengarkan, tanggapi ide, cari titik temu. Listening dan sikap sekaligus.", "poin": ["Tidak setuju itu wajar", "Serang ide, bukan orangnya", "We both want the same result"], "latihan": "Tanggapi satu pendapat yang tidak kamu setujui dengan tenang, tiga kalimat. Lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
  {"id": "69o1qyxZBuw", "judul": "How to talk about conspiracy theories - 6 Minute English", "kanal": "BBC Learning English", "detik": 381, "bahasa": "Inggris", "level": "C1", "topik": "Diskusi & Media", "unit": "Tahap 5 · Cek Fakta (u22l1)", "kenapa": "BBC membahas misinformasi dan cara menanggapinya dengan bukti. Persis keterampilan cek fakta di pelajaranmu, dalam bahasa Inggris asli.", "poin": ["Klaim besar butuh bukti besar", "Periksa sumber dan tanggal", "Tanggapi dengan tenang"], "latihan": "Ambil satu kabar viral, periksa sumbernya, ceritakan hasilnya. Lalu Reading Corner.", "praktik": "reading", "praktikLabel": "Reading Corner"},
  {"id": "-HZrTUNJKCs", "judul": "Negotiating - 30 - English at Work negotiates the best deal", "kanal": "BBC Learning English", "detik": 277, "bahasa": "Inggris", "level": "C1", "topik": "Kerja & Presentasi", "unit": "Tahap 5 · Negosiasi Lanjut (u21l3)", "kenapa": "Klien bilang terlalu mahal, Anna belajar tidak menyerah: jelaskan nilai, tawarkan jalan tengah, tutup dengan kesepakatan.", "poin": ["Jangan menyerah terlalu cepat", "Jelaskan nilai, bukan cuma harga", "If you order more, we can offer …"], "latihan": "Mainkan negosiasi harga dua peran keras-keras. Lalu Simulasi Percakapan.", "praktik": "conversation", "praktikLabel": "Simulasi percakapan"},
  {"id": "mV_CEIroJs8", "judul": "👄 Tim's pronunciation workshop: Consonant - vowel linking", "kanal": "BBC Learning English", "detik": 161, "bahasa": "Inggris", "level": "C1", "topik": "Pengucapan", "unit": "Tahap 5 · Bicara Mahir (u20l1)", "kenapa": "Rahasia kenapa penutur asli terdengar cepat: bunyi kata menyambung. Tim BBC melatih linking konsonan ke vokal dalam tiga menit.", "poin": ["Kata menyambung seperti aliran", "Pick it up → pi-ki-tup", "Kuping menangkap pola sambungan"], "latihan": "Ucapkan pick it up, turn it off, check it out sebagai aliran. Lalu Latihan Bicara.", "praktik": "speaking", "praktikLabel": "Latihan bicara"},
];

const durasi = (d: number) =>
  d >= 3600
    ? `${Math.floor(d / 3600)} jam ${Math.round((d % 3600) / 60)} mnt`
    : `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

function KartuVideo({
  v, urutan, aktif, detail, detailGagal, rangkumanMemuat, onButuhDetail, onPutar, onBenarDiputar, onTutup, onPraktik, onRangkuman,
}: {
  v: VideoTutorialItem;
  /** Posisi dalam kelompoknya: 1 = tonton ini dulu. */
  urutan: number;
  aktif: boolean;
  /** Thumbnail+rangkuman, baru ada sesudah chunk detail dimuat. */
  detail?: VideoDetail;
  detailGagal?: boolean;
  rangkumanMemuat?: boolean;
  onButuhDetail: () => void;
  onPutar: () => void;
  /** Pemutar benar-benar berputar (bukan sekadar diketuk/dimuat). */
  onBenarDiputar: () => void;
  onTutup: () => void;
  onPraktik: (id: string) => void;
  onRangkuman: () => void;
}) {
  const kartuRef = useRef<HTMLElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const benarDiputarRef = useRef(onBenarDiputar);
  benarDiputarRef.current = onBenarDiputar;
  // r63: tombol selesai hanya aktif sesudah pemutar BENAR-BENAR
  // berputar. Ketuk gambar saat memuat tidak cukup: kami dengarkan
  // peristiwa state resmi pemutar YouTube (enablejsapi) dan hanya
  // state "playing" (1) yang mengaktifkan tombol selesai.
  useEffect(() => {
    if (!aktif) return undefined;
    const dengar = (e: MessageEvent) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.event === "onStateChange" && data?.info === 1) {
          benarDiputarRef.current();
        }
        if (data?.event === "infoDelivery" && data?.info?.playerState === 1) {
          benarDiputarRef.current();
        }
      } catch { /* pesan bukan dari pemutar: abaikan */ }
    };
    window.addEventListener("message", dengar);
    return () => window.removeEventListener("message", dengar);
  }, [aktif]);
  const butuhRef = useRef(onButuhDetail);
  butuhRef.current = onButuhDetail;

  // Thumbnail hanya dimuat saat kartu mendekati layar (240px
  // sebelumnya), bukan semua sekaligus saat layar Video dibuka.
  // Kartu yang tidak pernah digeser ke sana tidak mengunduh apa pun.
  useEffect(() => {
    if (detail) return;
    const el = kartuRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      butuhRef.current();
      return;
    }
    const pengamat = new IntersectionObserver(
      (entri) => {
        if (entri.some((e) => e.isIntersecting)) {
          pengamat.disconnect();
          butuhRef.current();
        }
      },
      { rootMargin: "240px 0px" },
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [detail]);

  // Diputar di tempat: autoplay supaya satu ketukan langsung jalan,
  // playsinline supaya tidak dilempar ke aplikasi/layar lain di HP,
  // subtitle dinyalakan untuk video bahasa Inggris.
  // r85 temuan vision r84 (subtitle BBC masih Indonesia): hl=id
  // membuat pemutar memilih trek subtitle Indonesia walau
  // cc_lang_pref=en. Video bahasa Inggris sekarang hl=en +
  // cc_lang_pref=en, dan sesudah pemutar siap trek captions
  // diperintah eksplisit ke bahasa Inggris lewat JS API resmi.
  const sumber = `https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&hl=${v.bahasa !== "Indonesia" ? "en" : "id"}&enablejsapi=1${v.bahasa !== "Indonesia" ? "&cc_load_policy=1&cc_lang_pref=en" : ""}`;
  const paksaSubtitleInggris = () => {
    if (v.bahasa === "Indonesia") return;
    const jendela = iframeRef.current?.contentWindow;
    if (!jendela) return;
    for (const pesan of [
      { event: "command", func: "loadModule", args: ["captions"] },
      { event: "command", func: "setOption", args: ["captions", "track", { languageCode: "en" }] },
    ]) {
      jendela.postMessage(JSON.stringify(pesan), "https://www.youtube.com");
    }
  };
  return (
    <article ref={kartuRef} className="eq-card overflow-hidden">
      <div className="relative w-full" style={{ aspectRatio: "16/9", background: "#1d2b16" }}>
        {aktif ? (
          <>
            <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-extrabold text-white/85">
              Memuat pemutar… butuh internet ya.
            </p>
            {/* Embed resmi TANPA atribut sandbox dan TANPA lazy:
                pemutar YouTube menolak jalan di iframe sandboxed, dan
                iframe ini hanya dibuat sesudah diketuk, jadi lazy
                cuma menunda. Di website, CSP wajib mengizinkan
                frame-src https://www.youtube.com (dulu tidak ada —
                itu sebabnya semua video gagal dibuka). */}
            <iframe
              ref={iframeRef}
              className="absolute inset-0 h-full w-full"
              title={v.judul}
              src={sumber}
              onLoad={() => {
                iframeRef.current?.contentWindow?.postMessage(
                  JSON.stringify({ event: "listening", id: v.id }),
                  "https://www.youtube.com");
                // Trek captions baru ada sesudah modulnya dimuat;
                // perintah diulang beberapa kali di awal putar.
                paksaSubtitleInggris();
                window.setTimeout(paksaSubtitleInggris, 1200);
                window.setTimeout(paksaSubtitleInggris, 3000);
              }}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </>
        ) : (
          <button
            type="button"
            className="absolute inset-0 h-full w-full"
            aria-label={`Tonton di sini: ${v.judul} dari ${v.kanal}, level ${v.level}, ${durasi(v.detik)}`}
            onClick={onPutar}
          >
            {detail ? (
              <img
                src={detail.thumb}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <span aria-hidden="true" className="absolute inset-x-0 top-0 flex flex-col items-center gap-0.5 px-6 pt-3 text-center text-white">
                <span className="font-display text-2xl font-bold">{v.level}</span>
                <span className="text-sm font-bold text-white/85">{v.topik}</span>
                <span className="text-xs font-bold text-white/70">
                  {detailGagal ? "Gambar belum termuat — ketuk untuk memutar" : "Gambar dimuat saat dibutuhkan…"}
                </span>
              </span>
            )}
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff4b4b] pl-1 text-white shadow-lg" style={{ boxShadow: "0 4px 0 #d33131" }}>
                <Play size={30} fill="currentColor" />
              </span>
            </span>
            <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-black text-white">{durasi(v.detik)}</span>
            <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-black text-white">{v.level} · {v.bahasa}</span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-4 py-3">
        <h3 className="font-display text-[17px] font-bold leading-tight">{v.judul}</h3>
        <p className="text-xs font-black uppercase tracking-wide text-[var(--accent-dark)]">
          {v.kanal} · {durasi(v.detik)}
        </p>
        <p className="text-xs font-bold text-[var(--dim)]">
          <span className="mr-1.5 rounded-md bg-[var(--surface2)] px-1.5 py-0.5 font-black text-[var(--accent-dark)]">
            {urutan === 1 ? "Tonton dulu" : `Urutan ke-${urutan}`}
          </span>
          Level {v.level} · {v.topik} · Nyambung ke: {v.unit}
        </p>
        {aktif && (
          <button
            type="button"
            onClick={onTutup}
            className="btn3d mt-1 flex items-center gap-1.5 self-start rounded-2xl bg-[var(--surface2)] px-3.5 py-2 font-display text-sm font-bold"
            style={{ "--btn-shadow": "var(--border)" } as React.CSSProperties}
          >
            <X size={16} /> Tutup pemutar
          </button>
        )}
        <button
          type="button"
          data-sound="primary"
          disabled={rangkumanMemuat}
          onClick={onRangkuman}
          aria-label={`Rangkuman Qori bahasa Indonesia untuk ${v.judul}`}
          className="btn3d mt-1 flex min-h-12 w-full items-center gap-2.5 rounded-2xl bg-[var(--blue)] px-3.5 py-2 text-left text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          <Mascot size={38} mood="encourage" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-display text-[15.5px] font-bold">
              {rangkumanMemuat
                ? "Sebentar, rangkumannya dimuat…"
                : v.bahasa !== "Indonesia"
                  ? "Belum paham bahasa Inggrisnya? Rangkuman Qori dulu"
                  : "Rangkuman Qori ±2 menit"}
            </span>
            <span className="block text-xs font-bold text-white/90">Papan animasi + narasi Indonesia ±2 menit, kata kunci, tirukan, latihan kecil — baru video aslinya.</span>
          </span>
          <Play size={20} fill="currentColor" className="shrink-0" />
        </button>
        {detailGagal && !detail && (
          <p className="text-xs font-bold text-[var(--dim)]">
            Gambar dan rangkuman belum termuat (internet lambat?). Video aslinya tetap bisa diketuk untuk diputar.
          </p>
        )}
        <p className="text-sm font-semibold leading-snug"><strong>Kenapa Qori memilihnya:</strong> {v.kenapa}</p>
        <ul className="flex flex-col gap-0.5">
          {v.poin.map((p) => (
            <li key={p} className="flex gap-2 text-sm font-semibold">
              <span aria-hidden="true" className="text-[var(--accent-dark)]">●</span>{p}
            </li>
          ))}
        </ul>
        <p className="text-sm font-semibold text-[var(--dim)]"><strong>Sesudah nonton:</strong> {v.latihan}</p>
        <button
          type="button"
          data-sound="primary"
          onClick={() => onPraktik(v.praktik)}
          aria-label={`Latihan sesudah menonton ${v.judul}: ${v.praktikLabel}`}
          className="btn3d mt-1.5 flex h-11 items-center justify-center gap-2 self-start rounded-2xl bg-[var(--accent)] px-4 font-display font-bold text-white"
        >
          <Play size={18} fill="currentColor" /> {v.praktikLabel}
        </button>
        {v.bahasa !== "Indonesia" && (
          <p className="text-xs font-bold text-[var(--dim)]">
            {v.bahasa === "Inggris pelan"
              ? "Bahasa Inggris pelan — subtitle Inggris kunyalakan sendiri bila tersedia (bagus untuk baca sambil dengar). Subtitle Indonesia hanya ada bila kanal videonya menyediakannya — ganti lewat tombol CC di pemutar bila ada."
              : "Bahasa Inggris kecepatan asli — subtitle Inggris kunyalakan sendiri bila tersedia; subtitle Indonesia hanya bila kanal videonya menyediakannya (ganti lewat tombol CC bila ada). Dengarkan dulu, lalu ulangi dengan Rangkuman Qori bila ada yang terlewat."}
          </p>
        )}
        <p className="text-xs font-bold text-[var(--dim)]">
          Video milik {v.kanal}, diputar di sini lewat pemutar resmi YouTube — kamu tidak perlu pindah aplikasi.{" "}
          <a className="underline" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
            Sumbernya
          </a>{" "}hanya cadangan bila pemutar tidak jalan.
        </p>
      </div>
    </article>
  );
}

/**
 * r101 P0 search One Minute (audit vision r100): pencarian dulu
 * substring utuh, jadi "One Minute" (nama seri BBC yang
 * diingat pemula; katalognya "6 Minute English/Grammar"),
 * "1 minute", dan "BBC grammar" semuanya nol hasil jalan
 * buntu. Sekarang per kata (semua kata harus cocok) dengan
 * sinonim Indonesia-Inggris, dan frasa "one/1/satu minute/menit"
 * diarahkan ke seri Minute BBC yang memang ada di katalog.
 */
const SINONIM_CARI: Record<string, string[]> = {
  menit: ["minute"],
  minute: ["minute"],
  minutes: ["minute"],
  inggris: ["english"],
  english: ["english"],
  pengucapan: ["pronunciation"],
  pronunciation: ["pronunciation"],
  mendengarkan: ["listening"],
  dengar: ["listening"],
  listening: ["listening"],
  tata: ["grammar"],
  bahasa: ["english", "grammar"],
  enam: ["6"],
  six: ["6"],
};

export function cariVideo(
  daftar: readonly VideoTutorialItem[], query: string,
): VideoTutorialItem[] {
  const bersih = query.trim().toLowerCase()
    .replace(/\b(one|1|satu)\s+(minute|minutes|menit)\b/g, "minute");
  const kata = bersih.split(/[^a-z0-9]+/).filter(Boolean);
  if (kata.length === 0) return [...daftar];
  const cocok = daftar.filter((v) => {
    const haystack = `${v.judul} ${v.kanal} ${v.topik} ${v.level} ${v.unit} ${v.kenapa} ${v.poin.join(" ")} ${v.latihan}`
      .toLowerCase();
    return kata.every((k) => {
      const pilihan = SINONIM_CARI[k] ?? [k];
      return pilihan.some((p) => haystack.includes(p));
    });
  });
  // Relevansi: kata yang cocok di judul/kanal di atas yang hanya
  // cocok di rangkuman ("6 Minute English" -> seri English dulu,
  // bukan 6 Minute Grammar yang rangkumannya menyebut English).
  const skor = (v: VideoTutorialItem): number => {
    const judul = v.judul.toLowerCase();
    const kanalTopik = `${v.kanal} ${v.topik}`.toLowerCase();
    return kata.reduce((total, k) => {
      const pilihan = SINONIM_CARI[k] ?? [k];
      if (pilihan.some((p) => judul.includes(p))) return total + 3;
      if (pilihan.some((p) => kanalTopik.includes(p))) return total + 2;
      return total + 1;
    }, 0);
  };
  return cocok
    .map((v, at) => ({ v, at, s: skor(v) }))
    .sort((a, b) => b.s - a.s || a.at - b.at)
    .map(({ v }) => v);
}

export function VideoTutorial({
  onClose, onPraktik, onPlayingChange, focusVideoId, onTeacherDone, initialLevel, initialSearch,
}: {
  onClose: () => void;
  onPraktik: (id: string) => void;
  musicOn: boolean;
  musicVolume: number;
  /** Video sedang berputar: waktu nonton dihitung target harian. */
  onPlayingChange?: (playing: boolean) => void;
  /** Jalur satu pintu: tampilkan satu video ini saja, tanpa memilih-milih. */
  focusVideoId?: string;
  onTeacherDone?: (mode: "ditonton" | "lewati-menirukan" | "belum-ditonton") => void;
  /** Level pelajaranmu sekarang: katalog dibuka di level itu. */
  initialLevel?: string;
  /** r98: pencarian awal dari Perpustakaan (mis. "BBC"). */
  initialSearch?: string;
}) {
  const levelAwal = (VIDEO_LEVEL as readonly string[]).includes(initialLevel ?? "")
    ? (initialLevel as VideoLevel)
    : "A1";
  const [level, setLevel] = useState<string>(levelAwal);
  const [pilih, setPilih] = useState<string>("semua");
  // r85 temuan vision r84 (BBC search 0): katalog tidak punya
  // pencarian, jadi mencari "BBC" tidak menemukan apa-apa.
  const [cari, setCari] = useState(initialSearch ?? "");
  const [diputar, setDiputar] = useState<string | null>(null); // satu pemutar saja, HP tetap ringan
  const [rangkuman, setRangkuman] = useState<string | null>(null); // Rangkuman Qori (r20)
  const [details, setDetails] = useState<Record<string, VideoDetail>>({});
  const [detailGagal, setDetailGagal] = useState<Record<string, boolean>>({});
  const [rangkumanMemuat, setRangkumanMemuat] = useState<string | null>(null);
  const [pernahDiputar, setPernahDiputar] = useState<Record<string, boolean>>({});
  // r88 P0 HP lemah: katalog video tidak dirender utuh
  // sekaligus (kartu + thumbnail + pengamat tiap kartu).
  // Awalnya 8 kartu; sisanya tampil per ketukan tombol di
  // bawah daftar. Cari/saring level/topik tetap melintasi
  // semua video dan mengulang batasnya.
  const [batasKartu, setBatasKartu] = useState(8);
  useEffect(() => { setBatasKartu(8); }, [level, pilih, cari]);
  useEffect(() => {
    if (focusVideoId) void muatDetail(focusVideoId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusVideoId]);
  const detailJanjiRef = useRef<Record<string, Promise<VideoDetail | null>>>({});

  // Detail satu video (thumbnail + rangkuman) dimuat sekali, hanya
  // saat kartunya mendekati layar atau Rangkumannya diketuk.
  const muatDetail = (id: string): Promise<VideoDetail | null> => {
    const janjiLama = detailJanjiRef.current[id];
    if (janjiLama) return janjiLama;
    const pemuat = VIDEO_DETAIL_LOADERS[id];
    if (!pemuat) return Promise.resolve(null);
    const janji = pemuat()
      .then((detail) => {
        setDetails((d) => ({ ...d, [id]: detail }));
        setDetailGagal((g) => ({ ...g, [id]: false }));
        return detail;
      })
      .catch(() => {
        // Gagal muat bukan jalan buntu: kartu tetap bisa diputar,
        // dan ketukan berikutnya mencoba lagi.
        delete detailJanjiRef.current[id];
        setDetailGagal((g) => ({ ...g, [id]: true }));
        return null;
      });
    detailJanjiRef.current[id] = janji;
    return janji;
  };

  const bukaRangkuman = (id: string) => {
    setDiputar(null);
    if (details[id]) {
      setRangkuman(id);
      return;
    }
    setRangkumanMemuat(id);
    void muatDetail(id).then((detail) => {
      setRangkumanMemuat((m) => (m === id ? null : m));
      if (detail) setRangkuman(id);
    });
  };

  // r88: video jalan = musik latar di-duck (pelan sekali),
  // bukan dimatikan lalu dinyalakan lagi — menyalakan lagi
  // memicu decode ulang file lagu di HP lemah. Pengaturan
  // musik pengguna tidak diubah; pemutar ditutup / layar
  // ditinggalkan = volume kembali seperti semula.
  useEffect(() => {
    if (diputar) {
      stopSpeaking();
      duckMusic(true);
    } else {
      duckMusic(false);
    }
    onPlayingChange?.(Boolean(diputar || rangkuman));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diputar, rangkuman]);
  useEffect(() => () => {
    onPlayingChange?.(false);
    duckMusic(false);
  }, []);

  const fokus = focusVideoId ? VIDEO_TUTORIAL.filter((v) => v.id === focusVideoId) : null;
  // Pencarian melintasi semua level: "BBC" menemukan semua video
  // BBC Learning English walau katalog sedang dibuka di level A1.
  const kataCari = cari.trim().toLowerCase();
  // r94: isi rangkuman (kenapa/poin/latihan) ikut dicari.
  // r101: per kata + sinonim (cariVideo), "One Minute" ketemu.
  const hasilCari = kataCari ? cariVideo(VIDEO_TUTORIAL, kataCari) : null;
  const selevel = hasilCari ?? (level === "semua"
    ? VIDEO_TUTORIAL
    : VIDEO_TUTORIAL.filter((v) => v.level === level));
  const topikAda = VIDEO_TOPIK.filter((t) => selevel.some((v) => v.topik === t));
  // r58: video pendek sebelum video 10 menit — di dalam tiap topik
  // urut dari yang paling pendek, dan kelompok topiknya pun dibuka
  // oleh video terpendeknya, supaya pemula tidak disambut video
  // 10 menit duluan. Video langkah ini (fokus) tidak diubah.
  const pendekDulu = (daftar: VideoTutorialItem[]) =>
    [...daftar].sort((a, b) => a.detik - b.detik);
  const kelompok = fokus && fokus.length > 0
    ? [{ topik: "Video langkah ini", daftar: fokus }]
    : pilih === "semua" || !topikAda.includes(pilih as (typeof VIDEO_TOPIK)[number])
    ? topikAda
        .map((t) => ({ topik: t as string, daftar: pendekDulu(selevel.filter((v) => v.topik === t)) }))
        .sort((a, b) => (a.daftar[0]?.detik ?? 0) - (b.daftar[0]?.detik ?? 0))
    : [{ topik: pilih, daftar: pendekDulu(selevel.filter((v) => v.topik === pilih)) }];

  return (
    <div className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      {/* r88 overlay inert: rangkuman terbuka = daftar di
          belakangnya tidak bisa diketuk/difokus. */}
      <div className="pt-safe" inert={Boolean(rangkuman)}>
        <div className="mx-auto w-full max-w-xl px-4 pb-32 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">Video Tutorial</h2>
          <p className="font-semibold text-[var(--dim)]">
            {VIDEO_TUTORIAL.length} video pilihan dari guru sungguhan, level A1 sampai C1, nyambung ke pelajaranmu.
          </p>

          {!cari.trim() && (
          <div className="mt-4">
            <SpeechRow guide="qori" mood="encourage" size={56}>
              <p className="font-semibold leading-snug">
                Ini video <strong>milik kreatornya</strong> — BBC, British Council, VOA, Kampung Inggris, dan kawan-kawan —
                tapi <strong>diputar langsung di sini</strong>. Ketuk gambarnya, videonya jalan di tempat itu juga,
                tidak usah pindah ke YouTube. Gambar dan pemutarnya baru dimuat saat dibutuhkan atau diketuk,
                jadi internetmu tidak dibebani di awal. Butuh internet ya saat memutar.
                Katalog dibuka di level pelajaranmu; tiap video ada Rangkuman Qori bahasa Indonesia dulu,
                baru video aslinya. Satu video, lalu latihannya, itu saja.
              </p>
            </SpeechRow>
          </div>
          )}

          {!fokus && (
            <>
              <label className="mt-4 block">
                <span className="sr-only">Cari video tutorial</span>
                <input
                  type="search"
                  value={cari}
                  onChange={(e) => { setDiputar(null); setCari(e.target.value); }}
                  placeholder="Cari video, mis. BBC, grammar, perkenalan"
                  aria-label="Cari video tutorial"
                  className="h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 font-semibold text-[var(--text)]"
                />
              </label>
              {hasilCari && (
                <p className="mt-2 text-sm font-bold text-[var(--dim)]" role="status">
                  {hasilCari.length} video cocok dengan “{cari.trim()}” dari semua level.
                </p>
              )}
              {!hasilCari && (<>
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Pilih level video">
                {[["semua", "Semua level"], ...VIDEO_LEVEL.map((l) => [l, `Level ${l}`])].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={level === id}
                    aria-label={`Video ${label}`}
                    onClick={() => { setDiputar(null); setLevel(id ?? "A1"); setPilih("semua"); }}
                    className="btn3d rounded-2xl px-3.5 py-2 font-display text-sm font-bold"
                    style={level === id
                      ? { background: "var(--accent)", color: "#fff" }
                      : { background: "var(--surface)", border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih topik video">
                {[["semua", "Semua topik"], ...topikAda.map((t) => [t, t])].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pilih === id}
                    onClick={() => { setDiputar(null); setPilih(id ?? "semua"); }}
                    className="btn3d rounded-2xl px-3.5 py-2 font-display text-sm font-bold"
                    style={pilih === id
                      ? { background: "var(--blue)", color: "#fff", "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties
                      : { background: "var(--surface)", border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}
                  >
                    {label}
                  </button>
                ))}
              </div>
              </>)}
            </>
          )}

          {(() => {
            let sisa = fokus ? Number.POSITIVE_INFINITY : batasKartu;
            return kelompok.map(({ topik, daftar }) => {
              const tampil = daftar.slice(0, Math.max(0, sisa));
              sisa -= tampil.length;
              if (tampil.length === 0) return null;
              return (
            <section key={topik} className="mt-6" aria-label={`Video ${topik}`}>
              <h3 className="font-display text-xl font-bold">{topik}</h3>
              <div className="mt-2.5 flex flex-col gap-3.5">
                {tampil.map((v, i) => (
                  <KartuVideo
                    key={v.id}
                    v={v}
                    urutan={i + 1}
                    aktif={diputar === v.id}
                    detail={details[v.id]}
                    detailGagal={detailGagal[v.id]}
                    rangkumanMemuat={rangkumanMemuat === v.id}
                    onButuhDetail={() => { void muatDetail(v.id); }}
                    onPutar={() => {
                      // Ketuk gambar hanya MEMUAT pemutar; tombol
                      // selesai menunggu bukti video benar-benar jalan.
                      setDiputar(v.id);
                    }}
                    onBenarDiputar={() => {
                      setPernahDiputar((d) => ({ ...d, [v.id]: true }));
                    }}
                    onTutup={() => setDiputar(null)}
                    onPraktik={onPraktik}
                    onRangkuman={() => {
                      // r62: membuka rangkuman saja belum berarti
                      // menonton; tombol selesai hanya aktif
                      // sesudah video aslinya diputar.
                      bukaRangkuman(v.id);
                    }}
                  />
                ))}
              </div>
            </section>
              );
            });
          })()}
          {!fokus && hasilCari && hasilCari.length === 0 && (
            <div className="eq-card mt-6 p-4 text-center">
              <p className="font-display font-bold">
                Tidak ada video yang cocok dengan “{cari.trim()}”.
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
                Coba kata yang lebih umum, misalnya BBC, 6 Minute, grammar, atau perkenalan.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {["BBC", "6 Minute", "grammar"].map((saran) => (
                  <button
                    key={saran}
                    type="button"
                    onClick={() => setCari(saran)}
                    aria-label={`Cari video ${saran}`}
                    className="btn3d rounded-2xl bg-[var(--accent)] px-4 py-2 font-display text-sm font-bold text-white"
                  >
                    {saran}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCari("")}
                  aria-label="Hapus pencarian video, tampilkan katalog lagi"
                  className="btn3d rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display text-sm font-bold"
                  style={{ "--btn-shadow": "var(--border)" } as React.CSSProperties}
                >
                  Semua video
                </button>
              </div>
            </div>
          )}
          {!fokus && selevel.length > batasKartu && (
            <button
              type="button"
              onClick={() => setBatasKartu((b) => b + 12)}
              aria-label={`Tampilkan video berikutnya, ${selevel.length - batasKartu} video lagi`}
              className="btn3d mt-5 flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-[16px] font-bold text-white"
            >
              Tampilkan video berikutnya · {selevel.length - batasKartu} lagi
            </button>
          )}
          {fokus && onTeacherDone && focusVideoId && (
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                data-sound="primary"
                disabled={!pernahDiputar[focusVideoId]}
                onClick={() => onTeacherDone("ditonton")}
                className="btn3d flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold text-white disabled:opacity-50"
              >
                {pernahDiputar[focusVideoId]
                  ? "Sudah kutonton & kutirukan · Lanjut"
                  : "Putar videonya dulu, baru lanjut"}
              </button>
              {pernahDiputar[focusVideoId] ? (
                <button
                  type="button"
                  onClick={() => onTeacherDone("lewati-menirukan")}
                  className="flex h-11 w-full items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 font-display font-bold text-[var(--dim)]"
                >
                  Sudah menonton, lewati menirukan · Lanjut
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onTeacherDone("belum-ditonton")}
                  className="flex h-11 w-full items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 font-display font-bold text-[var(--dim)]"
                >
                  Lewati dulu — tandai belum dinilai, bukan dikuasai
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {rangkuman && details[rangkuman] && (() => {
        const v = VIDEO_TUTORIAL.find((x) => x.id === rangkuman);
        const detail = details[rangkuman];
        return v && detail ? (
          <PemutarRangkuman
            v={v}
            r={detail.rangkuman}
            onClose={() => setRangkuman(null)}
            onPraktik={(id) => { setRangkuman(null); onPraktik(id); }}
            onTontonAsli={() => { setRangkuman(null); setDiputar(v.id); }}
          />
        ) : null;
      })()}
    </div>
  );
}


// ---------------------------------------------------------------------------
// r20: RANGKUMAN QORI untuk video berbahasa Inggris.
// Keluhan/tugas pengguna: avatar bertugas membuat rangkuman video
// berbahasa Inggris supaya yang belum bisa bahasa Inggris tetap bisa
// belajar. Video asli TETAP ada dan diputar di dalam aplikasi; ini
// pendampingnya, seperti rangkuman papan Saka di Belajar Psikologi:
// papan tulis animasi satu layar HP, narasi bahasa Indonesia sederhana
// (suara perangkat, subtitle selalu tampil), penjelasan langkah demi
// langkah, kata kunci Inggris + arti + cara baca + tombol dengar,
// kalimat contoh untuk ditirukan, lalu latihan singkat — dan sesudah
// itu latihan Inggris aslinya tetap dibuka, tidak dihilangkan.
// Jujur soal isi: ini rangkuman INTI pelajarannya (topik, poin, dan
// bekal kata yang memang diajarkan video itu, dari judul/deskripsi
// resmi dan pengecekan 2026-12-21/22), BUKAN terjemahan kata per kata
// dan bukan transkrip videonya. Video berbahasa Indonesia juga diberi
// rangkuman yang sama, supaya bisa diulang cepat tanpa internet.
// Ringan (r36): rangkuman hidup di chunk detail per video, baru
// dimuat saat kartunya mendekati layar atau tombolnya diketuk;
// sesudah termuat ia jalan tanpa internet, hanya teks + suara HP.
type AdeganQori =
  | { jenis: "papan"; judul: string; narasi: string; baris: string[] }
  | { jenis: "kata"; judul: string; narasi: string }
  | { jenis: "contoh"; judul: string; narasi: string }
  | { jenis: "latihan"; judul: string; narasi: string };

function naskahQori(v: VideoTutorialItem, r: RangkumanQori): AdeganQori[] {
  return [
    { jenis: "papan", judul: "Video ini tentang apa?",
      narasi: `Halo, aku Qori. ${v.bahasa !== "Indonesia" ? `Video dari ${v.kanal} ini bahasa Inggris, jadi kujelaskan dulu dalam bahasa Indonesia.` : `Ini rangkuman cepat video ${v.kanal}, supaya nempel sebelum latihannya.`} ${r.inti}`,
      baris: v.poin.map((p) => `• ${p}`) },
    ...r.langkah.map((l): AdeganQori => ({ jenis: "papan", judul: l.judul, narasi: l.narasi, baris: l.papan })),
    { jenis: "kata", judul: "Kata kunci video ini",
      narasi: "Ini bekal katamu. Ketuk tombol suara di tiap kata untuk mendengar bunyi Inggrisnya, lalu tirukan. Cara bacanya kutulis di bawahnya." },
    { jenis: "contoh", judul: "Tirukan kalimat ini",
      narasi: "Sekarang kalimat utuh. Dengarkan, jeda, lalu ucapkan keras-keras seperti bayangan. Kalimat seperti inilah yang akan kamu dengar di video aslinya." },
    { jenis: "latihan", judul: "Latihan singkat",
      narasi: "Terakhir, dua soal kecil supaya nempel. Sesudah itu tonton video aslinya, kamu akan kaget betapa banyak yang kamu paham, lalu lanjut latihan Inggrisnya." },
  ];
}

/** Pemutar Rangkuman Qori: satu layar HP, papan animasi + narasi Indonesia. */
function PemutarRangkuman({ v, r, onClose, onPraktik, onTontonAsli }: {
  v: VideoTutorialItem;
  r: RangkumanQori;
  onClose: () => void;
  onPraktik: (id: string) => void;
  onTontonAsli: () => void;
}) {
  const adegan = useMemo(() => naskahQori(v, r), [v, r]);
  const [i, setI] = useState(0);
  const [main, setMain] = useState(true);
  const [suara, setSuara] = useState(true);
  const [jawab, setJawab] = useState<Record<number, number>>({});
  // r83: subtitle mengikuti potongan narasi yang sedang dibaca, dan
  // transkrip rangkuman bahasa Indonesia bisa dibuka kapan saja.
  const [subtitleAktif, setSubtitleAktif] = useState("");
  const [transkripTerbuka, setTranskripTerbuka] = useState(false);
  const a = adegan[Math.min(i, adegan.length - 1)] as AdeganQori;
  const iRef = useRef(i); iRef.current = i;
  // r84: berhenti menghentikan semua jalur suara (perangkat + AI +
  // antrean), bukan hanya speechSynthesis.
  const berhenti = () => { stopSpeaking(); };
  useEffect(() => () => berhenti(), []);

  // Narasi Indonesia: suara id perangkat bila ada; subtitle selalu
  // tampil, dan timer memastikan adegan tetap jalan bila suara diam
  // (Chrome Android kadang tidak membunyikan TTS tanpa suara id).
  useEffect(() => {
    setSubtitleAktif("");
    if (!main || a.jenis === "latihan") return;
    let hidup = true;
    let timerLanjut: number | undefined;
    const detik = Math.max(5, a.narasi.split(/\s+/).length / 2.4 + 1.5);
    // r98 temuan vision Rangkuman 8/8: di perangkat tanpa suara
    // Indonesia, TTS selesai/error SEKEtika dan adegan melesat
    // 1->8 dalam hitungan detik. Adegan wajib tampil minimal
    // selama narasinya terbaca (maks 14 detik) walau suara
    // selesai duluan; ketuk Berikutnya tetap bisa kapan saja.
    const mulaiPada = Date.now();
    const dwellMs = Math.min(detik, 14) * 1000;
    const next = () => {
      if (!hidup) return;
      const sisa = dwellMs - (Date.now() - mulaiPada);
      if (sisa > 0) {
        timerLanjut = window.setTimeout(next, sisa);
        return;
      }
      hidup = false;
      if (iRef.current + 1 < adegan.length) setI(iRef.current + 1); else setMain(false);
    };
    const adaSuara = suara && typeof window !== "undefined" && "speechSynthesis" in window;
    // r82: narasi dipecah per kalimat dan adegan hanya lanjut
    // sesudah potongan terakhir benar-benar selesai. Dulu satu
    // ucapan panjang + timer perkiraan: di HP yang TTS-nya lambat
    // timer memotong narasi di tengah dan subtitle adegan berikut
    // tampil padahal suara adegan ini belum selesai. Timer sekarang
    // hanya pengaman jauh bila suara tidak pernah memberi kabar.
    const timer = window.setTimeout(next, (adaSuara ? detik * 2.4 + 10 : detik) * 1000);
    if (adaSuara) {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const potongan = chunkForSpeech(a.narasi, 150);
        const id = bestDeviceVoice(synth, "id");
        notifySpeechStarted(a.narasi, 0.98);
        let ke2 = 0;
        const bicara = () => {
          if (!hidup) return;
          const teks = potongan[ke2];
          if (!teks) { notifySpeechEnded(); next(); return; }
          const u = new SpeechSynthesisUtterance(teks);
          u.lang = "id-ID"; u.rate = 0.98;
          if (id) u.voice = id;
          u.onstart = () => { notifySpeechStarted(teks, 0.98); setSubtitleAktif(teks); };
          u.onend = () => { ke2 += 1; bicara(); };
          u.onerror = (e) => {
            if (e.error === "canceled" || e.error === "interrupted") return;
            // Suara gagal: jangan lompat potongan/adegan seketika;
            // subtitle tetap tampil sampai dwell minimum lewat.
            notifySpeechEnded();
            next();
          };
          try { synth.resume(); } catch { /* abaikan */ }
          // Jeda singkat sesudah cancel() adegan sebelumnya supaya
          // awal kalimat tidak terpotong di Chrome Android.
          window.setTimeout(() => { if (hidup) synth.speak(u); }, ke2 === 0 ? 60 : 0);
        };
        bicara();
      } catch { /* subtitle tetap jalan */ }
    }
    return () => {
      hidup = false;
      window.clearTimeout(timer);
      if (timerLanjut) window.clearTimeout(timerLanjut);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [main, i, suara]);

  const ke = (n: number) => { berhenti(); setI(Math.max(0, Math.min(adegan.length - 1, n))); };
  const dengarInggris = (teks: string) => { setMain(false); berhenti(); speak(teks.replace(/…|_____/g, ""), 0.82); };
  const selesaiSoal = r.soal.every((_, n) => jawab[n] !== undefined);

  return (
    <div className="eq-fixed-screen fixed inset-0 z-50 bg-[var(--bg)]" role="dialog" aria-label={`Rangkuman Qori: ${v.judul}`}>
      <div className="pt-safe mx-auto flex h-full w-full max-w-xl flex-col gap-2 px-4 pb-2">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => { berhenti(); onClose(); }} aria-label="Kembali ke daftar video"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]">
            <ChevronDown size={24} className="rotate-90" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wide text-[var(--accent-dark)]">Rangkuman Qori · Bahasa Indonesia</p>
            <h2 className="truncate font-display text-[17px] font-bold leading-tight">{v.judul}</h2>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs font-black">Adegan {i + 1} dari {adegan.length}</span>
        </div>
        <div
          className="h-2 shrink-0 overflow-hidden rounded-full bg-[var(--border)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={adegan.length}
          aria-valuenow={i + 1}
          aria-label={`Kemajuan rangkuman Qori adegan ${i + 1} dari ${adegan.length}`}
        >
          <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${((i + 1) / adegan.length) * 100}%` }} />
        </div>

        <button type="button" aria-expanded={transkripTerbuka}
          aria-label="Transkrip rangkuman Qori dalam bahasa Indonesia"
          onClick={() => setTranskripTerbuka((v) => !v)}
          className="shrink-0 self-start rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-[13px] font-bold text-[var(--blue-dark)]">
          {transkripTerbuka ? "Tutup transkrip Indonesia" : "Transkrip rangkuman (Bahasa Indonesia)"}
        </button>
        {transkripTerbuka && (
          <div className="max-h-[38dvh] shrink-0 overflow-y-auto rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5" role="region" aria-label="Isi transkrip rangkuman">
            {adegan.map((ad, n) => (
              <div key={n} className="mb-2.5 last:mb-0">
                <p className="font-display text-[13px] font-black uppercase tracking-wide text-[var(--dim)]">{n + 1}. {ad.judul}</p>
                <p className="text-[14px] font-semibold leading-snug">{ad.narasi}</p>
                {ad.jenis === "papan" && ad.baris.map((b) => (
                  <p key={b} className="text-[13.5px] font-semibold leading-snug text-[var(--dim)]">{b}</p>
                ))}
              </div>
            ))}
            <p className="text-[12px] font-bold text-[var(--dim)]">
              Ini transkrip rangkuman Qori berbahasa Indonesia, bukan transkrip kata per kata video aslinya.
            </p>
          </div>
        )}

        {/* Papan tulis Qori */}
        <section key={i} aria-label={a.judul} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-4 text-white"
          style={{ background: "linear-gradient(165deg,#2c4a34,#1b3020)", borderColor: "#8a6a45" }}>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            <p className="anim-slide-up font-display text-[19px] font-bold leading-tight text-[#ffe9a8]">{a.judul}</p>
            {a.jenis === "papan" && (
              <ul className="mt-2.5 flex flex-col gap-2">
                {a.baris.map((b, n) => (
                  <li key={b} className="anim-slide-up rounded-xl bg-white/10 px-3 py-2 font-display text-[16px] font-bold leading-snug"
                    style={{ animationDelay: `${n * 0.08}s`, animationFillMode: "both" }}>{b}</li>
                ))}
              </ul>
            )}
            {a.jenis === "kata" && (
              <ul className="mt-2 flex flex-col gap-1.5">
                {r.kata.map((k, n) => (
                  <li key={k.en} className="anim-slide-up flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-1.5"
                    style={{ animationDelay: `${n * 0.05}s`, animationFillMode: "both" }}>
                    <button type="button" onClick={() => dengarInggris(k.en)} aria-label={`Dengar bunyi ${k.en}`}
                      className="btn3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}>
                      <Volume2 size={19} />
                    </button>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-display text-[16px] font-bold">{k.en} <span className="text-[12px] font-bold text-[#ffe9a8]">({pronounceGuide(k.en.replace(/[?…]/g, ""))})</span></span>
                      <span className="block text-[13px] font-semibold text-white/85">{k.id}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {a.jenis === "contoh" && (
              <ul className="mt-2 flex flex-col gap-2">
                {r.contoh.map((c, n) => (
                  <li key={c.en} className="anim-slide-up flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2"
                    style={{ animationDelay: `${n * 0.05}s`, animationFillMode: "both" }}>
                    <button type="button" onClick={() => dengarInggris(c.en)} aria-label={`Dengar dan tirukan: ${c.en}`}
                      className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}>
                      <Volume2 size={20} />
                    </button>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-display text-[17px] font-bold">{c.en}</span>
                      <span className="block text-[13px] font-semibold text-white/85">{c.id} · baca: {pronounceGuide(c.en.replace(/[?!.,]/g, ""))}</span>
                    </span>
                  </li>
                ))}
                <li className="text-[13px] font-bold text-[#ffe9a8]">Dengarkan → ucapkan keras-keras → dengarkan lagi. Itu shadowing.</li>
              </ul>
            )}
            {a.jenis === "latihan" && (
              <div className="mt-2 flex flex-col gap-3">
                {r.soal.map((s, n) => (
                  <div key={s.tanya}>
                    <p className="font-display text-[15.5px] font-bold leading-snug">{n + 1}. {s.tanya}</p>
                    <div className="mt-1.5 flex flex-col gap-1.5">
                      {s.pilihan.map((p, m) => {
                        const dipilih = jawab[n] === m;
                        const sudah = jawab[n] !== undefined;
                        return (
                          <button key={p} type="button" disabled={sudah}
                            aria-label={`Soal ${n + 1}: ${p}`}
                            onClick={() => setJawab((j) => ({ ...j, [n]: m }))}
                            className="rounded-xl px-3 py-2 text-left font-display text-[15px] font-bold leading-tight disabled:opacity-100"
                            style={{
                              background: sudah && m === s.benar ? "var(--accent)" : dipilih ? "var(--red)" : "rgba(255,255,255,0.12)",
                              color: "#fff", border: "2px solid rgba(255,255,255,0.25)",
                            }}>
                            {p}{sudah && m === s.benar ? " ✓" : dipilih ? " ✗" : ""}
                          </button>
                        );
                      })}
                    </div>
                    {jawab[n] !== undefined && (
                      <p className="mt-1 text-[13px] font-bold text-[#ffe9a8]">
                        {jawab[n] === s.benar ? "Benar! " : "Belum, tidak apa-apa. "}{s.jelas}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Qori + subtitle narasi, selalu terbaca walau suara diam */}
          <div className="flex shrink-0 items-end gap-2 bg-black/25 px-3 py-2">
            <Mascot size={52} mood={a.jenis === "latihan" && selesaiSoal ? "celebrate" : "encourage"} />
            <p className="min-w-0 flex-1 text-[13.5px] font-bold leading-snug" aria-live="polite">
              {subtitleAktif && a.narasi.includes(subtitleAktif) ? (
                <>
                  <span className="text-white/60">{a.narasi.slice(0, a.narasi.indexOf(subtitleAktif))}</span>
                  <span className="rounded bg-[#ffe9a8] px-1 text-[#1b3020]">{subtitleAktif}</span>
                  <span className="text-white/60">{a.narasi.slice(a.narasi.indexOf(subtitleAktif) + subtitleAktif.length)}</span>
                </>
              ) : a.narasi}
            </p>
          </div>
        </section>

        {a.jenis === "latihan" ? (
          <div className="flex shrink-0 flex-col gap-1.5">
            <button type="button" data-sound="primary" onClick={() => { berhenti(); onTontonAsli(); }}
              className="btn3d flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff4b4b] font-display text-[16px] font-bold text-white"
              style={{ "--btn-shadow": "#d33131" } as React.CSSProperties}>
              <Play size={19} fill="currentColor" /> Sekarang tonton video aslinya
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => { berhenti(); setJawab({}); setMain(true); setI(0); }}
                aria-label="Ulangi rangkuman Qori dari adegan pertama"
                className="btn3d h-10 flex-1 rounded-2xl bg-[var(--surface)] font-display text-sm font-bold"
                style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>‹ Ulangi dari awal</button>
              <button type="button" data-sound="primary" onClick={() => { berhenti(); onPraktik(v.praktik); }}
                aria-label={`Latihan Inggris sesudah rangkuman: ${v.praktikLabel}`}
                className="btn3d h-10 flex-[2] rounded-2xl bg-[var(--accent)] font-display text-sm font-bold text-white">
                Latihan Inggris: {v.praktikLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => ke(i - 1)} disabled={i === 0} aria-label="Adegan sebelumnya"
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] font-display text-lg font-bold"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>‹</button>
            <button type="button" onClick={() => { if (main) berhenti(); setMain(!main); }}
              aria-label={main ? "Jeda rangkuman Qori" : "Putar rangkuman Qori"}
              className="btn3d flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] font-display font-bold text-white">
              {main ? <><Pause size={19} /> Jeda</> : <><Play size={19} fill="currentColor" /> Putar</>}
            </button>
            <button type="button" onClick={() => { berhenti(); setSuara(!suara); }} aria-pressed={suara}
              aria-label={suara ? "Matikan narasi suara Qori" : "Nyalakan narasi suara Qori"}
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)]"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>
              {suara ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button type="button" onClick={() => ke(i + 1)} disabled={i >= adegan.length - 1} aria-label="Adegan berikutnya"
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] font-display text-lg font-bold"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>›</button>
          </div>
        )}
        <p className="shrink-0 text-center text-[11px] font-bold text-[var(--dim)]">
          Rangkuman inti + bekal kata oleh Qori berdasarkan topik video ini, bukan transkrip atau terjemahan kata per kata. Video aslinya milik {v.kanal}.
        </p>
      </div>
    </div>
  );
}
