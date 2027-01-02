// Listening bertingkat A1-C1 (r41): perpustakaan Listening Studio.
//
// Sebelum r41 listening hanya 8 soal kalimat lepas dari pelajaran
// (rata-rata 4,6 kata) yang dijawab dengan memilih arti — tidak ada
// percakapan, tidak ada audio panjang bertingkat, tidak ada transkrip
// sesudah mencoba, tidak ada dikte. Di sini 20 audio orisinal,
// 4 per level (2 monolog + 2 percakapan dua pembicara), panjang naik
// bertahap dari ±40 kata di A1 sampai ±185 kata di C1.
//
// Alur tiap audio tetap dan serius: dengarkan TANPA teks dulu
// (boleh diulang, kecepatan bisa dipilih) -> jawab pertanyaan
// pemahaman (transkrip masih tertutup, audio boleh diputar lagi) ->
// dikte satu kalimat kunci dari pendengaran -> baru transkrip dibuka
// baris demi baris dengan arti, kata sulit diajarkan dan masuk SRS
// (Review Ingatan), kata yang ditandai "belum tertangkap" jatuh
// tempo sekarang. Tidak ada yang dikunci: semua audio boleh dibuka.
//
// Semua teks tulisan sendiri untuk aplikasi ini (konteks Indonesia
// yang dekat dengan pengguna), bukan salinan dari sumber luar.
// File ini hanya dimuat saat Listening Studio dibuka (lazy), dan
// suara hanya diminta saat tombol dengar diketuk — tidak ada unduhan
// audio di awal, ringan internet. Suara yang berbicara adalah suara
// perangkat (Web Speech API) seperti listening lain di aplikasi ini;
// dua pembicara dibedakan nada suaranya.

export type ListeningLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export const LISTENING_LEVELS: ListeningLevel[] = ["A1", "A2", "B1", "B2", "C1"];

export type ListeningLine = {
  /** Nama pembicara; kosong untuk monolog narator. */
  speaker?: string;
  /** Peran pembicara di situasi ini (pembeli/penjual/dst), bila jelas. */
  role?: string;
  en: string;
  id: string;
};

/**
 * r83 temuan vision r82 (peran Warung tertukar): nada dulu mengikuti
 * urutan bicara — pembicara pertama selalu lebih rendah. Di Warung
 * Sari (pembeli, perempuan) bicara duluan jadi bersuara rendah dan
 * Pak Haji (penjual, laki-laki) bersuara tinggi: tertukar. Sekarang
 * nada mengikuti tokohnya: nama laki-laki/Pak lebih rendah, nama
 * perempuan/Bu lebih tinggi, peran netral dibedakan urutan.
 */
const SPEAKER_LOWER = /^(mr\b|pak\b|andi|bima|bimo|budi|fajar|raka|dodi|rian|dimas)/i;
const SPEAKER_HIGHER = /^(mrs\b|miss\b|bu\b|sari|dewi|dina|emma|laras|maya|nara|rina|qori|dokter sari)/i;
export function listeningPitch(
  speakers: readonly string[], speaker?: string,
): number {
  if (!speaker) return 1;
  // r85 temuan vision r84 (kresek): geseran nada diperkecil lagi
  // (0,97/1,04) — cukup membedakan tokoh, artefak TTS HP minimal.
  if (SPEAKER_LOWER.test(speaker)) return 0.97;
  if (SPEAKER_HIGHER.test(speaker)) return 1.04;
  return speakers.indexOf(speaker) === 0 ? 0.98 : 1.03;
}

export type ListeningGloss = {
  en: string;
  id: string;
  example: string;
  exampleId: string;
};

export type ListeningQuestion = {
  q: string;
  options: string[];
  answer: string;
  why: string;
};

export type GradedListening = {
  id: string;
  level: ListeningLevel;
  kind: "monolog" | "percakapan";
  title: string;
  titleId: string;
  topic: string;
  lines: ListeningLine[];
  gloss: ListeningGloss[];
  questions: ListeningQuestion[];
  /** Kalimat kunci untuk dikte: harus muncul persis di transkrip. */
  dictation: string;
  dictationId: string;
};

export function listeningWordCount(item: GradedListening): number {
  return item.lines.map((l) => l.en).join(" ").trim().split(/\s+/).length;
}

/** Kecepatan dasar per level: A1 pelan jelas, C1 kecepatan wajar penuh. */
export const LISTENING_BASE_RATE: Record<ListeningLevel, number> = {
  A1: 0.78, A2: 0.85, B1: 0.92, B2: 0.97, C1: 1,
};

