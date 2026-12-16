// Percakapan Bicara Belajar Bahasa Inggris: bank topik yang berganti-ganti,
// deteksi ucapan bahasa Indonesia, dan evaluasi Qori yang pendek terstruktur.
//
// Keluhan user yang diperbaiki di sini:
// 1. "kalo aku ngomong bahasa Indonesia dia ga ngerti cuman bahasa inggris"
//    -> ucapan Indonesia dideteksi, Qori menuntun dalam bahasa Indonesia
//       sederhana + contoh kalimat Inggris untuk ditiru.
// 2. "percakapannya ga berubah berubah itu mulu"
//    -> bank topik banyak, berganti tiap sesi, berlanjut sebagai percakapan
//       (pertanyaan berikutnya nyambung), anti-berulang via riwayat topik.
// 3. "penjelasan qori juga terlalu berantakan"
//    -> evaluasi maksimal 4-6 baris pendek terstruktur, markdown mentah
//       tidak pernah tampil apa adanya.

export interface ConversationTurn {
  /** Pertanyaan Qori dalam bahasa Inggris. */
  prompt: string;
  /** Arti pertanyaan dalam bahasa Indonesia. */
  promptId: string;
  /** Contoh jawaban Inggris untuk ditiru pemula. */
  example: string;
}

export interface ConversationTopic {
  id: string;
  /** Nama topik dalam bahasa Indonesia. */
  title: string;
  /** 0 = Mudah, 1 = Sedang, 2 = Sulit. */
  level: 0 | 1 | 2;
  turns: ConversationTurn[];
}

const t = (prompt: string, promptId: string, example: string): ConversationTurn => ({ prompt, promptId, example });

