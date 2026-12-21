// Kurikulum Belajar Bahasa Inggris: CEFR A1 -> C1, bertahap, penjelasan bahasa Indonesia.
// Setiap pelajaran: penjelasan, contoh + terjemahan + catatan penggunaan,
// kosakata, kalimat latihan, poin grammar, dan (sebagian) bacaan/dialog.
// Jenis latihan dibangkitkan dari data ini di exercises.ts.

import {
  BANK_LEVELS, BANK_THEMES, bankWords, type BankLevel, type BankWord,
} from "./wordbank";
import { BANK_A2_DIALOGUES, BANK_EXTRA_DIALOGUES } from "./bankextra";

export type Vocab = { en: string; id: string };
export type Example = { en: string; id: string; note: string };
export type GrammarQ = { q: string; options: string[]; answer: string; why: string };
export type Reading = { text: string; q: string; options: string[]; answer: string };
// Pembicara dialog: karakter tetap Belajar Bahasa Inggris yang mengucapkan kalimat
// pertama, agar avatar + nama di soal percakapan selalu cocok dengan isinya.
export type SpeakerId = "friend" | "seller" | "teacher" | "tourist" | "you";
export type Dialogue = { line: string; speaker: SpeakerId; options: string[]; answer: string; why: string };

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
        explain: "Untuk menyapa, pakai \"Hello\" (halo) atau \"Hi\" (hai, lebih santai). Untuk bilang nama: \"My name is ...\" artinya \"Nama saya ...\". \"I am ...\" juga bisa, artinya \"Saya ...\". Alfabet Inggris sama 26 huruf, tapi bunyinya beda: A dibaca 'ei', E 'i', I 'ai', J 'jei', G 'ji', Y 'wai'. Ketuk tombol suara di kosakata untuk mendengar bunyi yang benar, lalu tirukan.",
        examples: ex([
          ["Hello! My name is Andi.", "Halo! Nama saya Andi.", "Dipakai saat pertama bertemu orang."],
          ["Hi, I am Sari.", "Hai, saya Sari.", "\"Hi\" lebih santai, untuk teman."],
          ["Nice to meet you.", "Senang bertemu kamu.", "Dijawab: \"Nice to meet you too.\""],
        ]),
        vocab: v([["hello", "halo"], ["name", "nama"], ["friend", "teman"], ["morning", "pagi hari"], ["thank you", "terima kasih"], ["goodbye", "selamat tinggal / sampai jumpa"]]),
        sentences: v([
          ["My name is Andi", "Nama saya Andi"],
          ["I am a student", "Saya seorang pelajar"],
          ["Nice to meet you", "Senang bertemu kamu"],
          ["Thank you very much", "Terima kasih banyak"],
        ]),
        grammar: { q: "___ name is Budi.", options: ["My", "I", "Me", "Am"], answer: "My", why: "\"My\" artinya \"-ku / saya punya\". Jadi \"My name\" = nama saya." },
        dialogue: { line: "Hello! My name is Emma. What is your name?", speaker: "tourist", options: ["My name is Andi.", "I am fine, thank you.", "Goodbye, Emma.", "Yes, please."], answer: "My name is Andi.", why: "Emma bertanya nama, jadi jawab dengan nama kamu: \"My name is ...\"" },
      },
      {
        id: "u1l2", title: "Apa Kabar?", goal: "Bertanya dan menjawab kabar",
        explain: "\"How are you?\" artinya \"Apa kabar?\". Jawaban umum: \"I am fine\" (saya baik), \"I am happy\" (saya senang), \"I am tired\" (saya capek). Ingat pola: I am + kata sifat.",
        examples: ex([
          ["How are you today?", "Apa kabarmu hari ini?", "Pertanyaan sopan setiap bertemu."],
          ["I am fine, thank you.", "Saya baik, terima kasih.", "Jawaban paling umum."],
          ["I am tired today.", "Saya capek hari ini.", "Jujur juga boleh, tidak harus selalu \"fine\"."],
        ]),
        vocab: v([["happy", "senang"], ["tired", "capek"], ["hungry", "lapar"], ["thirsty", "haus"], ["sick", "sakit"], ["fine", "baik-baik saja"]]),
        sentences: v([
          ["How are you today", "Apa kabarmu hari ini"],
          ["I am happy today", "Saya senang hari ini"],
          ["I am hungry and thirsty", "Saya lapar dan haus"],
          ["She is sick today", "Dia (perempuan) sakit hari ini"],
        ]),
        grammar: { q: "I ___ happy.", options: ["am", "is", "are", "be"], answer: "am", why: "Untuk \"I\" (saya) pasangannya selalu \"am\": I am." },
        dialogue: { line: "Hi! How are you?", speaker: "friend", options: ["I am fine, thank you.", "My name is fine.", "Yes, I am a student.", "See you tomorrow."], answer: "I am fine, thank you.", why: "\"How are you?\" menanyakan kabar, jawab dengan kondisi kamu." },
      },
      {
        id: "u1l3", title: "Dari Mana Kamu?", goal: "Bilang asal dan tempat tinggal",
        explain: "\"Where are you from?\" = \"Kamu dari mana?\". Jawab: \"I am from Indonesia.\" Untuk tempat tinggal: \"I live in Jakarta.\" Kata \"in\" dipakai sebelum kota/negara.",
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
        grammar: { q: "I live ___ Surabaya.", options: ["in", "on", "at", "from"], answer: "in", why: "Sebelum nama kota pakai \"in\": in Surabaya, in Jakarta." },
        reading: { text: "Hello! My name is Dewi. I am from Indonesia. I live in a small village near the river. My house is small but I am happy.", q: "Where does Dewi live?", options: ["In a small village", "In a big city", "In a school", "Near the sea"], answer: "In a small village" },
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
        grammar: { q: "This ___ my father.", options: ["is", "am", "are", "be"], answer: "is", why: "\"This\" satu orang/benda, pasangannya \"is\"." },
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
        explain: "Angka 1-10: one (1), two (2), three (3), four (4), five (5), six (6), seven (7), eight (8), nine (9), ten (10). Warna diletakkan sebelum benda: \"a red book\" = buku merah. Urutannya kebalik dari bahasa Indonesia!",
        examples: ex([
          ["I have three books.", "Saya punya tiga buku.", "Angka sebelum benda."],
          ["The sky is blue.", "Langitnya biru.", "Warna setelah \"is\" juga bisa."],
          ["She has a green bag.", "Dia punya tas hijau.", "Warna sebelum benda: green bag."],
        ]),
        vocab: v([["one", "satu"], ["two", "dua"], ["three", "tiga"], ["four", "empat"], ["five", "lima"], ["six", "enam"], ["seven", "tujuh"], ["eight", "delapan"], ["nine", "sembilan"], ["ten", "sepuluh"], ["red", "merah"], ["blue", "biru"], ["green", "hijau"], ["yellow", "kuning"], ["black", "hitam"], ["white", "putih"]]),
        sentences: v([
          ["I have two brothers", "Saya punya dua saudara laki-laki"],
          ["The bag is red", "Tasnya berwarna merah"],
          ["She has five books", "Dia punya lima buku"],
          ["The leaves are green", "Daun-daunnya hijau"],
        ]),
        grammar: { q: "A ___ book. (buku merah)", options: ["red", "blue", "green", "yellow"], answer: "red", why: "Warna sebelum benda: a red book (buku merah)." },
        reading: { text: "Rina has a small room. The walls are blue. She has two chairs, one table, and three green books on the table.", q: "How many books does Rina have?", options: ["Three", "Two", "One", "Five"], answer: "Three" },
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
        grammar: { q: "He ___ rice every day.", options: ["eats", "eat", "eating", "ate"], answer: "eats", why: "Untuk he/she, kata kerja tambah -s: he eats." },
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
        grammar: { q: "I ___ like spicy food. (tidak suka)", options: ["don't", "doesn't", "isn't", "am not"], answer: "don't", why: "Untuk \"I\", bentuk tidaknya \"don't\"." },
        dialogue: { line: "Do you like coffee or tea?", speaker: "seller", options: ["I like coffee, please.", "Yes, I am coffee.", "Coffee is a drink.", "I am from coffee."], answer: "I like coffee, please.", why: "Pertanyaan pilihan: jawab salah satu yang kamu suka." },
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
        grammar: { q: "Can I ___ a glass of water?", options: ["have", "has", "having", "had"], answer: "have", why: "Setelah \"can\", kata kerja bentuk dasar: can have." },
        dialogue: { line: "Hello! What would you like?", speaker: "seller", options: ["I would like fried rice, please.", "I am fine, thank you.", "My name is rice.", "Yes, I like it yesterday."], answer: "I would like fried rice, please.", why: "Pelayan bertanya pesananmu, jawab dengan \"I would like ...\"" },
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
        vocab: v([["wake up", "bangun tidur"], ["sleep", "tidur"], ["work", "bekerja"], ["study", "belajar"], ["go", "pergi"], ["come", "datang"]]),
        sentences: v([
          ["I wake up early", "Saya bangun pagi-pagi"],
          ["I study English every day", "Saya belajar bahasa Inggris setiap hari"],
          ["She goes to school", "Dia pergi ke sekolah"],
          ["We sleep at night", "Kami tidur di malam hari"],
        ]),
        grammar: { q: "She ___ to school every day.", options: ["goes", "go", "going", "gone"], answer: "goes", why: "She + goes (go tambah -es)." },
      },
      {
        id: "u4l2", title: "Hari & Jam", goal: "Nama hari dan membaca jam",
        explain: "Hari: Monday (Senin), Tuesday (Selasa), Wednesday (Rabu), Thursday (Kamis), Friday (Jumat), Saturday (Sabtu), Sunday (Minggu). \"On Monday\" = pada hari Senin. \"What time is it?\" = jam berapa sekarang? Tanggal: \"What is the date today?\" (tanggal berapa hari ini?), jawabnya misalnya \"It is 5 May\" (tanggal 5 Mei). Bulan: January, February, March, April, May, June, July, August, September, October, November, December.",
        examples: ex([
          ["Today is Monday.", "Hari ini hari Senin.", "\"Today\" = hari ini."],
          ["I work on Saturday.", "Saya bekerja pada hari Sabtu.", "\"On\" sebelum nama hari."],
          ["It is seven o'clock.", "Sekarang jam tujuh.", "\"O'clock\" untuk jam tepat."],
        ]),
        vocab: v([["today", "hari ini"], ["tomorrow", "besok"], ["Monday", "Senin"], ["Tuesday", "Selasa"], ["Wednesday", "Rabu"], ["Thursday", "Kamis"], ["Friday", "Jumat"], ["Saturday", "Sabtu"], ["Sunday", "Minggu"], ["time", "waktu / jam"]]),
        sentences: v([
          ["Today is a good day", "Hari ini adalah hari yang baik"],
          ["Tomorrow is Sunday", "Besok adalah hari Minggu"],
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
        reading: { text: "It is Sunday morning. Budi is in the kitchen. He is cooking fried rice. His sister is reading a book in the bedroom. Their mother is drinking tea.", q: "What is Budi doing?", options: ["Cooking fried rice", "Reading a book", "Drinking tea", "Sleeping"], answer: "Cooking fried rice" },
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
        dialogue: { line: "Did you watch the film last night?", speaker: "friend", options: ["Yes, I did. It was great!", "Yes, I watch it tomorrow.", "I am watching yesterday.", "No, I am not film."], answer: "Yes, I did. It was great!", why: "Pertanyaan \"Did you...?\" dijawab \"Yes, I did.\"" },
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
        explain: "\"Can\" = bisa: I can swim. \"Must\" = harus (wajib): You must wear a helmet. \"Should\" = sebaiknya (saran): You should rest. Setelah ketiganya, verb 1 tanpa to.",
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
        dialogue: { line: "I feel sick today.", speaker: "friend", options: ["You should rest and drink water.", "You must sick yesterday.", "I can sick too.", "Yes, you are welcome."], answer: "You should rest and drink water.", why: "Memberi saran memakai \"should\"." },
      },
    ],
  },
  {
    id: "u7", cefr: "A2", title: "Kota & Arah", desc: "Bertanya jalan dan belanja",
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
        dialogue: { line: "Excuse me, where is the hospital?", speaker: "tourist", options: ["Go straight and turn right.", "I am fine, thank you.", "Yes, it is a hospital.", "I went there yesterday."], answer: "Go straight and turn right.", why: "Pertanyaan arah dijawab dengan petunjuk jalan." },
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
      },
      {
        id: "u7l3", title: "Lebih Besar, Paling Besar", goal: "Perbandingan: bigger, the biggest",
        explain: "Membandingkan dua benda: tambah -er + than: bigger than (lebih besar dari). Paling: the + -est: the biggest (paling besar). Kata panjang pakai more/most: more expensive, the most expensive.",
        examples: ex([
          ["Jakarta is bigger than my village.", "Jakarta lebih besar dari desa saya.", "Bigger + than."],
          ["This is the cheapest phone.", "Ini HP paling murah.", "The + cheapest."],
          ["English is easier than I thought.", "Bahasa Inggris lebih mudah dari yang saya kira.", "Easy -> easier."],
        ]),
        vocab: v([["bigger", "lebih besar"], ["smaller", "lebih kecil"], ["faster", "lebih cepat"], ["better", "lebih baik"], ["best", "paling baik / terbaik"], ["than", "daripada"]]),
        sentences: v([
          ["My house is bigger than yours", "Rumah saya lebih besar dari rumahmu"],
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
        vocab: v([["ever", "pernah"], ["never", "tidak pernah"], ["visited", "mengunjungi (verb 3)"], ["eaten", "makan (verb 3)"], ["seen", "melihat (verb 3)"], ["experience", "pengalaman"]]),
        sentences: v([
          ["I have visited Bali twice", "Saya sudah mengunjungi Bali dua kali"],
          ["Have you ever eaten sushi", "Pernahkah kamu makan sushi"],
          ["She has never flown before", "Dia belum pernah naik pesawat sebelumnya"],
          ["We have seen that film", "Kami sudah menonton film itu"],
        ]),
        grammar: { q: "I have ___ sushi before.", options: ["eaten", "ate", "eat", "eating"], answer: "eaten", why: "Setelah have, pakai verb 3: eaten." },
      },
      {
        id: "u8l2", title: "Baru Saja & Sudah", goal: "Just, already, yet, since, for",
        explain: "\"Just\" = baru saja: I have just finished. \"Already\" = sudah. \"Yet\" = belum (di akhir kalimat negatif/tanya). \"Since\" + titik waktu (since 2020), \"for\" + lama waktu (for three years).",
        examples: ex([
          ["I have just finished my homework.", "Saya baru saja selesai PR.", "Just di tengah: have just finished."],
          ["Have you eaten yet?", "Apakah kamu sudah makan?", "Yet di akhir pertanyaan."],
          ["I have lived here for ten years.", "Saya sudah tinggal di sini selama sepuluh tahun.", "For + lama waktu."],
        ]),
        vocab: v([["just", "baru saja"], ["already", "sudah"], ["yet", "belum / sudah (tanya)"], ["since", "sejak"], ["for", "selama"], ["finished", "selesai"]]),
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
        dialogue: { line: "What do you think about online learning?", speaker: "teacher", options: ["I think it is useful because it is flexible.", "Yes, I think yesterday.", "Online is a computer.", "I am learning because opinion."], answer: "I think it is useful because it is flexible.", why: "Pendapat + because + alasan." },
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
        dialogue: { line: "What's wrong? You look tired.", speaker: "friend", options: ["I have a headache. I need rest.", "Yes, I am a doctor.", "My name is headache.", "I look tired yesterday tomorrow."], answer: "I have a headache. I need rest.", why: "Jelaskan keluhanmu: I have a ..." },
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
        dialogue: { line: "Could you send me the report today?", speaker: "teacher", options: ["Certainly. I will send it this afternoon.", "Yes, I am report.", "No, yesterday I send it tomorrow.", "The report is a paper."], answer: "Certainly. I will send it this afternoon.", why: "Jawaban sopan profesional: Certainly + janji jelas." },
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
        explain: "Di level C1 kamu bisa: berargumen dengan bukti, memahami nuansa dan idiom, menulis formal, dan berbicara spontan. Kuncinya tetap sama seperti hari pertama: sedikit demi sedikit, setiap hari. Kamu sudah jauh dari titik awal!",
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
        grammar: { q: "We ___ in a small village.", options: ["live", "lives", "living", "lived yesterday"], answer: "live", why: "Untuk we (kami) verb 1 tanpa -s: We live." },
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
        explain: "Di penginapan: \"I have a reservation\" (saya sudah pesan), \"Do you have a room for tonight?\" (ada kamar untuk malam ini?). Kata reservation = pemesanan, tonight = malam ini.",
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
        dialogue: { line: "Good morning. My goal today is to present our sales results.", speaker: "teacher", options: ["Great, please go ahead.", "I am fine, thank you.", "The results are blue.", "See you tomorrow."], answer: "Great, please go ahead.", why: "Go ahead = silakan lanjutkan, respons rapat yang tepat." },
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
        dialogue: { line: "Do you think talent is everything?", speaker: "tourist", answer: "Not exactly. Talent helps, but consistent practice matters more.", options: ["Not exactly. Talent helps, but consistent practice matters more.", "Yes, talent is a thing.", "I think yesterday.", "Talent is expensive."], why: "Jawaban bernuansa mengakui sebagian lalu memberi bobot." },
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
        dialogue: { line: "Your team keeps missing deadlines.", speaker: "teacher", answer: "You are right. Let us look at the causes and fix the schedule together.", options: ["You are right. Let us look at the causes and fix the schedule together.", "Deadlines are dates.", "My team is lazy only.", "Yes, yesterday."], why: "Mengakui masalah lalu mengajak memperbaiki bersama." },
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
        dialogue: { line: "Should schools ban phones entirely?", speaker: "friend", answer: "Not entirely. Clear rules teach responsible use better than bans.", options: ["Not entirely. Clear rules teach responsible use better than bans.", "Phones are evil only.", "Schools are big.", "Yes, yesterday."], why: "Jawaban bernuansa dengan alasan pendidikan." },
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
    { title: "am / is / are", explain: "Pola dasar: I am, he/she/it is, you/we/they are. Contoh: \"She is happy.\"", q: "She ___ my friend.", options: ["is", "am", "are", "be"], answer: "is", why: "Untuk she/he/it pasangannya is." },
    { title: "have / has", explain: "\"Have\" artinya punya. I/you/we/they have, he/she has. Contoh: \"I have a book.\"", q: "He ___ a bicycle.", options: ["has", "have", "is", "are"], answer: "has", why: "Untuk he/she, have berubah jadi has." },
    { title: "can (bisa)", explain: "\"Can\" artinya bisa, diikuti verb 1 tanpa to: \"I can swim.\"", q: "I can ___ English a little.", options: ["speak", "speaks", "spoke", "speaking"], answer: "speak", why: "Setelah can selalu verb 1: can speak." },
    { title: "Verb + s untuk he/she", explain: "Kebiasaan: I play, tapi he/she plays. Tambah -s untuk he/she/it.", q: "She ___ football every Sunday.", options: ["plays", "play", "playing", "played yesterday"], answer: "plays", why: "Untuk she, verb ditambah -s: plays." },
    { title: "Jamak dengan -s", explain: "Lebih dari satu biasanya tambah -s: one book, two books. Pengecualian: child -> children.", q: "I have two ___.", options: ["books", "book", "bookes", "a book"], answer: "books", why: "Two berarti jamak, jadi books." },
    { title: "this / these", explain: "\"This\" untuk satu benda dekat, \"these\" untuk banyak benda dekat.", q: "___ are my friends.", options: ["These", "This", "That is", "It"], answer: "These", why: "Friends jamak dan dekat, jadi these." },
    { title: "in / on / at", explain: "In untuk kota/bulan/ruangan, on untuk hari/meja, at untuk jam/tempat titik.", q: "The book is ___ the table.", options: ["on", "in", "at", "to"], answer: "on", why: "Di atas meja memakai on." },
    { title: "Pertanyaan dengan do", explain: "Tanya kebiasaan: \"Do you like tea?\" Jawab singkat: \"Yes, I do.\"", q: "___ you like coffee?", options: ["Do", "Does you", "Is", "Are you like"], answer: "Do", why: "Untuk you, pertanyaan memakai Do." },
    { title: "a / an", explain: "\"A\" sebelum bunyi konsonan, \"an\" sebelum bunyi vokal: a book, an apple.", q: "I eat ___ apple every day.", options: ["an", "a", "the apple one", "some apple"], answer: "an", why: "Apple diawali bunyi vokal, jadi an." },
    { title: "my / your / his / her", explain: "Kata milik: my (saya), your (kamu), his (dia laki-laki), her (dia perempuan).", q: "This is Sari. ___ bag is blue.", options: ["Her", "His", "My bag is", "Your bag is"], answer: "Her", why: "Sari perempuan, jadi her." },
    { title: "there is / there are", explain: "\"There is\" untuk satu benda, \"there are\" untuk banyak: There is a cat. There are two cats.", q: "___ three books on the table.", options: ["There are", "There is", "It is books", "They is"], answer: "There are", why: "Three books jamak, jadi there are." },
    { title: "want to", explain: "\"Want to\" + verb 1 artinya ingin: I want to learn English.", q: "I want to ___ English.", options: ["learn", "learns", "learned yesterday", "learning to"], answer: "learn", why: "Setelah want to selalu verb 1." },
    { title: "like + -ing", explain: "Kesukaan: like + verb-ing. I like reading. She likes cooking.", q: "She likes ___ in the morning.", options: ["cooking", "cook yesterday", "cooks to", "cook to"], answer: "cooking", why: "Setelah likes untuk kesukaan memakai verb-ing." },
    { title: "How many / How much", explain: "How many untuk benda terhitung (books), how much untuk harga/tak terhitung (money, water).", q: "___ students are in your class?", options: ["How many", "How much", "How is", "How do"], answer: "How many", why: "Students bisa dihitung, jadi how many." },
    { title: "can / cannot", explain: "Can = bisa, cannot/can't = tidak bisa. Keduanya diikuti verb 1.", q: "Birds can ___, but fish cannot.", options: ["fly", "flies", "flew yesterday", "flying to"], answer: "fly", why: "Setelah can memakai verb 1: fly." },
    { title: "very / too", explain: "Very = sangat (netral), too = terlalu (berlebihan): very hot, too hot to drink.", q: "The tea is ___ hot to drink now.", options: ["too", "very to", "much to", "so to"], answer: "too", why: "Terlalu panas untuk diminum: too hot to drink." },
  ],
  A2: [
    { title: "Verb 2 (kemarin)", explain: "Kejadian kemarin memakai verb 2: go -> went, eat -> ate, play -> played.", q: "Yesterday we ___ to the market.", options: ["went", "go", "goes", "gone"], answer: "went", why: "Yesterday = kemarin, jadi verb 2: went." },
    { title: "going to (rencana)", explain: "Rencana yang sudah diputuskan: be going to + verb 1. \"I am going to study tonight.\"", q: "She is going to ___ her grandmother tomorrow.", options: ["visit", "visits", "visited", "visiting yesterday"], answer: "visit", why: "Setelah going to selalu verb 1." },
    { title: "Lebih ... (comparative)", explain: "Membandingkan: bigger than, more expensive than. \"This bag is bigger than that one.\"", q: "Jakarta is ___ than my village.", options: ["bigger", "big", "biggest of all", "more big"], answer: "bigger", why: "Ada than, jadi bentuk comparative: bigger." },
    { title: "must / should", explain: "Must = harus (kuat), should = sebaiknya (saran). Keduanya diikuti verb 1.", q: "You ___ rest when you are sick.", options: ["should", "shoulds", "should to", "should resting"], answer: "should", why: "Should + verb 1 untuk saran." },
    { title: "Seberapa sering", explain: "Always (selalu), usually (biasanya), sometimes (kadang), never (tidak pernah) ditaruh sebelum verb utama.", q: "I ___ drink coffee at night.", options: ["never", "never to", "am never drink", "never drinks"], answer: "never", why: "Never sebelum verb: I never drink." },
    { title: "some / any", explain: "Some untuk kalimat positif, any untuk pertanyaan dan negatif: \"I have some rice. Do you have any?\"", q: "Do you have ___ questions?", options: ["any", "some", "a", "much of"], answer: "any", why: "Dalam pertanyaan biasanya any." },
    { title: "because (karena)", explain: "\"Because\" memberi alasan: \"I stayed home because I was sick.\"", q: "I was late ___ the bus was slow.", options: ["because", "but", "so", "and then"], answer: "because", why: "Bagian kedua adalah alasan, jadi because." },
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
    { title: "Relative clause: where", explain: "Where untuk tempat: the village where I was born.", q: "This is the school ___ I studied.", options: ["where", "which place is", "who", "when place"], answer: "where", why: "School adalah tempat, jadi where." },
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
    { title: "Cleft sentence", explain: "Penekanan: It was Budi who helped me. What I need is rest.", q: "___ I need is a good rest.", options: ["What", "Which thing is", "That what", "It what"], answer: "What", why: "What I need is... menekankan kebutuhan." },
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
      `Mengenal kata ${theme.title.toLowerCase()} level ${level} dan artinya`,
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
  kind: "video" | "speaking";
  atLessonId: string;
  title: string;
  desc: string;
  videoId?: string;
  minutes: number;
};

export const TEACHER_CHECKPOINTS: TeacherCheckpoint[] = [
  { id: "video-bbc-kenalan", kind: "video", atLessonId: "u3l1", videoId: "I_tRSrPru94", minutes: 3,
    title: "Dengar penutur asli berkenalan", desc: "Video BBC 2,5 menit. Tirukan keras-keras, jangan cuma ditonton." },
  { id: "bicara-kenalan", kind: "speaking", atLessonId: "u3l1", minutes: 3,
    title: "Bicara: perkenalkan dirimu", desc: "Empat kalimat dari ingatanmu. Salah tidak apa-apa, mulutmu yang dilatih." },
  { id: "video-rutinitas", kind: "video", atLessonId: "u4l3", videoId: "bq6GBbh3uhU", minutes: 5,
    title: "Dengar rutinitas penutur asli", desc: "Video BBC 5 menit tentang kegiatan dan sarapan, persis materi barumu." },
  { id: "bicara-hariku", kind: "speaking", atLessonId: "u2l1", minutes: 3,
    title: "Bicara: ceritakan harimu", desc: "Makan, kerja, dan yang sedang kamu lakukan — tanpa membaca pilihan." },
  { id: "video-th", kind: "video", atLessonId: "u15l2", videoId: "GpSvNpoq_js", minutes: 3,
    title: "Bunyi th dalam 3 menit", desc: "Bunyi yang tidak ada di bahasa Indonesia, dijelaskan bahasa Indonesia." },
  { id: "bicara-a1", kind: "speaking", atLessonId: "u5l1", minutes: 4,
    title: "Bicara: hidupku sehari-hari", desc: "Gerbang A1. Kalau ini lancar, kamu siap cerita kemarin." },
  { id: "video-verb", kind: "video", atLessonId: "u5l1", videoId: "fN0K-wrGIlk", minutes: 6,
    title: "Verb 1, 2, 3 tanpa mumet", desc: "Enam menit Belajar sama Bule, tepat sebelum kamu membutuhkannya." },
  { id: "bicara-kemarin", kind: "speaking", atLessonId: "u6l1", minutes: 4,
    title: "Bicara: ceritakan kemarin", desc: "Verb 2 dipakai bicara, bukan dihafal dari tabel." },
  { id: "bicara-rencana", kind: "speaking", atLessonId: "u7l1", minutes: 4,
    title: "Bicara: rencanaku", desc: "Besok, bisa, harus, dan sebaiknya dalam kalimatmu sendiri." },
  { id: "bicara-a2", kind: "speaking", atLessonId: "u8l1", minutes: 5,
    title: "Bicara: di kota & perjalanan", desc: "Gerbang A2: tanya arah, belanja, dan menginap." },
  { id: "bicara-pengalaman", kind: "speaking", atLessonId: "u9l1", minutes: 5,
    title: "Bicara: pengalaman hidupku", desc: "Pernah dan sudah, dengan have + verb 3." },
  { id: "bicara-opini", kind: "speaking", atLessonId: "u10l1", minutes: 5,
    title: "Bicara: pendapat + alasanku", desc: "Menurut saya… karena… tetapi… jadi…" },
  { id: "bicara-b1", kind: "speaking", atLessonId: "u11l1", minutes: 6,
    title: "Bicara: cerita utuh", desc: "Gerbang B1: awal, tengah, akhir tanpa berhenti lama." },
  { id: "bicara-kerja", kind: "speaking", atLessonId: "u18l1", minutes: 6,
    title: "Bicara: kerja & teknologi", desc: "Kalimat tempat kerja yang sopan dan jelas." },
  { id: "bicara-b2", kind: "speaking", atLessonId: "u20l1", minutes: 6,
    title: "Bicara: presentasi mini", desc: "Gerbang B2: buka, jelaskan, tutup." },
  { id: "bicara-master", kind: "speaking", atLessonId: "u14l3", minutes: 8,
    title: "Bicara: diskusi & argumen", desc: "Latihan terakhir sebelum ujian akhir jalur guru." },
];
