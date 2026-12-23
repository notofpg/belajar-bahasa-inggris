// Writing Studio (r39): menulis bebas bertingkat A1-C1.
//
// Lubang sebelum r39: "writing" hanya mengetik terjemahan kalimat
// yang sudah ditentukan (writingSet -> typingExercise). Tidak ada
// tugas menyusun kalimat/paragraf/pesan/email/cerita/pendapat/esai
// sendiri, tidak ada contoh+rumus, umpan balik, atau revisi.
// Sekarang 30 tugas orisinal (6 per level), target kata dan kalimat
// naik bertahap, contoh dan rumus diajarkan dulu, bantuan kata hanya
// dibuka bila dibutuhkan, lalu pengguna menulis sendiri, menerima
// umpan balik aturan yang transparan (+ AI Qori bila diminta),
// memperbaiki, menulis ulang, dan pola pentingnya masuk Review
// Ingatan. File ini lazy: hanya dimuat saat Writing Studio dibuka.

export type WritingLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export type WritingGenre =
  | "kalimat" | "paragraf" | "pesan" | "email"
  | "cerita" | "pendapat" | "esai";

export const WRITING_LEVELS: WritingLevel[] = ["A1", "A2", "B1", "B2", "C1"];

export const WRITING_GENRE_LABEL: Record<WritingGenre, string> = {
  kalimat: "Kalimat",
  paragraf: "Paragraf",
  pesan: "Pesan",
  email: "Email",
  cerita: "Cerita",
  pendapat: "Pendapat",
  esai: "Esai pendek",
};

export type WritingHelp = { en: string; id: string };
export type WritingCheck = { label: string; anyOf: string[] };

export type WritingTask = {
  id: string;
  level: WritingLevel;
  genre: WritingGenre;
  title: string;
  titleId: string;
  /** Tugasnya, bahasa Indonesia sederhana. */
  promptId: string;
  minWords: number;
  maxWords: number;
  minSentences: number;
  minParagraphs: number;
  minutes: number;
  /** Rumus/kerangka tulisan ini. */
  formula: string;
  formulaId: string;
  steps: string[];
  /** Contoh tulisan utuh (boleh didengar, tidak boleh disalin). */
  model: string;
  /** Arti/garis besar contoh dalam bahasa Indonesia. */
  modelId: string;
  checklist: WritingCheck[];
  starters: WritingHelp[];
  wordBank: WritingHelp[];
  connectors: string[];
  requiredConnectors: number;
  /** Frasa kunci yang masuk Review Ingatan sesudah selesai. */
  review: WritingHelp[];
};

