// Translator Academy bertingkat (r42): menerjemahkan makna dan
// konteks bolak-balik Indonesia ⇄ Inggris, bukan kata per kata.
// Enam tahap: kalimat -> pesan -> paragraf -> email/kerja ->
// idiom & makna tersirat -> artikel/profesional. Tiap tugas:
// contoh sejenis + alasan pilihan kata dulu, lalu tulis sendiri,
// umpan balik jujur cek aturan (makna kunci yang utuh/hilang,
// jebakan harfiah, nama/angka yang wajib dipertahankan) dan AI
// Qori bila diminta, perbaiki, tulis ulang, frasa kunci masuk
// Review Ingatan berjeda. Data lazy: hanya dimuat saat layar
// Translator Academy dibuka, bundel awal tidak bertambah.
//
// Kejujuran cek aturan: ia memeriksa satuan makna yang sudah
// ditentukan per tugas (dengan sinonim yang diterima), jebakan
// terjemahan harfiah yang dikenal, dan nama/angka wajib. Ia TIDAK
// mengklaim menilai semua nuansa, nada, atau grammar; itu tugas
// umpan balik AI dan perbandingan dengan acuan. Skornya disebut
// skor makna kunci, bukan "skor translator".

export type TranslatorLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export type TranslatorDirection = "id-en" | "en-id";
export type TranslatorGenre =
  | "kalimat" | "pesan" | "paragraf" | "email" | "idiom" | "artikel";

export const TRANSLATOR_GENRE_LABEL: Record<TranslatorGenre, string> = {
  kalimat: "Kalimat",
  pesan: "Pesan & percakapan",
  paragraf: "Paragraf & cerita",
  email: "Email & kerja",
  idiom: "Idiom & makna tersirat",
  artikel: "Artikel & profesional",
};

export type TranslatorStage = {
  stage: number;
  title: string;
  levelLabel: string;
  goal: string;
};

export const TRANSLATOR_STAGES: TranslatorStage[] = [
  { stage: 1, title: "Tahap 1 · Kalimat Tepat", levelLabel: "A1–A2",
    goal: "Kalimat utuh dua arah: urutan kata, waktu, dan kata kerja yang benar." },
  { stage: 2, title: "Tahap 2 · Pesan & Percakapan", levelLabel: "A2–B1",
    goal: "Pesan chat dan pengumuman dengan nada yang pas untuk penerimanya." },
  { stage: 3, title: "Tahap 3 · Paragraf & Cerita", levelLabel: "B1",
    goal: "Paragraf mengalir: penghubung, sebab-akibat, dan urutan ide utuh." },
  { stage: 4, title: "Tahap 4 · Email & Kerja", levelLabel: "B1–B2",
    goal: "Email sopan dan profesional: salam, isi, penutup baku yang tepat." },
  { stage: 5, title: "Tahap 5 · Idiom & Makna Tersirat", levelLabel: "B2",
    goal: "Idiom dan maksud tersembunyi diterjemahkan maknanya, bukan hurufnya." },
  { stage: 6, title: "Tahap 6 · Artikel & Profesional", levelLabel: "B2–C1",
    goal: "Artikel dan teks budaya: gaya, metafora, dan istilah khas dipertahankan." },
];

/** Satu satuan makna yang harus utuh di terjemahan. */
export type MeaningUnit = { label: string; anyOf: string[] };
/** Nama/angka/tanggal yang wajib dipertahankan persis maknanya. */
export type KeepItem = { label: string; anyOf: string[] };
/** Jebakan terjemahan harfiah yang dikenal untuk tugas ini. */
export type TranslatorTrap = { wrong: string[]; correct: string; whyId: string };

export type TranslatorTask = {
  id: string;
  stage: number;
  level: TranslatorLevel;
  genre: TranslatorGenre;
  titleId: string;
  direction: TranslatorDirection;
  /** Situasi: siapa menulis untuk siapa, nada apa. */
  contextId: string;
  /** Instruksi singkat sebelum menulis. */
  briefId: string;
  source: string;
  /** Satu terjemahan acuan yang benar (bukan satu-satunya). */
  reference: string;
  /** Contoh sejenis yang sudah dikerjakan + alasan pilihan kata. */
  example: { source: string; translation: string; whyId: string };
  units: MeaningUnit[];
  keep: KeepItem[];
  traps: TranslatorTrap[];
  /** Pilihan kata kunci tugas ini + alasannya (dibuka sesudah mencoba). */
  choices: { phrase: string; whyId: string }[];
  /** Frasa kunci masuk Review Ingatan berjeda. */
  review: { en: string; id: string }[];
  minutes: number;
};

const u = (label: string, ...anyOf: string[]): MeaningUnit => ({ label, anyOf });
const k = (label: string, ...anyOf: string[]): KeepItem => ({ label, anyOf });
const trap = (correct: string, whyId: string, ...wrong: string[]): TranslatorTrap =>
  ({ wrong, correct, whyId });
const ch = (phrase: string, whyId: string) => ({ phrase, whyId });
const rv = (en: string, id: string) => ({ en, id });

