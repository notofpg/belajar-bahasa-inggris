// Bacaan bertingkat A1-C1 (r38): perpustakaan Reading Corner.
//
// Sebelum r38 bacaan di jalur inti hanya 11 teks, 339 kata, rata-rata
// 31 kata — terlalu pendek untuk melatih membaca sungguhan. Di sini
// 21 teks orisinal, 4 per level + 1 C1 penutup r48, panjang naik bertahap: A1 66-68 kata, A2 117-132, B1 165-197, B2 238-273, C1 286-336.
// Setiap teks: kata sulit diajarkan DULU (arti + contoh bersuara),
// lalu teks dibaca sambil didengar per paragraf, pertanyaan
// pemahaman, dan simpulan. Kata sulitnya masuk SRS (Review Ingatan)
// setelah diajarkan, jadi bacaan ini juga menambah kosakata yang
// benar-benar diulang, bukan sekali lewat.
//
// Semua teks tulisan sendiri untuk aplikasi ini (konteks Indonesia
// yang dekat dengan pengguna), bukan salinan dari sumber luar.
// File ini hanya dimuat saat Reading Corner dibuka (lazy), jadi
// bundel awal tidak bertambah dan tidak ada permintaan jaringan
// sebelum pengguna mengetuk tombol dengar.

export type ReadingLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export const READING_LEVELS: ReadingLevel[] = ["A1", "A2", "B1", "B2", "C1"];

export type ReadingGloss = {
  en: string;
  id: string;
  example: string;
  exampleId: string;
};

export type ReadingQuestion = {
  q: string;
  options: string[];
  answer: string;
  why: string;
};

export type GradedReading = {
  id: string;
  level: ReadingLevel;
  title: string;
  titleId: string;
  topic: string;
  paragraphs: string[];
  gloss: ReadingGloss[];
  questions: ReadingQuestion[];
  summary: ReadingQuestion;
  /** Simpulan contoh satu kalimat (Inggris + Indonesia) untuk dibandingkan. */
  modelSummary: string;
  modelSummaryId: string;
};

export function readingWordCount(r: GradedReading): number {
  return r.paragraphs.join(" ").trim().split(/\s+/).length;
}