export const WRITING_TASKS: WritingTask[] = [
  // ============================ A1 ============================
  {
    // r55 simpul Menulis Unit 1: tiga baris perkenalan sendiri,
    // hanya materi Pelajaran 1-3 (dulu lima kalimat dengan student/
    // river/like/because yang belum diajarkan di titik ini, karena
    // simpulnya sesudah Di Warung; sekarang sebelum Makan & Minum).
    // Id tugas tidak berubah, draf/kemajuan lama tetap terbaca.
    id: "w-a1-1", level: "A1", genre: "kalimat",
    title: "Introduce Yourself", titleId: "Perkenalkan diriku",
    promptId: "Tulis tiga baris perkenalanmu sendiri: namamu, asalmu, dan tempat tinggalmu. Pakai namamu dan tempatmu sendiri, bukan nama contoh.",
    minWords: 12, maxWords: 25, minSentences: 3, minParagraphs: 1, minutes: 4,
    formula: "Hello, my name is … .\nI am from … .\nI live in … .",
    formulaId: "Tiga baris: sapa + namamu, asalmu, lalu tempat tinggalmu.",
    steps: ["Baris 1: sapa dan sebut namamu", "Baris 2: asalmu", "Baris 3: tempat tinggalmu", "Baca lagi tiga barismu keras-keras"],
    model: "Hello, my name is Sari. I am from Indonesia. I live in a small village.",
    modelId: "Halo, nama saya Sari. Saya dari Indonesia. Saya tinggal di desa kecil.",
    checklist: [
      { label: "Menyebut nama", anyOf: ["my name is"] },
      { label: "Menyebut asal", anyOf: ["i am from"] },
      { label: "Menyebut tempat tinggal", anyOf: ["i live in", "i live near"] },
    ],
    starters: [
      { en: "Hello, my name is", id: "Halo, nama saya" },
      { en: "I am from", id: "Saya berasal dari" },
      { en: "I live in", id: "Saya tinggal di" },
      { en: "I live in a small village", id: "Saya tinggal di desa kecil" },
    ],
    wordBank: [
      { en: "village", id: "desa" }, { en: "city", id: "kota" },
      { en: "small", id: "kecil" }, { en: "big", id: "besar" },
      { en: "near", id: "dekat" }, { en: "house", id: "rumah" },
    ],
    connectors: ["and"],
    requiredConnectors: 0,
    review: [
      { en: "My name is", id: "Nama saya" },
      { en: "I am from", id: "Saya berasal dari" },
      { en: "I live in", id: "Saya tinggal di" },
    ],
  },
  {
    id: "w-a1-2", level: "A1", genre: "kalimat",
    title: "My Family and My House", titleId: "Keluargaku dan rumahku",
    promptId: "Tulis 6 kalimat tentang keluargamu dan rumahmu: siapa saja di rumah, pekerjaan ayah/ibu, seperti apa rumahnya, dan ruangan kesukaanmu.",
    minWords: 35, maxWords: 55, minSentences: 5, minParagraphs: 1, minutes: 6,
    formula: "I live with … . My father is … . My mother is … . Our house is … . There is … . I like … because … .",
    formulaId: "Tinggal dengan siapa, ayah, ibu, keadaan rumah, ada apa di rumah, ruangan kesukaan + alasan.",
    steps: ["Tinggal bersama siapa", "Ayah dan ibu", "Rumahnya seperti apa", "Ruangan kesukaan + alasan"],
    model: "I live with my father, my mother, and my sister. My father is a farmer. My mother cooks very well. Our house is small but clean. There is a garden behind the house. I like the kitchen because we eat and talk there.",
    modelId: "Saya tinggal bersama ayah, ibu, dan kakak perempuan saya. Ayah petani. Ibu memasak sangat enak. Rumah kami kecil tapi bersih. Ada kebun di belakang rumah. Saya suka dapur karena kami makan dan mengobrol di sana.",
    checklist: [
      { label: "Tinggal bersama keluarga", anyOf: ["i live with", "we live"] },
      { label: "Menyebut ayah", anyOf: ["my father", "my dad"] },
      { label: "Menyebut ibu", anyOf: ["my mother", "my mom", "my mum"] },
      { label: "Menyebut rumah", anyOf: ["our house", "my house", "the house"] },
      { label: "Ada sesuatu (there is/are)", anyOf: ["there is", "there are"] },
      { label: "Kesukaan + alasan", anyOf: ["because"] },
    ],
    starters: [
      { en: "I live with", id: "Saya tinggal bersama" },
      { en: "My father is", id: "Ayah saya adalah" },
      { en: "Our house is", id: "Rumah kami" },
      { en: "There is", id: "Ada" },
    ],
    wordBank: [
      { en: "farmer", id: "petani" }, { en: "clean", id: "bersih" },
      { en: "garden", id: "kebun" }, { en: "behind", id: "di belakang" },
      { en: "kitchen", id: "dapur" }, { en: "together", id: "bersama" },
    ],
    connectors: ["and", "but", "because"],
    requiredConnectors: 2,
    review: [
      { en: "I live with my family", id: "Saya tinggal bersama keluarga saya" },
      { en: "There is a garden", id: "Ada sebuah kebun" },
      { en: "small but clean", id: "kecil tapi bersih" },
    ],
  },
  {
    id: "w-a1-3", level: "A1", genre: "pesan",
    title: "A Thank-You Message", titleId: "Pesan terima kasih dan undangan",
    promptId: "Tulis pesan pendek ke temanmu: sapa dia, ucapkan terima kasih atas bantuannya, undang dia datang hari Minggu, dan tutup dengan ramah.",
    minWords: 25, maxWords: 40, minSentences: 5, minParagraphs: 1, minutes: 5,
    formula: "Hi …! Thank you for … . Please come to … on Sunday. We can … together. See you soon!",
    formulaId: "Sapa, terima kasih untuk apa, undangan + hari, kegiatan bersama, penutup ramah.",
    steps: ["Sapa temanmu", "Terima kasih untuk bantuan apa", "Undang datang + harinya", "Kegiatan bersama + penutup"],
    model: "Hi, Rina! Thank you for your help yesterday. Please come to my house on Sunday morning. We can cook together and drink hot tea. I am very happy. See you soon!",
    modelId: "Hai, Rina! Terima kasih atas bantuanmu kemarin. Tolong datang ke rumahku Minggu pagi. Kita bisa masak bersama dan minum teh panas. Aku sangat senang. Sampai jumpa segera!",
    checklist: [
      { label: "Sapaan", anyOf: ["hi", "hello", "dear"] },
      { label: "Terima kasih", anyOf: ["thank you", "thanks"] },
      { label: "Undangan datang", anyOf: ["please come", "come to", "visit"] },
      { label: "Menyebut hari/waktu", anyOf: ["sunday", "saturday", "monday", "tomorrow", "morning", "afternoon", "evening"] },
      { label: "Penutup ramah", anyOf: ["see you", "take care", "with love", "best wishes"] },
    ],
    starters: [
      { en: "Thank you for", id: "Terima kasih untuk" },
      { en: "Please come to my house on", id: "Tolong datang ke rumahku pada" },
      { en: "We can … together", id: "Kita bisa … bersama" },
      { en: "See you soon", id: "Sampai jumpa segera" },
    ],
    wordBank: [
      { en: "help", id: "bantuan" }, { en: "yesterday", id: "kemarin" },
      { en: "together", id: "bersama" }, { en: "soon", id: "segera" },
      { en: "visit", id: "berkunjung" }, { en: "morning", id: "pagi" },
    ],
    connectors: ["and", "because", "but"],
    requiredConnectors: 1,
    review: [
      { en: "Thank you for your help", id: "Terima kasih atas bantuanmu" },
      { en: "Please come on Sunday", id: "Tolong datang hari Minggu" },
      { en: "See you soon", id: "Sampai jumpa segera" },
    ],
  },
  {
    id: "w-a1-4", level: "A1", genre: "paragraf",
    title: "My Day", titleId: "Hariku",
    promptId: "Tulis satu paragraf tentang harimu: bangun jam berapa, sarapan apa, kegiatan utama, sore hari, dan perasaanmu di malam hari.",
    minWords: 40, maxWords: 65, minSentences: 5, minParagraphs: 1, minutes: 7,
    formula: "First, I get up at … . Then I … . After that, I … . In the evening, I … . Finally, I feel … .",
    formulaId: "Urutan waktu: first (pertama), then (lalu), after that (sesudah itu), finally (akhirnya).",
    steps: ["Bangun dan sarapan", "Kegiatan utama", "Sore hari", "Perasaan di akhir hari"],
    model: "First, I get up at five o'clock. Then I wash my face and eat rice and eggs. After that, I go to work by bicycle. In the afternoon, I help my mother in the garden. In the evening, I learn English for ten minutes. Finally, I feel tired but happy.",
    modelId: "Pertama, saya bangun jam lima. Lalu cuci muka dan makan nasi dan telur. Sesudah itu berangkat kerja naik sepeda. Sore hari membantu ibu di kebun. Malamnya belajar bahasa Inggris sepuluh menit. Akhirnya, saya lelah tapi senang.",
    checklist: [
      { label: "Jam bangun", anyOf: ["get up at", "wake up at"] },
      { label: "Sarapan/makan", anyOf: ["eat", "breakfast", "drink"] },
      { label: "Kegiatan utama", anyOf: ["work", "school", "study", "learn", "help"] },
      { label: "Sore/malam hari", anyOf: ["afternoon", "evening", "night"] },
      { label: "Perasaan akhir hari", anyOf: ["i feel", "i am tired", "i am happy"] },
    ],
    starters: [
      { en: "First, I get up at", id: "Pertama, saya bangun jam" },
      { en: "Then I", id: "Lalu saya" },
      { en: "After that, I", id: "Sesudah itu, saya" },
      { en: "Finally, I feel", id: "Akhirnya, saya merasa" },
    ],
    wordBank: [
      { en: "get up", id: "bangun" }, { en: "bicycle", id: "sepeda" },
      { en: "afternoon", id: "sore" }, { en: "evening", id: "malam (awal)" },
      { en: "tired", id: "lelah" }, { en: "finally", id: "akhirnya" },
    ],
    connectors: ["first", "then", "after that", "finally", "and", "but"],
    requiredConnectors: 3,
    review: [
      { en: "First, I get up at five", id: "Pertama, saya bangun jam lima" },
      { en: "After that, I go to work", id: "Sesudah itu, saya berangkat kerja" },
      { en: "tired but happy", id: "lelah tapi senang" },
    ],
  },
  {
    id: "w-a1-5", level: "A1", genre: "cerita",
    title: "The Small Cat", titleId: "Kucing kecil di kebun",
    promptId: "Tulis cerita pendek masa sekarang: seekor hewan kecil datang, ada masalah kecil, seseorang membantu, dan akhir yang senang.",
    minWords: 45, maxWords: 75, minSentences: 6, minParagraphs: 1, minutes: 7,
    formula: "One morning, … . First, … . Then … . Suddenly, … ! … helps … . Finally, … is happy.",
    formulaId: "Cerita runtut: one morning (suatu pagi), then (lalu), suddenly (tiba-tiba), finally (akhirnya).",
    steps: ["Awal: siapa dan di mana", "Masalah kecil muncul", "Seseorang membantu", "Akhir yang senang"],
    model: "One morning, a small cat comes to our garden. It is hungry and wet. First, it sits under a tree and cries. Then my sister sees it and gives it warm milk. Suddenly, the cat runs and plays with a leaf. We laugh together. Finally, the small cat sleeps near our door, safe and happy.",
    modelId: "Suatu pagi, kucing kecil datang ke kebun kami. Ia lapar dan basah. Mula-mula duduk di bawah pohon dan menangis. Lalu kakakku melihatnya dan memberinya susu hangat. Tiba-tiba kucing itu berlari dan bermain dengan daun. Kami tertawa bersama. Akhirnya kucing kecil tidur dekat pintu kami, aman dan senang.",
    checklist: [
      { label: "Awal cerita", anyOf: ["one morning", "one day", "one evening"] },
      { label: "Masalah kecil", anyOf: ["hungry", "wet", "sad", "lost", "afraid", "cries", "broken"] },
      { label: "Ada yang membantu", anyOf: ["helps", "gives", "give", "help"] },
      { label: "Tiba-tiba", anyOf: ["suddenly"] },
      { label: "Akhir cerita", anyOf: ["finally", "at last"] },
    ],
    starters: [
      { en: "One morning,", id: "Suatu pagi," },
      { en: "First, it", id: "Mula-mula, ia" },
      { en: "Suddenly,", id: "Tiba-tiba," },
      { en: "Finally,", id: "Akhirnya," },
    ],
    wordBank: [
      { en: "hungry", id: "lapar" }, { en: "wet", id: "basah" },
      { en: "warm", id: "hangat" }, { en: "leaf", id: "daun" },
      { en: "safe", id: "aman" }, { en: "laugh", id: "tertawa" },
    ],
    connectors: ["first", "then", "suddenly", "finally", "and"],
    requiredConnectors: 3,
    review: [
      { en: "One morning", id: "Suatu pagi" },
      { en: "Suddenly, it runs", id: "Tiba-tiba, ia berlari" },
      { en: "safe and happy", id: "aman dan senang" },
    ],
  },
  {
    id: "w-a1-6", level: "A1", genre: "pendapat",
    title: "My Favourite Food", titleId: "Makanan kesukaanku",
    promptId: "Tulis pendapatmu tentang makanan kesukaan: apa makanannya, kenapa suka, kapan memakannya, dan satu hal yang kurang kamu sukai.",
    minWords: 35, maxWords: 55, minSentences: 4, minParagraphs: 1, minutes: 6,
    formula: "I like … . It is … because … . I eat it … . But I do not like … because … .",
    formulaId: "Pendapat + because (alasan), kapan, lalu but (tetapi) untuk sisi lain.",
    steps: ["Makanan kesukaanmu", "Alasan suka", "Kapan memakannya", "Yang kurang disukai + alasan"],
    model: "I like fried rice very much. It is hot and tasty because my mother uses fresh eggs and vegetables. I eat it for breakfast on Sunday. But I do not like very spicy food because my stomach hurts. Simple food makes me happy.",
    modelId: "Saya sangat suka nasi goreng. Panas dan enak karena ibu memakai telur dan sayur segar. Saya memakannya untuk sarapan hari Minggu. Tapi saya tidak suka makanan sangat pedas karena perut saya sakit. Makanan sederhana membuat saya senang.",
    checklist: [
      { label: "Makanan kesukaan", anyOf: ["i like", "i love", "my favourite food", "my favorite food"] },
      { label: "Alasan suka", anyOf: ["because"] },
      { label: "Kapan memakannya", anyOf: ["breakfast", "lunch", "dinner", "sunday", "every day", "morning"] },
      { label: "Sisi lain (but)", anyOf: ["but"] },
      { label: "Yang tidak disukai", anyOf: ["i do not like", "i don't like", "i dislike"] },
    ],
    starters: [
      { en: "I like … very much", id: "Saya sangat suka …" },
      { en: "It is tasty because", id: "Rasanya enak karena" },
      { en: "I eat it for", id: "Saya memakannya untuk" },
      { en: "But I do not like", id: "Tapi saya tidak suka" },
    ],
    wordBank: [
      { en: "tasty", id: "enak" }, { en: "fresh", id: "segar" },
      { en: "spicy", id: "pedas" }, { en: "stomach", id: "perut" },
      { en: "simple", id: "sederhana" }, { en: "vegetables", id: "sayuran" },
    ],
    connectors: ["because", "but", "and"],
    requiredConnectors: 2,
    review: [
      { en: "I like it very much", id: "Saya sangat menyukainya" },
      { en: "tasty because", id: "enak karena" },
      { en: "I do not like spicy food", id: "Saya tidak suka makanan pedas" },
    ],
  },

  // ============================ A2 ============================
  {
    id: "w-a2-1", level: "A2", genre: "paragraf",
    title: "Learning Something New", titleId: "Pengalaman belajar hal baru",
    promptId: "Tulis paragraf tentang pengalamanmu belajar sesuatu: dulu sulit, apa yang kamu lakukan, siapa yang membantu, dan hasilnya sekarang.",
    minWords: 60, maxWords: 100, minSentences: 6, minParagraphs: 1, minutes: 8,
    formula: "Last year, I wanted to … . At first, it was difficult because … . Then I practised … every day. … helped me. Now I can … .",
    formulaId: "Dulu ingin, awalnya sulit karena, latihan rutin, ada yang membantu, sekarang bisa.",
    steps: ["Keinginanmu dulu", "Kesulitan di awal", "Latihan dan bantuan", "Hasilnya sekarang"],
    model: "Last year, I wanted to ride a motorcycle to work. At first, it was difficult because I was afraid of the busy road. Then I practised every morning with my brother. He was patient and gave me good advice. After two months, I could ride slowly and safely. Now I go to work by motorcycle every day, and I feel proud of myself. I still make mistakes, but I am not afraid to try again.",
    modelId: "Tahun lalu saya ingin naik motor ke tempat kerja. Awalnya sulit karena takut jalan ramai. Lalu berlatih tiap pagi bersama kakak; ia sabar dan memberi nasihat baik. Setelah dua bulan saya bisa berkendara pelan dan aman. Sekarang tiap hari naik motor dan merasa bangga.",
    checklist: [
      { label: "Waktu dulu", anyOf: ["last year", "last month", "two years ago", "when i was"] },
      { label: "Kesulitan awal", anyOf: ["difficult", "hard", "afraid", "could not", "couldn't"] },
      { label: "Latihan rutin", anyOf: ["practised", "practiced", "every day", "every morning", "every week"] },
      { label: "Ada yang membantu", anyOf: ["helped me", "gave me", "taught me"] },
      { label: "Hasil sekarang", anyOf: ["now i can", "now i", "today i can"] },
    ],
    starters: [
      { en: "Last year, I wanted to", id: "Tahun lalu, saya ingin" },
      { en: "At first, it was difficult because", id: "Awalnya sulit karena" },
      { en: "Then I practised", id: "Lalu saya berlatih" },
      { en: "Now I can", id: "Sekarang saya bisa" },
    ],
    wordBank: [
      { en: "afraid", id: "takut" }, { en: "busy", id: "ramai/sibuk" },
      { en: "patient", id: "sabar" }, { en: "advice", id: "nasihat" },
      { en: "safely", id: "dengan aman" }, { en: "proud", id: "bangga" },
    ],
    connectors: ["at first", "then", "after", "because", "and", "now"],
    requiredConnectors: 3,
    review: [
      { en: "At first, it was difficult", id: "Awalnya sulit" },
      { en: "I practised every day", id: "Saya berlatih setiap hari" },
      { en: "Now I can do it", id: "Sekarang saya bisa melakukannya" },
    ],
  },
  {
    id: "w-a2-2", level: "A2", genre: "pesan",
    title: "Sorry, I Cannot Come", titleId: "Pesan minta maaf dan izin",
    promptId: "Tulis pesan ke guru atau atasanmu: minta maaf tidak bisa datang, jelaskan alasannya, sebut kapan kamu bisa datang lagi, dan ucapkan terima kasih.",
    minWords: 45, maxWords: 75, minSentences: 5, minParagraphs: 1, minutes: 7,
    formula: "Hello, … . I am sorry, but I cannot come today because … . I will … tomorrow. Thank you for understanding.",
    formulaId: "Sapa sopan, minta maaf + alasan, rencana pengganti, terima kasih atas pengertian.",
    steps: ["Sapa dengan sopan", "Minta maaf + alasan jelas", "Kapan bisa datang lagi", "Terima kasih"],
    model: "Hello, Bu Ratna. I am sorry, but I cannot come to class today because my father is sick and I must take him to the clinic. I will study the lesson at home tonight. Can I join the class again tomorrow morning? Thank you very much for understanding. I can also send my homework by message tonight.",
    modelId: "Halo, Bu Ratna. Maaf, saya tidak bisa datang ke kelas hari ini karena ayah sakit dan harus saya antar ke klinik. Saya akan mempelajari pelajarannya di rumah malam ini. Bolehkah saya ikut kelas lagi besok pagi? Terima kasih banyak atas pengertiannya.",
    checklist: [
      { label: "Sapaan sopan", anyOf: ["hello", "good morning", "dear"] },
      { label: "Minta maaf", anyOf: ["i am sorry", "i'm sorry", "sorry"] },
      { label: "Alasan (because)", anyOf: ["because"] },
      { label: "Rencana pengganti", anyOf: ["i will", "i can come", "tomorrow"] },
      { label: "Terima kasih", anyOf: ["thank you", "thanks"] },
    ],
    starters: [
      { en: "I am sorry, but I cannot come today because", id: "Maaf, saya tidak bisa datang hari ini karena" },
      { en: "I will study at home", id: "Saya akan belajar di rumah" },
      { en: "Can I come again tomorrow?", id: "Bolehkah saya datang lagi besok?" },
      { en: "Thank you for understanding", id: "Terima kasih atas pengertiannya" },
    ],
    wordBank: [
      { en: "sick", id: "sakit" }, { en: "clinic", id: "klinik" },
      { en: "lesson", id: "pelajaran" }, { en: "join", id: "ikut/bergabung" },
      { en: "understanding", id: "pengertian" }, { en: "tonight", id: "malam ini" },
    ],
    connectors: ["because", "but", "and", "again"],
    requiredConnectors: 2,
    review: [
      { en: "I am sorry, but I cannot come", id: "Maaf, saya tidak bisa datang" },
      { en: "Thank you for understanding", id: "Terima kasih atas pengertiannya" },
      { en: "Can I come again tomorrow?", id: "Bolehkah saya datang lagi besok?" },
    ],
  },
  {
    id: "w-a2-3", level: "A2", genre: "email",
    title: "An Email to My Teacher", titleId: "Email sederhana ke guru",
    promptId: "Tulis email ke gurumu: sapa dengan sopan, tanyakan satu hal tentang pelajaran, jelaskan kenapa kamu bertanya, dan tutup dengan terima kasih. Pisahkan salam, isi, dan penutup dengan baris kosong.",
    minWords: 55, maxWords: 90, minSentences: 6, minParagraphs: 3, minutes: 9,
    formula: "Dear …,\n\nI am writing to ask about … . I tried …, but … . Could you please …?\n\nThank you for your time.\nBest regards,\n…",
    formulaId: "Salam, tujuan email, usaha yang sudah dicoba, permintaan sopan, terima kasih, penutup.",
    steps: ["Salam sopan", "Tujuan: I am writing to ask…", "Usaha yang sudah dicoba", "Permintaan + penutup"],
    model: "Dear Bu Ratna,\n\nI am writing to ask about yesterday's lesson. I studied the new words at home, but I still do not understand the difference between \"since\" and \"for\". I read the examples two times. Could you please give me one more example in class tomorrow? I want to use the words correctly in my own sentences.\n\nThank you for your time and your help.\nBest regards,\nDewi",
    modelId: "Bu Ratna yang terhormat, saya menulis untuk bertanya tentang pelajaran kemarin. Saya sudah mempelajari kata baru di rumah, tetapi masih belum paham beda since dan for. Saya membaca contohnya dua kali. Bisakah Ibu memberi satu contoh lagi di kelas besok? Terima kasih atas waktu dan bantuannya. Hormat saya, Dewi.",
    checklist: [
      { label: "Salam email", anyOf: ["dear"] },
      { label: "Tujuan email", anyOf: ["i am writing to", "i'm writing to"] },
      { label: "Usaha yang dicoba", anyOf: ["i studied", "i tried", "i read", "i practised", "i practiced"] },
      { label: "Permintaan sopan", anyOf: ["could you please", "please"] },
      { label: "Penutup email", anyOf: ["best regards", "kind regards", "thank you"] },
    ],
    starters: [
      { en: "Dear", id: "Yang terhormat" },
      { en: "I am writing to ask about", id: "Saya menulis untuk bertanya tentang" },
      { en: "I tried, but I still do not understand", id: "Saya sudah mencoba, tapi masih belum paham" },
      { en: "Could you please", id: "Bisakah Anda tolong" },
      { en: "Best regards", id: "Hormat saya" },
    ],
    wordBank: [
      { en: "lesson", id: "pelajaran" }, { en: "difference", id: "perbedaan" },
      { en: "example", id: "contoh" }, { en: "understand", id: "memahami" },
      { en: "regards", id: "salam hormat" }, { en: "still", id: "masih" },
    ],
    connectors: ["but", "and", "because", "still"],
    requiredConnectors: 2,
    review: [
      { en: "I am writing to ask about", id: "Saya menulis untuk bertanya tentang" },
      { en: "Could you please help me?", id: "Bisakah Anda menolong saya?" },
      { en: "Best regards", id: "Hormat saya" },
    ],
  },
  {
    id: "w-a2-4", level: "A2", genre: "cerita",
    title: "An Unforgettable Day", titleId: "Kemarin yang tidak terlupakan",
    promptId: "Ceritakan satu hari kemarin yang berkesan dengan verb 2: pergi ke mana, bersama siapa, apa yang terjadi, dan perasaanmu di akhir.",
    minWords: 60, maxWords: 95, minSentences: 6, minParagraphs: 1, minutes: 10,
    formula: "Yesterday, I went to … with … . First, we … . Then … . Suddenly, … . In the end, I felt … because … .",
    formulaId: "Cerita kemarin memakai verb 2: went, saw, ate, bought. Urutan: first, then, suddenly, in the end.",
    steps: ["Pergi ke mana, bersama siapa", "Kegiatan berurutan (verb 2)", "Kejadian mengejutkan", "Perasaan di akhir + alasan"],
    model: "Yesterday, I went to the market with my mother. First, we bought rice, fish, and bananas. Then we drank hot tea at a small warung. Suddenly, heavy rain fell, so we waited under a big tree. An old man gave us his umbrella, and we walked home slowly. In the end, I felt grateful because a stranger was kind to us. We drank warm tea at home and laughed about the rain.",
    modelId: "Kemarin saya pergi ke pasar bersama ibu. Mula-mula membeli beras, ikan, dan pisang. Lalu minum teh panas di warung kecil. Tiba-tiba hujan deras turun, jadi kami menunggu di bawah pohon besar. Seorang kakek memberi payungnya dan kami berjalan pulang pelan-pelan. Akhirnya saya merasa bersyukur karena orang asing baik kepada kami.",
    checklist: [
      { label: "Waktu kemarin", anyOf: ["yesterday", "last sunday", "last week"] },
      { label: "Pergi ke suatu tempat", anyOf: ["went to", "visited", "travelled", "traveled"] },
      { label: "Bersama seseorang", anyOf: ["with my", "with a", "with her", "with him", "with them"] },
      { label: "Kejadian tiba-tiba", anyOf: ["suddenly"] },
      { label: "Perasaan akhir + alasan", anyOf: ["i felt", "because"] },
    ],
    starters: [
      { en: "Yesterday, I went to", id: "Kemarin, saya pergi ke" },
      { en: "First, we", id: "Mula-mula, kami" },
      { en: "Suddenly,", id: "Tiba-tiba," },
      { en: "In the end, I felt", id: "Akhirnya, saya merasa" },
    ],
    wordBank: [
      { en: "market", id: "pasar" }, { en: "heavy rain", id: "hujan deras" },
      { en: "umbrella", id: "payung" }, { en: "stranger", id: "orang asing" },
      { en: "grateful", id: "bersyukur" }, { en: "kind", id: "baik hati" },
    ],
    connectors: ["first", "then", "suddenly", "so", "in the end", "because"],
    requiredConnectors: 3,
    review: [
      { en: "Yesterday, I went to the market", id: "Kemarin, saya pergi ke pasar" },
      { en: "Suddenly, heavy rain fell", id: "Tiba-tiba, hujan deras turun" },
      { en: "In the end, I felt grateful", id: "Akhirnya, saya merasa bersyukur" },
    ],
  },
  {
    id: "w-a2-5", level: "A2", genre: "pendapat",
    title: "City or Village?", titleId: "Kota atau desa?",
    promptId: "Tulis pendapatmu: lebih suka tinggal di kota atau desa? Beri dua alasan, sebut satu kekurangan pilihanmu, dan tutup dengan kesimpulan.",
    minWords: 65, maxWords: 105, minSentences: 5, minParagraphs: 1, minutes: 9,
    formula: "In my opinion, … is better because … . Also, … . However, … . So, I prefer … .",
    formulaId: "Pendapat, alasan pertama, alasan kedua (also), kekurangan (however), kesimpulan (so).",
    steps: ["Pendapatmu", "Dua alasan", "Satu kekurangan (however)", "Kesimpulan"],
    model: "In my opinion, living in a village is better than living in a big city. The air is clean, and life is quieter because there are fewer cars. Also, food is cheaper, and neighbours know each other well. However, jobs are harder to find, and the hospital is far from my house. So, I prefer the village, but I understand why young people move to the city. For me, clean air and kind neighbours are more important than tall buildings.",
    modelId: "Menurut saya, tinggal di desa lebih baik daripada di kota besar. Udaranya bersih dan hidup lebih tenang karena mobil lebih sedikit. Makanan juga lebih murah dan tetangga saling mengenal. Namun, pekerjaan lebih sulit dicari dan rumah sakit jauh. Jadi saya lebih suka desa, tetapi paham kenapa anak muda pindah ke kota.",
    checklist: [
      { label: "Pendapat jelas", anyOf: ["in my opinion", "i think", "i prefer"] },
      { label: "Alasan pertama", anyOf: ["because"] },
      { label: "Alasan kedua", anyOf: ["also", "besides", "another reason"] },
      { label: "Kekurangan (however/but)", anyOf: ["however", "but"] },
      { label: "Kesimpulan", anyOf: ["so,", "so i", "in conclusion", "therefore"] },
    ],
    starters: [
      { en: "In my opinion,", id: "Menurut pendapat saya," },
      { en: "Also,", id: "Selain itu," },
      { en: "However,", id: "Namun," },
      { en: "So, I prefer", id: "Jadi, saya lebih suka" },
    ],
    wordBank: [
      { en: "quieter", id: "lebih tenang" }, { en: "cheaper", id: "lebih murah" },
      { en: "neighbours", id: "tetangga" }, { en: "harder to find", id: "lebih sulit dicari" },
      { en: "prefer", id: "lebih suka" }, { en: "move", id: "pindah" },
    ],
    connectors: ["because", "also", "however", "so", "but", "and"],
    requiredConnectors: 3,
    review: [
      { en: "In my opinion", id: "Menurut pendapat saya" },
      { en: "However", id: "Namun" },
      { en: "I prefer the village", id: "Saya lebih suka desa" },
    ],
  },
  {
    id: "w-a2-6", level: "A2", genre: "paragraf",
    title: "My Weekend Plan", titleId: "Rencana akhir pekanku",
    promptId: "Tulis rencana akhir pekanmu: apa yang akan kamu lakukan, bersama siapa, persiapan apa, dan rencana cadangan kalau hujan.",
    minWords: 55, maxWords: 90, minSentences: 5, minParagraphs: 1, minutes: 8,
    formula: "This weekend, I am going to … with … . We will … . Before that, I need to … . If it rains, we will … instead.",
    formulaId: "Rencana pasti: going to. Janji/keputusan: will. Cadangan: if it rains, … instead.",
    steps: ["Rencana utama + bersama siapa", "Kegiatannya", "Persiapan", "Rencana cadangan kalau hujan"],
    model: "This weekend, I am going to visit my grandmother with my sister. We will help her clean the house and cook lunch together. Before that, I need to buy fruit and medicine at the market. My grandmother will be very happy to see us. If it rains, we will stay at home and call her instead. I hope the weather is sunny because she loves sitting outside.",
    modelId: "Akhir pekan ini saya akan mengunjungi nenek bersama kakak. Kami akan membantunya membersihkan rumah dan memasak makan siang bersama. Sebelum itu saya perlu membeli buah dan obat di pasar. Nenek akan sangat senang melihat kami. Kalau hujan, kami akan tetap di rumah dan meneleponnya saja.",
    checklist: [
      { label: "Rencana (going to)", anyOf: ["going to"] },
      { label: "Bersama seseorang", anyOf: ["with my", "with a", "together"] },
      { label: "Persiapan", anyOf: ["need to", "before that", "prepare", "buy"] },
      { label: "Rencana cadangan (if)", anyOf: ["if it rains", "if"] },
      { label: "Pengganti (instead)", anyOf: ["instead"] },
    ],
    starters: [
      { en: "This weekend, I am going to", id: "Akhir pekan ini, saya akan" },
      { en: "We will", id: "Kami akan" },
      { en: "Before that, I need to", id: "Sebelum itu, saya perlu" },
      { en: "If it rains, we will … instead", id: "Kalau hujan, kami akan … saja" },
    ],
    wordBank: [
      { en: "visit", id: "mengunjungi" }, { en: "medicine", id: "obat" },
      { en: "prepare", id: "menyiapkan" }, { en: "instead", id: "sebagai gantinya" },
      { en: "stay at home", id: "tetap di rumah" }, { en: "together", id: "bersama" },
    ],
    connectors: ["and", "before that", "if", "instead", "because"],
    requiredConnectors: 3,
    review: [
      { en: "I am going to visit", id: "Saya akan mengunjungi" },
      { en: "I need to buy", id: "Saya perlu membeli" },
      { en: "If it rains", id: "Kalau hujan" },
    ],
  },

  // ============================ B1 ============================
  {
    id: "w-b1-1", level: "B1", genre: "paragraf",
    title: "A Habit That Changed Me", titleId: "Kebiasaan yang mengubahku",
    promptId: "Tulis paragraf tentang satu kebiasaan baik: dulu bagaimana, sejak kapan berubah, apa yang kamu lakukan, dan manfaatnya sekarang.",
    minWords: 70, maxWords: 110, minSentences: 6, minParagraphs: 1, minutes: 10,
    formula: "I used to … . Since …, I have … . Every day, I … . As a result, … .",
    formulaId: "Dulu (used to), sejak kapan (since + waktu), kebiasaan sekarang, hasil (as a result).",
    steps: ["Kebiasaan lama (used to)", "Titik berubah (since)", "Kebiasaan baru", "Manfaatnya (as a result)"],
    model: "I used to stay up late and wake up tired every morning. Since January, I have changed my routine. I go to bed at ten and put my phone far from my pillow. Every morning, I walk for twenty minutes before breakfast. At first, it felt strange, but my body slowly got used to it. As a result, I have more energy at work, and I can learn English with a clear mind. My family also feels the change because I am calmer at breakfast.",
    modelId: "Dulu saya begadang dan bangun lelah tiap pagi. Sejak Januari rutinitas saya berubah: tidur jam sepuluh, HP jauh dari bantal, jalan pagi dua puluh menit. Awalnya terasa aneh, tetapi badan terbiasa. Hasilnya energi lebih banyak dan bisa belajar dengan pikiran jernih.",
    checklist: [
      { label: "Kebiasaan dulu (used to)", anyOf: ["used to"] },
      { label: "Sejak kapan (since)", anyOf: ["since"] },
      { label: "Kebiasaan sekarang", anyOf: ["every day", "every morning", "every evening", "now i"] },
      { label: "Hasil/manfaat", anyOf: ["as a result", "result", "more energy", "better"] },
      { label: "Perubahan terasa", anyOf: ["changed", "change", "got used to"] },
    ],
    starters: [
      { en: "I used to", id: "Dulu saya biasa" },
      { en: "Since January, I have", id: "Sejak Januari, saya sudah" },
      { en: "Every morning, I", id: "Setiap pagi, saya" },
      { en: "As a result,", id: "Hasilnya," },
    ],
    wordBank: [
      { en: "stay up late", id: "begadang" }, { en: "routine", id: "rutinitas" },
      { en: "pillow", id: "bantal" }, { en: "energy", id: "energi" },
      { en: "clear mind", id: "pikiran jernih" }, { en: "get used to", id: "terbiasa" },
    ],
    connectors: ["since", "but", "as a result", "and", "before"],
    requiredConnectors: 3,
    review: [
      { en: "I used to stay up late", id: "Dulu saya biasa begadang" },
      { en: "Since January", id: "Sejak Januari" },
      { en: "As a result", id: "Hasilnya" },
    ],
  },
  {
    id: "w-b1-2", level: "B1", genre: "email",
    title: "A Polite Complaint", titleId: "Email keluhan yang sopan",
    promptId: "Tulis email keluhan sopan tentang barang yang rusak: jelaskan masalahnya, kapan membeli, apa yang kamu harapkan, dan tetap sopan. Pisahkan salam, isi, penutup dengan baris kosong.",
    minWords: 65, maxWords: 105, minSentences: 6, minParagraphs: 3, minutes: 11,
    formula: "Dear …,\n\nI am writing about … . I bought … on … . Unfortunately, … . I would appreciate it if you could … .\n\nThank you for your help.\nKind regards,\n…",
    formulaId: "Tujuan, fakta pembelian, masalah (unfortunately), harapan sopan (I would appreciate it if), penutup.",
    steps: ["Salam + tujuan", "Fakta: beli apa, kapan", "Masalahnya", "Harapan sopan + penutup"],
    model: "Dear Customer Service Team,\n\nI am writing about the rice cooker that I bought from your shop last Monday. Unfortunately, it stopped working after only three days, although I followed the instructions carefully. I still have the receipt and the box. I would appreciate it if you could repair it or replace it with a new one this week. Please let me know which choice is possible.\n\nThank you for your help and understanding.\nKind regards,\nAndi Pratama",
    modelId: "Tim layanan pelanggan yang terhormat, saya menulis tentang penanak nasi yang saya beli Senin lalu. Sayangnya, alat itu berhenti bekerja setelah tiga hari meski petunjuk sudah saya ikuti. Struk dan kotaknya masih ada. Saya berterima kasih bila Anda bisa memperbaikinya atau menggantinya minggu ini. Terima kasih atas bantuan dan pengertiannya. Hormat saya, Andi Pratama.",
    checklist: [
      { label: "Salam email", anyOf: ["dear"] },
      { label: "Tujuan email", anyOf: ["i am writing about", "i'm writing about"] },
      { label: "Fakta pembelian", anyOf: ["i bought", "purchased", "last monday", "receipt"] },
      { label: "Masalah (unfortunately)", anyOf: ["unfortunately", "stopped working", "broken", "problem"] },
      { label: "Harapan sopan", anyOf: ["i would appreciate", "could you please", "please"] },
      { label: "Penutup", anyOf: ["kind regards", "best regards", "thank you"] },
    ],
    starters: [
      { en: "I am writing about", id: "Saya menulis tentang" },
      { en: "Unfortunately,", id: "Sayangnya," },
      { en: "I would appreciate it if you could", id: "Saya berterima kasih bila Anda bisa" },
      { en: "Kind regards", id: "Hormat saya" },
    ],
    wordBank: [
      { en: "receipt", id: "struk/kwitansi" }, { en: "instructions", id: "petunjuk" },
      { en: "repair", id: "memperbaiki" }, { en: "replace", id: "mengganti" },
      { en: "although", id: "meskipun" }, { en: "appreciate", id: "menghargai/berterima kasih" },
    ],
    connectors: ["unfortunately", "although", "and", "or", "still"],
    requiredConnectors: 3,
    review: [
      { en: "I am writing about", id: "Saya menulis tentang" },
      { en: "Unfortunately, it stopped working", id: "Sayangnya, alat itu berhenti bekerja" },
      { en: "I would appreciate it if", id: "Saya berterima kasih bila" },
    ],
  },
  {
    id: "w-b1-3", level: "B1", genre: "cerita",
    title: "A Lesson From Experience", titleId: "Pengalaman yang mengajarkanku",
    promptId: "Ceritakan pengalaman yang mengajarkanmu sesuatu: latar, kejadian, kesulitan, keputusanmu, dan pelajaran yang kamu ambil.",
    minWords: 80, maxWords: 130, minSentences: 6, minParagraphs: 2, minutes: 12,
    formula: "When I was …, I … . One day, … . While I was …, … happened. I decided to … . That experience taught me that … .",
    formulaId: "Latar (when I was), kejadian (one day), latar berjalan (while I was -ing), keputusan, pelajaran.",
    steps: ["Latar waktu dan tempat", "Kejadian dan kesulitan", "Keputusanmu", "Pelajaran yang diambil"],
    model: "When I was nineteen, I worked at a small shop near the station. One evening, an old woman came in while I was closing the shop. She had lost her bag on the bus and looked very worried. I wanted to go home, but I decided to help her call the bus office first. We waited together for thirty minutes until the driver found her bag.\n\nThat experience taught me that a small kindness can change someone's whole day, and it costs us very little. She kept thanking me, although I had only made one phone call.",
    modelId: "Saat berusia sembilan belas, saya bekerja di toko kecil dekat stasiun. Suatu sore, seorang nenek datang ketika saya sedang menutup toko; tasnya hilang di bus dan ia tampak cemas. Saya ingin pulang, tetapi memutuskan membantunya menelepon kantor bus dulu. Kami menunggu tiga puluh menit sampai sopir menemukan tasnya. Pengalaman itu mengajarkan bahwa kebaikan kecil bisa mengubah hari seseorang.",
    checklist: [
      { label: "Latar waktu", anyOf: ["when i was", "one day", "one evening", "last year"] },
      { label: "Latar berjalan (while)", anyOf: ["while"] },
      { label: "Kesulitan/masalah", anyOf: ["lost", "worried", "problem", "difficult", "afraid"] },
      { label: "Keputusan", anyOf: ["i decided to", "decided"] },
      { label: "Pelajaran", anyOf: ["taught me", "i learned", "i learnt"] },
    ],
    starters: [
      { en: "When I was", id: "Ketika saya berusia/berada" },
      { en: "While I was", id: "Ketika saya sedang" },
      { en: "I decided to", id: "Saya memutuskan untuk" },
      { en: "That experience taught me that", id: "Pengalaman itu mengajarkan saya bahwa" },
    ],
    wordBank: [
      { en: "worried", id: "cemas" }, { en: "decide", id: "memutuskan" },
      { en: "kindness", id: "kebaikan" }, { en: "experience", id: "pengalaman" },
      { en: "until", id: "sampai" }, { en: "whole day", id: "sepanjang hari" },
    ],
    connectors: ["when", "while", "but", "until", "and"],
    requiredConnectors: 3,
    review: [
      { en: "While I was closing the shop", id: "Ketika saya sedang menutup toko" },
      { en: "I decided to help", id: "Saya memutuskan untuk membantu" },
      { en: "That experience taught me", id: "Pengalaman itu mengajarkan saya" },
    ],
  },
  {
    id: "w-b1-4", level: "B1", genre: "pendapat",
    title: "Phones in Class", titleId: "Telepon di kelas",
    promptId: "Tulis pendapatmu tentang HP di kelas: posisi jelas, dua alasan, akui sisi sebaliknya, lalu kesimpulan dengan saran.",
    minWords: 75, maxWords: 125, minSentences: 6, minParagraphs: 2, minutes: 11,
    formula: "In my view, students should … because … . For example, … . On the other hand, … . Therefore, … .",
    formulaId: "Posisi, alasan, contoh (for example), sisi lain (on the other hand), kesimpulan (therefore).",
    steps: ["Posisi yang jelas", "Alasan + contoh", "Sisi sebaliknya", "Kesimpulan + saran"],
    model: "In my view, students should keep their phones in their bags during lessons. A phone makes it hard to listen because messages arrive every few minutes. For example, last week I missed an important explanation while I was reading a chat. Phones can also help us find information quickly, and teachers sometimes ask us to use them.\n\nOn the other hand, a complete ban is not realistic outside class. Therefore, the best rule is simple: phones stay silent in bags, unless the teacher gives permission. That balance respects both learning and real life.",
    modelId: "Menurut saya, siswa sebaiknya menyimpan HP di tas selama pelajaran karena pesan yang terus datang mengganggu konsentrasi; contohnya saya pernah melewatkan penjelasan penting. HP memang bisa membantu mencari informasi. Di sisi lain, larangan total tidak realistis di luar kelas. Karena itu aturan terbaik: HP senyap di tas kecuali guru mengizinkan.",
    checklist: [
      { label: "Posisi jelas", anyOf: ["in my view", "in my opinion", "i believe", "students should"] },
      { label: "Alasan (because)", anyOf: ["because"] },
      { label: "Contoh", anyOf: ["for example", "for instance"] },
      { label: "Sisi sebaliknya", anyOf: ["on the other hand", "however"] },
      { label: "Kesimpulan", anyOf: ["therefore", "in conclusion", "so,"] },
    ],
    starters: [
      { en: "In my view,", id: "Menurut pandangan saya," },
      { en: "For example,", id: "Sebagai contoh," },
      { en: "On the other hand,", id: "Di sisi lain," },
      { en: "Therefore,", id: "Oleh karena itu," },
    ],
    wordBank: [
      { en: "during", id: "selama" }, { en: "miss", id: "melewatkan" },
      { en: "permission", id: "izin" }, { en: "silent", id: "senyap" },
      { en: "realistic", id: "realistis" }, { en: "rule", id: "aturan" },
    ],
    connectors: ["because", "for example", "on the other hand", "therefore", "unless"],
    requiredConnectors: 3,
    review: [
      { en: "In my view", id: "Menurut pandangan saya" },
      { en: "On the other hand", id: "Di sisi lain" },
      { en: "Therefore", id: "Oleh karena itu" },
    ],
  },
  {
    id: "w-b1-5", level: "B1", genre: "esai",
    title: "Online or Face to Face?", titleId: "Belajar online atau tatap muka?",
    promptId: "Tulis esai pendek tiga paragraf: pembuka dengan pendapat, isi dengan dua alasan dan contoh, penutup dengan kesimpulan.",
    minWords: 95, maxWords: 150, minSentences: 6, minParagraphs: 3, minutes: 14,
    formula: "Many people ask whether … . I believe … .\n\nFirst, … . Second, … . For instance, … .\n\nIn conclusion, … .",
    formulaId: "Esai: pembuka + pendapat, isi first/second + contoh, penutup in conclusion. Paragraf dipisah baris kosong.",
    steps: ["Pembuka + pendapat", "Alasan pertama dan kedua", "Contoh nyata", "Kesimpulan"],
    model: "Many people ask whether learning online is better than learning face to face. I believe both can work, but for beginners, a real class is usually stronger.\n\nFirst, a teacher in the room can see our faces and know when we are confused. Second, classmates give us energy; we practise speaking together instead of only watching videos. For instance, when I learn alone at home, I often stop after ten minutes, but in class I stay for the whole lesson.\n\nIn conclusion, online lessons are useful for busy people, yet beginners grow faster with a teacher and friends around them. The best choice depends on the learner, but nobody learns well completely alone.",
    modelId: "Banyak orang bertanya apakah belajar online lebih baik daripada tatap muka. Saya percaya keduanya bisa berhasil, tetapi bagi pemula kelas nyata biasanya lebih kuat: guru bisa melihat kebingungan siswa dan teman sekelas memberi energi untuk berlatih bicara. Kesimpulannya, online berguna bagi yang sibuk, namun pemula tumbuh lebih cepat bersama guru dan teman.",
    checklist: [
      { label: "Pembuka topik", anyOf: ["many people", "nowadays", "these days"] },
      { label: "Pendapat", anyOf: ["i believe", "in my opinion", "i think"] },
      { label: "Alasan pertama", anyOf: ["first"] },
      { label: "Alasan kedua", anyOf: ["second", "also", "besides"] },
      { label: "Contoh", anyOf: ["for instance", "for example"] },
      { label: "Kesimpulan", anyOf: ["in conclusion", "to sum up"] },
    ],
    starters: [
      { en: "Many people ask whether", id: "Banyak orang bertanya apakah" },
      { en: "I believe", id: "Saya percaya" },
      { en: "First,", id: "Pertama," },
      { en: "For instance,", id: "Sebagai contoh," },
      { en: "In conclusion,", id: "Kesimpulannya," },
    ],
    wordBank: [
      { en: "face to face", id: "tatap muka" }, { en: "confused", id: "bingung" },
      { en: "classmates", id: "teman sekelas" }, { en: "instead of", id: "alih-alih" },
      { en: "useful", id: "berguna" }, { en: "grow faster", id: "tumbuh lebih cepat" },
    ],
    connectors: ["first", "second", "for instance", "in conclusion", "but", "yet"],
    requiredConnectors: 4,
    review: [
      { en: "Many people ask whether", id: "Banyak orang bertanya apakah" },
      { en: "For instance", id: "Sebagai contoh" },
      { en: "In conclusion", id: "Kesimpulannya" },
    ],
  },
  {
    id: "w-b1-6", level: "B1", genre: "pesan",
    title: "A Clear Work Message", titleId: "Pesan kerja yang jelas",
    promptId: "Tulis pesan kerja ke timmu: kabar utama di awal, rincian tugas, batas waktu, dan tawaran bantuan. Jelas dan sopan.",
    minWords: 60, maxWords: 95, minSentences: 6, minParagraphs: 2, minutes: 9,
    formula: "Hello everyone,\n\n… is ready / will change … . Please … by … . If you have any questions, … . Thank you.",
    formulaId: "Kabar utama dulu, tugas yang jelas, batas waktu (by + hari), pintu bertanya, terima kasih.",
    steps: ["Sapa tim", "Kabar utama di awal", "Tugas + batas waktu", "Tawaran bantuan + terima kasih"],
    model: "Hello everyone,\n\nThe new work schedule for next week is ready. Please check your shifts carefully, because two people have changed their days. If your name is not correct, tell me before Friday afternoon so I can fix it. I will also print one copy for the office wall. If you have any questions, feel free to message me. Thank you for your hard work. Please do not wait until the last minute.",
    modelId: "Halo semuanya, jadwal kerja minggu depan sudah siap. Tolong periksa giliranmu baik-baik karena dua orang bertukar hari. Jika namamu tidak benar, beri tahu saya sebelum Jumat sore agar bisa diperbaiki. Saya juga akan mencetak satu salinan untuk dinding kantor. Jika ada pertanyaan, silakan kirim pesan. Terima kasih atas kerja keras kalian.",
    checklist: [
      { label: "Sapaan tim", anyOf: ["hello everyone", "hi team", "good morning everyone"] },
      { label: "Kabar utama", anyOf: ["is ready", "will change", "new schedule", "please note"] },
      { label: "Tugas jelas", anyOf: ["please check", "please send", "please finish", "please"] },
      { label: "Batas waktu", anyOf: ["before friday", "by friday", "by monday", "before", "deadline"] },
      { label: "Pintu bertanya", anyOf: ["any questions", "feel free", "message me", "ask me"] },
    ],
    starters: [
      { en: "Hello everyone,", id: "Halo semuanya," },
      { en: "Please check", id: "Tolong periksa" },
      { en: "before Friday afternoon", id: "sebelum Jumat sore" },
      { en: "If you have any questions, feel free to", id: "Jika ada pertanyaan, silakan" },
    ],
    wordBank: [
      { en: "schedule", id: "jadwal" }, { en: "shift", id: "giliran kerja" },
      { en: "carefully", id: "baik-baik/dengan hati-hati" }, { en: "copy", id: "salinan" },
      { en: "feel free", id: "silakan saja" }, { en: "deadline", id: "batas waktu" },
    ],
    connectors: ["because", "if", "so", "also", "and"],
    requiredConnectors: 3,
    review: [
      { en: "Please check your shifts", id: "Tolong periksa giliran kerjamu" },
      { en: "before Friday afternoon", id: "sebelum Jumat sore" },
      { en: "feel free to message me", id: "silakan kirim pesan ke saya" },
    ],
  },

  // ============================ B2 ============================
  {
    id: "w-b2-1", level: "B2", genre: "email",
    title: "Applying for an Internship", titleId: "Email lamaran magang",
    promptId: "Tulis email lamaran magang: tujuan, pengalaman/kemampuan relevan, alasan memilih tempat itu, ketersediaan wawancara, penutup resmi. Empat paragraf terpisah baris kosong.",
    minWords: 105, maxWords: 175, minSentences: 9, minParagraphs: 4, minutes: 14,
    formula: "Dear …,\n\nI am writing to apply for … .\n\nI have experience in … . For example, … .\n\nI would welcome the opportunity to … . I am available … .\n\nKind regards,\n…",
    formulaId: "Tujuan, bukti kemampuan dengan contoh, alasan memilih, ketersediaan, penutup resmi.",
    steps: ["Salam + tujuan melamar", "Pengalaman + contoh bukti", "Alasan memilih tempat ini", "Ketersediaan + penutup"],
    model: "Dear Hiring Team,\n\nI am writing to apply for the customer service internship advertised on your website. I have two years of experience helping customers in a family shop, where I learned to listen carefully and solve problems calmly. For example, I created a simple record book that reduced repeated complaints about missing orders.\n\nI admire your company because you train young workers instead of only using them for cheap labour. I would welcome the opportunity to discuss how I could contribute to your team. I am available for an interview any weekday afternoon. I am also comfortable writing short messages in English and learning new computer systems quickly. My teachers describe me as reliable, patient, and willing to accept correction.\n\nThank you for considering my application.\nKind regards,\nSinta Rahma",
    modelId: "Tim perekrutan yang terhormat, saya melamar magang layanan pelanggan. Saya berpengalaman dua tahun membantu pelanggan di toko keluarga dan pernah membuat buku catatan yang mengurangi keluhan pesanan hilang. Saya mengagumi perusahaan Anda karena melatih pekerja muda. Saya bersedia wawancara setiap sore hari kerja. Terima kasih atas pertimbangannya. Hormat saya, Sinta Rahma.",
    checklist: [
      { label: "Salam resmi", anyOf: ["dear"] },
      { label: "Tujuan melamar", anyOf: ["apply for", "applying for"] },
      { label: "Pengalaman", anyOf: ["experience"] },
      { label: "Contoh bukti", anyOf: ["for example", "for instance"] },
      { label: "Ketersediaan", anyOf: ["available", "opportunity to discuss", "interview"] },
      { label: "Penutup resmi", anyOf: ["kind regards", "best regards", "sincerely"] },
    ],
    starters: [
      { en: "I am writing to apply for", id: "Saya menulis untuk melamar" },
      { en: "I have experience in", id: "Saya berpengalaman dalam" },
      { en: "I would welcome the opportunity to", id: "Saya menyambut kesempatan untuk" },
      { en: "I am available for an interview", id: "Saya bersedia untuk wawancara" },
    ],
    wordBank: [
      { en: "internship", id: "magang" }, { en: "advertised", id: "diiklankan" },
      { en: "complaints", id: "keluhan" }, { en: "contribute", id: "berkontribusi" },
      { en: "considering", id: "mempertimbangkan" }, { en: "labour", id: "tenaga kerja" },
    ],
    connectors: ["where", "for example", "because", "instead of", "and"],
    requiredConnectors: 3,
    review: [
      { en: "I am writing to apply for", id: "Saya menulis untuk melamar" },
      { en: "I would welcome the opportunity", id: "Saya menyambut kesempatan itu" },
      { en: "Thank you for considering my application", id: "Terima kasih atas pertimbangan lamaran saya" },
    ],
  },
  {
    id: "w-b2-2", level: "B2", genre: "pendapat",
    title: "Working From Home", titleId: "Kerja jarak jauh",
    promptId: "Tulis pendapat argumentatif tentang kerja dari rumah: posisi, dua alasan berbukti, bantahan terhadap sisi lain, kesimpulan bersyarat.",
    minWords: 100, maxWords: 160, minSentences: 7, minParagraphs: 3, minutes: 14,
    formula: "It is often argued that … . I would argue that … because … . Admittedly, … . Nevertheless, … . Provided that …, … .",
    formulaId: "Klaim umum, posisi (I would argue), akui sisi lain (admittedly), bantah halus (nevertheless), syarat (provided that).",
    steps: ["Klaim umum + posisimu", "Alasan dengan bukti", "Akui sisi lain, lalu bantah", "Kesimpulan bersyarat"],
    model: "It is often argued that working from home makes employees lazy. I would argue that the opposite is true for many jobs, because people save hours of travel and can plan deep work without office noise. In my own team, reports are finished earlier since we stopped commuting every day.\n\nAdmittedly, new workers may feel lonely and learn more slowly without colleagues nearby. Nevertheless, this is a management problem, not proof that home work fails; regular meetings and clear targets solve most of it.\n\nProvided that companies judge results rather than chairs, working from home deserves to stay. The question is therefore not where people sit, but whether expectations are explicit and humane. Companies that understand this gain loyalty as well as time.",
    modelId: "Sering dikatakan kerja dari rumah membuat karyawan malas. Saya berpendapat sebaliknya untuk banyak pekerjaan: waktu perjalanan hemat dan kerja mendalam lebih mudah; tim saya menyelesaikan laporan lebih awal. Memang pekerja baru bisa kesepian, tetapi itu masalah manajemen, bukan bukti kegagalan. Selama perusahaan menilai hasil, bukan kursi, kerja dari rumah layak dipertahankan.",
    checklist: [
      { label: "Klaim umum", anyOf: ["it is often argued", "many people believe", "some people argue"] },
      { label: "Posisi", anyOf: ["i would argue", "in my view", "i believe"] },
      { label: "Bukti/contoh", anyOf: ["in my own", "for example", "for instance", "since we"] },
      { label: "Mengakui sisi lain", anyOf: ["admittedly", "although", "it is true that"] },
      { label: "Bantahan halus", anyOf: ["nevertheless", "however", "even so"] },
      { label: "Syarat", anyOf: ["provided that", "as long as", "if companies"] },
    ],
    starters: [
      { en: "It is often argued that", id: "Sering dikatakan bahwa" },
      { en: "I would argue that", id: "Saya berpendapat bahwa" },
      { en: "Admittedly,", id: "Memang harus diakui," },
      { en: "Nevertheless,", id: "Meskipun begitu," },
      { en: "Provided that", id: "Selama/dengan syarat" },
    ],
    wordBank: [
      { en: "employees", id: "karyawan" }, { en: "commuting", id: "perjalanan kerja" },
      { en: "colleagues", id: "rekan kerja" }, { en: "targets", id: "target" },
      { en: "judge results", id: "menilai hasil" }, { en: "deserves", id: "layak" },
    ],
    connectors: ["because", "admittedly", "nevertheless", "provided that", "rather than"],
    requiredConnectors: 4,
    review: [
      { en: "It is often argued that", id: "Sering dikatakan bahwa" },
      { en: "Admittedly", id: "Memang harus diakui" },
      { en: "Provided that", id: "Dengan syarat" },
    ],
  },
  {
    id: "w-b2-3", level: "B2", genre: "cerita",
    title: "A Difficult Decision", titleId: "Keputusan yang sulit",
    promptId: "Ceritakan keputusan sulit: latar, dua pilihan, keraguan, keputusan dan alasannya, akibatnya, dan refleksi sekarang.",
    minWords: 115, maxWords: 185, minSentences: 9, minParagraphs: 3, minutes: 15,
    formula: "Two years ago, I had to choose between … and … . On the one hand, … . On the other hand, … . In the end, I chose … because … . Looking back, … .",
    formulaId: "Dua pilihan (between…and), timbang sisi, keputusan + alasan, akibat, refleksi (looking back).",
    steps: ["Situasi dan dua pilihan", "Timbang kedua sisi", "Keputusan + alasan", "Akibat dan refleksi"],
    model: "Two years ago, I had to choose between a safe job in my home town and a better-paid job in the city. On the one hand, staying meant I could care for my parents every day. On the other hand, the city job offered training that I had wanted for years.\n\nFor weeks, I changed my mind almost every night. My mother finally said, \"Do not stay only because you are afraid.\" In the end, I chose the city job, but I return home every month and call my parents each evening.\n\nLooking back, the decision was painful yet necessary. It taught me that love does not always mean staying in the same place. My parents, in turn, learned to trust the choice they had helped me make. Distance changed our relationship, but it did not weaken it.",
    modelId: "Dua tahun lalu saya harus memilih pekerjaan aman di kampung halaman atau pekerjaan bergaji lebih baik di kota. Bertahan berarti merawat orang tua tiap hari; pekerjaan kota menawarkan pelatihan yang lama saya inginkan. Ibu berkata jangan tinggal hanya karena takut. Akhirnya saya memilih kota, pulang tiap bulan, dan menelepon tiap malam. Melihat ke belakang, keputusan itu menyakitkan tetapi perlu.",
    checklist: [
      { label: "Dua pilihan", anyOf: ["choose between", "choice between"] },
      { label: "Sisi pertama", anyOf: ["on the one hand"] },
      { label: "Sisi kedua", anyOf: ["on the other hand"] },
      { label: "Keputusan", anyOf: ["in the end, i chose", "i decided", "i chose"] },
      { label: "Alasan", anyOf: ["because", "but i return", "yet"] },
      { label: "Refleksi", anyOf: ["looking back", "taught me", "i learned"] },
    ],
    starters: [
      { en: "I had to choose between", id: "Saya harus memilih antara" },
      { en: "On the one hand,", id: "Di satu sisi," },
      { en: "On the other hand,", id: "Di sisi lain," },
      { en: "Looking back,", id: "Melihat ke belakang," },
    ],
    wordBank: [
      { en: "safe job", id: "pekerjaan aman" }, { en: "training", id: "pelatihan" },
      { en: "changed my mind", id: "berubah pikiran" }, { en: "painful", id: "menyakitkan" },
      { en: "necessary", id: "perlu" }, { en: "care for", id: "merawat" },
    ],
    connectors: ["between", "on the one hand", "on the other hand", "in the end", "yet"],
    requiredConnectors: 4,
    review: [
      { en: "I had to choose between", id: "Saya harus memilih antara" },
      { en: "On the one hand", id: "Di satu sisi" },
      { en: "Looking back", id: "Melihat ke belakang" },
    ],
  },
  {
    id: "w-b2-4", level: "B2", genre: "paragraf",
    title: "Why Cities Flood", titleId: "Sebab dan akibat banjir kota",
    promptId: "Tulis paragraf sebab-akibat tentang banjir di kota: penyebab utama, penyebab pendukung, akibat bagi warga, dan satu solusi realistis.",
    minWords: 95, maxWords: 150, minSentences: 7, minParagraphs: 2, minutes: 13,
    formula: "… floods mainly because … . In addition, … . As a consequence, … . One realistic solution is to … .",
    formulaId: "Sebab utama (mainly because), tambahan (in addition), akibat (as a consequence), solusi realistis.",
    steps: ["Penyebab utama", "Penyebab pendukung", "Akibat bagi warga", "Solusi realistis"],
    model: "Many Indonesian cities flood mainly because rainwater has nowhere to go. Rivers are narrowed by buildings, while drains are blocked by plastic and soil. In addition, concrete covers the ground where water used to sink slowly into the earth.\n\nAs a consequence, families lose furniture, children miss school, and small shops close for days. One realistic solution is to protect riverbanks and clean drains before the rainy season, while planting trees in every neighbourhood. Technology helps, but daily habits decide whether the water can flow. None of this requires blaming the rain. It requires treating water as a guest that must be given a path, not an enemy that can simply be pushed away.",
    modelId: "Banyak kota Indonesia banjir terutama karena air hujan tidak punya jalan: sungai menyempit oleh bangunan, saluran tersumbat plastik dan tanah, beton menutup tanah resapan. Akibatnya keluarga kehilangan perabot, anak absen sekolah, toko kecil tutup. Solusi realistis: lindungi bantaran sungai, bersihkan saluran sebelum musim hujan, tanam pohon. Teknologi membantu, tetapi kebiasaan harian menentukan aliran air.",
    checklist: [
      { label: "Penyebab utama", anyOf: ["mainly because", "because"] },
      { label: "Penyebab pendukung", anyOf: ["in addition", "also", "while"] },
      { label: "Akibat", anyOf: ["as a consequence", "as a result", "consequently"] },
      { label: "Solusi", anyOf: ["solution is to", "one solution", "we should", "protect"] },
      { label: "Warga terdampak", anyOf: ["families", "children", "shops", "residents"] },
    ],
    starters: [
      { en: "… floods mainly because", id: "… banjir terutama karena" },
      { en: "In addition,", id: "Selain itu," },
      { en: "As a consequence,", id: "Akibatnya," },
      { en: "One realistic solution is to", id: "Satu solusi realistis adalah" },
    ],
    wordBank: [
      { en: "drains", id: "saluran air" }, { en: "blocked", id: "tersumbat" },
      { en: "concrete", id: "beton" }, { en: "riverbanks", id: "bantaran sungai" },
      { en: "neighbourhood", id: "lingkungan/permukiman" }, { en: "flow", id: "mengalir" },
    ],
    connectors: ["mainly because", "while", "in addition", "as a consequence", "but"],
    requiredConnectors: 4,
    review: [
      { en: "mainly because", id: "terutama karena" },
      { en: "As a consequence", id: "Akibatnya" },
      { en: "One realistic solution is to", id: "Satu solusi realistis adalah" },
    ],
  },
  {
    id: "w-b2-5", level: "B2", genre: "esai",
    title: "Better Public Transport", titleId: "Transportasi publik yang lebih baik",
    promptId: "Tulis esai pendek empat paragraf: masalah, dua argumen, keberatan dan jawaban, kesimpulan dengan rekomendasi.",
    minWords: 110, maxWords: 180, minSentences: 9, minParagraphs: 4, minutes: 16,
    formula: "… is a daily problem for … . This essay argues that … .\n\nFirstly, … . Secondly, … .\n\nCritics may say … . However, … .\n\nIn conclusion, … should … .",
    formulaId: "Masalah + tesis, firstly/secondly, keberatan (critics may say) + jawaban, rekomendasi.",
    steps: ["Masalah + tesis", "Dua argumen", "Keberatan + jawaban", "Kesimpulan + rekomendasi"],
    model: "Traffic is a daily problem for millions of Indonesians who lose hours between home and work. This essay argues that cities should invest far more in public transport.\n\nFirstly, one full bus can replace dozens of motorcycles and cars, so roads become calmer and the air cleaner. Secondly, cheap and reliable transport gives poor families real access to jobs and schools, not only to places they can walk to.\n\nCritics may say buses are slow and uncomfortable. However, that is exactly what investment fixes: dedicated lanes, clean vehicles, and honest schedules.\n\nIn conclusion, public transport is not a luxury for rich cities. It is the fairest way to move everyone. A city reveals its values in how it moves people who cannot buy their way out of traffic. That is why transport policy is also social policy.",
    modelId: "Kemacetan adalah masalah harian jutaan orang Indonesia. Esai ini berpendapat kota harus berinvestasi jauh lebih besar pada transportasi publik: satu bus penuh menggantikan puluhan kendaraan, dan transportasi murah memberi keluarga miskin akses nyata ke pekerjaan dan sekolah. Kritik bahwa bus lambat dan tidak nyaman justru dijawab oleh investasi jalur khusus dan jadwal jujur. Kesimpulannya, transportasi publik bukan kemewahan, melainkan cara paling adil menggerakkan semua orang.",
    checklist: [
      { label: "Masalah", anyOf: ["daily problem", "problem for"] },
      { label: "Tesis", anyOf: ["this essay argues", "i argue", "should invest"] },
      { label: "Argumen pertama", anyOf: ["firstly", "first,"] },
      { label: "Argumen kedua", anyOf: ["secondly", "second,"] },
      { label: "Keberatan", anyOf: ["critics may say", "some may argue", "opponents"] },
      { label: "Kesimpulan", anyOf: ["in conclusion", "to conclude"] },
    ],
    starters: [
      { en: "This essay argues that", id: "Esai ini berpendapat bahwa" },
      { en: "Firstly,", id: "Pertama," },
      { en: "Critics may say", id: "Para pengkritik mungkin berkata" },
      { en: "In conclusion,", id: "Kesimpulannya," },
    ],
    wordBank: [
      { en: "invest", id: "berinvestasi" }, { en: "replace", id: "menggantikan" },
      { en: "reliable", id: "dapat diandalkan" }, { en: "access", id: "akses" },
      { en: "dedicated lanes", id: "jalur khusus" }, { en: "luxury", id: "kemewahan" },
    ],
    connectors: ["firstly", "secondly", "however", "in conclusion", "so"],
    requiredConnectors: 4,
    review: [
      { en: "This essay argues that", id: "Esai ini berpendapat bahwa" },
      { en: "Critics may say", id: "Para pengkritik mungkin berkata" },
      { en: "the fairest way", id: "cara paling adil" },
    ],
  },
  {
    id: "w-b2-6", level: "B2", genre: "pesan",
    title: "Renegotiating a Deadline", titleId: "Negosiasi jadwal proyek",
    promptId: "Tulis pesan profesional meminta perpanjangan tenggat: kemajuan yang sudah dicapai, kendala jujur, usulan tanggal baru, dan komitmenmu.",
    minWords: 90, maxWords: 140, minSentences: 7, minParagraphs: 2, minutes: 12,
    formula: "Hello …,\n\nI am writing to update you on … . So far, … . Unfortunately, … . Would it be possible to move the deadline to …? I will … .\n\nThank you for your understanding.",
    formulaId: "Kabar kemajuan dulu, kendala jujur, usulan tanggal (would it be possible), komitmen, terima kasih.",
    steps: ["Sapa + tujuan kabar", "Kemajuan yang dicapai", "Kendala jujur", "Usulan tanggal + komitmen"],
    model: "Hello, Pak Dimas,\n\nI am writing to update you on the shop catalogue project. So far, we have photographed all forty products and finished the first design. Unfortunately, two suppliers have not sent their final prices, so the price pages cannot be completed safely today. Would it be possible to move the deadline to Thursday morning? I will send you the finished pages as soon as the prices arrive, and I will update you again tomorrow. I understand that the catalogue supports your sales plan, so I do not make this request lightly. The extra day protects accuracy without delaying the launch.\n\nThank you for your understanding.",
    modelId: "Halo, Pak Dimas, saya memberi kabar proyek katalog toko. Sejauh ini empat puluh produk sudah difoto dan desain pertama selesai. Sayangnya dua pemasok belum mengirim harga final, jadi halaman harga belum aman diselesaikan hari ini. Mungkinkah tenggat digeser ke Kamis pagi? Saya akan mengirim halaman selesai begitu harga tiba dan memberi kabar lagi besok. Terima kasih atas pengertiannya.",
    checklist: [
      { label: "Tujuan kabar", anyOf: ["update you on", "writing to update"] },
      { label: "Kemajuan", anyOf: ["so far", "we have", "finished"] },
      { label: "Kendala", anyOf: ["unfortunately", "however", "problem"] },
      { label: "Usulan tenggat baru", anyOf: ["would it be possible", "move the deadline", "extend"] },
      { label: "Komitmen", anyOf: ["i will send", "i will update", "as soon as"] },
    ],
    starters: [
      { en: "I am writing to update you on", id: "Saya menulis untuk memberi kabar tentang" },
      { en: "So far, we have", id: "Sejauh ini, kami sudah" },
      { en: "Would it be possible to move the deadline to", id: "Mungkinkah tenggat digeser ke" },
      { en: "as soon as", id: "begitu/segera setelah" },
    ],
    wordBank: [
      { en: "catalogue", id: "katalog" }, { en: "suppliers", id: "pemasok" },
      { en: "deadline", id: "tenggat" }, { en: "safely", id: "dengan aman" },
      { en: "update", id: "kabar terbaru" }, { en: "understanding", id: "pengertian" },
    ],
    connectors: ["so far", "unfortunately", "so", "as soon as", "and"],
    requiredConnectors: 3,
    review: [
      { en: "I am writing to update you on", id: "Saya menulis untuk memberi kabar tentang" },
      { en: "Would it be possible to", id: "Mungkinkah untuk" },
      { en: "as soon as", id: "begitu/segera setelah" },
    ],
  },

  // ============================ C1 ============================
  {
    id: "w-c1-1", level: "C1", genre: "pendapat",
    title: "Technology and Attention", titleId: "Teknologi dan perhatian kita",
    promptId: "Tulis pendapat bernuansa tentang teknologi dan perhatian: tesis hati-hati, bukti, sisi yang sering dilupakan, dan kesimpulan tidak hitam-putih.",
    minWords: 120, maxWords: 195, minSentences: 8, minParagraphs: 3, minutes: 16,
    formula: "It is tempting to blame … for … . The reality, however, is more complicated: … . What matters is not …, but … .",
    formulaId: "Godaan menyalahkan, kenyataan lebih rumit, bukti dua arah, yang penting bukan X melainkan Y.",
    steps: ["Klaim sederhana yang menggoda", "Kenyataan yang lebih rumit", "Bukti dua arah", "Kesimpulan bernuansa"],
    model: "It is tempting to blame smartphones for every failure of attention. The reality, however, is more complicated. A phone can steal an evening through endless short videos, yet the same device lets a farmer check weather, a student hear a lecture, and a mother learn a new language in ten quiet minutes.\n\nThe deeper problem is design that rewards staying rather than finishing. When an app measures success by minutes captured, our goals quietly become its raw material. Still, blaming the tool alone lets us avoid harder questions about sleep, work, and loneliness.\n\nWhat matters, then, is not whether we own technology, but whether we can still choose where our attention goes. A practical response is to design small boundaries: phones outside the bedroom, notifications off during meals, and one clear purpose before opening an app. Such rules sound modest, yet they return the first move to us.",
    modelId: "Menggoda untuk menyalahkan ponsel atas setiap kegagalan perhatian, tetapi kenyataannya lebih rumit: ponsel bisa mencuri malam lewat video pendek, namun juga membantu petani, pelajar, dan ibu belajar bahasa. Masalah lebih dalam adalah desain yang menghargai bertahan, bukan menyelesaikan. Yang penting bukan memiliki teknologi, melainkan masih bisa memilih ke mana perhatian pergi.",
    checklist: [
      { label: "Klaim sederhana", anyOf: ["it is tempting to blame", "many people blame", "it is easy to blame"] },
      { label: "Kenyataan rumit", anyOf: ["more complicated", "however", "reality"] },
      { label: "Sisi positif", anyOf: ["yet", "lets", "helps", "can help"] },
      { label: "Masalah lebih dalam", anyOf: ["deeper problem", "design", "rewards"] },
      { label: "Kesimpulan bernuansa", anyOf: ["what matters", "not whether", "but whether"] },
    ],
    starters: [
      { en: "It is tempting to blame", id: "Menggoda untuk menyalahkan" },
      { en: "The reality, however, is more complicated", id: "Kenyataannya, namun, lebih rumit" },
      { en: "The deeper problem is", id: "Masalah yang lebih dalam adalah" },
      { en: "What matters is not …, but …", id: "Yang penting bukan …, melainkan …" },
    ],
    wordBank: [
      { en: "attention", id: "perhatian" }, { en: "endless", id: "tanpa akhir" },
      { en: "rewards", id: "menghargai/memberi imbalan" }, { en: "raw material", id: "bahan mentah" },
      { en: "loneliness", id: "kesepian" }, { en: "choose", id: "memilih" },
    ],
    connectors: ["however", "yet", "when", "still", "then"],
    requiredConnectors: 4,
    review: [
      { en: "It is tempting to blame", id: "Menggoda untuk menyalahkan" },
      { en: "more complicated", id: "lebih rumit" },
      { en: "What matters is", id: "Yang penting adalah" },
    ],
  },
  {
    id: "w-c1-2", level: "C1", genre: "esai",
    title: "Education and Opportunity", titleId: "Pendidikan dan kesempatan",
    promptId: "Tulis esai argumentatif empat paragraf: tesis, argumen berbukti, keberatan terkuat dan jawaban, kesimpulan yang mengajak bertindak.",
    minWords: 130, maxWords: 210, minSentences: 11, minParagraphs: 4, minutes: 20,
    formula: "… shapes … more than … . This essay argues that … .\n\nEvidence from daily life suggests … .\n\nThe strongest objection is that … . This concern is legitimate, but … .\n\nUltimately, … .",
    formulaId: "Tesis, bukti kehidupan nyata, keberatan terkuat diakui sah lalu dijawab, penutup ultimately.",
    steps: ["Tesis yang tajam", "Argumen + bukti", "Keberatan terkuat + jawaban", "Kesimpulan mengajak bertindak"],
    model: "A child's birthplace still shapes her future more than her talent does. This essay argues that free, serious education is the most honest way to weaken that unfair inheritance.\n\nEvidence from daily life is everywhere. A bright student in a poor village may never meet a science teacher, while a weaker student in the city receives private lessons, books, and confident advice. The difference is rarely intelligence; it is access, repeated quietly for years.\n\nThe strongest objection is that money is limited and governments waste it. This concern is legitimate, but it argues for accountable schools, not for abandoning poor children to chance.\n\nUltimately, education cannot promise equal outcomes. It can, however, give every child a fairer beginning, and that is where a just society starts. This is not charity. A society that wastes the intelligence of poor children pays later through lost work, poorer health, and narrower public life. Investment in their beginning is investment in everyone's future.",
    modelId: "Tempat lahir anak masih membentuk masa depannya lebih daripada bakatnya. Esai ini berpendapat pendidikan gratis yang serius adalah cara paling jujur melemahkan warisan tidak adil itu. Bukti sehari-hari: siswa cerdas di desa miskin mungkin tak pernah bertemu guru sains, sementara siswa kota mendapat les dan buku. Keberatan terkuat soal keterbatasan uang itu sah, tetapi menuntut sekolah yang akuntabel, bukan meninggalkan anak miskin pada nasib. Pendidikan tidak menjanjikan hasil sama, tetapi bisa memberi awal yang lebih adil.",
    checklist: [
      { label: "Tesis", anyOf: ["this essay argues", "i argue that"] },
      { label: "Bukti", anyOf: ["evidence", "for example", "daily life"] },
      { label: "Keberatan terkuat", anyOf: ["strongest objection", "objection is"] },
      { label: "Mengakui keberatan", anyOf: ["legitimate", "it is true", "admittedly"] },
      { label: "Jawaban keberatan", anyOf: ["but it argues", "however", "nevertheless"] },
      { label: "Kesimpulan", anyOf: ["ultimately", "in conclusion"] },
    ],
    starters: [
      { en: "This essay argues that", id: "Esai ini berpendapat bahwa" },
      { en: "Evidence from daily life suggests", id: "Bukti dari kehidupan sehari-hari menunjukkan" },
      { en: "The strongest objection is that", id: "Keberatan terkuat adalah bahwa" },
      { en: "Ultimately,", id: "Pada akhirnya," },
    ],
    wordBank: [
      { en: "birthplace", id: "tempat lahir" }, { en: "inheritance", id: "warisan" },
      { en: "access", id: "akses" }, { en: "accountable", id: "akuntabel/bertanggung jawab" },
      { en: "abandoning", id: "meninggalkan/menelantarkan" }, { en: "just society", id: "masyarakat yang adil" },
    ],
    connectors: ["while", "rarely", "but", "however", "ultimately"],
    requiredConnectors: 4,
    review: [
      { en: "The strongest objection is that", id: "Keberatan terkuat adalah bahwa" },
      { en: "This concern is legitimate, but", id: "Kekhawatiran ini sah, tetapi" },
      { en: "Ultimately", id: "Pada akhirnya" },
    ],
  },
  {
    id: "w-c1-3", level: "C1", genre: "email",
    title: "A Diplomatic Negotiation", titleId: "Email negosiasi diplomatis",
    promptId: "Tulis email negosiasi: hargai mitra, nyatakan kendala tanpa menyalahkan, tawarkan dua pilihan, dan jaga pintu kerja sama tetap terbuka.",
    minWords: 120, maxWords: 190, minSentences: 8, minParagraphs: 4, minutes: 16,
    formula: "Dear …,\n\nThank you for … . We value … .\n\nAt present, … makes … difficult. May I suggest two options: … or … ?\n\nWhichever you prefer, … .\n\nWith appreciation,\n…",
    formulaId: "Apresiasi, nilai hubungan, kendala tanpa menyalahkan, dua pilihan, pilihan mana pun dihormati.",
    steps: ["Apresiasi mitra", "Kendala tanpa menyalahkan", "Dua pilihan konkret", "Penutup yang menjaga hubungan"],
    model: "Dear Ms. Hartono, If neither option works on your side, I am open to a brief call this week to explore alternatives. Our aim is a fair agreement that both teams can sustain, not a short-term win that damages trust.\n\nThank you for sending the revised proposal so quickly. We value the care your team has taken, and the quality of the work itself is not in question.\n\nAt present, however, the proposed price sits above the budget approved for this quarter, which makes it difficult for us to proceed without changes. May I suggest two options: we reduce the first phase to the essential pages, or we keep the full scope and begin in the following quarter.\n\nWhichever you prefer, we remain committed to working with you and will confirm our decision within two days of your reply.\n\nWith appreciation,\nRaka Wijaya",
    modelId: "Ibu Hartono yang terhormat, terima kasih atas proposal revisi yang cepat; kualitas pekerjaan tidak diragukan. Namun harga yang diajukan di atas anggaran kuartal ini. Bolehkah saya mengusulkan dua pilihan: kurangi fase pertama menjadi halaman esensial, atau pertahankan cakupan penuh dan mulai kuartal berikutnya. Pilihan mana pun, kami tetap berkomitmen bekerja sama. Dengan penghargaan, Raka Wijaya.",
    checklist: [
      { label: "Apresiasi", anyOf: ["thank you for", "we value", "appreciate"] },
      { label: "Kendala halus", anyOf: ["at present", "difficult", "budget"] },
      { label: "Usulan pilihan", anyOf: ["two options", "may i suggest", "options:"] },
      { label: "Pilihan dihormati", anyOf: ["whichever you prefer", "either way", "your preference"] },
      { label: "Komitmen", anyOf: ["committed", "confirm", "within two days"] },
    ],
    starters: [
      { en: "We value", id: "Kami menghargai" },
      { en: "At present, however,", id: "Namun saat ini," },
      { en: "May I suggest two options:", id: "Bolehkah saya mengusulkan dua pilihan:" },
      { en: "Whichever you prefer,", id: "Pilihan mana pun yang Anda sukai," },
    ],
    wordBank: [
      { en: "proposal", id: "proposal/usulan" }, { en: "budget", id: "anggaran" },
      { en: "quarter", id: "kuartal" }, { en: "essential", id: "esensial/pokok" },
      { en: "scope", id: "cakupan" }, { en: "committed", id: "berkomitmen" },
    ],
    connectors: ["however", "which", "or", "whichever", "and"],
    requiredConnectors: 4,
    review: [
      { en: "We value your work", id: "Kami menghargai pekerjaan Anda" },
      { en: "May I suggest two options?", id: "Bolehkah saya mengusulkan dua pilihan?" },
      { en: "Whichever you prefer", id: "Pilihan mana pun yang Anda sukai" },
    ],
  },
  {
    id: "w-c1-4", level: "C1", genre: "cerita",
    title: "The Person I Am Becoming", titleId: "Refleksi perubahan diri",
    promptId: "Tulis cerita reflektif: dirimu dulu, momen yang mengguncang, proses berubah yang tidak lurus, dan siapa dirimu sekarang.",
    minWords: 115, maxWords: 185, minSentences: 11, minParagraphs: 3, minutes: 18,
    formula: "I used to believe … . Then … forced me to … . Change did not arrive as …; it came through … . I am still …, but now … .",
    formulaId: "Keyakinan lama, momen pemaksa, perubahan tidak lurus, diri sekarang yang masih berproses.",
    steps: ["Dirimu dan keyakinan lama", "Momen yang mengguncang", "Proses berubah yang tidak lurus", "Dirimu sekarang"],
    model: "I used to believe that successful people were simply born confident. Then my father's illness forced me to speak to doctors, officials, and strangers while my hands were shaking. Nobody waited for me to feel ready.\n\nChange did not arrive as a single brave moment; it came through small, embarrassing repetitions. I asked questions badly, misunderstood answers, and returned the next day anyway. Slowly, fear stopped being a command and became only information.\n\nI am still shy, and perhaps I always will be. But now I know that courage is not the absence of fear. It is the decision to act while fear is still in the room. These days, I sometimes mentor younger students who believe confidence must come first. I tell them to borrow courage from action. The feeling often arrives later, quietly, after the difficult thing is already done.",
    modelId: "Dulu saya percaya orang sukses terlahir percaya diri. Lalu sakit ayah memaksa saya bicara dengan dokter, pejabat, dan orang asing sambil tangan gemetar. Perubahan tidak datang sebagai satu momen berani, melainkan lewat pengulangan kecil yang memalukan. Saya masih pemalu, tetapi kini tahu keberanian bukan ketiadaan takut, melainkan keputusan bertindak saat takut masih ada.",
    checklist: [
      { label: "Keyakinan lama", anyOf: ["i used to believe", "i used to think"] },
      { label: "Momen pemaksa", anyOf: ["forced me", "then", "illness", "suddenly"] },
      { label: "Proses tidak lurus", anyOf: ["did not arrive", "slowly", "repetitions", "small"] },
      { label: "Diri sekarang", anyOf: ["i am still", "now i know", "but now"] },
      { label: "Makna keberanian/perubahan", anyOf: ["courage", "decision to act", "absence of fear"] },
    ],
    starters: [
      { en: "I used to believe that", id: "Dulu saya percaya bahwa" },
      { en: "Change did not arrive as", id: "Perubahan tidak datang sebagai" },
      { en: "Slowly,", id: "Perlahan," },
      { en: "I am still …, but now", id: "Saya masih …, tetapi sekarang" },
    ],
    wordBank: [
      { en: "confident", id: "percaya diri" }, { en: "shaking", id: "gemetar" },
      { en: "embarrassing", id: "memalukan" }, { en: "repetitions", id: "pengulangan" },
      { en: "absence", id: "ketiadaan" }, { en: "courage", id: "keberanian" },
    ],
    connectors: ["then", "while", "slowly", "still", "but"],
    requiredConnectors: 4,
    review: [
      { en: "I used to believe that", id: "Dulu saya percaya bahwa" },
      { en: "Change did not arrive as", id: "Perubahan tidak datang sebagai" },
      { en: "the absence of fear", id: "ketiadaan rasa takut" },
    ],
  },
  {
    id: "w-c1-5", level: "C1", genre: "paragraf",
    title: "Evidence and Stories", titleId: "Paragraf akademik: bukti dan cerita",
    promptId: "Tulis paragraf akademik dua bagian: bedakan bukti dan cerita, beri contoh, akui kegunaan cerita, dan simpulkan cara berpikir yang sehat.",
    minWords: 105, maxWords: 175, minSentences: 6, minParagraphs: 2, minutes: 16,
    formula: "A story can make … feel true, whereas evidence asks … . For instance, … . This does not mean …; rather, … .",
    formulaId: "Kontras (whereas), contoh, bukan berarti X; melainkan Y (rather), kesimpulan berpikir sehat.",
    steps: ["Bedakan cerita dan bukti", "Contoh konkret", "Akui kegunaan cerita", "Kesimpulan cara berpikir"],
    model: "A story can make a claim feel true, whereas evidence asks whether it remains true when we look beyond one person's experience. For instance, a neighbour who recovered after drinking a herbal mixture provides a memorable story, but not proof that the mixture caused the recovery; rest, medicine, and time may explain it better.\n\nThis does not mean stories are worthless; rather, they are beginnings. A good story tells us where to investigate and why the question matters. Evidence then protects us from turning hope, fear, or coincidence into certainty. The healthiest habit is to ask two questions in order: what happened to this person, and how often does it happen to people like them? The first invites empathy; the second prevents a single vivid case from becoming a universal rule.",
    modelId: "Cerita bisa membuat klaim terasa benar, sedangkan bukti bertanya apakah klaim tetap benar di luar pengalaman satu orang. Tetangga yang sembuh setelah minum ramuan adalah cerita berkesan, bukan bukti ramuan penyebabnya. Ini bukan berarti cerita tidak berharga; cerita adalah awal penyelidikan. Bukti melindungi kita dari mengubah harapan, takut, atau kebetulan menjadi kepastian.",
    checklist: [
      { label: "Kontras cerita-bukti", anyOf: ["whereas", "while evidence", "evidence asks"] },
      { label: "Contoh", anyOf: ["for instance", "for example"] },
      { label: "Penjelasan lain", anyOf: ["may explain", "not proof", "caused"] },
      { label: "Kegunaan cerita", anyOf: ["does not mean", "rather", "beginnings"] },
      { label: "Kesimpulan", anyOf: ["evidence then", "protects us", "certainty"] },
    ],
    starters: [
      { en: "A story can make … feel true, whereas evidence asks", id: "Cerita bisa membuat … terasa benar, sedangkan bukti bertanya" },
      { en: "For instance,", id: "Sebagai contoh," },
      { en: "This does not mean …; rather,", id: "Ini bukan berarti …; melainkan," },
      { en: "Evidence protects us from", id: "Bukti melindungi kita dari" },
    ],
    wordBank: [
      { en: "claim", id: "klaim" }, { en: "evidence", id: "bukti" },
      { en: "recovery", id: "kesembuhan" }, { en: "coincidence", id: "kebetulan" },
      { en: "certainty", id: "kepastian" }, { en: "investigate", id: "menyelidiki" },
    ],
    connectors: ["whereas", "for instance", "but", "rather", "then"],
    requiredConnectors: 4,
    review: [
      { en: "whereas evidence asks", id: "sedangkan bukti bertanya" },
      { en: "This does not mean", id: "Ini bukan berarti" },
      { en: "turning hope into certainty", id: "mengubah harapan menjadi kepastian" },
    ],
  },
  {
    id: "w-c1-6", level: "C1", genre: "pesan",
    title: "Declining With Grace", titleId: "Pesan menolak dengan anggun",
    promptId: "Tulis pesan menolak undangan atau usulan penting: syukur tulus, alasan jujur tanpa bertele-tele, alternatif, dan harapan hubungan berlanjut.",
    minWords: 110, maxWords: 175, minSentences: 8, minParagraphs: 3, minutes: 14,
    formula: "Thank you for thinking of me … . After careful thought, I must decline because … . What I can offer instead is … . I hope … .",
    formulaId: "Syukur, penolakan jelas sesudah berpikir, alasan jujur, alternatif, harapan hubungan berlanjut.",
    steps: ["Syukur atas kepercayaan", "Penolakan jelas + alasan", "Alternatif yang bisa ditawarkan", "Harapan hubungan berlanjut"],
    model: "Thank you for thinking of me for the community teaching programme. I am honoured by the invitation, and I have considered it carefully over the past two days.\n\nAfter careful thought, I must decline because my father's treatment requires me at home most evenings this season. Accepting and then disappearing would be unfair to the students. What I can offer instead is help preparing the first month of materials, and I would gladly join a later group when my family situation is steadier.\n\nI hope this decision does not close the door between us. Your work matters, and I remain grateful to be asked. Please give my warm regards to the other teachers. If a one-day workshop would help before the programme begins, I would be pleased to prepare it from home.",
    modelId: "Terima kasih sudah memikirkan saya untuk program mengajar komunitas; saya terhormat dan sudah mempertimbangkannya dua hari. Setelah berpikir matang, saya harus menolak karena pengobatan ayah mengharuskan saya di rumah kebanyakan malam musim ini. Menerima lalu menghilang tidak adil bagi siswa. Sebagai gantinya saya bisa membantu menyiapkan materi bulan pertama dan bergabung kelompok berikutnya. Saya harap keputusan ini tidak menutup pintu di antara kita.",
    checklist: [
      { label: "Syukur", anyOf: ["thank you for thinking of me", "honoured", "honored", "grateful"] },
      { label: "Penolakan jelas", anyOf: ["must decline", "i decline", "cannot accept"] },
      { label: "Alasan jujur", anyOf: ["because"] },
      { label: "Alternatif", anyOf: ["instead", "what i can offer", "i can offer"] },
      { label: "Hubungan berlanjut", anyOf: ["hope", "door between us", "later group", "remain grateful"] },
    ],
    starters: [
      { en: "Thank you for thinking of me", id: "Terima kasih sudah memikirkan saya" },
      { en: "After careful thought, I must decline because", id: "Setelah berpikir matang, saya harus menolak karena" },
      { en: "What I can offer instead is", id: "Yang bisa saya tawarkan sebagai gantinya adalah" },
      { en: "I hope this decision does not", id: "Saya harap keputusan ini tidak" },
    ],
    wordBank: [
      { en: "honoured", id: "merasa terhormat" }, { en: "decline", id: "menolak dengan sopan" },
      { en: "treatment", id: "pengobatan" }, { en: "unfair", id: "tidak adil" },
      { en: "steadier", id: "lebih stabil" }, { en: "grateful", id: "bersyukur" },
    ],
    connectors: ["and", "because", "instead", "when", "remain"],
    requiredConnectors: 3,
    review: [
      { en: "Thank you for thinking of me", id: "Terima kasih sudah memikirkan saya" },
      { en: "I must decline because", id: "Saya harus menolak karena" },
      { en: "What I can offer instead is", id: "Yang bisa saya tawarkan sebagai gantinya adalah" },
    ],
  },
  {
    id: "w-c1-7", level: "C1", genre: "pendapat",
    title: "Three Thousand Words", titleId: "Pendapat: tiga ribu kata",
    promptId: "Tulis pendapatmu: apakah 3.000 kata cukup untuk bicara bahasa Inggris sungguhan? Pakai frasa penghubung dan kolokasi: take into account, as a result, on the other hand, make a decision, in conclusion.",
    minWords: 120, maxWords: 190, minSentences: 8, minParagraphs: 3, minutes: 15,
    formula: "In my opinion, … . Take into account … . As a result, … . On the other hand, … . In conclusion, … .",
    formulaId: "Pendapat, pertimbangan, akibat, sisi lain, kesimpulan.",
    steps: ["Pendapat jelas di awal", "Pertimbangan dengan take into account", "Sisi lain dengan on the other hand", "Kesimpulan dengan in conclusion"],
    model: "In my opinion, three thousand words are enough to speak real English, provided they are the right words. Take into account daily life: family, work, money, health, and travel return again and again. As a result, a learner who masters common words and phrases can handle most conversations without waiting for perfect vocabulary.\n\nOn the other hand, three thousand words will not make anyone a translator overnight. Academic writing, law, and medicine demand precision that only wider reading can build. Even though the door opens early, the house behind it is large.\n\nIn conclusion, the wise learner makes a decision: first reach three thousand words through stories and conversation, then keep reading to grow beyond them. Small daily progress, honestly measured, beats rare words memorised and forgotten.",
    modelId: "Menurut saya, tiga ribu kata cukup untuk bicara bahasa Inggris sungguhan asalkan kata yang tepat. Pertimbangkan hidup harian: keluarga, kerja, uang, kesehatan, perjalanan berulang terus. Akibatnya pembelajar kata umum bisa menangani kebanyakan percakapan. Di sisi lain, tiga ribu kata tidak langsung menjadikan penerjemah; tulisan akademik butuh ketepatan. Kesimpulannya, capai dulu tiga ribu kata lewat cerita dan percakapan, lalu terus membaca.",
    checklist: [
      { label: "Pendapat jelas", anyOf: ["in my opinion", "i believe", "i think"] },
      { label: "Pertimbangan", anyOf: ["take into account", "in terms of"] },
      { label: "Akibat", anyOf: ["as a result", "therefore"] },
      { label: "Sisi lain", anyOf: ["on the other hand", "in contrast", "even though"] },
      { label: "Kesimpulan", anyOf: ["in conclusion", "to conclude"] },
    ],
    starters: [
      { en: "In my opinion, three thousand words", id: "Menurut saya, tiga ribu kata" },
      { en: "Take into account daily life", id: "Pertimbangkan hidup harian" },
      { en: "On the other hand", id: "Di sisi lain" },
      { en: "In conclusion, the wise learner", id: "Kesimpulannya, pembelajar bijak" },
    ],
    wordBank: [
      { en: "take into account", id: "mempertimbangkan" }, { en: "as a result", id: "akibatnya" },
      { en: "on the other hand", id: "di sisi lain" }, { en: "make a decision", id: "membuat keputusan" },
      { en: "in conclusion", id: "kesimpulannya" }, { en: "make progress", id: "membuat kemajuan" },
    ],
    connectors: ["as a result", "on the other hand", "even though", "in conclusion", "provided"],
    requiredConnectors: 3,
    review: [
      { en: "Take into account daily life", id: "Pertimbangkan hidup harian" },
      { en: "On the other hand", id: "Di sisi lain" },
      { en: "In conclusion, make a decision", id: "Kesimpulannya, buatlah keputusan" },
    ],
  },
];