export const TRANSLATOR_TASKS: TranslatorTask[] = [
  // ================= TAHAP 1 · KALIMAT TEPAT (A1-A2) =================
  {
    id: "t1-1", stage: 1, level: "A1", genre: "kalimat",
    titleId: "Kebiasaan ibu di pagi hari", direction: "id-en",
    contextId: "Kamu menceritakan kebiasaan keluargamu kepada teman asing.",
    briefId: "Perhatikan kata kerja untuk he/she/it dan frasa sebelum berangkat kerja.",
    source: "Ibu saya memasak nasi dan sayur setiap pagi sebelum berangkat kerja.",
    reference: "My mother cooks rice and vegetables every morning before leaving for work.",
    example: {
      source: "Ayah saya membaca koran setiap malam sebelum tidur.",
      translation: "My father reads the newspaper every night before going to bed.",
      whyId: "Reads memakai -s karena subjeknya he (ayah). Before going to bed = sebelum tidur; sesudah before, kata kerja memakai -ing.",
    },
    units: [
      u("ibu saya", "my mother", "my mom", "my mum"),
      u("memasak nasi", "cooks rice", "cook rice"),
      u("dan sayur", "and vegetables", "and vegetable"),
      u("setiap pagi", "every morning"),
      u("sebelum berangkat kerja", "before leaving for work", "before going to work", "before she leaves for work", "before work"),
    ],
    keep: [],
    traps: [
      trap("My mother cooks", "Untuk he/she/it kata kerja ditambah -s: she cooks, bukan she cook.", "mother cook", "mom cook"),
      trap("before leaving for work", "Sesudah before pakai -ing: before leaving, bukan before leave.", "before leave", "before go to work"),
    ],
    choices: [
      ch("cooks", "Kebiasaan orang ketiga tunggal: cooks, reads, works — selalu dengan -s."),
      ch("leaving for work", "Berangkat kerja = leave for work; before + -ing menjaga kalimat tetap ringkas."),
    ],
    review: [rv("before leaving for work", "sebelum berangkat kerja"), rv("every morning", "setiap pagi")],
    minutes: 3,
  },
  {
    id: "t1-2", stage: 1, level: "A1", genre: "kalimat",
    titleId: "Jam buka toko kecil", direction: "en-id",
    contextId: "Teman asing menanyakan toko dekat rumahmu; terjemahkan jawabannya untuk tetanggamu.",
    briefId: "Opens/closes untuk toko artinya buka/tutup, dan jam harus tetap tepat.",
    source: "The small shop near my house opens at six and closes at nine at night.",
    reference: "Toko kecil dekat rumah saya buka jam enam dan tutup jam sembilan malam.",
    example: {
      source: "The library near the school opens at eight in the morning.",
      translation: "Perpustakaan dekat sekolah buka jam delapan pagi.",
      whyId: "Opens untuk tempat artinya mulai buka, bukan membuka sesuatu. At eight = jam delapan.",
    },
    units: [
      u("toko kecil", "toko kecil"),
      u("dekat rumah saya", "dekat rumah saya", "dekat rumahku"),
      u("buka", "buka"),
      u("tutup", "tutup"),
      u("malam", "malam"),
    ],
    keep: [k("jam enam", "enam", "6"), k("jam sembilan", "sembilan", "9")],
    traps: [
      trap("toko itu buka", "Opens di sini bukan membuka benda; toko buka/tutup.", "membuka pada", "menutup pada"),
    ],
    choices: [
      ch("opens / closes", "Untuk toko dan tempat layanan: buka = opens, tutup = closes."),
      ch("at night", "Sembilan malam = nine at night; at dipakai untuk jam dan night."),
    ],
    review: [rv("opens at six", "buka jam enam"), rv("near my house", "dekat rumah saya")],
    minutes: 3,
  },
  {
    id: "t1-3", stage: 1, level: "A2", genre: "kalimat",
    titleId: "Tidak jadi ke pasar", direction: "id-en",
    contextId: "Kamu menjelaskan ke teman asing kenapa kemarin tidak jadi pergi.",
    briefId: "Kemarin berarti masa lalu; hujan deras bukan rain heavy.",
    source: "Kemarin kami tidak pergi ke pasar karena hujan deras sepanjang hari.",
    reference: "Yesterday we did not go to the market because it rained heavily all day.",
    example: {
      source: "Kemarin dia tidak masuk sekolah karena sakit.",
      translation: "Yesterday he did not go to school because he was sick.",
      whyId: "Tidak pergi di masa lalu = did not go (did membawa masa lalu, go tetap verb 1).",
    },
    units: [
      u("kemarin", "yesterday"),
      u("kami tidak pergi", "we did not go", "we didn't go", "we did not went"),
      u("ke pasar", "to the market"),
      u("karena hujan deras", "because it rained heavily", "because of the heavy rain", "because it was raining heavily", "because the rain was heavy"),
      u("sepanjang hari", "all day", "the whole day", "all day long"),
    ],
    keep: [],
    traps: [
      trap("we did not go", "Masa lalu negatif: did not + verb 1. Bukan we not go.", "we not go", "we no go"),
      trap("rained heavily", "Hujan deras = rained heavily atau heavy rain; heavily adalah kata keterangan.", "rain heavy", "rained heavy"),
    ],
    choices: [
      ch("did not go", "Did sudah menunjukkan masa lalu, jadi go tidak berubah jadi went."),
      ch("all day", "Sepanjang hari = all day, frasa tetap yang ringkas."),
    ],
    review: [rv("did not go", "tidak pergi (kemarin)"), rv("it rained heavily", "hujan deras")],
    minutes: 3,
  },
  {
    id: "t1-4", stage: 1, level: "A1", genre: "kalimat",
    titleId: "Pesan guru untuk besok", direction: "en-id",
    contextId: "Guru bahasa Inggris memberi instruksi; terjemahkan untuk teman sekelasmu.",
    briefId: "Please di awal kalimat perintah artinya tolong, bukan silakan saja.",
    source: "Please bring your book and a pen to class tomorrow morning.",
    reference: "Tolong bawa buku dan pulpenmu ke kelas besok pagi.",
    example: {
      source: "Please open your book to page ten.",
      translation: "Tolong buka bukumu ke halaman sepuluh.",
      whyId: "Please membuat perintah terdengar sopan: tolong buka, bukan buka saja.",
    },
    units: [
      u("tolong", "tolong", "mohon"),
      u("bawa buku", "bawa buku", "membawa buku"),
      u("dan pulpen", "pulpen", "pulpenmu", "pena", "bolpoin"),
      u("ke kelas", "ke kelas"),
      u("besok pagi", "besok pagi"),
    ],
    keep: [],
    traps: [
      trap("bawa buku dan pulpenmu", "Your book and a pen: kepemilikan cukup sekali, tidak perlu bukumu dan pulpenmu dua-duanya kaku.", "buku anda dan sebuah pena"),
    ],
    choices: [
      ch("bring", "Bring = membawa ke arah pembicara/tempat tujuan (ke kelas); take = membawa pergi."),
      ch("please", "Di awal perintah, please = tolong; tanpa please perintah terdengar kasar."),
    ],
    review: [rv("bring your book", "bawa bukumu"), rv("tomorrow morning", "besok pagi")],
    minutes: 3,
  },
  {
    id: "t1-5", stage: 1, level: "A2", genre: "kalimat",
    titleId: "Minta tolong membawa tas", direction: "id-en",
    contextId: "Kamu meminta tolong kepada teman asing di stasiun.",
    briefId: "Tas yang berat: kata sifat sebelum kata benda, dan carry untuk membawa beban.",
    source: "Apakah kamu bisa membantu saya membawa tas yang berat ini?",
    reference: "Can you help me carry this heavy bag?",
    example: {
      source: "Apakah kamu bisa membantu saya membuka pintu ini?",
      translation: "Can you help me open this door?",
      whyId: "Help me + verb 1 langsung: help me open, tanpa to di tengah dalam percakapan natural.",
    },
    units: [
      u("apakah kamu bisa", "can you", "could you"),
      u("membantu saya", "help me"),
      u("membawa", "carry"),
      u("tas yang berat ini", "this heavy bag", "this heavy suitcase"),
    ],
    keep: [],
    traps: [
      trap("this heavy bag", "Urutan Inggris: this + sifat + benda. Bukan bag heavy this.", "bag heavy", "heavy bag this"),
    ],
    choices: [
      ch("carry", "Membawa beban di tangan/badan = carry; bring menekankan arah ke sini."),
      ch("could you", "Could you lebih sopan daripada can you untuk orang yang belum dikenal."),
    ],
    review: [rv("help me carry", "bantu saya membawa"), rv("this heavy bag", "tas yang berat ini")],
    minutes: 3,
  },
  {
    id: "t1-6", stage: 1, level: "A2", genre: "kalimat",
    titleId: "Cita-cita adik", direction: "en-id",
    contextId: "Kamu menceritakan cita-cita adikmu kepada keluarga.",
    briefId: "Younger brother harus jadi adik laki-laki; grows up bukan tumbuh ke atas.",
    source: "My younger brother wants to become a doctor when he grows up.",
    reference: "Adik laki-laki saya ingin menjadi dokter ketika dia besar nanti.",
    example: {
      source: "My older sister wants to become a teacher.",
      translation: "Kakak perempuan saya ingin menjadi guru.",
      whyId: "Bahasa Indonesia membedakan kakak/adik dan laki-laki/perempuan; penerjemah wajib memilih dari konteks younger/older.",
    },
    units: [
      u("adik laki-laki saya", "adik laki-laki saya", "adik laki-lakiku", "adik saya"),
      u("ingin menjadi dokter", "ingin menjadi dokter", "ingin jadi dokter", "mau menjadi dokter", "bercita-cita menjadi dokter"),
      u("ketika besar nanti", "ketika dia besar", "saat dia besar", "ketika dewasa", "nanti ketika besar", "saat dewasa"),
    ],
    keep: [],
    traps: [
      trap("ketika dia besar nanti", "Grow up = menjadi dewasa/besar, bukan tumbuh ke atas.", "tumbuh ke atas", "tumbuh naik"),
    ],
    choices: [
      ch("younger brother", "Younger = lebih muda = adik; older = kakak. Bahasa Inggris tidak punya kata adik/kakak."),
      ch("grow up", "Frasa tetap untuk beranjak dewasa: when I grow up = kalau aku besar nanti."),
    ],
    review: [rv("younger brother", "adik laki-laki"), rv("when he grows up", "ketika dia besar nanti")],
    minutes: 3,
  },

  // ================= TAHAP 2 · PESAN & PERCAKAPAN (A2-B1) =================
  {
    id: "t2-1", stage: 2, level: "A2", genre: "pesan",
    titleId: "Pesan terlambat karena macet", direction: "id-en",
    contextId: "Pesan chat santai ke teman yang sudah menunggu di gerbang.",
    briefId: "Nada santai tetap sopan; macet sekali bukan very traffic jam.",
    source: "Hai Rina, maaf aku terlambat. Jalanan macet sekali. Aku sampai sekitar jam tujuh, tunggu di depan gerbang ya.",
    reference: "Hi Rina, sorry I'm late. The traffic is terrible. I'll arrive around seven, please wait in front of the gate.",
    example: {
      source: "Maaf, aku masih di jalan. Tunggu sebentar ya.",
      translation: "Sorry, I'm still on my way. Please wait a moment.",
      whyId: "Masih di jalan = on my way, frasa tetap; ya yang melembutkan jadi please di Inggris.",
    },
    units: [
      u("maaf aku terlambat", "sorry i'm late", "sorry i am late", "sorry for being late"),
      u("jalanan macet sekali", "traffic is terrible", "traffic is really bad", "traffic is very bad", "heavy traffic", "traffic is awful"),
      u("aku sampai sekitar jam tujuh", "arrive around seven", "get there around seven", "arrive at around seven", "be there around seven"),
      u("tunggu di depan gerbang", "wait in front of the gate", "wait at the gate", "wait by the gate"),
    ],
    keep: [k("nama Rina", "rina")],
    traps: [
      trap("the traffic is terrible", "Macet = traffic is bad/heavy; traffic jam adalah kata benda, tidak bisa very traffic jam.", "very traffic jam", "road is jam", "traffic jam very"),
    ],
    choices: [
      ch("around seven", "Sekitar jam tujuh = around seven; around menunjukkan perkiraan."),
      ch("in front of the gate", "Di depan = in front of; at the gate juga benar dan lebih ringkas."),
    ],
    review: [rv("sorry I'm late", "maaf aku terlambat"), rv("the traffic is terrible", "jalanan macet sekali")],
    minutes: 4,
  },
  {
    id: "t2-2", stage: 2, level: "A2", genre: "pesan",
    titleId: "Pengumuman guru soal kelas besok", direction: "en-id",
    contextId: "Pesan dari guru ke grup orang tua; nada jelas dan sopan.",
    briefId: "Thirty minutes later harus tepat; ceremony di sekolah adalah upacara.",
    source: "Hello, this is Mrs. Sari. Tomorrow's class will start thirty minutes later because of the school ceremony. Please do not be late.",
    reference: "Halo, ini Bu Sari. Kelas besok akan dimulai tiga puluh menit lebih lambat karena upacara sekolah. Tolong jangan terlambat.",
    example: {
      source: "This is Mr. Budi from the school office.",
      translation: "Ini Pak Budi dari kantor sekolah.",
      whyId: "This is ... cara memperkenalkan diri di telepon/pesan; Mrs. untuk perempuan yang dihormati jadi Bu.",
    },
    units: [
      u("ini Bu Sari", "ini bu sari", "saya bu sari", "dengan bu sari"),
      u("kelas besok", "kelas besok", "pelajaran besok"),
      u("dimulai lebih lambat", "lebih lambat", "dimulai terlambat", "mulai lebih siang", "dimundurkan"),
      u("karena upacara sekolah", "upacara sekolah", "upacara di sekolah"),
      u("jangan terlambat", "jangan terlambat", "jangan sampai terlambat", "tidak terlambat"),
    ],
    keep: [k("nama Sari", "sari"), k("tiga puluh menit", "tiga puluh", "30")],
    traps: [
      trap("tiga puluh menit lebih lambat", "Later = lebih lambat/lebih siang; jangan diterjemahkan sesudah tiga puluh menit saja.", "tiga puluh menit kemudian", "30 menit kemudian"),
    ],
    choices: [
      ch("Mrs. Sari → Bu Sari", "Sapaan hormat disesuaikan budaya penerima: Mrs. menjadi Bu, Mr. menjadi Pak."),
      ch("ceremony", "Upacara sekolah = school ceremony; ceremony juga untuk pernikahan dan acara resmi."),
    ],
    review: [rv("thirty minutes later", "tiga puluh menit lebih lambat"), rv("please do not be late", "tolong jangan terlambat")],
    minutes: 4,
  },
  {
    id: "t2-3", stage: 2, level: "B1", genre: "pesan",
    titleId: "Bertanya ke penjual online", direction: "id-en",
    contextId: "Pesan ke penjual toko online luar negeri; sopan dan jelas.",
    briefId: "Ukuran, warna, dan kota tujuan wajib tepat; ongkos kirim ada frasa bakunya.",
    source: "Selamat siang, apakah sepatu ukuran 42 masih ada? Kalau ada, saya mau pesan satu pasang warna hitam. Berapa ongkos kirim ke Bandung?",
    reference: "Good afternoon, do you still have these shoes in size 42? If so, I would like to order one pair in black. How much is the shipping cost to Bandung?",
    example: {
      source: "Apakah baju ini masih ada ukuran M?",
      translation: "Do you still have this shirt in size M?",
      whyId: "Masih ada untuk stok toko = do you still have ... in size ...; bukan is it still exist.",
    },
    units: [
      u("selamat siang", "good afternoon"),
      u("apakah masih ada", "do you still have", "is it still available", "are they still available"),
      u("sepatu ukuran 42", "shoes in size 42", "size 42 shoes", "shoes size 42"),
      u("saya mau pesan satu pasang", "order one pair", "order a pair", "buy one pair"),
      u("warna hitam", "in black", "black ones", "black pair"),
      u("berapa ongkos kirim", "how much is the shipping", "what is the shipping cost", "how much does shipping cost", "shipping fee"),
    ],
    keep: [k("ukuran 42", "42"), k("kota Bandung", "bandung")],
    traps: [
      trap("do you still have", "Stok masih ada = still have/available; exist hanya untuk keberadaan umum.", "still exist", "shoes exist"),
    ],
    choices: [
      ch("I would like to order", "Mau pesan yang sopan = I would like to order, lebih halus dari I want."),
      ch("shipping cost", "Ongkos kirim = shipping cost/fee; postage khusus perangko/kiriman pos kecil."),
    ],
    review: [rv("do you still have", "apakah masih ada"), rv("shipping cost", "ongkos kirim")],
    minutes: 4,
  },
  {
    id: "t2-4", stage: 2, level: "B1", genre: "pesan",
    titleId: "Terima kasih dan traktir kopi", direction: "en-id",
    contextId: "Pesan santai dari teman asing sesudah kamu membantunya.",
    briefId: "Treat di sini artinya traktir, bukan memperlakukan.",
    source: "Thanks for your help yesterday! I really appreciate it. Let me treat you to coffee this weekend.",
    reference: "Makasih bantuannya kemarin! Aku sangat menghargainya. Biar aku traktir kopi akhir pekan ini.",
    example: {
      source: "Let me pay for lunch today.",
      translation: "Biar aku yang bayar makan siang hari ini.",
      whyId: "Let me ... tawaran melakukan sesuatu untuk orang lain; biar aku yang ... terjemahan naturalnya.",
    },
    units: [
      u("makasih bantuannya kemarin", "bantuannya kemarin", "bantuanmu kemarin", "bantuan kemarin"),
      u("sangat menghargainya", "sangat menghargai", "sangat menghargainya", "sangat berterima kasih", "menghargai sekali", "berterima kasih sekali"),
      u("traktir kopi", "traktir kopi", "traktir ngopi", "traktir minum kopi"),
      u("akhir pekan ini", "akhir pekan ini", "minggu ini"),
    ],
    keep: [],
    traps: [
      trap("biar aku traktir kopi", "Treat someone to something = mentraktir; bukan memperlakukan seseorang menjadi kopi.", "memperlakukanmu", "mengobatimu"),
    ],
    choices: [
      ch("treat you to coffee", "Traktir = treat someone to + makanan/minuman; pola tetapnya treat ... to ...."),
      ch("I really appreciate it", "Menghargai bantuan = appreciate it; lebih hangat dari sekadar thank you."),
    ],
    review: [rv("I really appreciate it", "aku sangat menghargainya"), rv("let me treat you", "biar aku traktir")],
    minutes: 4,
  },
  {
    id: "t2-5", stage: 2, level: "B1", genre: "pesan",
    titleId: "Izin sakit ke atasan", direction: "id-en",
    contextId: "Pesan resmi ke atasan; nada hormat, alasan jelas, pekerjaan sudah diserahkan.",
    briefId: "Izin tidak masuk karena sakit ada frasa kerjanya; jangan terjemahkan kata izin harfiah.",
    source: "Selamat pagi, Pak Dedi. Saya izin tidak masuk hari ini karena demam. Pekerjaan saya sudah saya serahkan ke Budi. Terima kasih atas pengertiannya.",
    reference: "Good morning, Mr. Dedi. I would like to ask for sick leave today because I have a fever. I have handed my work over to Budi. Thank you for your understanding.",
    example: {
      source: "Saya izin pulang lebih awal hari ini.",
      translation: "I would like to ask to leave early today.",
      whyId: "Izin meminta persetujuan = I would like to ask ...; kata permission tidak berdiri sendiri sebagai kata kerja.",
    },
    units: [
      u("selamat pagi Pak Dedi", "good morning, mr. dedi", "good morning mr dedi"),
      u("izin tidak masuk hari ini", "sick leave today", "day off today", "ask for leave today", "be absent today", "not come to work today"),
      u("karena demam", "because i have a fever", "because of a fever", "i have a fever"),
      u("pekerjaan sudah diserahkan ke Budi", "handed my work over to budi", "handed over my work to budi", "passed my work to budi", "given my work to budi"),
      u("terima kasih atas pengertiannya", "thank you for your understanding"),
    ],
    keep: [k("nama Dedi", "dedi"), k("nama Budi", "budi")],
    traps: [
      trap("ask for sick leave", "Izin sakit = sick leave; I permission adalah terjemahan harfiah yang salah.", "i permission", "permission not enter", "permit not come"),
    ],
    choices: [
      ch("sick leave", "Cuti/izin sakit resmi = sick leave; day off lebih umum untuk libur."),
      ch("hand over", "Menyerahkan pekerjaan ke orang lain = hand over; frasa kerja yang baku."),
    ],
    review: [rv("sick leave", "izin sakit"), rv("thank you for your understanding", "terima kasih atas pengertiannya")],
    minutes: 5,
  },
  {
    id: "t2-6", stage: 2, level: "B1", genre: "pesan",
    titleId: "Pengumuman kemenangan tim", direction: "en-id",
    contextId: "Pengumuman gembira di grup tim; nada merayakan bersama.",
    briefId: "Shared equally artinya dibagi rata; jaga rasa gembiranya.",
    source: "Good news! Our team won the competition, and the prize will be shared equally among all members. Congratulations, everyone!",
    reference: "Kabar gembira! Tim kita memenangkan lomba, dan hadiahnya akan dibagi rata kepada semua anggota. Selamat untuk semuanya!",
    example: {
      source: "The food will be shared among the children.",
      translation: "Makanannya akan dibagikan kepada anak-anak.",
      whyId: "Shared among = dibagikan kepada; among dipakai untuk kelompok lebih dari dua.",
    },
    units: [
      u("kabar gembira", "kabar gembira", "kabar baik", "berita baik"),
      u("tim kita memenangkan lomba", "tim kita memenangkan", "tim kami memenangkan", "tim kita menang", "tim kami menang"),
      u("hadiah dibagi rata", "dibagi rata", "dibagikan rata", "dibagi secara merata", "dibagikan secara merata", "dibagi sama rata"),
      u("semua anggota", "semua anggota", "seluruh anggota"),
      u("selamat untuk semuanya", "selamat", "selamat untuk semua"),
    ],
    keep: [],
    traps: [
      trap("dibagi rata", "Equally = sama rata; bukan dibagi dengan sama saja tanpa rata.", "dibagi sama dengan", "dibagikan sama"),
    ],
    choices: [
      ch("won the competition", "Memenangkan lomba = won the competition; win untuk lomba/pertandingan, beat untuk mengalahkan lawan."),
      ch("among all members", "Di antara semua anggota = among; between biasanya untuk dua pihak."),
    ],
    review: [rv("shared equally", "dibagi rata"), rv("congratulations, everyone", "selamat untuk semuanya")],
    minutes: 4,
  },

  // ================= TAHAP 3 · PARAGRAF & CERITA (B1) =================
  {
    id: "t3-1", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Pagi yang hidup di desa", direction: "id-en",
    contextId: "Paragraf pembuka artikel tentang kehidupan desa untuk pembaca asing.",
    briefId: "Jaga gambarannya: petani, anak sekolah, dan pasar kecil tetap utuh urutannya.",
    source: "Setiap pagi, desa kami terasa hidup. Para petani berangkat ke sawah sebelum matahari terbit, sementara anak-anak berjalan ke sekolah sambil bercanda. Di pasar kecil dekat balai desa, ibu-ibu menjual sayur segar dari kebun mereka sendiri.",
    reference: "Every morning, our village comes alive. The farmers head to the rice fields before sunrise, while the children walk to school, joking with each other. At the small market near the village hall, women sell fresh vegetables from their own gardens.",
    example: {
      source: "Setiap sore, alun-alun terasa ramai oleh anak-anak yang bermain.",
      translation: "Every afternoon, the town square comes alive with children playing.",
      whyId: "Terasa hidup/ramai oleh kegiatan = comes alive with ...; lebih hidup daripada feels alive secara harfiah.",
    },
    units: [
      u("setiap pagi desa kami terasa hidup", "every morning", "our village comes alive", "village feels alive", "village is alive"),
      u("petani berangkat ke sawah", "farmers head to the rice fields", "farmers go to the rice fields", "farmers leave for the fields", "farmers go to the fields"),
      u("sebelum matahari terbit", "before sunrise", "before the sun rises", "before dawn"),
      u("anak-anak berjalan ke sekolah sambil bercanda", "children walk to school", "joking", "laughing and joking"),
      u("pasar kecil dekat balai desa", "small market near the village hall", "small market by the village hall"),
      u("ibu-ibu menjual sayur segar", "women sell fresh vegetables", "mothers sell fresh vegetables"),
      u("dari kebun mereka sendiri", "from their own gardens", "from their gardens"),
    ],
    keep: [],
    traps: [
      trap("comes alive", "Terasa hidup untuk tempat yang mulai ramai = comes alive.", "feels life", "village is life"),
      trap("rice fields", "Sawah = rice fields/paddies; field saja bisa berarti lapangan.", "go to the rice", "to the paddy alone"),
    ],
    choices: [
      ch("while", "Sementara untuk dua kejadian bersamaan = while; meanwhile untuk penanda paragraf."),
      ch("village hall", "Balai desa = village hall; istilah gedung pertemuan warga yang dikenal pembaca asing."),
    ],
    review: [rv("comes alive", "terasa hidup"), rv("before sunrise", "sebelum matahari terbit")],
    minutes: 6,
  },
  {
    id: "t3-2", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Belajar bahasa seperti menanam pohon", direction: "en-id",
    contextId: "Paragraf motivasi untuk pelajar bahasa; metaforanya harus tetap terasa.",
    briefId: "Pohon, akar, dan menyiram adalah gambarannya; jangan ganti jadi penjelasan datar.",
    source: "Learning a language is like planting a tree. At first, nothing seems to happen, but under the ground the roots are growing. If you water it a little every day, one morning you will wake up and find it taller than you.",
    reference: "Belajar bahasa itu seperti menanam pohon. Awalnya, sepertinya tidak terjadi apa-apa, tetapi di bawah tanah akarnya sedang tumbuh. Jika kamu menyiramnya sedikit setiap hari, suatu pagi kamu akan bangun dan mendapati pohon itu lebih tinggi darimu.",
    example: {
      source: "Trust is like a glass: once broken, it is hard to fix.",
      translation: "Kepercayaan itu seperti kaca: sekali pecah, sulit diperbaiki.",
      whyId: "Metafora diterjemahkan gambarannya dulu; once broken = sekali pecah, ringkas dan tetap kuat.",
    },
    units: [
      u("belajar bahasa seperti menanam pohon", "belajar bahasa", "menanam pohon"),
      u("awalnya sepertinya tidak terjadi apa-apa", "awalnya", "tidak terjadi apa-apa", "sepertinya tidak ada"),
      u("di bawah tanah akarnya tumbuh", "di bawah tanah", "akarnya", "sedang tumbuh"),
      u("menyiramnya sedikit setiap hari", "menyiram", "setiap hari"),
      u("suatu pagi bangun dan mendapati lebih tinggi darimu", "suatu pagi", "lebih tinggi darimu", "lebih tinggi dari kamu", "lebih tinggi darimu"),
    ],
    keep: [],
    traps: [
      trap("sepertinya tidak terjadi apa-apa", "Nothing seems to happen = sepertinya tidak ada yang terjadi; seems menunjukkan kesan, bukan kepastian.", "tidak ada yang tampak terjadi", "tidak ada kelihatannya"),
    ],
    choices: [
      ch("seems", "Seems = sepertinya/tampaknya; menjaga kesan awal yang menipu."),
      ch("roots", "Akar = roots; juga dipakai kiasan untuk dasar yang kuat."),
    ],
    review: [rv("nothing seems to happen", "sepertinya tidak terjadi apa-apa"), rv("a little every day", "sedikit setiap hari")],
    minutes: 6,
  },
  {
    id: "t3-3", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Berani bicara pertama kali", direction: "id-en",
    contextId: "Cerita pengalaman pribadi untuk blog belajar bahasa.",
    briefId: "Dulu dan sejak hari itu menandai perubahan; jaga urutan ceritanya.",
    source: "Dulu saya takut berbicara bahasa Inggris karena takut ditertawakan. Suatu hari, seorang turis bertanya arah kepada saya. Dengan gugup saya menjawab sebisanya, dan ternyata dia mengerti. Sejak hari itu, saya berani latihan setiap hari.",
    reference: "I used to be afraid of speaking English because I was afraid of being laughed at. One day, a tourist asked me for directions. Nervously, I answered as best I could, and to my surprise, he understood. Since that day, I have dared to practice every day.",
    example: {
      source: "Dulu saya tidak berani berenang di laut.",
      translation: "I used to be afraid of swimming in the sea.",
      whyId: "Dulu ... sekarang berubah = used to; afraid of + -ing untuk takut melakukan sesuatu.",
    },
    units: [
      u("dulu saya takut berbicara bahasa Inggris", "used to be afraid of speaking english", "was afraid of speaking english", "afraid to speak english"),
      u("takut ditertawakan", "being laughed at", "people laughing at me", "being laughed"),
      u("suatu hari turis bertanya arah", "one day", "tourist asked me for directions", "tourist asked me the way", "tourist asked for directions"),
      u("dengan gugup menjawab sebisanya", "nervously", "as best i could", "as well as i could"),
      u("ternyata dia mengerti", "he understood", "she understood", "understood me"),
      u("sejak hari itu berani latihan setiap hari", "since that day", "practice every day", "practise every day"),
    ],
    keep: [],
    traps: [
      trap("being laughed at", "Ditertawakan = being laughed at; at wajib ada sesudah laugh untuk ejekan.", "afraid laughed", "afraid to be laugh"),
    ],
    choices: [
      ch("used to", "Kebiasaan/keadaan dulu yang sudah berubah = used to + verb 1."),
      ch("as best I could", "Sebisanya = as best I could; frasa tetap untuk usaha maksimal saat itu."),
    ],
    review: [rv("being laughed at", "ditertawakan"), rv("since that day", "sejak hari itu")],
    minutes: 6,
  },
  {
    id: "t3-4", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Jembatan tua penghubung desa", direction: "en-id",
    contextId: "Paragraf artikel lokal tentang jembatan bersejarah.",
    briefId: "Angka lima puluh tahun dan makna jembatan bagi warga wajib utuh.",
    source: "The old bridge was built more than fifty years ago. Although it looks simple, it connects two villages and carries hundreds of people every day. For the villagers, it is not just wood and steel; it is part of their history.",
    reference: "Jembatan tua itu dibangun lebih dari lima puluh tahun yang lalu. Meskipun terlihat sederhana, jembatan itu menghubungkan dua desa dan dilalui ratusan orang setiap hari. Bagi warga desa, jembatan itu bukan sekadar kayu dan baja; ia adalah bagian dari sejarah mereka.",
    example: {
      source: "The old house was built a hundred years ago.",
      translation: "Rumah tua itu dibangun seratus tahun yang lalu.",
      whyId: "Was built = dibangun (pasif masa lalu); years ago = tahun yang lalu.",
    },
    units: [
      u("jembatan tua dibangun", "jembatan tua", "dibangun"),
      u("lebih dari lima puluh tahun lalu", "lebih dari lima puluh tahun", "lebih dari 50 tahun"),
      u("meskipun terlihat sederhana", "meskipun terlihat sederhana", "walaupun tampak sederhana", "meski terlihat sederhana"),
      u("menghubungkan dua desa", "menghubungkan dua desa"),
      u("ratusan orang setiap hari", "ratusan orang", "setiap hari"),
      u("bukan sekadar kayu dan baja", "bukan sekadar kayu dan baja", "bukan hanya kayu dan baja"),
      u("bagian dari sejarah mereka", "bagian dari sejarah mereka", "bagian sejarah mereka"),
    ],
    keep: [k("lima puluh tahun", "lima puluh", "50")],
    traps: [
      trap("dilalui ratusan orang", "Carries people untuk jembatan = dilalui/dipakai menyeberang, bukan membawa orang seperti menggendong.", "membawa ratusan orang", "mengangkut ratusan orang"),
    ],
    choices: [
      ch("although", "Meskipun di awal kalimat = although; though lebih santai dan bisa di akhir."),
      ch("not just", "Bukan sekadar = not just; pola not just X, it is Y menjaga penekanannya."),
    ],
    review: [rv("more than fifty years ago", "lebih dari lima puluh tahun yang lalu"), rv("part of their history", "bagian dari sejarah mereka")],
    minutes: 6,
  },
  {
    id: "t3-5", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Sedikit setiap hari lebih efektif", direction: "id-en",
    contextId: "Paragraf pendapat untuk artikel tips belajar.",
    briefId: "Perbandingan dan melainkan adalah kunci argumennya.",
    source: "Menurut saya, belajar sedikit setiap hari lebih efektif daripada belajar lama sekali seminggu. Otak kita mengingat lebih baik ketika materi diulang dalam jarak yang teratur. Kuncinya bukan lama belajar, melainkan konsistensi.",
    reference: "In my opinion, studying a little every day is more effective than studying for a long time once a week. Our brains remember better when material is repeated at regular intervals. The key is not how long you study, but consistency.",
    example: {
      source: "Kuncinya bukan cepat, melainkan tepat.",
      translation: "The key is not speed, but accuracy.",
      whyId: "Bukan X, melainkan Y = not X, but Y; pasangan tetap untuk koreksi penekanan.",
    },
    units: [
      u("menurut saya", "in my opinion", "i think", "in my view"),
      u("belajar sedikit setiap hari", "studying a little every day", "learning a little every day", "study a little every day"),
      u("lebih efektif daripada", "more effective than"),
      u("belajar lama sekali seminggu", "once a week", "for a long time once a week", "long study session once a week"),
      u("otak mengingat lebih baik", "brains remember better", "brain remembers better", "remember better"),
      u("materi diulang dalam jarak teratur", "repeated at regular intervals", "reviewed at regular intervals", "repeated regularly"),
      u("kuncinya bukan lama, melainkan konsistensi", "the key is not", "but consistency", "rather consistency"),
    ],
    keep: [],
    traps: [
      trap("more effective than", "Perbandingan memakai than (daripada), bukan then (lalu).", "more effective then", "more effectiver"),
    ],
    choices: [
      ch("at regular intervals", "Dalam jarak yang teratur = at regular intervals; istilah ulangan berjeda."),
      ch("consistency", "Konsistensi dipertahankan sebagai kata benda penutup agar sejajar dengan how long."),
    ],
    review: [rv("more effective than", "lebih efektif daripada"), rv("at regular intervals", "dalam jarak yang teratur")],
    minutes: 6,
  },
  {
    id: "t3-6", stage: 3, level: "B1", genre: "paragraf",
    titleId: "Anak-anak bermain genangan", direction: "en-id",
    contextId: "Paragraf cerita pendek bernada hangat.",
    briefId: "Jaga urutan kejadian dan ingatan ibunya di akhir.",
    source: "When the rain finally stopped, the children ran outside to play in the puddles. Their mother watched from the door, smiling, because she remembered doing exactly the same thing when she was their age.",
    reference: "Ketika hujan akhirnya berhenti, anak-anak berlari keluar untuk bermain di genangan air. Ibu mereka menonton dari pintu sambil tersenyum, karena ia ingat pernah melakukan hal yang persis sama ketika seusia mereka.",
    example: {
      source: "She watched the children from the window, smiling.",
      translation: "Ia menonton anak-anak dari jendela sambil tersenyum.",
      whyId: "Watched ..., smiling = menonton sambil tersenyum; -ing di akhir jadi sambil dalam Indonesia.",
    },
    units: [
      u("ketika hujan akhirnya berhenti", "hujan akhirnya berhenti", "hujan pun berhenti"),
      u("anak-anak berlari keluar", "anak-anak berlari keluar", "anak-anak lari keluar"),
      u("bermain di genangan air", "genangan air", "genangan"),
      u("ibu menonton dari pintu sambil tersenyum", "dari pintu", "sambil tersenyum"),
      u("ingat pernah melakukan hal yang persis sama", "persis sama", "hal yang sama"),
      u("ketika seusia mereka", "seusia mereka", "seumur mereka", "pada usia mereka"),
    ],
    keep: [],
    traps: [
      trap("genangan air", "Puddles = genangan air kecil sesudah hujan, bukan kolam.", "kolam kecil", "di kolam"),
    ],
    choices: [
      ch("finally", "Akhirnya sesudah menunggu = finally; at last mirip tetapi lebih dramatis."),
      ch("exactly the same thing", "Persis sama = exactly the same; exactly memperkuat samanya."),
    ],
    review: [rv("play in the puddles", "bermain di genangan air"), rv("exactly the same thing", "hal yang persis sama")],
    minutes: 6,
  },

  // ================= TAHAP 4 · EMAIL & KERJA (B1-B2) =================
  {
    id: "t4-1", stage: 4, level: "B2", genre: "email",
    titleId: "Email lamaran kerja", direction: "id-en",
    contextId: "Email lamaran resmi ke bagian HRD perusahaan asing.",
    briefId: "Salam dan penutup email Inggris punya baku sendiri; nama dan pengalaman wajib tepat.",
    source: "Yth. Bapak/Ibu HRD, saya menulis untuk melamar posisi staf administrasi yang diiklankan di situs perusahaan Anda. Saya memiliki pengalaman dua tahun dan terbiasa bekerja dengan tenggat waktu. Saya berharap dapat berdiskusi lebih lanjut dalam wawancara. Hormat saya, Andi Pratama",
    reference: "Dear Hiring Manager, I am writing to apply for the administrative staff position advertised on your company website. I have two years of experience and am used to working to deadlines. I hope to discuss this further in an interview. Sincerely, Andi Pratama",
    example: {
      source: "Yth. Bapak/Ibu, saya menulis untuk menanyakan lowongan guru.",
      translation: "Dear Sir or Madam, I am writing to ask about the teaching vacancy.",
      whyId: "Yth. Bapak/Ibu tanpa nama = Dear Sir or Madam; I am writing to ... pembuka baku email resmi.",
    },
    units: [
      u("salam hormat untuk HRD", "dear hiring manager", "dear sir or madam", "dear human resources"),
      u("melamar posisi staf administrasi", "apply for the administrative staff position", "apply for the position of administrative staff", "applying for the administrative staff position"),
      u("diiklankan di situs perusahaan", "advertised on your company website", "advertised on your website", "posted on your company website"),
      u("pengalaman dua tahun", "two years of experience", "two years' experience", "2 years of experience"),
      u("terbiasa bekerja dengan tenggat waktu", "used to working to deadlines", "used to working with deadlines", "accustomed to deadlines", "work to deadlines"),
      u("berharap berdiskusi lebih lanjut dalam wawancara", "discuss this further in an interview", "discuss further in an interview", "talk further in an interview"),
      u("penutup hormat", "sincerely", "yours faithfully", "kind regards", "best regards"),
    ],
    keep: [k("nama Andi Pratama", "andi pratama")],
    traps: [
      trap("Dear Hiring Manager", "HRD tidak diterjemahkan Dear Mr/Mrs HRD; baku Inggrisnya Dear Hiring Manager atau Dear Sir or Madam.", "dear mr/mrs hrd", "dear hrd", "honorable hrd"),
    ],
    choices: [
      ch("advertised", "Diiklankan untuk lowongan = advertised; announced untuk pengumuman umum."),
      ch("working to deadlines", "Bekerja mengejar tenggat = work to deadlines, frasa kerja yang baku."),
    ],
    review: [rv("I am writing to apply for", "saya menulis untuk melamar"), rv("working to deadlines", "bekerja dengan tenggat waktu")],
    minutes: 7,
  },
  {
    id: "t4-2", stage: 4, level: "B1", genre: "email",
    titleId: "Email perubahan jadwal rapat", direction: "en-id",
    contextId: "Email atasan ke seluruh tim; terjemahkan untuk anggota tim Indonesia.",
    briefId: "Hari dan jam rapat wajib tepat; kindly bukan dengan baik hati.",
    source: "Dear team, please note that the meeting scheduled for Thursday has been moved to Friday at 10 a.m. Kindly prepare your reports before the meeting. Thank you for your cooperation.",
    reference: "Tim yang terhormat, mohon diperhatikan bahwa rapat yang dijadwalkan hari Kamis dipindahkan ke hari Jumat pukul 10 pagi. Mohon siapkan laporan Anda sebelum rapat. Terima kasih atas kerja samanya.",
    example: {
      source: "Please note that the office will close early today.",
      translation: "Mohon diperhatikan bahwa kantor akan tutup lebih awal hari ini.",
      whyId: "Please note that ... = mohon diperhatikan bahwa ...; penanda informasi penting di email.",
    },
    units: [
      u("mohon diperhatikan", "mohon diperhatikan", "harap diperhatikan", "perlu diketahui"),
      u("rapat dijadwalkan hari Kamis", "rapat", "hari kamis"),
      u("dipindahkan ke hari Jumat", "dipindahkan ke hari jumat", "digeser ke hari jumat", "dipindah ke jumat"),
      u("mohon siapkan laporan sebelum rapat", "siapkan laporan", "sebelum rapat"),
      u("terima kasih atas kerja samanya", "terima kasih atas kerja sama", "terima kasih atas kerja samanya", "terima kasih atas kerjasamanya"),
    ],
    keep: [k("hari Kamis", "kamis"), k("hari Jumat", "jumat"), k("pukul 10", "10", "sepuluh")],
    traps: [
      trap("mohon siapkan", "Kindly di email = mohon (sopan), bukan dengan baik hati.", "dengan baik hati siapkan", "dengan ramah siapkan"),
    ],
    choices: [
      ch("has been moved", "Dipindahkan (sudah diputuskan) = has been moved; pasif menjaga nada resmi."),
      ch("cooperation", "Kerja sama dalam email resmi = cooperation; teamwork untuk semangat tim."),
    ],
    review: [rv("please note that", "mohon diperhatikan bahwa"), rv("thank you for your cooperation", "terima kasih atas kerja samanya")],
    minutes: 6,
  },
  {
    id: "t4-3", stage: 4, level: "B1", genre: "email",
    titleId: "Email keluhan pesanan rusak", direction: "id-en",
    contextId: "Email keluhan sopan ke layanan pelanggan toko luar negeri.",
    briefId: "Sopan tetapi tegas; nomor pesanan wajib persis, pilihan penggantian atau dana kembali utuh.",
    source: "Selamat pagi, saya ingin menyampaikan keluhan mengenai pesanan saya yang tiba dalam keadaan rusak. Nomor pesanan saya 12345. Mohon bantuan untuk proses penggantian atau pengembalian dana. Terima kasih.",
    reference: "Good morning, I would like to raise a complaint about my order, which arrived damaged. My order number is 12345. Please help me with a replacement or a refund. Thank you.",
    example: {
      source: "Saya ingin menyampaikan keluhan mengenai layanan kemarin.",
      translation: "I would like to raise a complaint about yesterday's service.",
      whyId: "Menyampaikan keluhan = raise a complaint; I would like to menjaga nada sopan.",
    },
    units: [
      u("selamat pagi", "good morning"),
      u("menyampaikan keluhan mengenai pesanan", "complaint about my order", "complain about my order", "raise a complaint"),
      u("tiba dalam keadaan rusak", "arrived damaged", "arrived in a damaged condition", "was damaged when it arrived"),
      u("nomor pesanan saya", "my order number is", "order number:"),
      u("mohon bantuan penggantian atau pengembalian dana", "replacement or a refund", "replacement or refund"),
    ],
    keep: [k("nomor pesanan 12345", "12345")],
    traps: [
      trap("a refund", "Pengembalian dana = refund; return money terdengar seperti mengembalikan uang pinjaman.", "return my money", "money back process"),
    ],
    choices: [
      ch("replacement", "Penggantian barang = replacement; exchange untuk tukar ukuran/warna."),
      ch("arrived damaged", "Tiba dalam keadaan rusak diringkas arrived damaged; ringkas dan baku."),
    ],
    review: [rv("raise a complaint", "menyampaikan keluhan"), rv("a replacement or a refund", "penggantian atau pengembalian dana")],
    minutes: 6,
  },
  {
    id: "t4-4", stage: 4, level: "B1", genre: "email",
    titleId: "Undangan acara tahunan", direction: "en-id",
    contextId: "Undangan resmi komunitas; tanggal konfirmasi wajib tepat.",
    briefId: "Pleased to invite dan confirm attendance adalah frasa baku undangan.",
    source: "We are pleased to invite you to our annual gathering on Saturday, June 14, at the community hall. Please confirm your attendance by June 7 so we can prepare the seats and meals.",
    reference: "Dengan senang hati kami mengundang Anda ke acara tahunan kami pada hari Sabtu, 14 Juni, di balai warga. Mohon konfirmasi kehadiran Anda paling lambat 7 Juni agar kami dapat menyiapkan tempat duduk dan hidangan.",
    example: {
      source: "Please confirm your attendance by Monday.",
      translation: "Mohon konfirmasi kehadiran Anda paling lambat hari Senin.",
      whyId: "By + tanggal = paling lambat tanggal itu; bukan pada tanggal itu saja.",
    },
    units: [
      u("dengan senang hati mengundang Anda", "dengan senang hati", "mengundang anda", "mengundang bapak", "mengundang ibu"),
      u("acara tahunan", "acara tahunan", "pertemuan tahunan", "gathering tahunan"),
      u("di balai warga", "balai warga", "aula komunitas", "balai komunitas"),
      u("konfirmasi kehadiran paling lambat", "konfirmasi kehadiran", "paling lambat"),
      u("menyiapkan tempat duduk dan hidangan", "tempat duduk", "hidangan", "makanan"),
    ],
    keep: [k("Sabtu 14 Juni", "14"), k("7 Juni", "7 juni", "7")],
    traps: [
      trap("paling lambat 7 Juni", "By June 7 = selambat-lambatnya 7 Juni; menghilangkan by mengubah tenggat jadi tanggal acara.", "pada 7 juni agar", "tanggal 7 juni supaya"),
    ],
    choices: [
      ch("annual gathering", "Acara/pertemuan tahunan = annual gathering; annual selalu sebelum kata benda."),
      ch("community hall", "Balai warga = community hall; istilah gedung komunitas yang baku."),
    ],
    review: [rv("confirm your attendance", "konfirmasi kehadiran Anda"), rv("we are pleased to invite you", "dengan senang hati kami mengundang Anda")],
    minutes: 6,
  },
  {
    id: "t4-5", stage: 4, level: "B2", genre: "email",
    titleId: "Email tindak lanjut proposal", direction: "id-en",
    contextId: "Email tindak lanjut sesudah rapat dengan klien asing.",
    briefId: "Terlampir dan masukan punya frasa baku; tenggat akhir minggu wajib utuh.",
    source: "Terima kasih atas pertemuan kemarin. Sesuai diskusi kita, saya lampirkan proposal yang sudah diperbarui. Mohon masukan Anda sebelum akhir minggu ini agar kami bisa segera melanjutkan ke tahap berikutnya.",
    reference: "Thank you for yesterday's meeting. As discussed, I have attached the updated proposal. Please share your feedback before the end of this week so we can move on to the next stage soon.",
    example: {
      source: "Sesuai permintaan Anda, saya lampirkan daftar harganya.",
      translation: "As requested, I have attached the price list.",
      whyId: "Sesuai ... diringkas As ...; I have attached = saya lampirkan (sudah terlampir sekarang).",
    },
    units: [
      u("terima kasih atas pertemuan kemarin", "thank you for yesterday's meeting", "thank you for the meeting yesterday"),
      u("sesuai diskusi kita", "as discussed", "as we discussed"),
      u("saya lampirkan proposal yang diperbarui", "attached the updated proposal", "attach the updated proposal", "attached the revised proposal"),
      u("mohon masukan Anda", "your feedback", "share your feedback", "send your feedback"),
      u("sebelum akhir minggu ini", "before the end of this week", "by the end of this week"),
      u("melanjutkan ke tahap berikutnya", "move on to the next stage", "proceed to the next stage", "move to the next step"),
    ],
    keep: [],
    traps: [
      trap("your feedback", "Masukan untuk dokumen = feedback; input bisa, tetapi feedback baku untuk tanggapan proposal.", "your inputting", "please input"),
    ],
    choices: [
      ch("as discussed", "Sesuai diskusi kita = as discussed; ringkasan baku email tindak lanjut."),
      ch("updated proposal", "Proposal yang sudah diperbarui = updated/revised proposal; updated lebih umum."),
    ],
    review: [rv("as discussed", "sesuai diskusi kita"), rv("I have attached", "saya lampirkan")],
    minutes: 6,
  },
  {
    id: "t4-6", stage: 4, level: "B2", genre: "email",
    titleId: "Email penolakan yang sopan", direction: "en-id",
    contextId: "Email penolakan lamaran program; nada harus tetap menghargai pelamar.",
    briefId: "Unfortunately dan at this time melembutkan penolakan; jangan buat terdengar kasar.",
    source: "Thank you for your interest in our program. Unfortunately, we are unable to accept your application at this time. We encourage you to apply again next year and wish you every success.",
    reference: "Terima kasih atas minat Anda pada program kami. Sayangnya, kami belum dapat menerima lamaran Anda untuk saat ini. Kami mendorong Anda untuk melamar lagi tahun depan dan mendoakan kesuksesan Anda.",
    example: {
      source: "Unfortunately, the class is already full.",
      translation: "Sayangnya, kelasnya sudah penuh.",
      whyId: "Unfortunately di awal kalimat = sayangnya; penanda kabar buruk yang sopan.",
    },
    units: [
      u("terima kasih atas minat Anda", "terima kasih atas minat", "terima kasih atas ketertarikan"),
      u("sayangnya belum dapat menerima lamaran", "sayangnya", "belum dapat menerima", "tidak dapat menerima lamaran"),
      u("untuk saat ini", "untuk saat ini", "pada saat ini", "saat ini"),
      u("mendorong melamar lagi tahun depan", "melamar lagi tahun depan", "mendaftar lagi tahun depan"),
      u("mendoakan kesuksesan Anda", "kesuksesan anda", "sukses selalu", "semoga sukses"),
    ],
    keep: [],
    traps: [
      trap("sayangnya", "Unfortunately = sayangnya; tidak beruntung adalah nasib orang, bukan penanda kabar buruk.", "tidak beruntung", "dengan tidak beruntung"),
    ],
    choices: [
      ch("at this time", "Untuk saat ini melembutkan penolakan: bukan selamanya, hanya sekarang."),
      ch("wish you every success", "Mendoakan kesuksesan = wish you every success; penutup hangat email penolakan."),
    ],
    review: [rv("at this time", "untuk saat ini"), rv("apply again next year", "melamar lagi tahun depan")],
    minutes: 6,
  },

  // ================= TAHAP 5 · IDIOM & MAKNA TERSIRAT (B2) =================
  {
    id: "t5-1", stage: 5, level: "B2", genre: "idiom",
    titleId: "Penyemangat sebelum presentasi", direction: "en-id",
    contextId: "Pesan penyemangat dari teman sebelum kamu presentasi.",
    briefId: "Ada idiom penyemangat di akhir; terjemahkan maksudnya, bukan kakinya.",
    source: "Don't worry about the presentation tomorrow. You've prepared well, so just break a leg!",
    reference: "Jangan khawatir soal presentasi besok. Kamu sudah mempersiapkan diri dengan baik, jadi semoga sukses!",
    example: {
      source: "Good luck with the exam — fingers crossed!",
      translation: "Semoga berhasil ujiannya — semoga beruntung!",
      whyId: "Fingers crossed idiom harapan baik; diterjemahkan maksudnya, bukan jari disilangkan.",
    },
    units: [
      u("jangan khawatir soal presentasi besok", "jangan khawatir", "presentasi besok"),
      u("sudah mempersiapkan diri dengan baik", "mempersiapkan diri dengan baik", "sudah siap dengan baik", "persiapanmu sudah baik", "sudah berlatih dengan baik"),
      u("semoga sukses", "semoga sukses", "semoga berhasil", "sukses ya", "semangat"),
    ],
    keep: [],
    traps: [
      trap("semoga sukses", "Break a leg idiom penyemangat pertunjukan/presentasi; patahkan kaki adalah terjemahan harfiah yang berbahaya maknanya.", "patahkan kaki", "patah kaki", "mematahkan kaki"),
    ],
    choices: [
      ch("break a leg", "Idiom dari dunia teater: mendoakan sukses justru dengan kata yang terdengar buruk."),
      ch("you've prepared well", "Sudah mempersiapkan diri = you've prepared; present perfect untuk persiapan yang selesai."),
    ],
    review: [rv("break a leg", "semoga sukses (penyemangat)"), rv("don't worry about", "jangan khawatir soal")],
    minutes: 4,
  },
  {
    id: "t5-2", stage: 5, level: "B2", genre: "idiom",
    titleId: "Tetangga yang ringan tangan", direction: "id-en",
    contextId: "Kamu menceritakan sifat tetanggamu kepada teman asing.",
    briefId: "Ringan tangan di sini ditentukan konteks sesudahnya; baca kalimat kedua sebelum memilih.",
    source: "Dia memang ringan tangan; setiap ada tetangga kesusahan, dia yang pertama datang membantu.",
    reference: "She is always ready to help; whenever a neighbour is in trouble, she is the first to come and help.",
    example: {
      source: "Dia besar kepala sejak naik jabatan.",
      translation: "He has become arrogant since his promotion.",
      whyId: "Besar kepala idiom sifat sombong; diterjemahkan sifatnya, bukan ukuran kepalanya.",
    },
    units: [
      u("selalu siap membantu", "always ready to help", "always willing to help", "very helpful", "always helps others"),
      u("setiap ada tetangga kesusahan", "whenever a neighbour is in trouble", "whenever a neighbor is in trouble", "when a neighbour has trouble", "when a neighbor is in difficulty"),
      u("dia yang pertama datang membantu", "the first to come and help", "the first to help", "first to arrive and help"),
    ],
    keep: [],
    traps: [
      trap("always ready to help", "Ringan tangan dalam konteks membantu = suka menolong; light hand tidak berarti apa-apa bagi pembaca Inggris.", "light hand", "light-handed", "her hand is light"),
    ],
    choices: [
      ch("ringan tangan", "Idiom ini bisa berarti suka menolong atau suka memukul; konteks tetangga kesusahan menentukan artinya menolong."),
      ch("whenever", "Setiap ada ... = whenever; menunjukkan kejadian berulang."),
    ],
    review: [rv("always ready to help", "selalu siap membantu"), rv("in trouble", "kesusahan")],
    minutes: 4,
  },
  {
    id: "t5-3", stage: 5, level: "B2", genre: "idiom",
    titleId: "Manajer baru langsung tancap gas", direction: "en-id",
    contextId: "Paragraf berita perusahaan tentang manajer baru.",
    briefId: "Ada idiom kecepatan kerja dan masalah lama; keduanya jangan harfiah.",
    source: "The new manager hit the ground running: in her first week she had already met every client and fixed two long-standing problems.",
    reference: "Manajer baru itu langsung tancap gas: pada minggu pertamanya ia sudah bertemu semua klien dan menyelesaikan dua masalah yang sudah lama ada.",
    example: {
      source: "She hit the ground running in her new job.",
      translation: "Ia langsung bekerja efektif sejak hari pertama di pekerjaan barunya.",
      whyId: "Hit the ground running = langsung bekerja dengan efektif tanpa masa penyesuaian panjang.",
    },
    units: [
      u("manajer baru langsung tancap gas", "manajer baru", "langsung tancap gas", "langsung bekerja efektif", "langsung bergerak cepat"),
      u("minggu pertamanya sudah bertemu semua klien", "minggu pertama", "semua klien"),
      u("menyelesaikan dua masalah lama", "dua masalah", "sudah lama", "masalah lama"),
    ],
    keep: [k("dua masalah", "dua", "2")],
    traps: [
      trap("langsung tancap gas", "Hit the ground running bukan memukul tanah sambil berlari; maksudnya langsung efektif bekerja.", "memukul tanah", "menabrak tanah", "berlari di tanah"),
    ],
    choices: [
      ch("hit the ground running", "Idiom kerja: mulai dengan cepat dan efektif, seperti pelari yang sudah berlari saat menyentuh tanah."),
      ch("long-standing", "Sudah lama ada/berlangsung = long-standing; untuk masalah, tradisi, dan hubungan."),
    ],
    review: [rv("hit the ground running", "langsung tancap gas"), rv("long-standing problems", "masalah yang sudah lama ada")],
    minutes: 5,
  },
  {
    id: "t5-4", stage: 5, level: "B2", genre: "idiom",
    titleId: "Jangan ambil hati", direction: "id-en",
    contextId: "Kamu menenangkan teman yang tersinggung oleh kata-kata seseorang.",
    briefId: "Ambil hati dan banyak pikiran keduanya idiom; cari padanan Inggrisnya.",
    source: "Jangan ambil hati kata-katanya; dia sedang banyak pikiran karena ayahnya sakit.",
    reference: "Don't take his words to heart; he has a lot on his mind because his father is ill.",
    example: {
      source: "Jangan masukkan ke hati candaan itu.",
      translation: "Don't take that joke to heart.",
      whyId: "Ambil/masukkan ke hati = take to heart; padanan idiomnya kebetulan sama gambarannya.",
    },
    units: [
      u("jangan ambil hati kata-katanya", "don't take his words to heart", "do not take his words to heart", "don't take it to heart", "don't take her words to heart"),
      u("dia sedang banyak pikiran", "a lot on his mind", "a lot on her mind", "much on his mind"),
      u("karena ayahnya sakit", "because his father is ill", "because her father is ill", "because his father is sick"),
    ],
    keep: [],
    traps: [
      trap("take to heart", "Ambil hati = take to heart; take heart saja berarti berbesar hati, makna berlawanan.", "don't take heart", "don't take his words into heart"),
    ],
    choices: [
      ch("a lot on his mind", "Banyak pikiran = a lot on one's mind; pikiran digambarkan sebagai beban di kepala."),
      ch("ill / sick", "Sakit untuk orang = ill (resmi) atau sick (umum); keduanya benar di sini."),
    ],
    review: [rv("take to heart", "ambil hati"), rv("a lot on his mind", "banyak pikiran")],
    minutes: 4,
  },
  {
    id: "t5-5", stage: 5, level: "B2", genre: "idiom",
    titleId: "Maksud tersirat soal jendela", direction: "en-id",
    contextId: "Kutipan cerita: Ana berkata halus, tetapi maksud sebenarnya harus terasa oleh pembaca Indonesia.",
    briefId: "Terjemahkan kata-katanya dan sampaikan maksud tersiratnya secara wajar di akhir.",
    source: "\"It's getting a bit chilly in here, isn't it?\" said Ana, glancing at the open window.",
    reference: "\"Di sini mulai agak dingin, ya?\" kata Ana sambil melirik jendela yang terbuka — maksudnya, ia berharap jendelanya ditutup.",
    example: {
      source: "\"It's quite late, isn't it?\" he said, looking at the door.",
      translation: "\"Sudah cukup malam, ya?\" katanya sambil memandang pintu — maksudnya, ia ingin pulang.",
      whyId: "Kata-kata halus sering menyimpan permintaan tersirat; penerjemah menyampaikannya agar pembaca tidak kehilangan maksud.",
    },
    units: [
      u("di sini mulai agak dingin ya", "agak dingin", "mulai dingin", "dingin ya"),
      u("kata Ana sambil melirik jendela terbuka", "kata ana", "melirik jendela", "jendela yang terbuka"),
      u("maksud tersirat berharap jendela ditutup", "jendelanya ditutup", "jendela ditutup", "menutup jendela", "jendelanya ditutupkan"),
    ],
    keep: [k("nama Ana", "ana")],
    traps: [
      trap("agak dingin", "Chilly = agak dingin sampai menusuk; chili adalah cabai, ejaan mirip makna jauh.", "cabai", "pedas di sini"),
    ],
    choices: [
      ch("chilly", "Agak dingin yang tidak nyaman = chilly; cold lebih umum dan lebih kuat."),
      ch("isn't it?", "Ya? di akhir kalimat mengajak setuju = isn't it?; tag question menjaga kehalusannya."),
    ],
    review: [rv("a bit chilly", "agak dingin"), rv("glancing at", "melirik ke")],
    minutes: 5,
  },
  {
    id: "t5-6", stage: 5, level: "B2", genre: "idiom",
    titleId: "Sudah jatuh tertimpa tangga", direction: "id-en",
    contextId: "Kamu menceritakan hari sial seseorang kepada teman asing.",
    briefId: "Peribahasa Indonesia ini punya padanan peribahasa Inggris; jangan terjemahkan tangganya.",
    source: "Sudah jatuh tertimpa tangga: motornya rusak, lalu dompetnya hilang di hari yang sama.",
    reference: "It never rains but it pours: his motorcycle broke down, and then he lost his wallet on the same day.",
    example: {
      source: "Sambil menyelam minum air: dia belajar sambil bekerja.",
      translation: "He kills two birds with one stone: he studies while working.",
      whyId: "Peribahasa diterjemahkan dengan peribahasa padanan, bukan gambar harfiahnya.",
    },
    units: [
      u("peribahasa kesialan beruntun", "it never rains but it pours", "when it rains, it pours", "bad luck comes in waves", "one misfortune after another"),
      u("motornya rusak", "motorcycle broke down", "motorbike broke down", "motorcycle was broken"),
      u("dompetnya hilang di hari yang sama", "lost his wallet", "on the same day"),
    ],
    keep: [],
    traps: [
      trap("it never rains but it pours", "Sudah jatuh tertimpa tangga padanannya peribahasa hujan deras; ladder harfiah membingungkan pembaca Inggris.", "hit by a ladder", "fell and a ladder", "stairs fell on him"),
    ],
    choices: [
      ch("broke down", "Kendaraan rusak/mogok = broke down; broken saja untuk benda yang patah."),
      ch("pours", "Hujan sangat deras = pours; gambaran kesialan datang sekaligus."),
    ],
    review: [rv("it never rains but it pours", "sudah jatuh tertimpa tangga"), rv("broke down", "rusak/mogok (kendaraan)")],
    minutes: 5,
  },

  // ================= TAHAP 6 · ARTIKEL & PROFESIONAL (B2-C1) =================
  {
    id: "t6-1", stage: 6, level: "B2", genre: "artikel",
    titleId: "AI membantu usaha kecil", direction: "en-id",
    contextId: "Paragraf artikel teknologi untuk pembaca umum Indonesia.",
    briefId: "Jaga argumennya: AI membantu, bukan menggantikan kehangatan manusia.",
    source: "Artificial intelligence is quietly reshaping how small businesses serve their customers. Chatbots answer common questions at midnight, while owners sleep. Yet the technology works best not as a replacement for human warmth, but as a helper that frees people to do what machines cannot: listen, understand, and care.",
    reference: "Kecerdasan buatan diam-diam mengubah cara usaha kecil melayani pelanggan mereka. Chatbot menjawab pertanyaan umum pada tengah malam, sementara pemiliknya tidur. Namun teknologi ini bekerja paling baik bukan sebagai pengganti kehangatan manusia, melainkan sebagai pembantu yang membebaskan manusia untuk melakukan hal yang tidak bisa dilakukan mesin: mendengarkan, memahami, dan peduli.",
    example: {
      source: "Technology is reshaping how we learn.",
      translation: "Teknologi mengubah cara kita belajar.",
      whyId: "Reshaping how ... = mengubah cara ...; bentuknya berubah, bukan sekadar berganti.",
    },
    units: [
      u("kecerdasan buatan diam-diam mengubah cara usaha kecil", "kecerdasan buatan", "usaha kecil", "mengubah cara"),
      u("melayani pelanggan mereka", "melayani pelanggan"),
      u("chatbot menjawab pertanyaan umum tengah malam", "chatbot", "tengah malam"),
      u("sementara pemiliknya tidur", "pemiliknya tidur", "pemilik tidur"),
      u("bukan pengganti kehangatan manusia", "bukan sebagai pengganti", "kehangatan manusia"),
      u("pembantu yang membebaskan manusia", "sebagai pembantu", "membebaskan"),
      u("mendengarkan memahami dan peduli", "mendengarkan", "memahami", "peduli"),
    ],
    keep: [],
    traps: [
      trap("mengubah cara", "Reshaping = mengubah bentuk/cara; membentuk ulang terlalu harfiah untuk artikel.", "membentuk ulang bagaimana", "mengubah bentuk bagaimana"),
    ],
    choices: [
      ch("quietly", "Diam-diam = quietly; menunjukkan perubahan besar yang terjadi tanpa keributan."),
      ch("replacement", "Pengganti = replacement; pola not as X, but as Y menjaga kontras argumen."),
    ],
    review: [rv("small businesses", "usaha kecil"), rv("human warmth", "kehangatan manusia")],
    minutes: 8,
  },
  {
    id: "t6-2", stage: 6, level: "B2", genre: "artikel",
    titleId: "Mangrove pelindung pesisir", direction: "id-en",
    contextId: "Paragraf artikel lingkungan untuk pembaca internasional.",
    briefId: "Abrasi dan anak cucu butuh padanan yang dikenal pembaca asing.",
    source: "Hutan mangrove di pesisir utara bukan sekadar deretan pohon. Akarnya menahan abrasi, menjadi rumah bagi ikan kecil, dan menyimpan karbon dalam jumlah besar. Melindunginya berarti melindungi nelayan, pantai, dan masa depan anak cucu kita.",
    reference: "The mangrove forests on the northern coast are not merely rows of trees. Their roots hold back coastal erosion, provide a home for small fish, and store large amounts of carbon. Protecting them means protecting fishers, beaches, and the future of our descendants.",
    example: {
      source: "Sungai ini bukan sekadar aliran air.",
      translation: "This river is not merely a stream of water.",
      whyId: "Bukan sekadar = not merely; merely melemahkan kata sesudahnya untuk penekanan.",
    },
    units: [
      u("hutan mangrove di pesisir utara", "mangrove forests on the northern coast", "mangrove forest on the north coast", "mangroves on the northern coast"),
      u("bukan sekadar deretan pohon", "not merely rows of trees", "not just rows of trees", "more than rows of trees"),
      u("akarnya menahan abrasi", "roots hold back coastal erosion", "roots prevent coastal erosion", "roots protect against erosion"),
      u("rumah bagi ikan kecil", "home for small fish", "habitat for small fish"),
      u("menyimpan karbon dalam jumlah besar", "store large amounts of carbon", "store a large amount of carbon", "store huge amounts of carbon"),
      u("melindungi nelayan pantai dan masa depan anak cucu", "protecting fishers", "protecting fishermen", "future of our descendants", "future generations"),
    ],
    keep: [],
    traps: [
      trap("coastal erosion", "Abrasi = coastal erosion; abrasion dalam Inggris adalah gesekan/luka lecet.", "hold back abrasion", "prevent abrasion"),
    ],
    choices: [
      ch("descendants", "Anak cucu = descendants atau future generations; grandchildren hanya cucu kandung."),
      ch("fishers", "Nelayan netral gender = fishers; fishermen masih umum tetapi fishers lebih inklusif."),
    ],
    review: [rv("coastal erosion", "abrasi"), rv("future generations", "anak cucu/generasi mendatang")],
    minutes: 8,
  },
  {
    id: "t6-3", stage: 6, level: "C1", genre: "artikel",
    titleId: "Tidur adalah perawatan otak", direction: "en-id",
    contextId: "Paragraf artikel kesehatan populer.",
    briefId: "Metafora perawatan dan angka enam jam wajib utuh; nada artikel tetap ringan.",
    source: "Sleep is not a luxury for the lazy; it is maintenance for the brain. During deep sleep, the mind sorts the day's memories, keeping what matters and letting go of what does not. People who regularly sleep less than six hours often believe they have adapted, while their attention quietly declines.",
    reference: "Tidur bukanlah kemewahan bagi orang malas; tidur adalah perawatan bagi otak. Selama tidur nyenyak, pikiran memilah ingatan hari itu, menyimpan yang penting dan melepaskan yang tidak penting. Orang yang rutin tidur kurang dari enam jam sering merasa sudah terbiasa, padahal perhatian mereka diam-diam menurun.",
    example: {
      source: "Rest is maintenance for the body.",
      translation: "Istirahat adalah perawatan bagi tubuh.",
      whyId: "Maintenance untuk tubuh/otak = perawatan berkala, seperti merawat mesin agar awet.",
    },
    units: [
      u("tidur bukan kemewahan bagi orang malas", "bukan kemewahan", "orang malas"),
      u("perawatan bagi otak", "perawatan bagi otak", "perawatan untuk otak"),
      u("selama tidur nyenyak pikiran memilah ingatan", "tidur nyenyak", "memilah ingatan", "memilah-milah ingatan"),
      u("menyimpan yang penting melepaskan yang tidak", "menyimpan yang penting", "melepaskan yang tidak"),
      u("rutin tidur kurang dari enam jam", "kurang dari enam jam", "kurang dari 6 jam"),
      u("merasa sudah terbiasa", "sudah terbiasa", "sudah beradaptasi", "merasa terbiasa"),
      u("perhatian diam-diam menurun", "perhatian", "menurun"),
    ],
    keep: [k("enam jam", "enam", "6")],
    traps: [
      trap("tidur nyenyak", "Deep sleep = tidur nyenyak/dalam; tidur dalam saja terdengar seperti posisi.", "tidur yang dalam pikiran", "di dalam tidur yang dalam"),
    ],
    choices: [
      ch("luxury", "Kemewahan = luxury; kontras dengan maintenance adalah inti argumennya."),
      ch("letting go of", "Melepaskan = letting go of; frasa untuk melepaskan pegangan/ingatan."),
    ],
    review: [rv("maintenance for the brain", "perawatan bagi otak"), rv("less than six hours", "kurang dari enam jam")],
    minutes: 8,
  },
  {
    id: "t6-4", stage: 6, level: "C1", genre: "artikel",
    titleId: "Pasar tradisional dan kepercayaan", direction: "id-en",
    contextId: "Paragraf artikel budaya-ekonomi untuk majalah internasional.",
    briefId: "Menawar, belanja daring, dan kedekatan yang tidak bisa dikirim adalah gambarannya.",
    source: "Pasar tradisional tetap bertahan bukan karena nostalgia, melainkan karena kepercayaan. Pembeli mengenal penjualnya, bisa menawar, dan mendapat sayur yang dipanen pagi itu juga. Di tengah gempuran belanja daring, kedekatan inilah yang tidak bisa dikirim lewat paket.",
    reference: "Traditional markets endure not because of nostalgia, but because of trust. Buyers know their sellers, can bargain, and get vegetables harvested that very morning. Amid the onslaught of online shopping, this closeness is precisely what cannot be delivered in a parcel.",
    example: {
      source: "Toko kecil itu bertahan karena pelanggannya setia.",
      translation: "The small shop endures because its customers are loyal.",
      whyId: "Bertahan melawan tekanan zaman = endure/survive; endure lebih kuat dan sastra.",
    },
    units: [
      u("pasar tradisional tetap bertahan", "traditional markets endure", "traditional markets survive", "traditional markets remain"),
      u("bukan karena nostalgia melainkan kepercayaan", "not because of nostalgia", "but because of trust"),
      u("pembeli mengenal penjualnya", "buyers know their sellers", "shoppers know the sellers", "customers know their sellers"),
      u("bisa menawar", "can bargain", "can haggle"),
      u("sayur dipanen pagi itu juga", "harvested that very morning", "harvested that morning"),
      u("di tengah gempuran belanja daring", "online shopping", "amid", "in the midst of"),
      u("kedekatan tidak bisa dikirim lewat paket", "closeness", "cannot be delivered", "can't be delivered", "not be delivered in a parcel", "delivered in a package"),
    ],
    keep: [],
    traps: [
      trap("can bargain", "Menawar harga = bargain/haggle; offer saja berarti menawarkan, bukan menawar.", "can offer the price", "can bid the vegetables"),
    ],
    choices: [
      ch("onslaught", "Gempuran = onslaught; kata kuat untuk serangan gelombang belanja daring."),
      ch("that very morning", "Pagi itu juga = that very morning; very menekankan kesegaran hari yang sama."),
    ],
    review: [rv("online shopping", "belanja daring"), rv("can bargain", "bisa menawar")],
    minutes: 8,
  },
  {
    id: "t6-5", stage: 6, level: "C1", genre: "artikel",
    titleId: "Guru menyalakan api rasa ingin tahu", direction: "en-id",
    contextId: "Paragraf artikel pendidikan bernada reflektif.",
    briefId: "Metafora api dan rasa ingin tahu yang terbangun harus tetap hidup.",
    source: "A good teacher does not merely deliver information; she lights a fire that keeps burning after the lesson ends. The facts may fade, but curiosity, once awakened, teaches a student for the rest of his life.",
    reference: "Guru yang baik tidak sekadar menyampaikan informasi; ia menyalakan api yang terus menyala setelah pelajaran berakhir. Fakta-fakta mungkin memudar, tetapi rasa ingin tahu, sekali terbangun, akan mengajari seorang murid seumur hidupnya.",
    example: {
      source: "A good book lights a fire in the reader.",
      translation: "Buku yang baik menyalakan api dalam diri pembacanya.",
      whyId: "Lights a fire metafora membangkitkan semangat; gambarannya sama dalam Indonesia.",
    },
    units: [
      u("guru yang baik tidak sekadar menyampaikan informasi", "guru yang baik", "tidak sekadar menyampaikan informasi", "tidak hanya menyampaikan informasi"),
      u("menyalakan api yang terus menyala", "menyalakan api", "terus menyala"),
      u("setelah pelajaran berakhir", "setelah pelajaran berakhir", "setelah pelajaran selesai"),
      u("fakta mungkin memudar", "fakta", "memudar", "mungkin hilang"),
      u("rasa ingin tahu sekali terbangun", "rasa ingin tahu", "terbangun", "dibangkitkan"),
      u("mengajari murid seumur hidupnya", "seumur hidup", "mengajari"),
    ],
    keep: [],
    traps: [
      trap("menyampaikan informasi", "Deliver information = menyampaikan informasi; mengantar informasi seperti paket adalah harfiah.", "mengantar informasi", "mengirimkan informasi"),
    ],
    choices: [
      ch("merely", "Sekadar = merely; pola does not merely X; she Y adalah penekanan artikel."),
      ch("once awakened", "Sekali terbangun = once awakened; ringkasan padat khas tulisan C1."),
    ],
    review: [rv("lights a fire", "menyalakan api"), rv("for the rest of his life", "seumur hidupnya")],
    minutes: 8,
  },
  {
    id: "t6-6", stage: 6, level: "C1", genre: "artikel",
    titleId: "Gotong royong untuk pembaca dunia", direction: "id-en",
    contextId: "Paragraf artikel budaya; istilah gotong royong dipertahankan dan dijelaskan.",
    briefId: "Istilah budaya jangan diganti total; pertahankan lalu jelaskan maknanya.",
    source: "Gotong royong adalah cara masyarakat Indonesia mengatakan bahwa beban seberat apa pun terasa ringan bila dipikul bersama. Nilai ini hidup dalam kerja bakti, dalam tetangga yang menjaga anak tetangganya, dan dalam tangan-tangan yang datang sebelum diminta.",
    reference: "Gotong royong is how Indonesian society says that any burden, however heavy, feels light when carried together. This value lives in communal work, in neighbours who look after each other's children, and in hands that arrive before they are asked.",
    example: {
      source: "Mudik adalah perjalanan pulang kampung menjelang Lebaran.",
      translation: "Mudik is the journey home to one's village before Eid.",
      whyId: "Istilah budaya dipertahankan (mudik, gotong royong) lalu dijelaskan; menggantinya total menghilangkan identitasnya.",
    },
    units: [
      u("gotong royong dipertahankan", "gotong royong"),
      u("cara masyarakat Indonesia mengatakan", "indonesian society", "indonesians say", "how indonesia says"),
      u("beban seberat apa pun terasa ringan", "however heavy", "any burden", "feels light"),
      u("bila dipikul bersama", "carried together", "shared together", "borne together"),
      u("hidup dalam kerja bakti", "communal work", "community work", "kerja bakti"),
      u("tetangga menjaga anak tetangganya", "look after each other's children", "watch each other's children", "care for each other's children"),
      u("tangan yang datang sebelum diminta", "hands that arrive before", "help that arrives before", "before they are asked", "before being asked"),
    ],
    keep: [k("istilah gotong royong", "gotong royong")],
    traps: [
      trap("gotong royong", "Istilah budaya dipertahankan dan dijelaskan; mutual cooperation saja menghilangkan nama nilainya.", "mutual cooperation is how", "cooperation is the way indonesian"),
    ],
    choices: [
      ch("however heavy", "Seberat apa pun = however heavy; pola however + sifat khas tulisan tingkat lanjut."),
      ch("look after", "Menjaga anak = look after; guard terlalu militer untuk tetangga."),
    ],
    review: [rv("carried together", "dipikul bersama"), rv("communal work", "kerja bakti")],
    minutes: 8,
  },
];