/** Bank topik percakapan. Tiap topik 3 pertanyaan yang nyambung berurutan. */
export const CONVERSATION_TOPICS: ConversationTopic[] = [
  // ---- Mudah ----
  { id: "perkenalan", title: "Perkenalan", level: 0, turns: [
    t("Introduce yourself in English.", "Perkenalkan dirimu dalam bahasa Inggris.", "Hello, my name is Ani. I am from Indonesia. Nice to meet you."),
    t("Where do you live?", "Kamu tinggal di mana?", "I live in a small village near Serang."),
    t("What do you do every day?", "Apa yang kamu lakukan setiap hari?", "I work in the rice field and I study English at night."),
  ]},
  { id: "keluarga", title: "Keluarga", level: 0, turns: [
    t("Tell me about your family.", "Ceritakan keluargamu.", "I have a mother, a father, and one sister."),
    t("Who do you live with?", "Kamu tinggal dengan siapa?", "I live with my parents and my little brother."),
    t("What does your mother do?", "Ibumu bekerja apa?", "My mother is a teacher. She teaches children."),
  ]},
  { id: "makanan", title: "Makanan", level: 0, turns: [
    t("What is your favorite food?", "Apa makanan kesukaanmu?", "My favorite food is fried rice. It is delicious."),
    t("What did you eat this morning?", "Kamu makan apa pagi ini?", "This morning I ate rice and an egg."),
    t("Do you like spicy food?", "Kamu suka makanan pedas?", "Yes, I like spicy food very much."),
  ]},
  { id: "hobi", title: "Hobi", level: 0, turns: [
    t("What is your hobby?", "Apa hobimu?", "My hobby is watching gaming videos."),
    t("When do you do your hobby?", "Kapan kamu melakukan hobimu?", "I watch videos at night after work."),
    t("Why do you like it?", "Kenapa kamu menyukainya?", "I like it because it makes me happy and relaxed."),
  ]},
  { id: "sekolah", title: "Sekolah & Belajar", level: 0, turns: [
    t("Do you like learning English?", "Kamu suka belajar bahasa Inggris?", "Yes, I like learning English. It is fun."),
    t("What is difficult for you?", "Apa yang sulit untukmu?", "Speaking is difficult for me, but I practice every day."),
    t("How do you practice?", "Bagaimana caramu berlatih?", "I practice with this app for ten minutes every day."),
  ]},
  { id: "rumah", title: "Rumah", level: 0, turns: [
    t("Tell me about your house.", "Ceritakan rumahmu.", "My house is small but clean and comfortable."),
    t("What is your favorite room?", "Ruangan apa yang paling kamu suka?", "My favorite room is the kitchen because I love eating."),
    t("Who cooks at home?", "Siapa yang memasak di rumah?", "My mother cooks at home. Her food is the best."),
  ]},
  { id: "hewan", title: "Hewan", level: 0, turns: [
    t("Do you have a pet?", "Kamu punya hewan peliharaan?", "Yes, I have a cat. Her name is Mimi."),
    t("What animals do you see near your house?", "Hewan apa saja yang kamu lihat di dekat rumahmu?", "I see chickens, ducks, and goats near my house."),
    t("What is your favorite animal?", "Apa hewan kesukaanmu?", "My favorite animal is a horse because it is strong."),
  ]},
  { id: "cuaca", title: "Cuaca Hari Ini", level: 0, turns: [
    t("How is the weather today?", "Bagaimana cuaca hari ini?", "Today is sunny and hot."),
    t("Do you like rainy days?", "Kamu suka hari hujan?", "I like rain, but heavy rain is bad for the rice field."),
    t("What do you wear when it rains?", "Kamu pakai apa saat hujan?", "When it rains, I wear a raincoat."),
  ]},
  // ---- Sedang ----
  { id: "belanja", title: "Belanja", level: 1, turns: [
    t("You are at a small shop. Buy rice and eggs.", "Kamu di warung. Beli beras dan telur.", "Excuse me, I would like two kilos of rice and ten eggs, please."),
    t("Ask the price and pay.", "Tanya harganya lalu bayar.", "How much is it in total? Here is the money. Thank you."),
    t("The price is too high. Ask for a discount politely.", "Harganya terlalu mahal. Minta diskon dengan sopan.", "That is a little expensive. Could you give me a discount, please?"),
  ]},
  { id: "perjalanan", title: "Perjalanan", level: 1, turns: [
    t("Ask for directions to the station.", "Tanya arah ke stasiun.", "Excuse me, where is the station? Is it far from here?"),
    t("Tell me about a trip you remember.", "Ceritakan perjalanan yang kamu ingat.", "Last year I went to the beach with my family. It was beautiful."),
    t("Where do you want to travel one day?", "Kamu ingin bepergian ke mana suatu hari nanti?", "One day I want to visit Japan and see the snow."),
  ]},
  { id: "pekerjaan", title: "Pekerjaan", level: 1, turns: [
    t("Tell me about your job.", "Ceritakan pekerjaanmu.", "I am a farmer. I grow rice in the field."),
    t("What is hard about your job?", "Apa yang berat dari pekerjaanmu?", "The hardest part is when pests attack the rice."),
    t("What job do you dream about?", "Pekerjaan apa yang kamu impikan?", "I dream of having my own small business one day."),
  ]},
  { id: "kesehatan", title: "Kesehatan", level: 1, turns: [
    t("How do you feel today?", "Bagaimana perasaanmu hari ini?", "I feel a little tired today, but I am okay."),
    t("What do you do when you are sick?", "Apa yang kamu lakukan saat sakit?", "When I am sick, I rest and drink warm water."),
    t("How do you stay healthy?", "Bagaimana caramu menjaga kesehatan?", "I eat vegetables, sleep early, and walk every morning."),
  ]},
  { id: "olahraga", title: "Olahraga", level: 1, turns: [
    t("What sport do you like?", "Olahraga apa yang kamu suka?", "I like football. I watch it with my friends."),
    t("Do you exercise every week?", "Kamu berolahraga setiap minggu?", "I walk and ride a bicycle every week."),
    t("Tell me about a game you watched.", "Ceritakan pertandingan yang pernah kamu tonton.", "Last week I watched a football match. My team won two to one."),
  ]},
  { id: "film-musik", title: "Film & Musik", level: 1, turns: [
    t("What movie do you like?", "Film apa yang kamu suka?", "I like Iron Man because the story is exciting."),
    t("What music do you listen to?", "Musik apa yang kamu dengarkan?", "I listen to Indonesian songs when I work."),
    t("Tell me about a video you watched recently.", "Ceritakan video yang baru kamu tonton.", "Yesterday I watched a funny gaming video while eating."),
  ]},
  { id: "desa-kota", title: "Desa & Kota", level: 1, turns: [
    t("Tell me about your village or city.", "Ceritakan desa atau kotamu.", "My village is quiet and green. The people are friendly."),
    t("What do you like about living there?", "Apa yang kamu suka dari tinggal di sana?", "I like the fresh air and my neighbors."),
    t("What is one problem there?", "Apa satu masalah di sana?", "Sometimes the phone signal is bad in my village."),
  ]},
  { id: "rencana-besok", title: "Rencana Besok", level: 1, turns: [
    t("What will you do tomorrow?", "Kamu akan melakukan apa besok?", "Tomorrow I will spray the rice field in the morning."),
    t("What time will you start?", "Jam berapa kamu mulai?", "I will start at six in the morning before it gets hot."),
    t("What will you do after that?", "Setelah itu kamu akan apa?", "After that, I will rest and study English."),
  ]},
  // ---- Sulit ----
  { id: "pengalaman", title: "Pengalaman Berkesan", level: 2, turns: [
    t("Tell me about a day you will never forget.", "Ceritakan hari yang tidak akan kamu lupakan.", "I will never forget the day my sister graduated. We were so proud of her."),
    t("What happened first, and then what?", "Apa yang terjadi pertama, lalu apa?", "First we took photos together, then we ate at a small restaurant."),
    t("What did you learn from that day?", "Apa yang kamu pelajari dari hari itu?", "I learned that hard work really pays off in the end."),
  ]},
  { id: "pendapat-belajar", title: "Pendapat: Belajar Inggris", level: 2, turns: [
    t("Is learning English important? Why?", "Apakah belajar bahasa Inggris penting? Kenapa?", "I think English is important because many jobs and much information use it."),
    t("What is the best way to learn a language?", "Apa cara terbaik belajar bahasa?", "The best way is to practice a little every day and not be afraid of mistakes."),
    t("What advice would you give a beginner?", "Nasihat apa yang kamu beri ke pemula?", "Start small, speak from day one, and be patient with yourself."),
  ]},
  { id: "teknologi", title: "Teknologi & HP", level: 2, turns: [
    t("How does your phone help you every day?", "Bagaimana HP membantumu setiap hari?", "My phone helps me learn, chat with family, and sell things online."),
    t("What is one bad thing about phones?", "Apa satu hal buruk tentang HP?", "Phones can waste our time if we scroll without a purpose."),
    t("What app would you like to build one day?", "Aplikasi apa yang ingin kamu buat suatu hari?", "I would like to build an app that helps farmers check the weather."),
  ]},
  { id: "lingkungan", title: "Sawah & Lingkungan", level: 2, turns: [
    t("What problems do farmers face in your area?", "Masalah apa yang dihadapi petani di daerahmu?", "Farmers here fight pests and unpredictable rain every season."),
    t("How can we protect nature?", "Bagaimana kita bisa menjaga alam?", "We can plant trees, save water, and not throw trash into rivers."),
    t("What do you hope for your village in ten years?", "Apa harapanmu untuk desamu sepuluh tahun lagi?", "I hope my village will have good roads, strong signal, and healthy fields."),
  ]},
  { id: "impian", title: "Impian & Masa Depan", level: 2, turns: [
    t("Where do you see yourself in five years?", "Kamu melihat dirimu di mana lima tahun lagi?", "In five years, I see myself running a small business and speaking English well."),
    t("What steps will you take to get there?", "Langkah apa yang akan kamu ambil?", "I will save money little by little and practice English every day."),
    t("Who inspires you the most?", "Siapa yang paling menginspirasimu?", "My mother inspires me because she never gives up."),
  ]},
  { id: "budaya", title: "Budaya & Tradisi", level: 2, turns: [
    t("Tell me about a tradition in your area.", "Ceritakan tradisi di daerahmu.", "In my village, we gather and eat together before the harvest season."),
    t("What food is special in your region?", "Makanan apa yang khas di daerahmu?", "Our special food is made from rice and coconut. It tastes rich and warm."),
    t("Why should young people keep traditions alive?", "Kenapa anak muda harus menjaga tradisi?", "Traditions remind us who we are and bring families together."),
  ]},
];

