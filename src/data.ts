// Kurikulum Belajar Bahasa Inggris (standalone).
// Unit inti + unit tema dari bank kata (src/wordbank.ts), tersusun per level
// CEFR. Fase 2: 111 unit / 333 pelajaran (target ~110 unit tercapai).
// Fase 5: C1 diperdalam +8 unit → 119 unit / 357 pelajaran, bank 1.000 kata.
// Struktur modular: tambah tema di wordbank.ts tanpa
// mengubah kode lain. Jangan isi materi duplikat/kosong demi angka.

import { WORD_THEMES } from "./wordbank.ts";

export type Cefr = "A1" | "A2" | "B1" | "B2" | "C1";

export interface Unit {
  id: string;
  cefr: Cefr;
  title: string;
  goal: string;
  grammarTitle: string;
  grammar: string; // penjelasan sederhana bahasa Indonesia
  vocab: [string, string][]; // [Inggris, Indonesia]
  sentences: [string, string][]; // [Inggris, Indonesia]
}

const CORE_UNITS: Unit[] = [
  { id: "a1-sapa", cefr: "A1", title: "Sapa & Kenalan", goal: "Menyapa dan memperkenalkan diri.", grammarTitle: "I am / You are", grammar: "Untuk diri sendiri pakai “I am” (bukan “I is”). Untuk orang lain pakai “You are”. Contoh: I am happy. You are my friend.", vocab: [["hello","halo"],["morning","pagi"],["friend","teman"],["name","nama"],["happy","senang"],["thank you","terima kasih"]], sentences: [["Good morning, my friend.","Selamat pagi, temanku."],["My name is Ani.","Nama saya Ani."],["I am happy today.","Saya senang hari ini."]] },
  { id: "a1-benda", cefr: "A1", title: "Benda Sehari-hari", goal: "Menyebut benda di rumah dan kebutuhan dasar.", grammarTitle: "This is / That is", grammar: "“This is” untuk benda dekat, “That is” untuk benda jauh. Contoh: This is water. That is a house.", vocab: [["water","air"],["rice","nasi"],["house","rumah"],["phone","telepon"],["medicine","obat"],["food","makanan"]], sentences: [["I drink water.","Saya minum air."],["This is my house.","Ini rumah saya."],["I need medicine.","Saya butuh obat."]] },
  { id: "a1-verb", cefr: "A1", title: "Kata Kerja Dasar", goal: "Memakai verb dasar dalam kalimat pendek.", grammarTitle: "I + verb 1", grammar: "Setelah “I”, pakai verb 1 apa adanya: I eat, I drink, I go. Jangan tambah -s dan jangan pakai “am”: bukan “I am go”.", vocab: [["eat","makan"],["drink","minum"],["sleep","tidur"],["buy","beli"],["like","suka"],["go","pergi"]], sentences: [["I eat rice.","Saya makan nasi."],["I like fish.","Saya suka ikan."],["I go to school.","Saya pergi ke sekolah."]] },
  { id: "a1-rasa", cefr: "A1", title: "Perasaan & Kondisi", goal: "Mengatakan kondisi diri: lapar, haus, capek, sakit.", grammarTitle: "I am + kata kondisi", grammar: "Kondisi memakai “I am”: I am hungry (lapar), I am tired (capek), I am sick (sakit). Bukan “I hungry”.", vocab: [["hungry","lapar"],["thirsty","haus"],["tired","capek"],["sick","sakit"],["want","mau"],["need","butuh"]], sentences: [["I am hungry. I eat rice.","Saya lapar. Saya makan nasi."],["I need sleep.","Saya butuh tidur."],["I want water.","Saya mau air."]] },
  { id: "a1-tempat", cefr: "A1", title: "Tempat & Angka", goal: "Pergi ke tempat umum dan menyebut angka 1–10.", grammarTitle: "go to + tempat", grammar: "“I go to the market” = saya pergi ke pasar. Tempat umum biasanya memakai “the”: the market, the school, the pharmacy.", vocab: [["market","pasar"],["school","sekolah"],["pharmacy","apotek"],["today","hari ini"],["one","satu"],["ten","sepuluh"]], sentences: [["I go to the market today.","Saya pergi ke pasar hari ini."],["I go to the pharmacy.","Saya pergi ke apotek."],["I have ten books.","Saya punya sepuluh buku."]] },
  { id: "a2-kemarin", cefr: "A2", title: "Kemarin (Verb 2)", goal: "Menceritakan kejadian kemarin dengan verb 2.", grammarTitle: "Verb 2 untuk masa lalu", grammar: "Kejadian yang sudah lewat memakai verb 2: go → went, eat → ate, buy → bought. “Yesterday I went to the market.”", vocab: [["yesterday","kemarin"],["went","pergi (lampau)"],["ate","makan (lampau)"],["bought","beli (lampau)"],["saw","melihat (lampau)"],["came","datang (lampau)"]], sentences: [["Yesterday I went to the market.","Kemarin saya pergi ke pasar."],["I ate rice yesterday.","Saya makan nasi kemarin."],["She came to my house.","Dia datang ke rumah saya."]] },
  { id: "a2-rutinitas", cefr: "A2", title: "Rutinitas Harian", goal: "Menceritakan kebiasaan setiap hari.", grammarTitle: "He/She + verb-s", grammar: "Untuk he/she/it, verb 1 ditambah -s: He eats, She goes. Untuk I/you/we/they tanpa -s: They eat.", vocab: [["always","selalu"],["usually","biasanya"],["wake up","bangun"],["work","bekerja"],["study","belajar"],["night","malam"]], sentences: [["I wake up in the morning.","Saya bangun di pagi hari."],["She studies at night.","Dia belajar di malam hari."],["He works every day.","Dia bekerja setiap hari."]] },
  { id: "a2-belanja", cefr: "A2", title: "Belanja & Makanan", goal: "Bertanya harga dan memesan makanan.", grammarTitle: "How much is it?", grammar: "Bertanya harga: “How much is it?” Memesan dengan sopan: “I would like …” (saya ingin …).", vocab: [["price","harga"],["cheap","murah"],["expensive","mahal"],["menu","menu"],["delicious","enak"],["bill","tagihan"]], sentences: [["How much is it?","Berapa harganya?"],["I would like fried rice.","Saya ingin nasi goreng."],["This food is delicious.","Makanan ini enak."]] },
  { id: "a2-arah", cefr: "A2", title: "Arah & Perjalanan", goal: "Bertanya dan memberi arah sederhana.", grammarTitle: "Where is …?", grammar: "“Where is the station?” = Di mana stasiun? Jawaban: “Turn left” (belok kiri), “Go straight” (lurus saja).", vocab: [["left","kiri"],["right","kanan"],["straight","lurus"],["near","dekat"],["far","jauh"],["station","stasiun"]], sentences: [["Where is the station?","Di mana stasiunnya?"],["Turn left at the market.","Belok kiri di pasar."],["The school is near my house.","Sekolahnya dekat rumah saya."]] },
  { id: "a2-banding", cefr: "A2", title: "Membandingkan", goal: "Membandingkan dua hal: lebih besar, lebih murah.", grammarTitle: "more / -er than", grammar: "Kata pendek tambah -er: bigger than. Kata panjang pakai more: more expensive than. “than” artinya “daripada”.", vocab: [["bigger","lebih besar"],["smaller","lebih kecil"],["better","lebih baik"],["faster","lebih cepat"],["than","daripada"],["most","paling"]], sentences: [["This house is bigger than that one.","Rumah ini lebih besar daripada yang itu."],["Rice is cheaper than bread here.","Nasi lebih murah daripada roti di sini."],["She is faster than me.","Dia lebih cepat daripada saya."]] },
  { id: "b1-perfect", cefr: "B1", title: "Sudah Pernah (Verb 3)", goal: "Mengatakan pengalaman dengan have/has + verb 3.", grammarTitle: "have/has + verb 3", grammar: "Pengalaman sampai sekarang: “I have eaten” (saya sudah makan), “She has gone” (dia sudah pergi). Verb 3 dipakai setelah have/has.", vocab: [["already","sudah"],["ever","pernah"],["never","tidak pernah"],["just","baru saja"],["since","sejak"],["yet","belum"]], sentences: [["I have already eaten.","Saya sudah makan."],["Have you ever been to Jakarta?","Apakah kamu pernah ke Jakarta?"],["She has just arrived.","Dia baru saja tiba."]] },
  { id: "b1-opini", cefr: "B1", title: "Pendapat & Alasan", goal: "Menyampaikan pendapat dengan alasan.", grammarTitle: "I think … because …", grammar: "“I think” = menurut saya. Tambah “because” untuk alasan: I think English is useful because it opens jobs.", vocab: [["think","berpikir/menurut"],["because","karena"],["useful","berguna"],["important","penting"],["agree","setuju"],["opinion","pendapat"]], sentences: [["I think practice is important.","Menurut saya latihan itu penting."],["I agree with you.","Saya setuju denganmu."],["English is useful because many jobs need it.","Bahasa Inggris berguna karena banyak pekerjaan membutuhkannya."]] },
  { id: "b1-cerita", cefr: "B1", title: "Bercerita", goal: "Menceritakan kejadian berurutan.", grammarTitle: "First, then, finally", grammar: "Penanda urutan membuat cerita jelas: First (pertama), then (lalu), after that (setelah itu), finally (akhirnya).", vocab: [["first","pertama"],["then","lalu"],["finally","akhirnya"],["suddenly","tiba-tiba"],["story","cerita"],["happened","terjadi"]], sentences: [["First, I woke up early.","Pertama, saya bangun pagi."],["Then I went to the rice field.","Lalu saya pergi ke sawah."],["Finally, we went home.","Akhirnya, kami pulang."]] },
  { id: "b1-kerja", cefr: "B1", title: "Kerja & Rencana", goal: "Berbicara tentang pekerjaan dan rencana.", grammarTitle: "will / going to", grammar: "Rencana yang sudah diputuskan: “I am going to study.” Janji/keputusan spontan: “I will help you.”", vocab: [["job","pekerjaan"],["meeting","rapat"],["plan","rencana"],["tomorrow","besok"],["help","membantu"],["team","tim"]], sentences: [["I am going to study tonight.","Saya akan belajar malam ini."],["I will help you tomorrow.","Saya akan membantumu besok."],["We have a meeting today.","Kami ada rapat hari ini."]] },
  { id: "b2-syarat", cefr: "B2", title: "Pengandaian", goal: "Memakai kalimat pengandaian if.", grammarTitle: "If + present, will …", grammar: "Kemungkinan nyata: “If it rains, we will stay home.” Pengandaian tidak nyata: “If I were rich, I would travel.”", vocab: [["if","jika"],["would","akan (pengandaian)"],["unless","kecuali jika"],["possible","mungkin"],["result","hasil"],["instead","sebagai gantinya"]], sentences: [["If it rains, we will stay home.","Jika hujan, kami akan tetap di rumah."],["If I were rich, I would travel.","Seandainya saya kaya, saya akan bepergian."],["Call me if you need help.","Telepon saya jika kamu butuh bantuan."]] },
  { id: "b2-diskusi", cefr: "B2", title: "Diskusi & Argumen", goal: "Menyampaikan argumen yang terstruktur.", grammarTitle: "However / therefore", grammar: "“However” = namun (kontras). “Therefore” = oleh karena itu (kesimpulan). Keduanya membuat argumen terdengar rapi.", vocab: [["however","namun"],["therefore","oleh karena itu"],["evidence","bukti"],["argument","argumen"],["conclude","menyimpulkan"],["view","pandangan"]], sentences: [["However, the cost is high.","Namun, biayanya tinggi."],["Therefore, we should practice daily.","Oleh karena itu, kita harus berlatih setiap hari."],["The evidence supports this view.","Buktinya mendukung pandangan ini."]] },
  { id: "b2-profesional", cefr: "B2", title: "Komunikasi Profesional", goal: "Email dan percakapan kerja yang sopan.", grammarTitle: "Could you …? / I would appreciate …", grammar: "Permintaan sopan memakai “Could you please …?” dan “I would appreciate your help.” Hindari perintah langsung ke atasan/klien.", vocab: [["please","tolong/silakan"],["appreciate","menghargai"],["schedule","jadwal"],["deadline","tenggat"],["confirm","mengonfirmasi"],["regards","salam hormat"]], sentences: [["Could you please confirm the schedule?","Bisakah Anda mengonfirmasi jadwalnya?"],["I would appreciate your help.","Saya akan sangat menghargai bantuan Anda."],["The deadline is Friday.","Tenggatnya hari Jumat."]] },
  { id: "c1-nuansa", cefr: "C1", title: "Nuansa & Idiom", goal: "Memahami ungkapan tidak harfiah.", grammarTitle: "Idiom tidak diterjemahkan kata per kata", grammar: "“Break the ice” bukan memecah es, tapi mencairkan suasana. Idiom dipahami dari konteks, bukan kata per kata.", vocab: [["break the ice","mencairkan suasana"],["piece of cake","sangat mudah"],["under the weather","kurang enak badan"],["once in a while","sesekali"],["in the long run","dalam jangka panjang"],["take into account","mempertimbangkan"]], sentences: [["A joke can break the ice.","Lelucon bisa mencairkan suasana."],["In the long run, practice wins.","Dalam jangka panjang, latihan yang menang."],["Take the weather into account.","Pertimbangkan cuacanya."]] },
  { id: "c1-akademik", cefr: "C1", title: "Menulis Akademik", goal: "Menulis argumen formal yang meyakinkan.", grammarTitle: "Furthermore / nevertheless", grammar: "“Furthermore” menambah bukti, “nevertheless” mengakui lawan argumen lalu tetap pada kesimpulan. Keduanya khas tulisan akademik.", vocab: [["furthermore","selain itu"],["nevertheless","meskipun demikian"],["significant","signifikan"],["approach","pendekatan"],["factor","faktor"],["overall","secara keseluruhan"]], sentences: [["Furthermore, the results are significant.","Selain itu, hasilnya signifikan."],["Nevertheless, the approach works.","Meskipun demikian, pendekatannya berhasil."],["Overall, the plan is sound.","Secara keseluruhan, rencananya masuk akal."]] },
];