export const LISTENINGS: GradedListening[] = [
  // ============================ A1 ============================
  {
    id: "l-a1-1", level: "A1", kind: "percakapan",
    title: "At the Warung", titleId: "Di Warung",
    topic: "Belanja harian",
    lines: [
      { speaker: "Sari", role: "pembeli", en: "Good morning, Mr Haji. I want two eggs and a banana, please.", id: "Selamat pagi, Pak Haji. Saya mau dua telur dan satu pisang." },
      { speaker: "Mr Haji", role: "penjual warung", en: "Good morning, Sari. Here you are. Anything else?", id: "Selamat pagi, Sari. Ini dia. Ada lagi?" },
      { speaker: "Sari", role: "pembeli", en: "Yes, one bottle of water. How much is it?", id: "Ya, satu botol air. Berapa harganya?" },
      { speaker: "Mr Haji", role: "penjual warung", en: "Ten thousand rupiah. Thank you, Sari.", id: "Sepuluh ribu rupiah. Terima kasih, Sari." },
    ],
    gloss: [
      { en: "want", id: "mau / ingin", example: "I want two eggs and a banana, please.", exampleId: "Saya mau dua telur dan satu pisang." },
      { en: "here you are", id: "ini dia (saat menyerahkan)", example: "Here you are. Anything else?", exampleId: "Ini dia. Ada lagi?" },
      { en: "anything else", id: "ada lagi?", example: "Anything else?", exampleId: "Ada lagi?" },
      { en: "bottle", id: "botol", example: "One bottle of water.", exampleId: "Satu botol air." },
      { en: "how much", id: "berapa harganya", example: "How much is it?", exampleId: "Berapa harganya?" },
    ],
    questions: [
      {
        q: "Sari membeli apa saja?",
        options: ["Telur, pisang, dan air", "Nasi dan kopi", "Roti dan susu", "Buah dan sayur"],
        answer: "Telur, pisang, dan air",
        why: "Sari bilang \"two eggs and a banana\", lalu menambah \"one bottle of water\".",
      },
      {
        q: "Berapa harga semuanya?",
        options: ["Sepuluh ribu rupiah", "Lima ribu rupiah", "Dua puluh ribu rupiah", "Seribu rupiah"],
        answer: "Sepuluh ribu rupiah",
        why: "Pak Haji bilang: \"Ten thousand rupiah\" — ten thousand artinya sepuluh ribu.",
      },
      {
        q: "Apa arti pertanyaan Pak Haji, \"Anything else?\"",
        options: ["Ada lagi?", "Kamu siapa?", "Di mana rumahmu?", "Kamu mau pulang?"],
        answer: "Ada lagi?",
        why: "\"Anything else?\" dipakai penjual untuk bertanya apakah pembeli mau tambahan lain.",
      },
    ],
    dictation: "I want two eggs and a banana, please.",
    dictationId: "Saya mau dua telur dan satu pisang.",
  },
  {
    id: "l-a1-2", level: "A1", kind: "monolog",
    title: "My Morning", titleId: "Pagiku",
    topic: "Rutinitas harian",
    lines: [
      { speaker: "Nara", en: "I wake up at five o'clock.", id: "Saya bangun jam lima." },
      { speaker: "Nara", en: "I wash my face and brush my teeth.", id: "Saya mencuci muka dan menyikat gigi." },
      { speaker: "Nara", en: "Then I eat rice and an egg. I drink a glass of water.", id: "Lalu saya makan nasi dan telur. Saya minum segelas air." },
      { speaker: "Nara", en: "After breakfast, I walk to school with my friend Dina.", id: "Sesudah sarapan, saya berjalan ke sekolah bersama teman saya, Dina." },
    ],
    gloss: [
      { en: "wake up", id: "bangun tidur", example: "I wake up at five o'clock.", exampleId: "Saya bangun jam lima." },
      { en: "brush my teeth", id: "menyikat gigi", example: "I wash my face and brush my teeth.", exampleId: "Saya mencuci muka dan menyikat gigi." },
      { en: "glass", id: "gelas", example: "I drink a glass of water.", exampleId: "Saya minum segelas air." },
      { en: "breakfast", id: "sarapan", example: "After breakfast, I walk to school.", exampleId: "Sesudah sarapan, saya berjalan ke sekolah." },
      { en: "after", id: "sesudah", example: "After breakfast, I walk to school with my friend Dina.", exampleId: "Sesudah sarapan, saya berjalan ke sekolah bersama Dina." },
    ],
    questions: [
      {
        q: "Jam berapa Nara bangun?",
        options: ["Jam lima", "Jam enam", "Jam tujuh", "Jam empat"],
        answer: "Jam lima",
        why: "\"I wake up at five o'clock\" — five artinya lima.",
      },
      {
        q: "Apa yang Nara makan pagi ini?",
        options: ["Nasi dan telur", "Roti dan keju", "Mie dan ayam", "Bubur dan kerupuk"],
        answer: "Nasi dan telur",
        why: "\"I eat rice and an egg\" — rice itu nasi, egg itu telur.",
      },
      {
        q: "Bagaimana Nara pergi ke sekolah?",
        options: ["Berjalan bersama Dina", "Naik sepeda sendiri", "Naik bus bersama ibu", "Diantar ayah naik motor"],
        answer: "Berjalan bersama Dina",
        why: "\"I walk to school with my friend Dina\" — walk artinya berjalan kaki.",
      },
    ],
    dictation: "After breakfast, I walk to school with my friend Dina.",
    dictationId: "Sesudah sarapan, saya berjalan ke sekolah bersama teman saya, Dina.",
  },
  {
    id: "l-a1-3", level: "A1", kind: "percakapan",
    title: "Where Is the Market?", titleId: "Di Mana Pasar?",
    topic: "Menanyakan arah",
    lines: [
      { speaker: "Budi", en: "Excuse me, where is the market?", id: "Permisi, di mana pasar?" },
      { speaker: "Mrs Ratna", en: "Go straight, then turn left. The market is near the school.", id: "Jalan lurus, lalu belok kiri. Pasar dekat sekolah." },
      { speaker: "Budi", en: "Is it far from here?", id: "Apakah jauh dari sini?" },
      { speaker: "Mrs Ratna", en: "No, it is not far. It is five minutes on foot.", id: "Tidak, tidak jauh. Lima menit jalan kaki." },
    ],
    gloss: [
      { en: "excuse me", id: "permisi", example: "Excuse me, where is the market?", exampleId: "Permisi, di mana pasar?" },
      { en: "straight", id: "lurus", example: "Go straight, then turn left.", exampleId: "Jalan lurus, lalu belok kiri." },
      { en: "turn left", id: "belok kiri", example: "Go straight, then turn left.", exampleId: "Jalan lurus, lalu belok kiri." },
      { en: "near", id: "dekat", example: "The market is near the school.", exampleId: "Pasar dekat sekolah." },
      { en: "on foot", id: "jalan kaki", example: "It is five minutes on foot.", exampleId: "Lima menit jalan kaki." },
    ],
    questions: [
      {
        q: "Budi menanyakan apa?",
        options: ["Letak pasar", "Harga sayur", "Jam buka sekolah", "Nama jalan"],
        answer: "Letak pasar",
        why: "\"Where is the market?\" artinya \"Di mana pasar?\"",
      },
      {
        q: "Pasar itu dekat apa?",
        options: ["Sekolah", "Sungai", "Rumah sakit", "Stasiun"],
        answer: "Sekolah",
        why: "\"The market is near the school\" — near artinya dekat, school artinya sekolah.",
      },
      {
        q: "Berapa lama berjalan kaki ke pasar?",
        options: ["Lima menit", "Sepuluh menit", "Satu jam", "Dua menit"],
        answer: "Lima menit",
        why: "\"It is five minutes on foot\" — five minutes artinya lima menit.",
      },
    ],
    dictation: "Go straight, then turn left.",
    dictationId: "Jalan lurus, lalu belok kiri.",
  },
  {
    id: "l-a1-4", level: "A1", kind: "monolog",
    title: "A Rainy Day", titleId: "Hari Hujan",
    topic: "Cuaca & perasaan",
    lines: [
      { speaker: "Qori", en: "Today is rainy. The sky is grey and the road is wet.", id: "Hari ini hujan. Langit kelabu dan jalan basah." },
      { speaker: "Qori", en: "I cannot play football with my friends.", id: "Saya tidak bisa bermain sepak bola bersama teman-teman." },
      { speaker: "Qori", en: "I stay at home and read a book.", id: "Saya tinggal di rumah dan membaca buku." },
      { speaker: "Qori", en: "My mother makes hot tea for me. I feel warm and happy.", id: "Ibu membuatkan teh panas untuk saya. Saya merasa hangat dan senang." },
    ],
    gloss: [
      { en: "rainy", id: "hujan (cuaca)", example: "Today is rainy.", exampleId: "Hari ini hujan." },
      { en: "sky", id: "langit", example: "The sky is grey and the road is wet.", exampleId: "Langit kelabu dan jalan basah." },
      { en: "wet", id: "basah", example: "The road is wet.", exampleId: "Jalannya basah." },
      { en: "stay", id: "tinggal / tetap di", example: "I stay at home and read a book.", exampleId: "Saya tinggal di rumah dan membaca buku." },
      { en: "warm", id: "hangat", example: "I feel warm and happy.", exampleId: "Saya merasa hangat dan senang." },
    ],
    questions: [
      {
        q: "Bagaimana cuaca hari ini?",
        options: ["Hujan", "Cerah dan panas", "Bersalju", "Berangin kencang"],
        answer: "Hujan",
        why: "\"Today is rainy\" artinya hari ini hujan.",
      },
      {
        q: "Kenapa Qori tidak bermain sepak bola?",
        options: ["Karena hujan", "Karena sakit", "Karena tidak ada bola", "Karena harus belajar"],
        answer: "Karena hujan",
        why: "Jalan basah karena hujan, jadi \"I cannot play football\" — saya tidak bisa bermain sepak bola.",
      },
      {
        q: "Apa yang ibu buatkan untuk Qori?",
        options: ["Teh panas", "Sup ayam", "Kopi susu", "Jus jeruk"],
        answer: "Teh panas",
        why: "\"My mother makes hot tea for me\" — hot tea artinya teh panas.",
      },
    ],
    dictation: "I stay at home and read a book.",
    dictationId: "Saya tinggal di rumah dan membaca buku.",
  },

  // ============================ A2 ============================
  {
    id: "l-a2-1", level: "A2", kind: "percakapan",
    title: "Buying a Train Ticket", titleId: "Membeli Tiket Kereta",
    topic: "Perjalanan",
    lines: [
      { speaker: "Rina", en: "Good afternoon. I'd like a ticket to Yogyakarta, please. When does the next train leave?", id: "Selamat siang. Saya mau tiket ke Yogyakarta. Kapan kereta berikutnya berangkat?" },
      { speaker: "Petugas", en: "The next train leaves at four fifteen. It arrives at nine o'clock in the evening.", id: "Kereta berikutnya berangkat jam empat lewat lima belas. Tiba jam sembilan malam." },
      { speaker: "Rina", en: "How much is a ticket near the window?", id: "Berapa harga tiket dekat jendela?" },
      { speaker: "Petugas", en: "One hundred and fifty thousand rupiah. Would you like to pay by card or in cash?", id: "Seratus lima puluh ribu rupiah. Mau bayar pakai kartu atau tunai?" },
      { speaker: "Rina", en: "By card, please. Thank you very much.", id: "Pakai kartu. Terima kasih banyak." },
    ],
    gloss: [
      { en: "leave", id: "berangkat", example: "When does the next train leave?", exampleId: "Kapan kereta berikutnya berangkat?" },
      { en: "arrive", id: "tiba / sampai", example: "It arrives at nine o'clock in the evening.", exampleId: "Tiba jam sembilan malam." },
      { en: "next", id: "berikutnya", example: "The next train leaves at four fifteen.", exampleId: "Kereta berikutnya berangkat jam empat lewat lima belas." },
      { en: "window", id: "jendela", example: "How much is a ticket near the window?", exampleId: "Berapa harga tiket dekat jendela?" },
      { en: "in cash", id: "tunai", example: "Would you like to pay by card or in cash?", exampleId: "Mau bayar pakai kartu atau tunai?" },
    ],
    questions: [
      {
        q: "Rina mau pergi ke mana?",
        options: ["Yogyakarta", "Jakarta", "Surabaya", "Bandung"],
        answer: "Yogyakarta",
        why: "\"I'd like a ticket to Yogyakarta\" — tiket ke Yogyakarta.",
      },
      {
        q: "Kereta berangkat jam berapa dan tiba jam berapa?",
        options: ["Berangkat 16.15, tiba 21.00", "Berangkat 15.15, tiba 20.00", "Berangkat 16.50, tiba 19.00", "Berangkat 14.15, tiba 21.00"],
        answer: "Berangkat 16.15, tiba 21.00",
        why: "\"leaves at four fifteen\" = 16.15, \"arrives at nine o'clock in the evening\" = 21.00.",
      },
      {
        q: "Rina membayar dengan apa?",
        options: ["Kartu", "Tunai", "Transfer bank", "Dompet digital"],
        answer: "Kartu",
        why: "Rina menjawab: \"By card, please\" — pakai kartu.",
      },
    ],
    dictation: "The next train leaves at four fifteen.",
    dictationId: "Kereta berikutnya berangkat jam empat lewat lima belas.",
  },
  {
    id: "l-a2-2", level: "A2", kind: "monolog",
    title: "My Trip to the Beach", titleId: "Perjalananku ke Pantai",
    topic: "Cerita masa lalu",
    lines: [
      { speaker: "Dina", en: "Last Sunday, I went to the beach with my family.", id: "Minggu lalu, saya pergi ke pantai bersama keluarga." },
      { speaker: "Dina", en: "We left home early in the morning because the road was quiet.", id: "Kami berangkat pagi-pagi karena jalanan sepi." },
      { speaker: "Dina", en: "My little brother built a big castle in the sand, and my sister collected white shells.", id: "Adik laki-laki saya membuat istana besar di pasir, dan kakak perempuan saya mengumpulkan kerang putih." },
      { speaker: "Dina", en: "At noon we ate grilled fish at a small restaurant. The fish was fresh and delicious.", id: "Siang hari kami makan ikan bakar di warung kecil. Ikannya segar dan lezat." },
      { speaker: "Dina", en: "We came home tired but very happy.", id: "Kami pulang lelah tetapi sangat senang." },
    ],
    gloss: [
      { en: "quiet", id: "sepi / tenang", example: "We left home early because the road was quiet.", exampleId: "Kami berangkat pagi karena jalanan sepi." },
      { en: "castle", id: "istana", example: "My little brother built a big castle in the sand.", exampleId: "Adik saya membuat istana besar di pasir." },
      { en: "sand", id: "pasir", example: "He built a big castle in the sand.", exampleId: "Dia membuat istana besar di pasir." },
      { en: "shell", id: "kerang", example: "My sister collected white shells.", exampleId: "Kakak saya mengumpulkan kerang putih." },
      { en: "grilled", id: "dibakar / panggang", example: "We ate grilled fish at a small restaurant.", exampleId: "Kami makan ikan bakar di warung kecil." },
    ],
    questions: [
      {
        q: "Kapan Dina pergi ke pantai?",
        options: ["Minggu lalu", "Kemarin sore", "Bulan lalu", "Sabtu depan"],
        answer: "Minggu lalu",
        why: "\"Last Sunday\" artinya Minggu lalu.",
      },
      {
        q: "Apa yang dilakukan adik laki-laki Dina?",
        options: ["Membuat istana pasir", "Berenang jauh", "Mengumpulkan kerang", "Memancing ikan"],
        answer: "Membuat istana pasir",
        why: "\"built a big castle in the sand\" — membuat istana besar di pasir. Kerang dikumpulkan kakaknya.",
      },
      {
        q: "Kenapa mereka berangkat pagi-pagi?",
        options: ["Karena jalanan sepi", "Karena tiket lebih murah", "Karena mau melihat matahari terbit", "Karena restoran tutup siang"],
        answer: "Karena jalanan sepi",
        why: "\"because the road was quiet\" — karena jalanan sepi.",
      },
    ],
    dictation: "We came home tired but very happy.",
    dictationId: "Kami pulang lelah tetapi sangat senang.",
  },
  {
    id: "l-a2-3", level: "A2", kind: "percakapan",
    title: "At the Doctor", titleId: "Di Dokter",
    topic: "Kesehatan",
    lines: [
      { speaker: "Andi", en: "Doctor, I have a headache and a sore throat since yesterday.", id: "Dokter, saya sakit kepala dan sakit tenggorokan sejak kemarin." },
      { speaker: "Dokter Sari", en: "Let me check your temperature. You have a fever. You should rest at home for two days.", id: "Saya periksa suhu Anda. Anda demam. Anda sebaiknya istirahat di rumah selama dua hari." },
      { speaker: "Andi", en: "Do I need medicine?", id: "Apakah saya perlu obat?" },
      { speaker: "Dokter Sari", en: "Yes, take this medicine three times a day after meals. Drink a lot of water.", id: "Ya, minum obat ini tiga kali sehari sesudah makan. Minum banyak air." },
      { speaker: "Andi", en: "Thank you, Doctor. I will rest.", id: "Terima kasih, Dokter. Saya akan istirahat." },
    ],
    gloss: [
      { en: "headache", id: "sakit kepala", example: "I have a headache and a sore throat.", exampleId: "Saya sakit kepala dan sakit tenggorokan." },
      { en: "sore throat", id: "sakit tenggorokan", example: "I have a sore throat since yesterday.", exampleId: "Tenggorokan saya sakit sejak kemarin." },
      { en: "temperature", id: "suhu tubuh", example: "Let me check your temperature.", exampleId: "Saya periksa suhu Anda." },
      { en: "fever", id: "demam", example: "You have a fever.", exampleId: "Anda demam." },
      { en: "medicine", id: "obat", example: "Take this medicine three times a day after meals.", exampleId: "Minum obat ini tiga kali sehari sesudah makan." },
    ],
    questions: [
      {
        q: "Apa keluhan Andi?",
        options: ["Sakit kepala dan sakit tenggorokan", "Sakit perut dan mual", "Batuk dan pilek", "Sakit gigi"],
        answer: "Sakit kepala dan sakit tenggorokan",
        why: "\"a headache and a sore throat\" — sakit kepala dan sakit tenggorokan.",
      },
      {
        q: "Apa saran dokter?",
        options: ["Istirahat di rumah dua hari", "Pergi ke rumah sakit besar", "Olahraga setiap pagi", "Tidak makan dua hari"],
        answer: "Istirahat di rumah dua hari",
        why: "\"You should rest at home for two days\" — sebaiknya istirahat di rumah dua hari.",
      },
      {
        q: "Obat diminum berapa kali sehari?",
        options: ["Tiga kali sesudah makan", "Dua kali sebelum makan", "Sekali sebelum tidur", "Empat kali sehari"],
        answer: "Tiga kali sesudah makan",
        why: "\"three times a day after meals\" — tiga kali sehari sesudah makan.",
      },
    ],
    dictation: "You should rest at home for two days.",
    dictationId: "Anda sebaiknya istirahat di rumah selama dua hari.",
  },
  {
    id: "l-a2-4", level: "A2", kind: "monolog",
    title: "A Better Bicycle", titleId: "Sepeda yang Lebih Baik",
    topic: "Perbandingan",
    lines: [
      { speaker: "Bima", en: "My old bicycle was slow and heavy.", id: "Sepeda lama saya lambat dan berat." },
      { speaker: "Bima", en: "Last month, my father bought me a new one.", id: "Bulan lalu, ayah membelikan saya yang baru." },
      { speaker: "Bima", en: "It is lighter and faster than the old bicycle.", id: "Sepeda ini lebih ringan dan lebih cepat daripada sepeda lama." },
      { speaker: "Bima", en: "Now I ride to school in ten minutes, not twenty.", id: "Sekarang saya bersepeda ke sekolah dalam sepuluh menit, bukan dua puluh." },
      { speaker: "Bima", en: "The new bicycle is also safer because it has good brakes and a bright lamp. I take care of it every week.", id: "Sepeda baru juga lebih aman karena remnya bagus dan lampunya terang. Saya merawatnya setiap minggu." },
    ],
    gloss: [
      { en: "heavy", id: "berat", example: "My old bicycle was slow and heavy.", exampleId: "Sepeda lama saya lambat dan berat." },
      { en: "lighter", id: "lebih ringan", example: "It is lighter and faster than the old bicycle.", exampleId: "Lebih ringan dan lebih cepat daripada sepeda lama." },
      { en: "brake", id: "rem", example: "It has good brakes and a bright lamp.", exampleId: "Remnya bagus dan lampunya terang." },
      { en: "bright", id: "terang", example: "It has good brakes and a bright lamp.", exampleId: "Remnya bagus dan lampunya terang." },
      { en: "take care of", id: "merawat", example: "I take care of it every week.", exampleId: "Saya merawatnya setiap minggu." },
    ],
    questions: [
      {
        q: "Sepeda lama Bima bagaimana?",
        options: ["Lambat dan berat", "Cepat dan ringan", "Baru dan mahal", "Kecil dan rusak"],
        answer: "Lambat dan berat",
        why: "\"My old bicycle was slow and heavy\" — lambat dan berat.",
      },
      {
        q: "Sekarang Bima sampai sekolah dalam berapa menit?",
        options: ["Sepuluh menit", "Dua puluh menit", "Lima menit", "Tiga puluh menit"],
        answer: "Sepuluh menit",
        why: "\"in ten minutes, not twenty\" — sepuluh menit, bukan dua puluh.",
      },
      {
        q: "Kenapa sepeda baru lebih aman?",
        options: ["Rem bagus dan lampu terang", "Ban lebih besar", "Ada bel yang keras", "Warna lebih cerah"],
        answer: "Rem bagus dan lampu terang",
        why: "\"because it has good brakes and a bright lamp\" — karena remnya bagus dan lampunya terang.",
      },
    ],
    dictation: "It is lighter and faster than the old bicycle.",
    dictationId: "Sepeda ini lebih ringan dan lebih cepat daripada sepeda lama.",
  },

  // ============================ B1 ============================
  {
    id: "l-b1-1", level: "B1", kind: "percakapan",
    title: "Planning a Study Group", titleId: "Merencanakan Kelompok Belajar",
    topic: "Sekolah & rencana",
    lines: [
      { speaker: "Dewi", en: "Our English test is next Friday. Have you started studying yet?", id: "Tes bahasa Inggris kita Jumat depan. Kamu sudah mulai belajar?" },
      { speaker: "Fajar", en: "Not yet. I have been busy with my part-time job. How about studying together at the library tomorrow?", id: "Belum. Saya sibuk dengan kerja paruh waktu. Bagaimana kalau belajar bersama di perpustakaan besok?" },
      { speaker: "Dewi", en: "That sounds good. If we start at three, we can finish before dinner. I will bring my notes from last week.", id: "Kedengarannya bagus. Kalau mulai jam tiga, kita bisa selesai sebelum makan malam. Saya bawa catatan minggu lalu." },
      { speaker: "Fajar", en: "Great. I will prepare some practice questions. If we help each other, the test will feel much easier.", id: "Bagus. Saya siapkan soal latihan. Kalau saling membantu, tesnya terasa jauh lebih mudah." },
      { speaker: "Fajar", en: "Should we invite Maya too? She is good at grammar.", id: "Perlu mengundang Maya juga? Dia pandai grammar." },
      { speaker: "Dewi", en: "Yes, but she works until four. She can join us later. See you at the library at three.", id: "Ya, tapi dia kerja sampai jam empat. Dia bisa menyusul. Sampai jumpa di perpustakaan jam tiga." },
    ],
    gloss: [
      { en: "part-time job", id: "kerja paruh waktu", example: "I have been busy with my part-time job.", exampleId: "Saya sibuk dengan kerja paruh waktu." },
      { en: "notes", id: "catatan", example: "I will bring my notes from last week.", exampleId: "Saya bawa catatan minggu lalu." },
      { en: "prepare", id: "menyiapkan", example: "I will prepare some practice questions.", exampleId: "Saya siapkan soal latihan." },
      { en: "invite", id: "mengundang", example: "Should we invite Maya too?", exampleId: "Perlu mengundang Maya juga?" },
      { en: "join", id: "bergabung / menyusul", example: "She can join us later.", exampleId: "Dia bisa menyusul bergabung." },
    ],
    questions: [
      {
        q: "Apa rencana Dewi dan Fajar?",
        options: ["Belajar bersama di perpustakaan besok jam tiga", "Belajar di rumah Dewi malam ini", "Meminta guru menunda tes", "Berlatih bicara di kafe"],
        answer: "Belajar bersama di perpustakaan besok jam tiga",
        why: "\"studying together at the library tomorrow\" dan \"start at three\" — belajar bersama di perpustakaan besok, mulai jam tiga.",
      },
      {
        q: "Kenapa Fajar belum mulai belajar?",
        options: ["Sibuk kerja paruh waktu", "Sedang sakit", "Bukunya hilang", "Menunggu Maya"],
        answer: "Sibuk kerja paruh waktu",
        why: "\"I have been busy with my part-time job\" — sibuk dengan kerja paruh waktu.",
      },
      {
        q: "Kenapa Maya menyusul, tidak datang jam tiga?",
        options: ["Dia kerja sampai jam empat", "Dia ada les piano", "Rumahnya jauh", "Dia belum tahu rencananya"],
        answer: "Dia kerja sampai jam empat",
        why: "\"she works until four. She can join us later\" — dia kerja sampai jam empat, bisa menyusul.",
      },
    ],
    dictation: "If we help each other, the test will feel much easier.",
    dictationId: "Kalau kita saling membantu, tesnya akan terasa jauh lebih mudah.",
  },
  {
    id: "l-b1-2", level: "B1", kind: "monolog",
    title: "Saving Money for a Laptop", titleId: "Menabung untuk Laptop",
    topic: "Uang & tujuan",
    lines: [
      { speaker: "Nara", en: "For the last six months, Sinta has been saving money from her small online shop.", id: "Selama enam bulan terakhir, Sinta menabung dari toko online kecilnya." },
      { speaker: "Nara", en: "She sells handmade bags to customers in several cities.", id: "Dia menjual tas buatan tangan ke pelanggan di beberapa kota." },
      { speaker: "Nara", en: "Every week, she puts half of her profit into a savings account.", id: "Setiap minggu, dia memasukkan separuh keuntungannya ke rekening tabungan." },
      { speaker: "Nara", en: "At first, it was difficult because she wanted to buy new clothes. However, she kept her goal in mind.", id: "Awalnya sulit karena dia ingin membeli baju baru. Namun, dia tetap mengingat tujuannya." },
      { speaker: "Nara", en: "Now she has almost enough money for a laptop, which she needs for her online classes.", id: "Sekarang uangnya hampir cukup untuk laptop, yang dia butuhkan untuk kelas online." },
      { speaker: "Nara", en: "She believes that small steps every week can lead to a big result. Her friends are proud of her discipline.", id: "Dia percaya langkah kecil tiap minggu bisa membawa hasil besar. Teman-temannya bangga pada kedisiplinannya." },
    ],
    gloss: [
      { en: "handmade", id: "buatan tangan", example: "She sells handmade bags to customers in several cities.", exampleId: "Dia menjual tas buatan tangan ke pelanggan di beberapa kota." },
      { en: "profit", id: "keuntungan", example: "She puts half of her profit into a savings account.", exampleId: "Dia memasukkan separuh keuntungannya ke tabungan." },
      { en: "savings account", id: "rekening tabungan", example: "Every week, she puts half of her profit into a savings account.", exampleId: "Setiap minggu separuh keuntungan masuk rekening tabungan." },
      { en: "goal", id: "tujuan", example: "She kept her goal in mind.", exampleId: "Dia tetap mengingat tujuannya." },
      { en: "discipline", id: "kedisiplinan", example: "Her friends are proud of her discipline.", exampleId: "Teman-temannya bangga pada kedisiplinannya." },
    ],
    questions: [
      {
        q: "Dari mana uang tabungan Sinta berasal?",
        options: ["Toko online tas buatan tangan", "Gaji kantor", "Hadiah orang tua", "Menjual motor"],
        answer: "Toko online tas buatan tangan",
        why: "\"saving money from her small online shop. She sells handmade bags\" — dari toko online yang menjual tas buatan tangan.",
      },
      {
        q: "Berapa bagian keuntungan yang ditabung tiap minggu?",
        options: ["Separuh", "Sepertiga", "Semua", "Seperempat"],
        answer: "Separuh",
        why: "\"half of her profit\" — half artinya separuh.",
      },
      {
        q: "Untuk apa Sinta membutuhkan laptop?",
        options: ["Kelas online", "Bermain gim", "Mengedit video toko", "Hadiah untuk adik"],
        answer: "Kelas online",
        why: "\"a laptop, which she needs for her online classes\" — laptop untuk kelas online-nya.",
      },
    ],
    dictation: "Every week, she puts half of her profit into a savings account.",
    dictationId: "Setiap minggu, dia memasukkan separuh keuntungannya ke rekening tabungan.",
  },
  {
    id: "l-b1-3", level: "B1", kind: "percakapan",
    title: "A Problem at the Hotel", titleId: "Masalah di Hotel",
    topic: "Layanan & keluhan sopan",
    lines: [
      { speaker: "Tamu", en: "Excuse me, there is a problem with my room. The air conditioner is not working, and the room is very hot.", id: "Permisi, ada masalah dengan kamar saya. AC-nya tidak bekerja, dan kamarnya sangat panas." },
      { speaker: "Resepsionis", en: "I am very sorry about that, sir. Let me check. We have another room on the third floor.", id: "Mohon maaf, Pak. Saya periksa. Ada kamar lain di lantai tiga." },
      { speaker: "Tamu", en: "That would be great. Is it a quiet room? I need to sleep early tonight.", id: "Bagus sekali. Apakah kamarnya tenang? Saya perlu tidur awal malam ini." },
      { speaker: "Resepsionis", en: "Yes, it faces the garden, so it is quiet. I will send someone to help you move your bags.", id: "Ya, menghadap taman, jadi tenang. Saya kirim seseorang untuk membantu memindahkan tas Anda." },
      { speaker: "Resepsionis", en: "Breakfast is served from six to ten in the morning.", id: "Sarapan disajikan jam enam sampai sepuluh pagi." },
      { speaker: "Tamu", en: "Perfect. Thank you for your help.", id: "Sempurna. Terima kasih atas bantuannya." },
    ],
    gloss: [
      { en: "air conditioner", id: "pendingin ruangan (AC)", example: "The air conditioner is not working.", exampleId: "AC-nya tidak bekerja." },
      { en: "floor", id: "lantai (tingkat gedung)", example: "We have another room on the third floor.", exampleId: "Ada kamar lain di lantai tiga." },
      { en: "faces", id: "menghadap", example: "It faces the garden, so it is quiet.", exampleId: "Menghadap taman, jadi tenang." },
      { en: "move", id: "memindahkan", example: "I will send someone to help you move your bags.", exampleId: "Saya kirim seseorang membantu memindahkan tas Anda." },
      { en: "served", id: "disajikan", example: "Breakfast is served from six to ten in the morning.", exampleId: "Sarapan disajikan jam enam sampai sepuluh pagi." },
    ],
    questions: [
      {
        q: "Apa masalah di kamar tamu?",
        options: ["AC tidak bekerja, kamar panas", "Air kamar mandi mati", "Kamar terlalu berisik", "Kunci kamar hilang"],
        answer: "AC tidak bekerja, kamar panas",
        why: "\"The air conditioner is not working, and the room is very hot\".",
      },
      {
        q: "Apa solusi dari resepsionis?",
        options: ["Pindah ke kamar lantai tiga menghadap taman", "Memperbaiki AC malam itu juga", "Memberi kipas angin", "Mengembalikan uang tamu"],
        answer: "Pindah ke kamar lantai tiga menghadap taman",
        why: "\"another room on the third floor\" dan \"it faces the garden\" — kamar lain di lantai tiga menghadap taman.",
      },
      {
        q: "Sarapan disajikan jam berapa?",
        options: ["Jam enam sampai sepuluh pagi", "Jam tujuh sampai sembilan pagi", "Jam enam sampai delapan pagi", "Sepanjang hari"],
        answer: "Jam enam sampai sepuluh pagi",
        why: "\"Breakfast is served from six to ten in the morning\".",
      },
    ],
    dictation: "I will send someone to help you move your bags.",
    dictationId: "Saya akan mengirim seseorang untuk membantu Anda memindahkan tas.",
  },
  {
    id: "l-b1-4", level: "B1", kind: "monolog",
    title: "How to Cook Good Rice", titleId: "Cara Memasak Nasi yang Enak",
    topic: "Petunjuk & proses",
    lines: [
      { speaker: "Mrs Sari", en: "My grandmother taught me her method when I was twelve years old.", id: "Nenek mengajari saya caranya saat saya berumur dua belas tahun." },
      { speaker: "Mrs Sari", en: "Cooking rice looks easy, but many beginners make mistakes.", id: "Memasak nasi terlihat mudah, tetapi banyak pemula membuat kesalahan." },
      { speaker: "Mrs Sari", en: "First, wash the rice two or three times until the water becomes clearer.", id: "Pertama, cuci beras dua atau tiga kali sampai airnya lebih jernih." },
      { speaker: "Mrs Sari", en: "Then add water, but not too much, or the rice will become soft and sticky.", id: "Lalu tambahkan air, tetapi jangan terlalu banyak, atau nasi menjadi lembek dan lengket." },
      { speaker: "Mrs Sari", en: "After the rice cooker finishes, wait ten minutes before you open it. This waiting time lets the steam finish the cooking.", id: "Sesudah penanak nasi selesai, tunggu sepuluh menit sebelum membukanya. Waktu tunggu ini membiarkan uap menyelesaikan pemasakan." },
      { speaker: "Mrs Sari", en: "She always said that patience is the secret ingredient.", id: "Beliau selalu bilang kesabaran adalah bahan rahasianya." },
    ],
    gloss: [
      { en: "method", id: "cara / metode", example: "My grandmother taught me her method.", exampleId: "Nenek mengajari saya caranya." },
      { en: "beginner", id: "pemula", example: "Many beginners make mistakes.", exampleId: "Banyak pemula membuat kesalahan." },
      { en: "sticky", id: "lengket", example: "The rice will become soft and sticky.", exampleId: "Nasinya menjadi lembek dan lengket." },
      { en: "steam", id: "uap", example: "This waiting time lets the steam finish the cooking.", exampleId: "Waktu tunggu membiarkan uap menyelesaikan pemasakan." },
      { en: "patience", id: "kesabaran", example: "Patience is the secret ingredient.", exampleId: "Kesabaran adalah bahan rahasianya." },
    ],
    questions: [
      {
        q: "Kesalahan apa yang membuat nasi lembek dan lengket?",
        options: ["Air terlalu banyak", "Beras tidak dicuci", "Penanak dibuka terlalu cepat", "Beras terlalu sedikit"],
        answer: "Air terlalu banyak",
        why: "\"add water, but not too much, or the rice will become soft and sticky\" — air jangan terlalu banyak.",
      },
      {
        q: "Sesudah penanak selesai, tunggu berapa menit?",
        options: ["Sepuluh menit", "Lima menit", "Dua puluh menit", "Satu menit"],
        answer: "Sepuluh menit",
        why: "\"wait ten minutes before you open it\" — tunggu sepuluh menit sebelum dibuka.",
      },
      {
        q: "Menurut nenek, apa bahan rahasianya?",
        options: ["Kesabaran", "Garam", "Daun pandan", "Santan"],
        answer: "Kesabaran",
        why: "\"patience is the secret ingredient\" — kesabaran adalah bahan rahasianya.",
      },
    ],
    dictation: "This waiting time lets the steam finish the cooking.",
    dictationId: "Waktu tunggu ini membiarkan uap menyelesaikan pemasakan.",
  },

  // ============================ B2 ============================
  {
    id: "l-b2-1", level: "B2", kind: "percakapan",
    title: "A Job Interview", titleId: "Wawancara Kerja",
    topic: "Karier",
    lines: [
      { speaker: "Pewawancara", en: "Thank you for coming today. Could you tell me about your previous experience?", id: "Terima kasih sudah datang hari ini. Bisakah Anda menceritakan pengalaman sebelumnya?" },
      { speaker: "Raka", en: "Certainly. I worked as a customer service officer for three years, where I was responsible for handling complaints and training new staff.", id: "Tentu. Saya bekerja sebagai petugas layanan pelanggan selama tiga tahun, bertanggung jawab menangani keluhan dan melatih staf baru." },
      { speaker: "Pewawancara", en: "What was the most difficult situation you faced?", id: "Apa situasi tersulit yang pernah Anda hadapi?" },
      { speaker: "Raka", en: "Once, our system stopped working during the busiest hour. Although customers were upset, we explained the problem honestly and offered them a free drink while they waited.", id: "Pernah sistem kami berhenti bekerja pada jam tersibuk. Meskipun pelanggan kesal, kami menjelaskan masalahnya dengan jujur dan menawarkan minuman gratis selagi mereka menunggu." },
      { speaker: "Pewawancara", en: "That shows good judgement. Why do you want to join our company?", id: "Itu menunjukkan penilaian yang baik. Kenapa Anda ingin bergabung dengan perusahaan kami?" },
      { speaker: "Raka", en: "Because your company is known for treating customers fairly, and I would like to grow with a team that shares my values.", id: "Karena perusahaan Anda dikenal memperlakukan pelanggan dengan adil, dan saya ingin berkembang bersama tim yang sejalan dengan nilai saya." },
      { speaker: "Pewawancara", en: "We will inform you of the result within a week.", id: "Kami akan memberitahu hasilnya dalam seminggu." },
      { speaker: "Raka", en: "Thank you. I look forward to hearing from you.", id: "Terima kasih. Saya menantikan kabar dari Anda." },
    ],
    gloss: [
      { en: "previous", id: "sebelumnya", example: "Could you tell me about your previous experience?", exampleId: "Bisakah Anda menceritakan pengalaman sebelumnya?" },
      { en: "responsible for", id: "bertanggung jawab atas", example: "I was responsible for handling complaints and training new staff.", exampleId: "Saya bertanggung jawab menangani keluhan dan melatih staf baru." },
      { en: "complaint", id: "keluhan", example: "I was responsible for handling complaints.", exampleId: "Saya bertanggung jawab menangani keluhan." },
      { en: "judgement", id: "penilaian / pertimbangan", example: "That shows good judgement.", exampleId: "Itu menunjukkan penilaian yang baik." },
      { en: "values", id: "nilai-nilai (prinsip)", example: "A team that shares my values.", exampleId: "Tim yang sejalan dengan nilai saya." },
    ],
    questions: [
      {
        q: "What was Raka's previous job?",
        options: ["A customer service officer for three years", "A sales manager for five years", "A technician who repaired systems", "A trainer in a large bank"],
        answer: "A customer service officer for three years",
        why: "Raka bilang: \"I worked as a customer service officer for three years\".",
      },
      {
        q: "How did Raka's team handle the system failure?",
        options: ["They explained honestly and offered free drinks", "They closed the office until the next day", "They blamed the customers for waiting", "They gave everyone a refund immediately"],
        answer: "They explained honestly and offered free drinks",
        why: "\"we explained the problem honestly and offered them a free drink while they waited\".",
      },
      {
        q: "Why does Raka want to join this company?",
        options: ["It treats customers fairly and shares his values", "It pays the highest salary in the city", "It is close to his house", "His friend already works there"],
        answer: "It treats customers fairly and shares his values",
        why: "\"known for treating customers fairly\" dan \"a team that shares my values\".",
      },
      {
        q: "When will Raka hear the result?",
        options: ["Within a week", "Tomorrow morning", "In a month", "At the end of the interview"],
        answer: "Within a week",
        why: "\"We will inform you of the result within a week\" — dalam seminggu.",
      },
    ],
    dictation: "I was responsible for handling complaints and training new staff.",
    dictationId: "Saya bertanggung jawab menangani keluhan dan melatih staf baru.",
  },
  {
    id: "l-b2-2", level: "B2", kind: "monolog",
    title: "Why Cities Need Trees", titleId: "Kenapa Kota Butuh Pohon",
    topic: "Lingkungan",
    lines: [
      { speaker: "Emma", en: "Cities are becoming hotter every year, largely because concrete and asphalt absorb heat during the day and release it slowly at night.", id: "Kota makin panas tiap tahun, terutama karena beton dan aspal menyerap panas siang hari dan melepaskannya perlahan malam hari." },
      { speaker: "Emma", en: "Trees, however, can cool the streets around them by providing shade and releasing moisture into the air.", id: "Namun pohon bisa menyejukkan jalan di sekitarnya dengan memberi naungan dan melepaskan kelembapan ke udara." },
      { speaker: "Emma", en: "Research shows that a single large tree can reduce the temperature nearby by several degrees.", id: "Penelitian menunjukkan satu pohon besar bisa menurunkan suhu di dekatnya beberapa derajat." },
      { speaker: "Emma", en: "In addition, green areas encourage people to walk, exercise, and meet their neighbours, which improves both physical and mental health.", id: "Selain itu, area hijau mendorong orang berjalan, berolahraga, dan bertemu tetangga, yang meningkatkan kesehatan fisik dan mental." },
      { speaker: "Emma", en: "Unfortunately, many trees are cut down to make room for roads and buildings, and young replacements often die because nobody waters them during the dry season.", id: "Sayangnya, banyak pohon ditebang untuk memberi ruang jalan dan gedung, dan pohon pengganti muda sering mati karena tidak ada yang menyiramnya saat musim kemarau." },
      { speaker: "Emma", en: "A serious city plan therefore protects old trees first and employs local residents to care for new ones.", id: "Rencana kota yang serius karena itu melindungi pohon tua dulu dan mempekerjakan warga setempat merawat pohon baru." },
      { speaker: "Emma", en: "For these reasons, planting trees should be treated as an essential investment, not merely as decoration.", id: "Karena alasan-alasan ini, menanam pohon harus dianggap investasi penting, bukan sekadar hiasan." },
    ],
    gloss: [
      { en: "absorb", id: "menyerap", example: "Concrete and asphalt absorb heat during the day.", exampleId: "Beton dan aspal menyerap panas siang hari." },
      { en: "release", id: "melepaskan", example: "They release it slowly at night.", exampleId: "Mereka melepaskannya perlahan malam hari." },
      { en: "shade", id: "naungan / teduh", example: "Trees cool the streets by providing shade.", exampleId: "Pohon menyejukkan jalan dengan memberi naungan." },
      { en: "moisture", id: "kelembapan", example: "Releasing moisture into the air.", exampleId: "Melepaskan kelembapan ke udara." },
      { en: "essential", id: "sangat penting / mendasar", example: "Planting trees should be treated as an essential investment.", exampleId: "Menanam pohon harus dianggap investasi yang sangat penting." },
    ],
    questions: [
      {
        q: "Why do cities stay hot at night, according to the speaker?",
        options: ["Concrete and asphalt release stored heat slowly", "Trees release too much moisture", "People exercise in green areas", "Buildings block the wind completely"],
        answer: "Concrete and asphalt release stored heat slowly",
        why: "\"concrete and asphalt absorb heat during the day and release it slowly at night\".",
      },
      {
        q: "Which two benefits of trees are mentioned?",
        options: ["Cooling streets and encouraging healthy activity", "Producing fruit and timber for building", "Reducing traffic and noise from roads", "Attracting tourists and raising house prices"],
        answer: "Cooling streets and encouraging healthy activity",
        why: "Pohon \"cool the streets\" dan area hijau \"encourage people to walk, exercise\" yang menyehatkan.",
      },
      {
        q: "Why do young replacement trees often die?",
        options: ["Nobody waters them in the dry season", "They are planted too close to buildings", "Residents cut them for firewood", "The soil in cities is always poisonous"],
        answer: "Nobody waters them in the dry season",
        why: "\"young replacements often die because nobody waters them during the dry season\".",
      },
      {
        q: "What is the speaker's main conclusion?",
        options: ["Planting trees is an essential investment, not decoration", "Cities should stop building new roads", "Old trees matter less than new ones", "Green areas are only for exercise"],
        answer: "Planting trees is an essential investment, not decoration",
        why: "\"planting trees should be treated as an essential investment, not merely as decoration\".",
      },
    ],
    dictation: "Planting trees should be treated as an essential investment, not merely as decoration.",
    dictationId: "Menanam pohon harus dianggap investasi yang sangat penting, bukan sekadar hiasan.",
  },
  {
    id: "l-b2-3", level: "B2", kind: "percakapan",
    title: "Negotiating a Deadline", titleId: "Menegosiasikan Tenggat",
    topic: "Kerja & negosiasi",
    lines: [
      { speaker: "Maya", en: "I am afraid the report will not be ready by Friday. The data from the branch offices arrived two days late, and I have already checked half of the numbers.", id: "Saya khawatir laporannya tidak siap hari Jumat. Data dari kantor cabang datang dua hari terlambat, dan saya sudah memeriksa separuh angkanya." },
      { speaker: "Mr Danu", en: "I understand, but the directors expect it on Monday morning. What do you suggest?", id: "Saya paham, tetapi direksi mengharapkannya Senin pagi. Apa usulan Anda?" },
      { speaker: "Maya", en: "If I focus only on the sales figures, I can finish the main report by Friday and send the detailed tables on Monday.", id: "Kalau saya fokus hanya pada angka penjualan, laporan utama selesai Jumat dan tabel rinci saya kirim Senin." },
      { speaker: "Mr Danu", en: "That seems reasonable. However, please make sure the figures are accurate, even if the report is shorter.", id: "Itu masuk akal. Namun pastikan angkanya akurat, meskipun laporannya lebih pendek." },
      { speaker: "Maya", en: "Of course. I would rather submit a shorter report than one with mistakes.", id: "Tentu. Saya lebih memilih menyerahkan laporan lebih pendek daripada yang ada kesalahannya." },
      { speaker: "Mr Danu", en: "Send me a draft on Thursday evening so that I can review it before the meeting.", id: "Kirim draf Kamis malam supaya saya bisa meninjaunya sebelum rapat." },
      { speaker: "Maya", en: "I will. Thank you for being flexible.", id: "Baik. Terima kasih sudah fleksibel." },
    ],
    gloss: [
      { en: "branch office", id: "kantor cabang", example: "The data from the branch offices arrived two days late.", exampleId: "Data dari kantor cabang datang dua hari terlambat." },
      { en: "figures", id: "angka-angka (data)", example: "If I focus only on the sales figures.", exampleId: "Kalau saya fokus hanya pada angka penjualan." },
      { en: "accurate", id: "akurat / tepat", example: "Make sure the figures are accurate.", exampleId: "Pastikan angkanya akurat." },
      { en: "rather", id: "lebih memilih", example: "I would rather submit a shorter report than one with mistakes.", exampleId: "Saya lebih memilih laporan pendek daripada yang salah." },
      { en: "draft", id: "draf / rancangan awal", example: "Send me a draft on Thursday evening.", exampleId: "Kirim draf Kamis malam." },
    ],
    questions: [
      {
        q: "Why will Maya's report be late?",
        options: ["Branch office data arrived two days late", "She was ill for a week", "The directors changed the topic", "Her computer broke down"],
        answer: "Branch office data arrived two days late",
        why: "\"The data from the branch offices arrived two days late\".",
      },
      {
        q: "What does Maya propose?",
        options: ["Main report on Friday, detailed tables on Monday", "Sending everything the following Friday", "Asking another team to write it", "Cancelling the directors' meeting"],
        answer: "Main report on Friday, detailed tables on Monday",
        why: "\"finish the main report by Friday and send the detailed tables on Monday\".",
      },
      {
        q: "What condition does Mr Danu set?",
        options: ["The figures must be accurate, even if shorter", "The report must be longer than usual", "Maya must work through the weekend", "The tables must come first"],
        answer: "The figures must be accurate, even if shorter",
        why: "\"make sure the figures are accurate, even if the report is shorter\".",
      },
      {
        q: "When must Maya send the draft?",
        options: ["Thursday evening", "Friday morning", "Monday before the meeting", "Wednesday afternoon"],
        answer: "Thursday evening",
        why: "\"Send me a draft on Thursday evening\".",
      },
    ],
    dictation: "I would rather submit a shorter report than one with mistakes.",
    dictationId: "Saya lebih memilih menyerahkan laporan yang lebih pendek daripada laporan yang ada kesalahannya.",
  },
  {
    id: "l-b2-4", level: "B2", kind: "monolog",
    title: "The Night Market Economy", titleId: "Ekonomi Pasar Malam",
    topic: "Ekonomi lokal",
    lines: [
      { speaker: "Qori", en: "Night markets play an important role in many Indonesian towns.", id: "Pasar malam memainkan peran penting di banyak kota Indonesia." },
      { speaker: "Qori", en: "For small traders, the rent for a stall is far cheaper than renting a shop, so they can start a business with limited capital.", id: "Bagi pedagang kecil, sewa lapak jauh lebih murah daripada menyewa toko, jadi mereka bisa mulai usaha dengan modal terbatas." },
      { speaker: "Qori", en: "Customers, meanwhile, enjoy a wide variety of food at affordable prices.", id: "Sementara itu pelanggan menikmati beragam makanan dengan harga terjangkau." },
      { speaker: "Qori", en: "However, traders face serious challenges, including unpredictable weather and rising ingredient costs.", id: "Namun pedagang menghadapi tantangan serius, termasuk cuaca tak menentu dan biaya bahan yang naik." },
      { speaker: "Qori", en: "Some have begun accepting digital payments, which attracts younger customers who rarely carry cash.", id: "Sebagian mulai menerima pembayaran digital, yang menarik pelanggan muda yang jarang membawa uang tunai." },
      { speaker: "Qori", en: "Local governments could help by providing clean water, better lighting, and clear rules about where stalls may stand.", id: "Pemerintah daerah bisa membantu dengan menyediakan air bersih, penerangan lebih baik, dan aturan jelas soal tempat lapak." },
      { speaker: "Qori", en: "With such support, night markets can remain lively without blocking traffic or leaving rubbish behind.", id: "Dengan dukungan seperti itu, pasar malam bisa tetap ramai tanpa menghalangi lalu lintas atau meninggalkan sampah." },
      { speaker: "Qori", en: "Although the market looks informal, it supports hundreds of families and keeps money circulating within the local community.", id: "Meskipun pasar terlihat informal, ia menopang ratusan keluarga dan menjaga uang berputar di masyarakat setempat." },
    ],
    gloss: [
      { en: "stall", id: "lapak / kios kecil", example: "The rent for a stall is far cheaper than renting a shop.", exampleId: "Sewa lapak jauh lebih murah daripada menyewa toko." },
      { en: "capital", id: "modal", example: "They can start a business with limited capital.", exampleId: "Mereka bisa mulai usaha dengan modal terbatas." },
      { en: "affordable", id: "terjangkau (harga)", example: "A wide variety of food at affordable prices.", exampleId: "Beragam makanan dengan harga terjangkau." },
      { en: "unpredictable", id: "tak menentu / sulit diramal", example: "Challenges including unpredictable weather.", exampleId: "Tantangan termasuk cuaca tak menentu." },
      { en: "circulating", id: "berputar (uang)", example: "It keeps money circulating within the local community.", exampleId: "Ia menjaga uang berputar di masyarakat setempat." },
    ],
    questions: [
      {
        q: "Why do small traders choose night market stalls?",
        options: ["Rent is far cheaper than a shop", "They do not need any capital at all", "Customers there always pay more", "The government gives them free goods"],
        answer: "Rent is far cheaper than a shop",
        why: "\"the rent for a stall is far cheaper than renting a shop\".",
      },
      {
        q: "Which challenges do traders face?",
        options: ["Unpredictable weather and rising ingredient costs", "Too many customers and long queues", "A lack of digital payment machines", "Rules that ban food stalls"],
        answer: "Unpredictable weather and rising ingredient costs",
        why: "\"unpredictable weather and rising ingredient costs\".",
      },
      {
        q: "Why do some traders accept digital payments?",
        options: ["To attract younger customers who rarely carry cash", "Because cash is now illegal at markets", "To avoid paying rent for their stall", "Because banks asked them to"],
        answer: "To attract younger customers who rarely carry cash",
        why: "\"attracts younger customers who rarely carry cash\".",
      },
      {
        q: "What support does the speaker suggest from local government?",
        options: ["Clean water, better lighting, and clear stall rules", "Free shops for every trader", "Closing roads every night", "Lower prices for all food"],
        answer: "Clean water, better lighting, and clear stall rules",
        why: "\"providing clean water, better lighting, and clear rules about where stalls may stand\".",
      },
    ],
    dictation: "It supports hundreds of families and keeps money circulating within the local community.",
    dictationId: "Ia menopang ratusan keluarga dan menjaga uang berputar di masyarakat setempat.",
  },

  // ============================ C1 ============================
  {
    id: "l-c1-1", level: "C1", kind: "percakapan",
    title: "Discussing Remote Work", titleId: "Membahas Kerja Jarak Jauh",
    topic: "Kerja modern & argumen",
    lines: [
      { speaker: "Bimo", en: "Our company is deciding whether to make remote work permanent.", id: "Perusahaan kami sedang memutuskan apakah kerja jarak jauh dijadikan permanen." },
      { speaker: "Laras", en: "Working from home has given me back two hours a day that I used to spend commuting. I am noticeably more productive, particularly in the mornings.", id: "Kerja dari rumah mengembalikan dua jam sehari yang dulu habis untuk perjalanan. Saya jelas lebih produktif, terutama pagi hari." },
      { speaker: "Bimo", en: "I see the appeal, but I worry that junior employees miss out on the informal learning that happens when they overhear experienced colleagues solving problems.", id: "Saya paham daya tariknya, tetapi saya khawatir karyawan junior kehilangan pembelajaran informal yang terjadi saat mereka mendengar rekan berpengalaman memecahkan masalah." },
      { speaker: "Laras", en: "That is a fair point. Perhaps the answer is not choosing one extreme, but designing hybrid arrangements deliberately, with office days reserved for collaboration and mentoring.", id: "Itu poin yang masuk akal. Mungkin jawabannya bukan memilih satu ekstrem, melainkan merancang pengaturan hibrida dengan sengaja, hari kantor khusus untuk kolaborasi dan pendampingan." },
      { speaker: "Bimo", en: "I could support that, provided companies measure results rather than hours. Otherwise, remote work simply becomes a new form of surveillance.", id: "Saya bisa mendukung itu, asal perusahaan mengukur hasil, bukan jam. Kalau tidak, kerja jarak jauh hanya menjadi bentuk pengawasan baru." },
      { speaker: "Bimo", en: "There is also the question of who can afford a quiet room and a reliable internet connection at home.", id: "Ada juga pertanyaan siapa yang mampu punya ruang tenang dan internet andal di rumah." },
      { speaker: "Laras", en: "Which is why employers should contribute to those costs instead of assuming everyone starts from the same position.", id: "Karena itulah perusahaan sebaiknya ikut menanggung biaya itu, bukan menganggap semua orang mulai dari posisi yang sama." },
      { speaker: "Laras", en: "Trust, clear expectations, and occasional face-to-face contact matter far more than physical presence. If we get that balance right, both the company and its employees stand to gain.", id: "Kepercayaan, harapan yang jelas, dan kontak tatap muka sesekali jauh lebih penting daripada kehadiran fisik. Kalau keseimbangan itu tepat, perusahaan dan karyawan sama-sama diuntungkan." },
    ],
    gloss: [
      { en: "commuting", id: "perjalanan pulang-pergi kerja", example: "Two hours a day that I used to spend commuting.", exampleId: "Dua jam sehari yang dulu habis untuk perjalanan kerja." },
      { en: "overhear", id: "mendengar tanpa sengaja", example: "When they overhear experienced colleagues solving problems.", exampleId: "Saat mereka mendengar rekan berpengalaman memecahkan masalah." },
      { en: "hybrid", id: "hibrida / campuran", example: "Designing hybrid arrangements deliberately.", exampleId: "Merancang pengaturan hibrida dengan sengaja." },
      { en: "surveillance", id: "pengawasan ketat", example: "Remote work simply becomes a new form of surveillance.", exampleId: "Kerja jarak jauh hanya menjadi bentuk pengawasan baru." },
      { en: "stand to gain", id: "berpeluang diuntungkan", example: "Both the company and its employees stand to gain.", exampleId: "Perusahaan dan karyawan sama-sama berpeluang diuntungkan." },
    ],
    questions: [
      {
        q: "What benefit does Laras mention first?",
        options: ["She saves two hours of commuting and is more productive", "She can work from any country", "Her salary increased when she stayed home", "She no longer needs meetings at all"],
        answer: "She saves two hours of commuting and is more productive",
        why: "\"given me back two hours a day that I used to spend commuting. I am noticeably more productive\".",
      },
      {
        q: "What is Bimo's main worry about remote work?",
        options: ["Junior employees miss informal learning from colleagues", "Productivity always falls at home", "Companies will close their offices too quickly", "Employees will refuse to return for meetings"],
        answer: "Junior employees miss informal learning from colleagues",
        why: "\"junior employees miss out on the informal learning that happens when they overhear experienced colleagues\".",
      },
      {
        q: "What arrangement do they both seem to accept?",
        options: ["A deliberate hybrid model with office days for collaboration", "Fully remote work with hourly monitoring", "Returning to the office five days a week", "Letting each manager decide without any rules"],
        answer: "A deliberate hybrid model with office days for collaboration",
        why: "\"designing hybrid arrangements deliberately, with office days reserved for collaboration and mentoring\" dan Bimo menjawab \"I could support that\".",
      },
      {
        q: "According to Laras, what matters more than physical presence?",
        options: ["Trust, clear expectations, and occasional face-to-face contact", "A quiet room and fast internet", "Measuring hours precisely", "Working only in the mornings"],
        answer: "Trust, clear expectations, and occasional face-to-face contact",
        why: "\"Trust, clear expectations, and occasional face-to-face contact matter far more than physical presence\".",
      },
    ],
    dictation: "Trust, clear expectations, and occasional face-to-face contact matter far more than physical presence.",
    dictationId: "Kepercayaan, harapan yang jelas, dan kontak tatap muka sesekali jauh lebih penting daripada kehadiran fisik.",
  },
  {
    id: "l-c1-2", level: "C1", kind: "monolog",
    title: "The Science of Sleep", titleId: "Ilmu tentang Tidur",
    topic: "Sains & kesehatan",
    lines: [
      { speaker: "Emma", en: "Sleep is often treated as a luxury that busy people can sacrifice, yet research consistently shows that it is fundamental to memory, mood, and physical health.", id: "Tidur sering dianggap kemewahan yang bisa dikorbankan orang sibuk, padahal penelitian konsisten menunjukkan tidur mendasar bagi ingatan, suasana hati, dan kesehatan fisik." },
      { speaker: "Emma", en: "During deep sleep, the brain consolidates what we have learned, transferring fragile new memories into more stable long-term storage.", id: "Selama tidur nyenyak, otak mengonsolidasikan yang kita pelajari, memindahkan ingatan baru yang rapuh ke penyimpanan jangka panjang yang lebih stabil." },
      { speaker: "Emma", en: "When sleep is cut short, this process is disrupted, which is why students who study all night frequently remember less than those who rest properly.", id: "Saat tidur dipotong, proses ini terganggu; itulah sebabnya siswa yang belajar semalaman sering mengingat lebih sedikit daripada yang beristirahat cukup." },
      { speaker: "Emma", en: "Chronic sleep deprivation also raises the risk of heart disease and diabetes.", id: "Kurang tidur kronis juga menaikkan risiko penyakit jantung dan diabetes." },
      { speaker: "Emma", en: "Interestingly, the quality of sleep matters as much as its length, since alcohol and late-night screen use can fragment the natural cycles even when total hours appear sufficient.", id: "Menariknya, kualitas tidur sama pentingnya dengan lamanya, karena alkohol dan layar larut malam bisa memecah siklus alami meski total jam tampak cukup." },
      { speaker: "Emma", en: "Experts therefore recommend a regular schedule, a cool dark room, and a wind-down period without bright light before bed.", id: "Karena itu ahli menganjurkan jadwal teratur, kamar sejuk dan gelap, serta masa tenang tanpa cahaya terang sebelum tidur." },
      { speaker: "Emma", en: "None of this requires expensive equipment, only the discipline to treat rest as part of the work itself.", id: "Semua ini tidak butuh peralatan mahal, hanya disiplin menganggap istirahat bagian dari pekerjaan itu sendiri." },
      { speaker: "Emma", en: "In short, protecting sleep is not laziness; it is one of the most effective investments a person can make in their own performance.", id: "Singkatnya, menjaga tidur bukan kemalasan; itu salah satu investasi paling efektif untuk kinerja diri sendiri." },
    ],
    gloss: [
      { en: "sacrifice", id: "mengorbankan", example: "A luxury that busy people can sacrifice.", exampleId: "Kemewahan yang bisa dikorbankan orang sibuk." },
      { en: "consolidates", id: "mengonsolidasikan / memantapkan", example: "The brain consolidates what we have learned.", exampleId: "Otak memantapkan yang kita pelajari." },
      { en: "fragile", id: "rapuh", example: "Transferring fragile new memories into long-term storage.", exampleId: "Memindahkan ingatan baru yang rapuh ke penyimpanan jangka panjang." },
      { en: "disrupted", id: "terganggu", example: "When sleep is cut short, this process is disrupted.", exampleId: "Saat tidur dipotong, proses ini terganggu." },
      { en: "deprivation", id: "kekurangan (kurang tidur)", example: "Chronic sleep deprivation raises the risk of heart disease.", exampleId: "Kurang tidur kronis menaikkan risiko penyakit jantung." },
    ],
    questions: [
      {
        q: "What happens during deep sleep, according to the speaker?",
        options: ["The brain moves fragile memories into long-term storage", "The brain stops working completely", "New memories are erased to save space", "The body produces extra energy for the next day"],
        answer: "The brain moves fragile memories into long-term storage",
        why: "\"the brain consolidates what we have learned, transferring fragile new memories into more stable long-term storage\".",
      },
      {
        q: "Why do all-night students often remember less?",
        options: ["Cutting sleep short disrupts memory consolidation", "They study material that is too difficult", "Coffee prevents them from concentrating", "They forget to take notes during class"],
        answer: "Cutting sleep short disrupts memory consolidation",
        why: "\"When sleep is cut short, this process is disrupted, which is why students who study all night frequently remember less\".",
      },
      {
        q: "What can fragment sleep cycles even when hours seem sufficient?",
        options: ["Alcohol and late-night screen use", "A cool, dark room", "A regular schedule", "Exercising in the morning"],
        answer: "Alcohol and late-night screen use",
        why: "\"alcohol and late-night screen use can fragment the natural cycles\".",
      },
      {
        q: "How does the speaker finally describe protecting sleep?",
        options: ["An effective investment in one's own performance", "A luxury for people with free time", "A sign of laziness in busy people", "Something that requires expensive equipment"],
        answer: "An effective investment in one's own performance",
        why: "\"protecting sleep is not laziness; it is one of the most effective investments a person can make in their own performance\".",
      },
    ],
    dictation: "Protecting sleep is not laziness; it is one of the most effective investments a person can make in their own performance.",
    dictationId: "Menjaga tidur bukan kemalasan; itu salah satu investasi paling efektif yang bisa dilakukan seseorang untuk kinerjanya.",
  },
  {
    id: "l-c1-3", level: "C1", kind: "percakapan",
    title: "Questioning a Painting", titleId: "Mempertanyakan Sebuah Lukisan",
    topic: "Seni & pendapat",
    lines: [
      { speaker: "Pengunjung", en: "I have been standing here for ten minutes, and I still cannot decide whether I like it. This painting looks almost unfinished. Were the rough brushstrokes intentional, or did the artist simply run out of time?", id: "Saya sudah berdiri di sini sepuluh menit dan masih belum bisa memutuskan suka atau tidak. Lukisan ini tampak hampir belum selesai. Sapuan kuas kasarnya disengaja, atau pelukisnya kehabisan waktu?" },
      { speaker: "Pemandu", en: "They were very much intentional. By the late nineteenth century, many painters had begun to reject smooth, polished surfaces, arguing that visible brushwork conveyed movement and emotion more honestly.", id: "Sangat disengaja. Pada akhir abad kesembilan belas, banyak pelukis mulai menolak permukaan halus mengilap, berpendapat sapuan kuas yang terlihat menyampaikan gerak dan emosi lebih jujur." },
      { speaker: "Pengunjung", en: "So what looked like carelessness was actually a deliberate statement?", id: "Jadi yang tampak seperti kecerobohan sebenarnya pernyataan yang disengaja?" },
      { speaker: "Pemandu", en: "Precisely. Critics at the time were scandalised, but the technique eventually reshaped how later generations understood art. What we now admire as revolutionary was once dismissed as incompetent.", id: "Tepat sekali. Kritikus saat itu terkejut, tetapi teknik itu akhirnya mengubah cara generasi berikutnya memahami seni. Yang kini kita kagumi sebagai revolusioner dulu dicap tidak becus." },
      { speaker: "Pemandu", en: "If you step back a few metres, the separate strokes merge into shimmering light on the water.", id: "Kalau mundur beberapa meter, sapuan terpisah itu menyatu menjadi cahaya berkilau di atas air." },
      { speaker: "Pengunjung", en: "You are right. From here it almost seems to move. The roughness is the point, not a flaw.", id: "Anda benar. Dari sini hampir tampak bergerak. Kekasarannya adalah intinya, bukan cacatnya." },
      { speaker: "Pemandu", en: "Notice how the horizon dissolves rather than ends; the painter wanted atmosphere, not outline.", id: "Perhatikan cakrawalanya larut, bukan berakhir tegas; pelukisnya menginginkan suasana, bukan garis tepi." },
      { speaker: "Pemandu", en: "That uncertainty is often where genuine appreciation begins.", id: "Ketidakpastian itu sering menjadi awal penghargaan yang tulus." },
    ],
    gloss: [
      { en: "brushstrokes", id: "sapuan kuas", example: "Were the rough brushstrokes intentional?", exampleId: "Sapuan kuas kasarnya disengaja?" },
      { en: "polished", id: "halus mengilap", example: "Painters had begun to reject smooth, polished surfaces.", exampleId: "Pelukis mulai menolak permukaan halus mengilap." },
      { en: "conveyed", id: "menyampaikan (rasa/gerak)", example: "Visible brushwork conveyed movement and emotion more honestly.", exampleId: "Sapuan kuas terlihat menyampaikan gerak dan emosi lebih jujur." },
      { en: "scandalised", id: "terkejut / tersinggung hebat", example: "Critics at the time were scandalised.", exampleId: "Kritikus saat itu terkejut hebat." },
      { en: "dismissed", id: "dicap remeh / ditolak", example: "What we now admire as revolutionary was once dismissed as incompetent.", exampleId: "Yang kini dikagumi sebagai revolusioner dulu dicap tidak becus." },
    ],
    questions: [
      {
        q: "What puzzled the visitor about the painting?",
        options: ["It looked unfinished, with rough brushstrokes", "It was too large for the room", "Its colours had faded badly", "Nobody knew who painted it"],
        answer: "It looked unfinished, with rough brushstrokes",
        why: "\"This painting looks almost unfinished. Were the rough brushstrokes intentional...?\"",
      },
      {
        q: "Why did late nineteenth-century painters reject polished surfaces?",
        options: ["Visible brushwork conveyed movement and emotion more honestly", "Smooth paint was too expensive", "Critics demanded rougher paintings", "They wanted to finish paintings faster"],
        answer: "Visible brushwork conveyed movement and emotion more honestly",
        why: "\"visible brushwork conveyed movement and emotion more honestly\".",
      },
      {
        q: "How did critics at the time react?",
        options: ["They were scandalised and called it incompetent", "They immediately praised it as revolutionary", "They ignored the paintings completely", "They bought every painting at once"],
        answer: "They were scandalised and called it incompetent",
        why: "\"Critics at the time were scandalised\" dan karya itu \"dismissed as incompetent\".",
      },
      {
        q: "What happens when the visitor steps back?",
        options: ["The strokes merge into shimmering light on water", "The painting looks even rougher", "The colours disappear", "The frame becomes more visible"],
        answer: "The strokes merge into shimmering light on water",
        why: "\"the separate strokes merge into shimmering light on the water\".",
      },
    ],
    dictation: "What we now admire as revolutionary was once dismissed as incompetent.",
    dictationId: "Yang kini kita kagumi sebagai revolusioner dulu dicap tidak becus.",
  },
  {
    id: "l-c1-4", level: "C1", kind: "monolog",
    title: "Why Languages Disappear", titleId: "Kenapa Bahasa Punah",
    topic: "Bahasa & budaya",
    lines: [
      { speaker: "Emma", en: "Every two weeks, somewhere in the world, the last speaker of a language dies, and with that person vanishes a unique way of describing the natural world.", id: "Setiap dua minggu, di suatu tempat di dunia, penutur terakhir sebuah bahasa meninggal, dan bersama orang itu lenyap cara unik menggambarkan alam." },
      { speaker: "Emma", en: "Languages encode knowledge about local plants, weather patterns, and histories that were never written down.", id: "Bahasa menyimpan pengetahuan tentang tanaman setempat, pola cuaca, dan sejarah yang tidak pernah ditulis." },
      { speaker: "Emma", en: "Their decline is rarely caused by a lack of value; more often, children are discouraged from speaking them at school, or economic pressure forces families towards a dominant language.", id: "Kemundurannya jarang karena kurang berharga; lebih sering anak dilarang memakainya di sekolah, atau tekanan ekonomi memaksa keluarga ke bahasa dominan." },
      { speaker: "Emma", en: "Indonesia, with hundreds of living languages, illustrates both the richness at stake and the speed at which smaller tongues can retreat when television, schooling, and migration all reward the national language.", id: "Indonesia, dengan ratusan bahasa hidup, menunjukkan kekayaan yang dipertaruhkan sekaligus kecepatan bahasa kecil mundur ketika televisi, sekolah, dan migrasi semuanya menguntungkan bahasa nasional." },
      { speaker: "Emma", en: "Yet the same technologies can be turned around: a phone recording of a grandmother's story may become the textbook her great-grandchildren learn from.", id: "Namun teknologi yang sama bisa dibalik: rekaman ponsel cerita seorang nenek bisa menjadi buku pelajaran bagi cicitnya." },
      { speaker: "Emma", en: "Fortunately, revival is possible when communities record elders, teach children, and create media in their own tongue.", id: "Untungnya, kebangkitan mungkin terjadi saat masyarakat merekam para tetua, mengajar anak, dan membuat media dalam bahasa mereka sendiri." },
      { speaker: "Emma", en: "The choice, therefore, is not between tradition and progress, but whether progress will make room for more than one voice.", id: "Pilihannya karena itu bukan antara tradisi dan kemajuan, melainkan apakah kemajuan memberi ruang bagi lebih dari satu suara." },
      { speaker: "Emma", en: "Saving a language, ultimately, means saving a community's memory of itself.", id: "Menyelamatkan bahasa, pada akhirnya, berarti menyelamatkan ingatan masyarakat tentang dirinya." },
    ],
    gloss: [
      { en: "vanishes", id: "lenyap", example: "With that person vanishes a unique way of describing the natural world.", exampleId: "Bersama orang itu lenyap cara unik menggambarkan alam." },
      { en: "encode", id: "menyimpan / mengkodekan", example: "Languages encode knowledge about local plants.", exampleId: "Bahasa menyimpan pengetahuan tentang tanaman setempat." },
      { en: "decline", id: "kemunduran", example: "Their decline is rarely caused by a lack of value.", exampleId: "Kemundurannya jarang karena kurang berharga." },
      { en: "discouraged", id: "dilarang / dibuat enggan", example: "Children are discouraged from speaking them at school.", exampleId: "Anak dibuat enggan memakainya di sekolah." },
      { en: "revival", id: "kebangkitan kembali", example: "Revival is possible when communities record elders.", exampleId: "Kebangkitan mungkin saat masyarakat merekam para tetua." },
    ],
    questions: [
      {
        q: "What is lost when the last speaker of a language dies?",
        options: ["A unique way of describing the natural world", "Only a list of old words", "The community's written history books", "A television programme in that language"],
        answer: "A unique way of describing the natural world",
        why: "\"with that person vanishes a unique way of describing the natural world\".",
      },
      {
        q: "What usually causes a language to decline?",
        options: ["School discouragement and economic pressure", "A lack of value in the language itself", "Bad weather destroying villages", "People forgetting how to speak"],
        answer: "School discouragement and economic pressure",
        why: "\"children are discouraged from speaking them at school, or economic pressure forces families towards a dominant language\".",
      },
      {
        q: "How can technology help save a language?",
        options: ["A phone recording of a grandmother's story can teach great-grandchildren", "Television can replace local schools", "Migration spreads the national language faster", "Apps can invent new words automatically"],
        answer: "A phone recording of a grandmother's story can teach great-grandchildren",
        why: "\"a phone recording of a grandmother's story may become the textbook her great-grandchildren learn from\".",
      },
      {
        q: "What is the speaker's final point?",
        options: ["Saving a language means saving a community's memory of itself", "Progress must replace tradition completely", "Only national languages deserve media", "Recording elders is no longer useful"],
        answer: "Saving a language means saving a community's memory of itself",
        why: "\"Saving a language, ultimately, means saving a community's memory of itself\".",
      },
    ],
    dictation: "Saving a language, ultimately, means saving a community's memory of itself.",
    dictationId: "Menyelamatkan bahasa, pada akhirnya, berarti menyelamatkan ingatan masyarakat tentang dirinya.",
  },
  {
    id: "l-c1-5", level: "C1", kind: "percakapan",
    title: "The Last Three Thousand", titleId: "Tiga Ribu Terakhir",
    topic: "Belajar bahasa & target",
    lines: [
      { speaker: "Sari", en: "Budi, you look tired of waiting for fluency. What changed this month?", id: "Budi, kamu tampak lelah menunggu kelancaran. Apa yang berubah bulan ini?" },
      { speaker: "Budi", en: "I made a decision. Instead of collecting rare words, I take into account the words I need every day.", id: "Saya membuat keputusan. Alih-alih mengumpulkan kata langka, saya mempertimbangkan kata yang kubutuhkan setiap hari." },
      { speaker: "Sari", en: "As a result, you speak more, even though you still make a mistake in almost every sentence.", id: "Akibatnya kamu bicara lebih banyak, meskipun masih membuat kesalahan hampir tiap kalimat." },
      { speaker: "Budi", en: "Exactly. I learn from mistakes, keep in mind my goal, and pay attention to feedback.", id: "Tepat. Saya belajar dari kesalahan, mengingat tujuan, dan memperhatikan masukan." },
      { speaker: "Sari", en: "On the other hand, three thousand words will not make you a translator tomorrow.", id: "Di sisi lain, tiga ribu kata tidak menjadikanmu penerjemah besok." },
      { speaker: "Budi", en: "True, but they help me get a job, support a family, and have a conversation without fear.", id: "Benar, tetapi kata itu membantuku mendapat pekerjaan, menghidupi keluarga, dan bercakap-cakap tanpa takut." },
      { speaker: "Sari", en: "So the plan is to set priorities, take a break when stressed, and stay focused.", id: "Jadi rencananya menetapkan prioritas, beristirahat saat stres, dan tetap fokus." },
      { speaker: "Sari", en: "And when you deal with problems at work, do these words really help you solve a problem calmly?", id: "Dan saat menghadapi masalah di kerja, apakah kata ini benar membantumu menyelesaikan masalah dengan tenang?" },
      { speaker: "Budi", en: "They do. I can explain the problem, offer a solution, and reach an agreement without losing confidence or patience.", id: "Benar. Saya bisa menjelaskan masalah, menawarkan solusi, dan mencapai kesepakatan tanpa kehilangan kepercayaan diri atau kesabaran." },
      { speaker: "Sari", en: "Then keep in touch with your teacher, receive feedback every week, and make the most of every conversation you join.", id: "Kalau begitu tetaplah berhubungan dengan gurumu, terima masukan tiap minggu, dan manfaatkan setiap percakapan yang kamu ikuti." },
      { speaker: "Budi", en: "In conclusion, small daily progress beats perfect plans that never start.", id: "Kesimpulannya, kemajuan harian kecil mengalahkan rencana sempurna yang tidak pernah mulai." },
    ],
    gloss: [
      { en: "tired of waiting", id: "lelah menunggu", example: "You look tired of waiting for fluency.", exampleId: "Kamu tampak lelah menunggu kelancaran." },
      { en: "take into account", id: "mempertimbangkan", example: "I take into account the words I need every day.", exampleId: "Saya mempertimbangkan kata yang kubutuhkan setiap hari." },
      { en: "learn from mistakes", id: "belajar dari kesalahan", example: "I learn from mistakes and keep in mind my goal.", exampleId: "Saya belajar dari kesalahan dan mengingat tujuan." },
      { en: "on the other hand", id: "di sisi lain", example: "On the other hand, three thousand words will not make you a translator tomorrow.", exampleId: "Di sisi lain, tiga ribu kata tidak menjadikanmu penerjemah besok." },
      { en: "in conclusion", id: "kesimpulannya", example: "In conclusion, small daily progress beats perfect plans.", exampleId: "Kesimpulannya, kemajuan harian kecil mengalahkan rencana sempurna." },
    ],
    questions: [
      { q: "What decision did Budi make?", options: ["To focus on everyday words instead of rare words", "To stop speaking English", "To memorise a dictionary", "To wait for fluency"], answer: "To focus on everyday words instead of rare words", why: "\"Instead of collecting rare words, I take into account the words I need every day\"." },
      { q: "What happens as a result?", options: ["He speaks more despite mistakes", "He never makes mistakes", "He becomes a translator tomorrow", "He stops needing feedback"], answer: "He speaks more despite mistakes", why: "\"you speak more, even though you still make a mistake\"." },
      { q: "What do three thousand words help Budi do?", options: ["Get a job, support a family, and converse without fear", "Avoid all work", "Skip daily practice", "Forget his goal"], answer: "Get a job, support a family, and converse without fear", why: "\"they help me get a job, support a family, and have a conversation without fear\"." },
      { q: "What is Budi's conclusion?", options: ["Small daily progress beats perfect plans that never start", "Perfect plans matter most", "Rare words come first", "Stress means stop learning"], answer: "Small daily progress beats perfect plans that never start", why: "\"In conclusion, small daily progress beats perfect plans that never start\"." },
    ],
    dictation: "In conclusion, small daily progress beats perfect plans that never start.",
    dictationId: "Kesimpulannya, kemajuan harian kecil mengalahkan rencana sempurna yang tidak pernah mulai.",
  },
];