// ============================ BANTUAN & STATISTIK ============================

export function translatorWords(text: string): string[] {
  return text.match(/[A-Za-zÀ-ÿ]+(?:'[A-Za-z]+)?|\d+(?:[.,]\d+)?/g) ?? [];
}

export function translatorWordCount(text: string): number {
  return translatorWords(text).length;
}

export function translatorById(id: string): TranslatorTask | undefined {
  return TRANSLATOR_TASKS.find((t) => t.id === id);
}

export const TRANSLATOR_STATS = (() => {
  const perStage = TRANSLATOR_STAGES.map((s) => {
    const tasks = TRANSLATOR_TASKS.filter((t) => t.stage === s.stage);
    return {
      stage: s.stage,
      tasks: tasks.length,
      sourceWords: tasks.reduce((n, t) => n + translatorWordCount(t.source), 0),
      idEn: tasks.filter((t) => t.direction === "id-en").length,
      enId: tasks.filter((t) => t.direction === "en-id").length,
    };
  });
  return {
    perStage,
    totalTasks: TRANSLATOR_TASKS.length,
    totalSourceWords: perStage.reduce((n, x) => n + x.sourceWords, 0),
    totalUnits: TRANSLATOR_TASKS.reduce((n, t) => n + t.units.length, 0),
    totalReviewPhrases: TRANSLATOR_TASKS.reduce((n, t) => n + t.review.length, 0),
    idEn: TRANSLATOR_TASKS.filter((t) => t.direction === "id-en").length,
    enId: TRANSLATOR_TASKS.filter((t) => t.direction === "en-id").length,
    genres: [...new Set(TRANSLATOR_TASKS.map((t) => t.genre))],
  };
})();

function focusWordIn(text: string, word: string): boolean {
  const w = word.trim().toLowerCase();
  if (!w) return false;
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = w.endsWith("y") ? `${esc.slice(0, -1)}(?:y|ies|ied)` : esc;
  return new RegExp(`(^|[^a-z'])${stem}(?:s|es|d|ed|ing)?([^a-z']|$)`, "i")
    .test(text);
}

/** Kata ulangan (SRS) yang muncul di contoh/frasa kunci tugas ini. */
export function translatorFocusWords(
  t: TranslatorTask, focusWords: readonly string[] = [],
): string[] {
  const text = [
    t.example.translation, t.reference,
    ...t.review.map((r) => r.en),
    ...t.choices.map((c) => c.phrase),
  ].join(" ");
  return [...new Set(focusWords.filter((w) => focusWordIn(text, w)))];
}

const LEVEL_STAGE: Record<TranslatorLevel, number> = {
  A1: 1, A2: 2, B1: 3, B2: 5, C1: 6,
};

/**
 * Tugas berikutnya untuk satu pintu Translator Academy: tugas belum
 * selesai mulai tahap sesuai level pengguna, naik tahap demi tahap,
 * lalu melingkar ke tahap awal. Bila ada kata ulangan SRS, tugas
 * setahap yang contoh/frasanya memuat kata ulangan terbanyak
 * dipilih lebih dulu. Daftar lengkap tetap bisa dipilih, tidak ada
 * yang dikunci.
 */
export function nextTranslator(
  doneIds: readonly string[],
  level: TranslatorLevel,
  focusWords: readonly string[] = [],
): TranslatorTask {
  const done = new Set(doneIds);
  const start = LEVEL_STAGE[level] ?? 1;
  const stageOrder = [
    ...TRANSLATOR_STAGES.map((s) => s.stage).filter((s) => s >= start),
    ...TRANSLATOR_STAGES.map((s) => s.stage).filter((s) => s < start),
  ];
  for (const stage of stageOrder) {
    const candidates = TRANSLATOR_TASKS.filter(
      (t) => t.stage === stage && !done.has(t.id));
    if (candidates.length === 0) continue;
    if (focusWords.length === 0) return candidates[0] as TranslatorTask;
    return [...candidates].sort((a, b) =>
      translatorFocusWords(b, focusWords).length
      - translatorFocusWords(a, focusWords).length)[0] as TranslatorTask;
  }
  const own = TRANSLATOR_TASKS.filter((t) => t.stage === start);
  return own[0] ?? (TRANSLATOR_TASKS[0] as TranslatorTask);
}

// ============================ CEK ATURAN (JUJUR) ============================

export type TranslatorIssue = {
  id: string;
  wrong: string;
  correct: string;
  whyId: string;
};

export type TranslatorCheckResult = {
  /** Skor makna kunci 0-100 (bukan skor kemampuan translator). */
  score: number;
  words: number;
  sourceWords: number;
  units: { label: string; ok: boolean }[];
  unitsOk: number;
  keep: { label: string; ok: boolean }[];
  trapsHit: TranslatorTrap[];
  issues: TranslatorIssue[];
  strengths: string[];
  /** Terjemahan nyaris menyalin teks sumber: belum diterjemahkan. */
  copiedSource: boolean;
  /** Cukup panjang untuk boleh diselesaikan sesudah revisi. */
  canFinish: boolean;
};

const CONTRACTIONS: [RegExp, string][] = [
  [/\bdon't\b/g, "do not"], [/\bdoesn't\b/g, "does not"],
  [/\bdidn't\b/g, "did not"], [/\bcan't\b/g, "cannot"],
  [/\bwon't\b/g, "will not"], [/\bi'm\b/g, "i am"],
  [/\byou've\b/g, "you have"], [/\bi've\b/g, "i have"],
  [/\bi'll\b/g, "i will"], [/\bit's\b/g, "it is"],
  [/\bthat's\b/g, "that is"], [/\bthere's\b/g, "there is"],
];

export function normalizeTranslatorText(text: string): string {
  let out = text.toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  for (const [re, rep] of CONTRACTIONS) out = out.replace(re, rep);
  return out;
}

function phraseIn(normalized: string, phrase: string): boolean {
  const p = normalizeTranslatorText(phrase)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!p) return false;
  return new RegExp(`(^|[^a-z0-9'])${p}([^a-z0-9']|$)`).test(normalized);
}

function wordSet(text: string): Set<string> {
  return new Set(normalizeTranslatorText(text)
    .match(/[a-zà-ÿ]+|\d+/g) ?? []);
}

export function checkTranslation(
  task: TranslatorTask, rawText: string,
): TranslatorCheckResult {
  const text = rawText.trim();
  const normalized = normalizeTranslatorText(text);
  const words = translatorWordCount(text);
  const sourceWords = translatorWordCount(task.source);

  const units = task.units.map((unit) => ({
    label: unit.label,
    ok: unit.anyOf.some((p) => phraseIn(normalized, p)),
  }));
  const unitsOk = units.filter((x) => x.ok).length;
  const keep = task.keep.map((item) => ({
    label: item.label,
    ok: item.anyOf.some((p) => phraseIn(normalized, p)),
  }));
  const keepOk = keep.filter((x) => x.ok).length;
  const trapsHit = task.traps.filter(
    (t) => t.wrong.some((w) => phraseIn(normalized, w)));

  // Menyalin sumber: kemiripan kata sangat tinggi padahal bahasanya
  // harus berganti. Nama/istilah yang dipertahankan tidak cukup
  // untuk memicu ini karena ambangnya tinggi.
  const srcSet = wordSet(task.source);
  const outSet = wordSet(text);
  const shared = [...outSet].filter((w) => srcSet.has(w)).length;
  const copiedSource = outSet.size >= 4
    && shared / Math.max(1, outSet.size) >= 0.8;

  const issues: TranslatorIssue[] = [];
  const strengths: string[] = [];

  if (copiedSource) {
    issues.push({
      id: "copied-source", wrong: "", correct: "",
      whyId: "Teks ini nyaris menyalin bahasa sumber. Terjemahkan maknanya ke bahasa tujuan dengan katamu sendiri.",
    });
  }
  for (const unit of units) {
    if (!unit.ok) {
      issues.push({
        id: `missing-${unit.label}`, wrong: "", correct: "",
        whyId: `Makna "${unit.label}" belum terbaca di terjemahanmu. Periksa lagi bagian itu di teks sumber.`,
      });
    }
  }
  for (const item of keep) {
    if (!item.ok) {
      issues.push({
        id: `keep-${item.label}`, wrong: "", correct: item.label,
        whyId: `Nama/angka wajib "${item.label}" hilang atau berubah. Penerjemah wajib mempertahankannya persis.`,
      });
    }
  }
  for (const t of trapsHit) {
    issues.push({
      id: `trap-${t.correct}`, wrong: t.wrong[0] ?? "", correct: t.correct,
      whyId: t.whyId,
    });
  }
  if (words > 0 && words < Math.max(3, sourceWords * 0.4)) {
    issues.push({
      id: "too-short", wrong: "", correct: "",
      whyId: `Terjemahanmu ${words} kata, teks sumber ${sourceWords} kata. Kemungkinan ada makna yang tertinggal; lengkapi dulu.`,
    });
  }
  if (words > sourceWords * 2.2 + 12) {
    issues.push({
      id: "too-long", wrong: "", correct: "",
      whyId: `Terjemahanmu ${words} kata, jauh lebih panjang dari sumber ${sourceWords} kata. Periksa apakah ada tambahan yang tidak ada di sumber.`,
    });
  }

  if (unitsOk === units.length && units.length > 0) {
    strengths.push(`Semua ${units.length} makna kunci utuh terbawa ke bahasa tujuan.`);
  } else if (unitsOk > 0) {
    strengths.push(`${unitsOk} dari ${units.length} makna kunci sudah utuh terbawa.`);
  }
  if (keep.length > 0 && keepOk === keep.length) {
    strengths.push("Nama dan angka wajib dipertahankan persis.");
  }
  if (trapsHit.length === 0 && words >= 3 && !copiedSource) {
    strengths.push("Tidak ada jebakan terjemahan harfiah yang dikenal di teks ini.");
  }

  const unitPart = units.length ? unitsOk / units.length : 1;
  const keepPart = keep.length ? keepOk / keep.length : 1;
  const trapPart = task.traps.length
    ? 1 - trapsHit.length / task.traps.length : 1;
  let score = Math.round(100 * (0.8 * unitPart + 0.1 * keepPart + 0.1 * trapPart));
  if (copiedSource) score = Math.min(score, 15);
  if (words === 0) score = 0;

  return {
    score,
    words,
    sourceWords,
    units,
    unitsOk,
    keep,
    trapsHit,
    issues,
    strengths,
    copiedSource,
    canFinish: words >= Math.max(3, Math.ceil(sourceWords * 0.4))
      && !copiedSource,
  };
}