export const READINGS: GradedReading[] = [
  // ============================ A1 ============================
  {
    id: "r-a1-1", level: "A1",
    title: "Dewi and the Small River", titleId: "Dewi dan Sungai Kecil",
    topic: "Kehidupan desa",
    paragraphs: [
      "Dewi lives in a small village. Her house is near a river. Every morning, she walks to the river with her mother. The water is cold and clean. Dewi washes her face and smiles.",
      "Near the river there are big green trees. Birds sing in the trees. Dewi likes the sound. \"The river is my friend,\" she says. Her mother laughs. \"Yes, and we must keep it clean.\"",
    ],
    gloss: [
      { en: "river", id: "sungai", example: "The river is near my house.", exampleId: "Sungai itu dekat rumah saya." },
      { en: "village", id: "desa", example: "I live in a small village.", exampleId: "Saya tinggal di desa kecil." },
      { en: "clean", id: "bersih", example: "The water is clean.", exampleId: "Airnya bersih." },
      { en: "bird", id: "burung", example: "A bird sings in the tree.", exampleId: "Seekor burung bernyanyi di pohon." },
      { en: "keep", id: "menjaga", example: "We keep the house clean.", exampleId: "Kami menjaga rumah tetap bersih." },
    ],
    questions: [
      {
        q: "Di mana rumah Dewi?",
        options: ["Dekat sungai", "Di kota besar", "Di sekolah", "Dekat laut"],
        answer: "Dekat sungai",
        why: "Teks bilang: \"Her house is near a river\" — rumahnya dekat sungai.",
      },
      {
        q: "Apa yang Dewi lakukan di sungai setiap pagi?",
        options: ["Mencuci muka", "Berenang", "Memancing", "Tidur"],
        answer: "Mencuci muka",
        why: "\"Dewi washes her face\" artinya Dewi mencuci mukanya.",
      },
      {
        q: "Menurut ibu Dewi, apa yang harus mereka lakukan?",
        options: ["Menjaga sungai tetap bersih", "Menebang pohon", "Pindah ke kota", "Membeli perahu"],
        answer: "Menjaga sungai tetap bersih",
        why: "Ibu bilang: \"we must keep it clean\" — kita harus menjaganya tetap bersih.",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Dewi senang tinggal dekat sungai dan harus menjaganya bersih",
        "Dewi takut pada sungai",
        "Ibu Dewi ingin pindah ke kota",
        "Burung-burung tinggal di rumah Dewi",
      ],
      answer: "Dewi senang tinggal dekat sungai dan harus menjaganya bersih",
      why: "Seluruh teks tentang Dewi yang suka sungai dekat rumahnya dan pesan ibunya untuk menjaganya bersih.",
    },
    modelSummary: "Dewi loves the clean river near her house, and her mother teaches her to keep it clean.",
    modelSummaryId: "Dewi suka sungai bersih dekat rumahnya, dan ibunya mengajarinya menjaga sungai itu tetap bersih.",
  },
  {
    id: "r-a1-2", level: "A1",
    title: "A Morning at the Warung", titleId: "Pagi di Warung",
    topic: "Makanan & belanja",
    paragraphs: [
      "It is six o'clock in the morning. Mr Haji opens his small food stall. He puts rice, eggs, and bananas on the table. The smell of hot coffee is very nice.",
      "A young mother comes with her son. \"Two eggs and one banana, please,\" she says. Mr Haji smiles and gives her the food. \"Thank you, Mr Haji,\" she says. The boy eats the banana and waves goodbye.",
    ],
    gloss: [
      { en: "morning", id: "pagi", example: "Good morning, Mr Haji.", exampleId: "Selamat pagi, Pak Haji." },
      { en: "egg", id: "telur", example: "I eat an egg every day.", exampleId: "Saya makan telur setiap hari." },
      { en: "smell", id: "bau / aroma", example: "The smell of coffee is nice.", exampleId: "Aroma kopi itu enak." },
      { en: "give", id: "memberi", example: "Please give me the book.", exampleId: "Tolong beri saya buku itu." },
      { en: "wave", id: "melambaikan tangan", example: "She waves at her friend.", exampleId: "Dia melambaikan tangan ke temannya." },
    ],
    questions: [
      {
        q: "Jam berapa Pak Haji membuka warungnya?",
        options: ["Jam enam pagi", "Jam enam sore", "Jam dua belas", "Jam delapan malam"],
        answer: "Jam enam pagi",
        why: "\"It is six o'clock in the morning\" — jam enam pagi.",
      },
      {
        q: "Apa yang dibeli ibu muda itu?",
        options: ["Dua telur dan satu pisang", "Nasi dan kopi", "Tiga pisang", "Satu telur"],
        answer: "Dua telur dan satu pisang",
        why: "Dia bilang: \"Two eggs and one banana, please.\"",
      },
      {
        q: "Apa yang dilakukan anak laki-laki itu di akhir cerita?",
        options: ["Makan pisang dan melambaikan tangan", "Minum kopi", "Membuka warung", "Tidur di meja"],
        answer: "Makan pisang dan melambaikan tangan",
        why: "\"The boy eats the banana and waves goodbye.\"",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Pagi hari di warung Pak Haji ramai dan ramah",
        "Warung Pak Haji tutup di pagi hari",
        "Ibu muda itu bekerja di warung",
        "Pak Haji tidak suka kopi",
      ],
      answer: "Pagi hari di warung Pak Haji ramai dan ramah",
      why: "Teks menceritakan pagi yang hangat di warung: dibuka jam enam, pembeli datang, semua tersenyum.",
    },
    modelSummary: "Every morning, Mr Haji opens his food stall and serves his neighbours with a smile.",
    modelSummaryId: "Setiap pagi, Pak Haji membuka warungnya dan melayani tetangganya dengan senyuman.",
  },
  {
    id: "r-a1-3", level: "A1",
    title: "Budi's Red Bicycle", titleId: "Sepeda Merah Budi",
    topic: "Sekolah & keluarga",
    paragraphs: [
      "Budi has a red bicycle. It is old, but it is strong. Every day he rides it to school. The road is long, but Budi is happy. He sings on the way.",
      "One day, the bicycle stops. The wheel is broken. Budi walks home slowly. His father fixes the wheel at night. \"Thank you, Ayah!\" Budi says. The next morning, he rides to school again, faster than before.",
    ],
    gloss: [
      { en: "bicycle", id: "sepeda", example: "My bicycle is red.", exampleId: "Sepeda saya merah." },
      { en: "strong", id: "kuat", example: "My father is strong.", exampleId: "Ayah saya kuat." },
      { en: "road", id: "jalan", example: "The road to school is long.", exampleId: "Jalan ke sekolah panjang." },
      { en: "wheel", id: "roda", example: "The wheel is round.", exampleId: "Rodanya bundar." },
      { en: "broken", id: "rusak", example: "My phone is broken.", exampleId: "HP saya rusak." },
      { en: "fix", id: "memperbaiki", example: "He can fix a bicycle.", exampleId: "Dia bisa memperbaiki sepeda." },
    ],
    questions: [
      {
        q: "Seperti apa sepeda Budi?",
        options: ["Merah, tua, tapi kuat", "Baru dan biru", "Kecil dan rusak", "Milik ayahnya"],
        answer: "Merah, tua, tapi kuat",
        why: "\"Budi has a red bicycle. It is old, but it is strong.\"",
      },
      {
        q: "Kenapa Budi berjalan pulang suatu hari?",
        options: ["Roda sepedanya rusak", "Dia lupa sepedanya", "Hujan turun", "Sekolah libur"],
        answer: "Roda sepedanya rusak",
        why: "\"The wheel is broken\" — rodanya rusak, jadi dia berjalan.",
      },
      {
        q: "Siapa yang memperbaiki sepeda Budi?",
        options: ["Ayahnya", "Ibunya", "Gurunya", "Temannya"],
        answer: "Ayahnya",
        why: "\"His father fixes the wheel at night.\"",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Sepeda tua Budi rusak, ayahnya memperbaikinya, dan Budi bisa bersepeda lagi",
        "Budi membeli sepeda baru",
        "Budi tidak suka pergi ke sekolah",
        "Ayah Budi menjual sepedanya",
      ],
      answer: "Sepeda tua Budi rusak, ayahnya memperbaikinya, dan Budi bisa bersepeda lagi",
      why: "Itulah urutan cerita dari awal sampai akhir.",
    },
    modelSummary: "Budi's old bicycle breaks, his father fixes it, and Budi rides to school again.",
    modelSummaryId: "Sepeda tua Budi rusak, ayahnya memperbaikinya, dan Budi bersepeda ke sekolah lagi.",
  },
  {
    id: "r-a1-4", level: "A1",
    title: "Sari's Garden", titleId: "Kebun Sari",
    topic: "Alam & kebiasaan baik",
    paragraphs: [
      "Sari has a small garden behind her house. She plants tomatoes, chilies, and flowers. Every afternoon she gives them water. She talks to the plants like friends.",
      "After two months, the tomatoes are red and big. Sari picks ten tomatoes. She gives five to her neighbour, Mrs Ani. \"These are from my garden,\" Sari says proudly. Mrs Ani smiles. \"Thank you! Tomorrow I will cook sambal.\"",
    ],
    gloss: [
      { en: "garden", id: "kebun / taman", example: "We have a garden behind the house.", exampleId: "Kami punya kebun di belakang rumah." },
      { en: "plant", id: "menanam", example: "I plant flowers in April.", exampleId: "Saya menanam bunga di bulan April." },
      { en: "behind", id: "di belakang", example: "The cat is behind the door.", exampleId: "Kucing itu di belakang pintu." },
      { en: "pick", id: "memetik", example: "She picks red tomatoes.", exampleId: "Dia memetik tomat merah." },
      { en: "neighbour", id: "tetangga", example: "My neighbour is very kind.", exampleId: "Tetangga saya sangat baik." },
      { en: "proudly", id: "dengan bangga", example: "He speaks proudly about his son.", exampleId: "Dia bicara dengan bangga tentang anaknya." },
    ],
    questions: [
      {
        q: "Di mana kebun Sari?",
        options: ["Di belakang rumahnya", "Di sekolah", "Di dekat sungai", "Di rumah Bu Ani"],
        answer: "Di belakang rumahnya",
        why: "\"a small garden behind her house\" — kebun kecil di belakang rumahnya.",
      },
      {
        q: "Kapan Sari menyiram tanamannya?",
        options: ["Setiap sore", "Setiap pagi", "Seminggu sekali", "Tidak pernah"],
        answer: "Setiap sore",
        why: "\"Every afternoon she gives them water.\"",
      },
      {
        q: "Berapa tomat yang Sari berikan ke Bu Ani?",
        options: ["Lima", "Sepuluh", "Dua", "Semua tomatnya"],
        answer: "Lima",
        why: "Dia memetik sepuluh, lalu \"gives five to her neighbour\".",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Sari merawat kebunnya dengan sabar lalu berbagi hasilnya dengan tetangga",
        "Bu Ani menanam tomat untuk Sari",
        "Sari menjual tomat di pasar",
        "Kebun Sari tidak menghasilkan apa-apa",
      ],
      answer: "Sari merawat kebunnya dengan sabar lalu berbagi hasilnya dengan tetangga",
      why: "Dua bulan merawat, lalu hasilnya dibagikan — itu inti ceritanya.",
    },
    modelSummary: "Sari patiently grows tomatoes in her garden and shares the harvest with her neighbour.",
    modelSummaryId: "Sari dengan sabar menanam tomat di kebunnya dan berbagi hasilnya dengan tetangganya.",
  },
  // ============================ A2 ============================
  {
    id: "r-a2-1", level: "A2",
    title: "The Night the Lights Went Out", titleId: "Malam Saat Lampu Padam",
    topic: "Keluarga & kejadian sehari-hari",
    paragraphs: [
      "Last Friday evening, Rudi's family was having dinner when suddenly all the lights went out. The whole village was dark. Rudi's little sister, Tia, started to cry because she was afraid of the dark.",
      "Their grandmother was calm. She lit a candle and put it on the table. \"When I was young,\" she said, \"we had no electricity at all. Every night we told stories like this.\" Then she told them a funny story about a clever mouse deer. Tia stopped crying and laughed with everyone.",
      "An hour later, the lights came back. Tia looked at the candle and said, \"Can we turn off the lights again tomorrow?\" Everyone laughed. Sometimes a dark night can bring a family closer together.",
    ],
    gloss: [
      { en: "suddenly", id: "tiba-tiba", example: "Suddenly, it started to rain.", exampleId: "Tiba-tiba, hujan turun." },
      { en: "afraid", id: "takut", example: "The child is afraid of dogs.", exampleId: "Anak itu takut pada anjing." },
      { en: "candle", id: "lilin", example: "She lit a candle at night.", exampleId: "Dia menyalakan lilin di malam hari." },
      { en: "electricity", id: "listrik", example: "Our village has electricity now.", exampleId: "Desa kami sekarang punya listrik." },
      { en: "clever", id: "pandai / cerdik", example: "The mouse deer is clever.", exampleId: "Kancil itu cerdik." },
      { en: "closer", id: "lebih dekat", example: "The story brought us closer.", exampleId: "Cerita itu membuat kami lebih dekat." },
    ],
    questions: [
      {
        q: "Kenapa Tia menangis?",
        options: ["Dia takut gelap", "Dia lapar", "Dia kehilangan mainannya", "Dia tidak suka makan malam"],
        answer: "Dia takut gelap",
        why: "\"she was afraid of the dark\" — dia takut gelap.",
      },
      {
        q: "Apa yang dilakukan nenek saat lampu padam?",
        options: ["Menyalakan lilin dan bercerita", "Tidur lebih awal", "Pergi ke rumah tetangga", "Menelepon petugas listrik"],
        answer: "Menyalakan lilin dan bercerita",
        why: "Nenek menyalakan lilin lalu bercerita tentang kancil yang cerdik.",
      },
      {
        q: "Bagaimana perasaan Tia di akhir cerita?",
        options: ["Dia ingin lampu dimatikan lagi besok", "Dia masih menangis", "Dia marah pada nenek", "Dia ingin pindah rumah"],
        answer: "Dia ingin lampu dimatikan lagi besok",
        why: "Dia bertanya: \"Can we turn off the lights again tomorrow?\" — pengalamannya berubah jadi menyenangkan.",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Lampu padam membuat keluarga berkumpul dan bercerita, dan malam gelap itu jadi kenangan hangat",
        "Listrik di desa sering padam dan berbahaya",
        "Nenek tidak suka listrik",
        "Tia tidak pernah takut gelap lagi selamanya",
      ],
      answer: "Lampu padam membuat keluarga berkumpul dan bercerita, dan malam gelap itu jadi kenangan hangat",
      why: "Kalimat terakhir teks: malam gelap bisa mendekatkan keluarga.",
    },
    modelSummary: "When the lights went out, Grandmother lit a candle and told stories, turning a scary night into a warm family memory.",
    modelSummaryId: "Saat lampu padam, Nenek menyalakan lilin dan bercerita, mengubah malam yang menakutkan jadi kenangan keluarga yang hangat.",
  },
  {
    id: "r-a2-2", level: "A2",
    title: "Rina Learns to Swim", titleId: "Rina Belajar Berenang",
    topic: "Keberanian & belajar hal baru",
    paragraphs: [
      "Rina was twelve years old, but she could not swim. Her friends often played in the river near their school. Rina only watched them from the bank because she was embarrassed.",
      "One Saturday, her older brother Dimas said, \"Come with me. I will teach you, step by step.\" First, Rina learned to put her face in the water. Then she learned to kick her legs while holding Dimas's hands. The water was not deep, and she felt safe.",
      "After three weekends, Rina could swim across the small pool near the village hall. She was slower than her friends, but she did not care. \"I was afraid for years,\" she said proudly. \"Now the water is my friend.\"",
    ],
    gloss: [
      { en: "bank", id: "tepi sungai", example: "We sat on the bank of the river.", exampleId: "Kami duduk di tepi sungai." },
      { en: "embarrassed", id: "malu", example: "He felt embarrassed in front of the class.", exampleId: "Dia merasa malu di depan kelas." },
      { en: "kick", id: "menendang / mengayun kaki", example: "Kick your legs slowly.", exampleId: "Ayunkan kakimu pelan-pelan." },
      { en: "deep", id: "dalam", example: "The pool is not deep here.", exampleId: "Kolamnya tidak dalam di sini." },
      { en: "across", id: "menyeberangi / melintasi", example: "She swam across the pool.", exampleId: "Dia berenang menyeberangi kolam." },
      { en: "proudly", id: "dengan bangga", example: "He showed his drawing proudly.", exampleId: "Dia menunjukkan gambarnya dengan bangga." },
    ],
    questions: [
      {
        q: "Kenapa Rina hanya menonton teman-temannya di sungai?",
        options: ["Dia tidak bisa berenang dan merasa malu", "Dia tidak suka air", "Ibunya melarangnya keluar rumah", "Dia sibuk belajar"],
        answer: "Dia tidak bisa berenang dan merasa malu",
        why: "Teks: dia tidak bisa berenang dan \"she was embarrassed\" (malu).",
      },
      {
        q: "Bagaimana Dimas mengajari Rina?",
        options: ["Bertahap: wajah di air, lalu mengayun kaki sambil berpegangan", "Langsung menyuruhnya melompat ke air dalam", "Memberinya buku tentang renang", "Mengajaknya ke laut"],
        answer: "Bertahap: wajah di air, lalu mengayun kaki sambil berpegangan",
        why: "\"step by step\" — pertama wajah di air, lalu kick sambil memegang tangan Dimas.",
      },
      {
        q: "Apa hasil latihan Rina setelah tiga akhir pekan?",
        options: ["Dia bisa berenang menyeberangi kolam kecil", "Dia jadi perenang tercepat di desa", "Dia berhenti berlatih", "Dia mengajari Dimas berenang"],
        answer: "Dia bisa berenang menyeberangi kolam kecil",
        why: "\"Rina could swim across the small pool\" — walau lebih lambat, dia berhasil.",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Dengan bantuan kakaknya dan latihan bertahap, Rina mengatasi rasa malu dan takutnya lalu bisa berenang",
        "Berenang itu mudah untuk semua anak",
        "Dimas adalah guru renang terkenal",
        "Rina tidak pernah lagi pergi ke sungai",
      ],
      answer: "Dengan bantuan kakaknya dan latihan bertahap, Rina mengatasi rasa malu dan takutnya lalu bisa berenang",
      why: "Inti cerita: takut bertahun-tahun, dibantu bertahap, akhirnya bisa.",
    },
    modelSummary: "Rina was ashamed that she could not swim, but her brother taught her step by step until she could cross the pool.",
    modelSummaryId: "Rina malu karena tidak bisa berenang, tetapi kakaknya mengajarinya bertahap sampai dia bisa menyeberangi kolam.",
  },
  {
    id: "r-a2-3", level: "A2",
    title: "The Lost Goat", titleId: "Kambing yang Hilang",
    topic: "Desa & kerja sama",
    paragraphs: [
      "Mr Salim kept five goats behind his house. One evening, he counted them and found only four. The smallest goat, a white one named Putih, was missing. \"She always follows the others,\" he said worriedly. \"Where can she be?\"",
      "His neighbours helped him search. They walked through the rice fields with flashlights, calling her name. After an hour, a young boy heard a soft sound near the bamboo bridge. Putih was standing in the mud, hungry and tired, but safe.",
      "Mr Salim carried her home on his shoulders. The next day, he repaired the broken fence and cooked a big pot of soup for everyone who had helped. \"A goat is small,\" he said, \"but good neighbours are a great treasure.\"",
    ],
    gloss: [
      { en: "Mr", id: "Pak (sapaan hormat untuk laki-laki)", example: "Mr Salim has five goats.", exampleId: "Pak Salim punya lima kambing." },
      { en: "goat", id: "kambing", example: "The goat eats grass.", exampleId: "Kambing itu makan rumput." },
      { en: "missing", id: "hilang", example: "My key is missing.", exampleId: "Kunci saya hilang." },
      { en: "search", id: "mencari", example: "They search for the lost child.", exampleId: "Mereka mencari anak yang hilang." },
      { en: "flashlight", id: "senter", example: "Bring a flashlight at night.", exampleId: "Bawa senter di malam hari." },
      { en: "mud", id: "lumpur", example: "His shoes are full of mud.", exampleId: "Sepatunya penuh lumpur." },
      { en: "fence", id: "pagar", example: "The fence around the garden is broken.", exampleId: "Pagar di sekitar kebun rusak." },
      { en: "treasure", id: "harta karun / harta berharga", example: "Good friends are a treasure.", exampleId: "Teman baik adalah harta berharga." },
    ],
    questions: [
      {
        q: "Bagaimana Pak Salim tahu kambingnya hilang?",
        options: ["Dia menghitung dan hanya ada empat", "Tetangganya memberitahunya", "Kambingnya berteriak", "Dia melihat pagar terbuka"],
        answer: "Dia menghitung dan hanya ada empat",
        why: "\"he counted them and found only four\" — dihitung hanya empat dari lima.",
      },
      {
        q: "Di mana Putih ditemukan?",
        options: ["Di lumpur dekat jembatan bambu", "Di sawah yang jauh", "Di rumah tetangga", "Di pasar"],
        answer: "Di lumpur dekat jembatan bambu",
        why: "\"standing in the mud\" dekat \"the bamboo bridge\".",
      },
      {
        q: "Apa yang Pak Salim lakukan keesokan harinya?",
        options: ["Memperbaiki pagar dan memasak untuk para penolong", "Menjual semua kambingnya", "Membeli kambing baru", "Pindah ke desa lain"],
        answer: "Memperbaiki pagar dan memasak untuk para penolong",
        why: "Dia memperbaiki pagar rusak dan memasak sup besar untuk yang membantu.",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Kambing Pak Salim hilang, tetangga membantunya mencari sampai ketemu, dan dia membalas kebaikan mereka",
        "Kambing putih selalu hilang",
        "Pak Salim tidak bisa menjaga kambingnya",
        "Tetangga Pak Salim tidak peduli",
      ],
      answer: "Kambing Pak Salim hilang, tetangga membantunya mencari sampai ketemu, dan dia membalas kebaikan mereka",
      why: "Cerita tentang kehilangan, kerja sama tetangga, dan rasa terima kasih.",
    },
    modelSummary: "When Mr Salim's smallest goat went missing, his neighbours helped him find her, and he thanked them with a repaired fence and a shared meal.",
    modelSummaryId: "Saat kambing terkecil Pak Salim hilang, tetangganya membantunya menemukan kambing itu, dan dia berterima kasih dengan memperbaiki pagar dan memasak bersama.",
  },
  {
    id: "r-a2-4", level: "A2",
    title: "Andi's First Job", titleId: "Pekerjaan Pertama Andi",
    topic: "Kerja & tanggung jawab",
    paragraphs: [
      "Andi finished school in June. He wanted to help his parents, so he looked for a job in town. After two weeks, a small motorcycle workshop accepted him as a helper. His salary was not big, but he was grateful.",
      "At first, Andi only cleaned tools and swept the floor. He watched the older mechanics carefully and asked many questions. Sometimes he made mistakes, but his boss, Mr Dedi, was patient. \"Everyone starts from zero,\" Mr Dedi said. \"What matters is that you learn.\"",
      "Six months later, Andi could change oil and fix simple problems by himself. With his first savings, he bought his mother a new pair of sandals and paid for his sister's school books. He still had a long way to go, but he had taken the first step.",
    ],
    gloss: [
      { en: "workshop", id: "bengkel", example: "The motorcycle workshop is near the market.", exampleId: "Bengkel motor itu dekat pasar." },
      { en: "salary", id: "gaji", example: "His salary is small but enough.", exampleId: "Gajinya kecil tetapi cukup." },
      { en: "grateful", id: "bersyukur", example: "I am grateful for your help.", exampleId: "Saya bersyukur atas bantuanmu." },
      { en: "tool", id: "alat / perkakas", example: "Please clean the tools after work.", exampleId: "Tolong bersihkan perkakas setelah bekerja." },
      { en: "patient", id: "sabar", example: "A good teacher is patient.", exampleId: "Guru yang baik itu sabar." },
      { en: "savings", id: "tabungan", example: "She keeps her savings in a bank.", exampleId: "Dia menyimpan tabungannya di bank." },
    ],
    questions: [
      {
        q: "Kenapa Andi mencari pekerjaan?",
        options: ["Dia ingin membantu orang tuanya", "Dia bosan di rumah", "Temannya menyuruhnya", "Dia ingin membeli motor"],
        answer: "Dia ingin membantu orang tuanya",
        why: "\"He wanted to help his parents, so he looked for a job.\"",
      },
      {
        q: "Apa pekerjaan Andi pada awalnya di bengkel?",
        options: ["Membersihkan perkakas dan menyapu lantai", "Memperbaiki motor sendirian", "Menjadi kasir", "Mengantar motor ke pelanggan"],
        answer: "Membersihkan perkakas dan menyapu lantai",
        why: "\"At first, Andi only cleaned tools and swept the floor.\"",
      },
      {
        q: "Apa yang Andi beli dengan tabungan pertamanya?",
        options: ["Sandal untuk ibunya dan buku sekolah adiknya", "Motor baru", "HP baru", "Baju untuk dirinya"],
        answer: "Sandal untuk ibunya dan buku sekolah adiknya",
        why: "Dia membelikan ibu sandal baru dan membayar buku sekolah adiknya.",
      },
    ],
    summary: {
      q: "Simpulan mana yang paling tepat?",
      options: [
        "Andi mulai dari pekerjaan kecil di bengkel, belajar dengan sabar, dan mulai bisa membantu keluarganya",
        "Gaji besar adalah hal terpenting dalam pekerjaan pertama",
        "Pak Dedi tidak pernah mengajari Andi",
        "Andi berhenti bekerja setelah enam bulan",
      ],
      answer: "Andi mulai dari pekerjaan kecil di bengkel, belajar dengan sabar, dan mulai bisa membantu keluarganya",
      why: "Dari menyapu lantai sampai bisa memperbaiki masalah sederhana dan membantu keluarga.",
    },
    modelSummary: "Andi started as a helper in a motorcycle workshop, learned patiently from zero, and used his first savings for his family.",
    modelSummaryId: "Andi mulai sebagai pembantu di bengkel motor, belajar dengan sabar dari nol, dan memakai tabungan pertamanya untuk keluarganya.",
  },
  // ============================ B1 ============================
  {
    id: "r-b1-1", level: "B1",
    title: "The Library on the Hill", titleId: "Perpustakaan di Atas Bukit",
    topic: "Pendidikan & komunitas",
    paragraphs: [
      "At the top of the hill above the village of Karanganyar stands a small building with a blue roof. It is not a mosque or a school office, but a library. Five years ago, it was an empty storage room. Then a young teacher named Maya asked the village head a simple question: \"May we use this room for books?\"",
      "At first, the library had only forty books, most of them donated by Maya's friends in the city. Children came after school, but many adults stayed away because they felt shy. Maya solved this problem in a clever way: every Friday evening she held a storytelling night, where grandparents told old tales and children read aloud in turns. Soon the room was full.",
      "Today the library has more than two thousand books, a corner for small children, and a shelf of farming guides that the farmers actually borrow. Some teenagers now run the library on weekends, and two of them have won scholarships to study in the city. Maya says the building has not changed much. What changed, she explains, is that the village started to believe that reading belongs to everyone.",
    ],
    gloss: [
      { en: "storage", id: "penyimpanan / gudang", example: "The storage room is full of boxes.", exampleId: "Ruang penyimpanan itu penuh kotak." },
      { en: "donated", id: "disumbangkan", example: "The books were donated by a teacher.", exampleId: "Buku-buku itu disumbangkan oleh seorang guru." },
      { en: "shy", id: "malu / sungkan", example: "He is too shy to ask questions.", exampleId: "Dia terlalu sungkan untuk bertanya." },
      { en: "aloud", id: "dengan suara keras", example: "Please read the sentence aloud.", exampleId: "Tolong baca kalimat itu dengan suara keras." },
      { en: "shelf", id: "rak", example: "Put the book back on the shelf.", exampleId: "Kembalikan buku itu ke rak." },
      { en: "scholarship", id: "beasiswa", example: "She won a scholarship to study abroad.", exampleId: "Dia memenangkan beasiswa untuk belajar di luar negeri." },
      { en: "belongs", id: "milik / menjadi hak", example: "This book belongs to everyone.", exampleId: "Buku ini milik semua orang." },
    ],
    questions: [
      {
        q: "What was the library building five years ago?",
        options: ["An empty storage room", "A school office", "A mosque", "A market stall"],
        answer: "An empty storage room",
        why: "\"Five years ago, it was an empty storage room.\"",
      },
      {
        q: "Why did many adults stay away at first?",
        options: ["They felt shy", "The library was too far", "There were no books for them", "Maya did not invite them"],
        answer: "They felt shy",
        why: "\"many adults stayed away because they felt shy\".",
      },
      {
        q: "How did Maya bring more people to the library?",
        options: ["She held a storytelling night every Friday", "She gave free food every day", "She closed the library on weekends", "She bought expensive books"],
        answer: "She held a storytelling night every Friday",
        why: "Malam bercerita tiap Jumat membuat ruangan penuh: kakek-nenek bercerita, anak membaca bergantian.",
      },
      {
        q: "According to Maya, what really changed?",
        options: ["The village started to believe reading belongs to everyone", "The building became much bigger", "The village head bought new books", "Children stopped coming after school"],
        answer: "The village started to believe reading belongs to everyone",
        why: "Bangunannya tidak banyak berubah; yang berubah adalah keyakinan warga bahwa membaca milik semua orang.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "A teacher turned an empty room into a village library, and storytelling nights made reading belong to the whole community",
        "A village built an expensive new library with government money",
        "Children in Karanganyar do not like reading",
        "Maya left the village to study in the city",
      ],
      answer: "A teacher turned an empty room into a village library, and storytelling nights made reading belong to the whole community",
      why: "Ringkasan itu mencakup awal, cara, dan hasil cerita.",
    },
    modelSummary: "Maya turned an empty storage room into a library, and her storytelling nights convinced the whole village that reading belongs to everyone.",
    modelSummaryId: "Maya mengubah ruang penyimpanan kosong menjadi perpustakaan, dan malam berceritanya meyakinkan seluruh desa bahwa membaca adalah milik semua orang.",
  },
  {
    id: "r-b1-2", level: "B1",
    title: "How the Village Got Clean Water", titleId: "Bagaimana Desa Mendapat Air Bersih",
    topic: "Lingkungan & kerja sama",
    paragraphs: [
      "For as long as anyone could remember, the women of Sumberrejo walked forty minutes every morning to fetch water from a spring below the hill. The water was clean, but the walk was hard, especially for grandmothers carrying heavy buckets on a steep path.",
      "Three years ago, a group of young people in the village had an idea. If they built a pipe from the spring to a tank in the village, gravity would do the work for free. An engineer from the district office checked the plan and said it could work, but the village would have to build it themselves and take care of it afterwards.",
      "For two months, families took turns digging, carrying pipes, and cooking for the workers. Those who could not work gave money for materials instead. When the first water finally flowed into the village tank, people cheered as if their football team had won a final.",
      "The system still works today because the village made one important rule: every family pays a small monthly fee, and a local team checks the pipe every week. Clean water, they learned, is not only about building something. It is about maintaining it together.",
    ],
    gloss: [
      { en: "fetch", id: "mengambil (pergi dan membawa pulang)", example: "She fetches water every morning.", exampleId: "Dia mengambil air setiap pagi." },
      { en: "spring", id: "mata air", example: "The spring is below the hill.", exampleId: "Mata air itu di bawah bukit." },
      { en: "steep", id: "curam / terjal", example: "The path up the hill is steep.", exampleId: "Jalan naik ke bukit itu curam." },
      { en: "pipe", id: "pipa", example: "Water flows through the pipe.", exampleId: "Air mengalir melalui pipa." },
      { en: "gravity", id: "gravitasi / gaya tarik bumi", example: "Gravity pulls water downhill.", exampleId: "Gravitasi menarik air ke bawah." },
      { en: "digging", id: "menggali", example: "They spent the day digging a hole.", exampleId: "Mereka menghabiskan hari menggali lubang." },
      { en: "fee", id: "iuran / biaya", example: "Each family pays a small monthly fee.", exampleId: "Setiap keluarga membayar iuran bulanan kecil." },
      { en: "maintaining", id: "merawat / memelihara", example: "Maintaining the pipe is everyone's job.", exampleId: "Merawat pipa itu tugas semua orang." },
    ],
    questions: [
      {
        q: "What was the women's daily problem before the pipe?",
        options: ["They walked forty minutes to fetch water on a steep path", "The spring water was dirty", "There was no water in the village at all", "Buckets were too expensive"],
        answer: "They walked forty minutes to fetch water on a steep path",
        why: "Airnya bersih, tetapi jalannya jauh dan curam sambil membawa ember berat.",
      },
      {
        q: "Why would the pipe system work without electricity?",
        options: ["Gravity would move the water downhill for free", "The engineer would pay for the electricity", "The spring was inside the village", "Families would carry the water in turns"],
        answer: "Gravity would move the water downhill for free",
        why: "\"gravity would do the work for free\" — air mengalir turun sendiri.",
      },
      {
        q: "How did families who could not do physical work help?",
        options: ["They gave money for materials", "They cooked for the engineer", "They watched the children only", "They did not help at all"],
        answer: "They gave money for materials",
        why: "\"Those who could not work gave money for materials instead.\"",
      },
      {
        q: "Why does the system still work today?",
        options: ["Families pay a small fee and a local team checks the pipe weekly", "The district office repairs it every week", "Nobody uses the water anymore", "The pipe never needs care"],
        answer: "Families pay a small fee and a local team checks the pipe weekly",
        why: "Aturannya: iuran kecil tiap bulan + tim lokal memeriksa pipa tiap minggu.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Villagers built a gravity pipe together, and it keeps working because they maintain it together",
        "An engineer built a water system for the village for free",
        "The women of Sumberrejo still walk to the spring every day",
        "Clean water is only about buying expensive pipes",
      ],
      answer: "Villagers built a gravity pipe together, and it keeps working because they maintain it together",
      why: "Membangun bersama + merawat bersama adalah inti teks, sesuai kalimat terakhirnya.",
    },
    modelSummary: "The people of Sumberrejo built a gravity-fed pipe from their spring, and a small fee plus weekly checks keep clean water flowing.",
    modelSummaryId: "Warga Sumberrejo membangun pipa gravitasi dari mata air mereka, dan iuran kecil plus pemeriksaan mingguan menjaga air bersih tetap mengalir.",
  },
  {
    id: "r-b1-3", level: "B1",
    title: "A Letter from Surabaya", titleId: "Surat dari Surabaya",
    topic: "Merantau & keluarga",
    paragraphs: [
      "Dear Mother,",
      "I have been in Surabaya for four months now. The factory work is tiring, and my room is small, but I am learning quickly. My supervisor says I am careful with the machines, and last week she trusted me to train a new worker. I felt proud, but also a little nervous.",
      "The city is noisy and fast. At first I missed the quiet mornings at home and your cooking, especially your sambal. Now I cook simple meals with two friends from Central Java. We share the cost and take turns washing the dishes. It is not home, but it is becoming a kind of family too.",
      "I have sent some money with this letter. Please use it for Father's medicine first, and keep the rest for my sister's school fees. Do not worry about me. I am saving a little every month, and if everything goes well, I will come home for Lebaran with a small gift for everyone. Your son, Fajar.",
    ],
    gloss: [
      { en: "factory", id: "pabrik", example: "He works in a shoe factory.", exampleId: "Dia bekerja di pabrik sepatu." },
      { en: "supervisor", id: "atasan / pengawas kerja", example: "My supervisor checks my work every day.", exampleId: "Atasan saya memeriksa pekerjaan saya setiap hari." },
      { en: "trusted", id: "memercayai", example: "She trusted me with an important task.", exampleId: "Dia memercayai saya dengan tugas penting." },
      { en: "nervous", id: "gugup", example: "I feel nervous before the test.", exampleId: "Saya merasa gugup sebelum ujian." },
      { en: "noisy", id: "berisik", example: "The city is noisy at night.", exampleId: "Kota itu berisik di malam hari." },
      { en: "share", id: "berbagi / patungan", example: "We share the cost of the food.", exampleId: "Kami patungan biaya makanan." },
      { en: "saving", id: "menabung", example: "He is saving money for school.", exampleId: "Dia menabung uang untuk sekolah." },
    ],
    questions: [
      {
        q: "How long has Fajar been in Surabaya?",
        options: ["Four months", "Four weeks", "One year", "Since Lebaran"],
        answer: "Four months",
        why: "\"I have been in Surabaya for four months now.\"",
      },
      {
        q: "Why did Fajar feel proud last week?",
        options: ["His supervisor trusted him to train a new worker", "He bought a big room", "He cooked sambal like his mother", "He got a long holiday"],
        answer: "His supervisor trusted him to train a new worker",
        why: "Atasannya memercayainya melatih pekerja baru — bangga sekaligus gugup.",
      },
      {
        q: "What does Fajar ask his mother to do with the money?",
        options: ["Buy Father's medicine first, then keep the rest for his sister's school fees", "Buy him a motorcycle", "Save it all for Lebaran", "Give it to his friends"],
        answer: "Buy Father's medicine first, then keep the rest for his sister's school fees",
        why: "Urutannya jelas: obat Ayah dulu, sisanya biaya sekolah adiknya.",
      },
      {
        q: "What can we infer about Fajar's life in the city?",
        options: ["It is hard, but he is adapting and building a small community", "He hates the city and wants to quit immediately", "He is already rich", "He never thinks about home"],
        answer: "It is hard, but he is adapting and building a small community",
        why: "Kerja melelahkan dan rindu rumah, tetapi dia belajar, memasak bersama teman, dan menabung.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Fajar writes home about hard factory work, new friends, and money sent for his father's medicine and sister's schooling",
        "Fajar asks his mother to send him money",
        "Fajar has decided to stay in Surabaya forever",
        "Fajar complains that nobody trusts him at work",
      ],
      answer: "Fajar writes home about hard factory work, new friends, and money sent for his father's medicine and sister's schooling",
      why: "Suratnya berisi kabar kerja, teman baru, dan kiriman uang untuk keluarga.",
    },
    modelSummary: "After four months of factory work in Surabaya, Fajar is adapting to city life and sending money home for his father's medicine and his sister's school fees.",
    modelSummaryId: "Setelah empat bulan bekerja di pabrik di Surabaya, Fajar mulai beradaptasi dengan kehidupan kota dan mengirim uang untuk obat ayahnya dan biaya sekolah adiknya.",
  },
  {
    id: "r-b1-4", level: "B1",
    title: "The Young Football Coach", titleId: "Pelatih Sepak Bola Muda",
    topic: "Olahraga & kepemimpinan",
    paragraphs: [
      "When the village football team lost its coach last year, nobody expected nineteen-year-old Rizky to take the job. He was not the best player on the team, and some older players laughed when he arrived at the first training with a notebook instead of a whistle.",
      "Rizky had a plan. He had watched hundreds of training videos and written down simple drills that the team could practise without expensive equipment. More importantly, he made one rule: everyone who came to training would play in the match, not only the stars. \"A team that trusts each other,\" he said, \"runs faster in the last ten minutes.\"",
      "The team did not win every match, but something changed. Players arrived on time. The youngest boy on the team, who used to hide behind the others, scored his first goal in the district tournament. By the end of the season, the team reached the semi-final for the first time in ten years.",
      "Rizky still carries his notebook everywhere. \"Talent is important,\" he says, \"but a plan and trust can carry a team further than talent alone.\"",
    ],
    gloss: [
      { en: "expected", id: "menyangka / mengira", example: "Nobody expected him to win.", exampleId: "Tidak ada yang menyangka dia akan menang." },
      { en: "whistle", id: "peluit", example: "The coach blew his whistle.", exampleId: "Pelatih meniup peluitnya." },
      { en: "drills", id: "latihan berulang (drill)", example: "Simple drills improve basic skills.", exampleId: "Latihan berulang sederhana meningkatkan keterampilan dasar." },
      { en: "equipment", id: "peralatan", example: "We do not have expensive equipment.", exampleId: "Kami tidak punya peralatan mahal." },
      { en: "trusts", id: "memercayai", example: "A good team trusts each other.", exampleId: "Tim yang baik saling memercayai." },
      { en: "tournament", id: "turnamen", example: "Our team joined the district tournament.", exampleId: "Tim kami ikut turnamen kecamatan." },
      { en: "talent", id: "bakat", example: "Talent needs practice to grow.", exampleId: "Bakat butuh latihan untuk berkembang." },
    ],
    questions: [
      {
        q: "Why did some older players laugh at Rizky at first?",
        options: ["He was young, not the best player, and brought a notebook instead of a whistle", "He arrived late to training", "He could not kick a ball", "He wore the wrong uniform"],
        answer: "He was young, not the best player, and brought a notebook instead of a whistle",
        why: "Umurnya 19, bukan pemain terbaik, dan datang membawa buku catatan, bukan peluit.",
      },
      {
        q: "What was Rizky's most important rule?",
        options: ["Everyone who came to training would play in the match", "Only the stars could play", "Training was optional", "Players had to buy expensive equipment"],
        answer: "Everyone who came to training would play in the match",
        why: "Aturannya: yang datang latihan pasti main, bukan hanya bintang tim.",
      },
      {
        q: "What result did the team achieve by the end of the season?",
        options: ["They reached the semi-final for the first time in ten years", "They won every match", "They became a professional team", "They stopped playing in tournaments"],
        answer: "They reached the semi-final for the first time in ten years",
        why: "Tidak menang semua, tetapi mencapai semi-final pertama dalam sepuluh tahun.",
      },
      {
        q: "What is Rizky's main belief as a coach?",
        options: ["A plan and trust can carry a team further than talent alone", "Talent is the only thing that matters", "Young coaches cannot succeed", "Notebooks are better than training"],
        answer: "A plan and trust can carry a team further than talent alone",
        why: "Itu kalimat penutupnya sendiri di akhir teks.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "A young coach used simple drills and fairness to build trust, and his team reached its first semi-final in ten years",
        "The best player became coach and won every match",
        "The village team bought expensive equipment and improved",
        "Rizky quit coaching after one season",
      ],
      answer: "A young coach used simple drills and fairness to build trust, and his team reached its first semi-final in ten years",
      why: "Ringkasan itu menangkap cara Rizky dan hasil timnya.",
    },
    modelSummary: "Nineteen-year-old Rizky coached his village team with simple drills and a fair playing rule, building trust that carried them to a semi-final.",
    modelSummaryId: "Rizky yang berusia sembilan belas tahun melatih tim desanya dengan latihan sederhana dan aturan main yang adil, membangun kepercayaan yang membawa mereka ke semi-final.",
  },
  // ============================ B2 ============================
  {
    id: "r-b2-1", level: "B2",
    title: "Why Sleep Is a Study Skill", titleId: "Mengapa Tidur Adalah Keterampilan Belajar",
    topic: "Kesehatan & belajar",
    paragraphs: [
      "Many students treat sleep as the enemy of studying. The night before an exam, they drink coffee, open their books, and promise themselves that they will rest after the test. It feels disciplined, even heroic. Unfortunately, the brain does not agree with this plan.",
      "Memory is not finished when you close the book. While you sleep, the brain quietly sorts the day's information, strengthens useful connections, and discards much of the noise. Researchers who compare students after a full night of sleep with students who stayed awake repeatedly find the same pattern: the rested group remembers more, solves problems faster, and makes fewer careless mistakes. The difference is not small, and it appears even when both groups studied for exactly the same number of hours.",
      "Lack of sleep also damages the tools you need before memory even begins. A tired brain pays less attention, so new information enters weakly in the first place. Emotions become harder to control, which is why a small difficulty at midnight can feel like a disaster, while the same problem looks manageable after breakfast. In other words, staying up all night does not merely fail to help; it quietly taxes every part of learning.",
      "This does not mean that students should sleep instead of studying. It means sleep belongs inside the study plan, not outside it. Reviewing material briefly before bed, keeping a regular sleeping time, and putting the phone away from the pillow are not signs of laziness. They are part of the method. The student who sleeps well is not studying less. She is giving her brain the hours it needs to turn effort into knowledge.",
    ],
    gloss: [
      { en: "enemy", id: "musuh", example: "Sleep is not the enemy of studying.", exampleId: "Tidur bukan musuh belajar." },
      { en: "discards", id: "membuang", example: "The brain discards useless noise.", exampleId: "Otak membuang gangguan yang tidak berguna." },
      { en: "rested", id: "cukup istirahat", example: "A rested student remembers more.", exampleId: "Pelajar yang cukup istirahat mengingat lebih banyak." },
      { en: "careless", id: "ceroboh / kurang teliti", example: "Tired people make careless mistakes.", exampleId: "Orang lelah membuat kesalahan ceroboh." },
      { en: "manageable", id: "bisa diatasi", example: "The problem looks manageable now.", exampleId: "Masalah itu terlihat bisa diatasi sekarang." },
      { en: "taxes", id: "membebani (di sini: menggerogoti)", example: "Lack of sleep taxes every part of learning.", exampleId: "Kurang tidur membebani setiap bagian pembelajaran." },
      { en: "laziness", id: "kemalasan", example: "Rest is not laziness.", exampleId: "Istirahat bukan kemalasan." },
    ],
    questions: [
      {
        q: "What happens in the brain during sleep, according to the text?",
        options: ["It sorts information, strengthens connections, and discards noise", "It stops working completely", "It forgets everything from the day", "It only dreams about exams"],
        answer: "It sorts information, strengthens connections, and discards noise",
        why: "Paragraf kedua: otak memilah informasi, memperkuat hubungan berguna, membuang gangguan.",
      },
      {
        q: "What did researchers find when both groups studied the same number of hours?",
        options: ["The rested group still remembered more and made fewer mistakes", "Both groups performed exactly the same", "The awake group solved problems faster", "Coffee removed the difference"],
        answer: "The rested group still remembered more and made fewer mistakes",
        why: "Perbedaannya tetap muncul walau jam belajarnya sama persis.",
      },
      {
        q: "Why does a problem feel worse at midnight?",
        options: ["A tired brain controls emotions less well", "Problems are objectively bigger at night", "Coffee makes people sad", "The book becomes harder to read"],
        answer: "A tired brain controls emotions less well",
        why: "Kurang tidur membuat emosi lebih sulit dikendalikan, jadi kesulitan kecil terasa seperti bencana.",
      },
      {
        q: "What is the writer's main advice?",
        options: ["Put sleep inside the study plan as part of the method", "Sleep instead of studying", "Study all night before every exam", "Drink more coffee and rest after the test"],
        answer: "Put sleep inside the study plan as part of the method",
        why: "Penulis tegas: bukan tidur menggantikan belajar, melainkan tidur termasuk rencana belajar.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Sleep strengthens memory and attention, so it should be planned as part of studying, not sacrificed for it",
        "Students should never study at night",
        "Coffee is the best study tool before an exam",
        "Memory is finished as soon as you close the book",
      ],
      answer: "Sleep strengthens memory and attention, so it should be planned as part of studying, not sacrificed for it",
      why: "Itu argumen utama seluruh teks.",
    },
    modelSummary: "Because sleep consolidates memory and restores attention, students should treat it as part of their study method rather than its enemy.",
    modelSummaryId: "Karena tidur menguatkan ingatan dan memulihkan perhatian, pelajar sebaiknya memperlakukannya sebagai bagian dari metode belajar, bukan musuhnya.",
  },
  {
    id: "r-b2-2", level: "B2",
    title: "The Price of Cheap Clothes", titleId: "Harga di Balik Baju Murah",
    topic: "Ekonomi & lingkungan",
    paragraphs: [
      "A T-shirt that costs less than a cup of coffee feels like a small victory. The shopper saves money, the shop sells quickly, and next month a new style replaces the old one. Yet a price that low has to come from somewhere. Someone, or something, is paying the difference.",
      "Part of the cost is paid by workers. To produce clothes at extreme speed, factories often rely on very low wages and long hours. Another part is paid by the environment: cheap fabrics are frequently made from plastic-based fibres that shed tiny particles into rivers every time they are washed, and garments designed to be worn a few times are soon thrown away. The average cheap shirt may travel across several countries before it reaches a wardrobe, leaving a trail of fuel and packaging behind it.",
      "None of this means that everyone should buy expensive clothes. For many families, low prices are not a luxury but a necessity, and blaming individual shoppers ignores the companies that design the system. The more useful question is different: how can clothing become affordable without being disposable? Some brands now repair garments for free, use stronger fabrics, or publish where their clothes are made. Consumers, for their part, can buy fewer items, choose things they will genuinely wear, and keep them longer.",
      "A cheap shirt is not really cheap. Its price is simply divided between the person who buys it, the person who sews it, and the river that receives its fibres. Seeing the whole price does not solve the problem, but it is where honest choices begin.",
    ],
    gloss: [
      { en: "victory", id: "kemenangan", example: "Finding a cheap shirt feels like a victory.", exampleId: "Menemukan baju murah terasa seperti kemenangan." },
      { en: "wages", id: "upah", example: "Low wages make clothes cheaper.", exampleId: "Upah rendah membuat baju lebih murah." },
      { en: "fibres", id: "serat", example: "Tiny fibres enter the river.", exampleId: "Serat-serat kecil masuk ke sungai." },
      { en: "garments", id: "pakaian (formal)", example: "These garments were made to be thrown away.", exampleId: "Pakaian ini dibuat untuk dibuang." },
      { en: "wardrobe", id: "lemari pakaian", example: "Her wardrobe is full of old shirts.", exampleId: "Lemari pakaiannya penuh baju lama." },
      { en: "necessity", id: "kebutuhan pokok", example: "For poor families, low prices are a necessity.", exampleId: "Bagi keluarga miskin, harga rendah adalah kebutuhan pokok." },
      { en: "disposable", id: "sekali pakai / mudah dibuang", example: "Disposable clothes create waste.", exampleId: "Pakaian sekali pakai menciptakan sampah." },
      { en: "sews", id: "menjahit", example: "She sews clothes in a factory.", exampleId: "Dia menjahit pakaian di pabrik." },
    ],
    questions: [
      {
        q: "According to the writer, who pays for very cheap clothes?",
        options: ["Workers, the environment, and the shopper together", "Only the shop", "Nobody; they are simply efficient", "Only rich consumers"],
        answer: "Workers, the environment, and the shopper together",
        why: "Harga dibagi antara pembeli, penjahit, dan sungai yang menerima seratnya.",
      },
      {
        q: "How do cheap fabrics harm rivers?",
        options: ["They shed tiny plastic particles when washed", "They change the colour of the water permanently", "They block the flow of the river", "They attract fish away from villages"],
        answer: "They shed tiny plastic particles when washed",
        why: "Serat berbasis plastik melepaskan partikel kecil tiap dicuci.",
      },
      {
        q: "Why does the writer refuse to simply blame shoppers?",
        options: ["Low prices are a necessity for many families, and companies design the system", "Shoppers never make choices", "Expensive clothes are always worse", "Factories do not exist anymore"],
        answer: "Low prices are a necessity for many families, and companies design the system",
        why: "Bagi banyak keluarga harga rendah kebutuhan pokok; menyalahkan pembeli mengabaikan perusahaan perancang sistem.",
      },
      {
        q: "What question does the writer consider more useful?",
        options: ["How clothing can be affordable without being disposable", "How to make shirts even cheaper", "Which brand is most fashionable", "How to wash clothes less often"],
        answer: "How clothing can be affordable without being disposable",
        why: "Itulah pertanyaan yang diajukan paragraf ketiga.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Very cheap clothes shift their real cost onto workers and the environment, so the goal is affordable clothing that lasts",
        "Everyone should buy expensive clothes",
        "Cheap clothes have no disadvantages",
        "Shoppers alone are responsible for factory conditions",
      ],
      answer: "Very cheap clothes shift their real cost onto workers and the environment, so the goal is affordable clothing that lasts",
      why: "Ringkasan itu mencakup masalah dan arah solusi penulis.",
    },
    modelSummary: "The low price of fast fashion is paid by underpaid workers and polluted rivers, so clothing should be made affordable without being disposable.",
    modelSummaryId: "Harga rendah pakaian cepat dibayar oleh pekerja berupah rendah dan sungai yang tercemar, jadi pakaian harus terjangkau tanpa menjadi sekali pakai.",
  },
  {
    id: "r-b2-3", level: "B2",
    title: "Cities That Make Room for Trees", titleId: "Kota yang Memberi Ruang untuk Pohon",
    topic: "Kota & lingkungan",
    paragraphs: [
      "On a hot afternoon in a large Indonesian city, the difference between a street with trees and a street without them can be felt on your skin. Under a wide canopy, the air is cooler, the pavement is bearable, and people walk more slowly. A few metres away, on bare asphalt, the same sun feels like a punishment. This is not only a matter of comfort. It is a question of public health and of who gets to enjoy the city.",
      "Trees do several jobs at once. Their shade lowers the temperature of buildings, which reduces the need for air conditioning. Their roots help rainwater enter the soil instead of flooding the streets. Their leaves filter some of the dust that traffic produces. Perhaps most surprisingly, neighbourhoods with more green space tend to report less stress, because a view of leaves gives the mind a brief rest from concrete and noise.",
      "Planting trees, however, is the easy part. Young trees in cities often die within a few years because nobody is responsible for watering them, or because their roots have no room to grow under narrow pavements. Successful cities therefore treat trees as infrastructure, like bridges or drains: they budget for care, choose species that suit the local climate, and protect old trees instead of cutting them for every new project.",
      "A city that makes room for trees is making a statement about its future. It is saying that shade, clean air, and calm streets are not decorations for rich districts, but basic services for everyone who lives there.",
    ],
    gloss: [
      { en: "canopy", id: "tajuk / payung daun pohon", example: "We rested under the tree canopy.", exampleId: "Kami beristirahat di bawah tajuk pohon." },
      { en: "pavement", id: "trotoar / permukaan jalan", example: "The pavement is hot at noon.", exampleId: "Trotoarnya panas di tengah hari." },
      { en: "bearable", id: "bisa ditahan / cukup nyaman", example: "In the shade, the heat is bearable.", exampleId: "Di tempat teduh, panasnya bisa ditahan." },
      { en: "shade", id: "keteduhan / bayangan", example: "Trees give shade to the street.", exampleId: "Pohon memberi keteduhan pada jalan." },
      { en: "flooding", id: "membanjiri", example: "Rainwater is flooding the streets.", exampleId: "Air hujan membanjiri jalanan." },
      { en: "infrastructure", id: "infrastruktur", example: "Trees should be treated as infrastructure.", exampleId: "Pohon sebaiknya diperlakukan sebagai infrastruktur." },
      { en: "species", id: "spesies / jenis", example: "Choose species that suit the climate.", exampleId: "Pilih jenis yang cocok dengan iklimnya." },
      { en: "districts", id: "kawasan / daerah kota", example: "Shade should not be only for rich districts.", exampleId: "Keteduhan tidak boleh hanya untuk kawasan kaya." },
    ],
    questions: [
      {
        q: "What jobs do city trees do, according to the text?",
        options: ["They cool buildings, absorb rainwater, filter dust, and reduce stress", "They only make streets look pretty", "They replace the need for drains and bridges", "They produce fruit for every family"],
        answer: "They cool buildings, absorb rainwater, filter dust, and reduce stress",
        why: "Empat fungsi disebut di paragraf kedua.",
      },
      {
        q: "Why do young city trees often die?",
        options: ["Nobody waters them and their roots have no room", "The climate is always too cold", "People dislike trees", "They grow too fast"],
        answer: "Nobody waters them and their roots have no room",
        why: "Tidak ada yang bertanggung jawab menyiram dan akarnya sempit di bawah trotoar.",
      },
      {
        q: "What does it mean to treat trees as infrastructure?",
        options: ["Budgeting for their care and choosing suitable species, like bridges or drains", "Cutting them for every new project", "Planting them only in rich districts", "Watering them once a year"],
        answer: "Budgeting for their care and choosing suitable species, like bridges or drains",
        why: "Kota yang berhasil menganggarkan perawatan dan memilih jenis yang cocok.",
      },
      {
        q: "What statement does a tree-friendly city make?",
        options: ["Shade and clean air are basic services for everyone", "Trees are decorations for wealthy areas", "Concrete is better than leaves", "Only drivers matter in a city"],
        answer: "Shade and clean air are basic services for everyone",
        why: "Paragraf terakhir: keteduhan dan udara bersih layanan dasar untuk semua.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "City trees cool streets, manage rain, and calm minds, but they survive only when cities fund their care like other infrastructure",
        "Planting trees is enough; they need no care",
        "Trees are mainly decorations for rich districts",
        "Air conditioning makes trees unnecessary",
      ],
      answer: "City trees cool streets, manage rain, and calm minds, but they survive only when cities fund their care like other infrastructure",
      why: "Manfaat pohon + syarat perawatannya adalah inti teks.",
    },
    modelSummary: "Urban trees cool streets, absorb rain, and reduce stress, but they only survive when cities budget for their care as essential infrastructure.",
    modelSummaryId: "Pohon kota menyejukkan jalan, menyerap hujan, dan mengurangi stres, tetapi hanya bertahan bila kota menganggarkan perawatannya sebagai infrastruktur penting.",
  },
  {
    id: "r-b2-4", level: "B2",
    title: "Learning a Skill After Thirty", titleId: "Belajar Keterampilan Setelah Usia Tiga Puluh",
    topic: "Belajar seumur hidup",
    paragraphs: [
      "At thirty-five, many adults quietly believe that their learning years are behind them. Children absorb languages, teenagers master instruments, and adults, they assume, are supposed to use what they already know. A new skill feels like a young person's game, and starting badly in public feels embarrassing.",
      "The evidence tells a more encouraging story. Adults learn differently, not necessarily worse. They bring experience that children do not have: they understand why a skill matters, they can connect new ideas to old knowledge, and they are usually better at planning their practice. A thirty-year-old learning English already knows how conversations work, how stories are built, and what she wants to say. She is not starting from zero; she is starting from a lifetime.",
      "The real obstacles are practical rather than biological. Adults have jobs, children, and tired evenings. Their practice time is short and easily interrupted, so the method matters more than the hours. Ten focused minutes every day, attached to an existing habit such as morning coffee, will quietly defeat a heroic three-hour session once a month that keeps being postponed.",
      "Perhaps the deepest change is in identity. A child who practises the piano is a student; an adult who practises after work is choosing, every day, who she wants to become. That choice, repeated in small minutes, is not a weaker form of learning. For many people, it is the first time learning truly belongs to them.",
    ],
    gloss: [
      { en: "absorb", id: "menyerap", example: "Children absorb languages quickly.", exampleId: "Anak-anak menyerap bahasa dengan cepat." },
      { en: "embarrassing", id: "memalukan / membuat malu", example: "Starting badly in public feels embarrassing.", exampleId: "Memulai dengan buruk di depan umum terasa memalukan." },
      { en: "evidence", id: "bukti", example: "The evidence tells a different story.", exampleId: "Buktinya menceritakan hal yang berbeda." },
      { en: "obstacles", id: "rintangan", example: "The real obstacles are practical.", exampleId: "Rintangan sebenarnya bersifat praktis." },
      { en: "interrupted", id: "terganggu / terputus", example: "Her practice is easily interrupted.", exampleId: "Latihannya mudah terganggu." },
      { en: "postponed", id: "ditunda", example: "The session keeps being postponed.", exampleId: "Sesinya terus ditunda." },
      { en: "identity", id: "identitas / jati diri", example: "Learning can change your identity.", exampleId: "Belajar bisa mengubah jati dirimu." },
    ],
    questions: [
      {
        q: "What do many adults wrongly believe, according to the text?",
        options: ["That their learning years are behind them", "That children cannot learn languages", "That practice is useless", "That skills are only for rich people"],
        answer: "That their learning years are behind them",
        why: "Paragraf pertama: banyak orang dewasa diam-diam percaya tahun belajar mereka sudah lewat.",
      },
      {
        q: "What advantage do adult learners have?",
        options: ["Experience, connections to old knowledge, and better planning", "More free time than children", "Faster memory in every situation", "No embarrassment at all"],
        answer: "Experience, connections to old knowledge, and better planning",
        why: "Orang dewasa membawa pengalaman dan tahu mengapa keterampilan itu penting.",
      },
      {
        q: "Why does method matter more than hours for adults?",
        options: ["Their practice time is short and easily interrupted", "Adults cannot concentrate at all", "Long sessions are illegal at work", "Children practise more every day"],
        answer: "Their practice time is short and easily interrupted",
        why: "Waktu latihan orang dewasa pendek dan mudah terganggu, jadi metodenya menentukan.",
      },
      {
        q: "What practice does the writer recommend?",
        options: ["Ten focused minutes daily, attached to an existing habit", "Three heroic hours once a month", "Practising only when motivated", "Waiting until retirement"],
        answer: "Ten focused minutes daily, attached to an existing habit",
        why: "Sepuluh menit fokus tiap hari mengalahkan sesi tiga jam yang terus ditunda.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Adults learn differently but well; with short daily practice attached to a habit, a new skill can truly become theirs",
        "After thirty, learning a skill is biologically impossible",
        "Children and adults learn in exactly the same way",
        "Long monthly sessions are the best method for busy adults",
      ],
      answer: "Adults learn differently but well; with short daily practice attached to a habit, a new skill can truly become theirs",
      why: "Keunggulan orang dewasa + metode menit kecil adalah inti teks.",
    },
    modelSummary: "Adults bring experience and purpose to learning, so ten focused minutes a day can build a new skill at any age.",
    modelSummaryId: "Orang dewasa membawa pengalaman dan tujuan dalam belajar, jadi sepuluh menit fokus sehari bisa membangun keterampilan baru di usia berapa pun.",
  },
  // ============================ C1 ============================
  {
    id: "r-c1-1", level: "C1",
    title: "The Attention Economy and the Quiet Mind", titleId: "Ekonomi Perhatian dan Pikiran yang Tenang",
    topic: "Teknologi & masyarakat",
    paragraphs: [
      "Every morning, millions of people wake up and reach for a device designed by some of the most talented engineers on earth. The device is not neutral. Its notifications, colours, and endless feeds have been tested against human psychology with one commercial purpose: to keep attention for as long as possible, because attention can be sold to advertisers. We tend to describe this arrangement as free, yet the currency is not money. It is the one resource that, once spent, cannot be earned back: time awake inside one's own mind.",
      "The costs are subtle precisely because they accumulate in small units. A glance at a phone during a conversation is trivial; ten thousand glances reshape a relationship. A short video before sleep is harmless; a nightly hour of fragmented stimulation alters both sleep and the capacity to tolerate boredom. Boredom, unfashionable as it sounds, is where the mind wanders, connects distant ideas, and occasionally produces the thought that changes a life. A mind that is never left alone rarely gets the chance to surprise itself.",
      "It would be too simple, however, to cast technology as the villain and willpower as the hero. The same networks that harvest attention also carry a farmer's weather forecast, a student's free lecture, and a grandmother's face across an ocean. The question is therefore not whether to use these tools, but who is setting the terms. When a person checks messages at chosen hours, the tool serves a purpose. When the tool summons the person at random moments, the relationship has quietly reversed.",
      "Recovering a quiet mind does not require abandoning modern life. It requires friction in the right places: notifications silenced by default, a phone that sleeps outside the bedroom, and periods of the day defended as deliberately unproductive. Such measures look small beside the scale of the industry they resist, but attention is reclaimed the same way it was lost — in small units, repeated daily, until a person notices that her thoughts once again feel like her own.",
    ],
    gloss: [
      { en: "neutral", id: "netral", example: "The device is not neutral.", exampleId: "Perangkat itu tidak netral." },
      { en: "advertisers", id: "pengiklan", example: "Attention is sold to advertisers.", exampleId: "Perhatian dijual kepada pengiklan." },
      { en: "currency", id: "mata uang", example: "Time is the real currency here.", exampleId: "Waktu adalah mata uang sebenarnya di sini." },
      { en: "accumulate", id: "menumpuk / terakumulasi", example: "Small costs accumulate over years.", exampleId: "Biaya kecil menumpuk selama bertahun-tahun." },
      { en: "fragmented", id: "terpecah-pecah", example: "Fragmented attention weakens memory.", exampleId: "Perhatian yang terpecah melemahkan ingatan." },
      { en: "villain", id: "penjahat / tokoh jahat", example: "Technology is not simply the villain.", exampleId: "Teknologi bukan sekadar penjahatnya." },
      { en: "summons", id: "memanggil / menyuruh datang", example: "The phone summons her at random moments.", exampleId: "HP itu memanggilnya di saat-saat acak." },
      { en: "friction", id: "gesekan / hambatan kecil yang disengaja", example: "A little friction can protect attention.", exampleId: "Sedikit hambatan bisa melindungi perhatian." },
    ],
    questions: [
      {
        q: "What does the writer say is the real currency of 'free' platforms?",
        options: ["Time awake inside one's own mind", "The price of the phone", "Personal photographs only", "Monthly subscription fees"],
        answer: "Time awake inside one's own mind",
        why: "Mata uangnya bukan uang, melainkan waktu terjaga di dalam pikiran sendiri.",
      },
      {
        q: "Why is boredom valuable, according to the text?",
        options: ["The wandering mind connects distant ideas and can surprise itself", "It makes people buy more products", "It improves eyesight", "It is a sign of laziness"],
        answer: "The wandering mind connects distant ideas and can surprise itself",
        why: "Saat bosan, pikiran mengembara dan menghubungkan gagasan yang jauh.",
      },
      {
        q: "When has the relationship with a tool 'quietly reversed'?",
        options: ["When the tool summons the person at random moments", "When a person checks messages at chosen hours", "When a farmer reads a weather forecast", "When a grandmother makes a video call"],
        answer: "When the tool summons the person at random moments",
        why: "Alat seharusnya melayani tujuan manusia, bukan memanggilnya secara acak.",
      },
      {
        q: "What does the writer recommend instead of abandoning technology?",
        options: ["Adding friction: silenced notifications, phone outside the bedroom, defended unproductive time", "Deleting every account immediately", "Buying a more expensive phone", "Checking messages more often"],
        answer: "Adding friction: silenced notifications, phone outside the bedroom, defended unproductive time",
        why: "Gesekan di tempat yang tepat, bukan meninggalkan kehidupan modern.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Platforms harvest attention in small units, so reclaiming a quiet mind means setting deliberate friction rather than rejecting technology",
        "Technology is purely evil and should be abandoned",
        "Willpower alone easily defeats platform design",
        "Boredom is a problem that phones have solved",
      ],
      answer: "Platforms harvest attention in small units, so reclaiming a quiet mind means setting deliberate friction rather than rejecting technology",
      why: "Ringkasan itu menangkap diagnosis dan solusi penulis.",
    },
    modelSummary: "Because platforms are engineered to harvest attention in small daily units, a quiet mind is recovered through deliberate friction, not by abandoning technology.",
    modelSummaryId: "Karena platform dirancang memanen perhatian dalam unit kecil harian, pikiran yang tenang dipulihkan lewat hambatan yang disengaja, bukan dengan meninggalkan teknologi.",
  },
  {
    id: "r-c1-2", level: "C1",
    title: "What a Translator Really Carries Across", titleId: "Apa yang Sebenarnya Dibawa Seorang Penerjemah",
    topic: "Bahasa & budaya",
    paragraphs: [
      "Beginners often imagine translation as a kind of substitution: remove a word in one language, insert its equivalent in another, and repeat until the page is done. Anyone who has tried to translate a joke, a prayer, or a mother's scolding knows that the work is stranger than that. Words are the visible cargo, but they are rarely the heaviest part of the load.",
      "Consider the Indonesian word \"gotong royong\". A dictionary may offer \"mutual cooperation\", which is accurate and almost useless. The phrase carries a village raising a neighbour's roof, a shared meal afterwards, and an unspoken expectation that help given today returns in another season. The translator must decide what the reader needs most: the definition, the picture, or the moral weight. Every choice preserves something and sacrifices something else, which is why two honest translations of the same sentence can legitimately differ.",
      "This is also why machines, for all their fluency, still stumble where culture is densest. A system can learn that \"masuk angin\" is not literally about wind entering a body, yet it may miss the gentle social function of the phrase: it allows a person to be unwell without drama, and invites care without demanding a diagnosis. Human translators read not only sentences but situations — who is speaking, to whom, and what must not be said directly.",
      "To translate, then, is to carry meaning across a river whose banks keep moving. The translator is part linguist, part historian, and part host, introducing strangers who would otherwise misunderstand each other with complete confidence. When the work succeeds, the reader forgets the crossing entirely and simply meets another mind. That invisibility is not the absence of craft. It is the craft, perfected.",
    ],
    gloss: [
      { en: "substitution", id: "penggantian", example: "Translation is not mere substitution.", exampleId: "Penerjemahan bukan sekadar penggantian." },
      { en: "equivalent", id: "padanan / setara", example: "There is no exact equivalent for this word.", exampleId: "Tidak ada padanan persis untuk kata ini." },
      { en: "cargo", id: "muatan", example: "Words are the visible cargo.", exampleId: "Kata adalah muatan yang terlihat." },
      { en: "sacrifices", id: "mengorbankan", example: "Every choice sacrifices something.", exampleId: "Setiap pilihan mengorbankan sesuatu." },
      { en: "legitimately", id: "secara sah / wajar", example: "Two translations can legitimately differ.", exampleId: "Dua terjemahan bisa berbeda secara wajar." },
      { en: "stumble", id: "tersandung / kesulitan", example: "Machines stumble where culture is dense.", exampleId: "Mesin kesulitan di tempat budaya sangat kental." },
      { en: "invisibility", id: "ketidakterlihatan", example: "The translator's invisibility is the craft.", exampleId: "Ketidakterlihatan penerjemah adalah keahliannya." },
    ],
    questions: [
      {
        q: "Why is 'mutual cooperation' an inadequate translation of 'gotong royong'?",
        options: ["It misses the picture and moral weight the phrase carries", "It is grammatically incorrect", "It is too long for a dictionary", "Indonesians do not cooperate"],
        answer: "It misses the picture and moral weight the phrase carries",
        why: "Definisi akurat tetapi kehilangan gambaran dan bobot moral frasa itu.",
      },
      {
        q: "Why can two honest translations of one sentence differ?",
        options: ["Every choice preserves something and sacrifices something else", "Translators are careless", "Languages have no rules", "Dictionaries disagree about spelling"],
        answer: "Every choice preserves something and sacrifices something else",
        why: "Penerjemah memilih apa yang paling dibutuhkan pembaca: definisi, gambaran, atau bobot moral.",
      },
      {
        q: "What do human translators read besides sentences?",
        options: ["Situations: who speaks, to whom, and what must not be said directly", "Only dictionaries", "The author's handwriting", "Machine output"],
        answer: "Situations: who speaks, to whom, and what must not be said directly",
        why: "Mereka membaca situasi sosial, bukan hanya kalimat.",
      },
      {
        q: "What does the writer mean by the translator's 'invisibility'?",
        options: ["Successful translation lets the reader meet another mind without noticing the crossing", "Translators should hide their names", "Translation requires no skill", "Readers never finish translated books"],
        answer: "Successful translation lets the reader meet another mind without noticing the crossing",
        why: "Pembaca melupakan penyeberangannya dan langsung bertemu pikiran lain.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Translation carries culture, situation, and moral weight across languages, not just equivalent words",
        "Translation is simple word substitution",
        "Machines have completely replaced human translators",
        "Some phrases should never be translated",
      ],
      answer: "Translation carries culture, situation, and moral weight across languages, not just equivalent words",
      why: "Itu argumen utama teks dari awal sampai akhir.",
    },
    modelSummary: "A translator carries culture, situation, and moral weight across languages, choosing what to preserve so readers can meet another mind directly.",
    modelSummaryId: "Penerjemah membawa budaya, situasi, dan bobot moral melintasi bahasa, memilih apa yang dipertahankan agar pembaca bisa langsung bertemu pikiran lain.",
  },
  {
    id: "r-c1-3", level: "C1",
    title: "Evidence, Stories, and the Decisions Between", titleId: "Bukti, Cerita, dan Keputusan di Antara Keduanya",
    topic: "Berpikir kritis",
    paragraphs: [
      "A single vivid story can outweigh a mountain of statistics in the human mind. Tell a parent that a rare illness affects one child in a million, and she will nod calmly. Show her a photograph of that one child, and the risk suddenly feels like a neighbour knocking at the door. This is not stupidity; it is how a brain built for village life processes danger. For most of human history, the story you heard from a trusted person was the best data available.",
      "Modern decisions, however, often concern risks too large or too rare for personal experience to measure. Whether a medicine works, whether a bridge design is safe, or whether a teaching method actually raises literacy cannot be settled by the most moving anecdote. Such questions require counting carefully, comparing fairly, and accepting conclusions that may feel emotionally unsatisfying. Evidence is slow, statistical, and frequently dull, which is precisely why it needs protection from our storytelling instincts.",
      "Yet the opposite error is just as real. Numbers without narrative rarely move institutions or change behaviour. A report showing that thousands of children cannot read may sit unread, while one child's story opens wallets and parliaments. Skilled communicators therefore refuse the false choice: they let evidence decide what is true, and let stories carry that truth into human hearts. The story is the vehicle, never the steering wheel.",
      "The mature habit, for citizens and leaders alike, is to ask two questions in the right order. First: what does the best available evidence actually show, and how certain is it? Second: whose story illustrates this honestly, without exaggerating what the numbers support? Reversing the order produces manipulation. Keeping it produces something rarer and more valuable: decisions that are both humane and true.",
    ],
    gloss: [
      { en: "vivid", id: "hidup / jelas terbayang", example: "A vivid story is easy to remember.", exampleId: "Cerita yang hidup mudah diingat." },
      { en: "outweigh", id: "lebih berat daripada", example: "One story can outweigh statistics.", exampleId: "Satu cerita bisa lebih berat daripada statistik." },
      { en: "anecdote", id: "anekdot / cerita pengalaman singkat", example: "An anecdote is not proof.", exampleId: "Anekdot bukan bukti." },
      { en: "literacy", id: "kemampuan membaca-menulis / literasi", example: "The programme raised literacy in the village.", exampleId: "Program itu meningkatkan literasi di desa." },
      { en: "instincts", id: "naluri", example: "Our storytelling instincts are strong.", exampleId: "Naluri bercerita kita kuat." },
      { en: "narrative", id: "narasi / cerita", example: "Numbers without narrative rarely move people.", exampleId: "Angka tanpa narasi jarang menggerakkan orang." },
      { en: "steering", id: "kemudi / pengarah", example: "The story is the vehicle, not the steering wheel.", exampleId: "Cerita adalah kendaraannya, bukan kemudinya." },
      { en: "humane", id: "manusiawi", example: "Decisions should be humane and true.", exampleId: "Keputusan harus manusiawi dan benar." },
    ],
    questions: [
      {
        q: "Why does one photograph change how a parent feels about a rare risk?",
        options: ["The brain processes danger through vivid stories from trusted people", "Photographs are always more accurate than statistics", "Parents cannot understand numbers", "The illness becomes more common"],
        answer: "The brain processes danger through vivid stories from trusted people",
        why: "Otak manusia memproses bahaya lewat cerita hidup, warisan kehidupan desa.",
      },
      {
        q: "Which questions cannot be settled by anecdotes?",
        options: ["Whether a medicine works or a teaching method raises literacy", "What a neighbour had for breakfast", "Which story is most moving", "Who tells the best tale in the village"],
        answer: "Whether a medicine works or a teaching method raises literacy",
        why: "Risiko besar/langka butuh penghitungan cermat dan perbandingan adil.",
      },
      {
        q: "What role should stories play, according to the writer?",
        options: ["The vehicle that carries evidence into human hearts", "The steering wheel that decides what is true", "No role at all in public decisions", "A replacement for reports"],
        answer: "The vehicle that carries evidence into human hearts",
        why: "Bukti menentukan kebenaran; cerita membawanya ke hati manusia.",
      },
      {
        q: "What happens if the two questions are asked in the wrong order?",
        options: ["It produces manipulation", "It produces humane decisions", "Nothing changes", "Statistics become stories"],
        answer: "It produces manipulation",
        why: "Membalik urutannya menghasilkan manipulasi, kata penulis.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Evidence should decide what is true and stories should carry that truth, in that order",
        "Stories are always more trustworthy than statistics",
        "Numbers alone are enough to change behaviour",
        "Personal experience measures rare risks accurately",
      ],
      answer: "Evidence should decide what is true and stories should carry that truth, in that order",
      why: "Urutan dua pertanyaan itulah inti teks.",
    },
    modelSummary: "Because vivid stories outweigh statistics in our minds, wise decisions let evidence determine truth first and use honest stories only to carry it.",
    modelSummaryId: "Karena cerita yang hidup lebih berat daripada statistik di pikiran kita, keputusan bijak membiarkan bukti menentukan kebenaran lebih dulu dan memakai cerita jujur hanya untuk membawanya.",
  },
  {
    id: "r-c1-4", level: "C1",
    title: "Living with a Rising Sea", titleId: "Hidup dengan Laut yang Naik",
    topic: "Iklim & pesisir",
    paragraphs: [
      "For the fishing families of the north Java coast, the sea is both a livelihood and a slow intruder. Wells that once gave sweet water now taste of salt. Rice fields near the shore produce less each year as seawater pushes into the soil, and during the highest tides, water enters houses that stood dry in the grandparents' time. Nothing dramatic happens on any single day, which is exactly what makes the problem difficult to confront: the change arrives at the speed of a rumour, yet it never reverses.",
      "Communities have responded with a mixture of engineering and patience. Some villages raise their roads and house floors year by year, a quiet arms race against the tide. Others plant mangroves along the shore, whose tangled roots soften waves, shelter young fish, and store carbon in the mud. Where mangroves return, fishermen often report that catches improve, a reminder that protection and income are not always enemies. Still, no local measure can hold back a global process forever, and families must weigh investments in land that their grandchildren may not be able to farm.",
      "The hardest questions are therefore not technical but moral and political. Who pays for adaptation: the poorest coastal families, who contributed least to the problem, or the wider society whose emissions drive the sea upward? When a village can no longer be defended, who decides that people must move, and what compensation honours a lifetime of attachment to a place? Treating such questions as mere engineering is a way of avoiding them.",
      "What the coast teaches, perhaps, is a discipline the whole country needs: to act on slow dangers before they become emergencies. The families planting mangroves today will not see the full benefit for a decade, yet they plant anyway. In a century of rising seas, that patience — informed, collective, and stubborn — may be the most practical technology of all.",
    ],
    gloss: [
      { en: "livelihood", id: "mata pencaharian", example: "Fishing is the family's livelihood.", exampleId: "Melaut adalah mata pencaharian keluarga itu." },
      { en: "intruder", id: "penyusup / pengganggu yang masuk", example: "The sea has become a slow intruder.", exampleId: "Laut telah menjadi penyusup yang lambat." },
      { en: "tides", id: "pasang surut air laut", example: "High tides enter the houses.", exampleId: "Air pasang masuk ke rumah-rumah." },
      { en: "confront", id: "menghadapi", example: "Slow problems are hard to confront.", exampleId: "Masalah lambat sulit dihadapi." },
      { en: "mangroves", id: "pohon bakau / mangrove", example: "Mangroves soften the waves.", exampleId: "Bakau meredam gelombang." },
      { en: "tangled", id: "kusut / saling terkait", example: "Tangled roots shelter young fish.", exampleId: "Akar yang kusut melindungi ikan muda." },
      { en: "adaptation", id: "adaptasi / penyesuaian", example: "Who pays for adaptation?", exampleId: "Siapa yang membayar adaptasi?" },
      { en: "emissions", id: "emisi (gas buang)", example: "Emissions drive the sea upward.", exampleId: "Emisi mendorong laut naik." },
      { en: "stubborn", id: "keras kepala / pantang menyerah", example: "Stubborn patience can protect a village.", exampleId: "Kesabaran yang pantang menyerah bisa melindungi desa." },
    ],
    questions: [
      {
        q: "Why is sea-level rise difficult to confront, according to the text?",
        options: ["It arrives slowly, without a single dramatic day, yet never reverses", "Nobody lives on the coast anymore", "The sea is falling, not rising", "Wells have become sweeter"],
        answer: "It arrives slowly, without a single dramatic day, yet never reverses",
        why: "Perubahannya secepat desas-desus, tetapi tidak pernah berbalik.",
      },
      {
        q: "What benefits do mangroves bring?",
        options: ["They soften waves, shelter young fish, store carbon, and can improve catches", "They stop global emissions completely", "They make rice fields salty", "They replace the need for roads"],
        answer: "They soften waves, shelter young fish, store carbon, and can improve catches",
        why: "Empat manfaat disebut: meredam gelombang, melindungi ikan muda, menyimpan karbon, tangkapan membaik.",
      },
      {
        q: "What are the hardest questions, in the writer's view?",
        options: ["Moral and political ones: who pays, who decides to move, and what compensation is fair", "How to plant mangroves faster", "Which fish sell best", "How high to build a road"],
        answer: "Moral and political ones: who pays, who decides to move, and what compensation is fair",
        why: "Pertanyaan tersulit bukan teknis, melainkan moral dan politik.",
      },
      {
        q: "What discipline does the coast teach?",
        options: ["Acting on slow dangers before they become emergencies", "Waiting until a disaster forces action", "Abandoning the coast immediately", "Trusting engineering alone"],
        answer: "Acting on slow dangers before they become emergencies",
        why: "Keluarga menanam bakau hari ini untuk manfaat sepuluh tahun lagi.",
      },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: [
        "Coastal families face a slow, irreversible sea rise; mangroves and raised houses help, but fair adaptation requires moral and political choices",
        "Mangroves alone will stop the sea forever",
        "Coastal families caused the problem and should pay alone",
        "The sea is only a livelihood, never a threat",
      ],
      answer: "Coastal families face a slow, irreversible sea rise; mangroves and raised houses help, but fair adaptation requires moral and political choices",
      why: "Ringkasan itu mencakup masalah, respons lokal, dan pertanyaan keadilannya.",
    },
    modelSummary: "North-coast families are adapting to a slow, irreversible sea rise with mangroves and raised houses, but who pays and who must move remain moral questions.",
    modelSummaryId: "Keluarga pesisir utara beradaptasi dengan kenaikan laut yang lambat dan tak terbalikkan lewat bakau dan rumah yang ditinggikan, tetapi siapa membayar dan siapa harus pindah tetap pertanyaan moral.",
  },
  {
    id: "r-c1-5", level: "C1",
    title: "Three Thousand Words, One Door", titleId: "Tiga Ribu Kata, Satu Pintu",
    topic: "Belajar bahasa & kebiasaan",
    paragraphs: [
      "A learner who wants to speak English must take into account a simple truth: in terms of daily life, a few thousand words carry almost every conversation. As a result, the wisest plan is not to collect rare words, but to make a decision, set a goal, and make progress every day. On the other hand, progress that depends only on motivation rarely survives a busy week. In contrast, a small habit, repeated at the same hour, quietly builds confidence.",
      "For instance, a farmer who studies ten minutes before dawn will, in addition, hear English while working and take notes on his phone. He may make a mistake in every sentence, yet he learns from mistakes instead of hiding from them. Even though his neighbours laugh at first, he keeps in mind why he started: to get a job, support a family, and tell the truth about his own ability. In spite of slow weeks, he does not give up.",
      "Such learners also protect their attention. They set priorities, set boundaries with their phones, and take a break before stress makes them lose patience. They pay attention to feedback, respond to feedback politely, and focus on goals rather than noise. When they deal with problems, they solve a problem step by step; when they cope with pressure, they keep calm and breathe. In general, they treat English as a tool for life, not as a performance for other people.",
      "In conclusion, three thousand words are not a wall but a door. Whoever walks through it daily, as long as they persist in trying, will gain experience, gain knowledge, and one day realise that the language has become part of how they think. The most important step is never the hardest word; it is the decision to take action today and make the most of it.",
    ],
    gloss: [
      { en: "account", id: "mempertimbangkan (take into account)", example: "Take into account a simple truth.", exampleId: "Pertimbangkan kebenaran sederhana." },
      { en: "result", id: "akibatnya (as a result)", example: "As a result, the wisest plan is daily progress.", exampleId: "Akibatnya, rencana terbijak adalah kemajuan harian." },
      { en: "decision", id: "keputusan (make a decision)", example: "Make a decision and set a goal.", exampleId: "Buat keputusan dan tetapkan tujuan." },
      { en: "mistakes", id: "kesalahan (learn from mistakes)", example: "He learns from mistakes instead of hiding.", exampleId: "Dia belajar dari kesalahan alih-alih bersembunyi." },
      { en: "boundaries", id: "batasan (set boundaries)", example: "Set boundaries with their phones.", exampleId: "Tetapkan batasan dengan telepon mereka." },
      { en: "conclusion", id: "kesimpulan (in conclusion)", example: "In conclusion, three thousand words are a door.", exampleId: "Kesimpulannya, tiga ribu kata adalah pintu." },
    ],
    questions: [
      { q: "What must a learner take into account?", options: ["A few thousand words carry almost every conversation", "Rare words matter most", "Motivation alone is enough", "Neighbours must approve first"], answer: "A few thousand words carry almost every conversation", why: "Teks: in terms of daily life, a few thousand words carry almost every conversation." },
      { q: "What does the farmer do with mistakes?", options: ["He learns from mistakes instead of hiding", "He hides from them", "He stops studying", "He blames his neighbours"], answer: "He learns from mistakes instead of hiding", why: "Teks: he learns from mistakes instead of hiding from them." },
      { q: "How do such learners protect attention?", options: ["They set priorities and boundaries with phones", "They scroll all night", "They avoid feedback", "They chase noise"], answer: "They set priorities and boundaries with phones", why: "Teks: set priorities, set boundaries with their phones." },
      { q: "What is the most important step?", options: ["The decision to take action today", "The hardest word", "A perfect accent", "A new phone"], answer: "The decision to take action today", why: "Teks: the decision to take action today and make the most of it." },
    ],
    summary: {
      q: "Which summary is the most accurate?",
      options: ["Three thousand daily words, learned through habit, feedback, and persistence, open the door to real English", "Motivation alone guarantees fluency", "Rare words should come first", "Mistakes mean a learner should stop"],
      answer: "Three thousand daily words, learned through habit, feedback, and persistence, open the door to real English",
      why: "Ringkasan mencakup kata harian, kebiasaan, masukan, dan ketekunan.",
    },
    modelSummary: "A few thousand everyday words, practised daily through habit and feedback, are enough to open real English conversation.",
    modelSummaryId: "Beberapa ribu kata sehari-hari, dilatih harian lewat kebiasaan dan masukan, cukup membuka percakapan bahasa Inggris sungguhan.",
  },

];