export const LISTENING_STATS = (() => {
  const perLevel = LISTENING_LEVELS.map((level) => {
    const items = LISTENINGS.filter((r) => r.level === level);
    const words = items.reduce((sum, r) => sum + listeningWordCount(r), 0);
    return {
      level,
      count: items.length,
      words,
      avg: items.length ? Math.round(words / items.length) : 0,
    };
  });
  return {
    totalItems: LISTENINGS.length,
    totalWords: perLevel.reduce((sum, x) => sum + x.words, 0),
    totalGloss: LISTENINGS.reduce((sum, r) => sum + r.gloss.length, 0),
    perLevel,
  };
})();

/**
 * Bentuk tidak beraturan kata fokus (r44): kata ulangan yang dipakai
 * dalam bentuk kemarin/sudah (admitted, stole, went) tetap terhitung
 * muncul lagi, bukan hanya bentuk dasarnya.
 */
const FOCUS_IRREGULAR: Record<string, string[]> = {
  bend: ["bent"], deal: ["dealt"], forbid: ["forbade", "forbidden"],
  prove: ["proven"], seek: ["sought"], shake: ["shook", "shaken"],
  shoot: ["shot"], slide: ["slid"], spin: ["spun"],
  steal: ["stole", "stolen"], stick: ["stuck"], strike: ["struck"],
  wear: ["wore", "worn"], sew: ["sewn"],
  go: ["went", "gone"], eat: ["ate", "eaten"], drink: ["drank", "drunk"],
  see: ["saw", "seen"], buy: ["bought"], come: ["came"],
  take: ["took", "taken"], write: ["wrote", "written"],
  speak: ["spoke", "spoken"], break: ["broke", "broken"],
  choose: ["chose", "chosen"], drive: ["drove", "driven"],
  fall: ["fell", "fallen"], feel: ["felt"], find: ["found"],
  fly: ["flew", "flown"], forget: ["forgot", "forgotten"], get: ["got"],
  give: ["gave", "given"], grow: ["grew", "grown"], have: ["had"],
  hear: ["heard"], keep: ["kept"], know: ["knew", "known"],
  leave: ["left"], lose: ["lost"], make: ["made"], meet: ["met"],
  pay: ["paid"], run: ["ran"], say: ["said"], sell: ["sold"],
  send: ["sent"], sing: ["sang", "sung"], sit: ["sat"], sleep: ["slept"],
  spend: ["spent"], stand: ["stood"], swim: ["swam", "swum"],
  teach: ["taught"], tell: ["told"], think: ["thought"],
  throw: ["threw", "thrown"], understand: ["understood"],
  wake: ["woke", "woken"], win: ["won"], begin: ["began", "begun"],
  bring: ["brought"], build: ["built"], catch: ["caught"],
  draw: ["drew", "drawn"],
};

