// Konten Speaking Studio + Translator & Interpreter Academy.
// Setiap modul: penjelasan bahasa Indonesia, contoh Inggris + terjemahan,
// dan prompt latihan yang benar-benar dikerjakan pengguna (ucap/ketik),
// lalu dievaluasi Qori. Bukan sekadar daftar bacaan.

export type StudioLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export type SpeakingModule = {
  id: string;
  title: string;
  cefr: StudioLevel;
  /** Tujuan latihan, bahasa Indonesia sederhana. */
  goal: string;
  /** Penjelasan singkat bahasa Indonesia. */
  explain: string;
  /** Contoh kalimat/frasa + arti + catatan pakai. */
  examples: { en: string; id: string; note: string }[];
  /** Tugas bicara untuk pengguna. */
  prompt: string;
  /** Kalimat target contoh jawaban (untuk dengar & tiru). */
  model: string;
  modelId: string;
};

// ============================ PUBLIC SPEAKING ============================

export const PUBLIC_SPEAKING_MODULES: SpeakingModule[] = [
  {
    id: "ps-fear", title: "Mengatasi Rasa Takut", cefr: "A1",
    goal: "Berani bicara 30 detik tanpa berhenti, walau sederhana.",
    explain: "Rasa takut bicara itu normal, bahkan untuk penutur asli. Kuncinya bukan menghilangkan takut, tapi mulai dari kalimat sangat pendek yang sudah kamu hafal. Tarik napas, senyum, ucapkan satu kalimat. Selesai satu kalimat, otakmu belajar: ternyata bisa.",
    examples: [
      { en: "Hello everyone, my name is Andi.", id: "Halo semua, nama saya Andi.", note: "Pembuka paling aman: sapa + nama." },
      { en: "I am happy to be here today.", id: "Saya senang berada di sini hari ini.", note: "Kalimat positif membuatmu dan pendengar rileks." },
      { en: "Thank you for listening.", id: "Terima kasih sudah mendengarkan.", note: "Penutup sopan untuk latihan apa pun." },
    ],
    prompt: "Perkenalkan dirimu dalam 3 kalimat: nama, asal, dan satu hal yang kamu suka. Bicara pelan-pelan, tidak apa-apa berhenti sebentar.",
    model: "Hello everyone, my name is Andi. I am from Indonesia. I like learning English every day.",
    modelId: "Halo semua, nama saya Andi. Saya dari Indonesia. Saya suka belajar bahasa Inggris setiap hari.",
  },
  {
    id: "ps-structure", title: "Struktur Pidato Sederhana", cefr: "A2",
    goal: "Menyusun bicara jadi pembuka, isi, penutup yang jelas.",
    explain: "Pidato yang enak didengar punya 3 bagian: pembuka (hari ini saya akan bicara tentang...), isi (2-3 poin dengan kata penghubung first, second, finally), dan penutup (kesimpulan + terima kasih). Struktur ini membuat pendengar tidak tersesat dan kamu tidak blank di tengah.",
    examples: [
      { en: "Today I want to talk about my village.", id: "Hari ini saya ingin bicara tentang desa saya.", note: "Pembuka: sebut topiknya langsung." },
      { en: "First, my village is small and quiet.", id: "Pertama, desa saya kecil dan tenang.", note: "First = poin pertama." },
      { en: "In conclusion, I love my village.", id: "Kesimpulannya, saya cinta desa saya.", note: "In conclusion = penanda kesimpulan." },
    ],
    prompt: "Bicara tentang kampung/kotamu dengan struktur: pembuka 1 kalimat, isi 2 poin (first..., second...), penutup 1 kalimat.",
    model: "Today I want to talk about my village. First, my village is small and quiet. Second, the people are very friendly. In conclusion, I love living there.",
    modelId: "Hari ini saya ingin bicara tentang desa saya. Pertama, desa saya kecil dan tenang. Kedua, orang-orangnya sangat ramah. Kesimpulannya, saya suka tinggal di sana.",
  },
  {
    id: "ps-opening", title: "Pembukaan yang Menarik", cefr: "B1",
    goal: "Membuka presentasi dengan pertanyaan atau cerita pendek, bukan basa-basi panjang.",
    explain: "Pendengar memutuskan tertarik atau tidak dalam 20 detik pertama. Tiga pembuka yang bekerja: pertanyaan (Have you ever...?), fakta mengejutkan, atau cerita 2 kalimat. Hindari membuka dengan minta maaf atau membaca judul slide.",
    examples: [
      { en: "Have you ever felt nervous speaking English?", id: "Pernahkah kamu merasa gugup bicara bahasa Inggris?", note: "Pertanyaan membuat pendengar ikut berpikir." },
      { en: "Two years ago, I could not speak English at all.", id: "Dua tahun lalu, saya tidak bisa bicara bahasa Inggris sama sekali.", note: "Cerita pribadi membuka rasa penasaran." },
      { en: "Let me share a short story with you.", id: "Izinkan saya berbagi cerita singkat.", note: "Jembatan sopan menuju cerita." },
    ],
    prompt: "Buat pembukaan presentasi tentang belajar bahasa Inggris: mulai dengan pertanyaan atau cerita pendek, lalu sebut topikmu. 3-4 kalimat.",
    model: "Have you ever felt nervous speaking English? Two years ago, I could not speak English at all. Today I want to share how I started learning, step by step.",
    modelId: "Pernahkah kamu merasa gugup bicara bahasa Inggris? Dua tahun lalu, saya tidak bisa bicara bahasa Inggris sama sekali. Hari ini saya ingin berbagi bagaimana saya mulai belajar, langkah demi langkah.",
  },
  {
    id: "ps-tempo", title: "Tempo, Jeda, dan Kejelasan", cefr: "A2",
    goal: "Bicara dengan tempo tenang dan jeda yang membuat maksudmu jelas.",
    explain: "Bicara cepat bukan tanda pintar; pendengar justru kehilangan maksudmu. Beri jeda singkat setelah setiap kalimat dan setelah kata penting. Jeda juga memberimu waktu berpikir kalimat berikutnya, jadi kamu lebih jarang berkata 'eee...'.",
    examples: [
      { en: "Learning English takes time. But it is possible.", id: "Belajar bahasa Inggris butuh waktu. Tapi itu mungkin.", note: "Dua kalimat pendek + jeda lebih jelas dari satu kalimat panjang." },
      { en: "I practice a little, every single day.", id: "Saya latihan sedikit, setiap hari.", note: "Tekankan kata kunci: every single day." },
    ],
    prompt: "Ucapkan pendapatmu tentang belajar bahasa Inggris dalam 4 kalimat pendek. Beri jeda di akhir setiap kalimat, jangan terburu-buru.",
    model: "Learning English takes time. But it is possible. I practice a little every day. Small steps make big progress.",
    modelId: "Belajar bahasa Inggris butuh waktu. Tapi itu mungkin. Saya latihan sedikit setiap hari. Langkah kecil membuat kemajuan besar.",
  },
  {
    id: "ps-story", title: "Storytelling: Bercerita Runtut", cefr: "B1",
    goal: "Menceritakan pengalaman dengan awal, tengah, akhir yang runtut.",
    explain: "Cerita yang bagus memakai verb 2 (lampau) dan kata penghubung waktu: first (pertama), then (lalu), suddenly (tiba-tiba), finally (akhirnya). Satu kejadian mengejutkan di tengah membuat cerita hidup. Akhiri dengan pelajaran atau perasaanmu.",
    examples: [
      { en: "Last year, I traveled to the city for the first time.", id: "Tahun lalu, saya pergi ke kota untuk pertama kalinya.", note: "Awal: kapan + kejadian utama." },
      { en: "Suddenly, it started to rain heavily.", id: "Tiba-tiba, hujan turun deras.", note: "Suddenly = kejutan di tengah cerita." },
      { en: "Finally, I arrived home safely.", id: "Akhirnya, saya sampai rumah dengan selamat.", note: "Finally = akhir cerita." },
    ],
    prompt: "Ceritakan satu pengalamanmu (perjalanan, hari pertama kerja/sekolah, kejadian lucu) dalam 5 kalimat: awal, lalu, tiba-tiba, akhirnya, perasaanmu.",
    model: "Last month, I went to the market with my mother. Then we bought vegetables and fruit. Suddenly, it started to rain. Finally, we ran home together. I felt tired but happy.",
    modelId: "Bulan lalu, saya pergi ke pasar dengan ibu. Lalu kami membeli sayur dan buah. Tiba-tiba, hujan turun. Akhirnya, kami lari pulang bersama. Saya merasa capek tapi senang.",
  },
  {
    id: "ps-persuade", title: "Persuasi: Mengajak dengan Alasan", cefr: "B2",
    goal: "Mengajak pendengar setuju memakai alasan dan manfaat, bukan paksaan.",
    explain: "Persuasi yang sopan: sebut masalah, beri solusi, tunjukkan manfaatnya, tutup dengan ajakan kecil yang mudah dilakukan. Frasa kunci: imagine if... (bayangkan jika...), this means... (artinya...), so let's... (jadi mari...).",
    examples: [
      { en: "Imagine if we practiced English ten minutes a day.", id: "Bayangkan jika kita latihan bahasa Inggris sepuluh menit sehari.", note: "Imagine if mengajak pendengar membayangkan hasil." },
      { en: "This means we can talk to people from other countries.", id: "Artinya kita bisa bicara dengan orang dari negara lain.", note: "Manfaat konkret lebih meyakinkan dari janji besar." },
      { en: "So let's start today, together.", id: "Jadi mari mulai hari ini, bersama.", note: "Ajakan kecil dan bersama terasa ringan." },
    ],
    prompt: "Ajak temanmu belajar bahasa Inggris bersama: sebut masalahnya, bayangkan manfaatnya, tutup dengan ajakan kecil. 4-5 kalimat.",
    model: "Many of us are afraid to speak English. Imagine if we practiced ten minutes a day. This means we can talk to people from other countries. So let's start today, together.",
    modelId: "Banyak dari kita takut bicara bahasa Inggris. Bayangkan jika kita latihan sepuluh menit sehari. Artinya kita bisa bicara dengan orang dari negara lain. Jadi mari mulai hari ini, bersama.",
  },
  {
    id: "ps-present", title: "Presentasi Kerja/Sekolah", cefr: "B2",
    goal: "Mempresentasikan ide atau hasil kerja dengan alur profesional.",
    explain: "Presentasi profesional: tujuan (my goal today is...), poin utama dengan penanda (first of all, in addition, as a result), lalu kesimpulan dan undangan bertanya (thank you, I am happy to take questions). Sebut angka/contoh nyata agar meyakinkan.",
    examples: [
      { en: "My goal today is to present our plan.", id: "Tujuan saya hari ini adalah mempresentasikan rencana kami.", note: "Sebut tujuan di awal, pendengar langsung fokus." },
      { en: "As a result, we can finish the work faster.", id: "Hasilnya, kami bisa menyelesaikan pekerjaan lebih cepat.", note: "As a result = akibat/hasil." },
      { en: "Thank you. I am happy to take your questions.", id: "Terima kasih. Saya senang menjawab pertanyaan Anda.", note: "Penutup presentasi yang profesional." },
    ],
    prompt: "Presentasikan satu rencanamu (belajar, kerja, atau usaha): tujuan, 2 poin, hasil yang diharapkan, penutup. 5 kalimat.",
    model: "My goal today is to present my learning plan. First of all, I will study thirty minutes every day. In addition, I will practice speaking with a friend. As a result, I can speak more confidently. Thank you, I am happy to take your questions.",
    modelId: "Tujuan saya hari ini mempresentasikan rencana belajar saya. Pertama-tama, saya akan belajar tiga puluh menit setiap hari. Selain itu, saya akan latihan bicara dengan teman. Hasilnya, saya bisa bicara lebih percaya diri. Terima kasih, saya senang menjawab pertanyaan Anda.",
  },
];