// Unit tema dari bank kata: kosakata + contoh kalimatnya jadi materi unit.
const THEME_UNITS: Unit[] = WORD_THEMES.map((theme) => ({
  id: theme.id,
  cefr: theme.cefr,
  title: theme.title,
  goal: theme.goal,
  grammarTitle: theme.grammarTitle,
  grammar: theme.grammar,
  vocab: theme.words.map(([en, id]) => [en, id] as [string, string]),
  sentences: theme.words.map(([, , example, exampleId]) => [example, exampleId] as [string, string]),
}));

// Urutan peta per level: unit inti level itu, lalu unit tema level itu.
// Id pelajaran lama tidak berubah, jadi progres pengguna lama tetap utuh;
// unit baru menyambung di levelnya masing-masing.
export const UNITS: Unit[] = (["A1", "A2", "B1", "B2", "C1"] as Cefr[]).flatMap((cefr) => [
  ...CORE_UNITS.filter((u) => u.cefr === cefr),
  ...THEME_UNITS.filter((u) => u.cefr === cefr),
]);

export interface Lesson {
  id: string;
  unit: Unit;
  unitIndex: number;
  step: number; // 0 kata baru, 1 kalimat, 2 tantangan/checkpoint
  title: string;
  checkpoint: boolean;
}