function focusWordIn(text: string, word: string): boolean {
  const w = word.trim().toLowerCase();
  if (!w) return false;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const irregular = (FOCUS_IRREGULAR[w] ?? []).map(esc);
  // Bentuk beraturan: -s/-es/-d/-ed/-ing, y -> ies/ied, e hilang
  // sebelum -ing (make -> making), konsonan akhir digandakan
  // (admit -> admitted, drop -> dropped, control -> controlled).
  const stem = w.endsWith("y") && !/[aeiou]y$/.test(w)
    ? `${esc(w.slice(0, -1))}(?:y|ies|ied|ier|iest)`
    : w.endsWith("e")
      ? `(?:${esc(w)}(?:s|d)?|${esc(w.slice(0, -1))}ing)`
      : /[^aeiou][aeiou][^aeiouwxy]$/.test(w)
        ? `${esc(w)}(?:s|es|d|ed|ing|${esc(w.slice(-1))}(?:ed|ing|er|est))?`
        : `${esc(w)}(?:s|es|d|ed|ing)?`;
  const pattern = irregular.length
    ? `(?:${stem}|${irregular.join("|")})`
    : stem;
  return new RegExp(`(^|[^a-z'])${pattern}([^a-z']|$)`, "i").test(text);
}

/** Kata ulangan (SRS) yang muncul lagi di transkrip audio ini. */
export function listeningFocusWords(
  item: GradedListening,
  focusWords: readonly string[],
): string[] {
  const text = item.lines.map((l) => l.en).join(" ");
  return [...new Set(focusWords.filter((w) => focusWordIn(text, w)))];
}