// ============================ BANTUAN & STATISTIK ============================

export function writingWords(text: string): string[] {
  return text.match(/[A-Za-z]+(?:'[A-Za-z]+)?|\d+(?:[.,]\d+)?/g) ?? [];
}

export function writingWordCount(text: string): number {
  return writingWords(text).length;
}

export function writingById(id: string): WritingTask | undefined {
  return WRITING_TASKS.find((t) => t.id === id);
}

export const WRITING_STATS = (() => {
  const perLevel = WRITING_LEVELS.map((level) => {
    const tasks = WRITING_TASKS.filter((t) => t.level === level);
    return {
      level,
      tasks: tasks.length,
      minWords: Math.min(...tasks.map((t) => t.minWords)),
      maxWords: Math.max(...tasks.map((t) => t.maxWords)),
      modelWords: tasks.reduce((n, t) => n + writingWordCount(t.model), 0),
      genres: [...new Set(tasks.map((t) => t.genre))],
    };
  });
  return {
    perLevel,
    totalTasks: WRITING_TASKS.length,
    totalModelWords: perLevel.reduce((n, x) => n + x.modelWords, 0),
    totalReviewPhrases: WRITING_TASKS.reduce((n, t) => n + t.review.length, 0),
    genres: [...new Set(WRITING_TASKS.map((t) => t.genre))],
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

/** Kata ulangan (SRS) yang muncul di contoh/bantuan tugas ini (r40). */
export function writingFocusWords(
  t: WritingTask, focusWords: readonly string[] = [],
): string[] {
  const text = [
    t.model, t.formula,
    ...t.wordBank.map((w) => w.en),
    ...t.starters.map((w) => w.en),
    ...t.review.map((w) => w.en),
  ].join(" ");
  return [...new Set(focusWords.filter((w) => focusWordIn(text, w)))];
}

/** Apakah kata fokus benar-benar dipakai di tulisan pengguna. */
export function writingUsesFocusWord(text: string, word: string): boolean {
  return focusWordIn(text, word);
}

/**
 * Tugas berikutnya untuk satu pintu Writing Studio: tugas belum
 * selesai pada level pengguna; bila ada kata ulangan SRS, tugas
 * selevel yang contoh/bantuannya memuat kata ulangan terbanyak
 * dipilih lebih dulu (r40) supaya kata itu dipakai lagi saat
 * menulis. Bila tuntas, naik level; bila semua tuntas, kembali ke
 * level pengguna. Daftar lengkap tetap bisa dipilih.
 */
export function nextWriting(
  doneIds: readonly string[],
  level: WritingLevel,
  focusWords: readonly string[] = [],
): WritingTask {
  const done = new Set(doneIds);
  const start = Math.max(0, WRITING_LEVELS.indexOf(level));
  const order = [
    ...WRITING_LEVELS.slice(start),
    ...WRITING_LEVELS.slice(0, start),
  ];
  for (const lv of order) {
    const candidates = WRITING_TASKS.filter(
      (t) => t.level === lv && !done.has(t.id));
    if (candidates.length === 0) continue;
    if (focusWords.length === 0) return candidates[0] as WritingTask;
    return [...candidates].sort((a, b) =>
      writingFocusWords(b, focusWords).length
      - writingFocusWords(a, focusWords).length)[0] as WritingTask;
  }
  const own = WRITING_TASKS.filter((t) => t.level === level);
  if (focusWords.length > 0 && own.length > 0) {
    return [...own].sort((a, b) =>
      writingFocusWords(b, focusWords).length
      - writingFocusWords(a, focusWords).length)[0] as WritingTask;
  }
  return own[0] ?? (WRITING_TASKS[0] as WritingTask);
}

// ============================ CEK ATURAN (JUJUR) ============================
// Cek ini hanya menilai hal yang benar-benar bisa diperiksa aturan:
// kelengkapan isi dari daftar tugas, panjang, kalimat, paragraf,
// kata penghubung, huruf besar/tanda baca, dan pola kesalahan khas
// penutur Indonesia. Ia TIDAK mengklaim menilai makna atau seluruh
// grammar; itu tugas umpan balik AI Qori bila pengguna memintanya.

export type WritingIssue = {
  id: string;
  /** Potongan tulisan pengguna yang bermasalah (bila ada). */
  wrong: string;
  /** Perbaikan yang disarankan. */
  correct: string;
  whyId: string;
};

export type WritingCheckResult = {
  /** Skor cek aturan 0-100 (bukan skor bahasa Inggris keseluruhan). */
  score: number;
  words: number;
  sentences: number;
  paragraphs: number;
  checklist: { label: string; ok: boolean }[];
  connectorsUsed: string[];
  issues: WritingIssue[];
  strengths: string[];
  /** Terlalu mirip contoh: harus diubah dengan isi sendiri. */
  copiedModel: boolean;
  /** Cukup panjang untuk boleh diselesaikan sesudah revisi. */
  canFinish: boolean;
};

function phraseIn(textLower: string, phrase: string): boolean {
  const p = phrase.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z'])${p}([^a-z']|$)`).test(textLower);
}

const VERB_S: Record<string, string> = {
  go: "goes", come: "comes", like: "likes", want: "wants", need: "needs",
  play: "plays", work: "works", live: "lives", study: "studies",
  watch: "watches", teach: "teaches", cook: "cooks", help: "helps",
  speak: "speaks", learn: "learns", write: "writes", read: "reads",
};

const COMMON_ERRORS: {
  id: string;
  pattern: RegExp;
  correct: (m: RegExpMatchArray) => string;
  whyId: string;
}[] = [
  { id: "am-agree", pattern: /\bI am agree\b/i, correct: () => "I agree",
    whyId: "Agree adalah kata kerja, jadi tanpa am: I agree (saya setuju)." },
  { id: "more-better", pattern: /\bmore (better|easier|faster|cheaper|happier)\b/i,
    correct: (m) => m[1] as string,
    whyId: "Bentuk -er sudah berarti lebih; more tidak dipakai lagi di depannya." },
  { id: "peoples", pattern: /\bpeoples\b/i, correct: () => "people",
    whyId: "People sudah jamak; tidak ditambah -s." },
  { id: "informations", pattern: /\b(informations|advices|furnitures|childs|mans|womans)\b/i,
    correct: (m) => ({ informations: "information", advices: "advice", furnitures: "furniture", childs: "children", mans: "men", womans: "women" } as Record<string, string>)[(m[1] as string).toLowerCase()] ?? "information",
    whyId: "Kata ini bentuk jamaknya tidak ditambah -s (information/advice tidak terhitung; children/men/women berubah bentuk)." },
  { id: "discuss-about", pattern: /\bdiscuss about\b/i, correct: () => "discuss",
    whyId: "Discuss langsung diikuti benda: discuss the problem, tanpa about." },
  { id: "return-back", pattern: /\breturn back\b/i, correct: () => "return",
    whyId: "Return sudah berarti kembali; back tidak perlu diulang." },
  { id: "modal-to", pattern: /\b(can|must|will|should|could|may) to\b/i,
    correct: (m) => m[1] as string,
    whyId: "Sesudah can/must/will/should langsung verb 1 tanpa to." },
  { id: "did-verb2", pattern: /\bdid (went|came|saw|took|gave|bought|thought|brought|ate|wrote)\b/i,
    correct: (m) => `did ${{ went: "go", came: "come", saw: "see", took: "take", gave: "give", bought: "buy", thought: "think", brought: "bring", ate: "eat", wrote: "write" }[(m[1] as string).toLowerCase()] ?? "go"}`,
    whyId: "Sesudah did pakai verb 1, karena did sudah menunjukkan masa lalu." },
  { id: "he-go", pattern: new RegExp(`\\b(he|she|it) (${Object.keys(VERB_S).join("|")})\\b`, "i"),
    correct: (m) => `${m[1]} ${VERB_S[(m[2] as string).toLowerCase()] ?? m[2]}`,
    whyId: "Untuk he/she/it kata kerja ditambah -s/-es: he goes, she likes." },
  { id: "i-is", pattern: /\b(I is|I are|you is|they is|we is|he are|she are|it are)\b/i,
    correct: (m) => (m[0] as string).replace(/\b(is|are)\b/i, () =>
      /^i /i.test(m[0] as string) ? "am"
        : /^(he|she|it) /i.test(m[0] as string) ? "is" : "are"),
    whyId: "Pasangan be: I am, he/she/it is, you/we/they are." },
  { id: "i-happy", pattern: /\b(I|you|we|they|he|she) (happy|tired|sad|hungry|ready|busy|sick|afraid)\b/i,
    correct: (m) => `${m[1]} ${/^i$/i.test(m[1] as string) ? "am" : /^(he|she)$/i.test(m[1] as string) ? "is" : "are"} ${m[2]}`,
    whyId: "Sifat butuh be di depannya: I am happy, she is tired." },
  { id: "very-like", pattern: /\bvery (like|love|enjoy)\b/i,
    correct: (m) => `really ${m[1]}`,
    whyId: "Very tidak di depan kata kerja; pakai really like atau like … very much." },
  { id: "married-with", pattern: /\bmarried with\b/i, correct: () => "married to",
    whyId: "Pasangan tetapnya married to, bukan married with." },
  { id: "depend-of", pattern: /\bdepend(s|ed)? of\b/i, correct: (m) => `depend${m[1] ?? ""} on`,
    whyId: "Pasangan tetapnya depend on (bergantung pada)." },
  { id: "go-to-home", pattern: /\bgo(es|ing)? to home\b/i,
    correct: (m) => `go${m[1] ?? ""} home`,
    whyId: "Home di sini tanpa to: go home (pulang)." },
  { id: "yesterday-present", pattern: /\byesterday I (go|come|eat|see|buy|meet)\b/i,
    correct: (m) => `yesterday I ${{ go: "went", come: "came", eat: "ate", see: "saw", buy: "bought", meet: "met" }[(m[1] as string).toLowerCase()] ?? "went"}`,
    whyId: "Yesterday = kemarin, jadi verb 2: went, ate, saw." },
  { id: "a-vowel", pattern: /\ba (apple|egg|hour|umbrella|idea|answer|orange|honest)\b/i,
    correct: (m) => `an ${m[1]}`,
    whyId: "Di depan bunyi vokal pakai an: an apple, an hour." },
  { id: "more-then", pattern: /\bmore then\b/i, correct: () => "more than",
    whyId: "Perbandingan memakai than (daripada), bukan then (lalu)." },
];

const INDONESIAN_WORDS = [
  "saya", "karena", "tetapi", "tidak", "sangat", "kemarin", "besok",
  "dengan", "untuk", "yang", "adalah", "juga", "sudah", "akan",
];

export function checkWriting(task: WritingTask, rawText: string): WritingCheckResult {
  const text = rawText.trim();
  const lower = ` ${text.toLowerCase()} `;
  const words = writingWords(text);
  const wordCount = words.length;
  const paragraphs = text
    ? text.split(/\n\s*\n/).filter((p) => writingWords(p).length > 0).length
    : 0;
  const sentenceParts = text
    .split(/[.!?]+/)
    .filter((s) => writingWords(s).length >= 2);
  const sentences = sentenceParts.length;

  const checklist = task.checklist.map((c) => ({
    label: c.label,
    ok: c.anyOf.some((p) => phraseIn(lower, p)),
  }));
  const connectorsUsed = task.connectors.filter((c) => phraseIn(lower, c));

  const issues: WritingIssue[] = [];
  const strengths: string[] = [];

  // Panjang & bentuk.
  if (wordCount < task.minWords) {
    issues.push({
      id: "too-short", wrong: "", correct: `${task.minWords}-${task.maxWords} kata`,
      whyId: `Tulisanmu ${wordCount} kata, target ${task.minWords}-${task.maxWords}. Tambah satu-dua kalimat isi, bukan mengulang kata yang sama.`,
    });
  } else if (wordCount > task.maxWords + 40) {
    issues.push({
      id: "too-long", wrong: "", correct: `${task.minWords}-${task.maxWords} kata`,
      whyId: `Tulisanmu ${wordCount} kata, jauh di atas target ${task.maxWords}. Potong bagian yang mengulang supaya pesanmu tajam.`,
    });
  } else {
    strengths.push(`Panjang pas: ${wordCount} kata (target ${task.minWords}-${task.maxWords}).`);
  }
  if (sentences < task.minSentences) {
    issues.push({
      id: "few-sentences", wrong: "", correct: `${task.minSentences} kalimat`,
      whyId: `Baru ${sentences} kalimat, target ${task.minSentences}. Satu kalimat satu ide, akhiri dengan titik.`,
    });
  }
  if (paragraphs < task.minParagraphs) {
    issues.push({
      id: "few-paragraphs", wrong: "", correct: `${task.minParagraphs} paragraf`,
      whyId: `Tulisan ini butuh ${task.minParagraphs} paragraf. Pisahkan dengan baris kosong (Enter dua kali).`,
    });
  }
  for (const c of checklist) {
    if (!c.ok) {
      issues.push({
        id: `missing-${c.label}`, wrong: "", correct: c.label,
        whyId: `Belum ada: ${c.label.toLowerCase()}. Tambahkan dengan katamu sendiri.`,
      });
    }
  }
  if (checklist.every((c) => c.ok)) {
    strengths.push("Semua isi wajib tugas sudah ada.");
  }
  if (task.requiredConnectors > 0 && connectorsUsed.length < task.requiredConnectors) {
    issues.push({
      id: "few-connectors", wrong: "",
      correct: task.connectors.slice(0, 4).join(", "),
      whyId: `Kata penghubung baru ${connectorsUsed.length}, target ${task.requiredConnectors}. Penghubung membuat tulisan mengalir, bukan daftar kalimat lepas.`,
    });
  } else if (task.requiredConnectors > 0) {
    strengths.push(`Kata penghubung dipakai: ${connectorsUsed.join(", ")}.`);
  }

  // Huruf besar & tanda baca.
  const firstAlpha = text.match(/[A-Za-z]/)?.[0];
  if (firstAlpha && firstAlpha === firstAlpha.toLowerCase()) {
    issues.push({
      id: "capital-start", wrong: text.slice(0, 24),
      correct: text.charAt(0).toUpperCase() + text.slice(1, 24),
      whyId: "Kalimat pertama diawali huruf besar.",
    });
  }
  const afterPeriod = text.match(/[.!?]\s+[a-z]/g) ?? [];
  if (afterPeriod.length > 0) {
    issues.push({
      id: "capital-sentence", wrong: afterPeriod[0] as string,
      correct: (afterPeriod[0] as string).toUpperCase(),
      whyId: "Sesudah titik, kalimat baru diawali huruf besar.",
    });
  }
  if (/\bi\b/.test(text)) {
    issues.push({
      id: "capital-i", wrong: "i", correct: "I",
      whyId: "Kata I (saya) selalu huruf besar, di mana pun posisinya.",
    });
  }
  if (text && !/[.!?]["']?$/.test(text) && task.genre !== "email") {
    issues.push({
      id: "end-punctuation", wrong: text.slice(-24), correct: `${text.slice(-23)}.`,
      whyId: "Akhiri tulisan dengan tanda titik.",
    });
  }
  const repeated = text.match(/\b(\w+)\s+\1\b/i);
  if (repeated && !/^(had|that)$/i.test(repeated[1] as string)) {
    issues.push({
      id: "repeated-word", wrong: repeated[0] as string,
      correct: repeated[1] as string,
      whyId: "Kata yang sama tertulis dua kali berurutan; hapus satu.",
    });
  }

  // Pola kesalahan khas.
  for (const rule of COMMON_ERRORS) {
    const m = text.match(rule.pattern);
    if (m) {
      issues.push({
        id: rule.id, wrong: m[0] as string,
        correct: rule.correct(m), whyId: rule.whyId,
      });
    }
  }

  // Kata Indonesia yang tertinggal (belum diterjemahkan).
  const indoFound = INDONESIAN_WORDS.filter((w) => phraseIn(lower, w));
  if (indoFound.length >= 2) {
    issues.push({
      id: "indonesian-words", wrong: indoFound.join(", "), correct: "bahasa Inggris",
      whyId: `Masih ada kata Indonesia: ${indoFound.join(", ")}. Ganti dengan bahasa Inggrisnya, bantuan kata ada di bawah kotak tulis.`,
    });
  }

  // Menyalin contoh.
  const norm = (v: string) => writingWords(v.toLowerCase());
  const mine = new Set(norm(text));
  const modelWords = new Set(norm(task.model));
  const overlap = [...mine].filter((w) => modelWords.has(w)).length;
  const similarity = mine.size > 0 ? overlap / mine.size : 0;
  // r55: tugas rumus pendek (tiga baris perkenalan) memang mirip
  // contoh walau isinya data sendiri — yang ditandai menyalin hanya
  // teks yang persis sama dengan contoh, bukan perkenalan sah yang
  // hanya beda nama/tempat.
  const persisContoh = norm(text).join(" ") === norm(task.model).join(" ");
  const copiedModel = persisContoh
    || (task.minWords >= 25 && wordCount >= task.minWords * 0.7 && similarity > 0.86);
  if (copiedModel) {
    issues.push({
      id: "copied-model", wrong: "", correct: "isi pengalamanmu sendiri",
      whyId: "Tulisanmu terlalu mirip contoh. Contoh itu kerangka, bukan jawaban: ganti orang, tempat, dan kejadiannya dengan milikmu.",
    });
  }

  // Skor transparan: isi 35, panjang/bentuk 25, penghubung 20,
  // mekanik & pola kesalahan 20.
  const isiScore = checklist.length
    ? (checklist.filter((c) => c.ok).length / checklist.length) * 35 : 35;
  const lengthRatio = Math.min(1, wordCount / task.minWords);
  const sentenceRatio = Math.min(1, sentences / task.minSentences);
  const paragraphRatio = Math.min(1, paragraphs / task.minParagraphs);
  const formScore = (lengthRatio * 0.5 + sentenceRatio * 0.3 + paragraphRatio * 0.2) * 25;
  const connectorScore = task.requiredConnectors > 0
    ? Math.min(1, connectorsUsed.length / task.requiredConnectors) * 20 : 20;
  const mechanicIssues = issues.filter((i) =>
    !i.id.startsWith("missing-") && i.id !== "too-short" && i.id !== "too-long"
    && i.id !== "few-sentences" && i.id !== "few-paragraphs"
    && i.id !== "few-connectors" && i.id !== "copied-model").length;
  const mechanicScore = Math.max(0, 20 - mechanicIssues * 5);
  let score = Math.round(isiScore + formScore + connectorScore + mechanicScore);
  if (copiedModel) score = Math.min(score, 45);
  score = Math.max(0, Math.min(100, score));

  if (mechanicIssues === 0 && wordCount >= task.minWords) {
    strengths.push("Tidak ada pola kesalahan khas yang terdeteksi cek aturan.");
  }

  return {
    score,
    words: wordCount,
    sentences,
    paragraphs,
    checklist,
    connectorsUsed,
    issues,
    strengths,
    copiedModel,
    canFinish: !copiedModel
      && wordCount >= Math.max(10, Math.ceil(task.minWords * 0.7))
      && sentences >= Math.ceil(task.minSentences * 0.7),
  };
}