// ============================ PRONUNCIATION ============================

export const PRONUNCIATION_MODULES: SpeakingModule[] = [
  {
    id: "pr-vowel", title: "Bunyi Vokal: ship vs sheep", cefr: "A1",
    goal: "Membedakan bunyi vokal pendek dan panjang yang mengubah arti.",
    explain: "Bahasa Inggris punya bunyi vokal yang tidak ada di bahasa Indonesia. Contoh: ship (kapal, bunyi i pendek) vs sheep (domba, bunyi ii panjang). Dengarkan contohnya, lalu tirukan pelan-pelan. Skor aplikasi dari kata yang dikenali mikrofon, bukan penilaian fonetik per bunyi.",
    examples: [
      { en: "ship", id: "kapal (i pendek)", note: "Bunyi cepat, seperti 'syip'." },
      { en: "sheep", id: "domba (ii panjang)", note: "Bunyi ditahan lebih lama, seperti 'syiip'." },
      { en: "live", id: "tinggal (i pendek)", note: "I live in a village." },
      { en: "leave", id: "pergi/meninggalkan (ii panjang)", note: "I leave at seven." },
    ],
    prompt: "Ucapkan kalimat ini: I live in a small village, and I leave for work at seven.",
    model: "I live in a small village, and I leave for work at seven.",
    modelId: "Saya tinggal di desa kecil, dan saya berangkat kerja jam tujuh.",
  },
  {
    id: "pr-consonant", title: "Bunyi Konsonan: th, v, dan akhir kata", cefr: "A2",
    goal: "Mengucapkan bunyi th dan akhir kata dengan jelas.",
    explain: "Bunyi th (think, thank) dibuat dengan ujung lidah di antara gigi, bukan bunyi 't' atau 's'. Akhir kata juga penting: work vs worked terdengar beda dan artinya beda waktu. Ucapkan akhir kata sampai tuntas, jangan ditelan.",
    examples: [
      { en: "thank you", id: "terima kasih", note: "Lidah di antara gigi untuk th." },
      { en: "I think so", id: "saya rasa begitu", note: "Think, bukan tink/sink." },
      { en: "I worked yesterday", id: "saya bekerja kemarin", note: "Akhiran -ed harus terdengar." },
    ],
    prompt: "Ucapkan kalimat ini: Thank you, I think I worked hard yesterday.",
    model: "Thank you, I think I worked hard yesterday.",
    modelId: "Terima kasih, saya rasa saya bekerja keras kemarin.",
  },
  {
    id: "pr-word-stress", title: "Tekanan Kata (Word Stress)", cefr: "A2",
    goal: "Menekankan suku kata yang benar agar kata mudah dikenali.",
    explain: "Setiap kata panjang punya satu suku kata yang ditekan lebih keras: PHO-to, ba-NA-na, im-POR-tant, de-VE-lop. Tekanan yang salah membuat penutur asli bingung walau hurufnya benar. Dengarkan contoh, tirukan tekanannya.",
    examples: [
      { en: "important", id: "penting (im-POR-tant)", note: "Tekan POR." },
      { en: "banana", id: "pisang (ba-NA-na)", note: "Tekan NA." },
      { en: "develop", id: "mengembangkan (de-VE-lop)", note: "Tekan VE." },
    ],
    prompt: "Ucapkan kalimat ini: It is important to develop good habits.",
    model: "It is important to develop good habits.",
    modelId: "Penting untuk mengembangkan kebiasaan baik.",
  },
  {
    id: "pr-sentence-stress", title: "Tekanan Kalimat & Intonasi", cefr: "B1",
    goal: "Menekankan kata penting dan memakai naik-turun nada yang natural.",
    explain: "Dalam kalimat, kata isi (kata benda, kata kerja utama, kata sifat) ditekan; kata kecil (a, the, to) diucapkan ringan dan cepat. Pertanyaan ya/tidak nadanya naik di akhir: Are you ready?↗ Pernyataan nadanya turun: I am ready.↘",
    examples: [
      { en: "I WANT to LEARN English.", id: "Saya ingin belajar bahasa Inggris.", note: "Tekan WANT, LEARN, English." },
      { en: "Are you ready?", id: "Apakah kamu siap? (nada naik)", note: "Pertanyaan ya/tidak: nada naik di akhir." },
      { en: "Yes, I am ready.", id: "Ya, saya siap. (nada turun)", note: "Pernyataan: nada turun, terdengar yakin." },
    ],
    prompt: "Ucapkan dua kalimat ini dengan nada yang benar: Are you ready to learn English? Yes, I am ready.",
    model: "Are you ready to learn English? Yes, I am ready.",
    modelId: "Apakah kamu siap belajar bahasa Inggris? Ya, saya siap.",
  },
  {
    id: "pr-connected", title: "Connected Speech: Kata Menyambung", cefr: "B1",
    goal: "Memahami dan meniru kata yang menyambung saat bicara natural.",
    explain: "Penutur asli menyambung kata: want to terdengar 'wanna', going to terdengar 'gonna' dalam obrolan santai, dan pick it up menyambung jadi satu aliran. Kamu tidak wajib bicara secepat itu; yang penting telingamu kenal bunyinya dan bicaramu tetap jelas.",
    examples: [
      { en: "I want to learn.", id: "Saya ingin belajar.", note: "Santai: I wanna learn." },
      { en: "I am going to practice.", id: "Saya akan latihan.", note: "Santai: I'm gonna practice." },
      { en: "Pick it up, please.", id: "Tolong ambilkan itu.", note: "Pick-it-up menyambung." },
    ],
    prompt: "Ucapkan kalimat ini dengan jelas dan mengalir: I want to learn English, and I am going to practice every day.",
    model: "I want to learn English, and I am going to practice every day.",
    modelId: "Saya ingin belajar bahasa Inggris, dan saya akan latihan setiap hari.",
  },
];