/**
 * Audio berikutnya satu pintu: level pengguna dulu (yang memuat kata
 * ulangan diprioritaskan), lalu level di atasnya, lalu di bawahnya.
 * Semua selesai -> ulangi dari level pengguna (tidak ada yang dikunci).
 */
export function nextListening(
  doneIds: readonly string[],
  level: ListeningLevel,
  focusWords: readonly string[] = [],
): GradedListening {
  const done = new Set(doneIds);
  const start = Math.max(0, LISTENING_LEVELS.indexOf(level));
  const order = [
    ...LISTENING_LEVELS.slice(start),
    ...LISTENING_LEVELS.slice(0, start),
  ];
  for (const lv of order) {
    const candidates = LISTENINGS.filter(
      (r) => r.level === lv && !done.has(r.id));
    if (candidates.length === 0) continue;
    if (focusWords.length === 0) return candidates[0] as GradedListening;
    return [...candidates].sort((a, b) =>
      listeningFocusWords(b, focusWords).length
      - listeningFocusWords(a, focusWords).length)[0] as GradedListening;
  }
  const own = LISTENINGS.filter((r) => r.level === level);
  if (focusWords.length > 0 && own.length > 0) {
    return [...own].sort((a, b) =>
      listeningFocusWords(b, focusWords).length
      - listeningFocusWords(a, focusWords).length)[0] as GradedListening;
  }
  return own[0] ?? (LISTENINGS[0] as GradedListening);
}

