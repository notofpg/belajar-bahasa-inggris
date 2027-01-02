// Belajar Verb (kata kerja): verb 1, verb 2, verb 3 untuk kata kerja
// yang paling sering dipakai sehari-hari. Penjelasan sederhana:
// - Verb 1: sekarang / kebiasaan.  Contoh: I go to school every day.
// - Verb 2: kemarin / sudah lewat.  Contoh: Yesterday I went to school.
// - Verb 3: sudah pernah / selesai, dipakai setelah have/has.
//   Contoh: I have gone to Bali.
// Kata kerja "beraturan" verb 2 dan 3-nya cukup tambah -ed.
// Kata kerja "tidak beraturan" bentuknya berubah dan perlu dihafal.

export type Verb = {
  v1: string;
  v2: string;
  v3: string;
  /** Arti dalam bahasa Indonesia. */
  id: string;
  /** Contoh kalimat memakai verb 2. */
  example: string;
  exampleId: string;
  regular: boolean;
  note?: string;
};

const irr = (
  v1: string, v2: string, v3: string, id: string,
  example: string, exampleId: string, note?: string,
): Verb => ({ v1, v2, v3, id, example, exampleId, regular: false, note });

const reg = (
  v1: string, v2: string, id: string, example: string, exampleId: string,
): Verb => ({ v1, v2, v3: v2, id, example, exampleId, regular: true });