// ============================ DEBATE & DISCUSSION ============================

export const DEBATE_MODULES: SpeakingModule[] = [
  {
    id: "db-opinion", title: "Menyampaikan Pendapat + Alasan", cefr: "A2",
    goal: "Bilang pendapatmu dan alasannya dalam 3 kalimat.",
    explain: "Pendapat tanpa alasan terdengar lemah. Pola aman: In my opinion... (menurut saya) + because... (karena) + contoh. Tiga kalimat cukup untuk mulai berani berpendapat.",
    examples: [
      { en: "In my opinion, English is useful.", id: "Menurut saya, bahasa Inggris itu berguna.", note: "Pembuka pendapat." },
      { en: "Because we can talk to many people.", id: "Karena kita bisa bicara dengan banyak orang.", note: "Alasan dengan because." },
      { en: "For example, at work and when we travel.", id: "Contohnya, di tempat kerja dan saat bepergian.", note: "Contoh memperkuat alasan." },
    ],
    prompt: "Topik: Apakah belajar bahasa Inggris penting? Sampaikan pendapatmu + alasan + contoh, 3 kalimat.",
    model: "In my opinion, learning English is important. Because we can talk to people from other countries. For example, it helps us at work and when we travel.",
    modelId: "Menurut saya, belajar bahasa Inggris itu penting. Karena kita bisa bicara dengan orang dari negara lain. Contohnya, itu membantu kita di tempat kerja dan saat bepergian.",
  },
  {
    id: "db-agree", title: "Setuju & Tidak Setuju dengan Sopan", cefr: "B1",
    goal: "Menyetujui dan membantah tanpa terdengar kasar.",
    explain: "Membantah dengan sopan: awali dengan mengakui sisi lawan (I understand your point, but...), lalu beri alasanmu (on the other hand...). Ini keterampilan penting di kerja dan diskusi, bukan sekadar menang debat.",
    examples: [
      { en: "I agree with you because practice makes us better.", id: "Saya setuju karena latihan membuat kita lebih baik.", note: "Setuju + alasan." },
      { en: "I understand your point, but I see it differently.", id: "Saya paham maksudmu, tapi saya melihatnya berbeda.", note: "Membantah dengan sopan." },
      { en: "On the other hand, rest is also important.", id: "Di sisi lain, istirahat juga penting.", note: "On the other hand = sisi sebaliknya." },
    ],
    prompt: "Topik: Belajar setiap hari tanpa libur itu baik. Setuju atau tidak? Akui sisi lain, lalu beri alasanmu. 3-4 kalimat.",
    model: "I understand your point, but I see it differently. Studying every day is good, but rest is also important. On the other hand, a short break helps our brain remember better.",
    modelId: "Saya paham maksudmu, tapi saya melihatnya berbeda. Belajar setiap hari itu baik, tapi istirahat juga penting. Di sisi lain, jeda singkat membantu otak kita mengingat lebih baik.",
  },
  {
    id: "db-argue", title: "Membangun Argumen Kuat", cefr: "B2",
    goal: "Menyusun argumen: klaim, bukti/contoh, kesimpulan.",
    explain: "Argumen kuat punya tiga lapis: klaim (learning online is effective), dukungan (studies and examples show...), dan kesimpulan (therefore...). Hindari klaim mutlak seperti always/never; kata seperti usually/often lebih jujur dan sulit dibantah.",
    examples: [
      { en: "Learning online can be very effective.", id: "Belajar online bisa sangat efektif.", note: "Klaim dengan can, tidak mutlak." },
      { en: "For instance, we can practice speaking every day at home.", id: "Misalnya, kita bisa latihan bicara setiap hari di rumah.", note: "Dukungan berupa contoh nyata." },
      { en: "Therefore, technology is a great tool for learners.", id: "Oleh karena itu, teknologi adalah alat hebat untuk pelajar.", note: "Therefore = kesimpulan." },
    ],
    prompt: "Topik: Belajar online vs belajar di kelas. Pilih satu sisi, beri klaim + contoh + kesimpulan. 4 kalimat.",
    model: "Learning online can be very effective. For instance, we can practice speaking every day at home. We also save time and money. Therefore, technology is a great tool for learners.",
    modelId: "Belajar online bisa sangat efektif. Misalnya, kita bisa latihan bicara setiap hari di rumah. Kita juga hemat waktu dan uang. Oleh karena itu, teknologi adalah alat hebat untuk pelajar.",
  },
];