// ===== Dikte: tulis yang kamu dengar =====
// Penilaian jujur per kata dengan penyelarasan urutan terpanjang
// (LCS): kata yang tertangkap dalam urutan benar dihitung, kata yang
// hilang dilaporkan. Bentuk singkat (don't = do not) dan angka kata
// (five = 5) disamakan dulu supaya yang dinilai pendengarannya,
// bukan gaya mengetiknya.

const CONTRACTIONS: Record<string, string> = {
  "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is",
  "it's": "it is", "we're": "we are", "they're": "they are",
  "i've": "i have", "we've": "we have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "we'll": "we will",
  "don't": "do not", "doesn't": "does not", "didn't": "did not",
  "can't": "cannot", "cannot": "cannot", "won't": "will not",
  "isn't": "is not", "aren't": "are not", "wasn't": "was not",
  "weren't": "were not", "haven't": "have not", "hasn't": "has not",
  "i'd": "i would", "you'd": "you would", "let's": "let us",
  "that's": "that is", "there's": "there is", "what's": "what is",
};

const NUMBER_WORDS: Record<string, string> = {
  zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5",
  six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", fifteen: "15", twenty: "20",
  thirty: "30", forty: "40", fifty: "50", hundred: "100",
};

export function dictationWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => {
      const clean = w.replace(/^-+|-+$/g, "");
      const expanded = CONTRACTIONS[clean] ?? clean;
      return expanded.split(" ").map((x) => NUMBER_WORDS[x] ?? x);
    })
    .filter(Boolean);
}

