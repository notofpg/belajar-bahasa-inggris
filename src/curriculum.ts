// Kurikulum Belajar Bahasa Inggris: CEFR A1 -> C1, bertahap, penjelasan bahasa Indonesia.
// Setiap pelajaran: penjelasan, contoh + terjemahan + catatan penggunaan,
// kosakata, kalimat latihan, poin grammar, dan (sebagian) bacaan/dialog.
// Jenis latihan dibangkitkan dari data ini di exercises.ts.

import {
  BANK_LEVELS, BANK_THEMES, bankWords, type BankLevel, type BankWord,
} from "./wordbank";
import { BANK_A2_DIALOGUES, BANK_EXTRA_DIALOGUES } from "./bankextra";

export type Vocab = { en: string; id: string; example?: string; exampleId?: string };
export type Example = { en: string; id: string; note: string };
export type GrammarQ = { q: string; options: string[]; answer: string; why: string };
export type Reading = { text: string; q: string; options: string[]; answer: string };
// Pembicara dialog: karakter tetap Belajar Bahasa Inggris yang mengucapkan kalimat
// pertama, agar avatar + nama di soal percakapan selalu cocok dengan isinya.
export type SpeakerId = "friend" | "seller" | "teacher" | "tourist" | "you";
export type Dialogue = { line: string; lineId?: string; speaker: SpeakerId; options: string[]; answer: string; why: string };

export type Lesson = {
  id: string;
  title: string;
  goal: string;
  explain: string;
  examples: Example[];
  vocab: Vocab[];
  sentences: Vocab[];
  grammar: GrammarQ;
  reading?: Reading;
  dialogue?: Dialogue;
};

export type Unit = {
  id: string;
  cefr: string;
  title: string;
  desc: string;
  color: string;
  dark: string;
  icon: string;
  lessons: Lesson[];
};

const v = (pairs: [string, string][]): Vocab[] => pairs.map(([en, id]) => ({ en, id }));
const ex = (rows: [string, string, string][]): Example[] =>
  rows.map(([en, id, note]) => ({ en, id, note }));

export const UNITS: Unit[] = [
  {
    id: "u1", cefr: "A1", title: "Salam & Perkenalan", desc: "Menyapa dan memperkenalkan diri",
    color: "#58cc02", dark: "#46a302", icon: "hand",
    lessons: [
      {
        id: "u1l1", title: "Halo, Dunia!", goal: "Menyapa orang dan bilang nama kamu",
        explain: "\"Hello\" = halo, \"Hi\" = hai (lebih santai). Bilang nama: \"My name is Andi\" (nama saya Andi) atau \"I am Andi\" (saya Andi). Ditanya \"What is your name?\" (siapa namamu?), jawab \"My name is ...\" + namamu. \"Friend\" = teman: \"Hello, my friend\" (halo, temanku). Frasa utuh: \"Nice to meet you\" = senang bertemu kamu; \"Thank you very much\" = terima kasih banyak. \"Please\" = tolong/silakan. Berpisah: \"Goodbye\" (selamat tinggal).",
        examples: ex([
          ["Hello! My name is Andi.", "Halo! Nama saya Andi.", "Dipakai saat pertama bertemu orang."],
          ["Hi, I am Sari.", "Hai, saya Sari.", "\"Hi\" lebih santai, untuk teman."],
          ["Nice to meet you.", "Senang bertemu kamu.", "Dijawab: \"Nice to meet you too.\""],
        ]),
        vocab: [
          ...v([["hello", "halo"], ["hi", "hai"], ["name", "nama"]]),
          { en: "friend", id: "teman", example: "Hello, my friend.", exampleId: "Halo, temanku." },
          ...v([["please", "tolong / silakan"], ["thank you", "terima kasih"], ["goodbye", "selamat tinggal / sampai jumpa"]]),
        ],
        sentences: v([
          ["My name is Andi", "Nama saya Andi"],
          ["Hello, my friend", "Halo, temanku"],
          ["Nice to meet you", "Senang bertemu kamu"],
          ["Thank you very much", "Terima kasih banyak"],
        ]),
        grammar: { q: "___ name is Budi.", options: ["My", "I", "Is", "Am"], answer: "My", why: "\"My\" artinya \"-ku / saya punya\". Jadi \"My name\" = nama saya." },
        // r53: friend + goodbye diajarkan di penjelasan + pilihan dialog
        // ini. Dulu keduanya tidak ada di kalimat
        // pelajaran mana pun, jadi konteksnya diambil dari Bank Kata
        // ("My friend sits next to me") dan pemula nol disuruh
        // mengucapkan kata sits/next/me yang belum pernah diajarkan.
        dialogue: { line: "Hello! My name is Emma. What is your name?", lineId: "Halo! Nama saya Emma. Siapa namamu?", speaker: "tourist", options: ["My name is Andi.", "Hello, my friend.", "Goodbye, Emma.", "Thank you very much."], answer: "My name is Andi.", why: "Emma bertanya nama, jadi jawab dengan nama kamu: \"My name is ...\"" },
        // r54 (urutan soal Unit 1 langkah 7): bacaan pendek hanya
        // materi Pelajaran 1 yang sudah diajarkan.
        reading: { text: "Hello! My name is Emma. Nice to meet you. Thank you very much. Goodbye, my friend.", q: "Pilih kalimat yang ada di teks:", options: ["My name is Emma.", "My name is Andi.", "Hello, my friend.", "Goodbye, Emma."], answer: "My name is Emma." },
      },
      {
        id: "u1l2", title: "Apa Kabar?", goal: "Bertanya dan menjawab kabar",
        explain: "\"How are you?\" artinya \"Apa kabar?\". \"Today\" = hari ini, \"and\" = dan, \"very\" = sangat. Kata ganti: I = saya, you = kamu, he = dia laki-laki, she = dia perempuan, we = kami/kita, they = mereka. Pasangannya tetap: I am, he/she is, you/we/they are, lalu kata sifat. Benar: \"I am very happy\" (saya sangat senang). Salah: \"I is happy\" — untuk I pasangannya am, bukan is.",
        examples: ex([
          ["How are you today?", "Apa kabarmu hari ini?", "Pertanyaan sopan setiap bertemu."],
          ["I am fine, thank you.", "Saya baik, terima kasih.", "Jawaban paling umum."],
          ["I am tired today.", "Saya capek hari ini.", "Jujur juga boleh, tidak harus selalu \"fine\"."],
        ]),
        vocab: v([["happy", "senang"], ["tired", "capek"], ["hungry", "lapar"], ["thirsty", "haus"], ["sick", "sakit"], ["fine", "baik-baik saja"], ["today", "hari ini"], ["very", "sangat"]]),
        sentences: v([
          ["How are you today", "Apa kabarmu hari ini"],
          ["I am very happy today", "Saya sangat senang hari ini"],
          ["I am hungry and thirsty", "Saya lapar dan haus"],
          ["She is sick today", "Dia (perempuan) sakit hari ini"],
        ]),
        grammar: { q: "I ___ happy.", options: ["am", "is", "are", "my"], answer: "am", why: "Untuk \"I\" (saya) pasangannya selalu \"am\": I am." },
        dialogue: { line: "Hi! How are you?", lineId: "Hai! Apa kabarmu?", speaker: "friend", options: ["I am fine, thank you.", "My name is Andi.", "I live in Jakarta.", "Goodbye, my friend."], answer: "I am fine, thank you.", why: "\"How are you?\" menanyakan kabar, jawab dengan kondisi kamu." },
        // r54 langkah 7: bacaan pendek hanya materi Pelajaran 1-2.
        reading: { text: "Hi! My name is Nara. How are you today? I am very happy today. Andi is tired today.", q: "Pilih kalimat yang benar tentang Nara:", options: ["I am very happy today.", "I am tired today.", "She is sick today.", "How are you today?"], answer: "I am very happy today." },
      },
      {
        id: "u1l3", title: "Dari Mana Kamu?", goal: "Bilang asal dan tempat tinggal",
        explain: "\"Where are you from?\" = \"Kamu dari mana?\". Jawab: \"I am from Indonesia\" (saya dari Indonesia). \"Where do you live?\" = kamu tinggal di mana? Jawab: \"I live in Jakarta\" (saya tinggal di Jakarta). \"A\" artinya sebuah/se-: a small village = sebuah desa kecil, a big city = sebuah kota besar. \"Near\" artinya dekat.",
        examples: ex([
          ["I am from Indonesia.", "Saya dari Indonesia.", "Menjawab asal negara."],
          ["I live in a small village.", "Saya tinggal di desa kecil.", "\"Live\" = tinggal."],
          ["Where do you live?", "Kamu tinggal di mana?", "Pertanyaan untuk teman baru."],
        ]),
        vocab: v([["country", "negara"], ["city", "kota"], ["village", "desa"], ["house", "rumah"], ["live", "tinggal"], ["from", "dari"]]),
        sentences: v([
          ["I am from Indonesia", "Saya dari Indonesia"],
          ["I live in a village", "Saya tinggal di sebuah desa"],
          ["My house is small", "Rumah saya kecil"],
          ["Jakarta is a big city", "Jakarta adalah kota besar"],
        ]),
        grammar: { q: "I live ___ Surabaya.", options: ["in", "from", "is", "my"], answer: "in", why: "Sebelum nama kota pakai \"in\": in Surabaya, in Jakarta." },
        reading: { text: "Hello! My name is Dewi. I am from Indonesia. I live in a small village. I live near a big city. I am happy today.", q: "Pilih kalimat yang benar tentang Dewi:", options: ["I live in a small village.", "I live in a big city.", "I am from a small village.", "My house is big."], answer: "I live in a small village." },
        // r54 langkah 3: dialog tempat tinggal, pengecoh hanya
        // materi yang sudah diajarkan sampai Pelajaran 3.
        dialogue: { line: "Hello! Where do you live?", lineId: "Halo! Kamu tinggal di mana?", speaker: "friend", options: ["I live in a small village.", "I am from Indonesia.", "My house is small.", "Hello, my friend."], answer: "I live in a small village.", why: "\"Where do you live?\" menanyakan tempat tinggal, jawab dengan \"I live in ...\"." },
      },
    ],
  },
  {
    id: "u2", cefr: "A1", title: "Keluarga & Rumah", desc: "Orang-orang dan benda di sekitarmu",
    color: "#1cb0f6", dark: "#1899d6", icon: "home",
    lessons: [
      {
        id: "u2l1", title: "Keluargaku", goal: "Menyebut anggota keluarga",
        explain: "\"This is my mother\" artinya \"Ini ibu saya\". Pakai \"this is\" untuk memperkenalkan satu orang. \"My\" = milik saya: my father (ayah saya), my sister (saudara perempuan saya).",
        examples: ex([
          ["This is my mother.", "Ini ibu saya.", "Saat memperkenalkan ibu ke teman."],
          ["My father is a farmer.", "Ayah saya seorang petani.", "\"A\" sebelum pekerjaan."],
          ["I have one brother.", "Saya punya satu saudara laki-laki.", "\"Have\" = punya."],
        ]),
        vocab: v([["mother", "ibu"], ["father", "ayah"], ["brother", "saudara laki-laki"], ["sister", "saudara perempuan"], ["family", "keluarga"], ["child", "anak"]]),
        sentences: v([
          ["This is my mother", "Ini ibu saya"],
          ["My family is small", "Keluarga saya kecil"],
          ["I love my family", "Saya sayang keluarga saya"],
          ["My sister is a teacher", "Saudara perempuan saya seorang guru"],
        ]),
        grammar: { q: "This ___ my father.", options: ["is", "am", "are", "my"], answer: "is", why: "\"This\" satu orang/benda, pasangannya \"is\"." },
      },
      {
        id: "u2l2", title: "Di Dalam Rumah", goal: "Nama ruangan dan benda rumah",
        explain: "Untuk bilang benda ada di suatu tempat: \"The book is on the table\" (buku ada di atas meja). \"On\" = di atas, \"in\" = di dalam, \"under\" = di bawah.",
        examples: ex([
          ["The cat is under the chair.", "Kucing ada di bawah kursi.", "\"Under\" = di bawah."],
          ["My phone is on the table.", "HP saya di atas meja.", "\"On\" = di atas permukaan."],
          ["The rice is in the kitchen.", "Nasinya ada di dapur.", "\"Kitchen\" = dapur."],
        ]),
        vocab: v([["kitchen", "dapur"], ["bedroom", "kamar tidur"], ["table", "meja"], ["chair", "kursi"], ["door", "pintu"], ["window", "jendela"]]),
        sentences: v([
          ["The door is open", "Pintunya terbuka"],
          ["My bedroom is clean", "Kamar tidur saya bersih"],
          ["The book is on the table", "Buku ada di atas meja"],
          ["Please close the window", "Tolong tutup jendelanya"],
        ]),
        grammar: { q: "The cat is ___ the table. (di bawah)", options: ["under", "on", "in", "from"], answer: "under", why: "\"Under\" artinya di bawah." },
      },
      {
        id: "u2l3", title: "Angka & Warna", goal: "Menghitung 1-10 dan warna dasar",
        explain: "Angka 1-10: one (1), two (2), three (3), four (4), five (5), six (6), seven (7), eight (8), nine (9), ten (10). Warna diletakkan sebelum benda: \"a red book\" = buku merah. Urutannya kebalik dari bahasa Indonesia! Kata benda di contoh: sky = langit, bag = tas, leaves = daun-daun.",
        examples: ex([
          ["I have three books.", "Saya punya tiga buku.", "Angka sebelum benda."],
          ["The sky is blue.", "Langitnya biru.", "Warna setelah \"is\" juga bisa."],
          ["She has a green bag.", "Dia punya tas hijau.", "Warna sebelum benda: green bag."],
        ]),
        vocab: v([["one", "satu (1)"], ["two", "dua (2)"], ["three", "tiga (3)"], ["four", "empat (4)"], ["five", "lima (5)"], ["six", "enam (6)"], ["seven", "tujuh (7)"], ["eight", "delapan (8)"], ["nine", "sembilan (9)"], ["ten", "sepuluh (10)"], ["red", "merah"], ["blue", "biru"], ["green", "hijau"], ["yellow", "kuning"], ["black", "hitam"], ["white", "putih"]]),
        sentences: v([
          ["I have two brothers", "Saya punya dua saudara laki-laki"],
          ["The bag is red", "Tasnya berwarna merah"],
          ["She has five books", "Dia punya lima buku"],
          ["The leaves are green", "Daun-daunnya hijau"],
        ]),
        grammar: { q: "A ___ book. (buku merah)", options: ["red", "blue", "green", "yellow"], answer: "red", why: "Warna sebelum benda: a red book (buku merah)." },
        reading: { text: "Rina has a small room. The walls are blue. She has two chairs, one table, and three green books on the table.", q: "Berapa buku yang Rina punya?", options: ["Three", "Two", "One", "Five"], answer: "Three" },
      },
    ],
  },
  {
    id: "u3", cefr: "A1", title: "Makanan & Minuman", desc: "Pesan makan dan bilang suka",
    color: "#ff9600", dark: "#e08600", icon: "food",
    lessons: [
      {
        id: "u3l1", title: "Makan & Minum", goal: "Kata kerja makan dan minum",
        explain: "\"Eat\" = makan, \"drink\" = minum. Pola kalimat: I eat rice (saya makan nasi). Untuk dia (he/she) tambah -s: He eats, She drinks.",
        examples: ex([
          ["I eat rice every day.", "Saya makan nasi setiap hari.", "\"Every day\" = setiap hari."],
          ["She drinks water.", "Dia minum air.", "She + drinks (tambah s)."],
          ["We eat together.", "Kami makan bersama.", "\"Together\" = bersama."],
        ]),
        vocab: v([["eat", "makan"], ["drink", "minum"], ["rice", "nasi"], ["water", "air"], ["fish", "ikan"], ["egg", "telur"]]),
        sentences: v([
          ["I eat rice and fish", "Saya makan nasi dan ikan"],
          ["I drink water", "Saya minum air"],
          ["She eats an egg", "Dia makan sebutir telur"],
          ["We eat together today", "Kami makan bersama hari ini"],
        ]),
        grammar: { q: "He ___ rice every day.", options: ["eats", "eat", "eating", "to eat"], answer: "eats", why: "Untuk he/she, kata kerja tambah -s: he eats." },
      },
      {
        id: "u3l2", title: "Aku Suka Ini", goal: "Bilang suka dan tidak suka",
        explain: "\"I like ...\" = saya suka ... . \"I don't like ...\" = saya tidak suka ... . Setelah like bisa benda atau kata kerja -ing: I like swimming (saya suka berenang).",
        examples: ex([
          ["I like coffee.", "Saya suka kopi.", "Suka + benda."],
          ["I don't like spicy food.", "Saya tidak suka makanan pedas.", "\"Don't\" = tidak (untuk I/you/we/they)."],
          ["Do you like tea?", "Apakah kamu suka teh?", "Pertanyaan ya/tidak pakai \"Do\"."],
        ]),
        vocab: v([["like", "suka"], ["coffee", "kopi"], ["tea", "teh"], ["milk", "susu"], ["bread", "roti"], ["sweet", "manis"]]),
        sentences: v([
          ["I like hot coffee", "Saya suka kopi panas"],
          ["She likes sweet tea", "Dia suka teh manis"],
          ["I drink milk every morning", "Saya minum susu setiap pagi"],
          ["Do you like bread", "Apakah kamu suka roti"],
        ]),
        grammar: { q: "I ___ like spicy food. (tidak suka)", options: ["don't", "am", "is", "are"], answer: "don't", why: "Untuk \"I\", bentuk tidaknya \"don't\"." },
        dialogue: { line: "Do you like coffee or tea?", speaker: "seller", options: ["I like coffee, please.", "I drink coffee every morning.", "Coffee is hot today.", "I buy coffee at the market."], answer: "I like coffee, please.", why: "Pertanyaan pilihan: jawab salah satu yang kamu suka." },
      },
      {
        id: "u3l3", title: "Di Warung", goal: "Memesan makanan dengan sopan",
        explain: "Untuk memesan dengan sopan: \"Can I have ...?\" (boleh saya minta ...?) atau \"I would like ...\" (saya mau ...). Selalu tambah \"please\" biar sopan.",
        examples: ex([
          ["Can I have fried rice, please?", "Boleh saya minta nasi goreng?", "\"Fried rice\" = nasi goreng."],
          ["I would like a glass of water.", "Saya mau segelas air.", "\"A glass of\" = segelas."],
          ["How much is it?", "Berapa harganya?", "Untuk bertanya harga."],
        ]),
        vocab: v([["please", "tolong / silakan"], ["buy", "membeli"], ["money", "uang"], ["cheap", "murah"], ["delicious", "enak / lezat"], ["hungry", "lapar"]]),
        sentences: v([
          ["Can I have fried rice please", "Boleh saya minta nasi goreng"],
          ["How much is it", "Berapa harganya"],
          ["This food is delicious", "Makanan ini enak"],
          ["I want to buy bread", "Saya mau membeli roti"],
        ]),
        grammar: { q: "Can I ___ a glass of water?", options: ["have", "has", "having", "to have"], answer: "have", why: "Setelah \"can\", kata kerja bentuk dasar: can have." },
        dialogue: { line: "Hello! What would you like?", speaker: "seller", options: ["I would like fried rice, please.", "I am hungry today.", "The food is delicious.", "I buy bread every day."], answer: "I would like fried rice, please.", why: "Pelayan bertanya pesananmu, jawab dengan \"I would like ...\"" },
      },
    ],
  },
  {
    id: "u4", cefr: "A1", title: "Rutinitas & Waktu", desc: "Kegiatan sehari-hari dan jam",
    color: "#ce82ff", dark: "#a560d8", icon: "clock",
    lessons: [
      {
        id: "u4l1", title: "Hariku", goal: "Kata kerja rutinitas harian",
        explain: "Rutinitas memakai present simple: I wake up (saya bangun), I go to work (saya pergi kerja). Tambah keterangan waktu: in the morning (di pagi hari), at night (di malam hari).",
        examples: ex([
          ["I wake up at five.", "Saya bangun jam lima.", "\"At\" sebelum jam."],
          ["I go to work in the morning.", "Saya pergi kerja di pagi hari.", "\"Go to work\" = pergi bekerja."],
          ["I sleep at ten at night.", "Saya tidur jam sepuluh malam.", "\"At night\" = pada malam hari."],
        ]),
        vocab: [
          ...v([["wake up", "bangun tidur"], ["sleep", "tidur"], ["work", "bekerja"], ["study", "belajar"], ["go", "pergi"], ["come", "datang"]]),
          // r53: student dipindah dari Unit 1 (spesifikasi Unit 1)
          // ke rutinitas/sekolah di sini, kata tidak hilang dari kursus.
          { en: "student", id: "pelajar", example: "I am a student.", exampleId: "Saya seorang pelajar." },
        ],
        sentences: v([
          ["I wake up early", "Saya bangun pagi-pagi"],
          ["I study English every day", "Saya belajar bahasa Inggris setiap hari"],
          ["She goes to school", "Dia pergi ke sekolah"],
          ["We sleep at night", "Kami tidur di malam hari"],
        ]),
        grammar: { q: "She ___ to school every day.", options: ["goes", "go", "going", "to go"], answer: "goes", why: "She + goes (go tambah -es)." },
      },
      {
        id: "u4l2", title: "Hari & Jam", goal: "Nama hari dan membaca jam",
        explain: "Hari: Monday (Senin), Tuesday (Selasa), Wednesday (Rabu), Thursday (Kamis), Friday (Jumat), Saturday (Sabtu), Sunday (Minggu). \"On Monday\" = pada hari Senin. \"What time is it?\" = jam berapa sekarang? Jam tepat: \"It is seven o'clock\" = sekarang jam tujuh tepat. Setengah jam: \"half past seven\" = jam setengah delapan (7.30). Menit: \"ten minutes past seven\" = jam tujuh lewat sepuluh menit (7.10). \"Clock\" = jam dinding, \"minute\" = menit, \"evening\" = sore/malam awal.",
        examples: ex([
          ["I study on Monday.", "Saya belajar pada hari Senin.", "\"On\" sebelum nama hari."],
          ["I work on Saturday.", "Saya bekerja pada hari Sabtu.", "\"On\" sebelum nama hari."],
          ["It is seven o'clock.", "Sekarang jam tujuh tepat.", "\"O'clock\" untuk jam tepat."],
        ]),
        vocab: v([["today", "hari ini"], ["tomorrow", "besok"], ["Monday", "Senin"], ["Tuesday", "Selasa"], ["Wednesday", "Rabu"], ["Thursday", "Kamis"], ["Friday", "Jumat"], ["Saturday", "Sabtu"], ["Sunday", "Minggu"], ["time", "waktu / jam"], ["o'clock", "jam tepat"], ["half past", "setengah jam lewat"], ["minute", "menit"], ["clock", "jam dinding"], ["evening", "sore / malam awal"]]),
        sentences: v([
          ["Today is a good day", "Hari ini adalah hari yang baik"],
          ["See you tomorrow", "Sampai jumpa besok"],
          ["I rest on Sunday", "Saya istirahat pada hari Minggu"],
          ["What time is it now", "Jam berapa sekarang"],
        ]),
        grammar: { q: "I study English ___ Monday.", options: ["on", "in", "at", "to"], answer: "on", why: "Sebelum nama hari pakai \"on\": on Monday." },
      },
      {
        id: "u4l3", title: "Sedang Apa?", goal: "Present continuous: sedang melakukan",
        explain: "Untuk yang sedang terjadi sekarang: am/is/are + kata kerja-ing. I am studying (saya sedang belajar). She is cooking (dia sedang memasak).",
        examples: ex([
          ["I am learning English now.", "Saya sedang belajar bahasa Inggris sekarang.", "\"Now\" = sekarang."],
          ["He is working in the field.", "Dia sedang bekerja di sawah/ladang.", "\"Field\" = ladang/sawah."],
          ["They are playing football.", "Mereka sedang bermain sepak bola.", "They + are + -ing."],
        ]),
        vocab: v([["now", "sekarang"], ["playing", "sedang bermain"], ["cooking", "sedang memasak"], ["reading", "sedang membaca"], ["writing", "sedang menulis"], ["waiting", "sedang menunggu"]]),
        sentences: v([
          ["I am studying now", "Saya sedang belajar sekarang"],
          ["She is cooking rice", "Dia sedang memasak nasi"],
          ["They are playing together", "Mereka sedang bermain bersama"],
          ["He is reading a book", "Dia sedang membaca buku"],
        ]),
        grammar: { q: "I ___ learning English now.", options: ["am", "is", "are", "do"], answer: "am", why: "I am + kata kerja-ing untuk \"sedang\"." },
        reading: { text: "It is Sunday morning. Budi is in the kitchen. He is cooking fried rice. His sister is reading a book in the bedroom. Their mother is drinking tea.", q: "Apa yang sedang Budi lakukan?", options: ["Cooking fried rice", "Reading a book", "Drinking tea", "Sleeping"], answer: "Cooking fried rice" },
      },
    ],
  },
];

// A2 -----------------------------------------------------------------------
UNITS.push(
  {
    id: "u5", cefr: "A2", title: "Kemarin & Masa Lalu", desc: "Verb 2 dan cerita kemarin",
    color: "#ff4b4b", dark: "#d33131", icon: "history",
    lessons: [
      {
        id: "u5l1", title: "Verb 2: Bentuk Lampau", goal: "Go-went, eat-ate, dan kata kerja lampau",
        explain: "Kata kerja punya 3 bentuk. Verb 1 untuk sekarang/kebiasaan, verb 2 untuk kemarin, verb 3 untuk \"sudah pernah\" (have + verb 3, diajarkan di B1). Contoh: go-went-gone (pergi), eat-ate-eaten (makan), buy-bought-bought (membeli), see-saw-seen (melihat). Pelajaran ini fokus verb 2. Kata penanda: yesterday (kemarin), last night (tadi malam).",
        examples: ex([
          ["Yesterday I went to the market.", "Kemarin saya pergi ke pasar.", "\"Went\" adalah verb 2 dari go."],
          ["She ate fried rice last night.", "Dia makan nasi goreng tadi malam.", "\"Ate\" verb 2 dari eat."],
          ["We bought a new phone.", "Kami membeli HP baru.", "\"Bought\" verb 2 dari buy."],
        ]),
        vocab: v([["yesterday", "kemarin"], ["went", "pergi (lampau)"], ["ate", "makan (lampau)"], ["bought", "membeli (lampau)"], ["saw", "melihat (lampau)"], ["market", "pasar"]]),
        sentences: v([
          ["Yesterday I went to school", "Kemarin saya pergi ke sekolah"],
          ["She bought a new bag", "Dia membeli tas baru"],
          ["We ate together last night", "Kami makan bersama tadi malam"],
          ["I saw a good film", "Saya menonton film yang bagus"],
        ]),
        grammar: { q: "Yesterday, I ___ to the market.", options: ["went", "go", "goes", "going"], answer: "went", why: "Ada \"yesterday\", jadi pakai verb 2: went." },
      },
      {
        id: "u5l2", title: "Dulu & Sekarang", goal: "Was/were dan verb beraturan -ed",
        explain: "\"Was/were\" adalah bentuk lampau dari am/is/are: I was tired (saya tadi capek). Banyak kata kerja lampau cukup tambah -ed: work -> worked, watch -> watched, play -> played.",
        examples: ex([
          ["I was sick yesterday.", "Saya sakit kemarin.", "I was = saya dulu/tadi."],
          ["They were happy at the party.", "Mereka senang di pesta itu.", "They were untuk jamak."],
          ["He worked in the field all day.", "Dia bekerja di ladang seharian.", "Work + ed = worked."],
        ]),
        vocab: v([["was", "adalah (lampau, tunggal)"], ["were", "adalah (lampau, jamak)"], ["worked", "bekerja (lampau)"], ["watched", "menonton (lampau)"], ["played", "bermain (lampau)"], ["last week", "minggu lalu"]]),
        sentences: v([
          ["I was very tired yesterday", "Saya sangat capek kemarin"],
          ["We played football last week", "Kami bermain sepak bola minggu lalu"],
          ["She watched a film last night", "Dia menonton film tadi malam"],
          ["They were at home", "Mereka ada di rumah"],
        ]),
        grammar: { q: "They ___ happy yesterday.", options: ["were", "was", "are", "is"], answer: "were", why: "They (jamak) + were untuk masa lalu." },
        reading: { text: "Last Sunday, Andi went to his grandmother's house. They cooked together and ate delicious food. In the afternoon, he played with his cousins. He was very happy.", q: "What did Andi do in the afternoon?", options: ["Played with his cousins", "Cooked alone", "Went to school", "Watched a film"], answer: "Played with his cousins" },
      },
      {
        id: "u5l3", title: "Bertanya tentang Kemarin", goal: "Did you ...? untuk pertanyaan lampau",
        explain: "Pertanyaan masa lalu pakai \"Did\": Did you eat? (apakah kamu sudah makan?). Setelah did, kata kerja kembali bentuk dasar: Did you go? bukan \"did you went\". Jawab: Yes, I did / No, I didn't.",
        examples: ex([
          ["Did you sleep well?", "Apakah kamu tidur nyenyak?", "Did + you + verb 1."],
          ["No, I didn't work yesterday.", "Tidak, saya tidak bekerja kemarin.", "\"Didn't\" = tidak (lampau)."],
          ["Where did she go?", "Dia pergi ke mana?", "Kata tanya + did + subjek + verb 1."],
        ]),
        vocab: v([["did", "apakah (lampau)"], ["didn't", "tidak (lampau)"], ["well", "dengan baik"], ["early", "pagi-pagi / awal"], ["late", "terlambat / larut"], ["again", "lagi"]]),
        sentences: v([
          ["Did you eat this morning", "Apakah kamu makan pagi ini"],
          ["I did not sleep well", "Saya tidak tidur nyenyak"],
          ["Where did you go yesterday", "Kamu pergi ke mana kemarin"],
          ["She came home late", "Dia pulang larut"],
        ]),
        grammar: { q: "Did you ___ to school yesterday?", options: ["go", "went", "goes", "gone"], answer: "go", why: "Setelah \"did\", pakai verb 1: did you go." },
        dialogue: { line: "Did you watch the film last night?", speaker: "friend", options: ["Yes, I did. It was great!", "Yes, I watch films every week.", "I watched a film last week.", "The film starts at seven."], answer: "Yes, I did. It was great!", why: "Pertanyaan \"Did you...?\" dijawab \"Yes, I did.\"" },
      },
    ],
  },
  {
    id: "u6", cefr: "A2", title: "Rencana & Masa Depan", desc: "Will, going to, dan janji",
    color: "#00c2a8", dark: "#009e88", icon: "rocket",
    lessons: [
      {
        id: "u6l1", title: "Besok Saya Akan...", goal: "Will untuk rencana dan janji",
        explain: "\"Will\" + verb 1 untuk masa depan: I will study tomorrow (saya akan belajar besok). Singkatannya: I'll. Untuk janji: I will help you (saya akan membantumu).",
        examples: ex([
          ["I will call you tonight.", "Saya akan meneleponmu malam ini.", "\"Tonight\" = malam ini."],
          ["It will rain tomorrow.", "Besok akan hujan.", "Untuk ramalan cuaca juga pakai will."],
          ["We will meet at seven.", "Kita akan bertemu jam tujuh.", "Membuat janji bertemu."],
        ]),
        vocab: v([["will", "akan"], ["tonight", "malam ini"], ["call", "menelepon"], ["meet", "bertemu"], ["help", "membantu"], ["soon", "segera"]]),
        sentences: v([
          ["I will study tonight", "Saya akan belajar malam ini"],
          ["She will help me tomorrow", "Dia akan membantu saya besok"],
          ["We will meet soon", "Kita akan segera bertemu"],
          ["I will call you later", "Saya akan meneleponmu nanti"],
        ]),
        grammar: { q: "I ___ help you tomorrow.", options: ["will", "am", "did", "was"], answer: "will", why: "\"Tomorrow\" (besok) -> will + verb 1." },
      },
      {
        id: "u6l2", title: "Sudah Ada Rencana", goal: "Going to untuk rencana pasti",
        explain: "\"Am/is/are going to\" + verb 1 untuk rencana yang sudah diputuskan: I am going to buy a motorbike (saya akan membeli motor - sudah direncanakan). Beda tipis dengan will yang lebih spontan.",
        examples: ex([
          ["I am going to visit my mother.", "Saya akan mengunjungi ibu saya.", "Rencana yang sudah pasti."],
          ["They are going to travel next month.", "Mereka akan bepergian bulan depan.", "\"Next month\" = bulan depan."],
          ["Look at the clouds! It is going to rain.", "Lihat awannya! Akan hujan.", "Tanda-tandanya sudah terlihat."],
        ]),
        vocab: v([["visit", "mengunjungi"], ["travel", "bepergian"], ["next week", "minggu depan"], ["plan", "rencana"], ["holiday", "liburan"], ["ticket", "tiket"]]),
        sentences: v([
          ["I am going to travel next week", "Saya akan bepergian minggu depan"],
          ["She is going to visit us", "Dia akan mengunjungi kami"],
          ["We are going to buy tickets", "Kami akan membeli tiket"],
          ["He is going to study hard", "Dia akan belajar dengan giat"],
        ]),
        grammar: { q: "She ___ going to visit us tomorrow.", options: ["is", "are", "am", "will"], answer: "is", why: "She is going to + verb 1." },
      },
      {
        id: "u6l3", title: "Bisa & Harus", goal: "Can, must, dan should",
        explain: "\"Can\" = bisa: I can swim. \"Must\" = harus (wajib): You must wear a helmet. \"Should\" = sebaiknya (saran): You should rest. \"May\" = boleh, untuk minta izin sopan: May I sit here? Setelah keempatnya, verb 1 tanpa to.",
        examples: ex([
          ["I can speak a little English.", "Saya bisa bicara sedikit bahasa Inggris.", "\"A little\" = sedikit."],
          ["You must stop here.", "Kamu harus berhenti di sini.", "Must untuk aturan wajib."],
          ["You should drink more water.", "Kamu sebaiknya minum lebih banyak air.", "Should untuk saran."],
        ]),
        vocab: v([["can", "bisa"], ["must", "harus"], ["should", "sebaiknya"], ["speak", "berbicara"], ["swim", "berenang"], ["drive", "mengemudi"]]),
        sentences: v([
          ["I can speak English a little", "Saya bisa bicara bahasa Inggris sedikit"],
          ["You should rest today", "Kamu sebaiknya istirahat hari ini"],
          ["We must go now", "Kita harus pergi sekarang"],
          ["Can you help me please", "Bisakah kamu membantu saya"],
        ]),
        grammar: { q: "You ___ wear a helmet. It is the rule.", options: ["must", "can", "may", "will"], answer: "must", why: "Aturan wajib memakai \"must\"." },
        dialogue: { line: "I feel sick today.", speaker: "friend", options: ["You should rest and drink water.", "I was sick yesterday.", "Are you hungry today?", "You can go to school now."], answer: "You should rest and drink water.", why: "Memberi saran memakai \"should\"." },
      },
    ],
  },
  {
    // r80 temuan vision r79: label unit hanya "Kota & Arah"
    // padahal pelajaran ketiganya Perbandingan — label sekarang
    // menyebut isi unitnya utuh.
    id: "u7", cefr: "A2", title: "Kota, Arah & Perbandingan", desc: "Bertanya jalan, belanja, dan membandingkan",
    color: "#ff86d0", dark: "#d95fb0", icon: "map",
    lessons: [
      {
        id: "u7l1", title: "Di Mana ...?", goal: "Bertanya lokasi dengan sopan",
        explain: "\"Excuse me, where is the station?\" = \"Permisi, di mana stasiun?\". Jawaban arah: turn left (belok kiri), turn right (belok kanan), go straight (lurus terus), near (dekat), far (jauh).",
        examples: ex([
          ["Excuse me, where is the bank?", "Permisi, di mana bank?", "\"Excuse me\" untuk membuka pertanyaan ke orang asing."],
          ["Go straight, then turn left.", "Lurus terus, lalu belok kiri.", "\"Then\" = lalu/kemudian."],
          ["The mosque is near the market.", "Masjidnya dekat pasar.", "\"Near\" = dekat."],
        ]),
        vocab: v([["station", "stasiun"], ["bank", "bank"], ["left", "kiri"], ["right", "kanan"], ["straight", "lurus"], ["near", "dekat"]]),
        sentences: v([
          ["Where is the station please", "Di mana stasiunnya"],
          ["Turn left at the bank", "Belok kiri di bank"],
          ["The market is near here", "Pasarnya dekat sini"],
          ["Go straight then turn right", "Lurus terus lalu belok kanan"],
        ]),
        grammar: { q: "Excuse me, where ___ the station?", options: ["is", "are", "am", "do"], answer: "is", why: "\"The station\" tunggal, pakai \"is\"." },
        dialogue: { line: "Excuse me, where is the hospital?", speaker: "tourist", options: ["Go straight and turn right.", "I am fine, thank you.", "My house is near the school.", "I went there yesterday."], answer: "Go straight and turn right.", why: "Pertanyaan arah dijawab dengan petunjuk jalan." },
      },
      {
        id: "u7l2", title: "Belanja", goal: "Harga, ukuran, dan memilih barang",
        explain: "\"How much is this shirt?\" = berapa harga baju ini? Untuk banyak: \"How much are these shoes?\". \"Too expensive\" = terlalu mahal. \"Can I try it on?\" = boleh saya coba?",
        examples: ex([
          ["How much is this bag?", "Berapa harga tas ini?", "Untuk satu barang: is."],
          ["It is too expensive for me.", "Itu terlalu mahal untuk saya.", "\"Too\" = terlalu."],
          ["Do you have a smaller size?", "Apakah ada ukuran yang lebih kecil?", "\"Smaller\" = lebih kecil."],
        ]),
        vocab: v([["shirt", "kemeja / baju"], ["shoes", "sepatu"], ["expensive", "mahal"], ["size", "ukuran"], ["try", "mencoba"], ["shop", "toko"]]),
        sentences: v([
          ["How much is this shirt", "Berapa harga baju ini"],
          ["These shoes are too expensive", "Sepatu ini terlalu mahal"],
          ["I want a smaller size", "Saya mau ukuran yang lebih kecil"],
          ["Can I try it on", "Boleh saya mencobanya"],
        ]),
        grammar: { q: "How much ___ these shoes?", options: ["are", "is", "am", "do"], answer: "are", why: "\"These shoes\" jamak, pakai \"are\"." },
        // r75 temuan vision r74: cerita/dialog Belanja harus masuk
        // akal dengan peran dan tanda yang jelas — pembeli bertanya
        // harga tas, penjual menjawab, pembeli menawar/mencoba.
        dialogue: { line: "This bag is fifty thousand rupiah.", speaker: "seller", options: ["It is too expensive for me.", "How much are these shoes?", "Can I try it on?", "I want a smaller size."], answer: "It is too expensive for me.", why: "Penjual menyebut harga tas; pembeli menanggapi harganya, bukan bertanya harga barang lain." },
      },
      {
        id: "u7l3", title: "Lebih Besar, Paling Besar", goal: "Perbandingan: bigger, the biggest",
        // r78+r79 temuan vision: pelajaran ini masih terasa padat.
        // Sekarang benar-benar satu pola saja: kata sifat pendek
        // -er than untuk dua benda, the -est untuk paling. More/most
        // kata panjang dan kata milik tidak lagi dijejalkan di sini;
        // good/better/the best satu pengecualian yang memang dipakai
        // kalimat pelajaran ini.
        explain: "Dua benda: big menjadi bigger than, lebih besar daripada. Paling di antara banyak: the biggest, paling besar. Kata pendek lain sama: \"fast, faster, the fastest\". Pengecualian: \"good, better, the best\".",
        examples: ex([
          ["Jakarta is bigger than my village.", "Jakarta lebih besar dari desa saya.", "Bigger + than."],
          ["This is the cheapest phone.", "Ini HP paling murah.", "The + cheapest."],
          ["This bag is smaller than that bag.", "Tas ini lebih kecil dari tas itu.", "Smaller + than."],
        ]),
        vocab: v([["bigger", "lebih besar"], ["smaller", "lebih kecil"], ["faster", "lebih cepat"], ["better", "lebih baik"], ["best", "paling baik / terbaik"], ["than", "daripada"]]),
        sentences: v([
          ["My house is bigger than your house", "Rumah saya lebih besar dari rumahmu"],
          ["This road is faster", "Jalan ini lebih cepat"],
          ["She is the best student", "Dia murid terbaik"],
          ["Today is better than yesterday", "Hari ini lebih baik dari kemarin"],
        ]),
        grammar: { q: "A car is ___ than a bicycle.", options: ["faster", "fastest", "more fast", "fast"], answer: "faster", why: "Membandingkan dua benda: faster than." },
        reading: { text: "Sinta wants to buy a bag. The blue bag is nice but expensive. The red bag is cheaper and bigger. She buys the red bag because she needs a big bag for school.", q: "Why does Sinta buy the red bag?", options: ["It is cheaper and bigger", "It is more expensive", "It is blue", "It is smaller"], answer: "It is cheaper and bigger" },
      },
    ],
  },
);

// B1 -----------------------------------------------------------------------
UNITS.push(
  {
    id: "u8", cefr: "B1", title: "Pengalaman Hidup", desc: "Present perfect: have you ever...?",
    color: "#7c5cff", dark: "#5f3fe0", icon: "star",
    lessons: [
      {
        id: "u8l1", title: "Pernahkah Kamu...?", goal: "Have/has + verb 3 untuk pengalaman",
        explain: "Present perfect: have/has + verb 3. Dipakai untuk pengalaman tanpa waktu pasti: I have visited Bali (saya pernah ke Bali). Verb 3: go-gone, eat-eaten, see-seen, visit-visited.",
        examples: ex([
          ["I have never eaten sushi.", "Saya belum pernah makan sushi.", "\"Never\" = tidak pernah."],
          ["Have you ever flown in a plane?", "Pernahkah kamu naik pesawat?", "\"Ever\" = pernah (dalam pertanyaan)."],
          ["She has visited three countries.", "Dia sudah mengunjungi tiga negara.", "She has + verb 3."],
        ]),
        vocab: v([["ever", "pernah"], ["never", "tidak pernah"], ["visited", "mengunjungi (verb 3)"], ["eaten", "makan (verb 3)"], ["seen", "melihat (verb 3; have seen = sudah melihat/pergi)"], ["experience", "pengalaman"]]),
        sentences: v([
          ["I have visited Bali twice", "Saya sudah mengunjungi Bali dua kali"],
          ["Have you ever eaten sushi", "Pernahkah kamu makan sushi"],
          ["I have seen a doctor", "Saya sudah pergi ke dokter"],
          ["We have seen that film", "Kami sudah menonton film itu"],
        ]),
        grammar: { q: "I have ___ sushi before.", options: ["eaten", "ate", "eat", "eating"], answer: "eaten", why: "Setelah have, pakai verb 3: eaten." },
      },
      {
        id: "u8l2", title: "Baru Saja & Sudah", goal: "Just, already, yet, since, for",
        explain: "\"Just\" = baru saja: I have just finished. \"Already\" = sudah. \"Yet\" = belum (di akhir kalimat negatif/tanya). \"Since\" + titik waktu (since 2020), \"for\" + lama waktu (for three years = selama tiga tahun). Di luar lama waktu, \"for\" artinya untuk: this gift is for you = hadiah ini untukmu.",
        examples: ex([
          ["I have just finished my homework.", "Saya baru saja selesai PR.", "Just di tengah: have just finished."],
          ["Have you eaten yet?", "Apakah kamu sudah makan?", "Yet di akhir pertanyaan."],
          ["I have lived here for ten years.", "Saya sudah tinggal di sini selama sepuluh tahun.", "For + lama waktu."],
        ]),
        vocab: v([["just", "baru saja"], ["already", "sudah"], ["yet", "belum / sudah (tanya)"], ["since", "sejak"], ["for", "untuk / selama (lama waktu)"], ["finished", "selesai"]]),
        sentences: v([
          ["I have just finished work", "Saya baru saja selesai bekerja"],
          ["Have you finished yet", "Apakah kamu sudah selesai"],
          ["She has lived here since 2020", "Dia tinggal di sini sejak 2020"],
          ["We have known each other for years", "Kami sudah saling kenal bertahun-tahun"],
        ]),
        grammar: { q: "I have lived here ___ 2019.", options: ["since", "for", "from", "at"], answer: "since", why: "Titik waktu (2019) memakai since." },
      },
      {
        id: "u8l3", title: "Cerita Pengalaman", goal: "Menggabungkan past dan present perfect",
        explain: "Aturan praktis: ada waktu jelas (yesterday, in 2020) -> past simple. Tidak ada waktu / hasilnya masih terasa sekarang -> present perfect. \"I lost my key\" vs \"I have lost my key\" (sekarang saya tidak bisa masuk!).",
        examples: ex([
          ["I have lost my phone. I can't call anyone.", "HP saya hilang. Saya tidak bisa menelepon siapa pun.", "Hasilnya terasa sekarang."],
          ["I lost my phone last year, but I bought a new one.", "HP saya hilang tahun lalu, tapi saya beli baru.", "Ada waktu jelas: last year."],
          ["Have you heard the news?", "Sudah dengar beritanya?", "Berita baru, relevan sekarang."],
        ]),
        vocab: v([["lost", "hilang / kehilangan"], ["found", "menemukan"], ["heard", "mendengar"], ["news", "berita"], ["important", "penting"], ["recently", "baru-baru ini"]]),
        sentences: v([
          ["I have lost my keys", "Kunci saya hilang"],
          ["Have you heard the news", "Sudahkah kamu mendengar beritanya"],
          ["She found a new job recently", "Dia menemukan pekerjaan baru baru-baru ini"],
          ["We have finished the project", "Kami sudah menyelesaikan proyeknya"],
        ]),
        grammar: { q: "I ___ my key yesterday, but I found it.", options: ["lost", "have lost", "lose", "losing"], answer: "lost", why: "Ada \"yesterday\" -> past simple: lost." },
        reading: { text: "Rudi has worked as a driver for five years. He has visited many cities in Java. Last month, he drove to Surabaya for the first time. He says it was an unforgettable trip.", q: "How long has Rudi worked as a driver?", options: ["For five years", "For one month", "Since last month", "For ten years"], answer: "For five years" },
      },
    ],
  },
  {
    id: "u9", cefr: "B1", title: "Opini & Alasan", desc: "Because, but, so, dan pendapat",
    color: "#f59e0b", dark: "#c47f06", icon: "chat",
    lessons: [
      {
        id: "u9l1", title: "Menurut Saya...", goal: "Memberi pendapat dengan alasan",
        explain: "\"I think ...\" = menurut saya ... . Beri alasan dengan \"because\" (karena). Contoh: I think English is important because it helps my work.",
        examples: ex([
          ["I think learning English is fun.", "Menurut saya belajar bahasa Inggris itu menyenangkan.", "I think + pendapat."],
          ["I like this city because it is clean.", "Saya suka kota ini karena bersih.", "Because + alasan."],
          ["In my opinion, practice is the key.", "Menurut pendapat saya, latihan adalah kuncinya.", "\"In my opinion\" lebih formal."],
        ]),
        vocab: v([["think", "berpikir / menurut"], ["because", "karena"], ["opinion", "pendapat"], ["important", "penting"], ["useful", "berguna"], ["agree", "setuju"]]),
        sentences: v([
          ["I think English is useful", "Menurut saya bahasa Inggris berguna"],
          ["I agree with you", "Saya setuju denganmu"],
          ["Practice is important because it helps", "Latihan penting karena membantu"],
          ["In my opinion this is good", "Menurut pendapat saya ini bagus"],
        ]),
        grammar: { q: "I study English ___ I want a better job.", options: ["because", "but", "so", "or"], answer: "because", why: "\"Because\" memberi alasan." },
        dialogue: { line: "What do you think about online learning?", speaker: "teacher", options: ["I think it is useful because it is flexible.", "I study online every Monday.", "My computer is new.", "I learn English at school."], answer: "I think it is useful because it is flexible.", why: "Pendapat + because + alasan." },
      },
      {
        id: "u9l2", title: "Tetapi & Jadi", goal: "But, so, although",
        explain: "\"But\" = tetapi (kontras): It is cheap but good. \"So\" = jadi/sehingga: I was tired, so I slept early. \"Although\" = meskipun: Although it rained, we played.",
        examples: ex([
          ["The food is cheap but delicious.", "Makanannya murah tetapi enak.", "But untuk kontras."],
          ["It rained, so we stayed home.", "Hujan, jadi kami di rumah saja.", "So untuk hasil."],
          ["Although he is busy, he helps me.", "Meskipun sibuk, dia membantu saya.", "Although di awal kalimat."],
        ]),
        vocab: v([["but", "tetapi"], ["so", "jadi / sehingga"], ["although", "meskipun"], ["however", "namun"], ["busy", "sibuk"], ["stay", "tetap / tinggal"]]),
        sentences: v([
          ["It is small but comfortable", "Tempatnya kecil tetapi nyaman"],
          ["I was hungry so I ate", "Saya lapar jadi saya makan"],
          ["Although it is difficult I try", "Meskipun sulit saya mencoba"],
          ["He is busy however he helps", "Dia sibuk namun dia membantu"],
        ]),
        grammar: { q: "I was tired, ___ I went to bed early.", options: ["so", "but", "because", "although"], answer: "so", why: "\"So\" menunjukkan hasil: capek, jadi tidur awal." },
      },
      {
        id: "u9l3", title: "Rencana & Harapan", goal: "Want to, hope, decide",
        explain: "\"Want to\" + verb: I want to travel. \"Hope\" untuk harapan: I hope you are well. \"Decide to\" = memutuskan untuk. \"Try to\" = berusaha untuk.",
        examples: ex([
          ["I want to speak English fluently.", "Saya ingin bicara bahasa Inggris dengan lancar.", "\"Fluently\" = dengan lancar."],
          ["I hope we meet again soon.", "Saya harap kita bertemu lagi segera.", "Hope + kalimat."],
          ["She decided to study abroad.", "Dia memutuskan belajar di luar negeri.", "\"Abroad\" = di luar negeri."],
        ]),
        vocab: v([["want", "ingin / mau"], ["hope", "berharap"], ["decide", "memutuskan"], ["try", "berusaha / mencoba"], ["fluently", "dengan lancar"], ["future", "masa depan"]]),
        sentences: v([
          ["I want to speak fluently", "Saya ingin bicara dengan lancar"],
          ["I hope you are well", "Saya harap kamu sehat"],
          ["We decided to move here", "Kami memutuskan pindah ke sini"],
          ["Try to practice every day", "Berusahalah berlatih setiap hari"],
        ]),
        grammar: { q: "I want ___ English fluently.", options: ["to speak", "speak", "speaking to", "speaks"], answer: "to speak", why: "Want to + verb 1." },
      },
    ],
  },
  {
    id: "u10", cefr: "B1", title: "Kesehatan & Saran", desc: "Badan, dokter, dan kebiasaan sehat",
    color: "#22c55e", dark: "#178a44", icon: "heart",
    lessons: [
      {
        id: "u10l1", title: "Badanku Sakit", goal: "Menyebut keluhan ke dokter",
        explain: "Pola \"I have a ...\": I have a headache (saya sakit kepala), a cough (batuk), a fever (demam). \"My back hurts\" = punggung saya sakit. \"Sore throat\" = sakit tenggorokan.",
        examples: ex([
          ["I have a headache and a fever.", "Saya sakit kepala dan demam.", "I have a + keluhan."],
          ["My throat hurts when I swallow.", "Tenggorokan saya sakit saat menelan.", "\"Hurts\" = terasa sakit."],
          ["You should see a doctor.", "Kamu sebaiknya ke dokter.", "Saran dengan should."],
        ]),
        vocab: v([["headache", "sakit kepala"], ["cough", "batuk"], ["fever", "demam"], ["medicine", "obat"], ["doctor", "dokter"], ["rest", "istirahat"]]),
        sentences: v([
          ["I have a bad cough", "Saya batuk parah"],
          ["She has a fever today", "Dia demam hari ini"],
          ["You should take this medicine", "Kamu sebaiknya minum obat ini"],
          ["My head hurts a lot", "Kepala saya sangat sakit"],
        ]),
        grammar: { q: "I have ___ headache.", options: ["a", "an", "the", "some"], answer: "a", why: "\"A headache\" - pola tetap untuk keluhan." },
        dialogue: { line: "What's wrong? You look tired.", speaker: "friend", options: ["I have a headache. I need rest.", "Yes, I am a doctor.", "My name is Andi.", "I slept well last night."], answer: "I have a headache. I need rest.", why: "Jelaskan keluhanmu: I have a ..." },
      },
      {
        id: "u10l2", title: "Kebiasaan Sehat", goal: "Seberapa sering: always, usually, never",
        explain: "Kata frekuensi diletakkan sebelum kata kerja: I always wake up early. Urutan: always (selalu) > usually (biasanya) > often (sering) > sometimes (kadang) > never (tidak pernah).",
        examples: ex([
          ["I usually exercise in the morning.", "Saya biasanya berolahraga di pagi hari.", "Usually sebelum exercise."],
          ["She never drinks coffee at night.", "Dia tidak pernah minum kopi di malam hari.", "Never = 0%."],
          ["How often do you study?", "Seberapa sering kamu belajar?", "\"How often\" menanyakan frekuensi."],
        ]),
        vocab: v([["always", "selalu"], ["usually", "biasanya"], ["often", "sering"], ["sometimes", "kadang-kadang"], ["exercise", "berolahraga"], ["healthy", "sehat"]]),
        sentences: v([
          ["I always wake up early", "Saya selalu bangun pagi"],
          ["She usually drinks tea", "Dia biasanya minum teh"],
          ["We sometimes eat outside", "Kami kadang makan di luar"],
          ["Exercise keeps you healthy", "Olahraga membuatmu sehat"],
        ]),
        grammar: { q: "He ___ drinks coffee in the morning. (biasanya)", options: ["usually", "always", "never", "sometimes"], answer: "usually", why: "\"Usually\" = biasanya, sebelum kata kerja." },
      },
      {
        id: "u10l3", title: "Kalau Sakit, ...", goal: "First conditional dasar",
        explain: "Kalimat \"kalau\" untuk masa depan nyata: If + present, will + verb. If you rest, you will feel better. (Kalau kamu istirahat, kamu akan merasa lebih baik.)",
        examples: ex([
          ["If it rains, we will stay home.", "Kalau hujan, kami akan di rumah saja.", "If + rains, will stay."],
          ["If you practice daily, you will improve.", "Kalau kamu berlatih setiap hari, kamu akan berkembang.", "\"Improve\" = berkembang/meningkat."],
          ["I will call you if I arrive early.", "Saya akan meneleponmu kalau saya tiba awal.", "Urutan bisa dibalik tanpa koma."],
        ]),
        vocab: v([["if", "kalau / jika"], ["feel", "merasa"], ["better", "lebih baik"], ["improve", "berkembang"], ["arrive", "tiba"], ["daily", "setiap hari"]]),
        sentences: v([
          ["If you rest you will feel better", "Kalau kamu istirahat kamu akan merasa lebih baik"],
          ["If it rains we will stay home", "Kalau hujan kami akan di rumah"],
          ["You will improve if you practice", "Kamu akan berkembang kalau berlatih"],
          ["I will help if you need me", "Saya akan membantu kalau kamu butuh saya"],
        ]),
        grammar: { q: "If you study hard, you ___ pass.", options: ["will", "would", "did", "are"], answer: "will", why: "First conditional: If + present, will + verb." },
        reading: { text: "Dr. Sari gives simple advice: sleep seven hours, drink enough water, and walk thirty minutes a day. 'Small habits,' she says, 'make a big difference.'", q: "What is Dr. Sari's advice?", options: ["Sleep well, drink water, and walk daily", "Take medicine every day", "Work harder every day", "Drink coffee in the morning"], answer: "Sleep well, drink water, and walk daily" },
      },
    ],
  },
);

// B2 -----------------------------------------------------------------------
UNITS.push(
  {
    id: "u11", cefr: "B2", title: "Pengandaian & Penyesalan", desc: "Second conditional dan wish",
    color: "#0ea5e9", dark: "#0284c7", icon: "cloud",
    lessons: [
      {
        id: "u11l1", title: "Seandainya Saya Kaya", goal: "Second conditional: if I were...",
        explain: "Untuk situasi khayalan/tidak nyata sekarang: If + past, would + verb. If I were rich, I would travel the world. Perhatikan: untuk semua subjek pakai \"were\" dalam pengandaian.",
        examples: ex([
          ["If I had more time, I would learn piano.", "Seandainya saya punya lebih banyak waktu, saya akan belajar piano.", "If + had, would learn."],
          ["If I were you, I would rest.", "Kalau saya jadi kamu, saya akan istirahat.", "Ungkapan memberi saran: If I were you..."],
          ["She would help if she could.", "Dia akan membantu kalau dia bisa.", "Would + verb, if + could."],
        ]),
        vocab: v([["would", "akan (pengandaian)"], ["rich", "kaya"], ["imagine", "membayangkan"], ["possible", "mungkin"], ["instead", "sebagai gantinya"], ["choice", "pilihan"]]),
        sentences: v([
          ["If I were rich I would travel", "Seandainya saya kaya saya akan bepergian"],
          ["I would help if I could", "Saya akan membantu kalau bisa"],
          ["If we had a car we would go", "Seandainya kami punya mobil kami akan pergi"],
          ["What would you do", "Apa yang akan kamu lakukan"],
        ]),
        grammar: { q: "If I ___ you, I would apologize.", options: ["were", "am", "is", "are"], answer: "were", why: "Pengandaian memakai \"were\" untuk semua subjek." },
      },
      {
        id: "u11l2", title: "Seharusnya Dulu...", goal: "Should have + verb 3",
        explain: "\"Should have\" + verb 3 untuk penyesalan: I should have studied harder (seharusnya saya belajar lebih giat). \"Could have\" = sebenarnya bisa saja. \"Must have\" = pasti sudah (dugaan kuat).",
        examples: ex([
          ["You should have told me earlier.", "Seharusnya kamu memberitahu saya lebih awal.", "Penyesalan/kritik halus."],
          ["We could have won the game.", "Kita sebenarnya bisa memenangkan pertandingan.", "Kesempatan yang terlewat."],
          ["He must have left already.", "Dia pasti sudah pergi.", "Dugaan yang sangat yakin."],
        ]),
        vocab: v([["regret", "menyesal"], ["earlier", "lebih awal"], ["mistake", "kesalahan"], ["chance", "kesempatan"], ["forgot", "lupa (lampau)"], ["promise", "janji"]]),
        sentences: v([
          ["I should have studied harder", "Seharusnya saya belajar lebih giat"],
          ["You should have told me", "Seharusnya kamu memberitahu saya"],
          ["We could have won", "Kita sebenarnya bisa menang"],
          ["She must have forgotten", "Dia pasti lupa"],
        ]),
        grammar: { q: "I should ___ called you yesterday.", options: ["have", "has", "had", "having"], answer: "have", why: "Should have + verb 3 untuk penyesalan." },
      },
      {
        id: "u11l3", title: "Kata Orang...", goal: "Reported speech dasar",
        explain: "Melaporkan ucapan orang: He said that he was tired (dia bilang dia capek). Tense mundur satu langkah: am->was, will->would, can->could. \"Tell\" butuh orang: tell me, sedangkan \"say\" tidak.",
        examples: ex([
          ["She said she would come tomorrow.", "Dia bilang dia akan datang besok.", "Will mundur jadi would."],
          ["He told me he was busy.", "Dia memberitahu saya dia sibuk.", "Tell + orang (me)."],
          ["They asked if I was ready.", "Mereka bertanya apakah saya siap.", "Pertanyaan ya/tidak dilaporkan dengan if."],
        ]),
        vocab: v([["said", "berkata (lampau)"], ["told", "memberitahu (lampau)"], ["asked", "bertanya (lampau)"], ["according to", "menurut"], ["report", "laporan"], ["announce", "mengumumkan"]]),
        sentences: v([
          ["She said she was tired", "Dia bilang dia capek"],
          ["He told me the news", "Dia memberitahu saya beritanya"],
          ["They asked if I was ready", "Mereka bertanya apakah saya siap"],
          ["According to the report it will rain", "Menurut laporan akan hujan"],
        ]),
        grammar: { q: "He ___ me that he was busy.", options: ["told", "said", "spoke", "talked"], answer: "told", why: "\"Tell\" diikuti orang: told me." },
        reading: { text: "The manager announced that the office would move next year. She said the new building was bigger and closer to the station. Employees asked if their salaries would change, but she only smiled.", q: "What did the manager announce?", options: ["The office would move next year", "Salaries would double", "The office would close", "Everyone would work from home"], answer: "The office would move next year" },
      },
    ],
  },
  {
    id: "u12", cefr: "B2", title: "Kerja & Teknologi", desc: "Wawancara, email, dan dunia digital",
    color: "#64748b", dark: "#475569", icon: "briefcase",
    lessons: [
      {
        id: "u12l1", title: "Di Tempat Kerja", goal: "Kosakata pekerjaan dan tanggung jawab",
        explain: "\"Responsible for\" = bertanggung jawab atas. \"In charge of\" = memimpin/mengurus. \"Deadline\" = batas waktu. \"Meeting\" = rapat. \"Schedule\" = jadwal.",
        examples: ex([
          ["I am responsible for the morning shift.", "Saya bertanggung jawab atas shift pagi.", "Responsible for + tugas."],
          ["We have a meeting at nine.", "Kami ada rapat jam sembilan.", "\"Have a meeting\" = mengadakan rapat."],
          ["The deadline is Friday.", "Batas waktunya hari Jumat.", "Deadline untuk tugas/proyek."],
        ]),
        vocab: v([["meeting", "rapat"], ["deadline", "batas waktu"], ["schedule", "jadwal"], ["manager", "manajer"], ["customer", "pelanggan"], ["salary", "gaji"]]),
        sentences: v([
          ["We have a meeting today", "Kami ada rapat hari ini"],
          ["The deadline is tomorrow", "Batas waktunya besok"],
          ["She is my manager", "Dia manajer saya"],
          ["Customers are always important", "Pelanggan selalu penting"],
        ]),
        grammar: { q: "I am responsible ___ the morning shift.", options: ["for", "of", "with", "by"], answer: "for", why: "Pasangan tetap: responsible for." },
      },
      {
        id: "u12l2", title: "Email Sopan", goal: "Frasa formal untuk email kerja",
        explain: "Pembuka: \"Dear Mr. Smith,\" Penutup: \"Best regards,\" (salam hormat). Frasa berguna: \"I am writing to...\" (saya menulis untuk...), \"Please let me know\" (mohon beri tahu saya), \"Thank you for your time\".",
        examples: ex([
          ["I am writing to ask about the job.", "Saya menulis untuk bertanya tentang pekerjaan itu.", "Pembuka email formal."],
          ["Please let me know if you need anything.", "Mohon beri tahu saya jika Anda membutuhkan sesuatu.", "Frasa sopan penutup isi."],
          ["I look forward to your reply.", "Saya menantikan balasan Anda.", "\"Look forward to\" + kata benda/-ing."],
        ]),
        vocab: v([["dear", "yang terhormat (sapaan surat)"], ["reply", "balasan"], ["attach", "melampirkan"], ["regards", "salam hormat"], ["available", "tersedia / bisa"], ["confirm", "mengonfirmasi"]]),
        sentences: v([
          ["Thank you for your time", "Terima kasih atas waktu Anda"],
          ["Please let me know soon", "Mohon beri tahu saya segera"],
          ["I look forward to your reply", "Saya menantikan balasan Anda"],
          ["I am available tomorrow morning", "Saya bisa besok pagi"],
        ]),
        grammar: { q: "I look forward to ___ from you.", options: ["hearing", "hear", "heard", "hears"], answer: "hearing", why: "Look forward to + verb-ing." },
        dialogue: { line: "Could you send me the report today?", speaker: "teacher", options: ["Certainly. I will send it this afternoon.", "Yes, I read it yesterday.", "I sent it yesterday morning.", "The report is on my desk."], answer: "Certainly. I will send it this afternoon.", why: "Jawaban sopan profesional: Certainly + janji jelas." },
      },
      {
        id: "u12l3", title: "Dunia Digital", goal: "Teknologi dan kalimat pasif",
        explain: "Kalimat pasif (passive): be + verb 3, fokus pada benda/hasil: The app was updated yesterday (aplikasinya diperbarui kemarin). Dipakai saat pelaku tidak penting/tidak diketahui.",
        examples: ex([
          ["The message was sent last night.", "Pesannya terkirim tadi malam.", "Was sent = dikirim."],
          ["English is spoken in many countries.", "Bahasa Inggris dituturkan di banyak negara.", "Is spoken = dituturkan."],
          ["The data is stored safely.", "Datanya disimpan dengan aman.", "\"Stored\" = disimpan."],
        ]),
        vocab: v([["app", "aplikasi"], ["password", "kata sandi"], ["download", "mengunduh"], ["update", "memperbarui"], ["screen", "layar"], ["battery", "baterai"]]),
        sentences: v([
          ["The app was updated yesterday", "Aplikasinya diperbarui kemarin"],
          ["My password is secret", "Kata sandi saya rahasia"],
          ["Please download the file", "Tolong unduh berkasnya"],
          ["The battery is almost empty", "Baterainya hampir habis"],
        ]),
        grammar: { q: "The message ___ sent last night.", options: ["was", "were", "is", "are"], answer: "was", why: "Pasif lampau: was + verb 3 (sent)." },
      },
    ],
  },
);

// C1 -----------------------------------------------------------------------
UNITS.push(
  {
    id: "u13", cefr: "C1", title: "Nuansa & Idiom", desc: "Terdengar natural seperti penutur asli",
    color: "#db2777", dark: "#b01e63", icon: "sparkles",
    lessons: [
      {
        id: "u13l1", title: "Phrasal Verbs", goal: "Look up, give up, put off",
        explain: "Phrasal verb = kata kerja + partikel, artinya sering berubah total: look up (mencari arti), give up (menyerah), put off (menunda), run into (tidak sengaja bertemu), figure out (memahami/memecahkan).",
        examples: ex([
          ["I looked up the word in a dictionary.", "Saya mencari arti kata itu di kamus.", "Look up = mencari informasi."],
          ["Don't give up, you are almost there.", "Jangan menyerah, kamu hampir sampai.", "Give up = menyerah."],
          ["We put off the meeting until Monday.", "Kami menunda rapat sampai Senin.", "Put off = menunda."],
        ]),
        vocab: v([["look up", "mencari (arti/info)"], ["give up", "menyerah"], ["put off", "menunda"], ["figure out", "memahami / memecahkan"], ["run into", "tidak sengaja bertemu"], ["come up with", "menemukan (ide)"]]),
        sentences: v([
          ["Never give up on your dreams", "Jangan pernah menyerah pada mimpimu"],
          ["I need to figure this out", "Saya perlu memahami ini"],
          ["She came up with a great idea", "Dia menemukan ide yang bagus"],
          ["We put off the trip", "Kami menunda perjalanannya"],
        ]),
        grammar: { q: "I don't know this word. I'll ___ it up.", options: ["look", "give", "put", "run"], answer: "look", why: "\"Look up\" = mencari arti kata." },
      },
      {
        id: "u13l2", title: "Idiom Sehari-hari", goal: "Piece of cake, break the ice",
        explain: "Idiom tidak bisa diterjemahkan kata per kata: \"a piece of cake\" = sangat mudah. \"Break the ice\" = mencairkan suasana. \"Under the weather\" = kurang enak badan. \"Hit the books\" = mulai belajar serius.",
        examples: ex([
          ["The test was a piece of cake.", "Ujiannya sangat mudah.", "Bukan tentang kue sungguhan."],
          ["He told a joke to break the ice.", "Dia bercanda untuk mencairkan suasana.", "Di awal pertemuan yang kaku."],
          ["I feel a bit under the weather today.", "Saya agak kurang enak badan hari ini.", "Cara halus bilang sedang tidak fit."],
        ]),
        vocab: v([["a piece of cake", "sangat mudah"], ["break the ice", "mencairkan suasana"], ["under the weather", "kurang enak badan"], ["hit the books", "mulai belajar serius"], ["once in a blue moon", "sangat jarang"], ["the ball is in your court", "giliranmu memutuskan"]]),
        sentences: v([
          ["The exam was a piece of cake", "Ujiannya sangat mudah"],
          ["I feel under the weather", "Saya kurang enak badan"],
          ["Time to hit the books", "Waktunya mulai belajar serius"],
          ["We meet once in a blue moon", "Kami sangat jarang bertemu"],
        ]),
        grammar: { q: "\"The homework was a piece of cake\" means it was ___.", options: ["very easy", "very delicious", "very long", "impossible"], answer: "very easy", why: "Idiom \"a piece of cake\" = sangat mudah." },
        dialogue: { line: "How was your driving test?", speaker: "friend", options: ["A piece of cake! I passed easily.", "It tasted sweet and soft.", "I ate it with coffee.", "The cake was on the road."], answer: "A piece of cake! I passed easily.", why: "Idiom untuk sesuatu yang sangat mudah." },
      },
      {
        id: "u13l3", title: "Bahasa Halus & Diplomatis", goal: "Melembutkan permintaan dan kritik",
        explain: "Penutur mahir melembutkan: \"Would you mind...?\" (apakah keberatan...?), \"I was wondering if...\" (saya bertanya-tanya apakah...), \"I'm afraid...\" untuk kabar buruk dengan sopan, \"To be honest...\" untuk kejujuran.",
        examples: ex([
          ["Would you mind closing the window?", "Apakah Anda keberatan menutup jendela?", "Sangat sopan; jawab: Not at all."],
          ["I'm afraid the shop is closed.", "Sayangnya tokonya sudah tutup.", "\"I'm afraid\" melembutkan kabar buruk."],
          ["I was wondering if you could help me.", "Saya bertanya-tanya apakah Anda bisa membantu saya.", "Permintaan paling halus."],
        ]),
        vocab: v([["would you mind", "apakah keberatan"], ["I'm afraid", "sayangnya (halus)"], ["to be honest", "sejujurnya"], ["by the way", "ngomong-ngomong"], ["actually", "sebenarnya"], ["in fact", "faktanya"]]),
        sentences: v([
          ["Would you mind helping me", "Apakah kamu keberatan membantuku"],
          ["To be honest I am tired", "Sejujurnya saya capek"],
          ["By the way nice to see you", "Ngomong-ngomong senang bertemu kamu"],
          ["Actually I agree with you", "Sebenarnya saya setuju denganmu"],
        ]),
        grammar: { q: "Would you mind ___ the door?", options: ["closing", "close", "closes", "closed"], answer: "closing", why: "Would you mind + verb-ing." },
      },
    ],
  },
  {
    id: "u14", cefr: "C1", title: "Argumen & Akademik", desc: "Esai, debat, dan berpikir kritis",
    color: "#4338ca", dark: "#342ca3", icon: "book",
    lessons: [
      {
        id: "u14l1", title: "Membangun Argumen", goal: "Firstly, furthermore, in conclusion",
        explain: "Penanda wacana formal: Firstly (pertama), Furthermore/Moreover (selain itu), On the other hand (di sisi lain), Therefore (oleh karena itu), In conclusion (kesimpulannya).",
        examples: ex([
          ["Firstly, exercise improves health. Furthermore, it reduces stress.", "Pertama, olahraga meningkatkan kesehatan. Selain itu, mengurangi stres.", "Dua poin pendukung berurutan."],
          ["On the other hand, it can be expensive.", "Di sisi lain, itu bisa mahal.", "Mengakui sisi berlawanan."],
          ["In conclusion, the benefits outweigh the costs.", "Kesimpulannya, manfaatnya melebihi biayanya.", "\"Outweigh\" = lebih besar dari."],
        ]),
        vocab: v([["furthermore", "selain itu"], ["therefore", "oleh karena itu"], ["however", "namun"], ["conclusion", "kesimpulan"], ["evidence", "bukti"], ["argue", "berargumen"]]),
        sentences: v([
          ["Therefore we must act now", "Oleh karena itu kita harus bertindak sekarang"],
          ["The evidence is clear", "Buktinya jelas"],
          ["In conclusion practice makes progress", "Kesimpulannya latihan membuat kemajuan"],
          ["Furthermore it saves money", "Selain itu itu menghemat uang"],
        ]),
        grammar: { q: "It is raining. ___, the match will continue.", options: ["However", "Therefore", "Firstly", "Because"], answer: "However", why: "\"However\" untuk kontras: hujan, namun pertandingan lanjut." },
      },
      {
        id: "u14l2", title: "Kalimat Kompleks", goal: "Relative clause: who, which, that",
        explain: "Klausa relatif memberi info tambahan: The man who called you is my uncle. Which untuk benda: The book which I bought is great. That bisa menggantikan keduanya dalam percakapan.",
        examples: ex([
          ["The teacher who helped me was very kind.", "Guru yang membantu saya sangat baik.", "Who untuk orang."],
          ["This is the house where I grew up.", "Ini rumah tempat saya dibesarkan.", "Where untuk tempat."],
          ["The reason why he left is unclear.", "Alasan dia pergi tidak jelas.", "Why untuk alasan."],
        ]),
        vocab: v([["who", "yang (orang)"], ["which", "yang (benda)"], ["where", "tempat / di mana"], ["whose", "yang ...nya (milik)"], ["whom", "yang (objek, formal)"], ["that", "yang"]]),
        sentences: v([
          ["The man who called is here", "Pria yang menelepon ada di sini"],
          ["This is the book that I love", "Ini buku yang saya sukai"],
          ["The city where I live is small", "Kota tempat saya tinggal kecil"],
          ["She is the friend whose help saved me", "Dia teman yang bantuannya menyelamatkan saya"],
        ]),
        grammar: { q: "The woman ___ lives next door is a doctor.", options: ["who", "which", "where", "whose"], answer: "who", why: "Untuk orang sebagai subjek: who." },
      },
      {
        id: "u14l3", title: "Ujian Akhir: Mahir!", goal: "Menggabungkan semua kemampuanmu",
        explain: "Di level C1 kamu bisa: berargumen dengan bukti, memahami nuansa dan idiom, menulis formal, dan berbicara spontan. Satu kata untuk bacaan terakhir: \"learner\" = orang yang belajar, jamaknya \"learners\". Kuncinya tetap sama seperti hari pertama: sedikit demi sedikit, setiap hari. Kamu sudah jauh dari titik awal!",
        examples: ex([
          ["Despite the challenges, she succeeded.", "Meskipun ada tantangan, dia berhasil.", "\"Despite\" + kata benda."],
          ["The more you practice, the better you become.", "Semakin banyak berlatih, semakin baik kamu.", "Pola the more... the better..."],
          ["Fluency is not perfection; it is confidence.", "Kelancaran bukan kesempurnaan; melainkan kepercayaan diri.", "Pesan terpenting di akhir perjalanan."],
        ]),
        vocab: v([["despite", "meskipun"], ["challenge", "tantangan"], ["succeed", "berhasil"], ["confidence", "kepercayaan diri"], ["fluent", "lancar / fasih"], ["achieve", "mencapai"]]),
        sentences: v([
          ["Despite the challenges she succeeded", "Meskipun ada tantangan dia berhasil"],
          ["The more you practice the better you become", "Semakin berlatih semakin baik kamu"],
          ["Confidence is the key to fluency", "Kepercayaan diri adalah kunci kelancaran"],
          ["You can achieve your goals", "Kamu bisa mencapai tujuanmu"],
        ]),
        grammar: { q: "___ the rain, we finished the race.", options: ["Despite", "Although", "Because", "However"], answer: "Despite", why: "Despite + kata benda (the rain)." },
        reading: { text: "Learning a language is less like climbing a mountain and more like growing a garden. Progress is rarely dramatic; it accumulates quietly through daily attention. Those who succeed are not always the most talented, but almost always the most consistent.", q: "According to the text, who usually succeeds?", options: ["The most consistent learners", "The most talented learners", "The fastest learners", "The youngest learners"], answer: "The most consistent learners" },
      },
    ],
  },
);


// ============================ PAKET TAMBAHAN ============================
// Kurikulum modular: unit baru cukup ditambahkan sebagai paket di sini (atau
// file paket baru) tanpa mengubah kode lain. Urutan jalur dijaga oleh
// pengurutan CEFR stabil di bawah, jadi paket boleh ditambah di mana saja.
// Target perencanaan konten jangka panjang (bukan klaim sudah tercapai):
// 12 tema x 4 level (A1-B2) x 2 unit = 96 unit bank kata + 23 unit
// tulisan tangan (termasuk 7 unit C1) = 119 unit, 357 pelajaran.
// Bank kata kini A1-C1 dengan 1.000+ kata unik (wordbank.ts + bankextra.ts).
export const CURRICULUM_PLAN: Record<string, number> = {
  A1: 29, A2: 28, B1: 28, B2: 27, C1: 7,
};

UNITS.push(
  {
    id: "u15", cefr: "A1", title: "Suara & Alfabet", desc: "Bunyi huruf dan kata pertama dengan jelas",
    color: "#00c2a8", dark: "#009e88", icon: "chat",
    lessons: [
      {
        id: "u15l1", title: "Alfabet & Bunyinya", goal: "Menyebut 26 huruf dan mengeja namamu",
        explain: "Huruf Inggris sama 26, bunyinya beda: A 'ei', E 'i', I 'ai', G 'ji', J 'jei', Y 'wai'. Mengeja nama: \"My name is Andi: A-N-D-I.\" Ini penting saat mengisi formulir atau bicara di telepon.",
        examples: ex([
          ["My name is Sari: S-A-R-I.", "Nama saya Sari: S-A-R-I.", "Cara mengeja nama dengan sopan."],
          ["How do you spell your name?", "Bagaimana ejaan namamu?", "Pertanyaan yang sering muncul di loket."],
          ["It starts with the letter B.", "Diawali huruf B.", "Starts with = diawali dengan."],
        ]),
        vocab: v([["letter", "huruf"], ["spell", "mengeja"], ["word", "kata"], ["sound", "bunyi / suara"], ["alphabet", "alfabet"], ["name", "nama"]]),
        sentences: v([
          ["How do you spell your name", "Bagaimana ejaan namamu"],
          ["My name starts with A", "Nama saya diawali huruf A"],
          ["Please spell it slowly", "Tolong eja pelan-pelan"],
          ["This word has five letters", "Kata ini punya lima huruf"],
        ]),
        grammar: { q: "How ___ you spell your name?", options: ["do", "does", "is", "are"], answer: "do", why: "Pertanyaan untuk you memakai do: How do you...?" },
        dialogue: { line: "How do you spell your name?", speaker: "teacher", options: ["A-N-D-I, Andi.", "I am fine, thank you.", "I live in a village.", "Yes, please."], answer: "A-N-D-I, Andi.", why: "Ditanya ejaan, jawab dengan huruf-huruf namamu." },
      },
      {
        id: "u15l2", title: "Bunyi yang Sering Tertukar", goal: "Membedakan bunyi th, v, dan akhir kata",
        explain: "Tiga bunyi yang sering tertukar untuk orang Indonesia: th (think, thank — lidah di antara gigi), v (very, village — gigi atas menyentuh bibir bawah), dan akhir kata (work vs worked). Dengarkan, tirukan pelan, baru cepat.",
        examples: ex([
          ["Thank you very much.", "Terima kasih banyak.", "Th dan v dalam satu kalimat."],
          ["I think this is good.", "Saya rasa ini bagus.", "Think, bukan tink."],
          ["We live in a village.", "Kami tinggal di desa.", "Live dan village memakai bunyi v."],
        ]),
        vocab: v([["think", "berpikir / rasa"], ["very", "sangat"], ["village", "desa"], ["three", "tiga"], ["together", "bersama"], ["voice", "suara (orang)"]]),
        sentences: v([
          ["Thank you very much", "Terima kasih banyak"],
          ["I think it is good", "Saya rasa itu bagus"],
          ["We live in a village", "Kami tinggal di desa"],
          ["Let us learn together", "Mari belajar bersama"],
        ]),
        grammar: { q: "We ___ in a small village.", options: ["live", "lives", "living", "to live"], answer: "live", why: "Untuk we (kami) verb 1 tanpa -s: We live." },
      },
      {
        id: "u15l3", title: "Angka, Tanggal & Bulan", goal: "Menyebut tanggal dan bulan dengan benar",
        explain: "Tanggal memakai angka urutan: first (1st), second (2nd), third (3rd), fourth (4th). Contoh: \"My birthday is on May fifth\" (5 Mei). Bulan: January sampai December. Ini bekal mengisi formulir dan janji temu.",
        examples: ex([
          ["Today is Monday, June tenth.", "Hari ini Senin, 10 Juni.", "Hari + tanggal urutan."],
          ["My birthday is in August.", "Ulang tahun saya di bulan Agustus.", "In + bulan."],
          ["The meeting is on Friday.", "Rapatnya hari Jumat.", "On + hari."],
        ]),
        vocab: v([["January", "Januari"], ["birthday", "ulang tahun"], ["month", "bulan"], ["date", "tanggal"], ["first", "pertama / tanggal satu"], ["today", "hari ini"]]),
        sentences: v([
          ["My birthday is in August", "Ulang tahun saya di bulan Agustus"],
          ["Today is a good day", "Hari ini hari yang baik"],
          ["The meeting is on Friday", "Rapatnya hari Jumat"],
          ["See you next month", "Sampai jumpa bulan depan"],
        ]),
        grammar: { q: "My birthday is ___ May.", options: ["in", "on", "at", "to"], answer: "in", why: "Sebelum bulan pakai in; sebelum hari pakai on." },
        reading: { text: "Sari's birthday is on August seventeenth. Her family cooks special food and her friends come to her house. She is very happy that day.", q: "When is Sari's birthday?", options: ["August 17", "August 7", "October 17", "May 17"], answer: "August 17" },
      },
    ],
  },
  {
    id: "u16", cefr: "A2", title: "Perjalanan & Transportasi", desc: "Naik kendaraan, bertanya jadwal, dan sampai tujuan",
    color: "#ff86d0", dark: "#d95fb2", icon: "rocket",
    lessons: [
      {
        id: "u16l1", title: "Naik Kendaraan", goal: "Membeli tiket dan bertanya jadwal keberangkatan",
        explain: "Frasa perjalanan: \"A ticket to Jakarta, please\" (tiket ke Jakarta), \"What time does the bus leave?\" (jam berapa bus berangkat?). Kata leave = berangkat, arrive = tiba.",
        examples: ex([
          ["A ticket to Surabaya, please.", "Tiket ke Surabaya, tolong.", "Pola membeli tiket."],
          ["What time does the train leave?", "Jam berapa kereta berangkat?", "Does + verb 1 untuk jadwal."],
          ["The bus arrives at six.", "Bus tiba jam enam.", "Arrive at + jam."],
        ]),
        vocab: v([["ticket", "tiket / karcis"], ["bus", "bus"], ["train", "kereta"], ["leave", "berangkat"], ["arrive", "tiba"], ["station", "stasiun"]]),
        sentences: v([
          ["A ticket to Jakarta please", "Tiket ke Jakarta tolong"],
          ["What time does the bus leave", "Jam berapa bus berangkat"],
          ["The train arrives at six", "Kereta tiba jam enam"],
          ["I wait at the station", "Saya menunggu di stasiun"],
        ]),
        grammar: { q: "What time ___ the bus leave?", options: ["does", "do", "is", "are"], answer: "does", why: "The bus = it, jadi does + verb 1 (leave)." },
        dialogue: { line: "A ticket to Bandung, please. What time does the train leave?", speaker: "tourist", options: ["It leaves at seven.", "It is a big train.", "Yes, I like trains.", "The ticket is blue."], answer: "It leaves at seven.", why: "Ditanya jam berangkat, jawab jamnya." },
      },
      {
        id: "u16l2", title: "Di Perjalanan", goal: "Meminta tolong dan memahami pengumuman sederhana",
        explain: "Di kendaraan kamu mungkin perlu: \"Excuse me, is this seat free?\" (permisi, kursi ini kosong?), \"Please stop here\" (tolong berhenti di sini). Kata seat = kursi/tempat duduk, stop = berhenti.",
        examples: ex([
          ["Excuse me, is this seat free?", "Permisi, kursi ini kosong?", "Bertanya sebelum duduk."],
          ["Please stop here.", "Tolong berhenti di sini.", "Untuk sopir/ojek."],
          ["How long does it take?", "Berapa lama perjalanannya?", "Menanyakan durasi."],
        ]),
        vocab: v([["seat", "kursi / tempat duduk"], ["stop", "berhenti"], ["free", "kosong / gratis"], ["journey", "perjalanan"], ["near", "dekat"], ["far", "jauh"]]),
        sentences: v([
          ["Is this seat free", "Apakah kursi ini kosong"],
          ["Please stop here", "Tolong berhenti di sini"],
          ["How long does it take", "Berapa lama perjalanannya"],
          ["My house is near the station", "Rumah saya dekat stasiun"],
        ]),
        grammar: { q: "How long ___ it take?", options: ["does", "do", "is", "has"], answer: "does", why: "It take -> does it take untuk pertanyaan durasi." },
      },
      {
        id: "u16l3", title: "Menginap & Bertanya Tempat", goal: "Check-in penginapan dan bertanya fasilitas",
        explain: "Di penginapan: \"I have a reservation\" (saya sudah pesan), \"Do you have a room for tonight?\" (ada kamar untuk malam ini?). Kata reservation = pemesanan, tonight = malam ini. Lama menginap memakai \"for\" + lama waktu: for two nights (selama dua malam). Beda dengan \"since\" + titik awal: since Monday (sejak Senin).",
        examples: ex([
          ["I have a reservation for tonight.", "Saya sudah pesan untuk malam ini.", "Kalimat check-in."],
          ["Do you have a room with a bathroom?", "Ada kamar dengan kamar mandi?", "Bertanya fasilitas."],
          ["Breakfast is at seven in the morning.", "Sarapan jam tujuh pagi.", "Info yang sering diberikan resepsionis."],
        ]),
        vocab: v([["room", "kamar"], ["reservation", "pemesanan"], ["tonight", "malam ini"], ["key", "kunci"], ["breakfast", "sarapan"], ["stay", "menginap / tinggal"]]),
        sentences: v([
          ["I have a reservation", "Saya sudah pesan"],
          ["Do you have a room tonight", "Ada kamar untuk malam ini"],
          ["Breakfast is at seven", "Sarapan jam tujuh"],
          ["I stay here for two nights", "Saya menginap di sini dua malam"],
        ]),
        grammar: { q: "I stay here ___ two nights.", options: ["for", "since", "at", "on"], answer: "for", why: "For + lama waktu: for two nights, for a week." },
      },
    ],
  },
  {
    id: "u17", cefr: "B1", title: "Cerita & Kenangan", desc: "Bercerita runtut tentang pengalamanmu",
    color: "#ff9600", dark: "#e08600", icon: "book",
    lessons: [
      {
        id: "u17l1", title: "Awal, Tengah, Akhir", goal: "Menyusun cerita dengan kata penghubung waktu",
        explain: "Cerita runtut memakai penanda urutan: first (pertama), then (lalu), after that (setelah itu), suddenly (tiba-tiba), finally (akhirnya). Semua kejadian lampau memakai verb 2.",
        examples: ex([
          ["First, we packed our bags.", "Pertama, kami mengepak tas.", "Pembuka urutan cerita."],
          ["Suddenly, the rain started.", "Tiba-tiba, hujan mulai turun.", "Kejutan di tengah."],
          ["Finally, we arrived home safely.", "Akhirnya, kami sampai rumah dengan selamat.", "Penutup cerita."],
        ]),
        vocab: v([["suddenly", "tiba-tiba"], ["finally", "akhirnya"], ["then", "lalu / kemudian"], ["after", "setelah"], ["before", "sebelum"], ["safely", "dengan selamat"]]),
        sentences: v([
          ["First we packed our bags", "Pertama kami mengepak tas"],
          ["Suddenly the rain started", "Tiba-tiba hujan mulai turun"],
          ["Finally we arrived home", "Akhirnya kami sampai rumah"],
          ["After that we ate dinner", "Setelah itu kami makan malam"],
        ]),
        grammar: { q: "___ we arrived home, we cooked dinner.", options: ["After", "Suddenly", "Finally", "Before that"], answer: "After", why: "After + kalimat = setelah kejadian itu." },
        reading: { text: "Last holiday, Budi visited his grandmother in the village. First, he helped her in the garden. Then they cooked rice and vegetables together. Suddenly, heavy rain fell, so they stayed inside and told stories. Finally, Budi went home with a big smile.", q: "Why did they stay inside?", options: ["Because of heavy rain", "Because they were tired", "Because it was night", "Because the garden was finished"], answer: "Because of heavy rain" },
      },
      {
        id: "u17l2", title: "Dulu vs Sekarang", goal: "Membandingkan kebiasaan dulu dan sekarang dengan used to",
        explain: "\"Used to\" untuk kebiasaan masa lalu yang sudah berubah: \"I used to walk to school\" (dulu saya jalan kaki ke sekolah, sekarang tidak). Negatifnya didn't use to, pertanyaannya Did you use to...?",
        examples: ex([
          ["I used to live in a village.", "Dulu saya tinggal di desa.", "Sekarang sudah pindah."],
          ["She didn't use to like coffee.", "Dulu dia tidak suka kopi.", "Bentuk negatif."],
          ["Did you use to play football?", "Dulu kamu main sepak bola?", "Bentuk pertanyaan."],
        ]),
        vocab: v([["used to", "dulu biasa"], ["habit", "kebiasaan"], ["change", "berubah / perubahan"], ["now", "sekarang"], ["childhood", "masa kecil"], ["remember", "mengingat"]]),
        sentences: v([
          ["I used to live in a village", "Dulu saya tinggal di desa"],
          ["We used to play every afternoon", "Dulu kami bermain setiap sore"],
          ["Life has changed a lot", "Hidup sudah banyak berubah"],
          ["I remember my childhood well", "Saya ingat masa kecil saya dengan baik"],
        ]),
        grammar: { q: "I ___ walk to school when I was a child.", options: ["used to", "use to", "am used", "using to"], answer: "used to", why: "Kebiasaan lampau yang berubah: used to + verb 1." },
      },
      {
        id: "u17l3", title: "Sedang Terjadi Saat Itu", goal: "Past continuous untuk latar cerita",
        explain: "Past continuous (was/were + verb-ing) untuk kejadian yang sedang berlangsung di masa lalu, sering jadi latar: \"While I was cooking, the phone rang\" (saat saya sedang masak, telepon berdering). Kejadian pendek penyela memakai verb 2.",
        examples: ex([
          ["While I was cooking, the phone rang.", "Saat saya sedang memasak, telepon berdering.", "Latar panjang + penyela pendek."],
          ["They were playing when it started to rain.", "Mereka sedang bermain ketika hujan mulai turun.", "Were untuk they."],
          ["What were you doing at eight?", "Kamu sedang apa jam delapan?", "Pertanyaan past continuous."],
        ]),
        vocab: v([["while", "sementara / saat"], ["when", "ketika"], ["ring", "berdering"], ["happen", "terjadi"], ["during", "selama"], ["moment", "momen / saat"]]),
        sentences: v([
          ["While I was cooking the phone rang", "Saat saya memasak telepon berdering"],
          ["They were playing in the yard", "Mereka sedang bermain di halaman"],
          ["What were you doing yesterday", "Kamu sedang apa kemarin"],
          ["It was raining during the trip", "Hujan turun selama perjalanan"],
        ]),
        grammar: { q: "While she ___ sleeping, the baby cried.", options: ["was", "were", "is", "are"], answer: "was", why: "She + was + verb-ing untuk latar lampau." },
      },
    ],
  },
  {
    id: "u18", cefr: "B2", title: "Presentasi & Rapat", desc: "Berbicara profesional di depan orang",
    color: "#1cb0f6", dark: "#1899d6", icon: "briefcase",
    lessons: [
      {
        id: "u18l1", title: "Membuka Presentasi", goal: "Memulai presentasi dengan tujuan yang jelas",
        explain: "Pembuka profesional: sapa, perkenalkan diri, sebut tujuan dan garis besar. Frasa: \"Good morning everyone\" , \"My goal today is to...\" , \"I will cover three points\" (saya akan membahas tiga poin).",
        examples: ex([
          ["Good morning, thank you for coming.", "Selamat pagi, terima kasih sudah datang.", "Sapaan pembuka rapat."],
          ["My goal today is to present our results.", "Tujuan saya hari ini mempresentasikan hasil kami.", "Sebut tujuan langsung."],
          ["I will cover three main points.", "Saya akan membahas tiga poin utama.", "Garis besar membuat pendengar siap."],
        ]),
        vocab: v([["goal", "tujuan"], ["present", "mempresentasikan"], ["point", "poin"], ["audience", "pendengar"], ["cover", "membahas / mencakup"], ["result", "hasil"]]),
        sentences: v([
          ["Thank you for coming today", "Terima kasih sudah datang hari ini"],
          ["My goal is to present our plan", "Tujuan saya mempresentasikan rencana kami"],
          ["I will cover three points", "Saya akan membahas tiga poin"],
          ["Please ask questions at the end", "Silakan bertanya di akhir"],
        ]),
        grammar: { q: "My goal today is ___ present our results.", options: ["to", "for", "that", "presenting"], answer: "to", why: "Goal is to + verb 1." },
        dialogue: { line: "Good morning. My goal today is to present our sales results.", speaker: "teacher", options: ["Great, please go ahead.", "I am fine, thank you.", "The results are ready today.", "See you tomorrow."], answer: "Great, please go ahead.", why: "Go ahead = silakan lanjutkan, respons rapat yang tepat." },
      },
      {
        id: "u18l2", title: "Menjelaskan Data & Grafik", goal: "Menyebut naik-turun angka dengan bahasa yang tepat",
        explain: "Bahasa data: increase (naik), decrease (turun), remain stable (tetap stabil), compared to (dibandingkan dengan). Contoh: \"Sales increased by ten percent compared to last year.\"",
        examples: ex([
          ["Sales increased by ten percent.", "Penjualan naik sepuluh persen.", "Increased by + jumlah kenaikan."],
          ["Costs decreased compared to last year.", "Biaya turun dibandingkan tahun lalu.", "Compared to untuk pembanding."],
          ["The number remained stable.", "Angkanya tetap stabil.", "Remained stable = tidak berubah."],
        ]),
        vocab: v([["increase", "naik / kenaikan"], ["decrease", "turun / penurunan"], ["percent", "persen"], ["compare", "membandingkan"], ["stable", "stabil"], ["data", "data"]]),
        sentences: v([
          ["Sales increased by ten percent", "Penjualan naik sepuluh persen"],
          ["Costs decreased this year", "Biaya turun tahun ini"],
          ["The number remained stable", "Angkanya tetap stabil"],
          ["Compared to last year we grew", "Dibandingkan tahun lalu kami tumbuh"],
        ]),
        grammar: { q: "Sales increased ___ ten percent.", options: ["by", "to", "with", "from"], answer: "by", why: "Naik sebesar: increase by + jumlah." },
      },
      {
        id: "u18l3", title: "Menutup & Menjawab Pertanyaan", goal: "Kesimpulan, ajakan bertindak, dan Q&A yang tenang",
        explain: "Penutup kuat: ringkas (to sum up), ajakan (I recommend that we...), terima kasih, undangan bertanya (I am happy to take questions). Bila tidak tahu jawaban: \"That is a good question; let me check and get back to you.\"",
        examples: ex([
          ["To sum up, our plan is ready.", "Kesimpulannya, rencana kami siap.", "To sum up = merangkum."],
          ["I recommend that we start next week.", "Saya rekomendasikan kita mulai minggu depan.", "Recommend that we + verb 1."],
          ["Let me check and get back to you.", "Izinkan saya periksa dan kabari lagi.", "Jawaban jujur saat belum tahu."],
        ]),
        vocab: v([["recommend", "merekomendasikan"], ["conclusion", "kesimpulan"], ["question", "pertanyaan"], ["check", "memeriksa"], ["decision", "keputusan"], ["agree", "setuju"]]),
        sentences: v([
          ["To sum up our plan is ready", "Kesimpulannya rencana kami siap"],
          ["I recommend that we start soon", "Saya rekomendasikan kita mulai segera"],
          ["Thank you for your attention", "Terima kasih atas perhatian Anda"],
          ["I am happy to take questions", "Saya senang menjawab pertanyaan"],
        ]),
        grammar: { q: "I recommend that we ___ next week.", options: ["start", "starts", "started", "starting"], answer: "start", why: "Recommend that we + verb 1 dasar." },
      },
    ],
  },
  {
    id: "u19", cefr: "C1", title: "Menulis Profesional & Akademik", desc: "Tulisan formal yang jelas dan meyakinkan",
    color: "#ce82ff", dark: "#a560d8", icon: "sparkles",
    lessons: [
      {
        id: "u19l1", title: "Paragraf yang Rapi", goal: "Kalimat topik, pendukung, dan penutup paragraf",
        explain: "Paragraf akademik: kalimat topik (ide utama), kalimat pendukung (bukti/contoh dengan for instance, furthermore), kalimat penutup (therefore). Satu paragraf satu ide utama.",
        examples: ex([
          ["Regular practice is essential for fluency.", "Latihan teratur penting untuk kelancaran.", "Kalimat topik: ide utama di depan."],
          ["For instance, daily speaking builds confidence.", "Misalnya, bicara setiap hari membangun kepercayaan diri.", "Contoh pendukung."],
          ["Therefore, learners should practice consistently.", "Oleh karena itu, pelajar harus latihan konsisten.", "Penutup dengan kesimpulan."],
        ]),
        vocab: v([["essential", "penting / esensial"], ["instance", "contoh (for instance)"], ["furthermore", "selain itu"], ["therefore", "oleh karena itu"], ["consistent", "konsisten"], ["evidence", "bukti"]]),
        sentences: v([
          ["Regular practice is essential", "Latihan teratur itu penting"],
          ["For instance daily speaking helps", "Misalnya bicara setiap hari membantu"],
          ["Therefore we should practice daily", "Oleh karena itu kita harus latihan harian"],
          ["Evidence supports this idea", "Bukti mendukung ide ini"],
        ]),
        grammar: { q: "___ , daily practice builds confidence.", options: ["Furthermore", "Despite", "Unless", "Whereas"], answer: "Furthermore", why: "Furthermore menambah poin pendukung searah." },
        reading: { text: "Consistency matters more than intensity in language learning. Short daily sessions strengthen memory because the brain revisits material before it fades. Therefore, learners who practice briefly every day often outperform those who study for hours once a week.", q: "What is the main idea?", options: ["Daily consistency beats rare intensity", "Long sessions are always better", "Memory does not matter", "Grammar is the hardest part"], answer: "Daily consistency beats rare intensity" },
      },
      {
        id: "u19l2", title: "Email & Laporan Formal", goal: "Nada formal yang sopan dan efisien",
        explain: "Tulisan formal menghindari kontraksi dan slang, memakai frasa baku: I am writing to... (saya menulis untuk...), Please find attached, I would appreciate it if... (saya berterima kasih bila...), Kind regards (hormat saya).",
        examples: ex([
          ["I am writing to request information.", "Saya menulis untuk meminta informasi.", "Pembuka email formal."],
          ["I would appreciate your feedback.", "Saya akan berterima kasih atas masukan Anda.", "Meminta dengan sangat sopan."],
          ["Please do not hesitate to contact me.", "Jangan ragu menghubungi saya.", "Penutup yang membuka pintu komunikasi."],
        ]),
        vocab: v([["request", "meminta (formal)"], ["appreciate", "menghargai / berterima kasih"], ["attached", "terlampir"], ["regards", "hormat (penutup surat)"], ["inquiry", "pertanyaan / permintaan info"], ["sincerely", "dengan hormat"]]),
        sentences: v([
          ["I am writing to request information", "Saya menulis untuk meminta informasi"],
          ["Please find the report attached", "Terlampir laporan yang dimaksud"],
          ["I would appreciate your feedback", "Saya berterima kasih atas masukan Anda"],
          ["Kind regards and thank you", "Hormat saya dan terima kasih"],
        ]),
        grammar: { q: "I would appreciate it if you ___ reply soon.", options: ["could", "can to", "will to", "are"], answer: "could", why: "Permintaan sangat sopan: I would appreciate it if you could..." },
      },
      {
        id: "u19l3", title: "Nuansa: Hampir Sama, Beda Rasa", goal: "Memilih kata dengan nuansa yang tepat",
        explain: "Di level mahir, pilihan kata menunjukkan sikap: cheap (murah, agak negatif) vs affordable (terjangkau, positif); stubborn (keras kepala, negatif) vs determined (bertekad, positif). Penerjemah dan penulis mahir sadar nuansa ini.",
        examples: ex([
          ["The price is affordable for families.", "Harganya terjangkau untuk keluarga.", "Affordable lebih positif dari cheap."],
          ["She is determined to succeed.", "Dia bertekad untuk berhasil.", "Determined positif; stubborn negatif."],
          ["The results were disappointing.", "Hasilnya mengecewakan.", "Disappointing untuk benda/hasil; disappointed untuk perasaan orang."],
        ]),
        vocab: v([["affordable", "terjangkau"], ["determined", "bertekad"], ["stubborn", "keras kepala"], ["disappointing", "mengecewakan"], ["remarkable", "luar biasa"], ["significant", "signifikan / berarti"]]),
        sentences: v([
          ["The price is affordable", "Harganya terjangkau"],
          ["She is determined to succeed", "Dia bertekad untuk berhasil"],
          ["The results were disappointing", "Hasilnya mengecewakan"],
          ["This is a significant improvement", "Ini peningkatan yang signifikan"],
        ]),
        grammar: { q: "The movie was ___ ; we left early.", options: ["disappointing", "disappointed", "disappoint", "disappoints"], answer: "disappointing", why: "Benda/hasil memakai -ing; perasaan orang memakai -ed." },
      },
    ],
  },
);


// Unit C1 tambahan (tulisan tangan): menyeimbangkan C1 yang sebelumnya
// hanya 3 unit. Ditambahkan di akhir jalur C1 agar progres lama utuh.
UNITS.push(
  {
    id: "u20", cefr: "C1", title: "Bicara Mahir & Diskusi", desc: "Opini bernuansa, menyela sopan, dan merangkum",
    color: "#ce82ff", dark: "#a560d8", icon: "chat",
    lessons: [
      {
        id: "u20l1", title: "Opini Bernuansa", goal: "Menyampaikan pendapat tanpa terdengar mutlak",
        explain: "Penutur mahir melembutkan klaim: \"It seems to me that...\" (sepertinya bagi saya), \"to some extent\" (sampai batas tertentu), \"arguably\" (bisa dibilang). Ini bukan ragu, tapi akurat: dunia jarang hitam-putih.",
        examples: ex([
          ["It seems to me that remote work suits parents.", "Sepertinya bagi saya kerja jarak jauh cocok untuk orang tua.", "Opini pribadi yang lembut."],
          ["To some extent, money does buy comfort.", "Sampai batas tertentu, uang memang membeli kenyamanan.", "Mengakui sebagian kebenaran."],
          ["Arguably, practice matters more than talent.", "Bisa dibilang, latihan lebih penting daripada bakat.", "Arguably membuka ruang debat."],
        ]),
        vocab: v([["arguably", "bisa dibilang"], ["to some extent", "sampai batas tertentu"], ["seem", "tampak / sepertinya"], ["nuance", "nuansa"], ["perspective", "sudut pandang"], ["tendency", "kecenderungan"]]),
        sentences: v([
          ["It seems to me that practice works", "Sepertinya bagi saya latihan itu berhasil"],
          ["To some extent I agree with you", "Sampai batas tertentu saya setuju denganmu"],
          ["Every perspective teaches us something", "Setiap sudut pandang mengajarkan sesuatu"],
          ["Nuance matters in honest discussion", "Nuansa penting dalam diskusi jujur"],
        ]),
        grammar: { q: "___ , daily practice beats rare intensity.", options: ["Arguably", "Argument", "Argue to", "Argued yesterday"], answer: "Arguably", why: "Arguably di awal kalimat melembutkan klaim." },
        dialogue: { line: "Do you think talent is everything?", speaker: "tourist", answer: "Not exactly. Talent helps, but consistent practice matters more.", options: ["Not exactly. Talent helps, but consistent practice matters more.", "Yes, talent is enough for success.", "I practiced yesterday.", "Talent is rare and special."], why: "Jawaban bernuansa mengakui sebagian lalu memberi bobot." },
      },
      {
        id: "u20l2", title: "Menyela & Mengambil Giliran", goal: "Masuk percakapan dengan sopan dan tegas",
        explain: "Menyela sopan: \"Sorry to interrupt, but...\" (maaf menyela), \"If I may add...\" (izinkan saya menambahkan), \"Let me finish this point\" (izinkan saya menyelesaikan poin ini). Tegas tanpa kasar adalah keterampilan mahir.",
        examples: ex([
          ["Sorry to interrupt, but the figures differ.", "Maaf menyela, tapi angkanya berbeda.", "Menyela untuk koreksi penting."],
          ["If I may add, the village needs water first.", "Izinkan saya menambahkan, desa butuh air dulu.", "Menambah poin dengan hormat."],
          ["Let me finish this point, then I will listen.", "Izinkan saya menyelesaikan poin ini, lalu saya mendengarkan.", "Menjaga giliran bicara."],
        ]),
        vocab: v([["interrupt", "menyela"], ["add a point", "menambahkan poin"], ["turn to speak", "giliran bicara"], ["clarify", "mengklarifikasi"], ["briefly", "secara singkat"], ["respectfully", "dengan hormat"]]),
        sentences: v([
          ["Sorry to interrupt but this matters", "Maaf menyela tapi ini penting"],
          ["If I may add one more point", "Izinkan saya menambahkan satu poin lagi"],
          ["Please clarify what you mean", "Tolong klarifikasi maksudmu"],
          ["Let me explain briefly", "Izinkan saya menjelaskan secara singkat"],
        ]),
        grammar: { q: "If I ___ add, costs keep rising.", options: ["may", "may to", "mays", "might yesterday"], answer: "may", why: "If I may add adalah frasa sopan baku." },
      },
      {
        id: "u20l3", title: "Merangkum & Menyimpulkan", goal: "Menutup diskusi dengan ringkasan yang adil",
        explain: "Merangkum adil: \"In short...\" (singkatnya), \"The main point is...\" (poin utamanya), \"We seem to agree that...\" (kita tampaknya sepakat bahwa). Ringkasan yang baik membuat lawan merasa didengar.",
        examples: ex([
          ["In short, we need time and funding.", "Singkatnya, kita butuh waktu dan dana.", "In short merangkum cepat."],
          ["The main point is consistency, not speed.", "Poin utamanya konsistensi, bukan kecepatan.", "Menegaskan inti."],
          ["We seem to agree that practice works.", "Kita tampaknya sepakat bahwa latihan berhasil.", "Menemukan kesepakatan."],
        ]),
        vocab: v([["in short", "singkatnya"], ["main point", "poin utama"], ["agree that", "sepakat bahwa"], ["conclude", "menyimpulkan"], ["overall", "secara keseluruhan"], ["consensus", "kesepakatan bersama"]]),
        sentences: v([
          ["In short we need more time", "Singkatnya kita butuh lebih banyak waktu"],
          ["The main point is clear", "Poin utamanya jelas"],
          ["Overall the plan is sound", "Secara keseluruhan rencananya masuk akal"],
          ["We reached a consensus today", "Kita mencapai kesepakatan hari ini"],
        ]),
        grammar: { q: "___ , the evidence supports daily practice.", options: ["Overall", "Over all to", "All over yesterday", "Overalls"], answer: "Overall", why: "Overall membuka kesimpulan umum." },
        reading: { text: "Good discussion is not about winning. Skilled speakers listen fully, acknowledge valid points, and only then present their own view. Paradoxically, conceding a small point often strengthens the larger argument.", q: "What does the writer suggest?", options: ["Listening and conceding can strengthen arguments", "Winning is the only goal", "Never acknowledge other views", "Speaking louder persuades people"], answer: "Listening and conceding can strengthen arguments" },
      },
    ],
  },
  {
    id: "u21", cefr: "C1", title: "Kerja & Kepemimpinan", desc: "Delegasi, konflik, dan negosiasi lanjut",
    color: "#1cb0f6", dark: "#1899d6", icon: "briefcase",
    lessons: [
      {
        id: "u21l1", title: "Mendelegasikan dengan Jelas", goal: "Memberi tugas tanpa micromanaging",
        explain: "Delegasi jelas menyebut hasil, tenggat, dan batas wewenang: \"You own this report; the deadline is Friday; ask me only about budget.\" (kamu penanggung jawab laporan ini; tenggat Jumat; tanya saya hanya soal anggaran).",
        examples: ex([
          ["You own this project from today.", "Kamu penanggung jawab proyek ini mulai hari ini.", "Own = bertanggung jawab penuh."],
          ["The deadline is Friday, no extensions.", "Tenggatnya Jumat, tanpa perpanjangan.", "Batas yang tegas dan jelas."],
          ["Update me briefly every Monday.", "Beri saya kabar singkat setiap Senin.", "Briefly = singkat, tidak bertele-tele."],
        ]),
        vocab: v([["delegate", "mendelegasikan"], ["deadline", "tenggat"], ["authority", "wewenang"], ["outcome", "hasil akhir"], ["brief update", "kabar singkat"], ["accountable", "bertanggung jawab"]]),
        sentences: v([
          ["You own this project now", "Kamu penanggung jawab proyek ini sekarang"],
          ["The deadline is Friday", "Tenggatnya hari Jumat"],
          ["Update me briefly on Monday", "Beri kabar singkat hari Senin"],
          ["Clear outcomes prevent confusion", "Hasil yang jelas mencegah kebingungan"],
        ]),
        grammar: { q: "She is accountable ___ the final report.", options: ["for", "to report", "with report", "by report"], answer: "for", why: "Accountable for + tanggung jawab." },
      },
      {
        id: "u21l2", title: "Mengelola Konflik", goal: "Menengahi perbedaan tanpa memperkeruh",
        explain: "Bahasa penengah: \"Let us focus on the problem, not the person\" (fokus pada masalah, bukan orangnya), \"What do you need to move forward?\" (apa yang kamu butuhkan untuk maju?). Pisahkan fakta, perasaan, dan kebutuhan.",
        examples: ex([
          ["Let us focus on the problem, not the person.", "Mari fokus pada masalahnya, bukan orangnya.", "Prinsip mediasi utama."],
          ["What do you need to move forward?", "Apa yang kamu butuhkan untuk bisa maju?", "Pertanyaan membuka jalan keluar."],
          ["I hear your frustration, and I want to help.", "Saya mendengar kekesalanmu, dan saya ingin membantu.", "Mengakui perasaan dulu."],
        ]),
        vocab: v([["conflict", "konflik"], ["mediate", "menengahi"], ["frustration", "kekesalan"], ["move forward", "maju / melanjutkan"], ["compromise", "kompromi"], ["tension", "ketegangan"]]),
        sentences: v([
          ["Focus on the problem not the person", "Fokus pada masalah bukan orangnya"],
          ["What do you need to move forward", "Apa yang kamu butuhkan untuk maju"],
          ["Compromise requires listening first", "Kompromi butuh mendengarkan dulu"],
          ["Tension falls when people feel heard", "Ketegangan turun saat orang merasa didengar"],
        ]),
        grammar: { q: "What do you need ___ forward?", options: ["to move", "move yesterday", "moves", "moving to"], answer: "to move", why: "Need to + verb 1: need to move." },
        dialogue: { line: "Your team keeps missing deadlines.", speaker: "teacher", answer: "You are right. Let us look at the causes and fix the schedule together.", options: ["You are right. Let us look at the causes and fix the schedule together.", "That is not my problem. The team can fix it alone.", "Deadlines do not matter if the work is good.", "We will finish everything tomorrow, I promise."], why: "Mengakui masalah lalu mengajak memperbaiki bersama." },
      },
      {
        id: "u21l3", title: "Negosiasi Lanjut", goal: "Tawar-menawar dengan kepentingan, bukan posisi",
        explain: "Negosiator mahir menggali kepentingan di balik posisi: \"Help me understand your constraint\" (bantu saya memahami kendalamu). Tawarkan paket, bukan satu angka: harga, waktu, dan layanan bisa ditukar.",
        examples: ex([
          ["Help me understand your constraint.", "Bantu saya memahami kendalamu.", "Menggali alasan di balik posisi."],
          ["If you extend the contract, we can lower the price.", "Jika Anda memperpanjang kontrak, kami bisa menurunkan harga.", "Tawaran paket bersyarat."],
          ["That works for us, provided payment is monthly.", "Itu cocok bagi kami, asalkan pembayaran bulanan.", "Provided = asalkan."],
        ]),
        vocab: v([["negotiate", "bernegosiasi"], ["constraint", "kendala"], ["provided that", "asalkan"], ["trade-off", "tukar tambah / konsekuensi pilihan"], ["mutual benefit", "keuntungan bersama"], ["counteroffer", "tawaran balasan"]]),
        sentences: v([
          ["Help me understand your constraint", "Bantu saya memahami kendalamu"],
          ["That works provided payment is monthly", "Itu cocok asalkan pembayaran bulanan"],
          ["Mutual benefit sustains partnerships", "Keuntungan bersama menjaga kemitraan"],
          ["Every choice involves a trade-off", "Setiap pilihan melibatkan tukar tambah"],
        ]),
        grammar: { q: "We can start Monday, ___ the contract is signed.", options: ["provided", "provide to", "providing yesterday", "provides"], answer: "provided", why: "Provided (that) = asalkan, syarat formal." },
      },
    ],
  },
  {
    id: "u22", cefr: "C1", title: "Media & Informasi", desc: "Cek fakta, bias, dan menilai sumber",
    color: "#ff9600", dark: "#e08600", icon: "book",
    lessons: [
      {
        id: "u22l1", title: "Cek Fakta", goal: "Memeriksa klaim sebelum membagikannya",
        explain: "Sebelum membagikan: siapa sumbernya, kapan, dan apakah media lain melaporkan hal sama? Frasa: \"according to\" (menurut), \"unverified\" (belum terverifikasi), \"the claim lacks evidence\" (klaimnya kekurangan bukti).",
        examples: ex([
          ["According to the ministry, prices fell.", "Menurut kementerian, harga turun.", "According to menyebut sumber."],
          ["That video is still unverified.", "Video itu masih belum terverifikasi.", "Unverified = belum terbukti benar."],
          ["The claim lacks solid evidence.", "Klaim itu kekurangan bukti kuat.", "Lacks = kekurangan."],
        ]),
        vocab: v([["according to", "menurut"], ["unverified", "belum terverifikasi"], ["evidence", "bukti"], ["claim", "klaim"], ["source", "sumber"], ["misleading", "menyesatkan"]]),
        sentences: v([
          ["According to the report prices fell", "Menurut laporan harga turun"],
          ["That claim lacks evidence", "Klaim itu kekurangan bukti"],
          ["Check the source before sharing", "Periksa sumbernya sebelum membagikan"],
          ["Misleading headlines spread fast", "Judul menyesatkan menyebar cepat"],
        ]),
        grammar: { q: "___ the report, harvests improved this year.", options: ["According to", "According with", "Accord to", "Accordingly to"], answer: "According to", why: "Frasa baku: according to + sumber." },
      },
      {
        id: "u22l2", title: "Bias & Sudut Pandang", goal: "Mengenali keberpihakan dalam berita",
        explain: "Bias tampak dari pilihan kata (\"regime\" vs \"government\"), siapa yang dikutip, dan apa yang dihilangkan. Tanya: \"Whose voice is missing?\" (suara siapa yang hilang?).",
        examples: ex([
          ["Whose voice is missing in this story?", "Suara siapa yang hilang dalam berita ini?", "Pertanyaan kritis utama."],
          ["Word choice reveals bias.", "Pilihan kata mengungkapkan keberpihakan.", "Reveal = mengungkapkan."],
          ["Both sides deserve a hearing.", "Kedua pihak berhak didengar.", "Prinsip keberimbangan."],
        ]),
        vocab: v([["bias", "keberpihakan"], ["word choice", "pilihan kata"], ["missing voice", "suara yang hilang"], ["balanced", "berimbang"], ["headline", "judul berita"], ["framing", "pembingkaian"]]),
        sentences: v([
          ["Whose voice is missing here", "Suara siapa yang hilang di sini"],
          ["Word choice reveals bias", "Pilihan kata mengungkapkan keberpihakan"],
          ["Balanced reporting hears both sides", "Pemberitaan berimbang mendengar kedua pihak"],
          ["Headlines frame how we think", "Judul membingkai cara kita berpikir"],
        ]),
        grammar: { q: "The article is biased ___ one party.", options: ["towards", "to bias", "with bias to", "by bias"], answer: "towards", why: "Biased towards = berpihak kepada." },
        reading: { text: "A headline can be accurate yet misleading. Selecting one dramatic detail while omitting context shapes what readers feel before they learn the facts. Critical readers therefore read beyond headlines and compare several sources.", q: "What is the main warning?", options: ["Accurate headlines can still mislead through selection", "Headlines are always false", "Readers should avoid news", "Context never matters"], answer: "Accurate headlines can still mislead through selection" },
      },
      {
        id: "u22l3", title: "Menilai Sumber", goal: "Memilih sumber yang layak dipercaya",
        explain: "Sumber kuat: penulis jelas, tanggal jelas, data bisa ditelusuri, dan berani mengoreksi kesalahan. Frasa: \"peer-reviewed\" (ditinjau sejawat), \"primary source\" (sumber primer), \"retraction\" (penarikan kembali).",
        examples: ex([
          ["Peer-reviewed studies carry more weight.", "Studi yang ditinjau sejawat lebih berbobot.", "Carry weight = punya bobot kepercayaan."],
          ["Go back to the primary source.", "Kembali ke sumber primernya.", "Sumber asal, bukan kutipan kutipan."],
          ["The journal issued a retraction.", "Jurnal itu menerbitkan penarikan kembali.", "Retraction tanda kejujuran ilmiah."],
        ]),
        vocab: v([["peer-reviewed", "ditinjau sejawat"], ["primary source", "sumber primer"], ["retraction", "penarikan kembali"], ["credible", "layak dipercaya"], ["traceable", "bisa ditelusuri"], ["correction", "koreksi"]]),
        sentences: v([
          ["Peer-reviewed studies carry weight", "Studi ditinjau sejawat berbobot"],
          ["Go back to the primary source", "Kembali ke sumber primer"],
          ["Credible sources correct mistakes", "Sumber terpercaya mengoreksi kesalahan"],
          ["Traceable data builds trust", "Data yang bisa ditelusuri membangun kepercayaan"],
        ]),
        grammar: { q: "This source is more ___ than anonymous posts.", options: ["credible", "credibly", "credit to", "crediting"], answer: "credible", why: "More + kata sifat: more credible." },
      },
    ],
  },
  {
    id: "u23", cefr: "C1", title: "Hidup & Masyarakat", desc: "Lingkungan, teknologi dan etika, masa depan",
    color: "#00c2a8", dark: "#009e88", icon: "cloud",
    lessons: [
      {
        id: "u23l1", title: "Lingkungan & Tanggung Jawab", goal: "Membahas isu lingkungan dengan bahasa tepat",
        explain: "Kosakata lingkungan mahir: \"sustainable\" (berkelanjutan), \"carbon footprint\" (jejak karbon), \"biodiversity\" (keanekaragaman hayati). Argumen kuat menghubungkan sebab, dampak, dan solusi.",
        examples: ex([
          ["Planting trees protects biodiversity.", "Menanam pohon melindungi keanekaragaman hayati.", "Sebab dan dampak jelas."],
          ["Our carbon footprint shrinks with public transport.", "Jejak karbon kita menyusut dengan transportasi umum.", "Shrink = menyusut."],
          ["Sustainable farming feeds future generations.", "Pertanian berkelanjutan memberi makan generasi mendatang.", "Future generations = generasi mendatang."],
        ]),
        vocab: v([["sustainable", "berkelanjutan"], ["biodiversity", "keanekaragaman hayati"], ["carbon footprint", "jejak karbon"], ["generation", "generasi"], ["protect", "melindungi"], ["resource", "sumber daya"]]),
        sentences: v([
          ["Planting trees protects biodiversity", "Menanam pohon melindungi keanekaragaman hayati"],
          ["Sustainable farming feeds generations", "Pertanian berkelanjutan memberi makan generasi"],
          ["Protect water as a shared resource", "Lindungi air sebagai sumber daya bersama"],
          ["Small habits shrink our footprint", "Kebiasaan kecil menyusutkan jejak kita"],
        ]),
        grammar: { q: "If we plant more trees, the air ___ cleaner.", options: ["will become", "becomes yesterday", "become will", "became will"], answer: "will become", why: "Syarat nyata: If + present, will + verb 1." },
      },
      {
        id: "u23l2", title: "Teknologi & Etika", goal: "Menilai teknologi dari sisi manusia",
        explain: "Pertanyaan etis teknologi: siapa diuntungkan, siapa dirugikan, dan siapa bertanggung jawab? Frasa: \"accountability\" (akuntabilitas), \"informed consent\" (persetujuan setelah paham), \"human oversight\" (pengawasan manusia).",
        examples: ex([
          ["Algorithms need human oversight.", "Algoritma butuh pengawasan manusia.", "Oversight = pengawasan bertanggung jawab."],
          ["Users deserve informed consent.", "Pengguna berhak atas persetujuan setelah paham.", "Consent bukan sekadar klik setuju."],
          ["Who is accountable when AI errs?", "Siapa bertanggung jawab saat AI keliru?", "Pertanyaan akuntabilitas inti."],
        ]),
        vocab: v([["accountability", "akuntabilitas"], ["informed consent", "persetujuan setelah paham"], ["oversight", "pengawasan"], ["algorithm", "algoritma"], ["privacy", "privasi"], ["transparency", "transparansi"]]),
        sentences: v([
          ["Algorithms need human oversight", "Algoritma butuh pengawasan manusia"],
          ["Users deserve informed consent", "Pengguna berhak atas persetujuan paham"],
          ["Transparency builds public trust", "Transparansi membangun kepercayaan publik"],
          ["Privacy is a human right", "Privasi adalah hak manusia"],
        ]),
        grammar: { q: "Companies must be accountable ___ their algorithms.", options: ["for", "to algorithm", "with algorithm", "by algorithm"], answer: "for", why: "Accountable for + hal yang dipertanggungjawabkan." },
        dialogue: { line: "Should schools ban phones entirely?", speaker: "friend", answer: "Not entirely. Clear rules teach responsible use better than bans.", options: ["Not entirely. Clear rules teach responsible use better than bans.", "Yes. Phones have no use in learning at all.", "No. Students should use phones in every lesson.", "Maybe. I have not thought about it before."], why: "Jawaban bernuansa dengan alasan pendidikan." },
      },
      {
        id: "u23l3", title: "Masa Depan & Harapan", goal: "Berbicara tentang masa depan dengan optimisme realistis",
        explain: "Optimisme realistis: \"There are grounds for hope\" (ada alasan untuk berharap), \"challenges remain\" (tantangan tetap ada), \"step by step\" (selangkah demi selangkah). Mahir bukan berarti naif.",
        examples: ex([
          ["There are grounds for hope in education.", "Ada alasan untuk berharap dalam pendidikan.", "Grounds for hope = dasar harapan."],
          ["Challenges remain, but progress is real.", "Tantangan tetap ada, tapi kemajuannya nyata.", "Dua sisi dalam satu kalimat."],
          ["Step by step, villages are changing.", "Selangkah demi selangkah, desa-desa berubah.", "Step by step = bertahap."],
        ]),
        vocab: v([["grounds for hope", "alasan untuk berharap"], ["challenge", "tantangan"], ["progress", "kemajuan"], ["step by step", "selangkah demi selangkah"], ["realistic", "realistis"], ["future generations", "generasi mendatang"]]),
        sentences: v([
          ["There are grounds for hope", "Ada alasan untuk berharap"],
          ["Challenges remain but progress is real", "Tantangan tetap ada tapi kemajuan nyata"],
          ["Step by step we improve", "Selangkah demi selangkah kita membaik"],
          ["Realistic hope sustains effort", "Harapan realistis menopang usaha"],
        ]),
        grammar: { q: "There ___ grounds for hope in this data.", options: ["are", "is grounds", "be", "are to"], answer: "are", why: "Grounds jamak, jadi there are." },
        reading: { text: "Optimism without evidence is wishful thinking, while pessimism without action is surrender. Between them lies realistic hope: seeing problems clearly, trusting that effort matters, and working step by step with others.", q: "What is realistic hope, according to the text?", options: ["Clear sight plus effort with others", "Ignoring problems", "Waiting for luck", "Giving up quietly"], answer: "Clear sight plus effort with others" },
      },
    ],
  },
);

// ===================== UNIT DARI BANK KATA =====================
// 12 tema x 4 level (A1-B2) x 2 unit = 96 unit, masing-masing 3 pelajaran.
// Unit 1 mengenalkan 6 kata pertama tema+level itu, unit 2 enam kata
// berikutnya. Setiap pelajaran mengulang kata dari level sebelumnya
// (pengulangan berjarak / spaced repetition): kata yang sama dilatih lagi
// dalam kalimat dan bentuk soal yang berbeda, bukan sekali lalu hilang.
// Pola grammar berganti tiap pelajaran dan berputar antar tema, jadi pola
// yang sama ditemui lagi dalam konteks baru sampai benar-benar nempel.

type GrammarPattern = {
  title: string;
  explain: string;
  q: string;
  options: string[];
  answer: string;
  why: string;
};

const GRAMMAR_PATTERNS: Record<BankLevel, GrammarPattern[]> = {
  A1: [
    { title: "am / is / are", explain: "Pola dasar: I am, he/she/it is, you/we/they are. Contoh: \"She is happy.\"", q: "She ___ my friend.", options: ["is", "am", "are", "my"], answer: "is", why: "Untuk she/he/it pasangannya is." },
    { title: "have / has", explain: "\"Have\" artinya punya. I/you/we/they have, he/she has. Contoh: \"I have a book.\"", q: "He ___ a bicycle.", options: ["has", "have", "is", "are"], answer: "has", why: "Untuk he/she, have berubah jadi has." },
    { title: "can (bisa)", explain: "\"Can\" artinya bisa, diikuti verb 1 tanpa to: \"I can swim.\"", q: "I can ___ English a little.", options: ["speak", "speaks", "spoke", "speaking"], answer: "speak", why: "Setelah can selalu verb 1: can speak." },
    { title: "Verb + s untuk he/she", explain: "Kebiasaan: I play, tapi he/she plays. Tambah -s untuk he/she/it.", q: "She ___ football every Sunday.", options: ["plays", "play", "playing", "to play"], answer: "plays", why: "Untuk she, verb ditambah -s: plays." },
    { title: "Jamak dengan -s", explain: "Lebih dari satu biasanya tambah -s: one book, two books. Pengecualian: child -> children.", q: "I have two ___.", options: ["books", "book", "bookes", "a book"], answer: "books", why: "Two berarti jamak, jadi books." },
    { title: "this / these", explain: "\"This\" untuk satu benda dekat, \"these\" untuk banyak benda dekat.", q: "___ are my friends.", options: ["These", "This", "My", "Your"], answer: "These", why: "Friends jamak dan dekat, jadi these." },
    { title: "in / on / at", explain: "In untuk kota/bulan/ruangan, on untuk hari/meja, at untuk jam/tempat titik.", q: "The book is ___ the table.", options: ["on", "in", "at", "to"], answer: "on", why: "Di atas meja memakai on." },
    { title: "Pertanyaan dengan do", explain: "Tanya kebiasaan: \"Do you like tea?\" Jawab singkat: \"Yes, I do.\"", q: "___ you like coffee?", options: ["Do", "Is", "Are", "Am"], answer: "Do", why: "Untuk you, pertanyaan memakai Do." },
    { title: "a / an", explain: "\"A\" sebelum bunyi konsonan, \"an\" sebelum bunyi vokal: a book, an apple.", q: "I eat ___ apple every day.", options: ["an", "a", "the apple one", "some apple"], answer: "an", why: "Apple diawali bunyi vokal, jadi an." },
    { title: "my / your / his / her", explain: "Kata milik: my (saya), your (kamu), his (dia laki-laki), her (dia perempuan).", q: "This is Sari. ___ bag is blue.", options: ["Her", "His", "My bag is", "Your bag is"], answer: "Her", why: "Sari perempuan, jadi her." },
    { title: "there is / there are", explain: "\"There is\" untuk satu benda, \"there are\" untuk banyak: There is a cat. There are two cats.", q: "___ three books on the table.", options: ["There are", "There is", "It is books", "They is"], answer: "There are", why: "Three books jamak, jadi there are." },
    { title: "want to", explain: "\"Want to\" + verb 1 artinya ingin: I want to learn English.", q: "I want to ___ English.", options: ["learn", "learns", "to learn", "learning to"], answer: "learn", why: "Setelah want to selalu verb 1." },
    { title: "like + -ing", explain: "Kesukaan: like + verb-ing. I like reading. She likes cooking.", q: "She likes ___ in the morning.", options: ["cooking", "cooking to", "cooks to", "cook to"], answer: "cooking", why: "Setelah likes untuk kesukaan memakai verb-ing." },
    { title: "How many / How much", explain: "How many untuk benda terhitung (books), how much untuk harga/tak terhitung (money, water).", q: "___ students are in your class?", options: ["How many", "How much", "How is", "How do"], answer: "How many", why: "Students bisa dihitung, jadi how many." },
    { title: "can / cannot", explain: "Can = bisa, cannot/can't = tidak bisa. Keduanya diikuti verb 1.", q: "I can ___ rice at the market.", options: ["buy", "buys", "buying", "to buy"], answer: "buy", why: "Setelah can memakai verb 1: can buy." },
    { title: "very / too", explain: "Very = sangat (netral), too = terlalu (berlebihan): very hot, too hot to drink.", q: "The tea is ___ hot to drink now.", options: ["too", "very to", "much to", "too to"], answer: "too", why: "Terlalu panas untuk diminum: too hot to drink." },
  ],
  A2: [
    { title: "Verb 2 (kemarin)", explain: "Kejadian kemarin memakai verb 2: go -> went, eat -> ate, play -> played.", q: "Yesterday we ___ to the market.", options: ["went", "go", "goes", "gone"], answer: "went", why: "Yesterday = kemarin, jadi verb 2: went." },
    { title: "going to (rencana)", explain: "Rencana yang sudah diputuskan: be going to + verb 1. \"I am going to study tonight.\"", q: "She is going to ___ her grandmother tomorrow.", options: ["visit", "visits", "visited", "visiting yesterday"], answer: "visit", why: "Setelah going to selalu verb 1." },
    { title: "Lebih ... (comparative)", explain: "Membandingkan: bigger than, more expensive than. \"This bag is bigger than that one.\"", q: "Jakarta is ___ than my village.", options: ["bigger", "big", "biggest of all", "more big"], answer: "bigger", why: "Ada than, jadi bentuk comparative: bigger." },
    { title: "must / should", explain: "Must = harus (kuat), should = sebaiknya (saran). Keduanya diikuti verb 1.", q: "You ___ rest when you are sick.", options: ["should", "shoulds", "should to", "should resting"], answer: "should", why: "Should + verb 1 untuk saran." },
    { title: "Seberapa sering", explain: "Always (selalu), usually (biasanya), sometimes (kadang), never (tidak pernah) ditaruh sebelum verb utama.", q: "I ___ drink coffee at night.", options: ["never", "never to", "am never drink", "never drinks"], answer: "never", why: "Never sebelum verb: I never drink." },
    { title: "some / any", explain: "Some untuk kalimat positif, any untuk pertanyaan dan negatif: \"I have some rice. Do you have any?\"", q: "Do you have ___ questions?", options: ["any", "some", "a", "much of"], answer: "any", why: "Dalam pertanyaan biasanya any." },
    { title: "because (karena)", explain: "\"Because\" = karena, memberi alasan: \"I stayed home because I was sick.\" Kata sambung lain: \"but\" = tetapi, \"so\" = jadi, \"and then\" = lalu.", q: "I was late ___ the bus was slow.", options: ["because", "but", "so", "and then"], answer: "because", why: "Bagian kedua adalah alasan, jadi because." },
    { title: "Sedang (present continuous)", explain: "Sedang terjadi sekarang: am/is/are + verb-ing. \"She is cooking now.\"", q: "Look! The baby ___ .", options: ["is sleeping", "sleep", "sleeps yesterday", "sleeping is"], answer: "is sleeping", why: "Sedang tidur sekarang: is sleeping." },
    { title: "will (janji/prediksi)", explain: "\"Will\" untuk janji dan prediksi: I will help you. It will rain.", q: "I ___ help you tomorrow, I promise.", options: ["will", "will to", "am will", "wills"], answer: "will", why: "Janji memakai will + verb 1." },
    { title: "was / were", explain: "Bentuk lampau be: I/he/she was, you/we/they were. Yesterday I was sick.", q: "They ___ at home last night.", options: ["were", "was", "are yesterday", "be"], answer: "were", why: "They + were untuk masa lalu." },
    { title: "did (tanya lampau)", explain: "Pertanyaan lampau: Did you go? Jawab: Yes, I did. Verb kembali ke bentuk 1.", q: "___ you visit your grandmother yesterday?", options: ["Did", "Do yesterday", "Does", "Are"], answer: "Did", why: "Yesterday menandakan lampau: Did you visit...?" },
    { title: "more / most", explain: "Kata panjang: more beautiful, the most beautiful. Kata pendek: bigger, the biggest.", q: "This is the ___ interesting book in the library.", options: ["most", "more", "much", "many"], answer: "most", why: "Paling menarik: the most interesting." },
    { title: "have to", explain: "\"Have to\" = harus karena aturan/keadaan: I have to work today.", q: "She has to ___ early tomorrow.", options: ["wake up", "wakes up", "woke up yesterday", "waking up to"], answer: "wake up", why: "Setelah has to memakai verb 1." },
    { title: "before / after + -ing", explain: "Before/after diikuti verb-ing: Wash hands before eating.", q: "Brush your teeth before ___ to bed.", options: ["going", "go yesterday", "goes", "gone"], answer: "going", why: "Setelah before memakai verb-ing." },
    { title: "both / either", explain: "Both = keduanya, either = salah satu: Both answers are correct.", q: "___ my parents work in the fields.", options: ["Both", "Either of", "Each are", "Every are"], answer: "Both", why: "Kedua orang tua: both my parents." },
    { title: "too / also / as well", explain: "Juga: also di tengah, too/as well di akhir kalimat.", q: "I speak Indonesian, and I speak English ___.", options: ["too", "also to", "as well to", "either"], answer: "too", why: "Di akhir kalimat positif memakai too." },
  ],
  B1: [
    { title: "Present perfect (have + verb 3)", explain: "Pengalaman/sudah: have/has + verb 3. \"I have visited Bali.\" Waktu pastinya tidak disebut.", q: "Have you ever ___ fried rice?", options: ["eaten", "eat", "ate yesterday", "eating"], answer: "eaten", why: "Setelah have memakai verb 3: eaten." },
    { title: "Present perfect vs past simple", explain: "Ada waktu pasti kemarin = verb 2. Tanpa waktu pasti/sudah = have + verb 3.", q: "I ___ my keys yesterday, but I found them.", options: ["lost", "have lost yesterday", "lose yesterday", "losing"], answer: "lost", why: "Ada yesterday, jadi verb 2: lost." },
    { title: "for / since (sudah sejak)", explain: "\"For\" + lama waktu (for two years), \"since\" + titik awal (since 2020). Keduanya sahabat present perfect.", q: "I have learned English ___ six months.", options: ["for", "since", "from yesterday", "at"], answer: "for", why: "Six months adalah lama waktu, jadi for." },
    { title: "If ... will ...", explain: "Syarat nyata: If + present, will + verb 1. \"If it rains, we will stay home.\"", q: "If you study daily, you ___ improve.", options: ["will", "would yesterday", "improves", "improved"], answer: "will", why: "Hasil syarat nyata memakai will." },
    { title: "used to (dulu biasa)", explain: "Kebiasaan dulu yang sekarang tidak: used to + verb 1. \"I used to walk to school.\"", q: "We ___ live in the city, but now we live in a village.", options: ["used to", "use to yesterday", "using to", "used"], answer: "used to", why: "Dulu biasa, sekarang tidak: used to." },
    { title: "might (mungkin)", explain: "\"Might\" artinya mungkin (belum pasti), diikuti verb 1: \"It might rain later.\"", q: "Take an umbrella. It ___ rain.", options: ["might", "might to", "mights", "might raining"], answer: "might", why: "Might + verb 1 untuk kemungkinan." },
    { title: "will vs going to", explain: "Keputusan spontan/janji = will. Rencana sudah diputuskan = going to.", q: "Watch out! You ___ drop the glass.", options: ["are going to", "will yesterday", "drop to", "drops"], answer: "are going to", why: "Kejadian yang terlihat akan terjadi: going to." },
    { title: "who / which", explain: "Who untuk orang, which untuk benda: \"the teacher who helps us\", \"the book which I read\".", q: "The woman ___ sells vegetables is my aunt.", options: ["who", "which", "where", "when"], answer: "who", why: "Untuk orang memakai who." },
    { title: "Relative clause: where", explain: "\"Where\" untuk tempat: the village where I was born. \"Who\" untuk orang, \"which\" untuk benda.", q: "This is the school ___ I studied.", options: ["where", "which", "who", "when"], answer: "where", why: "School adalah tempat, jadi where." },
    { title: "although (walaupun)", explain: "\"Although\" menunjukkan pertentangan: \"Although it rained, we went out.\"", q: "___ he was tired, he finished the work.", options: ["Although", "Because", "So", "And"], answer: "Although", why: "Capek tapi tetap selesai: pertentangan, although." },
    { title: "Kalimat pasif dasar", explain: "Pasif: be + verb 3, fokus pada benda. \"Rice is grown in this village.\"", q: "English ___ in many countries.", options: ["is spoken", "speaks", "spoke yesterday", "speaking"], answer: "is spoken", why: "Pasif: is + verb 3 (spoken)." },
    { title: "Passive lampau", explain: "Was/were + verb 3 untuk pasif lampau: The bridge was built in 1990.", q: "The house ___ built fifty years ago.", options: ["was", "is build", "were build", "builds"], answer: "was", why: "Pasif lampau tunggal: was built." },
    { title: "Reported speech dasar", explain: "Melaporkan ucapan: \"I am tired\" -> He said he was tired. Verb mundur satu langkah.", q: "She said she ___ busy.", options: ["was", "is yesterday", "be", "am"], answer: "was", why: "Ucapan dilaporkan: is menjadi was." },
    { title: "Gerund sebagai subjek", explain: "Verb-ing bisa jadi subjek: Reading improves vocabulary.", q: "___ English daily builds confidence.", options: ["Speaking", "Speak to", "Spoke", "Speaks"], answer: "Speaking", why: "Subjek kegiatan memakai verb-ing." },
    { title: "so / such", explain: "So + kata sifat, such + kata benda: so tired, such a long day.", q: "It was ___ a long journey that we slept early.", options: ["such", "so", "very a", "too a"], answer: "such", why: "Such a + kata benda: such a long journey." },
    { title: "Question tag", explain: "Ekor pertanyaan: You are tired, aren't you? Kalimat positif, ekor negatif.", q: "She can speak English, ___ she?", options: ["can't", "can", "isn't", "doesn't"], answer: "can't", why: "Can positif, ekornya can't." },
  ],
  B2: [
    { title: "If I were ... (pengandaian)", explain: "Pengandaian tidak nyata: If + verb 2, would + verb 1. \"If I were rich, I would travel.\"", q: "If I ___ you, I would practise daily.", options: ["were", "am", "will be", "be yesterday"], answer: "were", why: "Pengandaian memakai were untuk semua subjek." },
    { title: "should have + verb 3", explain: "Penyesalan: should have + verb 3 = seharusnya dulu. \"I should have studied more.\"", q: "We should have ___ earlier.", options: ["left", "leave", "leaves", "leaving"], answer: "left", why: "Setelah should have memakai verb 3: left." },
    { title: "Pasif present perfect", explain: "Has/have been + verb 3: \"The bridge has been repaired.\"", q: "The report has been ___ .", options: ["finished", "finish", "finishing", "finishes"], answer: "finished", why: "Has been + verb 3: finished." },
    { title: "despite (meskipun)", explain: "\"Despite\" diikuti kata benda/-ing: \"Despite the rain, we continued.\"", q: "___ the difficulty, she kept learning.", options: ["Despite", "Although of", "Because", "So"], answer: "Despite", why: "Despite + kata benda (the difficulty)." },
    { title: "unless (kecuali jika)", explain: "\"Unless\" = if not: \"Unless you practise, you won't improve.\"", q: "You won't remember words ___ you review them.", options: ["unless", "because", "although", "so"], answer: "unless", why: "Kecuali jika diulang, tidak akan ingat: unless." },
    { title: "wish (seandainya)", explain: "\"I wish\" + verb 2 untuk keinginan berlawanan kenyataan: \"I wish I spoke English fluently.\"", q: "I wish I ___ more time to study.", options: ["had", "have yesterday", "will have", "having"], answer: "had", why: "Setelah wish memakai verb 2: had." },
    { title: "Pertanyaan dilaporkan", explain: "\"Where do you live?\" -> She asked where I lived. Urutan kata seperti kalimat biasa.", q: "He asked where I ___ .", options: ["lived", "do live", "live yesterday", "living"], answer: "lived", why: "Pertanyaan dilaporkan memakai urutan biasa + verb lampau." },
    { title: "get used to", explain: "\"Get used to\" + -ing = terbiasa: \"I am getting used to speaking English.\"", q: "She is getting used to ___ up early.", options: ["waking", "wake", "woke", "wakes"], answer: "waking", why: "Get used to diikuti verb-ing." },
    { title: "Mixed conditional", explain: "Syarat lampau, akibat sekarang: If I had studied, I would be fluent now.", q: "If she had saved money, she ___ rich now.", options: ["would be", "will be yesterday", "is be", "would have been yesterday"], answer: "would be", why: "Akibat sekarang dari syarat lampau: would be." },
    { title: "Inversion: Never have I", explain: "Penekanan formal: Never have I seen such rain. Kata bantu mendahului subjek.", q: "Never ___ such a beautiful village.", options: ["have I seen", "I have seen never", "seen I have", "I seen have"], answer: "have I seen", why: "Setelah never, urutannya have I seen." },
    { title: "Participle clause", explain: "Klausa ringkas: Walking home, she met an old friend.", q: "___ tired, he went to bed early.", options: ["Feeling", "Feel to", "Felt yesterday he", "Feels"], answer: "Feeling", why: "Klausa ringkas memakai verb-ing: Feeling tired..." },
    { title: "Cleft sentence", explain: "Penekanan: It was Budi who helped me. \"What I need is rest\" = yang saya butuhkan adalah istirahat. \"Which\" dipakai untuk memilih dari pilihan yang jelas.", q: "___ I need is a good rest.", options: ["What", "Which", "That", "It"], answer: "What", why: "What I need is... menekankan kebutuhan." },
    { title: "Modal deduction", explain: "Kesimpulan pasti: must be. Mustahil: can't be. Mungkin: might be.", q: "He has worked all day. He ___ be exhausted.", options: ["must", "can't to", "must to", "should yesterday"], answer: "must", why: "Kesimpulan sangat pasti: must be exhausted." },
    { title: "Reported question sopan", explain: "Could you tell me where the station is? Urutan kalimat biasa setelahnya.", q: "Could you tell me where the station ___?", options: ["is", "is it", "does be", "be"], answer: "is", why: "Pertanyaan tidak langsung: where the station is." },
    { title: "Future perfect", explain: "Akan sudah selesai pada waktu tertentu: By June, I will have finished.", q: "By next year, we ___ this course.", options: ["will have finished", "will finish yesterday", "finish will", "finished will"], answer: "will have finished", why: "Selesai sebelum titik masa depan: will have finished." },
    { title: "Subjunctive formal", explain: "Usulan formal: I suggest that he study daily. Verb dasar tanpa -s.", q: "The teacher suggested that every student ___ daily.", options: ["practise", "practises to", "practised yesterday", "practising to"], answer: "practise", why: "Setelah suggested that memakai verb dasar." },
  ],
  C1: [
    { title: "Hedging akademik", explain: "Bahasa akademik hati-hati: suggests, tends to, may indicate. Tidak mengklaim berlebihan.", q: "The data ___ that practice improves fluency.", options: ["suggest", "prove absolutely", "must proves", "suggests to"], answer: "suggest", why: "Data jamak + suggest; hedging tidak mengklaim mutlak." },
    { title: "Nominalisasi", explain: "Mengubah verb jadi kata benda membuat tulisan formal: decide -> decision.", q: "The ___ to expand was unanimous.", options: ["decision", "decide", "deciding to", "decidedly"], answer: "decision", why: "Setelah the butuh kata benda: decision." },
    { title: "Concession: granted", explain: "Mengakui lawan argumen: Granted, cost matters; nevertheless, quality wins.", q: "___, the plan is expensive; nevertheless, it is necessary.", options: ["Granted", "Because of", "Unless of", "Despite of"], answer: "Granted", why: "Granted mengakui poin lawan sebelum membantah." },
    { title: "Parallel structure", explain: "Struktur sejajar: reading, writing, and speaking. Bentuknya harus sama.", q: "She enjoys reading, writing, and ___.", options: ["speaking", "to speaks", "spoke", "speak yesterday"], answer: "speaking", why: "Sejajar dengan reading/writing: speaking." },
    { title: "Ellipsis formal", explain: "Penghilangan kata yang jelas: If possible, send it today.", q: "If ___, please reply by Friday.", options: ["possible", "it possible is", "possibly is", "possible is it"], answer: "possible", why: "If possible adalah bentuk ringkas baku." },
    { title: "Register shift", explain: "Formal: purchase, assist, approximately. Santai: buy, help, about.", q: "In a formal report, 'buy' becomes ___.", options: ["purchase", "grab", "get stuff", "pick up cheap"], answer: "purchase", why: "Purchase adalah padanan formal buy." },
    { title: "Discourse marker: in contrast", explain: "Penanda pertentangan antarparagraf: In contrast, rural areas lag behind.", q: "Cities grew fast. ___, villages lost young workers.", options: ["In contrast", "For example same", "As a result same", "In addition same"], answer: "In contrast", why: "Dua keadaan berlawanan: in contrast." },
    { title: "Emphasis: do", explain: "Do menekankan verb: I do appreciate your help.", q: "I ___ appreciate your patience.", options: ["do", "does", "am do", "doing"], answer: "do", why: "Do + verb 1 memberi penekanan tulus." },
  ],
};

const LEVEL_FOCUS: Record<BankLevel, [string, string]> = {
  A1: ["Kata Pertama", "Kalimat Sederhana"],
  A2: ["Cerita & Rencana", "Tanya & Jawab"],
  B1: ["Pengalaman & Opini", "Cerita Lebih Panjang"],
  B2: ["Diskusi & Alasan", "Bahasa Natural"],
  C1: ["Nuansa Mahir", "Argumen & Gaya"],
};

const stripEnd = (s: string) => s.replace(/[.!?]+$/, "");

/** Kosakata pelajaran: unik arti & kata, minimal 6, urutan dipertahankan. */
function vocabList(words: BankWord[], pad: BankWord[]): Vocab[] {
  const out: Vocab[] = [];
  const seenEn = new Set<string>();
  const seenId = new Set<string>();
  for (const w of [...words, ...pad]) {
    const en = w.en.toLowerCase();
    const id = w.id.toLowerCase();
    if (seenEn.has(en) || seenId.has(id)) continue;
    seenEn.add(en);
    seenId.add(id);
    out.push({ en: w.en, id: w.id });
    if (out.length >= 7) break;
  }
  return out;
}

function bankUnit(
  themeIdx: number,
  level: BankLevel,
  part: 0 | 1,
): Unit {
  const theme = BANK_THEMES[themeIdx] as (typeof BANK_THEMES)[number];
  const words = bankWords(level, theme.id);
  const partWords = words.slice(part * 6, part * 6 + 6);
  const levelIdx = BANK_LEVELS.indexOf(level);
  // Pengulangan berjarak: kata level sebelumnya tema yang sama kembali lagi.
  const reviewWords = levelIdx > 0
    ? bankWords(BANK_LEVELS[levelIdx - 1] as BankLevel, theme.id).slice(part * 3, part * 3 + 3)
    : part === 1
      ? words.slice(0, 3)
      : bankWords("A1", "keluarga").slice(0, 3);
  const patterns = GRAMMAR_PATTERNS[level];
  const dialogueIdx = level === "B2" ? 2 : level === "B1" ? 1 : 0;
  // A2 punya dialognya sendiri (kemarin & rencana); dulu A2 mengulang
  // dialog A1 yang sama persis sehingga percakapan tidak naik tingkat.
  const dialogue = (level === "A2"
    ? BANK_A2_DIALOGUES[theme.id]?.[part] ?? theme.dialogues[0]
    : part === 1
      ? BANK_EXTRA_DIALOGUES[theme.id]?.[dialogueIdx] ?? theme.dialogues[dialogueIdx]
      : theme.dialogues[dialogueIdx]) as (typeof theme.dialogues)[number];

  const makeLesson = (n: 0 | 1 | 2): Lesson => {
    // Pola maju satu tiap pelajaran mengikuti jalur: pola baru tiap
    // pelajaran, lalu pola yang sama kembali sesudah 16 pelajaran
    // sebagai pengulangan berjarak. Dulu (themeIdx*2+part+n) soal
    // grammar yang sama muncul tiga kali dalam empat pelajaran.
    const pattern = patterns[(themeIdx * 6 + part * 3 + n) % patterns.length] as GrammarPattern;
    const focusWords = n === 0
      ? partWords
      : n === 1
        ? [...partWords.slice(2), ...reviewWords]
        : [...partWords.slice(4), ...reviewWords, ...partWords.slice(0, 2)];
    const exampleWords = n === 0
      ? partWords.slice(0, 3)
      : n === 1
        ? partWords.slice(3, 6)
        : [partWords[5], partWords[0], reviewWords[0] ?? partWords[1]].filter(
            (w): w is BankWord => Boolean(w),
          );
    // Kalimat latihan sengaja beda dari contoh di atasnya, agar target
    // soal dalam satu sesi tidak berulang (kolam kalimat cukup besar).
    const sentenceWords = (n === 0
      ? [partWords[3], partWords[4], partWords[5], reviewWords[0] ?? partWords[0]]
      : n === 1
        ? [partWords[0], partWords[1], partWords[2], reviewWords[1] ?? partWords[3]]
        : [partWords[1], partWords[2], partWords[3], partWords[4]]
    ).filter((w): w is BankWord => Boolean(w));
    const titles = ["Kenali Kata", "Pakai dalam Kalimat", "Ngobrol & Ingat Lagi"];
    const goals = [
      `Mengenal kata tema ${theme.title} level ${level} dan artinya`,
      `Memakai kata ${theme.title.toLowerCase()} dalam kalimat nyata`,
      `Mengulang kata lama dan baru sampai nempel, tema ${theme.title.toLowerCase()}`,
    ];
    const lesson: Lesson = {
      id: `b-${theme.id}-${level.toLowerCase()}-${part + 1}l${n + 1}`,
      title: `${theme.title} ${level}-${part + 1} · ${titles[n]}`,
      goal: goals[n] as string,
      explain:
        `${pattern.explain} Di pelajaran ini kamu belajar kata tema ${theme.title} ` +
        `(${partWords.map((w) => w.en).join(", ")}). ` +
        (n === 0
          ? "Dengarkan bunyinya, baca contohnya, lalu tirukan keras-keras. " +
            (level === "A1"
              ? "Target A1: kenal kata dan berani mengucapkannya."
              : level === "A2"
                ? "Target A2: pakai kata ini untuk cerita kemarin dan rencana besok."
                : level === "B1"
                  ? "Target B1: pakai kata ini untuk pengalaman dan pendapatmu sendiri."
                  : "Target B2: pakai kata ini dalam diskusi dengan alasan yang jelas.")
          : "Kata dari pelajaran dan level sebelumnya diulang lagi di sini dengan kalimat berbeda, supaya ingatanmu kuat. Tidak apa-apa kalau belum hafal; pengulangan memang caranya. " +
            (level === "A1"
              ? "Ucapkan tiap contoh sekali lagi sebelum latihan."
              : level === "A2"
                ? "Coba ubah satu contoh jadi cerita kemarin (verb 2)."
                : level === "B1"
                  ? "Coba tambahkan alasanmu sendiri dengan because."
                  : "Coba buat kalimat pendapat dengan although atau despite.")),
      examples: exampleWords.map((w) => ({
        en: w.example,
        id: w.exampleId,
        // Di A1 cukup arti dan bentuk sekarang: verb 2/3 baru
        // diajarkan di unit Kemarin & Masa Lalu (A2), jadi catatan
        // A1 tidak melompat ke bentuk yang belum dikenal.
        note: w.v2 && level !== "A1"
          ? `"${w.en}" = ${w.id}. Verb 1 ${w.en} (sekarang), verb 2 ${w.v2} (kemarin), verb 3 ${w.v3} (sudah, setelah have/has).`
          : `"${w.en}" artinya ${w.id}.`,
      })),
      vocab: vocabList(focusWords, [...partWords, ...reviewWords, ...words]),
      sentences: sentenceWords.map((w) => ({
        en: stripEnd(w.example),
        id: stripEnd(w.exampleId),
      })),
      grammar: {
        q: pattern.q,
        options: pattern.options,
        answer: pattern.answer,
        why: pattern.why,
      },
    };
    if (n === 1) {
      lesson.dialogue = {
        line: dialogue.line,
        speaker: theme.speaker,
        options: [dialogue.answer, ...dialogue.wrong],
        answer: dialogue.answer,
        why: dialogue.why,
      };
    }
    if (n === 2) {
      const textWords = [partWords[0], partWords[2], partWords[4]].filter(
        (w): w is BankWord => Boolean(w),
      );
      const text = textWords.map((w) => w.example).join(" ");
      const focus = partWords[2] as BankWord;
      const kind = (themeIdx + part + levelIdx) % 3;
      // Pertanyaan bacaan dalam bahasa Indonesia (pemula absolut belum
      // tentu paham "Which word is in the text?") dan pengecoh hanya
      // kata/kalimat yang SUDAH diajarkan di unit ini — dulu pengecohnya
      // kata tema lain yang belum pernah muncul, jadi soalnya menebak
      // kata asing, bukan membaca.
      const inText = new Set(textWords.map((w) => w.en.toLowerCase()));
      const taughtOther = [...partWords, ...reviewWords].filter(
        (w) => !inText.has(w.en.toLowerCase()),
      );
      if (kind === 0) {
        const distractors = taughtOther.map((w) => w.en).slice(0, 3);
        lesson.reading = {
          text,
          q: "Kata mana yang ada di teks di atas?",
          options: [focus.en, ...distractors],
          answer: focus.en,
        };
      } else if (kind === 1) {
        const distractors = taughtOther
          .map((w) => w.id)
          .filter((id) => id.toLowerCase() !== focus.id.toLowerCase())
          .slice(0, 3);
        lesson.reading = {
          text,
          q: `Di teks itu, apa arti "${focus.en}"?`,
          options: [focus.id, ...distractors],
          answer: focus.id,
        };
      } else {
        const distractors = taughtOther
          .map((w) => w.example)
          .filter((e) => e !== focus.example)
          .slice(0, 3);
        lesson.reading = {
          text,
          q: "Kalimat mana yang benar sesuai teks di atas?",
          options: [focus.example, ...distractors],
          answer: focus.example,
        };
      }
    }
    return lesson;
  };

  return {
    id: `b-${theme.id}-${level.toLowerCase()}-${part + 1}`,
    cefr: level,
    title: `${theme.title} ${level} — ${LEVEL_FOCUS[level][part]}`,
    desc: `Kata ${theme.title.toLowerCase()} level ${level}: ${partWords.slice(0, 3).map((w) => w.en).join(", ")} dan kawan-kawan, plus pengulangan kata lama.`,
    color: theme.color,
    dark: theme.dark,
    icon: theme.icon,
    lessons: [makeLesson(0), makeLesson(1), makeLesson(2)],
  };
}

for (const level of BANK_LEVELS.filter((l) => l !== "C1")) {
  BANK_THEMES.forEach((_theme, themeIdx) => {
    UNITS.push(bankUnit(themeIdx, level, 0), bankUnit(themeIdx, level, 1));
  });
}

// Alfabet & bunyi adalah fondasi: unit Suara & Alfabet (u15) ditaruh
// tepat setelah unit pertama, bukan terkubur di tengah A1. Progres lama
// aman: pelajaran selesai tetap selesai, dan isUnlocked tidak mengunci
// ulang titik yang sudah dilewati pengguna.
{
  const alphaIdx = UNITS.findIndex((u) => u.id === "u15");
  const firstIdx = UNITS.findIndex((u) => u.id === "u1");
  if (alphaIdx > firstIdx + 1) {
    const [alpha] = UNITS.splice(alphaIdx, 1);
    if (alpha) UNITS.splice(firstIdx + 1, 0, alpha);
  }
}

// Jaga urutan jalur A1 -> C1 walau paket ditambah di posisi mana pun.
// Pengurutan stabil: urutan unit lama di dalam level yang sama tidak berubah,
// jadi progres dan pembukaan level pengguna lama tetap utuh.
const CEFR_RANK: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
UNITS.sort((a, b) => (CEFR_RANK[a.cefr] ?? 9) - (CEFR_RANK[b.cefr] ?? 9));

// Unit Argumen & Akademik (u14) ditutup pelajaran "Ujian Akhir: Mahir!",
// jadi unit itu harus jadi unit TERAKHIR seluruh jalur. Dulu unit C1
// yang ditambahkan belakangan (u19-u23) berada sesudah ujian akhir,
// sehingga alurnya terbalik. Id pelajaran tidak berubah dan isUnlocked
// tidak pernah mengunci ulang progres yang sudah selesai.
{
  const finalIdx = UNITS.findIndex((u) => u.id === "u14");
  if (finalIdx >= 0 && finalIdx !== UNITS.length - 1) {
    const [finalUnit] = UNITS.splice(finalIdx, 1);
    if (finalUnit) UNITS.push(finalUnit);
  }
}


// r62 temuan vision: pelajaran bank yang masuk Tahap 1 harus
// mengajarkan tema yang dijanjikan judulnya, dengan kata pendukung
// berati. Id pelajaran tidak berubah, progres lama tetap utuh.
{
  const patchLesson = (id: string, patch: Partial<Lesson>) => {
    for (const unit of UNITS) {
      const lesson = unit.lessons.find((l) => l.id === id);
      if (lesson) Object.assign(lesson, patch);
    }
  };
  patchLesson("b-kerja-a1-2l1", {
    title: "Kerja A1-2 · Kenali Kata",
    goal: "Mengenal kata tema Kerja dan artinya",
    explain: "Kata tema Kerja: earn = menghasilkan uang, busy = sibuk (kata sifat, bukan kata kerja), help = membantu, start = mulai, finish = selesai, job = pekerjaan (kata benda, bukan kata kerja), work = bekerja/pekerjaan. Contohnya hanya memakai kata yang sudah diajarkan: \"I earn money from my work\" = saya menghasilkan uang dari pekerjaan saya.",
    examples: ex([
      ["I earn money from my work.", "Saya menghasilkan uang dari pekerjaan saya.", "\"Earn\" = menghasilkan uang; \"money\" = uang; \"work\" = pekerjaan."],
      ["I am busy this morning.", "Saya sibuk pagi ini.", "\"Busy\" kata sifat: sibuk."],
      ["This is my job.", "Ini pekerjaan saya.", "\"Job\" kata benda: pekerjaan."],
    ]),
    sentences: v([
      ["Work starts at eight", "Kerja mulai jam delapan"],
      ["I finish work at five", "Saya selesai kerja jam lima"],
      ["Can you help me please", "Bisakah kamu membantu saya"],
      ["I work every day", "Saya bekerja setiap hari"],
    ]),
  });
  patchLesson("b-waktu-a1-1l1", {
    title: "Cuaca & Waktu A1-1 · Kenali Kata",
    goal: "Mengenal cuaca dan waktu: rain, sun, cloud, wind, hot, cold",
    explain: "Cuaca dulu: rain = hujan, sun = matahari, cloud = awan, wind = angin, hot = panas, cold = dingin. Waktu: morning = pagi, afternoon = siang/sore, evening = sore/malam awal, night = malam, today = hari ini, tomorrow = besok. Polanya: \"It is hot\" = cuacanya panas; \"It is cold\" = cuacanya dingin; \"The sun is hot\" = mataharinya panas.",
    vocab: v([
      ["rain", "hujan"], ["sun", "matahari"], ["cloud", "awan"], ["wind", "angin"],
      ["hot", "panas"], ["cold", "dingin"], ["morning", "pagi"],
      ["afternoon", "siang / sore"], ["evening", "sore / malam awal"],
      ["night", "malam"], ["today", "hari ini"], ["tomorrow", "besok"],
    ]),
    examples: ex([
      ["The sun is hot today.", "Matahari panas hari ini.", "\"Sun\" = matahari; \"hot\" = panas."],
      ["The cloud is big and the wind is cold.", "Awannya besar dan anginnya dingin.", "\"Cloud\" = awan; \"wind\" = angin; \"cold\" = dingin."],
      ["Rain in the morning, the sun in the afternoon.", "Hujan di pagi hari, matahari di sore hari.", "\"Rain\" = hujan; \"morning\" = pagi; \"afternoon\" = siang/sore."],
    ]),
    sentences: v([
      ["It is hot today", "Cuacanya panas hari ini"],
      ["The wind is cold at night", "Anginnya dingin di malam hari"],
      ["I like the sun in the morning", "Saya suka matahari di pagi hari"],
      ["See you tomorrow evening", "Sampai jumpa besok sore"],
    ]),
  });
  // r69 temuan vision r68: pelajaran Kesehatan isinya how many/
  // much soal murid dan uang, bukan kesehatan — judul dan isi
  // harus sesuai. Pola how many/much tetap diajarkan di titik
  // jalur yang sama, tetapi seluruhnya dalam konteks kesehatan:
  // gelas air, tidur, obat, dan badan yang sehat.
  patchLesson("b-kesehatan-a1-2l1", {
    title: "Kesehatan A1-2 · Kenali Kata",
    goal: "Mengenal kata kesehatan: doctor, medicine, sleep, strong, healthy, pain",
    explain: "Kata tema Kesehatan: doctor = dokter, medicine = obat, sleep = tidur, strong = kuat, healthy = sehat, pain = nyeri/rasa sakit. Ulangi juga body = tubuh, head = kepala, hand = tangan, sick = sakit. Untuk bertanya jumlah dalam kesehatan: How many glasses of water do you drink? = berapa gelas air yang kamu minum? (glasses bisa dihitung, jadi how many). How much sleep do you need? = berapa banyak tidur yang kamu butuhkan? (sleep dan water tidak dihitung satu-satu, jadi how much).",
    // Kosakata/contoh/kalimat dipertahankan persis hasil bank
    // (sudah tema kesehatan) supaya kolam kata checkpoint dan
    // hitungan kata diajarkan tidak bergeser.
    vocab: v([
      ["doctor", "dokter"], ["medicine", "obat"], ["sleep", "tidur"],
      ["strong", "kuat"], ["healthy", "sehat"], ["pain", "nyeri / rasa sakit"],
      ["body", "tubuh / badan"],
    ]),
    examples: ex([
      ["See a doctor if the fever continues.", "Pergi ke dokter kalau demam berlanjut.", "\"doctor\" artinya dokter."],
      ["Take this medicine after meals.", "Minum obat ini setelah makan.", "\"medicine\" artinya obat."],
      ["Children need enough sleep.", "Anak butuh tidur yang cukup.", "\"sleep\" artinya tidur."],
    ]),
    sentences: v([
      ["He is strong from farm work", "Dia kuat karena kerja di sawah"],
      ["Healthy food gives you energy", "Makanan sehat memberimu tenaga"],
      ["I feel pain in my back", "Saya merasa nyeri di punggung"],
      ["Exercise keeps your body strong", "Olahraga membuat tubuhmu kuat"],
    ]),
    grammar: {
      q: "How ___ glasses of water do you drink every day?",
      options: ["many", "much", "is", "do"],
      answer: "many",
      why: "Glasses bisa dihitung satu-satu, jadi how many. Untuk airnya sendiri: how much water.",
    },
  });
}

export type FlatLesson = Lesson & { unit: Unit; index: number };

export const ALL_LESSONS: FlatLesson[] = UNITS.flatMap((unit) =>
  unit.lessons.map((lesson) => ({ ...lesson, unit, index: 0 })),
);
ALL_LESSONS.forEach((l, i) => { l.index = i; });

export const lessonById = (id: string): FlatLesson | undefined =>
  ALL_LESSONS.find((l) => l.id === id);

export const TOTAL_VOCAB = new Set(
  ALL_LESSONS.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())),
).size;

// ============================ JALUR GURU (r17) ============================
// Audit metode 2026-12-21: peta 357 pelajaran memaksa pemula melewati
// 96 unit bank yang kata sama diulang tiga pelajaran berturut-turut
// (Kenali/Pakai/Ngobrol) sebelum pola bicara berikutnya. Itu rasa
// "banyak level", bukan cepat bisa bicara.
//
// Metode terpilih: pola kalimat inti + kata berfrekuensi tinggi dalam
// bongkahan kalimat (chunking), dengar-tirukan (shadowing), bicara sejak
// pelajaran pertama, mengingat aktif tanpa pilihan, pengulangan
// berjarak SRS, koreksi kesalahan khas penutur Indonesia, lalu
// percakapan nyata bertahap. Verb 2 baru masuk saat cerita kemarin
// (A2), verb 3 saat pengalaman have+verb3 (B1) — bukan hafalan tabel
// di hari pertama.
//
// Jalur utama di bawah hanya pelajaran yang membuka kemampuan baru.
// Sisa peta TIDAK dihapus: tetap perpustakaan latihan opsional di menu
// Belajar dan baru ditawarkan tombol utama sesudah jalur guru tuntas.
export const CORE_PATH_IDS: string[] = [
  // Tahap 1 — Berani bicara (A1): diri, makan, rutinitas, hidup sehari-hari
  "u1l1", "u1l2", "u1l3", "u3l1", "u3l2", "u3l3", "u4l1", "u4l3",
  "u2l1", "u2l3", "b-sekolah-a1-2l1", "b-kerja-a1-2l1", "b-uang-a1-1l1",
  "b-perjalanan-a1-2l1", "b-kesehatan-a1-2l1", "b-waktu-a1-1l1",
  "b-hobi-a1-2l1", "b-teknologi-a1-2l1", "u4l2", "u15l2",
  // Tahap 2 — Cerita & rencana (A2): kemarin, besok, bisa/harus, kota
  "u5l1", "u5l2", "u5l3", "u6l1", "u6l2", "u6l3", "u7l1", "u7l2", "u7l3",
  "u16l1", "u16l2", "u16l3", "b-sekolah-a2-2l1", "b-kerja-a2-1l1",
  "b-uang-a2-1l1", "b-kesehatan-a2-1l1", "b-waktu-a2-2l1",
  "b-perasaan-a2-1l1", "b-makanan-a2-1l1", "b-teknologi-a2-2l1",
  // Tahap 3 — Ngobrol sungguhan (B1): pengalaman, opini+alasan, cerita
  "u8l1", "u8l2", "u8l3", "u9l1", "u9l2", "u9l3", "u10l1", "u10l2", "u10l3",
  "u17l1", "u17l2", "u17l3", "b-sekolah-b1-1l1", "b-kerja-b1-1l1",
  "b-uang-b1-1l1", "b-perjalanan-b1-1l1", "b-perasaan-b1-2l1",
  "b-teknologi-b1-1l1",
  // Tahap 4 — Lancar & tepat (B2): pengandaian, kerja, presentasi
  "u11l1", "u11l2", "u11l3", "u12l1", "u12l2", "u12l3",
  "u18l1", "u18l2", "u18l3", "b-sekolah-b2-2l1", "b-kerja-b2-2l1",
  "b-uang-b2-2l1", "b-perasaan-b2-2l1",
  // Tahap 5 — Master di aplikasi ini (C1 pengenalan): diskusi & argumen
  "u20l1", "u20l2", "u20l3", "u13l1", "u13l3", "u21l2", "u21l3",
  "u22l1", "u14l1", "u14l3",
];

export const CORE_PATH: FlatLesson[] = CORE_PATH_IDS
  .map((id) => lessonById(id))
  .filter((l): l is FlatLesson => Boolean(l));

export function coreStageOf(lessonId: string): string {
  const i = CORE_PATH_IDS.indexOf(lessonId);
  if (i < 0) return "Perpustakaan latihan";
  if (i < 20) return "Tahap 1 · Berani bicara";
  if (i < 40) return "Tahap 2 · Cerita & rencana";
  if (i < 58) return "Tahap 3 · Ngobrol sungguhan";
  if (i < 71) return "Tahap 4 · Lancar & tepat";
  return "Tahap 5 · Master";
}

/**
 * Langkah guru di antara pelajaran. Video hanya yang pendek dan
 * langsung mempercepat langkah berikutnya; bicara adalah gerbang tiap
 * gugus materi, bukan menu yang harus dicari sendiri. `atLessonId`
 * berarti langkah ini jalan tepat sebelum pelajaran itu.
 */
export type TeacherCheckpoint = {
  id: string;
  kind: "video" | "speaking" | "ulangan" | "evaluasi" | "kata" | "writing";
  /** Checkpoint kata frekuensi: level CEFR kata bank yang diajarkan. */
  level?: string;
  /** Checkpoint Kata Paling Sering (r35): indeks kelompok 8 kata
   *  gelombang frekuensi yang diajarkan, berurutan dari kata paling
   *  berguna. Tanpa field ini checkpoint kata memakai kolam bank lama. */
  freqIndex?: number;
  /** Checkpoint Writing Studio (r39): id tugas menulis bebas. */
  writingId?: string;
  /** r81 temuan vision r80: SEMUA checkpoint kata (320) kini
   *  membawa judul ceritanya (r80 baru 8 terdekat, sisanya label
   *  nomor generik). Judul sama persis titleId cerita di
   *  vocabstories.ts; tes r81 menjaganya tidak meleset.
   *  r80: judul cerita checkpoint kata, supaya
   *  label di Beranda/Peta menyebut cerita yang dikerjakan, bukan
   *  hanya nomor generik seperti label tes. Cerita lengkapnya
   *  tetap lazy di vocabstories.ts; ini hanya judul tampilnya. */
  ceritaJudul?: string;
  atLessonId: string;
  title: string;
  desc: string;
  videoId?: string;
  minutes: number;
  /** Ulangan/evaluasi: rentang pelajaran inti yang diuji,
   *  [indeks awal, indeks akhir tidak termasuk] di CORE_PATH. */
  range?: [number, number];
};

/** Label tampil checkpoint: judul cerita ikut disebut bila ada. */
export function checkpointLabel(cp: TeacherCheckpoint): string {
  return cp.ceritaJudul ? `${cp.title}: ${cp.ceritaJudul}` : cp.title;
}

export const TEACHER_CHECKPOINTS: TeacherCheckpoint[] = [
  // r55 simpul/peta Unit 1 (spesifikasi unit-1-perbaikan-spec.md):
  // urutan sesudah Pelajaran 1-3 adalah Dengar -> Bicara -> Menulis,
  // baru Makan & Minum (u3l1). Ketiga simpul menempel di u3l1 dan
  // urutan array ini yang menjalankannya; id tidak berubah, jadi
  // kemajuan/unlock pengguna lama utuh.
  { id: "video-bbc-kenalan", kind: "video", atLessonId: "u3l1", videoId: "I_tRSrPru94", minutes: 5,
    title: "Dengar penutur asli berkenalan", desc: "Video BBC 2:37 + rangkuman Qori ±2 menit, lalu dengar perkenalan Emma dan pilih nama, kabar, dan tempat tinggalnya." },
  { id: "bicara-kenalan", kind: "speaking", atLessonId: "u3l1", minutes: 3,
    title: "Bicara: perkenalkan dirimu", desc: "Contoh Qori dulu, lalu ucapkan namamu, kabarmu, dan asalmu sendiri." },
  { id: "video-rutinitas", kind: "video", atLessonId: "u4l3", videoId: "bq6GBbh3uhU", minutes: 5,
    title: "Dengar rutinitas penutur asli", desc: "Video BBC 5 menit tentang kegiatan dan sarapan, persis materi barumu." },
  { id: "bicara-hariku", kind: "speaking", atLessonId: "u2l1", minutes: 3,
    title: "Bicara: ceritakan harimu", desc: "Makan, kerja, dan yang sedang kamu lakukan — tanpa membaca pilihan." },
  { id: "video-th", kind: "video", atLessonId: "u15l2", videoId: "GpSvNpoq_js", minutes: 5,
    title: "Bunyi th", desc: "Video 2:55 + rangkuman Qori ±2 menit. Bunyi yang tidak ada di bahasa Indonesia, dijelaskan bahasa Indonesia." },
  { id: "bicara-a1", kind: "speaking", atLessonId: "u5l1", minutes: 4,
    title: "Bicara: hidupku sehari-hari", desc: "Gerbang A1. Kalau ini lancar, kamu siap cerita kemarin." },
  // r62: pelajaran Verb 2 (Penjelasan/Rumus/Cerita) dulu, video
  // sesudahnya sebagai penguat — bukan melompat ke verb 3/modal.
  { id: "video-verb", kind: "video", atLessonId: "u5l2", videoId: "fN0K-wrGIlk", minutes: 9,
    title: "Verb 1, 2, 3 tanpa mumet", desc: "Video 6:16 Belajar sama Bule + rangkuman Qori ±2 menit, penguat sesudah pelajaran Verb 2." },
  { id: "video-masa-depan", kind: "video", atLessonId: "u6l1", videoId: "jcAX1RtKq3U", minutes: 7,
    title: "Dengar will, going to, might", desc: "Video BBC 6 menit tentang masa depan, tepat sebelum rencana besokmu." },
  { id: "bicara-kemarin", kind: "speaking", atLessonId: "u6l1", minutes: 4,
    title: "Bicara: ceritakan kemarin", desc: "Verb 2 dipakai bicara, bukan dihafal dari tabel." },
  { id: "video-perjalanan", kind: "video", atLessonId: "u16l1", videoId: "JgB6-RWnV9M", minutes: 6,
    title: "Dengar cerita perjalanan", desc: "Video BBC 5 menit: naik apa, berapa lama, persis materi kendaraanmu." },
  { id: "bicara-rencana", kind: "speaking", atLessonId: "u7l1", minutes: 4,
    title: "Bicara: rencanaku", desc: "Besok, bisa, harus, dan sebaiknya dalam kalimatmu sendiri." },
  { id: "video-pengalaman", kind: "video", atLessonId: "u8l1", videoId: "o-GWYDA4IQY", minutes: 7,
    title: "Pernahkah kamu? Dengar BBC", desc: "Video BBC 6 menit: have you ever dan never, pintu masuk pengalaman B1." },
  { id: "bicara-a2", kind: "speaking", atLessonId: "u8l1", minutes: 5,
    title: "Bicara: di kota & perjalanan", desc: "Gerbang A2: tanya arah, belanja, dan menginap." },
  { id: "video-opini", kind: "video", atLessonId: "u9l1", videoId: "jLFz5rzzEJE", minutes: 6,
    title: "Pendapat berbeda, tetap sopan", desc: "Video British Council B1: setuju dan tidak setuju dengan alasan." },
  { id: "bicara-pengalaman", kind: "speaking", atLessonId: "u9l1", minutes: 5,
    title: "Bicara: pengalaman hidupku", desc: "Pernah dan sudah, dengan have + verb 3." },
  { id: "video-cerita", kind: "video", atLessonId: "u17l3", videoId: "uTB5I8V9Eog", minutes: 7,
    title: "Latar cerita bertemu kejadian", desc: "Video BBC 6 menit: was cooking when the phone rang, kunci cerita hidup." },
  { id: "bicara-opini", kind: "speaking", atLessonId: "u10l1", minutes: 5,
    title: "Bicara: pendapat + alasanku", desc: "Menurut saya… karena… tetapi… jadi…" },
  { id: "video-seandainya", kind: "video", atLessonId: "u11l1", videoId: "0bHeJbPkAHA", minutes: 4,
    title: "Seandainya… dengar Georgie", desc: "Video BBC 3 menit: second conditional dan If I were you." },
  { id: "bicara-b1", kind: "speaking", atLessonId: "u11l1", minutes: 6,
    title: "Bicara: cerita utuh", desc: "Gerbang B1: awal, tengah, akhir tanpa berhenti lama." },
  { id: "video-email", kind: "video", atLessonId: "u12l2", videoId: "aO3Det4ir8U", minutes: 5,
    title: "Email kerja yang dipercaya", desc: "Video BBC 4 menit: kenapa bahasa chat merusak email kerjamu." },
  { id: "video-presentasi", kind: "video", atLessonId: "u18l1", videoId: "1afHeCHquf0", minutes: 5,
    title: "Membuka presentasi seperti Anna", desc: "Video BBC 4 menit: sapa, peta jalan, tetap tenang saat terganggu." },
  { id: "bicara-kerja", kind: "speaking", atLessonId: "u18l1", minutes: 6,
    title: "Bicara: kerja & teknologi", desc: "Kalimat tempat kerja yang sopan dan jelas." },
  { id: "video-diskusi", kind: "video", atLessonId: "u20l1", videoId: "oeoQU26Lx0A", minutes: 7,
    title: "Tidak setuju tanpa merusak", desc: "Video BBC 6 menit kecepatan asli: diskusi sehat level C1." },
  { id: "bicara-b2", kind: "speaking", atLessonId: "u20l1", minutes: 6,
    title: "Bicara: presentasi mini", desc: "Gerbang B2: buka, jelaskan, tutup." },
  { id: "video-phrasal", kind: "video", atLessonId: "u13l1", videoId: "KMoepo9Uxv4", minutes: 5,
    title: "Phrasal verb: santai atau resmi?", desc: "Video BBC 4 menit: put off vs postpone, nuansa nada C1." },
  { id: "video-media", kind: "video", atLessonId: "u22l1", videoId: "69o1qyxZBuw", minutes: 7,
    title: "Cek fakta seperti BBC", desc: "Video BBC 6 menit: misinformasi, bukti, dan cara menanggapinya." },
  { id: "bicara-master", kind: "speaking", atLessonId: "u14l3", minutes: 8,
    title: "Bicara: diskusi & argumen", desc: "Latihan terakhir sebelum ujian akhir jalur guru." },
  // ---- Ulangan gugus (r18) & Ujian Tahap (r51) ----
  // Bukan ujian unit yang harus dicari di menu: datang sendiri di satu
  // pintu. Ulangan tiap 4-5 pelajaran inti (8 soal tanpa pilihan,
  // langsung dibahas). Ujian Tahap di perbatasan tiap tahap adalah
  // GERBANG ganti tahap (permintaan pengguna 23 Des 2026): 14 soal
  // campuran kata, pola, dengar, baca, tulis, ucap dari tahap itu,
  // hasil + pembahasan di akhir, lulus 70 membuka tahap berikutnya.
  // Belum lulus dapat ulasan terarah dan boleh coba lagi tanpa
  // hukuman; yang salah masuk SRS. Progres lama yang sudah melewati
  // gerbang tidak ditagih mundur (lihat pendingStageExam di game.ts).
  // atLessonId = pelajaran inti berikutnya sesudah rentang yang diuji.
  { id: "ulangan-1a", kind: "ulangan", atLessonId: "u3l3", range: [0, 5], minutes: 4,
    title: "Ulangan: kenalan & makan", desc: "8 soal tanpa pilihan dari 5 pelajaran pertamamu. Ini bukti ingatan, bukan tebakan." },
  { id: "ulangan-1b", kind: "ulangan", atLessonId: "b-sekolah-a1-2l1", range: [5, 10], minutes: 4,
    title: "Ulangan: warung, hariku, keluarga", desc: "8 soal tanpa pilihan, termasuk rumus sedang dan sifat sebelum benda." },
  { id: "ulangan-1c", kind: "ulangan", atLessonId: "b-waktu-a1-1l1", range: [10, 15], minutes: 4,
    title: "Ulangan: sekolah, kerja, uang", desc: "8 soal tanpa pilihan dari kata dan kalimat gugus ini." },
  { id: "evaluasi-1", kind: "evaluasi", atLessonId: "u5l1", range: [0, 20], minutes: 8,
    title: "Ujian Tahap 1 · Berani bicara", desc: "Gerbang ke Tahap 2: 14 soal campuran kata, pola, dengar, baca, tulis, dan ucap dari Tahap 1. Lulus 70 membuka Tahap 2; belum lulus boleh coba lagi, tanpa hukuman." },
  { id: "ulangan-2a", kind: "ulangan", atLessonId: "u6l3", range: [20, 25], minutes: 4,
    title: "Ulangan: kemarin & besok", desc: "8 soal tanpa pilihan: verb 2, did, will, dan going to." },
  { id: "ulangan-2b", kind: "ulangan", atLessonId: "u16l1", range: [25, 29], minutes: 4,
    title: "Ulangan: bisa, kota, harga & perbandingan", desc: "8 soal tanpa pilihan: can/must/should, tanya tempat dan harga, lebih dan paling." },
  { id: "ulangan-2c", kind: "ulangan", atLessonId: "b-waktu-a2-2l1", range: [29, 36], minutes: 5,
    title: "Ulangan: perjalanan & kerja", desc: "8 soal tanpa pilihan dari gugus perjalanan sampai kesehatan." },
  { id: "evaluasi-2", kind: "evaluasi", atLessonId: "u8l1", range: [20, 40], minutes: 8,
    title: "Ujian Tahap 2 · Cerita & rencana", desc: "Gerbang ke Tahap 3: 14 soal campuran kata, pola, dengar, baca, tulis, dan ucap dari Tahap 2. Lulus 70 membuka Tahap 3; belum lulus boleh coba lagi, tanpa hukuman." },
  { id: "ulangan-3a", kind: "ulangan", atLessonId: "u9l3", range: [40, 45], minutes: 5,
    title: "Ulangan: pernah & pendapat", desc: "8 soal tanpa pilihan: have + verb 3, since/for, because." },
  { id: "ulangan-3b", kind: "ulangan", atLessonId: "u17l2", range: [45, 50], minutes: 5,
    title: "Ulangan: rencana, sehat, cerita", desc: "8 soal tanpa pilihan, termasuk kalau nyata." },
  { id: "ulangan-3c", kind: "ulangan", atLessonId: "b-perasaan-b1-2l1", range: [50, 56], minutes: 5,
    title: "Ulangan: kenangan & kata B1", desc: "8 soal tanpa pilihan: used to dan latar cerita." },
  { id: "evaluasi-3", kind: "evaluasi", atLessonId: "u11l1", range: [40, 58], minutes: 9,
    title: "Ujian Tahap 3 · Ngobrol sungguhan", desc: "Gerbang ke Tahap 4: 14 soal campuran kata, pola, dengar, baca, tulis, dan ucap dari Tahap 3. Lulus 70 membuka Tahap 4; belum lulus boleh coba lagi, tanpa hukuman." },
  { id: "ulangan-4a", kind: "ulangan", atLessonId: "u12l3", range: [58, 63], minutes: 5,
    title: "Ulangan: seandainya & kerja", desc: "8 soal tanpa pilihan: would, should have, kata orang." },
  { id: "ulangan-4b", kind: "ulangan", atLessonId: "b-sekolah-b2-2l1", range: [63, 67], minutes: 5,
    title: "Ulangan: pasif & presentasi", desc: "8 soal tanpa pilihan dari gugus presentasi." },
  { id: "evaluasi-4", kind: "evaluasi", atLessonId: "u20l1", range: [58, 71], minutes: 9,
    title: "Ujian Tahap 4 · Lancar & tepat", desc: "Gerbang ke Tahap 5: 14 soal campuran kata, pola, dengar, baca, tulis, dan ucap dari Tahap 4. Lulus 70 membuka Tahap 5; belum lulus boleh coba lagi, tanpa hukuman." },
  { id: "ulangan-5a", kind: "ulangan", atLessonId: "u21l2", range: [71, 76], minutes: 5,
    title: "Ulangan: diskusi & bahasa halus", desc: "8 soal tanpa pilihan: opini hati-hati dan permintaan halus." },
  // Ujian akhir jalan sesudah pelajaran inti terakhir selesai
  // (tidak ada pelajaran berikutnya, jadi atLessonId hanya penanda).
  { id: "evaluasi-5", kind: "evaluasi", atLessonId: "u14l3", range: [71, 81], minutes: 10,
    title: "Ujian Akhir Tahap 5 · Master", desc: "Gerbang ke Tahap 6 Translator: 14 soal campuran kata, pola, dengar, baca, tulis, dan ucap dari Tahap 5. Lulus 70; belum lulus boleh coba lagi, tanpa hukuman." },
  // ---- Kata Paling Sering (r34; nomor label dirapikan r55) ----
  // r55: nomor pada judul Kata Paling Sering/Kata Paling Sering kini
  // urut mengikuti jalur kursus (dulu melompat 1, 5, 6, 7, 8, 2...).
  // Hanya label tampil yang berubah: id, kata, freqIndex, dan
  // kemajuan pengguna tidak berubah.
  // Audit kurikulum 2026-12-22: 81 pelajaran inti hanya mengajarkan
  // 446 kata unik, padahal B1 butuh sekitar 2.750-3.250 kata yang
  // dikenali (Milton). Bank Kata punya 782 kata yang TIDAK pernah
  // ditemui jalur satu pintu. Checkpoint ini mengajarkan 8 kata bank
  // selevel yang belum ada di kosakata inti, tiap gugus pelajaran:
  // dengar + contoh kalimat dulu, lalu tulis dari ingatan, dan kata
  // itu masuk jadwal pengulangan SRS. 16 checkpoint = 128 kata baru
  // di dalam satu pintu, tanpa menu baru dan tanpa mengacak urutan.
  { id: "kata-a1-1", kind: "kata", level: "A1", atLessonId: "u3l3", minutes: 8, ceritaJudul: "Sari Membeli Komputer",
    title: "Kata Paling Sering A1 · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-2", kind: "kata", level: "A1", atLessonId: "b-sekolah-a1-2l1", minutes: 8, ceritaJudul: "Sup untuk Anak Laki-Laki",
    title: "Kata Paling Sering A1 · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-3", kind: "kata", level: "A1", atLessonId: "b-waktu-a1-1l1", minutes: 8, ceritaJudul: "Hari Hujan di Sekolah",
    title: "Kata Paling Sering A1 · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-4", kind: "kata", level: "A1", atLessonId: "u15l2", minutes: 8, ceritaJudul: "Udara Segar di Kantor",
    title: "Kata Paling Sering A1 · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-1", kind: "kata", level: "A2", atLessonId: "u6l3", minutes: 8, ceritaJudul: "Perjalanan Setelah Pernikahan",
    title: "Kata Paling Sering A2 · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-2", kind: "kata", level: "A2", atLessonId: "u16l1", minutes: 8, ceritaJudul: "Karya Wisata Sari",
    title: "Kata Paling Sering A2 · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-3", kind: "kata", level: "A2", atLessonId: "b-waktu-a2-2l1", minutes: 8, ceritaJudul: "Hari Minggu di Rumah",
    title: "Kata Paling Sering A2 · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-4", kind: "kata", level: "A2", atLessonId: "b-teknologi-a2-2l1", minutes: 8, ceritaJudul: "Seminggu yang Tenang",
    title: "Kata Paling Sering A2 · 19", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-1", kind: "kata", level: "B1", atLessonId: "u9l3", minutes: 8, ceritaJudul: "Jalan Bersama Pemandu Lokal",
    title: "Kata Paling Sering B1 · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-2", kind: "kata", level: "B1", atLessonId: "u17l2", minutes: 8, ceritaJudul: "Sebulan yang Sibuk",
    title: "Kata Paling Sering B1 · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-3", kind: "kata", level: "B1", atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Panen dan Kebiasaan",
    title: "Kata Paling Sering B1 · 18", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-4", kind: "kata", level: "B1", atLessonId: "b-teknologi-b1-1l1", minutes: 8, ceritaJudul: "Hujan di Atap",
    title: "Kata Paling Sering B1 · 20", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-1", kind: "kata", level: "B2", atLessonId: "u12l3", minutes: 8, ceritaJudul: "Program Desa",
    title: "Kata Paling Sering B2 · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-2", kind: "kata", level: "B2", atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Uang, Makanan, dan Keluarga",
    title: "Kata Paling Sering B2 · 22", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-1", kind: "kata", level: "C1", atLessonId: "u21l2", minutes: 8, ceritaJudul: "Kesehatan dan Informasi",
    title: "Kata Paling Sering C1 · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-2", kind: "kata", level: "C1", atLessonId: "u14l1", minutes: 8, ceritaJudul: "Pertanyaan di Sekolah yang Berubah",
    title: "Kata Paling Sering C1 · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  // ---- Kata Paling Sering (r35) ----
  // Gelombang berikutnya lubang kosakata: 319 kata paling sering
  // dipakai yang belum ada sama sekali di aplikasi (day, way, thing,
  // world, life, become, show, hear, ...) masuk Bank Kata sebagai
  // tema Kata Paling Sering. 16 checkpoint ini mengajarkan 128 kata
  // pertamanya berurutan di titik gugus yang sama dengan checkpoint
  // kata r34: dengar + cara baca + contoh, tirukan, lalu tulis/
  // ucapkan dari ingatan, dan kata masuk SRS 8 jam -> 90 hari.
  // Sisa 191 kata dulu antre; sejak r43 semuanya diajarkan (lihat
  // gelombang lanjutan di bawah). Checkpoint baru tidak
  // menggeser urutan pelajaran dan tidak menagih progres lama:
  // titik yang sudah lewat tetap terbuka di Peta Kursus.
  { id: "kata-sering-1", kind: "kata", freqIndex: 0, atLessonId: "u6l3", minutes: 8, ceritaJudul: "Satu Hari, Satu Jalan",
    title: "Kata Paling Sering · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-2", kind: "kata", freqIndex: 1, atLessonId: "u5l3", minutes: 8, ceritaJudul: "Kelompok Memecahkan Masalah",
    title: "Kata Paling Sering · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-3", kind: "kata", freqIndex: 2, atLessonId: "u16l2", minutes: 8, ceritaJudul: "Sari Menunggu di Balai Desa",
    title: "Kata Paling Sering · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-4", kind: "kata", freqIndex: 3, atLessonId: "b-kerja-a2-1l1", minutes: 8, ceritaJudul: "Wajah yang Ramah",
    title: "Kata Paling Sering · 17", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-5", kind: "kata", freqIndex: 4, atLessonId: "u6l3", minutes: 8, ceritaJudul: "Pelajaran dari Sejarah",
    title: "Kata Paling Sering · 24", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-6", kind: "kata", freqIndex: 5, atLessonId: "u16l1", minutes: 8, ceritaJudul: "Rian Istirahat di Sisi Jalan",
    title: "Kata Paling Sering · 29", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-7", kind: "kata", freqIndex: 6, atLessonId: "b-waktu-a2-2l1", minutes: 8, ceritaJudul: "Malam di Dekat Sungai",
    title: "Kata Paling Sering · 37", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-8", kind: "kata", freqIndex: 7, atLessonId: "b-teknologi-a2-2l1", minutes: 8, ceritaJudul: "Kota Kecil yang Belajar",
    title: "Kata Paling Sering · 41", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-9", kind: "kata", freqIndex: 8, atLessonId: "u9l3", minutes: 8, ceritaJudul: "Kata-Kata di Pasar",
    title: "Kata Paling Sering · 61", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-10", kind: "kata", freqIndex: 9, atLessonId: "u17l2", minutes: 8, ceritaJudul: "Membangun, Bukan Menyakiti",
    title: "Kata Paling Sering · 82", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-11", kind: "kata", freqIndex: 10, atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Membawa Buku-Buku",
    title: "Kata Paling Sering · 105", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-12", kind: "kata", freqIndex: 11, atLessonId: "b-teknologi-b1-1l1", minutes: 8, ceritaJudul: "Menciptakan, Bukan Memukul",
    title: "Kata Paling Sering · 109", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-13", kind: "kata", freqIndex: 12, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Pagi yang Sehat",
    title: "Kata Paling Sering · 132", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-14", kind: "kata", freqIndex: 13, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Masuk dan Dengarkan",
    title: "Kata Paling Sering · 168", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-15", kind: "kata", freqIndex: 14, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Langkah Kecil",
    title: "Kata Paling Sering · 199", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-16", kind: "kata", freqIndex: 15, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Lembut, Cepat, Indah",
    title: "Kata Paling Sering · 215", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  // ---- Writing Studio (r39) ----
  // Lubang writing bebas: dulu "writing" hanya mengetik terjemahan.
  // Sepuluh gerbang menulis di titik tahap yang materinya sudah
  // diajarkan: contoh+rumus dulu, tulis sendiri, umpan balik,
  // perbaiki, tulis ulang, pola masuk Review Ingatan. Checkpoint
  // baru tidak menggeser urutan pelajaran dan tidak menarik
  // pengguna yang titiknya sudah lewat; tugasnya tetap terbuka di
  // Peta Kursus dan Latihan > Writing Studio (30 tugas A1-C1).
  // r55: simpul menulis dipindah dari sesudah Di Warung (u3l3) ke
  // sebelum Makan & Minum (u3l1), sesudah Dengar dan Bicara Unit 1.
  // Id checkpoint dan id tugas tidak berubah: yang sudah selesai
  // tetap selesai, yang sudah lewat titiknya tetap terbuka di peta
  // dan tidak ditagih mundur.
  { id: "tulis-a1-kalimat", kind: "writing", writingId: "w-a1-1", atLessonId: "u3l1", minutes: 4,
    title: "Menulis: perkenalkan dirimu", desc: "Tiga baris perkenalanmu sendiri: nama, asal, tempat tinggal. Contoh bisa disembunyikan." },
  { id: "tulis-a1-paragraf", kind: "writing", writingId: "w-a1-4", atLessonId: "u5l1", minutes: 8,
    title: "Menulis: hariku", desc: "Satu paragraf urutan harimu: first, then, finally." },
  { id: "tulis-a2-cerita", kind: "writing", writingId: "w-a2-4", atLessonId: "u7l1", minutes: 11,
    title: "Menulis: kemarin yang berkesan", desc: "Cerita kemarin dengan verb 2, dari awal sampai perasaan akhir." },
  { id: "tulis-a2-pendapat", kind: "writing", writingId: "w-a2-5", atLessonId: "u8l1", minutes: 10,
    title: "Menulis: kota atau desa?", desc: "Pendapat dua alasan, satu kekurangan, kesimpulan." },
  { id: "tulis-b1-pendapat", kind: "writing", writingId: "w-b1-4", atLessonId: "u10l1", minutes: 12,
    title: "Menulis: telepon di kelas", desc: "Pendapat, contoh, sisi sebaliknya, kesimpulan." },
  { id: "tulis-b1-esai", kind: "writing", writingId: "w-b1-5", atLessonId: "u11l1", minutes: 15,
    title: "Menulis: esai belajar online", desc: "Esai pendek tiga paragraf: pembuka, isi, kesimpulan." },
  { id: "tulis-b2-email", kind: "writing", writingId: "w-b2-1", atLessonId: "u12l3", minutes: 15,
    title: "Menulis: email lamaran magang", desc: "Email resmi dengan bukti kemampuan dan penutup sopan." },
  { id: "tulis-b2-esai", kind: "writing", writingId: "w-b2-5", atLessonId: "u20l1", minutes: 17,
    title: "Menulis: esai transportasi publik", desc: "Argumen, keberatan, jawaban, rekomendasi." },
  { id: "tulis-c1-pendapat", kind: "writing", writingId: "w-c1-1", atLessonId: "u21l2", minutes: 17,
    title: "Menulis: teknologi dan perhatian", desc: "Pendapat bernuansa, tidak hitam-putih." },
  { id: "tulis-c1-esai", kind: "writing", writingId: "w-c1-2", atLessonId: "u14l1", minutes: 21,
    title: "Menulis: esai pendidikan", desc: "Tesis, bukti, keberatan terkuat, kesimpulan." },
  // ---- Kata Paling Sering gelombang lanjutan (r43) ----
  // Lubang berikutnya ditutup: 191 kata sisa gelombang pertama
  // (+ through penggenapnya) dan 192 kata frekuensi A2 baru,
  // seluruhnya diajarkan berurutan 8 kata per cerita, tersebar
  // satu sesi per pelajaran inti (indeks inti 6..53) supaya kata
  // datang bertahap, bukan menumpuk. Checkpoint baru menempel di
  // titik yang mungkin sudah dilewati pengguna lama: tidak
  // menarik mundur, tidak mengunci, tetap terbuka di Peta Kursus;
  // urutan pelajaran dan kata checkpoint lama tidak berubah.
  { id: "kata-sering-17", kind: "kata", freqIndex: 16, atLessonId: "u4l1", minutes: 8, ceritaJudul: "Siap Setelah Hujan",
    title: "Kata Paling Sering · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-18", kind: "kata", freqIndex: 17, atLessonId: "u4l3", minutes: 8, ceritaJudul: "Satu Cangkir Lagi",
    title: "Kata Paling Sering · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-19", kind: "kata", freqIndex: 18, atLessonId: "u2l1", minutes: 8, ceritaJudul: "Mengapa dan Bagaimana",
    title: "Kata Paling Sering · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-20", kind: "kata", freqIndex: 19, atLessonId: "u2l3", minutes: 8, ceritaJudul: "Menghitung Kelas",
    title: "Kata Paling Sering · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-21", kind: "kata", freqIndex: 20, atLessonId: "b-sekolah-a1-2l1", minutes: 8, ceritaJudul: "Angka di Pasar",
    title: "Kata Paling Sering · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-22", kind: "kata", freqIndex: 21, atLessonId: "b-kerja-a1-2l1", minutes: 8, ceritaJudul: "Warna dan Angka Besar",
    title: "Kata Paling Sering · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-23", kind: "kata", freqIndex: 22, atLessonId: "b-uang-a1-1l1", minutes: 8, ceritaJudul: "Oranye dan Abu-Abu",
    title: "Kata Paling Sering · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-24", kind: "kata", freqIndex: 23, atLessonId: "b-perjalanan-a1-2l1", minutes: 8, ceritaJudul: "Badan Kuat, Hati Baik",
    title: "Kata Paling Sering · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-25", kind: "kata", freqIndex: 24, atLessonId: "b-kesehatan-a1-2l1", minutes: 8, ceritaJudul: "Hari Sup",
    title: "Kata Paling Sering · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-26", kind: "kata", freqIndex: 25, atLessonId: "b-waktu-a1-1l1", minutes: 8, ceritaJudul: "Segar dari Kebun",
    title: "Kata Paling Sering · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-27", kind: "kata", freqIndex: 26, atLessonId: "b-hobi-a1-2l1", minutes: 8, ceritaJudul: "Pakaian untuk Perjalanan",
    title: "Kata Paling Sering · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-28", kind: "kata", freqIndex: 27, atLessonId: "b-teknologi-a1-2l1", minutes: 8, ceritaJudul: "Benda-Benda Pagi",
    title: "Kata Paling Sering · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-29", kind: "kata", freqIndex: 28, atLessonId: "u4l2", minutes: 8, ceritaJudul: "Di Meja Makan",
    title: "Kata Paling Sering · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-30", kind: "kata", freqIndex: 29, atLessonId: "u15l2", minutes: 8, ceritaJudul: "Bahan untuk Membangun",
    title: "Kata Paling Sering · 18", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-31", kind: "kata", freqIndex: 30, atLessonId: "u5l1", minutes: 8, ceritaJudul: "Hewan di Peternakan",
    title: "Kata Paling Sering · 19", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-32", kind: "kata", freqIndex: 31, atLessonId: "u5l2", minutes: 8, ceritaJudul: "Hewan Kecil dan Besar",
    title: "Kata Paling Sering · 20", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-33", kind: "kata", freqIndex: 32, atLessonId: "b-sekolah-a1-2l1", minutes: 8, ceritaJudul: "Angin di Atas Bumi",
    title: "Kata Paling Sering · 21", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-34", kind: "kata", freqIndex: 33, atLessonId: "u6l1", minutes: 8, ceritaJudul: "Setelah Badai",
    title: "Kata Paling Sering · 22", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-35", kind: "kata", freqIndex: 34, atLessonId: "u6l2", minutes: 8, ceritaJudul: "Pulau dan Danau",
    title: "Kata Paling Sering · 23", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-36", kind: "kata", freqIndex: 35, atLessonId: "u3l3", minutes: 8, ceritaJudul: "Tanaman dan Waktu",
    title: "Kata Paling Sering · 25", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-37", kind: "kata", freqIndex: 36, atLessonId: "u7l1", minutes: 8, ceritaJudul: "Nara dan Dua Buku di Kelas",
    title: "Kata Paling Sering · 26", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-38", kind: "kata", freqIndex: 37, atLessonId: "u7l2", minutes: 8, ceritaJudul: "Sari Berlatih di Sekolah",
    title: "Kata Paling Sering · 27", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-39", kind: "kata", freqIndex: 38, atLessonId: "u7l3", minutes: 8, ceritaJudul: "Rian Pergi ke Sekolah",
    title: "Kata Paling Sering · 28", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-40", kind: "kata", freqIndex: 39, atLessonId: "u16l1", minutes: 8, ceritaJudul: "Sari dan Kucing Kebun",
    title: "Kata Paling Sering · 30", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-41", kind: "kata", freqIndex: 40, atLessonId: "b-waktu-a1-1l1", minutes: 8, ceritaJudul: "Pekerjaan Pagi",
    title: "Kata Paling Sering · 31", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-42", kind: "kata", freqIndex: 41, atLessonId: "u16l3", minutes: 8, ceritaJudul: "Pintu dan Jalan",
    title: "Kata Paling Sering · 32", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-43", kind: "kata", freqIndex: 42, atLessonId: "b-sekolah-a2-2l1", minutes: 8, ceritaJudul: "Buka, Bawa, Beri",
    title: "Kata Paling Sering · 33", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-44", kind: "kata", freqIndex: 43, atLessonId: "u15l2", minutes: 8, ceritaJudul: "Ceritakan, Ajari Saya",
    title: "Kata Paling Sering · 34", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-45", kind: "kata", freqIndex: 44, atLessonId: "b-uang-a2-1l1", minutes: 8, ceritaJudul: "Bertanya, Tertawa, Menikmati",
    title: "Kata Paling Sering · 35", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-46", kind: "kata", freqIndex: 45, atLessonId: "b-kesehatan-a2-1l1", minutes: 8, ceritaJudul: "Bermimpi dan Percaya",
    title: "Kata Paling Sering · 36", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-47", kind: "kata", freqIndex: 46, atLessonId: "b-waktu-a2-2l1", minutes: 8, ceritaJudul: "Menang, Kalah, Memilih",
    title: "Kata Paling Sering · 38", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-48", kind: "kata", freqIndex: 47, atLessonId: "b-perasaan-a2-1l1", minutes: 8, ceritaJudul: "Memanjat dan Mengobrol",
    title: "Kata Paling Sering · 39", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-49", kind: "kata", freqIndex: 48, atLessonId: "b-makanan-a2-1l1", minutes: 8, ceritaJudul: "Empat Musim",
    title: "Kata Paling Sering · 40", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-50", kind: "kata", freqIndex: 49, atLessonId: "b-teknologi-a2-2l1", minutes: 8, ceritaJudul: "Perjalanan Liburan",
    title: "Kata Paling Sering · 42", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-51", kind: "kata", freqIndex: 50, atLessonId: "u8l1", minutes: 8, ceritaJudul: "Toko dan Tamu",
    title: "Kata Paling Sering · 43", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-52", kind: "kata", freqIndex: 51, atLessonId: "u8l2", minutes: 8, ceritaJudul: "Tinggi, Terang, Hati-Hati",
    title: "Kata Paling Sering · 45", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-53", kind: "kata", freqIndex: 52, atLessonId: "u8l3", minutes: 8, ceritaJudul: "Penuh dan Kosong",
    title: "Kata Paling Sering · 49", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-54", kind: "kata", freqIndex: 53, atLessonId: "u9l1", minutes: 8, ceritaJudul: "Lucu dan Serius",
    title: "Kata Paling Sering · 53", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-55", kind: "kata", freqIndex: 54, atLessonId: "u9l2", minutes: 8, ceritaJudul: "Memanggang, Menggoreng, Mengecap",
    title: "Kata Paling Sering · 57", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-56", kind: "kata", freqIndex: 55, atLessonId: "u9l3", minutes: 8, ceritaJudul: "Sayuran Kebun",
    title: "Kata Paling Sering · 62", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-57", kind: "kata", freqIndex: 56, atLessonId: "u10l1", minutes: 8, ceritaJudul: "Manis dan Pedas",
    title: "Kata Paling Sering · 66", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-58", kind: "kata", freqIndex: 57, atLessonId: "u10l2", minutes: 8, ceritaJudul: "Hewan Laut dan Hutan",
    title: "Kata Paling Sering · 70", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-59", kind: "kata", freqIndex: 58, atLessonId: "u10l3", minutes: 8, ceritaJudul: "Pakaian Hangat",
    title: "Kata Paling Sering · 74", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-60", kind: "kata", freqIndex: 59, atLessonId: "u17l1", minutes: 8, ceritaJudul: "Pelajaran dan Kalimat",
    title: "Kata Paling Sering · 78", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-61", kind: "kata", freqIndex: 60, atLessonId: "u17l2", minutes: 8, ceritaJudul: "Di Suatu Tempat, Di Mana Pun",
    title: "Kata Paling Sering · 83", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-62", kind: "kata", freqIndex: 61, atLessonId: "u17l3", minutes: 8, ceritaJudul: "Di Atas, Di Bawah",
    title: "Kata Paling Sering · 87", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-63", kind: "kata", freqIndex: 62, atLessonId: "b-sekolah-b1-1l1", minutes: 8, ceritaJudul: "Langkah Kecil Berarti",
    title: "Kata Paling Sering · 91", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-64", kind: "kata", freqIndex: 63, atLessonId: "b-kerja-b1-1l1", minutes: 8, ceritaJudul: "Hampir Sampai Rumah",
    title: "Kata Paling Sering · 95", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },  // ---- Kata Paling Sering gelombang B1 (r44) ----
  // Lubang berikutnya ditutup: 320 kata frekuensi B1 baru yang belum
  // ada sama sekali di aplikasi, diajarkan berurutan 8 kata per
  // cerita, tersebar satu sesi per pelajaran inti indeks 40..79
  // (Tahap 3 B1 sampai Tahap 5) supaya kata datang bertahap
  // mengikuti pelajaran, bukan menumpuk dan bukan daftar hafalan.
  // Checkpoint baru menempel di titik yang mungkin sudah dilewati
  // pengguna lama: tidak menarik mundur, tidak mengunci, tetap
  // terbuka di Peta Kursus; urutan pelajaran dan kata checkpoint
  // lama tidak berubah, progres lama aman.
  { id: "kata-sering-65", kind: "kata", freqIndex: 64, atLessonId: "u8l1", minutes: 8, ceritaJudul: "Festival Desa",
    title: "Kata Paling Sering · 44", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-66", kind: "kata", freqIndex: 65, atLessonId: "u8l2", minutes: 8, ceritaJudul: "Pekerjaan Baru di Kota",
    title: "Kata Paling Sering · 46", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-67", kind: "kata", freqIndex: 66, atLessonId: "u8l3", minutes: 8, ceritaJudul: "Warga yang Membantu",
    title: "Kata Paling Sering · 50", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-68", kind: "kata", freqIndex: 67, atLessonId: "u9l1", minutes: 8, ceritaJudul: "Tas Siapa Ini?",
    title: "Kata Paling Sering · 54", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-69", kind: "kata", freqIndex: 68, atLessonId: "u9l2", minutes: 8, ceritaJudul: "Pernyataan yang Jelas",
    title: "Kata Paling Sering · 58", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-70", kind: "kata", freqIndex: 69, atLessonId: "u9l3", minutes: 8, ceritaJudul: "Kompetisi yang Adil",
    title: "Kata Paling Sering · 63", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-71", kind: "kata", freqIndex: 70, atLessonId: "u10l1", minutes: 8, ceritaJudul: "Pekerjaan yang Ia Cintai",
    title: "Kata Paling Sering · 67", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-72", kind: "kata", freqIndex: 71, atLessonId: "u10l2", minutes: 8, ceritaJudul: "Kejujuran dan Rasa Hormat",
    title: "Kata Paling Sering · 71", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-73", kind: "kata", freqIndex: 72, atLessonId: "u10l3", minutes: 8, ceritaJudul: "Minta Maaf dan Tenang",
    title: "Kata Paling Sering · 75", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-74", kind: "kata", freqIndex: 73, atLessonId: "u17l1", minutes: 8, ceritaJudul: "Ide Kecil Itu Penting",
    title: "Kata Paling Sering · 79", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-75", kind: "kata", freqIndex: 74, atLessonId: "u17l2", minutes: 8, ceritaJudul: "Istirahat dan Sembuh",
    title: "Kata Paling Sering · 84", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-76", kind: "kata", freqIndex: 75, atLessonId: "u17l3", minutes: 8, ceritaJudul: "Perpustakaan Baru",
    title: "Kata Paling Sering · 88", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-77", kind: "kata", freqIndex: 76, atLessonId: "b-sekolah-b1-1l1", minutes: 8, ceritaJudul: "Belajar di Luar Negeri",
    title: "Kata Paling Sering · 92", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-78", kind: "kata", freqIndex: 77, atLessonId: "b-kerja-b1-1l1", minutes: 8, ceritaJudul: "Jalan yang Lebih Baik",
    title: "Kata Paling Sering · 96", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-79", kind: "kata", freqIndex: 78, atLessonId: "b-uang-b1-1l1", minutes: 8, ceritaJudul: "Sains di Layar",
    title: "Kata Paling Sering · 99", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-80", kind: "kata", freqIndex: 79, atLessonId: "b-perjalanan-b1-1l1", minutes: 8, ceritaJudul: "Pegang Talinya",
    title: "Kata Paling Sering · 102", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-81", kind: "kata", freqIndex: 80, atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Buku untuk Desa",
    title: "Kata Paling Sering · 106", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-82", kind: "kata", freqIndex: 81, atLessonId: "b-teknologi-b1-1l1", minutes: 8, ceritaJudul: "Tanda-Tanda Hujan",
    title: "Kata Paling Sering · 110", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-83", kind: "kata", freqIndex: 82, atLessonId: "u11l1", minutes: 8, ceritaJudul: "Empat Tahun Belajar",
    title: "Kata Paling Sering · 113", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-84", kind: "kata", freqIndex: 83, atLessonId: "u11l2", minutes: 8, ceritaJudul: "Belajar Setiap Malam",
    title: "Kata Paling Sering · 116", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-85", kind: "kata", freqIndex: 84, atLessonId: "u11l3", minutes: 8, ceritaJudul: "Tidur dan Energi",
    title: "Kata Paling Sering · 119", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-86", kind: "kata", freqIndex: 85, atLessonId: "u12l1", minutes: 8, ceritaJudul: "Izin Dulu",
    title: "Kata Paling Sering · 122", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-87", kind: "kata", freqIndex: 86, atLessonId: "u12l2", minutes: 8, ceritaJudul: "Teman yang Setia",
    title: "Kata Paling Sering · 127", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-88", kind: "kata", freqIndex: 87, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Kemasi Tasmu",
    title: "Kata Paling Sering · 133", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-89", kind: "kata", freqIndex: 88, atLessonId: "u18l1", minutes: 8, ceritaJudul: "Bernapas Pelan-Pelan",
    title: "Kata Paling Sering · 138", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-90", kind: "kata", freqIndex: 89, atLessonId: "u18l2", minutes: 8, ceritaJudul: "Siap, Bukan Berpura-Pura",
    title: "Kata Paling Sering · 143", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-91", kind: "kata", freqIndex: 90, atLessonId: "u18l3", minutes: 8, ceritaJudul: "Jangan Menyerah",
    title: "Kata Paling Sering · 148", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-92", kind: "kata", freqIndex: 91, atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Setelah Gempa Bumi",
    title: "Kata Paling Sering · 153", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-93", kind: "kata", freqIndex: 92, atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Lindungi Satwa Liar",
    title: "Kata Paling Sering · 158", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-94", kind: "kata", freqIndex: 93, atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Renungkan Sebelum Tidur",
    title: "Kata Paling Sering · 163", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-95", kind: "kata", freqIndex: 94, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Kunci di Laci",
    title: "Kata Paling Sering · 169", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-96", kind: "kata", freqIndex: 95, atLessonId: "u20l1", minutes: 8, ceritaJudul: "Pulihkan Kepercayaan",
    title: "Kata Paling Sering · 174", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-97", kind: "kata", freqIndex: 96, atLessonId: "u20l2", minutes: 8, ceritaJudul: "Malam Pizza",
    title: "Kata Paling Sering · 179", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-98", kind: "kata", freqIndex: 97, atLessonId: "u20l3", minutes: 8, ceritaJudul: "Carilah Makna",
    title: "Kata Paling Sering · 184", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-99", kind: "kata", freqIndex: 98, atLessonId: "u13l1", minutes: 8, ceritaJudul: "Pakailah Setelan Jas",
    title: "Kata Paling Sering · 189", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-100", kind: "kata", freqIndex: 99, atLessonId: "u13l3", minutes: 8, ceritaJudul: "Kota Kecil",
    title: "Kata Paling Sering · 194", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-101", kind: "kata", freqIndex: 100, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Bidik Tinggi, Mulai Kecil",
    title: "Kata Paling Sering · 200", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-102", kind: "kata", freqIndex: 101, atLessonId: "u21l3", minutes: 8, ceritaJudul: "Urutkan Kertasnya",
    title: "Kata Paling Sering · 205", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-103", kind: "kata", freqIndex: 102, atLessonId: "u22l1", minutes: 8, ceritaJudul: "Teori dan Tindakan",
    title: "Kata Paling Sering · 210", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-104", kind: "kata", freqIndex: 103, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Tetap pada Rencanamu",
    title: "Kata Paling Sering · 216", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  // ---- Kata Paling Sering gelombang B2 (r45) ----
  // Lubang berikutnya ditutup: 320 kata frekuensi B2 baru yang belum
  // ada sama sekali di aplikasi, diajarkan berurutan 8 kata per
  // cerita, tersebar satu sesi per pelajaran inti indeks 41..80
  // (Tahap 3 sampai pelajaran terakhir) supaya kata datang bertahap
  // mengikuti pelajaran, bukan menumpuk dan bukan daftar hafalan.
  // Checkpoint baru menempel di titik yang mungkin sudah dilewati
  // pengguna lama: tidak menarik mundur, tidak mengunci, tetap
  // terbuka di Peta Kursus; urutan pelajaran dan kata checkpoint
  // lama tidak berubah, progres lama aman.
  { id: "kata-sering-105", kind: "kata", freqIndex: 104, atLessonId: "u8l2", minutes: 8, ceritaJudul: "Memilih untuk Desa yang Lebih Baik",
    title: "Kata Paling Sering · 47", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-106", kind: "kata", freqIndex: 105, atLessonId: "u8l3", minutes: 8, ceritaJudul: "Dari Ladang ke Dunia",
    title: "Kata Paling Sering · 51", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-107", kind: "kata", freqIndex: 106, atLessonId: "u9l1", minutes: 8, ceritaJudul: "Kesepakatan yang Adil",
    title: "Kata Paling Sering · 55", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-108", kind: "kata", freqIndex: 107, atLessonId: "u9l2", minutes: 8, ceritaJudul: "Penelitian di Universitas",
    title: "Kata Paling Sering · 59", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-109", kind: "kata", freqIndex: 108, atLessonId: "u9l3", minutes: 8, ceritaJudul: "Mengukur dengan Hati-Hati",
    title: "Kata Paling Sering · 64", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-110", kind: "kata", freqIndex: 109, atLessonId: "u10l1", minutes: 8, ceritaJudul: "Angka dalam Kehidupan Sehari-Hari",
    title: "Kata Paling Sering · 68", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-111", kind: "kata", freqIndex: 110, atLessonId: "u10l2", minutes: 8, ceritaJudul: "Kuat dan Sehat",
    title: "Kata Paling Sering · 72", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-112", kind: "kata", freqIndex: 111, atLessonId: "u10l3", minutes: 8, ceritaJudul: "Tubuh Tenang, Pikiran Tenang",
    title: "Kata Paling Sering · 76", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-113", kind: "kata", freqIndex: 112, atLessonId: "u17l1", minutes: 8, ceritaJudul: "Melindungi Bumi Kita",
    title: "Kata Paling Sering · 80", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-114", kind: "kata", freqIndex: 113, atLessonId: "u17l2", minutes: 8, ceritaJudul: "Kota yang Bernapas",
    title: "Kata Paling Sering · 85", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-115", kind: "kata", freqIndex: 114, atLessonId: "u17l3", minutes: 8, ceritaJudul: "Berjalan ke Bukit",
    title: "Kata Paling Sering · 89", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-116", kind: "kata", freqIndex: 115, atLessonId: "b-sekolah-b1-1l1", minutes: 8, ceritaJudul: "Bekerja dengan Komputer",
    title: "Kata Paling Sering · 93", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-117", kind: "kata", freqIndex: 116, atLessonId: "b-kerja-b1-1l1", minutes: 8, ceritaJudul: "Melamar Pekerjaan",
    title: "Kata Paling Sering · 97", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-118", kind: "kata", freqIndex: 117, atLessonId: "b-uang-b1-1l1", minutes: 8, ceritaJudul: "Keadilan di Pengadilan",
    title: "Kata Paling Sering · 100", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-119", kind: "kata", freqIndex: 118, atLessonId: "b-perjalanan-b1-1l1", minutes: 8, ceritaJudul: "Aturan yang Melindungi",
    title: "Kata Paling Sering · 103", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-120", kind: "kata", freqIndex: 119, atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Cerita yang Mengajar",
    title: "Kata Paling Sering · 107", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-121", kind: "kata", freqIndex: 120, atLessonId: "b-teknologi-b1-1l1", minutes: 8, ceritaJudul: "Musik dan Gambar",
    title: "Kata Paling Sering · 111", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-122", kind: "kata", freqIndex: 121, atLessonId: "u11l1", minutes: 8, ceritaJudul: "Kehidupan Keluarga",
    title: "Kata Paling Sering · 114", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-123", kind: "kata", freqIndex: 122, atLessonId: "u11l2", minutes: 8, ceritaJudul: "Perasaan Punya Nama",
    title: "Kata Paling Sering · 117", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-124", kind: "kata", freqIndex: 123, atLessonId: "u11l3", minutes: 8, ceritaJudul: "Belajar Memaafkan",
    title: "Kata Paling Sering · 120", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-125", kind: "kata", freqIndex: 124, atLessonId: "u12l1", minutes: 8, ceritaJudul: "Orang yang Kita Percaya",
    title: "Kata Paling Sering · 123", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-126", kind: "kata", freqIndex: 125, atLessonId: "u12l2", minutes: 8, ceritaJudul: "Berpikir Jernih",
    title: "Kata Paling Sering · 128", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-127", kind: "kata", freqIndex: 126, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Langkah Pertama di Kerja",
    title: "Kata Paling Sering · 134", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-128", kind: "kata", freqIndex: 127, atLessonId: "u18l1", minutes: 8, ceritaJudul: "Membantu Tim",
    title: "Kata Paling Sering · 139", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-129", kind: "kata", freqIndex: 128, atLessonId: "u18l2", minutes: 8, ceritaJudul: "Berbicara kepada Banyak Orang",
    title: "Kata Paling Sering · 144", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-130", kind: "kata", freqIndex: 129, atLessonId: "u18l3", minutes: 8, ceritaJudul: "Bekerja Sama",
    title: "Kata Paling Sering · 149", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-131", kind: "kata", freqIndex: 130, atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Menyelesaikan Masalah Bersama",
    title: "Kata Paling Sering · 154", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-132", kind: "kata", freqIndex: 131, atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Memberi dengan Tujuan",
    title: "Kata Paling Sering · 159", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-133", kind: "kata", freqIndex: 132, atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Membuka Pintu Baru",
    title: "Kata Paling Sering · 164", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-134", kind: "kata", freqIndex: 133, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Melangkah Lebih Jauh",
    title: "Kata Paling Sering · 170", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-135", kind: "kata", freqIndex: 134, atLessonId: "u20l1", minutes: 8, ceritaJudul: "Hati-Hati dengan Kata",
    title: "Kata Paling Sering · 175", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-136", kind: "kata", freqIndex: 135, atLessonId: "u20l2", minutes: 8, ceritaJudul: "Aturan dan Rasa Hormat",
    title: "Kata Paling Sering · 180", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-137", kind: "kata", freqIndex: 136, atLessonId: "u20l3", minutes: 8, ceritaJudul: "Menghadapi Kesulitan",
    title: "Kata Paling Sering · 185", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-138", kind: "kata", freqIndex: 137, atLessonId: "u13l1", minutes: 8, ceritaJudul: "Mengingat dengan Baik",
    title: "Kata Paling Sering · 190", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-139", kind: "kata", freqIndex: 138, atLessonId: "u13l3", minutes: 8, ceritaJudul: "Menjalankan Usaha Kecil",
    title: "Kata Paling Sering · 195", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-140", kind: "kata", freqIndex: 139, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Janji dan Kesabaran",
    title: "Kata Paling Sering · 201", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-141", kind: "kata", freqIndex: 140, atLessonId: "u21l3", minutes: 8, ceritaJudul: "Berani Bersuara",
    title: "Kata Paling Sering · 206", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-142", kind: "kata", freqIndex: 141, atLessonId: "u22l1", minutes: 8, ceritaJudul: "Hadiah yang Adil",
    title: "Kata Paling Sering · 211", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-143", kind: "kata", freqIndex: 142, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Tindakan Kecil, Perubahan Besar",
    title: "Kata Paling Sering · 217", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-144", kind: "kata", freqIndex: 143, atLessonId: "u14l3", minutes: 8, ceritaJudul: "Kekuatan yang Tenang",
    title: "Kata Paling Sering · 221", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },  // ---- Kata Paling Sering gelombang C1 (r46) ----
  // Lubang berikutnya ditutup: 320 kata frekuensi C1 baru yang belum
  // ada sama sekali di aplikasi, diajarkan berurutan 8 kata per
  // cerita, tersebar satu sesi per pelajaran inti indeks 41..80
  // (Tahap 3 sampai pelajaran terakhir) supaya kata datang bertahap
  // mengikuti pelajaran, bukan menumpuk dan bukan daftar hafalan.
  // Checkpoint baru menempel di titik yang mungkin sudah dilewati
  // pengguna lama: tidak menarik mundur, tidak mengunci, tetap
  // terbuka di Peta Kursus; urutan pelajaran dan kata checkpoint
  // lama tidak berubah, progres lama aman.
  { id: "kata-sering-145", kind: "kata", freqIndex: 144, atLessonId: "u8l2", minutes: 8, ceritaJudul: "Ide yang Tidak Bisa Disentuh",
    title: "Kata Paling Sering · 48", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-146", kind: "kata", freqIndex: 145, atLessonId: "u8l3", minutes: 8, ceritaJudul: "Yang Paling Penting",
    title: "Kata Paling Sering · 52", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-147", kind: "kata", freqIndex: 146, atLessonId: "u9l1", minutes: 8, ceritaJudul: "Kata Kuat untuk Ide Besar",
    title: "Kata Paling Sering · 56", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-148", kind: "kata", freqIndex: 147, atLessonId: "u9l2", minutes: 8, ceritaJudul: "Pertama, Kedua, dan Berani Bicara",
    title: "Kata Paling Sering · 60", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-149", kind: "kata", freqIndex: 148, atLessonId: "u9l3", minutes: 8, ceritaJudul: "Katakan dengan Jelas",
    title: "Kata Paling Sering · 65", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-150", kind: "kata", freqIndex: 149, atLessonId: "u10l1", minutes: 8, ceritaJudul: "Bekerja Sama, Berdebat dengan Baik",
    title: "Kata Paling Sering · 69", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-151", kind: "kata", freqIndex: 150, atLessonId: "u10l2", minutes: 8, ceritaJudul: "Membedakan Satu Hal dari Lainnya",
    title: "Kata Paling Sering · 73", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-152", kind: "kata", freqIndex: 151, atLessonId: "u10l3", minutes: 8, ceritaJudul: "Menunjukkan dan Memudahkan",
    title: "Kata Paling Sering · 77", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-153", kind: "kata", freqIndex: 152, atLessonId: "u17l1", minutes: 8, ceritaJudul: "Membaca Makna Tersirat",
    title: "Kata Paling Sering · 81", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-154", kind: "kata", freqIndex: 153, atLessonId: "u17l2", minutes: 8, ceritaJudul: "Membimbing dan Mengukur",
    title: "Kata Paling Sering · 86", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-155", kind: "kata", freqIndex: 154, atLessonId: "u17l3", minutes: 8, ceritaJudul: "Catatan, Mundur, dan Hal Serius",
    title: "Kata Paling Sering · 90", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-156", kind: "kata", freqIndex: 155, atLessonId: "b-sekolah-b1-1l1", minutes: 8, ceritaJudul: "Menguatkan dan Mengecilkan",
    title: "Kata Paling Sering · 94", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-157", kind: "kata", freqIndex: 156, atLessonId: "b-kerja-b1-1l1", minutes: 8, ceritaJudul: "Bantuan Tambahan dan Bertahan",
    title: "Kata Paling Sering · 98", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-158", kind: "kata", freqIndex: 157, atLessonId: "b-uang-b1-1l1", minutes: 8, ceritaJudul: "Bahaya, Kesabaran, dan Perubahan",
    title: "Kata Paling Sering · 101", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-159", kind: "kata", freqIndex: 158, atLessonId: "b-perjalanan-b1-1l1", minutes: 8, ceritaJudul: "Menyatukan, Meningkatkan, Memakai dengan Baik",
    title: "Kata Paling Sering · 104", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-160", kind: "kata", freqIndex: 159, atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Melepaskan dan Mengalah",
    title: "Kata Paling Sering · 108", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-161", kind: "kata", freqIndex: 160, atLessonId: "b-teknologi-b1-1l1", minutes: 8, ceritaJudul: "Menyelesaikan dan Mengumpulkan",
    title: "Kata Paling Sering · 112", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-162", kind: "kata", freqIndex: 161, atLessonId: "u11l1", minutes: 8, ceritaJudul: "Uang, Batas, dan Aturan",
    title: "Kata Paling Sering · 115", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-163", kind: "kata", freqIndex: 162, atLessonId: "u11l2", minutes: 8, ceritaJudul: "Berhenti dan Menggambarkan",
    title: "Kata Paling Sering · 118", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-164", kind: "kata", freqIndex: 163, atLessonId: "u11l3", minutes: 8, ceritaJudul: "Runtuh, Berdagang, Sepakat",
    title: "Kata Paling Sering · 121", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-165", kind: "kata", freqIndex: 164, atLessonId: "u12l1", minutes: 8, ceritaJudul: "Terdiri dari Banyak Bagian",
    title: "Kata Paling Sering · 124", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-166", kind: "kata", freqIndex: 165, atLessonId: "u12l2", minutes: 8, ceritaJudul: "Menyentuh Masa Kini",
    title: "Kata Paling Sering · 129", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-167", kind: "kata", freqIndex: 166, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Pusat dan Krisis",
    title: "Kata Paling Sering · 135", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-168", kind: "kata", freqIndex: 167, atLessonId: "u18l1", minutes: 8, ceritaJudul: "Mengalir, Berbelok, Berulang",
    title: "Kata Paling Sering · 140", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-169", kind: "kata", freqIndex: 168, atLessonId: "u18l2", minutes: 8, ceritaJudul: "Turun dan Berbeda",
    title: "Kata Paling Sering · 145", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-170", kind: "kata", freqIndex: 169, atLessonId: "u18l3", minutes: 8, ceritaJudul: "Ragu, Rencana, dan Drama",
    title: "Kata Paling Sering · 150", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-171", kind: "kata", freqIndex: 170, atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Kewajiban dan Tenaga",
    title: "Kata Paling Sering · 155", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-172", kind: "kata", freqIndex: 171, atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Langka, di Tempat Lain, Mendesak",
    title: "Kata Paling Sering · 160", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-173", kind: "kata", freqIndex: 172, atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Utuh, Masuk, Setara",
    title: "Kata Paling Sering · 165", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-174", kind: "kata", freqIndex: 173, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Akhirnya, Jelas, Bertumbuh",
    title: "Kata Paling Sering · 171", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-175", kind: "kata", freqIndex: 174, atLessonId: "u20l1", minutes: 8, ceritaJudul: "Penyebab, Guru, Perasaan",
    title: "Kata Paling Sering · 176", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-176", kind: "kata", freqIndex: 175, atLessonId: "u20l2", minutes: 8, ceritaJudul: "Akhir, Hadiah, Pagar",
    title: "Kata Paling Sering · 181", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-177", kind: "kata", freqIndex: 176, atLessonId: "u20l3", minutes: 8, ceritaJudul: "Memeriksa dengan Teliti",
    title: "Kata Paling Sering · 186", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-178", kind: "kata", freqIndex: 177, atLessonId: "u13l1", minutes: 8, ceritaJudul: "Pertemuan dan Urutan",
    title: "Kata Paling Sering · 191", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-179", kind: "kata", freqIndex: 178, atLessonId: "u13l3", minutes: 8, ceritaJudul: "Pecah dan Berlindung",
    title: "Kata Paling Sering · 196", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-180", kind: "kata", freqIndex: 179, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Melihat dengan Jelas",
    title: "Kata Paling Sering · 202", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-181", kind: "kata", freqIndex: 180, atLessonId: "u21l3", minutes: 8, ceritaJudul: "Tipis, Cepat, dan Sosial",
    title: "Kata Paling Sering · 207", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-182", kind: "kata", freqIndex: 181, atLessonId: "u22l1", minutes: 8, ceritaJudul: "Solusi dan Puncak",
    title: "Kata Paling Sering · 212", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-183", kind: "kata", freqIndex: 182, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Sumpah, Keringat, dan Pedang",
    title: "Kata Paling Sering · 218", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-184", kind: "kata", freqIndex: 183, atLessonId: "u14l3", minutes: 8, ceritaJudul: "Keadilan dan Argumen",
    title: "Kata Paling Sering · 222", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  // ---- Gelombang penutup 3.000 kata (r48) ----
  // Nomor 1 daftar kerja pengguna: 3.000 kata tuntas diajarkan di
  // jalur satu pintu. Sisa 954 kata ditutup 120 sesi cerita baru
  // (960 kata -> 3.006): 80 sesi memakai kata Bank Kata selevel
  // yang selama ini belum pernah diajarkan di jalur (kolam r34
  // lanjutan, urutan lama tidak berubah) dan 40 sesi Kata Paling
  // Sering lanjutan (320 kata frekuensi C1 baru di freqbank).
  // Sesi A1 ditaruh di Tahap 1, A2 di Tahap 2, B1 di Tahap 3,
  // B2 di Tahap 4, C1 di Tahap 5; titik yang sudah dilewati
  // pengguna tetap terbuka di Peta Kursus, tidak ditagih mundur.
  { id: "kata-a1-5", kind: "kata", level: "A1", atLessonId: "u3l3", minutes: 8, ceritaJudul: "Kue untuk Gadis Sedih",
    title: "Kata Paling Sering A1 · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-6", kind: "kata", level: "A1", atLessonId: "u4l1", minutes: 8, ceritaJudul: "Pekerja Pulang",
    title: "Kata Paling Sering A1 · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-7", kind: "kata", level: "A1", atLessonId: "u4l3", minutes: 8, ceritaJudul: "Menggambar Gambar",
    title: "Kata Paling Sering A1 · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-8", kind: "kata", level: "A1", atLessonId: "u2l1", minutes: 8, ceritaJudul: "Apel dan Dompet",
    title: "Kata Paling Sering A1 · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-9", kind: "kata", level: "A1", atLessonId: "b-sekolah-a1-2l1", minutes: 8, ceritaJudul: "Nenek di Tengah Malam",
    title: "Kata Paling Sering A1 · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-10", kind: "kata", level: "A1", atLessonId: "b-kerja-a1-2l1", minutes: 8, ceritaJudul: "Makanan Sehat dan Foto",
    title: "Kata Paling Sering A1 · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-11", kind: "kata", level: "A1", atLessonId: "b-uang-a1-1l1", minutes: 8, ceritaJudul: "Kemari, Bayi",
    title: "Kata Paling Sering A1 · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-12", kind: "kata", level: "A1", atLessonId: "b-perjalanan-a1-2l1", minutes: 8, ceritaJudul: "Hari Cerah",
    title: "Kata Paling Sering A1 · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-13", kind: "kata", level: "A1", atLessonId: "b-waktu-a1-1l1", minutes: 8, ceritaJudul: "Pesan Tadi Malam",
    title: "Kata Paling Sering A1 · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-14", kind: "kata", level: "A1", atLessonId: "b-hobi-a1-2l1", minutes: 8, ceritaJudul: "Takut tetapi Bermain",
    title: "Kata Paling Sering A1 · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-15", kind: "kata", level: "A1", atLessonId: "b-teknologi-a1-2l1", minutes: 8, ceritaJudul: "Menari di Kantor",
    title: "Kata Paling Sering A1 · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a1-16", kind: "kata", level: "A1", atLessonId: "u4l2", minutes: 8, ceritaJudul: "Beranilah, Petani",
    title: "Kata Paling Sering A1 · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-5", kind: "kata", level: "A2", atLessonId: "u5l1", minutes: 8, ceritaJudul: "Gaji dan Senyuman",
    title: "Kata Paling Sering A2 · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-6", kind: "kata", level: "A2", atLessonId: "u5l2", minutes: 8, ceritaJudul: "Bagasi dan Pelukan",
    title: "Kata Paling Sering A2 · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-7", kind: "kata", level: "A2", atLessonId: "u5l3", minutes: 8, ceritaJudul: "Atap dan Bersantai",
    title: "Kata Paling Sering A2 · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-8", kind: "kata", level: "A2", atLessonId: "u6l2", minutes: 8, ceritaJudul: "Bergabung dan Tumbuh Dewasa",
    title: "Kata Paling Sering A2 · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-9", kind: "kata", level: "A2", atLessonId: "u6l3", minutes: 8, ceritaJudul: "Menu di Perpustakaan",
    title: "Kata Paling Sering A2 · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-10", kind: "kata", level: "A2", atLessonId: "u7l1", minutes: 8, ceritaJudul: "Sari Meminjamkan Jaket",
    title: "Kata Paling Sering A2 · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-11", kind: "kata", level: "A2", atLessonId: "u7l3", minutes: 8, ceritaJudul: "Minggu Besar Rian",
    title: "Kata Paling Sering A2 · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-12", kind: "kata", level: "A2", atLessonId: "u16l1", minutes: 8, ceritaJudul: "Rian Memancing Bersama Paman",
    title: "Kata Paling Sering A2 · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-13", kind: "kata", level: "A2", atLessonId: "u16l2", minutes: 8, ceritaJudul: "Sari Menyiapkan Pernikahan",
    title: "Kata Paling Sering A2 · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-14", kind: "kata", level: "A2", atLessonId: "b-sekolah-a2-2l1", minutes: 8, ceritaJudul: "Tagihan dan Rapor",
    title: "Kata Paling Sering A2 · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-15", kind: "kata", level: "A2", atLessonId: "b-kerja-a2-1l1", minutes: 8, ceritaJudul: "Melamar dengan Gitar",
    title: "Kata Paling Sering A2 · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-16", kind: "kata", level: "A2", atLessonId: "b-uang-a2-1l1", minutes: 8, ceritaJudul: "Memesan dan Vitamin",
    title: "Kata Paling Sering A2 · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-17", kind: "kata", level: "A2", atLessonId: "b-waktu-a2-2l1", minutes: 8, ceritaJudul: "Label Harga dan Struk",
    title: "Kata Paling Sering A2 · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-18", kind: "kata", level: "A2", atLessonId: "b-perasaan-a2-1l1", minutes: 8, ceritaJudul: "Mengundang ke Bandara",
    title: "Kata Paling Sering A2 · 17", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-a2-19", kind: "kata", level: "A2", atLessonId: "b-makanan-a2-1l1", minutes: 8, ceritaJudul: "Ikan Goreng dan Kamus",
    title: "Kata Paling Sering A2 · 18", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-5", kind: "kata", level: "B1", atLessonId: "u8l1", minutes: 8, ceritaJudul: "Penghasilan dan Percaya Diri",
    title: "Kata Paling Sering B1 · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-6", kind: "kata", level: "B1", atLessonId: "u8l2", minutes: 8, ceritaJudul: "Energi dan Resep",
    title: "Kata Paling Sering B1 · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-7", kind: "kata", level: "B1", atLessonId: "u8l3", minutes: 8, ceritaJudul: "Keterampilan dan Kedamaian Batin",
    title: "Kata Paling Sering B1 · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-8", kind: "kata", level: "B1", atLessonId: "u9l1", minutes: 8, ceritaJudul: "Darah dan Pola Makan Seimbang",
    title: "Kata Paling Sering B1 · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-9", kind: "kata", level: "B1", atLessonId: "u9l2", minutes: 8, ceritaJudul: "Pemandu Tenang",
    title: "Kata Paling Sering B1 · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-10", kind: "kata", level: "B1", atLessonId: "u9l3", minutes: 8, ceritaJudul: "Dana Darurat dan Puisi",
    title: "Kata Paling Sering B1 · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-11", kind: "kata", level: "B1", atLessonId: "u10l1", minutes: 8, ceritaJudul: "Rutinitas Harian dan Bakat",
    title: "Kata Paling Sering B1 · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-12", kind: "kata", level: "B1", atLessonId: "u10l2", minutes: 8, ceritaJudul: "Jalur Karier dan Banjir",
    title: "Kata Paling Sering B1 · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-13", kind: "kata", level: "B1", atLessonId: "u17l1", minutes: 8, ceritaJudul: "Rapat Tim dan Imunisasi",
    title: "Kata Paling Sering B1 · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-14", kind: "kata", level: "B1", atLessonId: "u17l2", minutes: 8, ceritaJudul: "Tradisi Segar",
    title: "Kata Paling Sering B1 · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-15", kind: "kata", level: "B1", atLessonId: "u17l3", minutes: 8, ceritaJudul: "Pengobatan dan Pertanyaan Kritis",
    title: "Kata Paling Sering B1 · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-16", kind: "kata", level: "B1", atLessonId: "b-sekolah-b1-1l1", minutes: 8, ceritaJudul: "Peringatan Cuaca",
    title: "Kata Paling Sering B1 · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-17", kind: "kata", level: "B1", atLessonId: "b-kerja-b1-1l1", minutes: 8, ceritaJudul: "Cita Rasa Festival Musik",
    title: "Kata Paling Sering B1 · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-18", kind: "kata", level: "B1", atLessonId: "b-uang-b1-1l1", minutes: 8, ceritaJudul: "Prakiraan Alergi",
    title: "Kata Paling Sering B1 · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-19", kind: "kata", level: "B1", atLessonId: "b-perjalanan-b1-1l1", minutes: 8, ceritaJudul: "Hiburan dan Rasa Hormat",
    title: "Kata Paling Sering B1 · 17", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b1-20", kind: "kata", level: "B1", atLessonId: "b-perasaan-b1-2l1", minutes: 8, ceritaJudul: "Perjalanan Bertanggung Jawab",
    title: "Kata Paling Sering B1 · 19", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-3", kind: "kata", level: "B2", atLessonId: "u11l1", minutes: 8, ceritaJudul: "Kecemasan dan Iklim",
    title: "Kata Paling Sering B2 · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-4", kind: "kata", level: "B2", atLessonId: "u11l1", minutes: 8, ceritaJudul: "Analisis Data, Bangun Literasi",
    title: "Kata Paling Sering B2 · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-5", kind: "kata", level: "B2", atLessonId: "u11l2", minutes: 8, ceritaJudul: "Bunga dan Rasa Memiliki",
    title: "Kata Paling Sering B2 · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-6", kind: "kata", level: "B2", atLessonId: "u11l2", minutes: 8, ceritaJudul: "Pameran dan Iklim",
    title: "Kata Paling Sering B2 · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-7", kind: "kata", level: "B2", atLessonId: "u11l3", minutes: 8, ceritaJudul: "Perlahan, Sebuah Ikatan",
    title: "Kata Paling Sering B2 · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-8", kind: "kata", level: "B2", atLessonId: "u12l1", minutes: 8, ceritaJudul: "Saudara dan Fermentasi",
    title: "Kata Paling Sering B2 · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-9", kind: "kata", level: "B2", atLessonId: "u12l1", minutes: 8, ceritaJudul: "Rubrik dan Mahakarya",
    title: "Kata Paling Sering B2 · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-10", kind: "kata", level: "B2", atLessonId: "u12l2", minutes: 8, ceritaJudul: "Visa dan Tengaran",
    title: "Kata Paling Sering B2 · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-11", kind: "kata", level: "B2", atLessonId: "u12l2", minutes: 8, ceritaJudul: "Perbatasan dan Kelelahan Kerja",
    title: "Kata Paling Sering B2 · 9", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-12", kind: "kata", level: "B2", atLessonId: "u12l3", minutes: 8, ceritaJudul: "Kesenjangan Digital",
    title: "Kata Paling Sering B2 · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-13", kind: "kata", level: "B2", atLessonId: "u18l1", minutes: 8, ceritaJudul: "Keinginan Kuat dan Leluhur",
    title: "Kata Paling Sering B2 · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-14", kind: "kata", level: "B2", atLessonId: "u18l1", minutes: 8, ceritaJudul: "Nostalgia dan Algoritma",
    title: "Kata Paling Sering B2 · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-15", kind: "kata", level: "B2", atLessonId: "u18l2", minutes: 8, ceritaJudul: "Bumbu dan Enkripsi",
    title: "Kata Paling Sering B2 · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-16", kind: "kata", level: "B2", atLessonId: "u18l3", minutes: 8, ceritaJudul: "Hak-Hak Pekerja",
    title: "Kata Paling Sering B2 · 15", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-17", kind: "kata", level: "B2", atLessonId: "u18l3", minutes: 8, ceritaJudul: "Lokakarya Kerajinan",
    title: "Kata Paling Sering B2 · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-18", kind: "kata", level: "B2", atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Penerimaan Pajak dan Isolasi",
    title: "Kata Paling Sering B2 · 17", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-19", kind: "kata", level: "B2", atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Keturunan Virtual",
    title: "Kata Paling Sering B2 · 18", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-20", kind: "kata", level: "B2", atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Tenaga Kerja dan Ketangguhan",
    title: "Kata Paling Sering B2 · 19", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-21", kind: "kata", level: "B2", atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Mata Uang dan Integritas",
    title: "Kata Paling Sering B2 · 20", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-22", kind: "kata", level: "B2", atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Keamanan Siber dan Kurs",
    title: "Kata Paling Sering B2 · 21", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-b2-23", kind: "kata", level: "B2", atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Warisan dan Penyewa",
    title: "Kata Paling Sering B2 · 23", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-3", kind: "kata", level: "C1", atLessonId: "u20l1", minutes: 8, ceritaJudul: "Etika Data",
    title: "Kata Paling Sering C1 · 1", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-4", kind: "kata", level: "C1", atLessonId: "u20l1", minutes: 8, ceritaJudul: "Mobilitas Berkelanjutan",
    title: "Kata Paling Sering C1 · 2", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-5", kind: "kata", level: "C1", atLessonId: "u20l2", minutes: 8, ceritaJudul: "Kiriman Uang dan Sumber Terbuka",
    title: "Kata Paling Sering C1 · 3", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-6", kind: "kata", level: "C1", atLessonId: "u20l2", minutes: 8, ceritaJudul: "Bakti Orang Tua",
    title: "Kata Paling Sering C1 · 4", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-7", kind: "kata", level: "C1", atLessonId: "u20l3", minutes: 8, ceritaJudul: "Hujan Berselang",
    title: "Kata Paling Sering C1 · 5", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-8", kind: "kata", level: "C1", atLessonId: "u13l1", minutes: 8, ceritaJudul: "Syukuran Rumah dan Hak Asuh",
    title: "Kata Paling Sering C1 · 6", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-9", kind: "kata", level: "C1", atLessonId: "u13l1", minutes: 8, ceritaJudul: "Budaya Antar-Generasi",
    title: "Kata Paling Sering C1 · 7", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-10", kind: "kata", level: "C1", atLessonId: "u13l3", minutes: 8, ceritaJudul: "Ambivalensi Diagnostik",
    title: "Kata Paling Sering C1 · 8", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-11", kind: "kata", level: "C1", atLessonId: "u21l2", minutes: 8, ceritaJudul: "Jejak Digital",
    title: "Kata Paling Sering C1 · 10", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-12", kind: "kata", level: "C1", atLessonId: "u21l2", minutes: 8, ceritaJudul: "Ketenangan Pengrajin",
    title: "Kata Paling Sering C1 · 11", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-13", kind: "kata", level: "C1", atLessonId: "u21l3", minutes: 8, ceritaJudul: "Festival Warisan",
    title: "Kata Paling Sering C1 · 12", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-14", kind: "kata", level: "C1", atLessonId: "u21l3", minutes: 8, ceritaJudul: "Ekonomi Gig",
    title: "Kata Paling Sering C1 · 13", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-15", kind: "kata", level: "C1", atLessonId: "u22l1", minutes: 8, ceritaJudul: "Nikmati Ekspedisi",
    title: "Kata Paling Sering C1 · 14", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-16", kind: "kata", level: "C1", atLessonId: "u14l1", minutes: 8, ceritaJudul: "Persaingan Saudara",
    title: "Kata Paling Sering C1 · 16", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-17", kind: "kata", level: "C1", atLessonId: "u14l1", minutes: 8, ceritaJudul: "Penyakit Penyerta dan Melankolis",
    title: "Kata Paling Sering C1 · 17", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-c1-18", kind: "kata", level: "C1", atLessonId: "u14l3", minutes: 8, ceritaJudul: "Fenologi dan Gastronomi",
    title: "Kata Paling Sering C1 · 18", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-185", kind: "kata", freqIndex: 184, atLessonId: "u12l1", minutes: 8, ceritaJudul: "Pertimbangkan",
    title: "Kata Paling Sering · 125", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-186", kind: "kata", freqIndex: 185, atLessonId: "u12l1", minutes: 8, ceritaJudul: "Karena Hujan",
    title: "Kata Paling Sering · 126", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-187", kind: "kata", freqIndex: 186, atLessonId: "u12l2", minutes: 8, ceritaJudul: "Setidaknya Sepuluh Menit",
    title: "Kata Paling Sering · 130", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-188", kind: "kata", freqIndex: 187, atLessonId: "u12l2", minutes: 8, ceritaJudul: "Segera",
    title: "Kata Paling Sering · 131", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-189", kind: "kata", freqIndex: 188, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Takut tetapi Bangga",
    title: "Kata Paling Sering · 136", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-190", kind: "kata", freqIndex: 189, atLessonId: "u12l3", minutes: 8, ceritaJudul: "Mampu dan Gemar",
    title: "Kata Paling Sering · 137", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-191", kind: "kata", freqIndex: 190, atLessonId: "u18l1", minutes: 8, ceritaJudul: "Tergantung dan Berkomitmen",
    title: "Kata Paling Sering · 141", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-192", kind: "kata", freqIndex: 191, atLessonId: "u18l1", minutes: 8, ceritaJudul: "Guru Berdedikasi",
    title: "Kata Paling Sering · 142", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-193", kind: "kata", freqIndex: 192, atLessonId: "u18l2", minutes: 8, ceritaJudul: "Penting dan Berkualifikasi",
    title: "Kata Paling Sering · 146", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-194", kind: "kata", freqIndex: 193, atLessonId: "u18l2", minutes: 8, ceritaJudul: "Memulai Usaha",
    title: "Kata Paling Sering · 147", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-195", kind: "kata", freqIndex: 194, atLessonId: "u18l3", minutes: 8, ceritaJudul: "Membuat Keputusan",
    title: "Kata Paling Sering · 151", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-196", kind: "kata", freqIndex: 195, atLessonId: "u18l3", minutes: 8, ceritaJudul: "Ambil Tanggung Jawab",
    title: "Kata Paling Sering · 152", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-197", kind: "kata", freqIndex: 196, atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Berkunjung",
    title: "Kata Paling Sering · 156", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-198", kind: "kata", freqIndex: 197, atLessonId: "b-sekolah-b2-2l1", minutes: 8, ceritaJudul: "Lakukan Terbaik",
    title: "Kata Paling Sering · 157", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-199", kind: "kata", freqIndex: 198, atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Bercakap-cakap",
    title: "Kata Paling Sering · 161", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-200", kind: "kata", freqIndex: 199, atLessonId: "b-kerja-b2-2l1", minutes: 8, ceritaJudul: "Tetap Tenang",
    title: "Kata Paling Sering · 162", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-201", kind: "kata", freqIndex: 200, atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Mengejar Bus",
    title: "Kata Paling Sering · 166", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-202", kind: "kata", freqIndex: 201, atLessonId: "b-uang-b2-2l1", minutes: 8, ceritaJudul: "Ajukan Pertanyaan",
    title: "Kata Paling Sering · 167", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-203", kind: "kata", freqIndex: 202, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Memenuhi Harapan",
    title: "Kata Paling Sering · 172", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-204", kind: "kata", freqIndex: 203, atLessonId: "b-perasaan-b2-2l1", minutes: 8, ceritaJudul: "Pecahkan Misteri",
    title: "Kata Paling Sering · 173", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-205", kind: "kata", freqIndex: 204, atLessonId: "u20l1", minutes: 8, ceritaJudul: "Kehilangan Kesabaran, Hemat Waktu",
    title: "Kata Paling Sering · 177", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-206", kind: "kata", freqIndex: 205, atLessonId: "u20l1", minutes: 8, ceritaJudul: "Lulus Ujian",
    title: "Kata Paling Sering · 178", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-207", kind: "kata", freqIndex: 206, atLessonId: "u20l2", minutes: 8, ceritaJudul: "Bangun Karier",
    title: "Kata Paling Sering · 182", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-208", kind: "kata", freqIndex: 207, atLessonId: "u20l2", minutes: 8, ceritaJudul: "Tingkatkan Kinerja",
    title: "Kata Paling Sering · 183", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-209", kind: "kata", freqIndex: 208, atLessonId: "u20l3", minutes: 8, ceritaJudul: "Kurangi Stres",
    title: "Kata Paling Sering · 187", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-210", kind: "kata", freqIndex: 209, atLessonId: "u20l3", minutes: 8, ceritaJudul: "Dukung Usaha Lokal",
    title: "Kata Paling Sering · 188", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-211", kind: "kata", freqIndex: 210, atLessonId: "u13l1", minutes: 8, ceritaJudul: "Beri Akses",
    title: "Kata Paling Sering · 192", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-212", kind: "kata", freqIndex: 211, atLessonId: "u13l1", minutes: 8, ceritaJudul: "Terima Pelatihan",
    title: "Kata Paling Sering · 193", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-213", kind: "kata", freqIndex: 212, atLessonId: "u13l3", minutes: 8, ceritaJudul: "Belajar dari Kesalahan",
    title: "Kata Paling Sering · 197", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-214", kind: "kata", freqIndex: 213, atLessonId: "u13l3", minutes: 8, ceritaJudul: "Bertahan Kehilangan",
    title: "Kata Paling Sering · 198", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-215", kind: "kata", freqIndex: 214, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Menurut Pendapat Saya",
    title: "Kata Paling Sering · 203", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-216", kind: "kata", freqIndex: 215, atLessonId: "u21l2", minutes: 8, ceritaJudul: "Bersikeras Kualitas",
    title: "Kata Paling Sering · 204", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-217", kind: "kata", freqIndex: 216, atLessonId: "u21l3", minutes: 8, ceritaJudul: "Mengarah Perubahan",
    title: "Kata Paling Sering · 208", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-218", kind: "kata", freqIndex: 217, atLessonId: "u21l3", minutes: 8, ceritaJudul: "Tetapkan Prioritas",
    title: "Kata Paling Sering · 209", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-219", kind: "kata", freqIndex: 218, atLessonId: "u22l1", minutes: 8, ceritaJudul: "Tetap Sehat",
    title: "Kata Paling Sering · 213", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-220", kind: "kata", freqIndex: 219, atLessonId: "u22l1", minutes: 8, ceritaJudul: "Hubungi",
    title: "Kata Paling Sering · 214", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-221", kind: "kata", freqIndex: 220, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Menelepon",
    title: "Kata Paling Sering · 219", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-222", kind: "kata", freqIndex: 221, atLessonId: "u14l1", minutes: 8, ceritaJudul: "Buat Pengumuman",
    title: "Kata Paling Sering · 220", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-223", kind: "kata", freqIndex: 222, atLessonId: "u14l3", minutes: 8, ceritaJudul: "Manfaatkan Hari Ini",
    title: "Kata Paling Sering · 223", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
  { id: "kata-sering-224", kind: "kata", freqIndex: 223, atLessonId: "u14l3", minutes: 8, ceritaJudul: "Santai Saja",
    title: "Kata Paling Sering · 224", desc: "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek: baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat." },
];

// r62: nomor judul checkpoint kata selalu urut mengikuti jalur,
// walau checkpoint kebutuhan bicara dipindah mendahului kata abstrak.
// Id, kata, dan progres tidak berubah; hanya label tampil.
{
  const kataUrut = TEACHER_CHECKPOINTS
    .map((checkpoint, at) => ({ checkpoint, at }))
    .filter(({ checkpoint }) => checkpoint.kind === "kata")
    .sort((a, b) =>
      CORE_PATH_IDS.indexOf(a.checkpoint.atLessonId)
        - CORE_PATH_IDS.indexOf(b.checkpoint.atLessonId)
      || a.at - b.at);
  const perLevel = new Map<string, number>();
  let sering = 0;
  for (const { checkpoint } of kataUrut) {
    // r85 temuan vision r84 (hitungan 11/13 klaim 8): sesi Cerita
    // Kata isinya 13 soal (1 baca + 8 tulis kata + 2 ucap +
    // percakapan + susun kalimat), bukan 8. Labelnya sekarang
    // menyebut 13 soal dan ±8 menit apa adanya.
    checkpoint.minutes = 8;
    if (checkpoint.level) {
      const next = (perLevel.get(checkpoint.level) ?? 0) + 1;
      perLevel.set(checkpoint.level, next);
      // r76 temuan vision r75: judul harus sama isi. Checkpoint
      // kolam bank (neighbour, feel proud, recover quickly,
      // furniture...) adalah kata & frasa kehidupan sehari-hari
      // selevel, BUKAN kata paling sering dipakai — menyebutnya
      // "Kata Paling Sering" menyesatkan. Hanya gelombang
      // frekuensi sungguhan (freqIndex) yang menyandang nama itu.
      checkpoint.title = `Cerita Kata ${checkpoint.level} · ${next}`;
      checkpoint.desc = `8 kata & frasa ${checkpoint.level} kehidupan sehari-hari dalam cerita pendek, 13 soal: pelajari dulu artinya, baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat.`;
    } else {
      sering += 1;
      checkpoint.title = `Kata Paling Sering · ${sering}`;
      checkpoint.desc = "8 kata bahasa Inggris yang paling sering dipakai, hidup dalam cerita pendek, 13 soal: pelajari dulu artinya, baca, tulis dan ucapkan kata intinya, ngobrol, lalu susun kalimat.";
    }
  }
}

// ============================ RUMUS POLA KALIMAT (r18) ============================
// Keluhan pengguna 2026-12-21: "kalau terlalu sedikit dan tidak diulang,
// malah cuma bisa pas belajar doang. Harus ada evaluasi, ulangan, dan
// lain-lain biar cepat ingat terus, rumusnya juga."
//
// Audit r17: 81 pelajaran inti cukup sebagai JALUR (kemampuan baru),
// tapi penguatannya kurang — rumus hanya tersirat di penjelasan, ujian
// unit banyak yang tidak pernah terbuka di jalur inti (unit bank hanya
// diambil satu pelajarannya), tidak ada ulangan/evaluasi di satu pintu,
// dan SRS 1/3/7/16/30/90 hari terlalu renggang untuk pemula absolut.
//
// Rumus di bawah adalah pola kalimat yang benar-benar diajarkan
// pelajaran itu: ditampilkan jelas di pengantar (pola + arti Indonesia
// + contoh + jebakan khas orang Indonesia), dipakai dua kali di dalam
// pelajaran tanpa pilihan (lengkapi polanya, lalu buat kalimat baru),
// masuk jadwal SRS, dan diuji lagi di Ulangan Gugus serta Evaluasi
// Tahap. Kalimat latihannya kombinasi baru dari kata yang sudah
// diajarkan, bukan salinan contoh, supaya yang nempel polanya.
//
// r37: 40 pelajaran inti yang dulu belum punya rumus dilengkapi,
// jadi sekarang 81 dari 81 pelajaran inti punya rumus. Pelajaran
// bank yang pola grammarnya memang pengulangan berjarak (this/these,
// some/any, because, for/since, used to, should have) rumusnya
// berlabel "Ulangi" dan kalimatnya memakai kata tema pelajaran itu,
// bukan pola baru yang belum diajarkan. Id dan urutan pelajaran
// tidak berubah, jadi progres lama tidak disentuh.
export type Rumus = {
  lessonId: string;
  judul: string;
  /** Pola kalimatnya, ditulis seperti rumus. */
  pola: string;
  /** Kapan dipakai, bahasa Indonesia sederhana. */
  arti: string;
  contoh: { en: string; id: string }[];
  /** Kesalahan yang paling sering dibuat orang Indonesia di pola ini. */
  jebakan: string;
  /** Lengkapi pola tanpa pilihan: soal berisi ___, jawab kata yang hilang. */
  isian: { soal: string; jawab: string; en: string; id: string };
  /** Buat kalimat utuh dari ingatan (petunjuk Indonesia saja). */
  buat: { en: string; id: string }[];
};

export const RUMUS: Rumus[] = [
  // ---- Tahap 1 · Berani bicara (A1) ----
  { lessonId: "u1l1", judul: "Memperkenalkan diri",
    pola: "I am + nama/keterangan  ·  My name is + nama",
    arti: "I am = saya. My name is = nama saya. Tinggal ganti bagian belakangnya.",
    contoh: [{ en: "I am Andi.", id: "Saya Andi." }, { en: "My name is Sari.", id: "Nama saya Sari." }],
    jebakan: "Jangan \"My name Andi\" — kata is tidak boleh hilang.",
    isian: { soal: "My name ___ Budi.", jawab: "is", en: "My name is Budi", id: "Nama saya Budi" },
    buat: [{ en: "My name is Andi", id: "Nama saya Andi" }, { en: "I am Andi", id: "Saya Andi" }] },
  { lessonId: "u1l2", judul: "Kata be: am, is, are",
    pola: "I am  ·  he/she is  ·  you/we/they are  + kata sifat",
    arti: "Untuk bilang keadaan (senang, capek, lapar). Pasangannya tetap, tidak berubah.",
    contoh: [{ en: "I am happy.", id: "Saya senang." }, { en: "She is tired.", id: "Dia capek." }],
    jebakan: "Bahasa Indonesia boleh \"saya senang\", bahasa Inggris wajib ada am: I am happy.",
    isian: { soal: "She ___ hungry.", jawab: "is", en: "She is hungry", id: "Dia (perempuan) lapar" },
    buat: [{ en: "I am tired today", id: "Saya capek hari ini" }, { en: "They are happy", id: "Mereka senang" }] },
  { lessonId: "u1l3", judul: "Asal dan tempat tinggal",
    pola: "I am from + tempat  ·  I live in + kota",
    arti: "From = dari (asal). Live in = tinggal di. Dua kalimat ini menjawab pertanyaan yang paling sering ditanyakan orang.",
    contoh: [{ en: "I am from Indonesia.", id: "Saya dari Indonesia." }, { en: "I live in Surabaya.", id: "Saya tinggal di Surabaya." }],
    jebakan: "Tinggal di kota pakai in, bukan at: live in Surabaya.",
    isian: { soal: "I live ___ Jakarta.", jawab: "in", en: "I live in Jakarta", id: "Saya tinggal di Jakarta" },
    buat: [{ en: "I am from Indonesia", id: "Saya dari Indonesia" }, { en: "I live in Bandung", id: "Saya tinggal di Bandung" }] },
  { lessonId: "u3l1", judul: "Kebiasaan: verb 1, he/she tambah -s",
    pola: "I/you/we/they + verb 1  ·  he/she + verb-s",
    arti: "Untuk kebiasaan dan kenyataan: I eat rice. Khusus he/she, kata kerjanya ditambah -s: she eats.",
    contoh: [{ en: "I eat rice every day.", id: "Saya makan nasi setiap hari." }, { en: "He drinks tea.", id: "Dia minum teh." }],
    jebakan: "Jangan \"she eat\" — he/she selalu verb-s: she eats, he goes.",
    isian: { soal: "He ___ rice every day. (makan)", jawab: "eats", en: "He eats rice every day", id: "Dia (laki-laki) makan nasi setiap hari" },
    buat: [{ en: "I drink water", id: "Saya minum air" }, { en: "She eats fish", id: "Dia (perempuan) makan ikan" }] },
  { lessonId: "u3l2", judul: "Suka, tidak suka, bertanya",
    pola: "I like + benda  ·  I don't like + benda  ·  Do you like + benda?",
    arti: "Don't = tidak. Pertanyaan kebiasaan dimulai Do you, jawabnya Yes, I do / No, I don't.",
    contoh: [{ en: "I like coffee.", id: "Saya suka kopi." }, { en: "Do you like tea?", id: "Kamu suka teh?" }],
    jebakan: "Jangan \"I not like\" — yang benar I don't like.",
    isian: { soal: "I ___ like spicy food. (tidak suka)", jawab: "don't", en: "I don't like spicy food", id: "Saya tidak suka makanan pedas" },
    buat: [{ en: "I like tea", id: "Saya suka teh" }, { en: "Do you like coffee", id: "Kamu suka kopi?" }] },
  { lessonId: "u3l3", judul: "Memesan dengan sopan",
    pola: "Can I have + pesanan + please?  ·  I would like + pesanan",
    arti: "Dua kalimat ini cukup untuk memesan apa pun di warung, kafe, dan toko.",
    contoh: [{ en: "Can I have fried rice, please?", id: "Boleh saya pesan nasi goreng?" }, { en: "I would like a glass of water.", id: "Saya mau segelas air." }],
    jebakan: "Please di akhir membuat kalimatmu sopan, jangan dihilangkan.",
    isian: { soal: "Can I ___ a glass of water, please?", jawab: "have", en: "Can I have a glass of water please", id: "Boleh saya minta segelas air?" },
    buat: [{ en: "I would like tea", id: "Saya mau teh (sopan)" }, { en: "Can I have bread please", id: "Boleh saya pesan roti?" }] },
  { lessonId: "u4l1", judul: "Rutinitas hariku",
    pola: "subjek + verb 1 + at + jam  ·  in the morning / at night",
    arti: "Kebiasaan tiap hari memakai verb 1: I wake up at five. Khusus he/she verbnya tambah -s atau -es: she goes.",
    contoh: [{ en: "I wake up at five.", id: "Saya bangun jam lima." }, { en: "She goes to school in the morning.", id: "Dia (perempuan) pergi ke sekolah di pagi hari." }],
    jebakan: "Jangan \"I am wake up\" — rutinitas tanpa am: I wake up. Malam hari pasangannya at night.",
    isian: { soal: "She ___ to school every day. (pergi)", jawab: "goes", en: "She goes to school every day", id: "Dia (perempuan) pergi ke sekolah setiap hari" },
    buat: [{ en: "He works in the morning", id: "Dia (laki-laki) bekerja di pagi hari" }, { en: "I sleep at night", id: "Saya tidur di malam hari" }] },
  { lessonId: "u4l3", judul: "Sedang terjadi sekarang",
    pola: "am/is/are + verb-ing",
    arti: "Untuk yang sedang dilakukan saat ini: I am learning = saya sedang belajar.",
    contoh: [{ en: "I am learning English now.", id: "Saya sedang belajar bahasa Inggris sekarang." }, { en: "She is cooking.", id: "Dia sedang memasak." }],
    jebakan: "Untuk sedang: am/is/are + verb-ing, jangan \"I learning\". Tapi -ing tidak selalu sedang: I like swimming = saya suka berenang.",
    isian: { soal: "I ___ learning English now.", jawab: "am", en: "I am learning English now", id: "Saya sedang belajar bahasa Inggris sekarang" },
    buat: [{ en: "She is cooking now", id: "Dia (perempuan) sedang memasak sekarang" }, { en: "We are eating", id: "Kami sedang makan" }] },
  { lessonId: "u2l1", judul: "Ini satu, ini banyak",
    pola: "This is + satu  ·  These are + banyak",
    arti: "This is my father (satu orang). These are my friends (banyak).",
    contoh: [{ en: "This is my mother.", id: "Ini ibu saya." }, { en: "These are my friends.", id: "Ini teman-teman saya." }],
    jebakan: "Banyak tidak boleh this is: these are my friends.",
    isian: { soal: "These ___ my friends.", jawab: "are", en: "These are my friends", id: "Ini teman-teman saya" },
    buat: [{ en: "This is my father", id: "Ini ayah saya" }, { en: "These are my books", id: "Ini buku-buku saya" }] },
  { lessonId: "u2l3", judul: "Sifat sebelum benda",
    pola: "a + sifat/warna + benda",
    arti: "Kebalikan bahasa Indonesia: buku merah = a red book, warnanya disebut dulu.",
    contoh: [{ en: "a red book", id: "buku merah" }, { en: "a big house", id: "rumah besar" }],
    jebakan: "Jangan \"a book red\" — sifat selalu sebelum bendanya.",
    isian: { soal: "A ___ house. (rumah besar)", jawab: "big", en: "A big house", id: "Rumah besar" },
    buat: [{ en: "This is a red book", id: "Ini buku merah" }, { en: "I have a big bag", id: "Saya punya tas besar" }] },
  { lessonId: "b-sekolah-a1-2l1", judul: "Ini dekat: this dan these",
    pola: "This is + satu benda/orang  ·  These are + banyak benda/orang",
    arti: "This untuk satu yang dekat, these untuk banyak yang dekat: this is my friend, these are my friends.",
    contoh: [{ en: "This is my friend.", id: "Ini teman saya." }, { en: "These are our books.", id: "Ini buku-buku kami." }],
    jebakan: "Banyak tidak boleh this is: these are my friends, bukan these is.",
    isian: { soal: "This ___ my school.", jawab: "is", en: "This is my school", id: "Ini sekolah saya" },
    buat: [{ en: "This is my class", id: "Ini kelas saya" }, { en: "These are your books", id: "Ini buku-buku kamu" }] },
  { lessonId: "b-kerja-a1-2l1", judul: "Ingin: want to",
    pola: "subjek + want to + verb 1  ·  he/she + wants to + verb 1",
    arti: "Want to artinya ingin melakukan: I want to learn English. Sesudah to, verbnya polos.",
    contoh: [{ en: "I want to learn English.", id: "Saya ingin belajar bahasa Inggris." }, { en: "She wants to finish work.", id: "Dia (perempuan) ingin menyelesaikan pekerjaan." }],
    jebakan: "Jangan \"I want learn\" — to-nya wajib, dan sesudahnya verb polos: want to learn.",
    isian: { soal: "I want to ___ English. (belajar)", jawab: "learn", en: "I want to learn English", id: "Saya ingin belajar bahasa Inggris" },
    buat: [{ en: "I want to help you", id: "Saya ingin membantu kamu" }, { en: "He wants to start work", id: "Dia (laki-laki) ingin mulai bekerja" }] },
  { lessonId: "b-uang-a1-1l1", judul: "Bisa dan tidak bisa: can, can't",
    pola: "subjek + can + verb 1  ·  subjek + can't + verb 1",
    arti: "Can = bisa, can't = tidak bisa. Sesudah keduanya verb 1 polos, tanpa to.",
    contoh: [{ en: "I can buy rice.", id: "Saya bisa membeli nasi." }, { en: "She can't buy a big bag.", id: "Dia (perempuan) tidak bisa membeli tas besar." }],
    jebakan: "Jangan \"can to buy\" atau \"she can buys\" — can buy, untuk semua subjek sama.",
    isian: { soal: "I can ___ vegetables at the market. (membeli)", jawab: "buy", en: "I can buy vegetables at the market", id: "Saya bisa membeli sayuran di pasar" },
    buat: [{ en: "She can sell rice", id: "Dia (perempuan) bisa menjual nasi" }, { en: "I can't buy this bag", id: "Saya tidak bisa membeli tas ini" }] },
  { lessonId: "b-perjalanan-a1-2l1", judul: "Bertanya kebiasaan: Do you?",
    pola: "Do you + verb 1?  ·  Yes, I do. / No, I don't.",
    arti: "Pertanyaan ya/tidak tentang kebiasaan dimulai Do you: Do you walk to school?",
    contoh: [{ en: "Do you walk to school?", id: "Apakah kamu berjalan kaki ke sekolah?" }, { en: "Do you like coffee?", id: "Apakah kamu suka kopi?" }],
    jebakan: "Jangan \"Are you walk\" atau \"Do you walks\" — Do you + verb polos.",
    isian: { soal: "___ you walk to school?", jawab: "Do", en: "Do you walk to school", id: "Apakah kamu berjalan kaki ke sekolah?" },
    buat: [{ en: "Do you come here every day", id: "Apakah kamu datang ke sini setiap hari?" }, { en: "I don't walk to school", id: "Saya tidak berjalan kaki ke sekolah" }] },
  { lessonId: "b-kesehatan-a1-2l1", judul: "Kesehatan: air, tidur, dan obat",
    pola: "How many glasses of water?  ·  How much sleep / water?",
    arti: "Di pelajaran Kesehatan ini how many untuk yang bisa dihitung (glasses of water = gelas air), how much untuk yang tidak dihitung satu-satu (sleep = tidur, water = air). Kata kesehatannya: doctor = dokter, medicine = obat, healthy = sehat, pain = nyeri.",
    contoh: [{ en: "How many glasses of water do you drink?", id: "Berapa gelas air yang kamu minum?" }, { en: "How much sleep do you need?", id: "Berapa banyak tidur yang kamu butuhkan?" }],
    jebakan: "Jangan \"how many water\" — air tidak dihitung satu-satu, jadi how much water. Gelasnya bisa dihitung: how many glasses.",
    isian: { soal: "How ___ glasses of water do you drink?", jawab: "many", en: "How many glasses of water do you drink", id: "Berapa gelas air yang kamu minum?" },
    buat: [{ en: "How much water do you drink", id: "Berapa banyak air yang kamu minum?" }, { en: "I need sleep to stay healthy", id: "Saya butuh tidur supaya tetap sehat" }] },
  { lessonId: "b-waktu-a1-1l1", judul: "Bagian hari: in the morning, at night",
    pola: "in + the morning/afternoon  ·  at + night  ·  Today is + keterangan",
    arti: "Pagi dan siang/sore memakai in the, malam memakai at night. Today is a good day = hari ini hari yang baik.",
    contoh: [{ en: "We study in the afternoon.", id: "Kami belajar di siang/sore hari." }, { en: "Today is a good day.", id: "Hari ini adalah hari yang baik." }],
    jebakan: "Jangan \"in night\" untuk kebiasaan malam — pasangannya at night. Pagi wajib ada the: in the morning.",
    isian: { soal: "The village is quiet ___ night.", jawab: "at", en: "The village is quiet at night", id: "Desa itu tenang di malam hari" },
    buat: [{ en: "I study in the morning", id: "Saya belajar di pagi hari" }, { en: "She works at night", id: "Dia (perempuan) bekerja di malam hari" }] },
  { lessonId: "b-hobi-a1-2l1", judul: "Sangat vs terlalu: very, too",
    pola: "very + sifat  ·  too + sifat + to + verb 1",
    arti: "Very = sangat, biasa saja. Too = terlalu, sampai ada akibatnya: too hot to drink, terlalu panas untuk diminum.",
    contoh: [{ en: "This game is very fun.", id: "Permainan ini sangat menyenangkan." }, { en: "The tea is too hot to drink.", id: "Tehnya terlalu panas untuk diminum." }],
    jebakan: "Jangan \"too much hot\" — cukup too hot. Very hot sangat panas, too hot terlalu panas sampai tidak bisa diminum.",
    isian: { soal: "The tea is ___ hot to drink now. (terlalu)", jawab: "too", en: "The tea is too hot to drink now", id: "Tehnya terlalu panas untuk diminum sekarang" },
    buat: [{ en: "This story is very good", id: "Cerita ini sangat bagus" }, { en: "I am too tired to run", id: "Saya terlalu capek untuk berlari" }] },
  { lessonId: "b-teknologi-a1-2l1", judul: "Ulangi this/these untuk bendamu",
    pola: "This is my + satu benda  ·  These are my + banyak benda",
    arti: "Pola yang sama seperti di sekolah, sekarang untuk bendamu: this is my phone, these are my photos.",
    contoh: [{ en: "This is my phone.", id: "Ini HP saya." }, { en: "These are my photos.", id: "Ini foto-foto saya." }],
    jebakan: "Foto banyak memakai these are dan photos pakai -s: these are my photos.",
    isian: { soal: "These are my ___. (foto-foto)", jawab: "photos", en: "These are my photos", id: "Ini foto-foto saya" },
    buat: [{ en: "This is your phone", id: "Ini HP kamu" }, { en: "These are your photos", id: "Ini foto-foto kamu" }] },
  { lessonId: "u4l2", judul: "On hari, at jam, in bagian hari",
    pola: "on + hari  ·  at + jam  ·  in + the morning/afternoon/evening",
    arti: "On Monday, at seven, in the morning. Tiga pasangan ini tetap.",
    contoh: [{ en: "I work on Saturday.", id: "Saya kerja hari Sabtu." }, { en: "I study in the evening.", id: "Saya belajar malam hari." }],
    jebakan: "Hari pakai on, bukan in: on Monday.",
    isian: { soal: "I study English ___ Monday.", jawab: "on", en: "I study English on Monday", id: "Saya belajar bahasa Inggris hari Senin" },
    buat: [{ en: "I rest on Sunday", id: "Saya istirahat hari Minggu" }, { en: "I work in the morning", id: "Saya kerja pagi hari" }] },
  { lessonId: "u15l2", judul: "Bunyi th dan v dalam kalimat",
    pola: "I think + kalimat  ·  Thank you very much  ·  live in a village",
    arti: "Think = saya rasa, thank you = terima kasih, live = tinggal. Bunyi th: lidah di antara gigi. Bunyi v: gigi atas menyentuh bibir bawah.",
    contoh: [{ en: "Thank you very much.", id: "Terima kasih banyak." }, { en: "I think this is good.", id: "Saya rasa ini bagus." }],
    jebakan: "Think bukan tink, very bukan fery. Akhir kata jangan ditelan: worked bunyi t-nya jelas di akhir.",
    isian: { soal: "We ___ in a small village. (tinggal)", jawab: "live", en: "We live in a small village", id: "Kami tinggal di desa kecil" },
    buat: [{ en: "I think it is good", id: "Saya rasa itu bagus" }, { en: "We live in a village", id: "Kami tinggal di desa" }] },
  // ---- Tahap 2 · Cerita & rencana (A2) ----
  { lessonId: "u5l1", judul: "Kemarin: verb 2",
    pola: "subjek + verb 2  (yesterday, last night)",
    arti: "Kejadian yang sudah lewat mengubah kata kerjanya: go menjadi went, eat menjadi ate.",
    contoh: [{ en: "Yesterday I went to the market.", id: "Kemarin saya pergi ke pasar." }, { en: "She ate rice.", id: "Dia makan nasi (tadi)." }],
    jebakan: "Ada yesterday, verb wajib bentuk 2: I went, bukan I go.",
    isian: { soal: "Yesterday, I ___ to the market. (pergi)", jawab: "went", en: "Yesterday I went to the market", id: "Kemarin saya pergi ke pasar" },
    buat: [{ en: "I ate rice yesterday", id: "Kemarin saya makan nasi" }, { en: "She went home", id: "Dia (perempuan) pulang (tadi)" }] },
  { lessonId: "u5l2", judul: "Dulu: was dan were",
    pola: "I/he/she was  ·  you/we/they were  + sifat/tempat",
    arti: "Bentuk lampau dari am/is/are. Kata kerja beraturan tinggal ditambah -ed: work menjadi worked.",
    contoh: [{ en: "I was tired yesterday.", id: "Kemarin saya capek." }, { en: "They were happy.", id: "Mereka senang (waktu itu)." }],
    jebakan: "They was salah — they were.",
    isian: { soal: "They ___ happy yesterday.", jawab: "were", en: "They were happy yesterday", id: "Kemarin mereka senang" },
    buat: [{ en: "I was sick yesterday", id: "Kemarin saya sakit" }, { en: "We were at home", id: "Kami di rumah (waktu itu)" }] },
  { lessonId: "u5l3", judul: "Bertanya kemarin: did + verb 1",
    pola: "Did + subjek + verb 1?  ·  didn't + verb 1",
    arti: "Did sudah menandai lampau, jadi kata kerjanya kembali ke bentuk 1.",
    contoh: [{ en: "Did you go home?", id: "Kamu pulang kemarin?" }, { en: "I didn't go.", id: "Saya tidak pergi." }],
    jebakan: "Jangan \"did you went\" — sesudah did selalu verb 1: did you go.",
    isian: { soal: "Did you ___ to school yesterday? (pergi)", jawab: "go", en: "Did you go to school yesterday", id: "Kamu pergi ke sekolah kemarin?" },
    buat: [{ en: "Did you eat rice", id: "Kamu makan nasi (kemarin)?" }, { en: "I did not go home", id: "Saya tidak pulang" }] },
  { lessonId: "u6l1", judul: "Besok: will + verb 1",
    pola: "subjek + will + verb 1",
    arti: "Janji dan keputusan saat bicara: I will help you = saya akan membantumu.",
    contoh: [{ en: "I will help you tomorrow.", id: "Besok saya akan membantumu." }, { en: "She will come.", id: "Dia akan datang." }],
    jebakan: "Sesudah will tidak ada to: will help, bukan will to help.",
    isian: { soal: "I ___ help you tomorrow.", jawab: "will", en: "I will help you tomorrow", id: "Besok saya akan membantumu" },
    buat: [{ en: "I will study tomorrow", id: "Besok saya akan belajar" }, { en: "We will go home", id: "Kami akan pulang" }] },
  { lessonId: "u6l2", judul: "Rencana pasti: going to",
    pola: "am/is/are + going to + verb 1",
    arti: "Rencana yang sudah diputuskan sebelum bicara: I am going to visit my mother.",
    contoh: [{ en: "She is going to visit us tomorrow.", id: "Besok dia akan mengunjungi kami." }, { en: "I am going to study tonight.", id: "Nanti malam saya akan belajar." }],
    jebakan: "Jangan hilangkan am/is/are: I am going to study.",
    isian: { soal: "She ___ going to visit us tomorrow.", jawab: "is", en: "She is going to visit us tomorrow", id: "Besok dia (perempuan) akan mengunjungi kami" },
    buat: [{ en: "I am going to study tonight", id: "Nanti malam saya akan belajar (rencana)" }, { en: "We are going to go home", id: "Kami akan pulang (rencana)" }] },
  { lessonId: "u6l3", judul: "Bisa, harus, sebaiknya",
    pola: "can / must / should + verb 1",
    arti: "Can = bisa, must = harus, should = sebaiknya. Sesudahnya verb 1 polos.",
    contoh: [{ en: "You must wear a helmet.", id: "Kamu harus pakai helm." }, { en: "She can speak English.", id: "Dia bisa bicara bahasa Inggris." }],
    jebakan: "Sesudah can tidak ada -s dan tidak ada to: she can speak.",
    isian: { soal: "You ___ wear a helmet. It is the rule. (harus)", jawab: "must", en: "You must wear a helmet", id: "Kamu harus pakai helm" },
    buat: [{ en: "I can speak English", id: "Saya bisa bicara bahasa Inggris" }, { en: "You should rest", id: "Kamu sebaiknya istirahat" }] },
  { lessonId: "u7l1", judul: "Bertanya tempat",
    pola: "Where is + satu?  ·  Where are + banyak?  ·  near / next to",
    arti: "Excuse me, where is the station? Jawabannya: It is near the market.",
    contoh: [{ en: "Where is the bank?", id: "Di mana banknya?" }, { en: "The mosque is near the market.", id: "Masjidnya dekat pasar." }],
    jebakan: "Satu tempat pakai is: where is the station.",
    isian: { soal: "Excuse me, where ___ the station?", jawab: "is", en: "Where is the station", id: "Di mana stasiunnya?" },
    buat: [{ en: "Where is the market", id: "Di mana pasarnya?" }, { en: "The bank is near here", id: "Banknya dekat sini" }] },
  { lessonId: "u7l2", judul: "Bertanya harga",
    pola: "How much is + satu?  ·  How much are + banyak?",
    arti: "How much is this bag? Kalau barangnya banyak: how much are these shoes?",
    contoh: [{ en: "How much is this shirt?", id: "Berapa harga baju ini?" }, { en: "These shoes are too expensive.", id: "Sepatu ini terlalu mahal." }],
    jebakan: "Sepatu itu jamak: how much are these shoes.",
    isian: { soal: "How much ___ these shoes?", jawab: "are", en: "How much are these shoes", id: "Berapa harga sepatu ini?" },
    buat: [{ en: "How much is this bag", id: "Berapa harga tas ini?" }, { en: "It is too expensive", id: "Itu terlalu mahal" }] },
  { lessonId: "u7l3", judul: "Lebih dan paling",
    pola: "sifat-er + than  ·  the + sifat-est",
    arti: "Bigger than = lebih besar dari. The biggest = paling besar.",
    contoh: [{ en: "This bag is smaller than that bag.", id: "Tas ini lebih kecil dari tas itu." }, { en: "This is the biggest house.", id: "Ini rumah paling besar." }],
    jebakan: "Better sudah berarti lebih baik — jangan more better.",
    isian: { soal: "A car is ___ than a bicycle. (lebih cepat)", jawab: "faster", en: "A car is faster than a bicycle", id: "Mobil lebih cepat dari sepeda" },
    buat: [{ en: "This bag is bigger", id: "Tas ini lebih besar" }, { en: "She is the tallest", id: "Dia (perempuan) paling tinggi" }] },
  { lessonId: "u16l1", judul: "Bertanya jadwal: does + verb 1",
    pola: "What time does + benda/orang + verb 1?",
    arti: "Does mengambil -s-nya, jadi kata kerjanya polos: does the bus leave?",
    contoh: [{ en: "What time does the train leave?", id: "Jam berapa keretanya berangkat?" }, { en: "The bus arrives at six.", id: "Busnya tiba jam enam." }],
    jebakan: "Jangan \"does the bus leaves\" — sesudah does verb 1 polos.",
    isian: { soal: "What time ___ the bus leave?", jawab: "does", en: "What time does the bus leave", id: "Jam berapa busnya berangkat?" },
    buat: [{ en: "The train arrives at six", id: "Keretanya tiba jam enam" }, { en: "A ticket to Jakarta please", id: "Satu tiket ke Jakarta" }] },
  { lessonId: "u16l2", judul: "Di kendaraan: seat, stop, how long",
    pola: "Excuse me, is this seat free?  ·  Please stop here.  ·  How long does it take?",
    arti: "Is this seat free = kursi ini kosong? Please stop here = tolong berhenti di sini. How long does it take = berapa lama perjalanannya?",
    contoh: [{ en: "Excuse me, is this seat free?", id: "Permisi, kursi ini kosong?" }, { en: "How long does it take?", id: "Berapa lama perjalanannya?" }],
    jebakan: "Free di kursi artinya kosong/tidak ditempati, bukan gratis. Pertanyaannya does it take, bukan it takes.",
    isian: { soal: "How long ___ it take?", jawab: "does", en: "How long does it take", id: "Berapa lama perjalanannya?" },
    buat: [{ en: "Please stop here", id: "Tolong berhenti di sini" }, { en: "Is this seat free", id: "Apakah kursi ini kosong?" }] },
  { lessonId: "u16l3", judul: "Check-in: I have a reservation",
    pola: "I have a reservation for tonight  ·  Do you have a room for + waktu  ·  stay for + lama waktu",
    arti: "I have a reservation = saya sudah pesan. Stay for two nights = menginap selama dua malam.",
    contoh: [{ en: "I have a reservation for tonight.", id: "Saya sudah pesan untuk malam ini." }, { en: "Do you have a room with a bathroom?", id: "Ada kamar dengan kamar mandi?" }],
    jebakan: "Lama menginap memakai for: stay for two nights, bukan stay since two nights. Reservation memakai a.",
    isian: { soal: "I stay here ___ two nights.", jawab: "for", en: "I stay here for two nights", id: "Saya menginap di sini selama dua malam" },
    buat: [{ en: "Do you have a room tonight", id: "Ada kamar untuk malam ini?" }, { en: "Breakfast is at seven", id: "Sarapan jam tujuh" }] },
  { lessonId: "b-sekolah-a2-2l1", judul: "Some dan any",
    pola: "some + benda jamak  ·  any + benda jamak",
    arti: "Some untuk kalimat biasa: I have some questions. Any untuk pertanyaan dan kalimat tidak: do you have any questions?",
    contoh: [{ en: "She has some books.", id: "Dia (perempuan) punya beberapa buku." }, { en: "Do you have any questions?", id: "Apakah kamu punya pertanyaan?" }],
    jebakan: "Kalimat tidak memakai any: I don't have any questions, bukan some.",
    isian: { soal: "Do you have ___ questions?", jawab: "any", en: "Do you have any questions", id: "Apakah kamu punya pertanyaan?" },
    buat: [{ en: "I don't have any questions", id: "Saya tidak punya pertanyaan" }, { en: "Can you explain this word", id: "Bisakah kamu menjelaskan kata ini?" }] },
  { lessonId: "b-kerja-a2-1l1", judul: "Ulangi will di tempat kerja",
    pola: "subjek + will + verb 1",
    arti: "Pola will yang sama, sekarang untuk janji kerja: we will finish this task today.",
    contoh: [{ en: "We will finish this task today.", id: "Kami akan menyelesaikan tugas ini hari ini." }, { en: "I will help the customer.", id: "Saya akan membantu pelanggan itu." }],
    jebakan: "Jangan \"will to finish\" atau \"will finishes\" — will + verb polos untuk semua subjek.",
    isian: { soal: "I ___ help you tomorrow, I promise.", jawab: "will", en: "I will help you tomorrow", id: "Saya akan membantumu besok" },
    buat: [{ en: "Our team will finish the task", id: "Tim kami akan menyelesaikan tugas itu" }, { en: "She will meet the customer tomorrow", id: "Dia (perempuan) akan bertemu pelanggan itu besok" }] },
  { lessonId: "b-uang-a2-1l1", judul: "Keduanya, salah satu: both, either",
    pola: "Both + benda jamak  ·  either + satu benda",
    arti: "Both = keduanya, verbnya jamak: both prices are cheap. Either = salah satu dari dua, verbnya tunggal: either card is fine.",
    contoh: [{ en: "Both my parents work in the fields.", id: "Kedua orang tua saya bekerja di sawah/ladang." }, { en: "Either card is fine.", id: "Salah satu kartu cocok." }],
    jebakan: "Both are, bukan both is. Either card is, bukan either cards are.",
    isian: { soal: "___ my parents work in the fields. (kedua)", jawab: "Both", en: "Both my parents work in the fields", id: "Kedua orang tua saya bekerja di sawah/ladang" },
    buat: [{ en: "Both prices are cheap", id: "Kedua harga itu murah" }, { en: "Either day is fine", id: "Salah satu hari cocok" }] },
  { lessonId: "b-kesehatan-a2-1l1", judul: "Ulangi did: bertanya kemarin",
    pola: "Did + subjek + verb 1?  ·  Yes, I did. / No, I didn't.",
    arti: "Pola did yang sama, sekarang untuk kesehatan: did you see a doctor yesterday?",
    contoh: [{ en: "Did you visit your grandmother yesterday?", id: "Apakah kamu mengunjungi nenekmu kemarin?" }, { en: "Did you see a doctor yesterday?", id: "Apakah kamu pergi ke dokter kemarin?" }],
    jebakan: "Sesudah did verb kembali polos: did you see, bukan did you saw.",
    isian: { soal: "___ you visit your grandmother yesterday?", jawab: "Did", en: "Did you visit your grandmother yesterday", id: "Apakah kamu mengunjungi nenekmu kemarin?" },
    buat: [{ en: "Did you sleep well last night", id: "Apakah kamu tidur nyenyak tadi malam?" }, { en: "I didn't go to the hospital", id: "Saya tidak pergi ke rumah sakit" }] },
  { lessonId: "b-waktu-a2-2l1", judul: "Harus vs sebaiknya: must, should",
    pola: "must + verb 1  ·  should + verb 1",
    arti: "Must = harus, kuat dan wajib. Should = sebaiknya, saran. Sesudah keduanya verb polos.",
    contoh: [{ en: "You should rest when you are sick.", id: "Kamu sebaiknya istirahat saat sakit." }, { en: "You must not be late for class.", id: "Kamu tidak boleh terlambat masuk kelas." }],
    jebakan: "Jangan \"should to rest\" — should rest. Must untuk kewajiban, should hanya saran.",
    isian: { soal: "You ___ rest when you are sick. (sebaiknya)", jawab: "should", en: "You should rest when you are sick", id: "Kamu sebaiknya istirahat saat sakit" },
    buat: [{ en: "You must wake up early", id: "Kamu harus bangun pagi-pagi" }, { en: "I should sleep soon", id: "Saya sebaiknya tidur sebentar lagi" }] },
  { lessonId: "b-perasaan-a2-1l1", judul: "Alasan perasaan: because",
    pola: "perasaan + because + kalimat alasan",
    arti: "Because menyambung alasan berupa kalimat utuh: I am nervous because I will speak today.",
    contoh: [{ en: "I am nervous because I will speak today.", id: "Saya gugup karena akan bicara hari ini." }, { en: "She is proud because she can speak English.", id: "Dia (perempuan) bangga karena bisa bicara bahasa Inggris." }],
    jebakan: "Because diikuti kalimat: because I am sick. Because of hanya diikuti benda: because of the rain.",
    isian: { soal: "I was late ___ the bus was slow. (karena)", jawab: "because", en: "I was late because the bus was slow", id: "Saya terlambat karena busnya lambat" },
    buat: [{ en: "I am excited because we will travel", id: "Saya bersemangat karena kami akan bepergian" }, { en: "She is worried because it will rain", id: "Dia (perempuan) khawatir karena akan hujan" }] },
  { lessonId: "b-makanan-a2-1l1", judul: "Ulangi because: alasan makanan",
    pola: "I eat / I like + makanan + because + kalimat alasan",
    arti: "Pola because yang sama, sekarang alasan makan dan suka makanan: I eat vegetables because they are healthy.",
    contoh: [{ en: "I like sweet tea because it is delicious.", id: "Saya suka teh manis karena enak." }, { en: "Dinner is important because we eat together.", id: "Makan malam penting karena kami makan bersama." }],
    jebakan: "Because it is spicy, bukan because of it is spicy. Because of hanya untuk benda.",
    isian: { soal: "I eat vegetables ___ they are healthy. (karena)", jawab: "because", en: "I eat vegetables because they are healthy", id: "Saya makan sayuran karena sehat" },
    buat: [{ en: "I don't eat spicy food because my stomach hurts", id: "Saya tidak makan makanan pedas karena perut saya sakit" }, { en: "We eat rice because we are hungry", id: "Kami makan nasi karena kami lapar" }] },
  { lessonId: "b-teknologi-a2-2l1", judul: "Ulangi some/any di teknologi",
    pola: "some + benda jamak  ·  any + benda jamak",
    arti: "Pola some/any yang sama, sekarang untuk foto dan akun: I have some photos, do you have any accounts?",
    contoh: [{ en: "I have some photos on my phone.", id: "Saya punya beberapa foto di HP saya." }, { en: "Do you have any questions about the website?", id: "Apakah kamu punya pertanyaan tentang situs web itu?" }],
    jebakan: "Kalimat tidak memakai any: I don't have any photos, bukan some.",
    isian: { soal: "Do you have ___ photos on your phone?", jawab: "any", en: "Do you have any photos on your phone", id: "Apakah kamu punya foto di HP-mu?" },
    buat: [{ en: "She has some photos", id: "Dia (perempuan) punya beberapa foto" }, { en: "Do you have any accounts", id: "Apakah kamu punya akun?" }] },
  // ---- Tahap 3 · Ngobrol sungguhan (B1) ----
  { lessonId: "u8l1", judul: "Pernah dan sudah: have + verb 3",
    pola: "I/you/we/they have  ·  he/she has  + verb 3",
    arti: "Pengalaman hidup tanpa menyebut kapan: I have eaten sushi = saya pernah makan sushi.",
    contoh: [{ en: "I have eaten sushi before.", id: "Saya pernah makan sushi." }, { en: "She has visited Bali.", id: "Dia pernah ke Bali." }],
    jebakan: "Sesudah have verb 3, bukan verb 2: have gone, bukan have went.",
    isian: { soal: "I have ___ sushi before. (makan, verb 3)", jawab: "eaten", en: "I have eaten sushi before", id: "Saya pernah makan sushi" },
    buat: [{ en: "I have visited Bali", id: "Saya pernah ke Bali" }, { en: "She has finished work", id: "Dia (perempuan) sudah selesai kerja" }] },
  { lessonId: "u8l2", judul: "Since titik awal, for lama waktu",
    pola: "since + 2020/Monday  ·  for + two years  ·  just/already/yet",
    arti: "Since menyebut kapan mulainya, for menyebut berapa lamanya.",
    contoh: [{ en: "I have lived here since 2019.", id: "Saya tinggal di sini sejak 2019." }, { en: "I have learned English for six months.", id: "Saya belajar bahasa Inggris selama enam bulan." }],
    jebakan: "Since two years salah — lama waktu pakai for.",
    isian: { soal: "I have lived here ___ 2019.", jawab: "since", en: "I have lived here since 2019", id: "Saya tinggal di sini sejak 2019" },
    buat: [{ en: "I have just finished work", id: "Saya baru saja selesai kerja" }, { en: "We have known each other for years", id: "Kami sudah saling kenal bertahun-tahun" }] },
  { lessonId: "u8l3", judul: "Ada waktunya verb 2, tidak ada have",
    pola: "yesterday/last week + verb 2  ·  tanpa waktu + have verb 3",
    arti: "I lost my key yesterday. Tapi I have lost my key kalau waktunya tidak disebut.",
    contoh: [{ en: "I lost my key yesterday.", id: "Kemarin kunci saya hilang." }, { en: "I have found it.", id: "Sudah ketemu." }],
    jebakan: "Jangan \"I have seen him yesterday\" — ada yesterday, cukup verb 2.",
    isian: { soal: "I ___ my key yesterday, but I found it. (kehilangan)", jawab: "lost", en: "I lost my key yesterday", id: "Kemarin kunci saya hilang" },
    buat: [{ en: "I have found my key", id: "Kunci saya sudah ketemu" }, { en: "She called me last night", id: "Tadi malam dia (perempuan) menelepon saya" }] },
  { lessonId: "u9l1", judul: "Pendapat plus alasan",
    pola: "I think + pendapat + because + alasan",
    arti: "Pendapat tanpa alasan terdengar lemah. Because menyambung alasannya.",
    contoh: [{ en: "I study English because I want a better job.", id: "Saya belajar bahasa Inggris karena ingin pekerjaan lebih baik." }, { en: "I think practice is important.", id: "Menurut saya latihan itu penting." }],
    jebakan: "Because diikuti kalimat utuh, bukan kata benda saja.",
    isian: { soal: "I study English ___ I want a better job. (karena)", jawab: "because", en: "I study English because I want a better job", id: "Saya belajar bahasa Inggris karena ingin pekerjaan lebih baik" },
    buat: [{ en: "I think practice is important", id: "Menurut saya latihan itu penting" }, { en: "I am happy because I can learn", id: "Saya senang karena bisa belajar" }] },
  { lessonId: "u9l2", judul: "Tetapi, jadi, walaupun",
    pola: "… but …  ·  … so …  ·  Although …, …",
    arti: "But = tetapi, so = jadi, although = walaupun. Tiga kata ini membuat kalimatmu panjang dan dewasa.",
    contoh: [{ en: "I was tired, so I went to bed early.", id: "Saya capek, jadi tidur lebih awal." }, { en: "Although it rained, we went.", id: "Walaupun hujan, kami tetap pergi." }],
    jebakan: "Although dan but tidak dipakai bersamaan dalam satu kalimat.",
    isian: { soal: "I was tired, ___ I went to bed early. (jadi)", jawab: "so", en: "I was tired so I went to bed early", id: "Saya capek, jadi tidur lebih awal" },
    buat: [{ en: "Although it rained we went", id: "Walaupun hujan kami tetap pergi" }, { en: "I am tired but I am happy", id: "Saya capek tetapi senang" }] },
  { lessonId: "u9l3", judul: "Ingin, berharap, memutuskan",
    pola: "want to / hope to / decide to + verb 1",
    arti: "Tiga kata ini selalu diikuti to lalu verb 1: I want to speak fluently.",
    contoh: [{ en: "I want to speak English fluently.", id: "Saya ingin bicara bahasa Inggris dengan lancar." }, { en: "She decided to study abroad.", id: "Dia memutuskan belajar di luar negeri." }],
    jebakan: "Jangan \"I want speak\" — to-nya wajib.",
    isian: { soal: "I want ___ English fluently. (bicara)", jawab: "to speak", en: "I want to speak English fluently", id: "Saya ingin bicara bahasa Inggris dengan lancar" },
    buat: [{ en: "I want to learn English", id: "Saya ingin belajar bahasa Inggris" }, { en: "We decided to move here", id: "Kami memutuskan pindah ke sini" }] },
  { lessonId: "u10l1", judul: "Keluhan: I have a...",
    pola: "I have a + keluhan  ·  My + bagian tubuh + hurts",
    arti: "I have a headache = saya sakit kepala. My throat hurts = tenggorokan saya sakit.",
    contoh: [{ en: "I have a headache.", id: "Saya sakit kepala." }, { en: "My throat hurts.", id: "Tenggorokan saya sakit." }],
    jebakan: "Jangan \"I have headache\" tanpa a, dan jangan \"I am fever\" — I have a fever.",
    isian: { soal: "I have ___ headache.", jawab: "a", en: "I have a headache", id: "Saya sakit kepala" },
    buat: [{ en: "She has a fever today", id: "Dia (perempuan) demam hari ini" }, { en: "You should see a doctor", id: "Kamu sebaiknya ke dokter" }] },
  { lessonId: "u10l2", judul: "Seberapa sering: always, usually, never",
    pola: "subjek + always/usually/often/never + verb 1  ·  How often do you + verb 1?",
    arti: "Always selalu, usually biasanya, often sering, never tidak pernah. Kata ini sebelum verb utama, sesudah am/is/are.",
    contoh: [{ en: "I usually exercise in the morning.", id: "Saya biasanya berolahraga di pagi hari." }, { en: "She never drinks coffee at night.", id: "Dia (perempuan) tidak pernah minum kopi di malam hari." }],
    jebakan: "Urutannya she never drinks, bukan she drinks never. Dengan be: I am always tired.",
    isian: { soal: "He ___ drinks coffee in the morning. (biasanya)", jawab: "usually", en: "He usually drinks coffee in the morning", id: "Dia (laki-laki) biasanya minum kopi di pagi hari" },
    buat: [{ en: "I always wake up early", id: "Saya selalu bangun pagi" }, { en: "How often do you study", id: "Seberapa sering kamu belajar?" }] },
  { lessonId: "u10l3", judul: "Kalau nyata: if + verb 1, will",
    pola: "If + subjek + verb 1, subjek + will + verb 1",
    arti: "Kemungkinan nyata: kalau kamu belajar sungguh-sungguh, kamu akan lulus.",
    contoh: [{ en: "If you study hard, you will pass.", id: "Kalau kamu belajar sungguh-sungguh, kamu akan lulus." }, { en: "If it rains, I will stay home.", id: "Kalau hujan, saya akan di rumah." }],
    jebakan: "Bagian if tidak pakai will: if you study, bukan if you will study.",
    isian: { soal: "If you study hard, you ___ pass.", jawab: "will", en: "If you study hard you will pass", id: "Kalau kamu belajar sungguh-sungguh kamu akan lulus" },
    buat: [{ en: "If it rains I will stay home", id: "Kalau hujan saya akan di rumah" }, { en: "If I practice I will improve", id: "Kalau saya latihan saya akan membaik" }] },
  { lessonId: "u17l1", judul: "Urutan cerita: first, then, finally",
    pola: "First, … Then, … Suddenly, … Finally, …  ·  After + kalimat, …",
    arti: "Penanda urutan membuat cerita runtut. Kejadiannya lampau, jadi verb 2: first we packed, finally we arrived.",
    contoh: [{ en: "First, we packed our bags.", id: "Pertama, kami mengepak tas." }, { en: "Finally, we arrived home safely.", id: "Akhirnya, kami sampai rumah dengan selamat." }],
    jebakan: "Sesudah first/then tetap verb 2: first we packed, bukan pack. Suddenly untuk kejutan, finally untuk penutup.",
    isian: { soal: "___ we arrived home, we cooked dinner. (Setelah)", jawab: "After", en: "After we arrived home we cooked dinner", id: "Setelah sampai rumah kami memasak makan malam" },
    buat: [{ en: "Suddenly the rain started", id: "Tiba-tiba hujan mulai turun" }, { en: "After that we ate dinner", id: "Setelah itu kami makan malam" }] },
  { lessonId: "u17l2", judul: "Dulu biasa: used to",
    pola: "used to + verb 1  (dulu begitu, sekarang tidak)",
    arti: "I used to walk to school = dulu saya biasa jalan kaki ke sekolah.",
    contoh: [{ en: "I used to walk to school.", id: "Dulu saya biasa jalan kaki ke sekolah." }, { en: "We used to live in the city.", id: "Dulu kami tinggal di kota." }],
    jebakan: "Sesudah used to verb 1: used to walk, bukan walked.",
    isian: { soal: "I ___ walk to school when I was a child. (dulu biasa)", jawab: "used to", en: "I used to walk to school", id: "Dulu saya biasa jalan kaki ke sekolah" },
    buat: [{ en: "We used to live in the city", id: "Dulu kami tinggal di kota" }, { en: "She used to cook every day", id: "Dulu dia (perempuan) biasa memasak setiap hari" }] },
  { lessonId: "u17l3", judul: "Latar cerita: was + verb-ing",
    pola: "was/were + verb-ing + when + verb 2",
    arti: "Yang sedang berjalan jadi latar, yang menyela pakai verb 2: I was cooking when the phone rang.",
    contoh: [{ en: "While I was cooking, the phone rang.", id: "Saat saya sedang memasak, telepon berbunyi." }, { en: "They were playing when it started to rain.", id: "Mereka sedang bermain saat hujan mulai turun." }],
    jebakan: "Latarnya was + -ing, kejadian penyela verb 2. Jangan dibalik.",
    isian: { soal: "While she ___ sleeping, the baby cried.", jawab: "was", en: "While she was sleeping the baby cried", id: "Saat dia sedang tidur bayinya menangis" },
    buat: [{ en: "I was cooking when she called", id: "Saya sedang memasak saat dia menelepon" }, { en: "It was raining during the trip", id: "Hujan selama perjalanan" }] },
  { lessonId: "b-sekolah-b1-1l1", judul: "Sudah berapa lama: for dan since",
    pola: "have/has + verb 3 + for + lama waktu  ·  have/has + verb 3 + since + titik awal",
    arti: "For menyebut lamanya (for six months), since menyebut mulainya (since January).",
    contoh: [{ en: "We have practised English for six months.", id: "Kami sudah berlatih bahasa Inggris selama enam bulan." }, { en: "She has improved since January.", id: "Dia (perempuan) sudah membaik sejak Januari." }],
    jebakan: "Jangan \"since six months\" — lama waktu memakai for, titik awal memakai since.",
    isian: { soal: "I have learned English ___ six months.", jawab: "for", en: "I have learned English for six months", id: "Saya sudah belajar bahasa Inggris selama enam bulan" },
    buat: [{ en: "I have studied English since January", id: "Saya sudah belajar bahasa Inggris sejak Januari" }, { en: "We have practised for two years", id: "Kami sudah berlatih selama dua tahun" }] },
  { lessonId: "b-kerja-b1-1l1", judul: "Tempat: ... where ...",
    pola: "tempat + where + subjek + verb",
    arti: "Where menyambung keterangan tempat: the school where I studied, sekolah tempat saya belajar.",
    contoh: [{ en: "This is the school where I studied.", id: "Ini sekolah tempat saya belajar." }, { en: "This is the shop where she works.", id: "Ini toko tempat dia (perempuan) bekerja." }],
    jebakan: "Where untuk tempat, who untuk orang. Jangan tambah there di akhir: where I studied, bukan where I studied there.",
    isian: { soal: "This is the school ___ I studied.", jawab: "where", en: "This is the school where I studied", id: "Ini sekolah tempat saya belajar" },
    buat: [{ en: "This is the village where I was born", id: "Ini desa tempat saya lahir" }, { en: "This is the market where we buy vegetables", id: "Ini pasar tempat kami membeli sayuran" }] },
  { lessonId: "b-uang-b1-1l1", judul: "Begitu sampai: so dan such",
    pola: "so + sifat + that + kalimat  ·  such a + sifat + benda + that + kalimat",
    arti: "So expensive that... = begitu mahal sampai... Such a long journey that... = perjalanan yang begitu panjang sampai...",
    contoh: [{ en: "It was such a long journey that we slept early.", id: "Perjalanannya begitu panjang sampai kami tidur lebih awal." }, { en: "The bag was so expensive that I did not buy it.", id: "Tasnya begitu mahal sampai saya tidak membelinya." }],
    jebakan: "Jangan \"such expensive\" — sifat saja memakai so: so expensive. Such wajib diikuti benda: such a big bag.",
    isian: { soal: "It was ___ a long journey that we slept early.", jawab: "such", en: "It was such a long journey that we slept early", id: "Perjalanannya begitu panjang sampai kami tidur lebih awal" },
    buat: [{ en: "The price was so high that I did not buy it", id: "Harganya begitu tinggi sampai saya tidak membelinya" }, { en: "It was such a cheap bag that she bought it", id: "Itu tas yang begitu murah sampai dia (perempuan) membelinya" }] },
  { lessonId: "b-perjalanan-b1-1l1", judul: "Ulangi used to: dulu biasa bepergian",
    pola: "used to + verb 1  ·  didn't use to + verb 1",
    arti: "Pola used to yang sama, sekarang untuk perjalanan dulu: I used to travel by bus, dulu biasa naik bus, sekarang tidak.",
    contoh: [{ en: "I used to travel by bus.", id: "Dulu saya biasa bepergian naik bus." }, { en: "We didn't use to travel far.", id: "Dulu kami tidak biasa bepergian jauh." }],
    jebakan: "Used to travel, bukan used to travelled. Negatifnya didn't use to, tanpa d pada use.",
    isian: { soal: "I used ___ walk to school.", jawab: "to", en: "I used to walk to school", id: "Dulu saya biasa jalan kaki ke sekolah" },
    buat: [{ en: "She used to explore new places", id: "Dulu dia (perempuan) biasa menjelajahi tempat baru" }, { en: "He didn't use to travel far", id: "Dulu dia (laki-laki) tidak biasa bepergian jauh" }] },
  { lessonId: "b-perasaan-b1-2l1", judul: "Walaupun: although",
    pola: "Although + kalimat, kalimat utama",
    arti: "Although menunjukkan pertentangan: although he was tired, he finished the work — capek, tapi selesai.",
    contoh: [{ en: "Although he was tired, he finished the work.", id: "Walaupun capek, dia (laki-laki) menyelesaikan pekerjaannya." }, { en: "Although she is shy, she speaks English.", id: "Walaupun pemalu, dia (perempuan) bicara bahasa Inggris." }],
    jebakan: "Although dan but tidak dipakai bersamaan. Although diikuti kalimat utuh, despite diikuti benda atau verb-ing.",
    isian: { soal: "___ he was tired, he finished the work. (Walaupun)", jawab: "Although", en: "Although he was tired he finished the work", id: "Walaupun capek dia menyelesaikan pekerjaannya" },
    buat: [{ en: "Although I was nervous I spoke English", id: "Walaupun saya gugup saya bicara bahasa Inggris" }, { en: "She is determined although it is difficult", id: "Dia (perempuan) bertekad walaupun sulit" }] },
  { lessonId: "b-teknologi-b1-1l1", judul: "Ulangi for/since: perangkat dan data",
    pola: "have/has + verb 3 + for + lama waktu  ·  have/has + verb 3 + since + titik awal",
    arti: "Pola for/since yang sama, sekarang untuk perangkat: I have used this device for two years.",
    contoh: [{ en: "I have used this device for two years.", id: "Saya sudah memakai perangkat ini selama dua tahun." }, { en: "She has saved her data since January.", id: "Dia (perempuan) sudah menyimpan datanya sejak Januari." }],
    jebakan: "For two years itu lamanya, since January itu mulainya. Jangan tertukar.",
    isian: { soal: "I have used this phone ___ two years.", jawab: "for", en: "I have used this phone for two years", id: "Saya sudah memakai HP ini selama dua tahun" },
    buat: [{ en: "We have learned online for six months", id: "Kami sudah belajar daring selama enam bulan" }, { en: "She has used this application since January", id: "Dia (perempuan) sudah memakai aplikasi ini sejak Januari" }] },
  // ---- Tahap 4 · Lancar & tepat (B2) ----
  { lessonId: "u11l1", judul: "Seandainya: if + verb 2, would",
    pola: "If + subjek + verb 2, subjek + would + verb 1",
    arti: "Pengandaian yang tidak nyata sekarang: if I had money, I would travel.",
    contoh: [{ en: "If I were you, I would apologize.", id: "Kalau saya jadi kamu, saya akan minta maaf." }, { en: "If I had time, I would help.", id: "Seandainya saya punya waktu, saya akan membantu." }],
    jebakan: "Bagian if pakai verb 2, would hanya di bagian hasil.",
    isian: { soal: "If I ___ you, I would apologize.", jawab: "were", en: "If I were you I would apologize", id: "Kalau saya jadi kamu saya akan minta maaf" },
    buat: [{ en: "If I had time I would help", id: "Seandainya saya punya waktu saya akan membantu" }, { en: "If I were rich I would travel", id: "Seandainya saya kaya saya akan jalan-jalan" }] },
  { lessonId: "u11l2", judul: "Seharusnya dulu: should have",
    pola: "should have + verb 3",
    arti: "Penyesalan tentang yang sudah lewat: I should have called you.",
    contoh: [{ en: "I should have called you yesterday.", id: "Seharusnya kemarin saya meneleponmu." }, { en: "We should have left earlier.", id: "Seharusnya kami berangkat lebih awal." }],
    jebakan: "Sesudah have verb 3: should have called, bukan call.",
    isian: { soal: "I should ___ called you yesterday.", jawab: "have", en: "I should have called you yesterday", id: "Seharusnya kemarin saya meneleponmu" },
    buat: [{ en: "We should have left earlier", id: "Seharusnya kami berangkat lebih awal" }, { en: "I should have studied more", id: "Seharusnya saya belajar lebih banyak" }] },
  { lessonId: "u11l3", judul: "Kata orang: reported speech",
    pola: "He told me (that) + kalimat mundur satu langkah",
    arti: "Am menjadi was, will menjadi would: he told me he was busy.",
    contoh: [{ en: "He told me he was busy.", id: "Dia bilang dia sibuk." }, { en: "She said she would come tomorrow.", id: "Dia bilang dia akan datang besok." }],
    jebakan: "Tell langsung orangnya: told me, bukan told to me.",
    isian: { soal: "He ___ me that he was busy. (memberi tahu)", jawab: "told", en: "He told me he was busy", id: "Dia (laki-laki) bilang dia sibuk" },
    buat: [{ en: "She said she was tired", id: "Dia (perempuan) bilang dia capek" }, { en: "They asked if I was ready", id: "Mereka bertanya apa saya siap" }] },
  { lessonId: "u12l1", judul: "Bertanggung jawab: responsible for",
    pola: "be responsible for + tugas  ·  be in charge of + tim/bagian",
    arti: "Responsible for = bertanggung jawab atas. In charge of = mengurus atau memimpin bagian itu.",
    contoh: [{ en: "I am responsible for the morning shift.", id: "Saya bertanggung jawab atas shift pagi." }, { en: "She is in charge of our team.", id: "Dia (perempuan) mengurus tim kami." }],
    jebakan: "Pasangan tetapnya responsible for, bukan responsible of atau with. In charge of juga pasangan tetap.",
    isian: { soal: "I am responsible ___ the morning shift.", jawab: "for", en: "I am responsible for the morning shift", id: "Saya bertanggung jawab atas shift pagi" },
    buat: [{ en: "He is responsible for the deadline", id: "Dia (laki-laki) bertanggung jawab atas tenggat itu" }, { en: "We are responsible for customers", id: "Kami bertanggung jawab atas pelanggan" }] },
  { lessonId: "u12l2", judul: "Email sopan: I am writing to...",
    pola: "I am writing to + verb 1  ·  Please let me know if …  ·  I look forward to + verb-ing",
    arti: "I am writing to ask = saya menulis untuk bertanya. Please let me know = mohon beri tahu saya. I look forward to your reply = saya menantikan balasan Anda.",
    contoh: [{ en: "I am writing to ask about the job.", id: "Saya menulis untuk bertanya tentang pekerjaan itu." }, { en: "I look forward to your reply.", id: "Saya menantikan balasan Anda." }],
    jebakan: "Look forward to hearing, bukan to hear. To di sini kata depan, jadi sesudahnya verb-ing atau benda.",
    isian: { soal: "I look forward to ___ from you. (mendengar kabar)", jawab: "hearing", en: "I look forward to hearing from you", id: "Saya menantikan kabar dari Anda" },
    buat: [{ en: "Please let me know soon", id: "Mohon beri tahu saya segera" }, { en: "Thank you for your time", id: "Terima kasih atas waktu Anda" }] },
  { lessonId: "u12l3", judul: "Kalimat pasif: be + verb 3",
    pola: "am/is/are/was/were + verb 3",
    arti: "Fokus pada bendanya, bukan pelakunya: the message was sent last night.",
    contoh: [{ en: "The message was sent last night.", id: "Pesannya dikirim tadi malam." }, { en: "English is spoken here.", id: "Bahasa Inggris dipakai di sini." }],
    jebakan: "Pasif wajib ada be: was sent, bukan sent saja.",
    isian: { soal: "The message ___ sent last night.", jawab: "was", en: "The message was sent last night", id: "Pesannya dikirim tadi malam" },
    buat: [{ en: "The door was closed", id: "Pintunya ditutup" }, { en: "English is spoken here", id: "Bahasa Inggris dipakai di sini" }] },
  { lessonId: "u18l1", judul: "Membuka presentasi",
    pola: "My goal today is to + verb 1  ·  I will cover + poin",
    arti: "Pembuka yang jelas membuat pendengar tahu arah bicaramu.",
    contoh: [{ en: "My goal today is to present our results.", id: "Tujuan saya hari ini memaparkan hasil kami." }, { en: "I will cover three main points.", id: "Saya akan membahas tiga poin utama." }],
    jebakan: "Is to present, bukan is present.",
    isian: { soal: "My goal today is ___ present our results.", jawab: "to", en: "My goal today is to present our results", id: "Tujuan saya hari ini memaparkan hasil kami" },
    buat: [{ en: "I will cover three points", id: "Saya akan membahas tiga poin" }, { en: "Thank you for coming today", id: "Terima kasih sudah datang hari ini" }] },
  { lessonId: "u18l2", judul: "Angka naik turun: by",
    pola: "increased / decreased + by + angka",
    arti: "By menyebut selisihnya: sales increased by ten percent.",
    contoh: [{ en: "Sales increased by ten percent.", id: "Penjualan naik sepuluh persen." }, { en: "Costs decreased this year.", id: "Biaya turun tahun ini." }],
    jebakan: "Selisih pakai by, bukan with atau of.",
    isian: { soal: "Sales increased ___ ten percent.", jawab: "by", en: "Sales increased by ten percent", id: "Penjualan naik sepuluh persen" },
    buat: [{ en: "Costs decreased this year", id: "Biaya turun tahun ini" }, { en: "The number remained stable", id: "Angkanya tetap stabil" }] },
  { lessonId: "u18l3", judul: "Menutup dan mengajak",
    pola: "To sum up, …  ·  I recommend that we + verb 1",
    arti: "Ringkasan dulu, lalu ajakan bertindak yang jelas.",
    contoh: [{ en: "To sum up, our plan is ready.", id: "Singkatnya, rencana kami siap." }, { en: "I recommend that we start next week.", id: "Saya sarankan kita mulai minggu depan." }],
    jebakan: "Recommend that we start — bukan recommend us to start.",
    isian: { soal: "I recommend that we ___ next week. (mulai)", jawab: "start", en: "I recommend that we start next week", id: "Saya sarankan kita mulai minggu depan" },
    buat: [{ en: "To sum up our plan is ready", id: "Singkatnya rencana kami siap" }, { en: "Thank you for your attention", id: "Terima kasih atas perhatiannya" }] },
  { lessonId: "b-sekolah-b2-2l1", judul: "Seandainya sekarang: I wish",
    pola: "I wish + subjek + verb 2  ·  I wish I were …",
    arti: "I wish untuk keinginan yang berlawanan dengan kenyataan sekarang: I wish I had more time, nyatanya waktu saya tidak cukup.",
    contoh: [{ en: "I wish I had more time to study.", id: "Seandainya saya punya lebih banyak waktu untuk belajar." }, { en: "I wish I spoke English fluently.", id: "Seandainya saya bicara bahasa Inggris dengan lancar." }],
    jebakan: "Jangan \"I wish I have\" untuk sekarang — mundur ke verb 2: wish I had, wish I spoke, wish I were.",
    isian: { soal: "I wish I ___ more time to study.", jawab: "had", en: "I wish I had more time to study", id: "Seandainya saya punya lebih banyak waktu untuk belajar" },
    buat: [{ en: "I wish I had a larger vocabulary", id: "Seandainya saya punya kosakata yang lebih besar" }, { en: "I wish I could graduate this year", id: "Seandainya saya bisa lulus tahun ini" }] },
  { lessonId: "b-kerja-b2-2l1", judul: "Penekanan: What I need is...",
    pola: "What + subjek + verb + is + penekanan  ·  It was + orang + who + verb",
    arti: "What I need is rest menekankan kebutuhannya. It was Budi who helped me menekankan pelakunya.",
    contoh: [{ en: "What I need is a good rest.", id: "Yang saya butuhkan adalah istirahat yang cukup." }, { en: "It was Budi who helped me.", id: "Budilah yang membantu saya." }],
    jebakan: "What I need is, bukan are — yang ditekankan satu hal. Sesudah it was + orang memakai who.",
    isian: { soal: "___ I need is a good rest.", jawab: "What", en: "What I need is a good rest", id: "Yang saya butuhkan adalah istirahat yang cukup" },
    buat: [{ en: "What we need is honest feedback", id: "Yang kami butuhkan adalah masukan jujur" }, { en: "It was my colleague who helped me", id: "Rekan kerja sayalah yang membantu saya" }] },
  { lessonId: "b-uang-b2-2l1", judul: "Ulangi should have: keputusan uang",
    pola: "should have + verb 3  ·  shouldn't have + verb 3",
    arti: "Pola penyesalan yang sama, sekarang untuk uang: I should have saved more, seharusnya saya menabung lebih banyak.",
    contoh: [{ en: "I should have saved more money.", id: "Seharusnya saya menabung lebih banyak uang." }, { en: "She shouldn't have spent all her money.", id: "Dia (perempuan) seharusnya tidak menghabiskan semua uangnya." }],
    jebakan: "Should have saved, bukan should have save. Shouldn't have spent = seharusnya tidak menghabiskan.",
    isian: { soal: "We should have ___ earlier. (berangkat)", jawab: "left", en: "We should have left earlier", id: "Seharusnya kami berangkat lebih awal" },
    buat: [{ en: "She should have invested in skills", id: "Dia (perempuan) seharusnya berinvestasi pada keterampilan" }, { en: "I shouldn't have spent all my money", id: "Saya seharusnya tidak menghabiskan semua uang saya" }] },
  { lessonId: "b-perasaan-b2-2l1", judul: "Penekanan formal: Never have I...",
    pola: "Never + have/has + subjek + verb 3",
    arti: "Never di awal membalik urutan untuk penekanan formal: never have I seen, saya tidak pernah melihat.",
    contoh: [{ en: "Never have I seen such a beautiful village.", id: "Saya tidak pernah melihat desa seindah itu." }, { en: "Never has she overcome such fear.", id: "Dia (perempuan) tidak pernah mengatasi ketakutan seperti itu." }],
    jebakan: "Jangan \"Never I have seen\" — never di awal wajib dibalik: never have I seen.",
    isian: { soal: "Never have I ___ such a beautiful village. (melihat)", jawab: "seen", en: "Never have I seen such a beautiful village", id: "Saya tidak pernah melihat desa seindah itu" },
    buat: [{ en: "Never have I seen such compassion", id: "Saya tidak pernah melihat belas kasih seperti itu" }, { en: "Never have I felt so vulnerable", id: "Saya tidak pernah merasa serentan ini" }] },
  // ---- Tahap 5 · Master (C1 pengenalan) ----
  { lessonId: "u20l1", judul: "Opini hati-hati",
    pola: "Arguably, …  ·  It seems to me that …  ·  To some extent, …",
    arti: "Bahasa mahir tidak mutlak: pendapat diberi pagar supaya adil dan meyakinkan.",
    contoh: [{ en: "Arguably, practice matters more than talent.", id: "Bisa dibilang, latihan lebih penting dari bakat." }, { en: "To some extent, I agree with you.", id: "Sampai batas tertentu, saya setuju denganmu." }],
    jebakan: "Satu pagar saja; jangan menumpuk arguably, maybe, perhaps sekaligus.",
    isian: { soal: "___, daily practice beats rare intensity. (bisa dibilang)", jawab: "Arguably", en: "Arguably practice matters more than talent", id: "Bisa dibilang latihan lebih penting dari bakat" },
    buat: [{ en: "To some extent I agree with you", id: "Sampai batas tertentu saya setuju denganmu" }, { en: "It seems to me that practice works", id: "Menurut saya latihan itu berhasil" }] },
  { lessonId: "u20l2", judul: "Menyela sopan, tetap tegas",
    pola: "Sorry to interrupt, but …  ·  If I may add, …  ·  Let me finish this point.",
    arti: "Sorry to interrupt = maaf menyela. If I may add = izinkan saya menambahkan. Let me finish this point = izinkan saya menyelesaikan poin ini.",
    contoh: [{ en: "Sorry to interrupt, but the figures differ.", id: "Maaf menyela, tapi angkanya berbeda." }, { en: "If I may add, the village needs water first.", id: "Izinkan saya menambahkan, desa itu butuh air dulu." }],
    jebakan: "Frasa bakunya If I may add, bukan if I may to add. Menyela dengan frasa ini untuk koreksi penting, bukan memotong kasar.",
    isian: { soal: "If I ___ add, costs keep rising.", jawab: "may", en: "If I may add costs keep rising", id: "Izinkan saya menambahkan, biaya terus naik" },
    buat: [{ en: "Sorry to interrupt but this matters", id: "Maaf menyela tapi ini penting" }, { en: "If I may add one more point", id: "Izinkan saya menambahkan satu poin lagi" }] },
  { lessonId: "u20l3", judul: "Merangkum diskusi",
    pola: "In short, …  ·  Overall, …  ·  The main point is …",
    arti: "Penutup yang adil menyebut intinya, bukan mengulang semuanya.",
    contoh: [{ en: "In short, we need more time.", id: "Singkatnya, kita butuh lebih banyak waktu." }, { en: "Overall, the plan is sound.", id: "Secara keseluruhan, rencananya masuk akal." }],
    jebakan: "Overall di awal kalimat, lalu koma.",
    isian: { soal: "___, the evidence supports daily practice. (secara keseluruhan)", jawab: "Overall", en: "Overall the plan is sound", id: "Secara keseluruhan rencananya masuk akal" },
    buat: [{ en: "In short we need more time", id: "Singkatnya kita butuh lebih banyak waktu" }, { en: "The main point is clear", id: "Poin utamanya jelas" }] },
  { lessonId: "u13l1", judul: "Phrasal verb: verb + partikel",
    pola: "look up + kata  ·  give up  ·  put off + acara  ·  figure out + masalah",
    arti: "Partikel mengubah artinya: look up mencari arti, give up menyerah, put off menunda, figure out memahami atau memecahkan.",
    contoh: [{ en: "I looked up the word in a dictionary.", id: "Saya mencari arti kata itu di kamus." }, { en: "We put off the meeting until Monday.", id: "Kami menunda rapat sampai Senin." }],
    jebakan: "Artinya tidak bisa ditebak kata per kata: give up bukan memberi ke atas, put off bukan meletakkan.",
    isian: { soal: "I don't know this word. I'll ___ it up.", jawab: "look", en: "I don't know this word I'll look it up", id: "Saya tidak tahu kata ini. Saya akan mencari artinya" },
    buat: [{ en: "Never give up on your dreams", id: "Jangan pernah menyerah pada mimpimu" }, { en: "She came up with a great idea", id: "Dia (perempuan) menemukan ide yang bagus" }] },
  { lessonId: "u13l3", judul: "Permintaan halus",
    pola: "Would you mind + verb-ing?  ·  I was wondering if you could …",
    arti: "Cara paling sopan meminta tolong dalam bahasa Inggris.",
    contoh: [{ en: "Would you mind closing the window?", id: "Bersediakah kamu menutup jendelanya?" }, { en: "I was wondering if you could help me.", id: "Saya bertanya-tanya apa kamu bisa membantu saya." }],
    jebakan: "Sesudah mind verb-ing: mind closing, bukan mind to close.",
    isian: { soal: "Would you mind ___ the door? (menutup)", jawab: "closing", en: "Would you mind closing the door", id: "Bersediakah kamu menutup pintunya?" },
    buat: [{ en: "Would you mind helping me", id: "Bersediakah kamu membantu saya?" }, { en: "To be honest I am tired", id: "Jujur saja saya capek" }] },
  { lessonId: "u21l2", judul: "Menengahi: focus on the problem",
    pola: "Let us focus on + masalah, not + orang  ·  What do you need to + verb 1?",
    arti: "Fokus pada masalahnya, bukan orangnya. Lalu tanya kebutuhannya: what do you need to move forward?",
    contoh: [{ en: "Let us focus on the problem, not the person.", id: "Mari fokus pada masalahnya, bukan orangnya." }, { en: "What do you need to move forward?", id: "Apa yang kamu butuhkan untuk bisa maju?" }],
    jebakan: "Pasangan tetapnya focus on, bukan focus to. Need to move, to-nya wajib.",
    isian: { soal: "Let us focus ___ the problem, not the person.", jawab: "on", en: "Let us focus on the problem not the person", id: "Mari fokus pada masalahnya bukan orangnya" },
    buat: [{ en: "Compromise requires listening first", id: "Kompromi butuh mendengarkan dulu" }, { en: "I hear your frustration and I want to help", id: "Saya mendengar kekesalanmu dan saya ingin membantu" }] },
  { lessonId: "u21l3", judul: "Syarat formal: provided that",
    pola: "kalimat utama, provided (that) + kalimat syarat  ·  If you …, we can …",
    arti: "Provided that = asalkan, syarat formal dalam negosiasi: that works, provided payment is monthly.",
    contoh: [{ en: "That works for us, provided payment is monthly.", id: "Itu cocok bagi kami, asalkan pembayaran bulanan." }, { en: "If you extend the contract, we can lower the price.", id: "Jika Anda memperpanjang kontrak, kami bisa menurunkan harga." }],
    jebakan: "Provided that diikuti kalimat utuh, bukan provided to. Di sini provided artinya asalkan, bukan menyediakan.",
    isian: { soal: "We can start Monday, ___ the contract is signed.", jawab: "provided", en: "We can start Monday provided the contract is signed", id: "Kami bisa mulai Senin asalkan kontraknya ditandatangani" },
    buat: [{ en: "We can lower the price provided payment is monthly", id: "Kami bisa menurunkan harga asalkan pembayaran bulanan" }, { en: "That works provided payment is monthly", id: "Itu cocok asalkan pembayaran bulanan" }] },
  { lessonId: "u22l1", judul: "Menyebut sumber: according to",
    pola: "According to + sumber, + klaim  ·  klaim + lacks evidence",
    arti: "According to the report = menurut laporan itu. The claim lacks evidence = klaim itu kekurangan bukti, belum tentu benar.",
    contoh: [{ en: "According to the ministry, prices fell.", id: "Menurut kementerian, harga turun." }, { en: "The claim lacks solid evidence.", id: "Klaim itu kekurangan bukti kuat." }],
    jebakan: "Pasangan bakunya according to, bukan according with. According to menyebut sumbernya, bukan membuktikan klaimnya benar.",
    isian: { soal: "According ___ the report, prices fell.", jawab: "to", en: "According to the report prices fell", id: "Menurut laporan harga turun" },
    buat: [{ en: "According to the source the claim is unverified", id: "Menurut sumber itu klaimnya belum terverifikasi" }, { en: "That claim lacks evidence", id: "Klaim itu kekurangan bukti" }] },
  { lessonId: "u14l1", judul: "Kerangka argumen",
    pola: "Firstly, … Furthermore, … However, … In conclusion, …",
    arti: "Empat penanda ini membuat argumenmu runtut dari awal sampai akhir.",
    contoh: [{ en: "Firstly, exercise improves health.", id: "Pertama, olahraga menyehatkan." }, { en: "In conclusion, practice makes progress.", id: "Kesimpulannya, latihan membuat kemajuan." }],
    jebakan: "However membuka kalimat baru, bukan menyambung dengan koma saja.",
    isian: { soal: "It is raining. ___, the match will continue. (namun)", jawab: "However", en: "However the match will continue", id: "Namun pertandingannya akan lanjut" },
    buat: [{ en: "In conclusion practice makes progress", id: "Kesimpulannya latihan membuat kemajuan" }, { en: "Furthermore it saves money", id: "Selain itu itu menghemat uang" }] },
  { lessonId: "u14l3", judul: "Despite tanpa of",
    pola: "Despite + benda / verb-ing, …",
    arti: "Despite the rain = meskipun hujan. Meskipun yang ringkas dan dewasa.",
    contoh: [{ en: "Despite the rain, we finished the race.", id: "Meskipun hujan, kami menyelesaikan lombanya." }, { en: "Despite being tired, she continued.", id: "Meskipun capek, dia lanjut." }],
    jebakan: "Despite tidak pernah diikuti of.",
    isian: { soal: "___ the rain, we finished the race. (meskipun)", jawab: "Despite", en: "Despite the rain we finished the race", id: "Meskipun hujan kami menyelesaikan lombanya" },
    buat: [{ en: "Despite being tired she continued", id: "Meskipun capek dia (perempuan) lanjut" }, { en: "Despite the cost we started", id: "Meskipun biayanya kami mulai" }] },
];

export const rumusOf = (lessonId: string): Rumus | undefined =>
  RUMUS.find((r) => r.lessonId === lessonId);