export const LESSONS: Lesson[] = UNITS.flatMap((unit, unitIndex) =>
  [0, 1, 2].map((step) => ({
    id: `${unit.id}-${step + 1}`,
    unit,
    unitIndex,
    step,
    title: step === 0 ? "Kata Baru" : step === 1 ? "Kalimat" : "Tantangan Unit",
    checkpoint: step === 2,
  })),
);

// Belajar Verb — jalur sendiri yang terlihat, bukan tersembunyi di materi umum.
export const VERBS: [string, string, string, string][] = [
  // [verb1, verb2, verb3, arti]
  ["go","went","gone","pergi"],["eat","ate","eaten","makan"],["drink","drank","drunk","minum"],
  ["buy","bought","bought","beli"],["see","saw","seen","melihat"],["come","came","come","datang"],
  ["sleep","slept","slept","tidur"],["work","worked","worked","bekerja"],["study","studied","studied","belajar"],
  ["speak","spoke","spoken","berbicara"],["write","wrote","written","menulis"],["read","read","read","membaca"],
  ["take","took","taken","mengambil"],["give","gave","given","memberi"],["make","made","made","membuat"],
  ["know","knew","known","tahu"],["think","thought","thought","berpikir"],["feel","felt","felt","merasa"],
  ["help","helped","helped","membantu"],["like","liked","liked","suka"],["want","wanted","wanted","mau"],
  ["need","needed","needed","butuh"],["live","lived","lived","tinggal"],["play","played","played","bermain"],
  ["walk","walked","walked","berjalan"],["run","ran","run","berlari"],["sit","sat","sat","duduk"],
  ["stand","stood","stood","berdiri"],
];