// ============================ BANTUAN ============================

export const READING_STATS = (() => {
  const perLevel = READING_LEVELS.map((level) => {
    const texts = READINGS.filter((r) => r.level === level);
    const words = texts.reduce((n, r) => n + readingWordCount(r), 0);
    return {
      level,
      texts: texts.length,
      words,
      avg: texts.length ? Math.round(words / texts.length) : 0,
    };
  });
  return {
    perLevel,
    totalTexts: READINGS.length,
    totalWords: perLevel.reduce((n, x) => n + x.words, 0),
    totalGloss: READINGS.reduce((n, r) => n + r.gloss.length, 0),
  };
})();

export function readingById(id: string): GradedReading | undefined {
  return READINGS.find((r) => r.id === id);
}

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

/** Kata ulangan (SRS) yang benar-benar muncul di bacaan ini (r40). */
export function readingFocusWords(
  r: GradedReading, focusWords: readonly string[] = [],
): string[] {
  const text = [
    ...r.paragraphs,
    ...r.gloss.flatMap((g) => [g.en, g.example]),
  ].join(" ");
  return [...new Set(focusWords.filter((w) => focusWordIn(text, w)))];
}

/**
 * Bacaan berikutnya untuk satu pintu Reading Corner: teks belum
 * selesai pada level pengguna; bila ada kata ulangan SRS, teks
 * selevel yang memuat kata ulangan terbanyak dipilih lebih dulu
 * (r40) supaya kata itu muncul lagi saat membaca sungguhan. Bila
 * level itu tuntas, naik ke level berikutnya; bila semua tuntas,
 * kembali ke level pengguna untuk diulang. Tidak pernah mengunci.
 */
export function nextReading(
  doneIds: readonly string[],
  level: ReadingLevel,
  focusWords: readonly string[] = [],
): GradedReading {
  const done = new Set(doneIds);
  const start = Math.max(0, READING_LEVELS.indexOf(level));
  const order = [
    ...READING_LEVELS.slice(start),
    ...READING_LEVELS.slice(0, start),
  ];
  for (const lv of order) {
    const candidates = READINGS.filter(
      (r) => r.level === lv && !done.has(r.id));
    if (candidates.length === 0) continue;
    if (focusWords.length === 0) return candidates[0] as GradedReading;
    return [...candidates].sort((a, b) =>
      readingFocusWords(b, focusWords).length
      - readingFocusWords(a, focusWords).length)[0] as GradedReading;
  }
  const own = READINGS.filter((r) => r.level === level);
  if (focusWords.length > 0 && own.length > 0) {
    return [...own].sort((a, b) =>
      readingFocusWords(b, focusWords).length
      - readingFocusWords(a, focusWords).length)[0] as GradedReading;
  }
  return own[0] ?? (READINGS[0] as GradedReading);
}