export const VERBS: Verb[] = [
  // ---- Tidak beraturan: bentuknya berubah, hafalkan bertiga ----
  irr("go", "went", "gone", "pergi", "Yesterday I went to school.", "Kemarin saya pergi ke sekolah."),
  irr("eat", "ate", "eaten", "makan", "Yesterday I ate fried rice.", "Kemarin saya makan nasi goreng."),
  irr("drink", "drank", "drunk", "minum", "She drank a glass of water.", "Dia minum segelas air."),
  irr("see", "saw", "seen", "melihat", "I saw a good film last night.", "Saya menonton film bagus tadi malam."),
  irr("buy", "bought", "bought", "membeli", "We bought a new phone.", "Kami membeli HP baru."),
  irr("come", "came", "come", "datang", "He came to my house yesterday.", "Dia datang ke rumah saya kemarin."),
  irr("take", "took", "taken", "mengambil", "She took my book.", "Dia mengambil buku saya."),
  irr("speak", "spoke", "spoken", "berbicara", "I spoke English yesterday.", "Saya berbicara bahasa Inggris kemarin."),
  irr("write", "wrote", "written", "menulis", "He wrote a letter.", "Dia menulis sebuah surat."),
  irr("read", "read", "read", "membaca", "I read a book last night.", "Saya membaca buku tadi malam.",
    "Tulisannya sama, tapi verb 2 dan 3 dibaca \"red\"."),
  irr("run", "ran", "run", "berlari", "They ran in the park.", "Mereka berlari di taman."),
  irr("swim", "swam", "swum", "berenang", "We swam in the river.", "Kami berenang di sungai."),
  irr("sleep", "slept", "slept", "tidur", "I slept early last night.", "Saya tidur awal tadi malam."),
  irr("give", "gave", "given", "memberi", "She gave me a gift.", "Dia memberi saya hadiah."),
  irr("make", "made", "made", "membuat", "I made coffee this morning.", "Saya membuat kopi pagi ini."),
  irr("do", "did", "done", "melakukan", "I did my homework yesterday.", "Saya mengerjakan PR kemarin."),
  irr("have", "had", "had", "punya", "I had a dog.", "Saya dulu punya seekor anjing."),
  irr("get", "got", "got", "mendapatkan", "I got a message yesterday.", "Saya dapat pesan kemarin."),
  irr("say", "said", "said", "berkata", "He said hello.", "Dia berkata halo."),
  irr("think", "thought", "thought", "berpikir", "I thought about you.", "Saya memikirkan kamu."),
  // ---- Beraturan: verb 2 dan 3 cukup tambah -ed ----
  reg("play", "played", "bermain", "We played football yesterday.", "Kami bermain sepak bola kemarin."),
  reg("work", "worked", "bekerja", "He worked all day.", "Dia bekerja sepanjang hari."),
  reg("watch", "watched", "menonton", "I watched a film last night.", "Saya menonton film tadi malam."),
  reg("study", "studied", "belajar", "She studied English last night.", "Dia belajar bahasa Inggris tadi malam."),
  reg("learn", "learned", "mempelajari", "I learned new words today.", "Saya mempelajari kata baru hari ini."),
  reg("cook", "cooked", "memasak", "Mother cooked rice this morning.", "Ibu memasak nasi pagi ini."),
  reg("help", "helped", "membantu", "He helped me yesterday.", "Dia membantu saya kemarin."),
  reg("visit", "visited", "mengunjungi", "We visited our grandmother.", "Kami mengunjungi nenek kami."),
  irr("bring", "brought", "brought", "membawa", "She brought food for everyone.", "Dia membawa makanan untuk semua orang."),
  irr("teach", "taught", "taught", "mengajar", "Mrs Ratna taught us English yesterday.", "Bu Ratna mengajar kami bahasa Inggris kemarin."),
  irr("catch", "caught", "caught", "menangkap", "He caught a big fish.", "Dia menangkap ikan besar."),
  irr("feel", "felt", "felt", "merasa", "I felt tired last night.", "Saya merasa capek tadi malam."),
  irr("leave", "left", "left", "berangkat / meninggalkan", "The bus left at six.", "Bus berangkat jam enam."),
  irr("meet", "met", "met", "bertemu", "We met our friends at the market.", "Kami bertemu teman-teman di pasar."),
  irr("pay", "paid", "paid", "membayar", "She paid for the vegetables.", "Dia membayar sayurannya."),
  irr("send", "sent", "sent", "mengirim", "I sent a message to my sister.", "Saya mengirim pesan ke saudara perempuan saya."),
  irr("sit", "sat", "sat", "duduk", "We sat under the mango tree.", "Kami duduk di bawah pohon mangga."),
  irr("stand", "stood", "stood", "berdiri", "He stood near the door.", "Dia berdiri dekat pintu."),
  irr("win", "won", "won", "menang", "Our team won the game.", "Tim kami memenangkan permainan."),
  irr("lose", "lost", "lost", "kalah / kehilangan", "I lost my key yesterday.", "Saya kehilangan kunci kemarin."),
  irr("begin", "began", "begun", "mulai", "The lesson began at seven.", "Pelajaran mulai jam tujuh."),
  irr("choose", "chose", "chosen", "memilih", "She chose the red bag.", "Dia memilih tas merah."),
  irr("drive", "drove", "driven", "mengemudi", "Father drove to the city.", "Ayah mengemudi ke kota."),
  irr("forget", "forgot", "forgotten", "lupa", "I forgot my homework.", "Saya lupa PR saya."),
  irr("grow", "grew", "grown", "tumbuh / menanam", "The rice grew fast this season.", "Padi tumbuh cepat musim ini."),
  irr("keep", "kept", "kept", "menyimpan / menjaga", "She kept the letter in her bag.", "Dia menyimpan surat itu di tasnya."),
  irr("know", "knew", "known", "tahu / kenal", "I knew the answer.", "Saya tahu jawabannya."),
  irr("sell", "sold", "sold", "menjual", "They sold bananas at the market.", "Mereka menjual pisang di pasar."),
  irr("tell", "told", "told", "menceritakan / memberi tahu", "Grandmother told us a story.", "Nenek menceritakan kisah kepada kami."),
  irr("understand", "understood", "understood", "mengerti", "I understood the lesson.", "Saya mengerti pelajarannya."),
  irr("wear", "wore", "worn", "memakai (pakaian)", "She wore a blue dress.", "Dia memakai gaun biru."),
  irr("break", "broke", "broken", "mematahkan / merusak", "He broke the glass.", "Dia memecahkan gelas."),
  reg("open", "opened", "membuka", "She opened the window.", "Dia membuka jendela."),
  reg("close", "closed", "menutup", "We closed the shop at nine.", "Kami menutup toko jam sembilan."),
  reg("ask", "asked", "bertanya / meminta", "He asked a good question.", "Dia bertanya pertanyaan yang bagus."),
  reg("answer", "answered", "menjawab", "She answered correctly.", "Dia menjawab dengan benar."),
  reg("wait", "waited", "menunggu", "We waited for the bus.", "Kami menunggu bus."),
  reg("try", "tried", "mencoba", "I tried speaking English today.", "Saya mencoba bicara bahasa Inggris hari ini."),
];