export const SPEAKING_MODES = [
  { id: "daily", icon: "💬", title: "Percakapan Sehari-hari", desc: "Kenalan, pesan makanan, belanja, tanya arah.",
    prompts: ["Introduce yourself in English.", "Order food at a small restaurant.", "Ask for directions to the station."],
    promptsId: ["Perkenalkan dirimu dalam bahasa Inggris.", "Pesan makanan di restoran kecil.", "Tanya arah ke stasiun."],
    examples: ["Hello, my name is Ani. I am from Indonesia. Nice to meet you.", "I would like fried rice and water, please.", "Excuse me, where is the station?"] },
  { id: "public", icon: "🎤", title: "Bicara di Depan Orang", desc: "Bicara di depan orang, pelan-pelan berani.",
    prompts: ["Give a 30-second speech about your village.", "Present one idea you care about.", "Tell a short story with a beginning and an end."],
    promptsId: ["Beri pidato 30 detik tentang desamu.", "Sampaikan satu ide yang penting bagimu.", "Ceritakan cerita pendek dengan awal dan akhir."],
    examples: ["Good morning. My village is small and green. I love it very much.", "I think learning English is important because it opens many jobs.", "First, I woke up early. Then I went to the market. Finally, I went home."] },
  { id: "pronunciation", icon: "🔊", title: "Tiru Bunyi", desc: "Latihan bunyi, tekanan kata, dan intonasi. Dengarkan, lalu tirukan kalimatnya.",
    prompts: ["I would like a cup of coffee, please.", "She sells fresh fish at the market.", "Thank you very much for your help."],
    promptsId: ["Saya ingin secangkir kopi, tolong.", "Dia menjual ikan segar di pasar.", "Terima kasih banyak atas bantuanmu."],
    examples: ["I would like a cup of coffee, please.", "She sells fresh fish at the market.", "Thank you very much for your help."] },
  { id: "freetalk", icon: "🌿", title: "Ngobrol Bebas", desc: "Ngobrol bebas dengan Qori, tanpa skrip.",
    prompts: ["Talk about your day today.", "Talk about your favorite food.", "Talk about your dream job."],
    promptsId: ["Ceritakan harimu hari ini.", "Ceritakan makanan favoritmu.", "Ceritakan pekerjaan impianmu."],
    examples: ["Today I woke up early and went to the rice field.", "My favorite food is fried rice because it is delicious.", "My dream job is a teacher. I want to help children learn."] },
  { id: "debate", icon: "⚖️", title: "Beri Pendapat", desc: "Sampaikan pendapat dan alasanmu.",
    prompts: ["Is learning English important? Why?", "Should students use phones in class?", "City life or village life: which is better?"],
    promptsId: ["Apakah belajar bahasa Inggris penting? Kenapa?", "Bolehkah siswa memakai HP di kelas?", "Hidup di kota atau desa: mana yang lebih baik?"],
    examples: ["I think English is important because many jobs need it.", "In my opinion, phones are useful, but students must focus.", "I think village life is better because the air is clean."] },
  { id: "interpreter", icon: "🌐", title: "Latihan Menerjemahkan", desc: "Terjemahkan lisan Indonesia ⇄ Inggris.",
    prompts: ["Terjemahkan ke Inggris: Saya pergi ke pasar kemarin.", "Translate to Indonesian: She has already eaten lunch.", "Terjemahkan ke Inggris: Bisakah Anda membantu saya?"],
    promptsId: ["Ucapkan artinya dalam bahasa Inggris.", "Ucapkan artinya dalam bahasa Indonesia.", "Ucapkan artinya dalam bahasa Inggris."],
    examples: ["I went to the market yesterday.", "Dia sudah makan siang.", "Could you help me, please?"] },
] as const;