export type DictationResult = {
  /** 0-100: persen kata target yang tertangkap dalam urutan benar. */
  score: number;
  correctWords: number;
  totalWords: number;
  /** Kata target yang tidak tertangkap, urutan aslinya. */
  missed: string[];
};

export function checkDictation(input: string, target: string): DictationResult {
  const got = dictationWords(input);
  const want = dictationWords(target);
  if (want.length === 0) {
    return { score: 0, correctWords: 0, totalWords: 0, missed: [] };
  }
  // LCS klasik; kalimat dikte pendek (<= ~25 kata) jadi murah.
  const dp: number[][] = Array.from(
    { length: want.length + 1 },
    () => new Array<number>(got.length + 1).fill(0),
  );
  for (let i = want.length - 1; i >= 0; i--) {
    for (let j = got.length - 1; j >= 0; j--) {
      dp[i]![j] = want[i] === got[j]
        ? 1 + (dp[i + 1]?.[j + 1] ?? 0)
        : Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
    }
  }
  const correctWords = dp[0]?.[0] ?? 0;
  const missed: string[] = [];
  let i = 0;
  let j = 0;
  while (i < want.length && j < got.length) {
    if (want[i] === got[j]) { i++; j++; }
    else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      missed.push(want[i] as string); i++;
    } else j++;
  }
  while (i < want.length) { missed.push(want[i] as string); i++; }
  return {
    score: Math.round((correctWords / want.length) * 100),
    correctWords,
    totalWords: want.length,
    missed,
  };
}