/**
 * Pilih topik untuk tingkat kesulitan tertentu, menghindari topik yang baru
 * saja muncul (riwayat di localStorage) supaya percakapan tidak itu-itu saja.
 */
export function pickTopic(
  level: number,
  recentIds: string[],
  rng: () => number = Math.random,
): ConversationTopic {
  const pool = CONVERSATION_TOPICS.filter((topic) => topic.level === level);
  const fresh = pool.filter((topic) => !recentIds.includes(topic.id));
  const choices = fresh.length ? fresh : pool;
  return choices[Math.floor(rng() * choices.length)] ?? CONVERSATION_TOPICS[0];
}

// --- Deteksi ucapan bahasa Indonesia ---

/** Kata penanda bahasa Indonesia yang hampir tidak pernah muncul di kalimat Inggris pemula. */
const INDONESIAN_WORDS = new Set([
  "aku", "saya", "kamu", "dia", "kami", "kita", "mereka", "nama", "adalah",
  "dari", "tinggal", "suka", "tidak", "nggak", "enggak", "mau", "ingin",
  "pergi", "dan", "yang", "ini", "itu", "apa", "bagaimana", "kenapa",
  "kemarin", "besok", "hari", "sekolah", "rumah", "makan", "minum",
  "belajar", "bahasa", "indonesia", "halo", "selamat", "pagi", "siang",
  "malam", "terima", "kasih", "tolong", "bisa", "sudah", "belum", "ada",
  "dengan", "untuk", "karena", "tapi", "tetapi", "juga", "sangat", "sekali",
  "kakak", "adik", "ibu", "ayah", "guru", "teman", "keluarga", "hobi",
  "kerja", "pekerjaan", "sawah", "desa", "kota", "makanan", "kesukaan",
  "paling", "lagi", "sedang", "akan", "kalau", "jadi", "saja", "dong",
  "ya", "nih", "sih", "banget", "gimana", "dimana", "di", "ke", "pada",
  "punya", "orang", "anak", "main", "tidur", "bangun", "jalan", "beli",
  "jual", "uang", "harga", "murah", "mahal", "enak", "panas", "hujan",
]);