// ============================ INTERPRETER TRAINING ============================

export type InterpreterItem = {
  id: string;
  cefr: StudioLevel;
  /** Arah: dengar/baca sumber, ucapkan terjemahannya. */
  direction: "id-en" | "en-id";
  source: string;
  /** Terjemahan acuan (salah satu versi yang benar). */
  reference: string;
  /** Kata kunci yang harus ada agar makna utuh. */
  keywords: string[];
  note: string;
};

export const INTERPRETER_ITEMS: InterpreterItem[] = [
  { id: "it1", cefr: "A1", direction: "id-en", source: "Selamat pagi, apa kabar?", reference: "Good morning, how are you?", keywords: ["morning", "how are you"], note: "Sapaan diterjemahkan sebagai satu kesatuan makna, bukan kata per kata." },
  { id: "it2", cefr: "A1", direction: "en-id", source: "I would like a glass of water, please.", reference: "Saya mau segelas air, tolong.", keywords: ["air"], note: "Would like = mau (sopan). Jangan diterjemahkan 'akan suka'." },
  { id: "it3", cefr: "A1", direction: "id-en", source: "Berapa harga baju ini?", reference: "How much is this shirt?", keywords: ["how much", "shirt"], note: "How much untuk menanyakan harga." },
  { id: "it4", cefr: "A2", direction: "id-en", source: "Kemarin saya pergi ke pasar dengan ibu saya.", reference: "Yesterday I went to the market with my mother.", keywords: ["yesterday", "went", "market", "mother"], note: "Kemarin = verb 2: go menjadi went." },
  { id: "it5", cefr: "A2", direction: "en-id", source: "The train leaves at seven in the morning.", reference: "Kereta berangkat jam tujuh pagi.", keywords: ["kereta", "tujuh"], note: "Leaves di sini artinya berangkat, bukan daun." },
  { id: "it6", cefr: "A2", direction: "id-en", source: "Bisakah Anda menunjukkan jalan ke stasiun?", reference: "Could you show me the way to the station?", keywords: ["way", "station"], note: "Could you... lebih sopan daripada Can you... untuk orang asing." },
  { id: "it7", cefr: "B1", direction: "id-en", source: "Saya sudah belajar bahasa Inggris selama dua tahun, tetapi saya masih gugup saat berbicara.", reference: "I have been learning English for two years, but I still feel nervous when speaking.", keywords: ["learning english", "two years", "nervous"], note: "Sudah ... selama = have been + verb-ing + for." },
  { id: "it8", cefr: "B1", direction: "en-id", source: "We need to finish this work before Friday, so let's start now.", reference: "Kita harus menyelesaikan pekerjaan ini sebelum Jumat, jadi mari mulai sekarang.", keywords: ["sebelum jumat", "mulai"], note: "So di tengah kalimat = jadi/oleh karena itu." },
  { id: "it9", cefr: "B1", direction: "id-en", source: "Menurut saya, latihan sedikit setiap hari lebih baik daripada belajar lama tapi jarang.", reference: "In my opinion, practicing a little every day is better than studying for a long time but rarely.", keywords: ["in my opinion", "every day", "better"], note: "Lebih baik daripada = better than." },
  { id: "it10", cefr: "B2", direction: "en-id", source: "Despite the rain, the farmers continued working in the fields.", reference: "Meskipun hujan, para petani tetap bekerja di sawah.", keywords: ["meskipun", "petani", "bekerja"], note: "Despite = meskipun, diikuti kata benda/frasa." },
  { id: "it11", cefr: "B2", direction: "id-en", source: "Jika kita bekerja sama, kita dapat menyelesaikan masalah ini lebih cepat.", reference: "If we work together, we can solve this problem faster.", keywords: ["if we work together", "solve", "faster"], note: "Kalimat pengandaian nyata: If + present, can + verb 1." },
  { id: "it12", cefr: "C1", direction: "en-id", source: "The report highlights the importance of long-term planning.", reference: "Laporan itu menyoroti pentingnya perencanaan jangka panjang.", keywords: ["laporan", "perencanaan", "jangka panjang"], note: "Highlights = menyoroti/menekankan, bukan menyinari." },
];