/**
 * Apakah teks ini berbahasa Indonesia? Dipakai supaya pemula yang bicara
 * Indonesia dituntun Qori, bukan dinilai gagal tanpa penjelasan.
 * Ambang: minimal 2 kata penanda, atau 1 kata penanda yang mendominasi
 * kalimat pendek.
 */
export function looksIndonesian(text: string): boolean {
  const words = text.toLowerCase().replace(/[^a-zà-ÿ\s-]/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return false;
  const hits = words.filter((w) => INDONESIAN_WORDS.has(w)).length;
  if (hits >= 2) return true;
  return hits === 1 && words.length <= 4;
}

/**
 * Balasan Qori saat pengguna bicara bahasa Indonesia: pendek, terstruktur,
 * menjelaskan maksud soal dan memberi contoh Inggris untuk ditiru.
 */
export function indonesianGuidance(turn: ConversationTurn): string {
  return [
    "Nggak apa-apa bicara Indonesia dulu, aku ngerti kok! 😊",
    `Soal ini artinya: ${turn.promptId}`,
    `🗣️ Coba ucapkan ini: “${turn.example}”`,
    "Ketuk 🔊 untuk dengar contohnya, lalu 🎤 dan tirukan pelan-pelan ya.",
  ].join("\n");
}

// --- Evaluasi pendek terstruktur ---

/** Instruksi format evaluasi untuk model AI: pendek, terstruktur, pemula. */
export const EVALUATION_FORMAT =
  "Jawab HANYA dengan format pendek ini, maksimal 5 baris pendek, bahasa Indonesia sederhana:\n" +
  "Baris 1: sapaan singkat 1 kalimat.\n" +
  "✅ Yang sudah bagus: satu poin pendek.\n" +
  "✏️ Perbaikan: satu koreksi utama saja, tulis kalimat benarnya.\n" +
  "🗣️ Coba ucapkan lagi: satu kalimat Inggris untuk ditiru.\n" +
  "Jangan ceramah panjang, jangan pakai markdown ** atau *, jangan tambah bagian lain.";

/**
 * Rapikan evaluasi dari mana pun (AI/offline) supaya tidak jadi dinding teks:
 * maksimal 6 baris pendek, tiap baris dipotong aman, penanda markdown
 * heading/kode dibuang. Penanda tebal/miring yang sah dipertahankan untuk
 * dirender RichText — yang tidak seimbang dibuang di sana.
 */
export function tidyEvaluation(raw: string, maxLines = 6): string {
  const lines = raw
    .replace(/```[a-z]*\n?/gi, "")
    .split(/\n+/)
    .map((line) => line.replace(/^#{1,6}\s+/, "").replace(/^>\s?/, "").trim())
    .filter(Boolean)
    .map((line) => (line.length > 180 ? `${line.slice(0, 177).trimEnd()}…` : line));
  if (lines.length <= maxLines) return lines.join("\n");
  // Utamakan baris terstruktur (✅/✏️/🗣️) bila balasan model kepanjangan.
  const structured = lines.filter((l) => /^[✅✏️🗣️]/.test(l));
  const head = lines.filter((l) => !/^[✅✏️🗣️]/.test(l));
  const kept = [...head.slice(0, Math.max(1, maxLines - structured.length)), ...structured.slice(0, maxLines - 1)];
  return kept.slice(0, maxLines).join("\n");
}