// ============================ TRANSLATOR & INTERPRETER ACADEMY ============================

export type AcademyModule = {
  id: string;
  title: string;
  cefr: StudioLevel;
  goal: string;
  explain: string;
  examples: { en: string; id: string; note: string }[];
  /** Latihan terjemahan: sumber -> jawaban acuan + kata kunci. */
  drills: { source: string; direction: "id-en" | "en-id"; reference: string; keywords: string[]; note: string }[];
};

export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: "ac-basic", title: "A. Basic Translation", cefr: "A1",
    goal: "Menerjemahkan kata, frasa, dan kalimat sederhana dengan urutan yang benar.",
    explain: "Urutan kalimat Inggris dan Indonesia mirip (subjek-kerja-objek), tapi ada beda penting: kata sifat sebelum kata benda (rumah besar = big house), dan kata kerja berubah bentuk menurut waktu (pergi kemarin = went). Penerjemah profesional menerjemahkan makna, bukan kata per kata.",
    examples: [
      { en: "a big house", id: "rumah besar", note: "Sifat dulu (big), baru benda (house). Kebalikan dari Indonesia." },
      { en: "She is a teacher.", id: "Dia seorang guru.", note: "Inggris butuh is; Indonesia tidak." },
      { en: "I went home yesterday.", id: "Saya pulang kemarin.", note: "Kemarin mengubah go menjadi went." },
    ],
    drills: [
      { source: "Saya punya rumah kecil.", direction: "id-en", reference: "I have a small house.", keywords: ["small house"], note: "Kecil sebelum rumah: small house." },
      { source: "My sister is a nurse.", direction: "en-id", reference: "Kakak/adik perempuan saya seorang perawat.", keywords: ["perawat"], note: "Sister bisa kakak atau adik perempuan; konteks menentukan." },
      { source: "Kami makan nasi setiap hari.", direction: "id-en", reference: "We eat rice every day.", keywords: ["eat rice", "every day"], note: "Kebiasaan: verb 1 tanpa -s untuk we." },
    ],
  },
  {
    id: "ac-context", title: "B. Contextual Translation", cefr: "B1",
    goal: "Memilih makna yang tepat berdasarkan konteks, termasuk idiom dan tingkat kesopanan.",
    explain: "Satu kata bisa berarti banyak hal: bank (bank sungai vs bank uang), run (lari vs mengelola). Idiom tidak bisa diterjemahkan harfiah: it's raining cats and dogs artinya hujan deras, bukan hujan kucing. Perhatikan juga formal vs santai: Thanks! vs Thank you very much for your assistance.",
    examples: [
      { en: "It is a piece of cake.", id: "Itu sangat mudah.", note: "Idiom: piece of cake = gampang sekali." },
      { en: "Break a leg!", id: "Semoga sukses! (untuk pertunjukan)", note: "Idiom penyemangat, bukan menyuruh patah kaki." },
      { en: "Could you help me, please?", id: "Bisakah Anda membantu saya?", note: "Formal/sopan untuk orang yang belum dikenal." },
    ],
    drills: [
      { source: "The test was a piece of cake.", direction: "en-id", reference: "Tesnya sangat mudah.", keywords: ["mudah"], note: "Idiom, jangan terjemahkan jadi kue." },
      { source: "Jangan menyerah, kamu pasti bisa!", direction: "id-en", reference: "Don't give up, you can do it!", keywords: ["give up"], note: "Menyerah = give up (phrasal verb)." },
      { source: "I am feeling under the weather today.", direction: "en-id", reference: "Saya merasa kurang enak badan hari ini.", keywords: ["kurang enak badan"], note: "Under the weather = tidak enak badan." },
    ],
  },
  {
    id: "ac-pro", title: "C. Professional Translation", cefr: "B2",
    goal: "Menerjemahkan email, dokumen, dan percakapan kerja dengan nada profesional.",
    explain: "Teks profesional menuntut nada yang tepat: sopan, jelas, tanpa slang. Frasa baku email: I hope this email finds you well (semoga Anda sehat), Please find attached... (terlampir...), Looking forward to your reply (menantikan balasan Anda). Istilah teknis harus konsisten di seluruh dokumen.",
    examples: [
      { en: "Please find the report attached.", id: "Terlampir laporan yang dimaksud.", note: "Frasa baku email untuk lampiran." },
      { en: "I look forward to hearing from you.", id: "Saya menantikan kabar dari Anda.", note: "Penutup email profesional." },
      { en: "The meeting has been postponed until Monday.", id: "Rapat ditunda sampai hari Senin.", note: "Postponed = ditunda (formal), bukan delayed saja." },
    ],
    drills: [
      { source: "Terima kasih atas waktu dan perhatian Anda.", direction: "id-en", reference: "Thank you for your time and attention.", keywords: ["thank you", "time", "attention"], note: "Penutup presentasi/email formal." },
      { source: "We apologize for any inconvenience caused.", direction: "en-id", reference: "Kami mohon maaf atas ketidaknyamanan yang ditimbulkan.", keywords: ["mohon maaf", "ketidaknyamanan"], note: "Frasa baku layanan pelanggan." },
      { source: "Mohon konfirmasi kehadiran Anda sebelum hari Jumat.", direction: "id-en", reference: "Please confirm your attendance before Friday.", keywords: ["confirm", "attendance", "friday"], note: "Kehadiran = attendance dalam konteks acara/rapat." },
    ],
  },
  {
    id: "ac-consecutive", title: "D. Consecutive Interpretation", cefr: "B1",
    goal: "Mendengar, mengingat poin penting, lalu menerjemahkan setelah pembicara berhenti.",
    explain: "Interpreter konsekutif mendengar satu potong bicara (1-3 kalimat), mencatat kata kunci dan angka, lalu menyampaikan maknanya dalam bahasa lain. Latihannya: dengarkan kalimat, jangan langsung menerjemahkan kata pertama; tangkap ide utuhnya dulu, baru ucapkan.",
    examples: [
      { en: "Our village has three schools and one health center.", id: "Desa kami punya tiga sekolah dan satu puskesmas.", note: "Angka wajib tepat: three, one." },
      { en: "The price went up because of the long dry season.", id: "Harga naik karena musim kemarau yang panjang.", note: "Sebab-akibat harus utuh." },
    ],
    drills: [
      { source: "There are twenty students in my class, and most of them walk to school.", direction: "en-id", reference: "Ada dua puluh siswa di kelas saya, dan kebanyakan dari mereka berjalan kaki ke sekolah.", keywords: ["dua puluh", "siswa", "berjalan"], note: "Tangkap angka dan ide kedua sebelum menerjemahkan." },
      { source: "Besok kami akan memanen padi, jadi kami mulai bekerja jam lima pagi.", direction: "id-en", reference: "Tomorrow we will harvest the rice, so we start working at five in the morning.", keywords: ["tomorrow", "harvest", "five"], note: "Jam dan rencana masa depan harus tepat." },
    ],
  },
  {
    id: "ac-simultaneous", title: "E. Simultaneous Interpretation", cefr: "B2",
    goal: "Menerjemahkan sambil mendengar, dengan jeda pendek dan makna tetap akurat.",
    explain: "Interpreter simultan mulai bicara beberapa detik setelah pembicara, sambil terus mendengar. Keterampilan intinya: memotong kalimat jadi potongan makna kecil dan tidak menunggu kalimat selesai. Di aplikasi ini latihannya bertahap: dengarkan potongan pendek, ucapkan terjemahannya segera, lanjut potongan berikutnya.",
    examples: [
      { en: "Welcome to our village / we are happy / to see you today.", id: "Selamat datang di desa kami / kami senang / bertemu Anda hari ini.", note: "Potong per makna, bukan per kata." },
      { en: "This program helps farmers / learn new skills / and earn more income.", id: "Program ini membantu petani / belajar keterampilan baru / dan mendapat penghasilan lebih.", note: "Jaga urutan ide agar tidak tertinggal." },
    ],
    drills: [
      { source: "Thank you for coming today, we hope you enjoy your visit.", direction: "en-id", reference: "Terima kasih sudah datang hari ini, semoga Anda menikmati kunjungan Anda.", keywords: ["terima kasih", "datang", "kunjungan"], note: "Ucapkan segera setelah mendengar, jangan tunggu sempurna." },
      { source: "Kami belajar bahasa Inggris agar bisa bekerja dan bepergian ke luar negeri.", direction: "id-en", reference: "We learn English so we can work and travel abroad.", keywords: ["learn english", "work", "travel"], note: "Agar bisa = so we can." },
    ],
  },
  {
    id: "ac-eval", title: "F. Translation Evaluation", cefr: "B2",
    goal: "Menilai terjemahan: akurasi, kelengkapan, naturalness, konteks, grammar, terminologi.",
    explain: "Terjemahan yang baik dinilai dari enam hal: akurasi (makna benar), kelengkapan (tidak ada yang hilang/ditambah), naturalness (terdengar wajar), konteks (nada tepat), grammar (tata bahasa benar), terminologi (istilah konsisten). Latihan di bawah: terjemahkan, lalu nilai sendiri dengan enam kriteria itu sebelum melihat acuan.",
    examples: [
      { en: "She made a decision.", id: "Dia mengambil keputusan.", note: "Make a decision = mengambil keputusan, bukan membuat keputusan secara harfiah dalam semua konteks." },
      { en: "The medicine should be taken twice a day.", id: "Obat ini harus diminum dua kali sehari.", note: "Taken untuk obat = diminum/dikonsumsi." },
    ],
    drills: [
      { source: "Keputusan itu dibuat setelah diskusi yang panjang.", direction: "id-en", reference: "The decision was made after a long discussion.", keywords: ["decision", "long discussion"], note: "Pasif: was made. Nilai akurasi dan naturalness versimu." },
      { source: "Regular exercise improves both physical and mental health.", direction: "en-id", reference: "Olahraga teratur meningkatkan kesehatan fisik dan mental.", keywords: ["olahraga", "kesehatan fisik", "mental"], note: "Both... and... = baik... maupun...; boleh diringkas bila makna utuh." },
    ],
  },
];
