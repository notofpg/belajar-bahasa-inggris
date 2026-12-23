// Bank Kata Belajar Bahasa Inggris: materi ORIGINAL yang ditulis untuk
// aplikasi ini (bukan salinan Duolingo). Terstruktur per level CEFR
// (A1, A2, B1, B2, C1) dan per tema. Setiap kata punya arti Indonesia dan
// contoh kalimat + terjemahannya; kata kerja menyertakan bentuk 2 dan 3
// (verb 1 = sekarang/biasa, verb 2 = kemarin, verb 3 = sudah/pernah,
// dipakai setelah have/has).
//
// Bank ini dipakai nyata: unit-unit peta level dibangun darinya
// (curriculum.ts) dan soal Latihan Cepat / Tantangan Campuran mengambil
// kata dari sini sesuai tingkat pengguna (exercises.ts).

import { BANK_EXTRA_RAW } from "./bankextra";
import { FREQ_RAW } from "./freqbank";

export type BankLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export const BANK_LEVELS: BankLevel[] = ["A1", "A2", "B1", "B2", "C1"];

/** [Inggris, arti, contoh Inggris, contoh Indonesia, verb2?, verb3?] */
export type BankRow =
  | [string, string, string, string]
  | [string, string, string, string, string, string];

export type BankDialogue = {
  line: string;
  answer: string;
  wrong: [string, string, string];
  why: string;
};

export type BankTheme = {
  id: string;
  title: string;
  en: string;
  icon: string;
  color: string;
  dark: string;
  speaker: "friend" | "seller" | "teacher" | "tourist";
  /** Dialog dasar (A1/A2), menengah (B1), lanjut (B2). */
  dialogues: [BankDialogue, BankDialogue, BankDialogue];
};

export const BANK_THEMES: BankTheme[] = [
  {
    id: "keluarga", title: "Keluarga", en: "family", icon: "users",
    color: "#ff9600", dark: "#e08600", speaker: "friend",
    dialogues: [
      { line: "Who is this in the photo?", answer: "This is my mother.", wrong: ["I am fine, thank you.", "It is ten o'clock.", "Yes, please."], why: "Ditanya siapa orang di foto, jawab dengan memperkenalkan orangnya: \"This is my mother.\"" },
      { line: "How many people are there in your family?", answer: "There are five of us at home.", wrong: ["I live in a village.", "She is my sister.", "We eat together."], why: "\"How many\" menanyakan jumlah, jawab dengan jumlahnya." },
      { line: "Do you still live with your parents?", answer: "No, I moved out last year, but we talk every week.", wrong: ["Yes, she is my mother.", "I have two brothers.", "My family is small."], why: "Pertanyaan ya/tidak tentang tempat tinggal dijawab sesuai keadaanmu, boleh ditambah penjelasan." },
    ],
  },
  {
    id: "makanan", title: "Makanan & Minuman", en: "food and drink", icon: "food",
    color: "#ff4b4b", dark: "#d33131", speaker: "seller",
    dialogues: [
      { line: "What would you like to eat?", answer: "Fried rice, please.", wrong: ["I am hungry.", "Thank you very much.", "See you tomorrow."], why: "Ditanya mau makan apa, sebut makanannya dan tambah \"please\" agar sopan." },
      { line: "Is the soup spicy?", answer: "A little. I can make it mild for you.", wrong: ["Yes, I like soup.", "The soup is hot.", "I want two bowls."], why: "\"Spicy\" = pedas. Jawaban menjelaskan tingkat pedasnya." },
      { line: "I'm allergic to peanuts. Does this dish contain any?", answer: "No, it doesn't, but I'll check with the kitchen to be sure.", wrong: ["Yes, peanuts are delicious.", "I like this dish.", "The dish is cheap."], why: "Alergi itu serius; jawaban yang baik memastikan ke dapur dulu." },
    ],
  },
  {
    id: "rumah", title: "Rumah", en: "home", icon: "home",
    color: "#1cb0f6", dark: "#1899d6", speaker: "friend",
    dialogues: [
      { line: "Where is the bathroom?", answer: "It is next to the kitchen.", wrong: ["I am at home.", "The house is big.", "Yes, it is clean."], why: "\"Where\" menanyakan tempat; jawab lokasinya: next to = di sebelah." },
      { line: "Can you help me clean the living room?", answer: "Sure. I'll sweep the floor first.", wrong: ["The room is clean.", "I like my house.", "It is upstairs."], why: "Diminta bantuan, jawab kesanggupan dan langkah pertamanya." },
      { line: "The roof has been leaking since the rain started.", answer: "We should call someone to fix it before it gets worse.", wrong: ["I like rainy days.", "The roof is red.", "Yes, it rains a lot."], why: "Atap bocor perlu tindakan; \"should\" memberi saran yang tepat." },
    ],
  },
  {
    id: "sekolah", title: "Sekolah & Belajar", en: "school", icon: "school",
    color: "#ce82ff", dark: "#a560d8", speaker: "teacher",
    dialogues: [
      { line: "Do you understand the lesson?", answer: "Not yet. Can you explain it again, please?", wrong: ["Yes, I am a student.", "The book is new.", "I go to school by bus."], why: "Belum paham tidak apa-apa; minta dijelaskan lagi dengan sopan." },
      { line: "Why were you absent yesterday?", answer: "I was sick, so I stayed at home.", wrong: ["I like English.", "Yesterday was Monday.", "My bag is heavy."], why: "\"Why\" menanyakan alasan; jawab alasannya: karena sakit." },
      { line: "How are you preparing for the final exam?", answer: "I review a little every day instead of studying all night.", wrong: ["The exam is difficult.", "I have a new notebook.", "My teacher is kind."], why: "Ditanya cara persiapan, jawab strateginya, bukan sekadar sulitnya." },
    ],
  },
  {
    id: "kerja", title: "Kerja", en: "work", icon: "briefcase",
    color: "#00c2a8", dark: "#009e88", speaker: "teacher",
    dialogues: [
      { line: "What do you do?", answer: "I am a farmer.", wrong: ["I am fine.", "I work hard.", "Yes, I do."], why: "\"What do you do?\" menanyakan pekerjaan, bukan kegiatan saat ini." },
      { line: "Can you finish this report today?", answer: "I'll try. It should be ready by five.", wrong: ["The report is long.", "I finished it yesterday.", "Yes, I can read."], why: "Jawab dengan kesanggupan dan perkiraan waktu selesai." },
      { line: "Why do you want to leave your current job?", answer: "I'm looking for a role where I can grow and take on more responsibility.", wrong: ["My boss is bad.", "I want more money only.", "I don't like working."], why: "Di wawancara, jawab positif: cari kesempatan berkembang, bukan menjelekkan tempat lama." },
    ],
  },
  {
    id: "uang", title: "Uang & Belanja", en: "money and shopping", icon: "coins",
    color: "#58cc02", dark: "#46a302", speaker: "seller",
    dialogues: [
      { line: "How much is this shirt?", answer: "It is fifty thousand rupiah.", wrong: ["It is blue.", "I like this shirt.", "Yes, please."], why: "\"How much\" menanyakan harga; jawab harganya." },
      { line: "Can I pay by card?", answer: "Sorry, we only accept cash and e-wallets.", wrong: ["Yes, the card is red.", "I have a card.", "It is expensive."], why: "Jawaban menjelaskan cara bayar yang diterima toko." },
      { line: "This is more than I budgeted. Is there a cheaper option?", answer: "Yes, the smaller size costs much less and works just as well.", wrong: ["Money is important.", "I bought it yesterday.", "The shop is big."], why: "\"Budget\" = anggaran; penjual menawarkan pilihan lebih murah." },
    ],
  },
  {
    id: "perjalanan", title: "Perjalanan", en: "travel", icon: "rocket",
    color: "#ff86d0", dark: "#d95fb2", speaker: "tourist",
    dialogues: [
      { line: "Excuse me, where is the bus stop?", answer: "It is across the street, near the bank.", wrong: ["I take the bus.", "The bus is fast.", "Yes, I am lost."], why: "Ditanya lokasi, beri arah yang jelas: across the street = di seberang jalan." },
      { line: "What time does the train leave?", answer: "At seven thirty, from platform two.", wrong: ["The train is long.", "I like trains.", "Yesterday morning."], why: "Jawab jam berangkat dan peronnya." },
      { line: "Our flight has been delayed by three hours.", answer: "Then we should tell the hotel we'll arrive late.", wrong: ["I love flying.", "The plane is big.", "We arrived yesterday."], why: "Penerbangan tertunda berdampak ke hotel; beri tahu hotelnya." },
    ],
  },
  {
    id: "kesehatan", title: "Kesehatan", en: "health", icon: "heart",
    color: "#ff4b4b", dark: "#d33131", speaker: "friend",
    dialogues: [
      { line: "What is wrong? You look tired.", answer: "I have a headache.", wrong: ["I am happy.", "It is Monday.", "Yes, please."], why: "Ditanya kenapa, sebut keluhannya: headache = sakit kepala." },
      { line: "How long have you had this cough?", answer: "For three days. It gets worse at night.", wrong: ["I cough every day.", "Yes, I am sick.", "The medicine is bitter."], why: "\"How long\" menanyakan durasi; jawab sudah berapa lama." },
      { line: "The doctor advised me to exercise more and eat less sugar.", answer: "That sounds sensible. Small changes are easier to keep.", wrong: ["Doctors are smart.", "I like sugar.", "Exercise is tiring."], why: "Tanggapi nasihat dokter dengan dukungan yang masuk akal." },
    ],
  },
  {
    id: "waktu", title: "Cuaca & Waktu", en: "weather and time", icon: "cloud",
    color: "#1cb0f6", dark: "#1899d6", speaker: "friend",
    dialogues: [
      { line: "What is the weather like today?", answer: "It is sunny and hot.", wrong: ["It is seven o'clock.", "I like today.", "Yes, it is."], why: "Ditanya cuaca, jawab keadaannya: sunny = cerah, hot = panas." },
      { line: "It looks like rain. Should we bring an umbrella?", answer: "Yes, the sky is very dark.", wrong: ["I like umbrellas.", "It rained yesterday.", "The umbrella is blue."], why: "Langit gelap tanda mau hujan; bawa payung adalah keputusan tepat." },
      { line: "The forecast says the dry season will be longer this year.", answer: "Farmers will need to plan their water carefully.", wrong: ["I like sunny days.", "The season is hot.", "Yes, it is dry."], why: "Musim kemarau panjang berdampak ke petani dan air; tanggapan menunjukkan akibatnya." },
    ],
  },
  {
    id: "perasaan", title: "Perasaan", en: "feelings", icon: "smile",
    color: "#ffc800", dark: "#e0a800", speaker: "friend",
    dialogues: [
      { line: "Are you okay? You look sad.", answer: "I am a little tired, but I am okay.", wrong: ["Yes, I am a student.", "It is a sad day.", "Thank you very much."], why: "Jawab jujur keadaanmu; tidak harus selalu bilang baik-baik saja." },
      { line: "I'm nervous about speaking in front of the class.", answer: "That's normal. Take a deep breath and speak slowly.", wrong: ["I am nervous too yesterday.", "The class is big.", "Yes, speaking is fun."], why: "Gugup itu wajar; beri dukungan dan tips sederhana." },
      { line: "I felt disappointed when the plan was cancelled.", answer: "I understand. We had been looking forward to it for weeks.", wrong: ["Plans are important.", "I cancelled it.", "Yes, it was a plan."], why: "Tanggapi rasa kecewa dengan empati, bukan mengabaikannya." },
    ],
  },
  {
    id: "hobi", title: "Hobi & Hiburan", en: "hobbies", icon: "music",
    color: "#ce82ff", dark: "#a560d8", speaker: "friend",
    dialogues: [
      { line: "What do you do in your free time?", answer: "I play football with my friends.", wrong: ["I am free today.", "Yes, I do.", "It is fun."], why: "Ditanya hobi, sebut kegiatan yang kamu lakukan saat luang." },
      { line: "Have you seen this film before?", answer: "No, this is my first time. Is it good?", wrong: ["I saw it tomorrow.", "Films are fun.", "Yes, I have a film."], why: "\"Have you seen\" menanyakan pengalaman; jawab pernah atau belum." },
      { line: "Learning the guitar takes patience, but I practise a little every day.", answer: "That consistency matters more than long sessions once a month.", wrong: ["Guitars are expensive.", "I played yesterday.", "Music is loud."], why: "Latihan sedikit tapi rutin memang lebih efektif; tanggapan menyetujui alasannya." },
    ],
  },
  {
    id: "teknologi", title: "Teknologi", en: "technology", icon: "phone",
    color: "#2f7d00", dark: "#1f5600", speaker: "friend",
    dialogues: [
      { line: "Can I use your phone?", answer: "Sure. The battery is almost empty, though.", wrong: ["Yes, it is a phone.", "My phone is new.", "I call my mother."], why: "Boleh, tapi beri tahu baterainya hampir habis." },
      { line: "The internet is very slow today.", answer: "Maybe too many people are using it at the same time.", wrong: ["I like the internet.", "It was fast tomorrow.", "Yes, it is a computer."], why: "Tanggapan memberi dugaan penyebab internet lambat." },
      { line: "We should back up these files before updating the system.", answer: "Agreed. Losing them would be a disaster.", wrong: ["Files are important.", "I updated it yesterday.", "The system is new."], why: "\"Back up\" = membuat cadangan; setuju karena risikonya besar." },
    ],
  },
];

export const BANK_WORDS_RAW: Record<string, Partial<Record<BankLevel, BankRow[]>>> = {
  keluarga: {
    A1: [
      ["mother", "ibu", "My mother cooks rice every morning.", "Ibu saya memasak nasi setiap pagi."],
      ["father", "ayah", "My father works in the field.", "Ayah saya bekerja di sawah."],
      ["brother", "saudara laki-laki", "My brother is ten years old.", "Saudara laki-laki saya berumur sepuluh tahun."],
      ["sister", "saudara perempuan", "My sister helps me study.", "Saudara perempuan saya membantu saya belajar."],
      ["baby", "bayi", "The baby is sleeping now.", "Bayi itu sedang tidur sekarang."],
      ["grandmother", "nenek", "My grandmother tells good stories.", "Nenek saya bercerita dengan bagus."],
      ["grandfather", "kakek", "My grandfather drinks coffee in the morning.", "Kakek saya minum kopi di pagi hari."],
      ["child", "anak", "The child plays in the yard.", "Anak itu bermain di halaman."],
      ["husband", "suami", "Her husband is a teacher.", "Suaminya seorang guru."],
      ["wife", "istri", "His wife sells vegetables at the market.", "Istrinya menjual sayur di pasar."],
      ["love", "sayang / cinta", "I love my family very much.", "Saya sangat sayang keluarga saya.", "loved", "loved"],
      ["together", "bersama", "We eat dinner together.", "Kami makan malam bersama."],
    ],
    A2: [
      ["parents", "orang tua", "My parents live in a small village.", "Orang tua saya tinggal di desa kecil."],
      ["daughter", "anak perempuan", "Their daughter studies in the city.", "Anak perempuan mereka belajar di kota."],
      ["son", "anak laki-laki", "His son can ride a bicycle now.", "Anak laki-lakinya sekarang bisa naik sepeda."],
      ["uncle", "paman", "My uncle visited us last week.", "Paman saya mengunjungi kami minggu lalu."],
      ["aunt", "bibi", "My aunt makes delicious cakes.", "Bibi saya membuat kue yang enak."],
      ["cousin", "sepupu", "I played with my cousin yesterday.", "Saya bermain dengan sepupu saya kemarin."],
      ["married", "menikah / sudah menikah", "They got married two years ago.", "Mereka menikah dua tahun lalu."],
      ["visit", "mengunjungi", "We visit our grandmother every Sunday.", "Kami mengunjungi nenek setiap hari Minggu.", "visited", "visited"],
      ["grow up", "tumbuh dewasa", "I grew up in a farming family.", "Saya tumbuh di keluarga petani.", "grew up", "grown up"],
      ["take care of", "merawat / menjaga", "She takes care of her little brother.", "Dia merawat adik laki-lakinya.", "took care of", "have taken care of"],
      ["proud", "bangga", "My parents are proud of me.", "Orang tua saya bangga pada saya."],
      ["birthday", "ulang tahun", "My birthday is in August.", "Ulang tahun saya di bulan Agustus."],
    ],
    B1: [
      ["relative", "kerabat / sanak saudara", "Many relatives came to the wedding.", "Banyak kerabat datang ke pernikahan itu."],
      ["childhood", "masa kecil", "I had a happy childhood in the village.", "Saya punya masa kecil yang bahagia di desa."],
      ["raise", "membesarkan (anak)", "They raised four children on a small income.", "Mereka membesarkan empat anak dengan penghasilan kecil.", "raised", "raised"],
      ["support", "mendukung", "My family supports my decision to study.", "Keluarga saya mendukung keputusan saya untuk belajar.", "supported", "supported"],
      ["argue", "bertengkar / berdebat", "Brothers sometimes argue, but they forgive quickly.", "Saudara kadang bertengkar, tapi cepat memaafkan.", "argued", "argued"],
      ["forgive", "memaafkan", "Please forgive me for being late.", "Tolong maafkan saya karena terlambat.", "forgave", "forgiven"],
      ["trust", "percaya / kepercayaan", "Children need to trust their parents.", "Anak perlu percaya pada orang tuanya.", "trusted", "trusted"],
      ["responsible", "bertanggung jawab", "As the oldest child, I feel responsible for my siblings.", "Sebagai anak tertua, saya merasa bertanggung jawab atas adik-adik saya."],
      ["generation", "generasi", "Three generations live in this house.", "Tiga generasi tinggal di rumah ini."],
      ["tradition", "tradisi", "Eating together is a family tradition.", "Makan bersama adalah tradisi keluarga."],
      ["respect", "menghormati / rasa hormat", "We respect our elders.", "Kami menghormati orang yang lebih tua.", "respected", "respected"],
      ["independent", "mandiri", "She became independent after she got a job.", "Dia menjadi mandiri setelah mendapat pekerjaan."],
    ],
    B2: [
      ["household", "rumah tangga", "He contributes to the household expenses.", "Dia ikut menanggung biaya rumah tangga."],
      ["sibling", "saudara kandung", "I have three siblings, all younger than me.", "Saya punya tiga saudara kandung, semuanya lebih muda dari saya."],
      ["inherit", "mewarisi", "She inherited the land from her grandfather.", "Dia mewarisi tanah itu dari kakeknya.", "inherited", "inherited"],
      ["upbringing", "pola asuh / didikan", "A strict upbringing made him disciplined.", "Didikan yang ketat membuatnya disiplin."],
      ["bond", "ikatan (batin)", "Shared meals strengthen the family bond.", "Makan bersama memperkuat ikatan keluarga."],
      ["neglect", "mengabaikan / menelantarkan", "Busy parents must not neglect their children.", "Orang tua yang sibuk tidak boleh mengabaikan anaknya.", "neglected", "neglected"],
      ["reconcile", "berdamai / rujuk", "After years apart, the brothers finally reconciled.", "Setelah bertahun-tahun berpisah, kedua saudara itu akhirnya berdamai.", "reconciled", "reconciled"],
      ["sacrifice", "pengorbanan / berkorban", "Parents often sacrifice their own comfort for their children.", "Orang tua sering mengorbankan kenyamanannya demi anak.", "sacrificed", "sacrificed"],
      ["ancestor", "leluhur", "We honour our ancestors during the ceremony.", "Kami menghormati leluhur saat upacara."],
      ["descendant", "keturunan", "He is a descendant of the village founder.", "Dia keturunan pendiri desa itu."],
      ["influence", "pengaruh / memengaruhi", "Parents have a strong influence on children's habits.", "Orang tua berpengaruh besar pada kebiasaan anak.", "influenced", "influenced"],
      ["values", "nilai-nilai (hidup)", "Honesty is one of our family values.", "Kejujuran adalah salah satu nilai keluarga kami."],
    ],
  },
  makanan: {
    A1: [
      ["rice", "nasi / beras", "We eat rice every day.", "Kami makan nasi setiap hari."],
      ["water", "air", "Please give me a glass of water.", "Tolong beri saya segelas air."],
      ["bread", "roti", "I eat bread for breakfast.", "Saya makan roti untuk sarapan."],
      ["egg", "telur", "She fries an egg for lunch.", "Dia menggoreng telur untuk makan siang."],
      ["chicken", "ayam", "The chicken soup is hot.", "Sup ayamnya panas."],
      ["fish", "ikan", "My father catches fish in the river.", "Ayah saya menangkap ikan di sungai."],
      ["fruit", "buah", "Mango is my favourite fruit.", "Mangga adalah buah kesukaan saya."],
      ["milk", "susu", "The baby drinks milk.", "Bayi itu minum susu."],
      ["tea", "teh", "Would you like some tea?", "Apakah kamu mau minum teh?"],
      ["hungry", "lapar", "I am hungry. Let's eat.", "Saya lapar. Ayo makan."],
      ["eat", "makan", "We eat at seven in the evening.", "Kami makan jam tujuh malam.", "ate", "eaten"],
      ["drink", "minum", "Drink more water when it is hot.", "Minum lebih banyak air saat cuaca panas.", "drank", "drunk"],
    ],
    A2: [
      ["breakfast", "sarapan", "Breakfast is ready at six.", "Sarapan siap jam enam."],
      ["lunch", "makan siang", "We have lunch at school.", "Kami makan siang di sekolah."],
      ["dinner", "makan malam", "Dinner with family is the best part of my day.", "Makan malam bersama keluarga adalah bagian terbaik hariku."],
      ["vegetable", "sayuran", "Eat vegetables to stay healthy.", "Makan sayuran agar tetap sehat."],
      ["spicy", "pedas", "This sambal is too spicy for me.", "Sambal ini terlalu pedas untuk saya."],
      ["sweet", "manis", "The tea is sweet enough.", "Tehnya sudah cukup manis."],
      ["delicious", "enak / lezat", "Your cooking is delicious.", "Masakanmu enak."],
      ["cook", "memasak", "My mother cooks every morning.", "Ibu saya memasak setiap pagi.", "cooked", "cooked"],
      ["taste", "rasa / mencicipi", "Taste the soup before you add salt.", "Cicipi supnya sebelum menambah garam.", "tasted", "tasted"],
      ["order", "memesan", "I ordered fried noodles.", "Saya memesan mi goreng.", "ordered", "ordered"],
      ["menu", "daftar makanan", "Can I see the menu, please?", "Boleh saya lihat menunya?"],
      ["bill", "tagihan / bon", "Could we have the bill, please?", "Boleh minta tagihannya?"],
    ],
    B1: [
      ["ingredient", "bahan masakan", "Fresh ingredients make the dish taste better.", "Bahan segar membuat masakan lebih enak."],
      ["recipe", "resep", "I learned this recipe from my grandmother.", "Saya belajar resep ini dari nenek."],
      ["flavour", "cita rasa", "Lemongrass gives the soup a fresh flavour.", "Serai memberi sup itu rasa segar."],
      ["appetite", "nafsu makan", "He lost his appetite when he was sick.", "Dia kehilangan nafsu makan saat sakit."],
      ["diet", "pola makan", "A balanced diet keeps you strong.", "Pola makan seimbang membuatmu kuat."],
      ["portion", "porsi", "One portion is enough for me.", "Satu porsi cukup untuk saya."],
      ["grill", "memanggang", "We grill fish on banana leaves.", "Kami memanggang ikan di atas daun pisang.", "grilled", "grilled"],
      ["boil", "merebus", "Boil the water before making tea.", "Rebus airnya sebelum membuat teh.", "boiled", "boiled"],
      ["fresh", "segar", "These vegetables are fresh from the garden.", "Sayuran ini segar dari kebun."],
      ["waste", "membuang / sisa", "Don't waste food; take only what you can finish.", "Jangan membuang makanan; ambil secukupnya.", "wasted", "wasted"],
      ["snack", "camilan", "We had fried bananas as an afternoon snack.", "Kami makan pisang goreng sebagai camilan sore."],
      ["celebrate", "merayakan", "We celebrate harvest with a big meal.", "Kami merayakan panen dengan makan besar.", "celebrated", "celebrated"],
    ],
    B2: [
      ["cuisine", "masakan khas (suatu daerah)", "Padang cuisine is famous for its rich spices.", "Masakan Padang terkenal dengan rempahnya yang kaya."],
      ["nutritious", "bergizi", "Eggs are a cheap and nutritious food.", "Telur adalah makanan murah dan bergizi."],
      ["seasoning", "bumbu", "The seasoning needs a little more salt.", "Bumbunya perlu sedikit garam lagi."],
      ["texture", "tekstur", "I love the crispy texture of fried shallots.", "Saya suka tekstur renyah bawang goreng."],
      ["preserve", "mengawetkan", "Salt helps preserve fish for weeks.", "Garam membantu mengawetkan ikan berminggu-minggu.", "preserved", "preserved"],
      ["fermented", "difermentasi", "Tempe is made from fermented soybeans.", "Tempe dibuat dari kedelai yang difermentasi."],
      ["allergy", "alergi", "She has an allergy to shrimp.", "Dia punya alergi udang."],
      ["craving", "ngidam / keinginan kuat makan", "I have a craving for something sour.", "Saya lagi ingin sekali makan yang asam."],
      ["leftover", "sisa makanan", "We turned the leftovers into fried rice.", "Sisa makanan itu kami jadikan nasi goreng."],
      ["staple", "makanan pokok", "Rice is the staple food in Indonesia.", "Nasi adalah makanan pokok di Indonesia."],
      ["bitter", "pahit", "This coffee is bitter without sugar.", "Kopi ini pahit tanpa gula."],
      ["sour", "asam", "The mango is still sour.", "Mangganya masih asam."],
    ],
  },
  rumah: {
    A1: [
      ["house", "rumah", "My house is near the river.", "Rumah saya dekat sungai."],
      ["door", "pintu", "Please close the door.", "Tolong tutup pintunya."],
      ["window", "jendela", "Open the window for fresh air.", "Buka jendela untuk udara segar."],
      ["room", "kamar / ruangan", "My room is small but clean.", "Kamar saya kecil tapi bersih."],
      ["kitchen", "dapur", "Mother is in the kitchen.", "Ibu ada di dapur."],
      ["bathroom", "kamar mandi", "The bathroom is next to my room.", "Kamar mandi di sebelah kamar saya."],
      ["bed", "tempat tidur", "I make my bed every morning.", "Saya merapikan tempat tidur setiap pagi."],
      ["table", "meja", "The book is on the table.", "Bukunya di atas meja."],
      ["chair", "kursi", "Sit on this chair, please.", "Silakan duduk di kursi ini."],
      ["key", "kunci", "Where is the house key?", "Di mana kunci rumah?"],
      ["clean", "bersih / membersihkan", "We clean the house on Sunday.", "Kami membersihkan rumah hari Minggu.", "cleaned", "cleaned"],
      ["garden", "kebun / taman", "Vegetables grow in our garden.", "Sayuran tumbuh di kebun kami."],
    ],
    A2: [
      ["living room", "ruang tamu / ruang keluarga", "We watch television in the living room.", "Kami menonton televisi di ruang keluarga."],
      ["bedroom", "kamar tidur", "Her bedroom faces the garden.", "Kamar tidurnya menghadap kebun."],
      ["roof", "atap", "The roof is made of tiles.", "Atapnya terbuat dari genteng."],
      ["floor", "lantai", "Sweep the floor, please.", "Tolong sapu lantainya."],
      ["wall", "dinding / tembok", "We painted the wall white.", "Kami mengecat dindingnya putih."],
      ["stairs", "tangga", "Be careful on the stairs.", "Hati-hati di tangga."],
      ["neighbour", "tetangga", "Our neighbour often shares bananas with us.", "Tetangga kami sering berbagi pisang dengan kami."],
      ["rent", "menyewa / sewa", "They rent a small house near school.", "Mereka menyewa rumah kecil dekat sekolah.", "rented", "rented"],
      ["move", "pindah", "We moved to this village last year.", "Kami pindah ke desa ini tahun lalu.", "moved", "moved"],
      ["repair", "memperbaiki", "Father repaired the broken chair.", "Ayah memperbaiki kursi yang rusak.", "repaired", "repaired"],
      ["furniture", "perabot", "The furniture is old but strong.", "Perabotnya tua tapi kuat."],
      ["yard", "halaman", "Children play in the yard.", "Anak-anak bermain di halaman."],
    ],
    B1: [
      ["comfortable", "nyaman", "This chair is very comfortable.", "Kursi ini sangat nyaman."],
      ["crowded", "ramai / sesak", "The house feels crowded during holidays.", "Rumah terasa sesak saat liburan."],
      ["quiet", "tenang / sepi", "I like studying in a quiet room.", "Saya suka belajar di ruangan yang tenang."],
      ["electricity", "listrik", "The electricity went out during the storm.", "Listrik padam saat badai."],
      ["leak", "bocor", "The roof leaks when it rains hard.", "Atapnya bocor saat hujan deras.", "leaked", "leaked"],
      ["decorate", "menghias", "We decorated the house for the celebration.", "Kami menghias rumah untuk perayaan.", "decorated", "decorated"],
      ["belongings", "barang-barang milik", "Keep your belongings in your bag.", "Simpan barang-barangmu di tas."],
      ["shelter", "tempat berlindung", "The house gives us shelter from the rain.", "Rumah memberi kami perlindungan dari hujan."],
      ["village", "desa", "Our village is surrounded by rice fields.", "Desa kami dikelilingi sawah."],
      ["environment", "lingkungan", "A clean environment keeps us healthy.", "Lingkungan bersih membuat kita sehat."],
      ["recycle", "mendaur ulang", "We recycle plastic bottles.", "Kami mendaur ulang botol plastik.", "recycled", "recycled"],
      ["rubbish", "sampah", "Put the rubbish in the bin.", "Buang sampah ke tempatnya."],
    ],
    B2: [
      ["renovate", "merenovasi", "They renovated the kitchen last month.", "Mereka merenovasi dapur bulan lalu.", "renovated", "renovated"],
      ["mortgage", "cicilan rumah / KPR", "They pay a mortgage every month.", "Mereka membayar cicilan rumah setiap bulan."],
      ["landlord", "pemilik kontrakan", "The landlord fixed the leaking pipe.", "Pemilik kontrakan memperbaiki pipa yang bocor."],
      ["tenant", "penyewa", "The tenant pays rent on the first of the month.", "Penyewa membayar sewa tanggal satu."],
      ["spacious", "luas / lapang", "The new house has a spacious kitchen.", "Rumah baru itu dapurnya luas."],
      ["maintenance", "perawatan / pemeliharaan", "Regular maintenance prevents bigger damage.", "Perawatan rutin mencegah kerusakan lebih besar."],
      ["insulation", "isolasi (panas/suara)", "Good insulation keeps the house cool.", "Isolasi yang baik membuat rumah tetap sejuk."],
      ["drainage", "saluran air / drainase", "Poor drainage causes flooding in the yard.", "Drainase buruk menyebabkan halaman banjir."],
      ["property", "properti / harta benda", "Land is valuable property in the city.", "Tanah adalah properti berharga di kota."],
      ["residence", "tempat tinggal (formal)", "His residence is near the office.", "Tempat tinggalnya dekat kantor."],
      ["construct", "membangun", "They constructed a bridge over the river.", "Mereka membangun jembatan di atas sungai.", "constructed", "constructed"],
      ["durable", "awet / tahan lama", "Teak wood is durable and beautiful.", "Kayu jati awet dan indah."],
    ],
  },
  sekolah: {
    A1: [
      ["school", "sekolah", "I go to school by bicycle.", "Saya pergi ke sekolah naik sepeda."],
      ["teacher", "guru", "Our teacher is kind and patient.", "Guru kami baik dan sabar."],
      ["student", "murid / pelajar", "I am a student.", "Saya seorang pelajar."],
      ["book", "buku", "This book is about animals.", "Buku ini tentang hewan."],
      ["pen", "pulpen", "Can I borrow your pen?", "Boleh pinjam pulpenmu?"],
      ["bag", "tas", "My bag is heavy today.", "Tas saya berat hari ini."],
      ["class", "kelas", "Our class starts at seven.", "Kelas kami mulai jam tujuh."],
      ["friend", "teman", "My friend sits next to me.", "Teman saya duduk di sebelah saya."],
      ["read", "membaca", "I read a story every night.", "Saya membaca cerita setiap malam.", "read", "read"],
      ["write", "menulis", "Write your name here.", "Tulis namamu di sini.", "wrote", "written"],
      ["learn", "belajar / mempelajari", "We learn English together.", "Kami belajar bahasa Inggris bersama.", "learned", "learned"],
      ["question", "pertanyaan", "I have a question, teacher.", "Saya punya pertanyaan, Bu Guru."],
    ],
    A2: [
      ["homework", "pekerjaan rumah (PR)", "I do my homework after dinner.", "Saya mengerjakan PR setelah makan malam."],
      ["exam", "ujian", "The exam is next week.", "Ujiannya minggu depan."],
      ["subject", "mata pelajaran", "English is my favourite subject.", "Bahasa Inggris mata pelajaran kesukaan saya."],
      ["library", "perpustakaan", "We borrow books from the library.", "Kami meminjam buku dari perpustakaan."],
      ["dictionary", "kamus", "Use a dictionary to find new words.", "Pakai kamus untuk mencari kata baru."],
      ["practice", "berlatih / latihan", "Practice speaking every day.", "Berlatihlah bicara setiap hari.", "practised", "practised"],
      ["mistake", "kesalahan", "Making mistakes is part of learning.", "Membuat kesalahan adalah bagian dari belajar."],
      ["understand", "mengerti / memahami", "I understand the lesson now.", "Saya mengerti pelajarannya sekarang.", "understood", "understood"],
      ["explain", "menjelaskan", "Can you explain this word?", "Bisakah kamu menjelaskan kata ini?", "explained", "explained"],
      ["answer", "jawaban / menjawab", "She answered the question correctly.", "Dia menjawab pertanyaan dengan benar.", "answered", "answered"],
      ["absent", "tidak hadir / absen", "He was absent because he was sick.", "Dia tidak hadir karena sakit."],
      ["grade", "nilai / kelas tingkat", "She got a good grade in maths.", "Dia dapat nilai bagus di matematika."],
    ],
    B1: [
      ["knowledge", "pengetahuan", "Reading increases your knowledge.", "Membaca menambah pengetahuanmu."],
      ["skill", "keterampilan", "Speaking is a skill you build with practice.", "Bicara adalah keterampilan yang dibangun dengan latihan."],
      ["improve", "meningkatkan / membaik", "My English improves when I practise daily.", "Bahasa Inggris saya membaik saat berlatih tiap hari.", "improved", "improved"],
      ["concentrate", "berkonsentrasi", "It is hard to concentrate when it is noisy.", "Sulit berkonsentrasi saat berisik.", "concentrated", "concentrated"],
      ["memorise", "menghafal", "Memorise five new words a day.", "Hafalkan lima kata baru sehari.", "memorised", "memorised"],
      ["curious", "penasaran / ingin tahu", "Curious students ask many questions.", "Murid yang penasaran banyak bertanya."],
      ["confident", "percaya diri", "She feels confident speaking English now.", "Dia merasa percaya diri bicara Inggris sekarang."],
      ["progress", "kemajuan", "Your progress is clear this month.", "Kemajuanmu jelas bulan ini."],
      ["challenge", "tantangan", "Learning verbs is a challenge, but fun.", "Belajar kata kerja itu tantangan, tapi seru."],
      ["method", "metode / cara", "This method works well for beginners.", "Metode ini bekerja baik untuk pemula."],
      ["review", "mengulang / meninjau", "Review yesterday's words before new ones.", "Ulang kata kemarin sebelum kata baru.", "reviewed", "reviewed"],
      ["certificate", "sertifikat", "She received a certificate after the course.", "Dia menerima sertifikat setelah kursus."],
    ],
    B2: [
      ["curriculum", "kurikulum", "The curriculum includes speaking practice.", "Kurikulumnya mencakup latihan bicara."],
      ["academic", "akademik", "Academic writing needs clear structure.", "Tulisan akademik butuh struktur yang jelas."],
      ["scholarship", "beasiswa", "He won a scholarship to study abroad.", "Dia memenangkan beasiswa untuk belajar di luar negeri."],
      ["lecture", "kuliah / ceramah", "The lecture lasted two hours.", "Kuliahnya berlangsung dua jam."],
      ["assignment", "tugas", "The assignment is due on Friday.", "Tugasnya dikumpulkan hari Jumat."],
      ["analyse", "menganalisis", "Analyse the text before answering.", "Analisis teksnya sebelum menjawab.", "analysed", "analysed"],
      ["critical thinking", "berpikir kritis", "Critical thinking helps you judge information.", "Berpikir kritis membantumu menilai informasi."],
      ["fluency", "kelancaran berbahasa", "Fluency grows from daily conversation.", "Kelancaran tumbuh dari percakapan harian."],
      ["vocabulary", "kosakata", "A large vocabulary makes reading easier.", "Kosakata yang besar membuat membaca lebih mudah."],
      ["discipline", "disiplin", "Discipline beats motivation on hard days.", "Disiplin mengalahkan motivasi di hari yang berat."],
      ["evaluate", "mengevaluasi / menilai", "Teachers evaluate progress every month.", "Guru mengevaluasi kemajuan setiap bulan.", "evaluated", "evaluated"],
      ["graduate", "lulus", "She will graduate next year.", "Dia akan lulus tahun depan.", "graduated", "graduated"],
    ],
  },
  kerja: {
    A1: [
      ["work", "bekerja / pekerjaan", "I work every day except Sunday.", "Saya bekerja setiap hari kecuali Minggu.", "worked", "worked"],
      ["farmer", "petani", "My father is a farmer.", "Ayah saya seorang petani."],
      ["chef", "koki", "The chef cooks for many guests.", "Koki memasak untuk banyak tamu."],
      ["seller", "penjual", "The seller is friendly.", "Penjualnya ramah."],
      ["driver", "sopir / pengemudi", "The driver stops near the market.", "Sopirnya berhenti dekat pasar."],
      ["office", "kantor", "Her office is in the city.", "Kantornya di kota."],
      ["earn", "menghasilkan (uang)", "Farmers earn money from the harvest.", "Petani menghasilkan uang dari panen.", "earned", "earned"],
      ["busy", "sibuk", "I am busy this morning.", "Saya sibuk pagi ini."],
      ["help", "membantu", "Can you help me, please?", "Bisakah kamu membantu saya?", "helped", "helped"],
      ["start", "mulai", "Work starts at eight.", "Kerja mulai jam delapan.", "started", "started"],
      ["finish", "selesai / menyelesaikan", "I finish work at five.", "Saya selesai kerja jam lima.", "finished", "finished"],
      ["job", "pekerjaan", "She found a new job.", "Dia mendapat pekerjaan baru."],
    ],
    A2: [
      ["boss", "atasan / bos", "My boss is fair and calm.", "Atasan saya adil dan tenang."],
      ["meeting", "rapat", "We have a meeting at ten.", "Kami ada rapat jam sepuluh."],
      ["salary", "gaji", "He receives his salary every month.", "Dia menerima gaji setiap bulan."],
      ["customer", "pelanggan", "The customer asked for a discount.", "Pelanggan itu meminta diskon."],
      ["team", "tim", "Our team works well together.", "Tim kami bekerja sama dengan baik."],
      ["task", "tugas", "Finish this task before lunch.", "Selesaikan tugas ini sebelum makan siang."],
      ["experience", "pengalaman", "She has five years of experience.", "Dia punya pengalaman lima tahun."],
      ["ability", "kemampuan", "Typing fast is a useful ability.", "Mengetik cepat adalah kemampuan yang berguna."],
      ["apply", "melamar / mendaftar", "He applied for a job at the bank.", "Dia melamar kerja di bank.", "applied", "applied"],
      ["interview", "wawancara", "The interview is tomorrow morning.", "Wawancaranya besok pagi."],
      ["schedule", "jadwal", "Check the schedule before you leave.", "Periksa jadwal sebelum berangkat."],
      ["overtime", "lembur", "We worked overtime during harvest.", "Kami lembur saat panen."],
    ],
    B1: [
      ["responsibility", "tanggung jawab", "This job comes with big responsibility.", "Pekerjaan ini datang dengan tanggung jawab besar."],
      ["deadline", "tenggat waktu", "The deadline is Friday afternoon.", "Tenggatnya Jumat sore."],
      ["project", "proyek", "Our project finishes next month.", "Proyek kami selesai bulan depan."],
      ["manage", "mengelola", "She manages a small shop.", "Dia mengelola toko kecil.", "managed", "managed"],
      ["colleague", "rekan kerja", "My colleague helped me with the report.", "Rekan kerja saya membantu laporan itu."],
      ["promotion", "promosi / kenaikan jabatan", "He earned a promotion through hard work.", "Dia mendapat promosi berkat kerja keras."],
      ["training", "pelatihan", "New workers receive training first.", "Pekerja baru menerima pelatihan dulu."],
      ["efficient", "efisien", "A good plan makes work efficient.", "Rencana yang baik membuat kerja efisien."],
      ["opportunity", "kesempatan", "This is a good opportunity to learn.", "Ini kesempatan bagus untuk belajar."],
      ["career", "karier", "She wants a career in teaching.", "Dia ingin karier di bidang mengajar."],
      ["income", "penghasilan", "Farmers' income depends on the harvest.", "Penghasilan petani bergantung pada panen."],
      ["negotiate", "bernegosiasi", "They negotiated a fair price.", "Mereka menegosiasikan harga yang adil.", "negotiated", "negotiated"],
    ],
    B2: [
      ["entrepreneur", "wirausahawan", "The young entrepreneur opened three shops.", "Wirausahawan muda itu membuka tiga toko."],
      ["strategy", "strategi", "Our strategy focuses on quality.", "Strategi kami fokus pada kualitas."],
      ["productivity", "produktivitas", "Rest improves productivity.", "Istirahat meningkatkan produktivitas."],
      ["leadership", "kepemimpinan", "Good leadership listens before deciding.", "Kepemimpinan yang baik mendengar sebelum memutuskan."],
      ["budget", "anggaran", "We planned the budget carefully.", "Kami merencanakan anggaran dengan hati-hati."],
      ["investment", "investasi", "Education is an investment in yourself.", "Pendidikan adalah investasi untuk dirimu."],
      ["contract", "kontrak", "Read the contract before signing.", "Baca kontrak sebelum menandatangani."],
      ["unemployment", "pengangguran", "Unemployment is a serious problem in cities.", "Pengangguran adalah masalah serius di kota."],
      ["workforce", "tenaga kerja", "The factory employs a large workforce.", "Pabrik itu mempekerjakan banyak tenaga kerja."],
      ["remote work", "kerja jarak jauh", "Remote work lets her live in her village.", "Kerja jarak jauh memungkinkannya tinggal di desa."],
      ["feedback", "umpan balik / masukan", "Honest feedback helps us improve.", "Masukan jujur membantu kami membaik."],
      ["achieve", "mencapai", "With patience, you can achieve your goal.", "Dengan kesabaran, kamu bisa mencapai tujuanmu.", "achieved", "achieved"],
    ],
  },
  uang: {
    A1: [
      ["money", "uang", "I need money to buy rice.", "Saya butuh uang untuk membeli nasi."],
      ["price", "harga", "The price is too high.", "Harganya terlalu tinggi."],
      ["cheap", "murah", "Vegetables are cheap today.", "Sayuran murah hari ini."],
      ["expensive", "mahal", "That phone is expensive.", "HP itu mahal."],
      ["buy", "membeli", "I buy vegetables at the market.", "Saya membeli sayur di pasar.", "bought", "bought"],
      ["sell", "menjual", "She sells cakes online.", "Dia menjual kue secara daring.", "sold", "sold"],
      ["shop", "toko / berbelanja", "The shop opens at eight.", "Tokonya buka jam delapan.", "shopped", "shopped"],
      ["market", "pasar", "The market is busy in the morning.", "Pasar ramai di pagi hari."],
      ["pay", "membayar", "Pay at the counter, please.", "Silakan bayar di kasir.", "paid", "paid"],
      ["coin", "koin / uang logam", "I have a coin in my pocket.", "Saya punya koin di saku."],
      ["basket", "keranjang", "Put the fruit in this basket.", "Masukkan buahnya ke keranjang ini."],
      ["free", "gratis / bebas", "The first lesson is free.", "Pelajaran pertama gratis."],
    ],
    A2: [
      ["discount", "diskon / potongan harga", "There is a discount on shoes today.", "Ada diskon sepatu hari ini."],
      ["cash", "uang tunai", "Do you pay cash or by card?", "Bayar tunai atau pakai kartu?"],
      ["card", "kartu", "She paid with a card.", "Dia membayar dengan kartu."],
      ["change", "kembalian", "Here is your change.", "Ini kembaliannya."],
      ["save", "menabung / menyimpan", "Save a little every day.", "Menabunglah sedikit setiap hari.", "saved", "saved"],
      ["spend", "menghabiskan (uang/waktu)", "Don't spend all your money today.", "Jangan habiskan semua uangmu hari ini.", "spent", "spent"],
      ["borrow", "meminjam", "Can I borrow your umbrella?", "Boleh pinjam payungmu?", "borrowed", "borrowed"],
      ["lend", "meminjamkan", "He lent me his bicycle.", "Dia meminjamkan sepedanya.", "lent", "lent"],
      ["quality", "kualitas", "Good quality lasts longer.", "Kualitas bagus lebih awet."],
      ["size", "ukuran", "Do you have a bigger size?", "Ada ukuran yang lebih besar?"],
      ["receipt", "struk / kwitansi", "Keep the receipt for a week.", "Simpan struknya selama seminggu."],
      ["total", "jumlah total", "The total is eighty thousand.", "Totalnya delapan puluh ribu."],
    ],
    B1: [
      ["budget", "anggaran", "We set a monthly budget for food.", "Kami menetapkan anggaran bulanan untuk makanan."],
      ["debt", "utang", "Paying debt slowly is better than ignoring it.", "Membayar utang pelan-pelan lebih baik daripada mengabaikannya."],
      ["afford", "mampu membeli", "I cannot afford a new motorcycle yet.", "Saya belum mampu membeli motor baru.", "afforded", "afforded"],
      ["bargain", "tawar-menawar / barang murah", "At the market, you can bargain politely.", "Di pasar, kamu bisa menawar dengan sopan.", "bargained", "bargained"],
      ["profit", "keuntungan", "The shop made a small profit.", "Toko itu mendapat keuntungan kecil."],
      ["loss", "kerugian", "The farmer suffered a loss after the flood.", "Petani itu mengalami kerugian setelah banjir."],
      ["account", "rekening / akun", "She opened a savings account.", "Dia membuka rekening tabungan."],
      ["transfer", "transfer / memindahkan", "I transferred the money this morning.", "Saya mentransfer uangnya pagi ini.", "transferred", "transferred"],
      ["value", "nilai", "This land has great value.", "Tanah ini bernilai besar."],
      ["waste money", "menghamburkan uang", "Buying things you don't need wastes money.", "Membeli barang yang tidak dibutuhkan menghamburkan uang.", "wasted money", "wasted money"],
      ["income", "penghasilan", "His income is enough for the family.", "Penghasilannya cukup untuk keluarga."],
      ["expense", "pengeluaran / biaya", "Transport is a daily expense.", "Transportasi adalah pengeluaran harian."],
    ],
    B2: [
      ["inflation", "inflasi", "Inflation makes prices rise slowly.", "Inflasi membuat harga naik perlahan."],
      ["interest", "bunga (bank) / minat", "The bank pays interest on savings.", "Bank membayar bunga untuk tabungan."],
      ["loan", "pinjaman", "They took a loan to repair the house.", "Mereka mengambil pinjaman untuk memperbaiki rumah."],
      ["tax", "pajak", "Citizens pay tax to fund public services.", "Warga membayar pajak untuk membiayai layanan publik."],
      ["currency", "mata uang", "The rupiah is Indonesia's currency.", "Rupiah adalah mata uang Indonesia."],
      ["exchange rate", "kurs / nilai tukar", "The exchange rate changed this week.", "Kurs berubah minggu ini."],
      ["consumer", "konsumen", "Consumers want honest prices.", "Konsumen ingin harga yang jujur."],
      ["demand", "permintaan", "Demand for rice rises before holidays.", "Permintaan beras naik sebelum hari raya."],
      ["supply", "pasokan", "When supply falls, prices rise.", "Saat pasokan turun, harga naik."],
      ["financial", "keuangan", "Financial planning prevents stress.", "Perencanaan keuangan mencegah stres."],
      ["invest", "berinvestasi", "Invest in skills before things.", "Berinvestasilah pada keterampilan sebelum barang.", "invested", "invested"],
      ["poverty", "kemiskinan", "Education helps families escape poverty.", "Pendidikan membantu keluarga keluar dari kemiskinan."],
    ],
  },
  perjalanan: {
    A1: [
      ["bus", "bus", "The bus stops near my house.", "Bus berhenti dekat rumah saya."],
      ["train", "kereta", "The train is fast and clean.", "Keretanya cepat dan bersih."],
      ["road", "jalan", "This road goes to the city.", "Jalan ini menuju kota."],
      ["map", "peta", "Look at the map before you go.", "Lihat peta sebelum berangkat."],
      ["ticket", "tiket", "Buy a ticket at the counter.", "Beli tiket di loket."],
      ["go", "pergi", "I go to the market on Sunday.", "Saya pergi ke pasar hari Minggu.", "went", "gone"],
      ["come", "datang", "Come to my house tomorrow.", "Datang ke rumah saya besok.", "came", "come"],
      ["left", "kiri", "Turn left at the bank.", "Belok kiri di bank."],
      ["right", "kanan / benar", "The school is on the right.", "Sekolahnya di sebelah kanan."],
      ["near", "dekat", "The market is near here.", "Pasarnya dekat sini."],
      ["far", "jauh", "The city is far from our village.", "Kota jauh dari desa kami."],
      ["walk", "berjalan kaki", "We walk to school together.", "Kami berjalan kaki ke sekolah bersama.", "walked", "walked"],
    ],
    A2: [
      ["journey", "perjalanan", "The journey takes three hours.", "Perjalanannya memakan tiga jam."],
      ["station", "stasiun", "Meet me at the station.", "Temui saya di stasiun."],
      ["airport", "bandara", "The airport is outside the city.", "Bandaranya di luar kota."],
      ["hotel", "hotel / penginapan", "We stayed in a small hotel.", "Kami menginap di hotel kecil."],
      ["luggage", "bagasi / barang bawaan", "Your luggage is heavy.", "Barang bawaanmu berat."],
      ["passport", "paspor", "Keep your passport safe.", "Jaga paspormu baik-baik."],
      ["arrive", "tiba / sampai", "We arrived in the evening.", "Kami tiba di sore hari.", "arrived", "arrived"],
      ["leave", "berangkat / meninggalkan", "The bus leaves at six.", "Bus berangkat jam enam.", "left", "left"],
      ["direction", "arah / petunjuk arah", "Ask for directions if you are lost.", "Minta petunjuk arah kalau tersesat."],
      ["bridge", "jembatan", "Cross the bridge to reach the village.", "Seberangi jembatan untuk sampai ke desa."],
      ["traffic", "lalu lintas", "Traffic is heavy in the morning.", "Lalu lintas padat di pagi hari."],
      ["holiday", "liburan", "We visited grandmother during the holiday.", "Kami mengunjungi nenek saat liburan."],
    ],
    B1: [
      ["destination", "tujuan perjalanan", "Our destination is a beach in the south.", "Tujuan kami pantai di selatan."],
      ["delay", "keterlambatan / menunda", "The flight had a two-hour delay.", "Penerbangan itu terlambat dua jam.", "delayed", "delayed"],
      ["adventure", "petualangan", "Travelling alone can be an adventure.", "Bepergian sendiri bisa jadi petualangan."],
      ["explore", "menjelajahi", "We explored the old town on foot.", "Kami menjelajahi kota tua dengan berjalan kaki.", "explored", "explored"],
      ["culture", "budaya", "Travel teaches you about other cultures.", "Bepergian mengajarkanmu budaya lain."],
      ["tourist", "wisatawan", "Many tourists visit this temple.", "Banyak wisatawan mengunjungi candi ini."],
      ["guide", "pemandu / panduan", "The guide explained the history clearly.", "Pemandunya menjelaskan sejarah dengan jelas."],
      ["crowded", "ramai / padat", "The station was crowded at rush hour.", "Stasiun padat di jam sibuk."],
      ["comfortable", "nyaman", "The new train seats are comfortable.", "Kursi kereta baru nyaman."],
      ["plan", "rencana / merencanakan", "Plan your trip before you leave.", "Rencanakan perjalananmu sebelum berangkat.", "planned", "planned"],
      ["experience", "pengalaman", "It was an unforgettable experience.", "Itu pengalaman yang tak terlupakan."],
      ["memory", "kenangan / ingatan", "Photos keep travel memories alive.", "Foto menjaga kenangan perjalanan tetap hidup."],
    ],
    B2: [
      ["itinerary", "jadwal perjalanan", "Our itinerary includes three cities.", "Jadwal perjalanan kami mencakup tiga kota."],
      ["accommodation", "akomodasi / penginapan", "Book accommodation before the holiday season.", "Pesan penginapan sebelum musim liburan."],
      ["sightseeing", "jalan-jalan melihat tempat wisata", "We spent the day sightseeing in the old city.", "Kami menghabiskan hari melihat tempat wisata di kota tua."],
      ["landmark", "tengaran / bangunan terkenal", "The tower is the city's famous landmark.", "Menara itu tengaran terkenal kota ini."],
      ["border", "perbatasan", "They crossed the border by bus.", "Mereka menyeberangi perbatasan naik bus."],
      ["visa", "visa", "Some countries require a visa.", "Beberapa negara mewajibkan visa."],
      ["customs", "bea cukai / adat", "Officers check bags at customs.", "Petugas memeriksa tas di bea cukai."],
      ["sustainable tourism", "pariwisata berkelanjutan", "Sustainable tourism protects nature and local jobs.", "Pariwisata berkelanjutan melindungi alam dan pekerjaan warga."],
      ["remote", "terpencil / jauh", "The village is remote but beautiful.", "Desanya terpencil tapi indah."],
      ["breathtaking", "sangat indah (memukau)", "The view from the mountain is breathtaking.", "Pemandangan dari gunung sangat memukau."],
      ["wander", "berkelana / berjalan tanpa tujuan", "We wandered through the market for hours.", "Kami berkeliling pasar berjam-jam.", "wandered", "wandered"],
      ["departure", "keberangkatan", "Check the departure board for your train.", "Periksa papan keberangkatan untuk keretamu."],
    ],
  },
  kesehatan: {
    A1: [
      ["body", "tubuh / badan", "Exercise keeps your body strong.", "Olahraga membuat tubuhmu kuat."],
      ["head", "kepala", "My head hurts today.", "Kepala saya sakit hari ini."],
      ["hand", "tangan", "Wash your hands before eating.", "Cuci tanganmu sebelum makan."],
      ["eye", "mata", "Rest your eyes after reading.", "Istirahatkan matamu setelah membaca."],
      ["sick", "sakit", "She is sick and stays at home.", "Dia sakit dan tinggal di rumah."],
      ["tired", "capek / lelah", "I am tired after working all day.", "Saya capek setelah bekerja seharian."],
      ["doctor", "dokter", "See a doctor if the fever continues.", "Pergi ke dokter kalau demam berlanjut."],
      ["medicine", "obat", "Take this medicine after meals.", "Minum obat ini setelah makan."],
      ["sleep", "tidur", "Children need enough sleep.", "Anak butuh tidur yang cukup.", "slept", "slept"],
      ["strong", "kuat", "He is strong from farm work.", "Dia kuat karena kerja di sawah."],
      ["healthy", "sehat", "Healthy food gives you energy.", "Makanan sehat memberimu tenaga."],
      ["pain", "nyeri / rasa sakit", "I feel pain in my back.", "Saya merasa nyeri di punggung."],
    ],
    A2: [
      ["fever", "demam", "The child has a fever.", "Anak itu demam."],
      ["cough", "batuk", "Drink warm water for your cough.", "Minum air hangat untuk batukmu.", "coughed", "coughed"],
      ["headache", "sakit kepala", "Noise gives me a headache.", "Kebisingan membuat saya sakit kepala."],
      ["stomach", "perut", "My stomach hurts after spicy food.", "Perut saya sakit setelah makanan pedas."],
      ["hospital", "rumah sakit", "The hospital is near the market.", "Rumah sakitnya dekat pasar."],
      ["nurse", "perawat", "The nurse checked my temperature.", "Perawat memeriksa suhu saya."],
      ["rest", "istirahat", "You need rest to recover.", "Kamu butuh istirahat untuk pulih.", "rested", "rested"],
      ["exercise", "olahraga / latihan", "Morning exercise makes me fresh.", "Olahraga pagi membuat saya segar.", "exercised", "exercised"],
      ["vitamin", "vitamin", "Fruit contains many vitamins.", "Buah mengandung banyak vitamin."],
      ["wound", "luka", "Clean the wound with clean water.", "Bersihkan lukanya dengan air bersih."],
      ["temperature", "suhu", "His temperature is normal now.", "Suhunya normal sekarang."],
      ["recover", "pulih / sembuh", "She recovered after a week.", "Dia pulih setelah seminggu.", "recovered", "recovered"],
    ],
    B1: [
      ["symptom", "gejala", "Fever is a symptom of many illnesses.", "Demam adalah gejala banyak penyakit."],
      ["treatment", "pengobatan / perawatan", "Early treatment works better.", "Pengobatan dini bekerja lebih baik."],
      ["prevent", "mencegah", "Washing hands prevents illness.", "Mencuci tangan mencegah penyakit.", "prevented", "prevented"],
      ["infection", "infeksi", "The wound got an infection.", "Lukanya terinfeksi."],
      ["allergy", "alergi", "Dust gives him an allergy reaction.", "Debu membuat alerginya kambuh."],
      ["stress", "stres / tekanan", "Too much stress harms your health.", "Stres berlebihan merusak kesehatanmu."],
      ["habit", "kebiasaan", "Sleeping early is a good habit.", "Tidur awal adalah kebiasaan baik."],
      ["energy", "tenaga / energi", "Breakfast gives you energy for the day.", "Sarapan memberimu tenaga untuk hari ini."],
      ["weight", "berat badan", "He checks his weight every month.", "Dia memeriksa berat badannya setiap bulan."],
      ["blood", "darah", "The doctor checked my blood pressure.", "Dokter memeriksa tekanan darah saya."],
      ["mental health", "kesehatan mental", "Talking to friends supports mental health.", "Ngobrol dengan teman mendukung kesehatan mental."],
      ["vaccinate", "memvaksin / imunisasi", "Clinics vaccinate children for free.", "Puskesmas memvaksin anak secara gratis.", "vaccinated", "vaccinated"],
    ],
    B2: [
      ["diagnosis", "diagnosis", "The diagnosis took several tests.", "Diagnosisnya butuh beberapa pemeriksaan."],
      ["chronic", "kronis / menahun", "Chronic pain needs long-term care.", "Nyeri kronis butuh perawatan jangka panjang."],
      ["immune system", "sistem kekebalan tubuh", "Sleep strengthens the immune system.", "Tidur memperkuat sistem kekebalan tubuh."],
      ["nutrition", "gizi / nutrisi", "Good nutrition helps children grow.", "Gizi yang baik membantu anak tumbuh."],
      ["surgery", "operasi / bedah", "The surgery was successful.", "Operasinya berhasil."],
      ["therapy", "terapi", "Physical therapy helped him walk again.", "Terapi fisik membantunya berjalan lagi."],
      ["hygiene", "kebersihan diri", "Personal hygiene prevents many diseases.", "Kebersihan diri mencegah banyak penyakit."],
      ["epidemic", "wabah / epidemi", "The epidemic spread quickly in the city.", "Wabah itu menyebar cepat di kota."],
      ["prescription", "resep obat", "This medicine needs a prescription.", "Obat ini butuh resep dokter."],
      ["rehabilitation", "rehabilitasi", "Rehabilitation takes patience and support.", "Rehabilitasi butuh kesabaran dan dukungan."],
      ["wellbeing", "kesejahteraan / kesehatan menyeluruh", "Nature walks improve wellbeing.", "Jalan di alam meningkatkan kesejahteraan."],
      ["fatigue", "kelelahan berat", "Fatigue made it hard to concentrate.", "Kelelahan berat membuatnya sulit berkonsentrasi."],
    ],
  },
  waktu: {
    A1: [
      ["morning", "pagi", "Good morning! Did you sleep well?", "Selamat pagi! Tidurmu nyenyak?"],
      ["afternoon", "siang / sore", "We study in the afternoon.", "Kami belajar di sore hari."],
      ["night", "malam", "The village is quiet at night.", "Desa tenang di malam hari."],
      ["today", "hari ini", "Today is a good day to learn.", "Hari ini hari yang baik untuk belajar."],
      ["tomorrow", "besok", "See you tomorrow morning.", "Sampai jumpa besok pagi."],
      ["yesterday", "kemarin", "Yesterday it rained all day.", "Kemarin hujan sepanjang hari."],
      ["sun", "matahari", "The sun rises in the east.", "Matahari terbit di timur."],
      ["rain", "hujan", "Rain helps the rice grow.", "Hujan membantu padi tumbuh.", "rained", "rained"],
      ["hot", "panas", "It is hot at noon.", "Cuacanya panas di tengah hari."],
      ["cold", "dingin", "The mountain air is cold.", "Udara gunung dingin."],
      ["week", "minggu (7 hari)", "There are seven days in a week.", "Ada tujuh hari dalam seminggu."],
      ["hour", "jam (durasi)", "The trip takes one hour.", "Perjalanannya memakan satu jam."],
    ],
    A2: [
      ["weather", "cuaca", "The weather changes quickly here.", "Cuaca berubah cepat di sini."],
      ["cloudy", "berawan / mendung", "It is cloudy; rain may come.", "Cuacanya mendung; mungkin hujan."],
      ["windy", "berangin", "It is windy near the sea.", "Berangin di dekat laut."],
      ["season", "musim", "The rainy season starts in November.", "Musim hujan mulai bulan November."],
      ["month", "bulan (waktu)", "We harvest rice every few months.", "Kami panen padi setiap beberapa bulan."],
      ["year", "tahun", "She studied English for one year.", "Dia belajar bahasa Inggris selama satu tahun."],
      ["early", "awal / pagi-pagi", "Farmers wake up early.", "Petani bangun pagi-pagi."],
      ["late", "terlambat / larut", "Don't be late for class.", "Jangan terlambat masuk kelas."],
      ["soon", "segera / sebentar lagi", "The bus will arrive soon.", "Bus akan tiba sebentar lagi."],
      ["always", "selalu", "She always brings an umbrella.", "Dia selalu membawa payung."],
      ["sometimes", "kadang-kadang", "Sometimes we eat outside.", "Kadang-kadang kami makan di luar."],
      ["never", "tidak pernah", "I never skip breakfast.", "Saya tidak pernah melewatkan sarapan."],
    ],
    B1: [
      ["forecast", "prakiraan cuaca", "The forecast says rain tomorrow.", "Prakiraan cuaca bilang besok hujan."],
      ["temperature", "suhu", "The temperature drops at night.", "Suhu turun di malam hari."],
      ["flood", "banjir", "Heavy rain caused a flood in the village.", "Hujan deras menyebabkan banjir di desa."],
      ["drought", "kekeringan", "Drought makes farming difficult.", "Kekeringan membuat bertani sulit."],
      ["harvest season", "musim panen", "Everyone is busy during harvest season.", "Semua sibuk saat musim panen."],
      ["schedule", "jadwal", "My schedule is full this week.", "Jadwal saya penuh minggu ini."],
      ["deadline", "tenggat waktu", "We finished before the deadline.", "Kami selesai sebelum tenggat."],
      ["frequently", "sering", "It rains frequently in January.", "Sering hujan di bulan Januari."],
      ["occasionally", "sesekali", "We occasionally visit the city.", "Kami sesekali mengunjungi kota."],
      ["meanwhile", "sementara itu", "I cooked; meanwhile, she cleaned the house.", "Saya memasak; sementara itu, dia membersihkan rumah."],
      ["recently", "baru-baru ini", "I recently started learning English.", "Saya baru-baru ini mulai belajar bahasa Inggris."],
      ["eventually", "akhirnya", "Eventually, the rain stopped.", "Akhirnya, hujan berhenti."],
    ],
    B2: [
      ["climate", "iklim", "The climate here is tropical.", "Iklim di sini tropis."],
      ["humidity", "kelembapan udara", "High humidity makes the air feel hotter.", "Kelembapan tinggi membuat udara terasa lebih panas."],
      ["precipitation", "curah hujan", "Precipitation is high in the mountains.", "Curah hujan tinggi di pegunungan."],
      ["seasonal", "musiman", "Seasonal work depends on the harvest.", "Pekerjaan musiman bergantung pada panen."],
      ["punctual", "tepat waktu", "Being punctual shows respect.", "Tepat waktu menunjukkan rasa hormat."],
      ["duration", "durasi / lama waktu", "The duration of the course is three months.", "Durasi kursusnya tiga bulan."],
      ["interval", "jeda / selang waktu", "Take breaks at regular intervals.", "Ambil istirahat dengan jeda teratur."],
      ["simultaneously", "secara bersamaan", "She listened and took notes simultaneously.", "Dia mendengarkan dan mencatat secara bersamaan."],
      ["gradually", "secara bertahap", "The sky gradually became dark.", "Langit berangsur gelap."],
      ["temporary", "sementara", "This is a temporary schedule.", "Ini jadwal sementara."],
      ["permanent", "tetap / permanen", "He found a permanent job.", "Dia mendapat pekerjaan tetap."],
      ["century", "abad (100 tahun)", "This temple is centuries old.", "Candi ini berumur berabad-abad."],
    ],
  },
  perasaan: {
    A1: [
      ["happy", "senang / bahagia", "I am happy today.", "Saya senang hari ini."],
      ["sad", "sedih", "She feels sad when it rains.", "Dia merasa sedih saat hujan."],
      ["angry", "marah", "Don't be angry; let's talk.", "Jangan marah; ayo bicara."],
      ["afraid", "takut", "The child is afraid of thunder.", "Anak itu takut petir."],
      ["tired", "capek", "I am tired after school.", "Saya capek setelah sekolah."],
      ["hungry", "lapar", "We are hungry. Let's eat.", "Kami lapar. Ayo makan."],
      ["thirsty", "haus", "Drink water if you are thirsty.", "Minum air kalau kamu haus."],
      ["love", "cinta / sayang", "I love my parents.", "Saya sayang orang tua saya.", "loved", "loved"],
      ["like", "suka", "I like learning English.", "Saya suka belajar bahasa Inggris.", "liked", "liked"],
      ["hate", "benci / sangat tidak suka", "I hate being late.", "Saya sangat tidak suka terlambat.", "hated", "hated"],
      ["good", "baik / bagus", "You did a good job.", "Kerjamu bagus."],
      ["bad", "buruk / jelek", "The weather is bad today.", "Cuacanya buruk hari ini."],
    ],
    A2: [
      ["excited", "bersemangat / antusias", "I am excited about the trip.", "Saya bersemangat soal perjalanan itu."],
      ["nervous", "gugup", "She feels nervous before speaking.", "Dia gugup sebelum bicara."],
      ["proud", "bangga", "We are proud of our village.", "Kami bangga dengan desa kami."],
      ["shy", "malu / pemalu", "He is shy with new people.", "Dia malu dengan orang baru."],
      ["brave", "berani", "Be brave and try speaking.", "Beranilah dan coba bicara."],
      ["worried", "khawatir", "Mother is worried about the rain.", "Ibu khawatir soal hujan."],
      ["surprised", "terkejut / kaget", "I was surprised by the gift.", "Saya terkejut dengan hadiah itu."],
      ["bored", "bosan", "I feel bored without my friends.", "Saya bosan tanpa teman-teman."],
      ["comfortable", "nyaman", "I feel comfortable at home.", "Saya merasa nyaman di rumah."],
      ["lonely", "kesepian", "He feels lonely in the big city.", "Dia merasa kesepian di kota besar."],
      ["hope", "berharap / harapan", "I hope you pass the exam.", "Saya harap kamu lulus ujian.", "hoped", "hoped"],
      ["miss", "merindukan / ketinggalan", "I miss my grandmother.", "Saya merindukan nenek.", "missed", "missed"],
    ],
    B1: [
      ["confident", "percaya diri", "Practice makes you confident.", "Latihan membuatmu percaya diri."],
      ["disappointed", "kecewa", "He was disappointed by the result.", "Dia kecewa dengan hasilnya."],
      ["grateful", "bersyukur / berterima kasih", "I am grateful for your help.", "Saya bersyukur atas bantuanmu."],
      ["patient", "sabar", "Be patient with yourself while learning.", "Bersabarlah dengan dirimu saat belajar."],
      ["jealous", "iri / cemburu", "Jealousy can hurt friendships.", "Iri bisa merusak persahabatan."],
      ["embarrassed", "malu (karena kejadian)", "I felt embarrassed when I fell.", "Saya malu saat terjatuh."],
      ["relieved", "lega", "We felt relieved when the rain stopped.", "Kami lega saat hujan berhenti."],
      ["curious", "penasaran", "Curious minds learn faster.", "Pikiran yang penasaran belajar lebih cepat."],
      ["determined", "bertekad", "She is determined to speak English.", "Dia bertekad bisa bicara bahasa Inggris."],
      ["overwhelmed", "kewalahan", "Too many tasks made him overwhelmed.", "Terlalu banyak tugas membuatnya kewalahan."],
      ["appreciate", "menghargai", "I appreciate your patience.", "Saya menghargai kesabaranmu.", "appreciated", "appreciated"],
      ["encourage", "menyemangati / mendorong", "Friends encourage each other.", "Teman saling menyemangati.", "encouraged", "encouraged"],
    ],
    B2: [
      ["anxiety", "kecemasan", "Deep breathing reduces anxiety.", "Napas dalam mengurangi kecemasan."],
      ["resilience", "ketangguhan / daya lenting", "Resilience helps farmers through hard seasons.", "Ketangguhan membantu petani melewati musim sulit."],
      ["empathy", "empati", "Empathy means understanding others' feelings.", "Empati berarti memahami perasaan orang lain."],
      ["frustration", "frustrasi", "Frustration is normal when learning something hard.", "Frustrasi itu wajar saat belajar hal sulit."],
      ["satisfaction", "kepuasan", "Finishing a lesson brings satisfaction.", "Menyelesaikan pelajaran memberi kepuasan."],
      ["nostalgia", "nostalgia / kerinduan masa lalu", "Old songs fill her with nostalgia.", "Lagu lama membuatnya nostalgia."],
      ["compassion", "kasih sayang / belas kasih", "Compassion makes a community strong.", "Belas kasih membuat komunitas kuat."],
      ["vulnerable", "rentan / rapuh", "Admitting fear makes you vulnerable, not weak.", "Mengakui takut membuatmu rentan, bukan lemah."],
      ["overcome", "mengatasi", "She overcame her fear of speaking.", "Dia mengatasi takut bicaranya.", "overcame", "overcome"],
      ["persevere", "bertahan / tekun", "Persevere, and fluency will come.", "Tekunlah, dan kelancaran akan datang.", "persevered", "persevered"],
      ["mindset", "pola pikir", "A growth mindset sees mistakes as lessons.", "Pola pikir bertumbuh melihat kesalahan sebagai pelajaran."],
      ["fulfilment", "rasa terpenuhi / kepuasan batin", "Helping others brings fulfilment.", "Membantu orang lain memberi rasa terpenuhi."],
    ],
  },
  hobi: {
    A1: [
      ["play", "bermain", "Children play in the yard.", "Anak-anak bermain di halaman.", "played", "played"],
      ["sing", "bernyanyi", "She sings very well.", "Dia bernyanyi dengan sangat bagus.", "sang", "sung"],
      ["dance", "menari", "We dance at celebrations.", "Kami menari di perayaan.", "danced", "danced"],
      ["football", "sepak bola", "We play football on Sunday.", "Kami bermain sepak bola hari Minggu."],
      ["music", "musik", "I listen to music while cooking.", "Saya mendengarkan musik sambil memasak."],
      ["film", "film", "This film is funny.", "Film ini lucu."],
      ["game", "permainan / gim", "This game helps me learn words.", "Permainan ini membantu saya belajar kata."],
      ["draw", "menggambar", "He draws animals in his notebook.", "Dia menggambar hewan di bukunya.", "drew", "drawn"],
      ["swim", "berenang", "We swim in the river.", "Kami berenang di sungai.", "swam", "swum"],
      ["run", "berlari", "I run every morning.", "Saya berlari setiap pagi.", "ran", "run"],
      ["fun", "menyenangkan / kesenangan", "Learning together is fun.", "Belajar bersama itu menyenangkan."],
      ["story", "cerita", "Grandmother tells a story every night.", "Nenek bercerita setiap malam."],
    ],
    A2: [
      ["hobby", "hobi", "My hobby is gardening.", "Hobi saya berkebun."],
      ["guitar", "gitar", "He plays the guitar beautifully.", "Dia bermain gitar dengan indah."],
      ["photography", "fotografi", "Photography helps her remember trips.", "Fotografi membantunya mengingat perjalanan."],
      ["fishing", "memancing", "Fishing by the river is relaxing.", "Memancing di sungai itu menenangkan."],
      ["cycling", "bersepeda", "Cycling keeps me healthy.", "Bersepeda membuat saya sehat."],
      ["cooking", "memasak (kegiatan)", "Cooking together is our family hobby.", "Memasak bersama adalah hobi keluarga kami."],
      ["reading", "membaca (kegiatan)", "Reading before bed helps me sleep.", "Membaca sebelum tidur membantu saya tidur."],
      ["collect", "mengumpulkan / mengoleksi", "She collects old coins.", "Dia mengoleksi koin lama.", "collected", "collected"],
      ["join", "bergabung / ikut", "Join our football team!", "Ikut tim sepak bola kami!", "joined", "joined"],
      ["competition", "lomba / kompetisi", "Our village won the competition.", "Desa kami memenangkan lomba."],
      ["practice", "berlatih", "Practice the guitar a little daily.", "Latih gitar sedikit setiap hari.", "practised", "practised"],
      ["relax", "bersantai", "I relax under the mango tree.", "Saya bersantai di bawah pohon mangga.", "relaxed", "relaxed"],
    ],
    B1: [
      ["entertainment", "hiburan", "Music is cheap entertainment at home.", "Musik adalah hiburan murah di rumah."],
      ["audience", "penonton", "The audience clapped loudly.", "Penonton bertepuk tangan keras."],
      ["performance", "pertunjukan / penampilan", "Her performance moved everyone.", "Penampilannya menyentuh semua orang."],
      ["creative", "kreatif", "Drawing makes children creative.", "Menggambar membuat anak kreatif."],
      ["talent", "bakat", "He has a talent for singing.", "Dia punya bakat bernyanyi."],
      ["instrument", "alat musik", "The angklung is a bamboo instrument.", "Angklung adalah alat musik bambu."],
      ["novel", "novel", "I finished the novel in three days.", "Saya menyelesaikan novel itu dalam tiga hari."],
      ["poetry", "puisi", "Poetry expresses feelings in few words.", "Puisi mengungkapkan perasaan dengan sedikit kata."],
      ["tradition", "tradisi", "Traditional dance keeps our tradition alive.", "Tari tradisional menjaga tradisi kami tetap hidup."],
      ["festival", "festival / perayaan besar", "The harvest festival lasts three days.", "Festival panen berlangsung tiga hari."],
      ["inspire", "menginspirasi", "Her story inspires young farmers.", "Kisahnya menginspirasi petani muda.", "inspired", "inspired"],
      ["leisure", "waktu luang / santai", "Leisure time is important for health.", "Waktu luang penting untuk kesehatan."],
    ],
    B2: [
      ["masterpiece", "karya agung / mahakarya", "The painting is considered a masterpiece.", "Lukisan itu dianggap mahakarya."],
      ["genre", "genre / jenis karya", "Comedy is my favourite film genre.", "Komedi genre film kesukaan saya."],
      ["improvise", "berimprovisasi", "Good musicians can improvise on stage.", "Musisi yang baik bisa berimprovisasi di panggung.", "improvised", "improvised"],
      ["dedication", "dedikasi / pengabdian", "Dedication turns talent into mastery.", "Dedikasi mengubah bakat menjadi keahlian."],
      ["craftsmanship", "keahlian membuat kerajinan", "The craftsmanship of this batik is superb.", "Keahlian membuat batik ini luar biasa."],
      ["heritage", "warisan budaya", "We must protect our cultural heritage.", "Kita harus melindungi warisan budaya kita."],
      ["exhibition", "pameran", "The art exhibition opens tomorrow.", "Pameran seninya dibuka besok."],
      ["championship", "kejuaraan", "Our team reached the championship final.", "Tim kami mencapai final kejuaraan."],
      ["endurance", "daya tahan", "Long-distance running builds endurance.", "Lari jarak jauh membangun daya tahan."],
      ["strategy", "strategi", "Chess teaches patience and strategy.", "Catur mengajarkan kesabaran dan strategi."],
      ["appreciation", "apresiasi / penghargaan", "Music appreciation grows with listening.", "Apresiasi musik tumbuh dengan mendengarkan."],
      ["pursue", "mengejar / menekuni", "Pursue your hobby seriously and it may become work.", "Tekuni hobimu serius dan bisa jadi pekerjaan.", "pursued", "pursued"],
    ],
  },
  teknologi: {
    A1: [
      ["phone", "telepon / HP", "My phone is charging.", "HP saya sedang diisi daya."],
      ["computer", "komputer", "The school has ten computers.", "Sekolah punya sepuluh komputer."],
      ["internet", "internet", "The internet is slow today.", "Internet lambat hari ini."],
      ["photo", "foto", "Take a photo of the mountain.", "Ambil foto gunung itu."],
      ["video", "video", "We watched a video about farming.", "Kami menonton video tentang bertani."],
      ["message", "pesan", "I sent a message to my friend.", "Saya mengirim pesan ke teman saya."],
      ["call", "menelepon / panggilan", "Call me when you arrive.", "Telepon saya saat kamu tiba.", "called", "called"],
      ["send", "mengirim", "Send the photo to me, please.", "Tolong kirim fotonya ke saya.", "sent", "sent"],
      ["watch", "menonton", "We watch the news at night.", "Kami menonton berita di malam hari.", "watched", "watched"],
      ["listen", "mendengarkan", "Listen to the teacher carefully.", "Dengarkan guru baik-baik.", "listened", "listened"],
      ["battery", "baterai", "The battery is almost empty.", "Baterainya hampir habis."],
      ["charge", "mengisi daya", "Charge your phone before the trip.", "Isi daya HP-mu sebelum perjalanan.", "charged", "charged"],
    ],
    A2: [
      ["application", "aplikasi", "This application helps me learn English.", "Aplikasi ini membantu saya belajar bahasa Inggris."],
      ["password", "kata sandi", "Never share your password.", "Jangan pernah membagikan kata sandimu."],
      ["download", "mengunduh", "Download the lesson for offline use.", "Unduh pelajarannya untuk dipakai luring.", "downloaded", "downloaded"],
      ["upload", "mengunggah", "She uploaded the video yesterday.", "Dia mengunggah video itu kemarin.", "uploaded", "uploaded"],
      ["screen", "layar", "The screen is too bright.", "Layarnya terlalu terang."],
      ["keyboard", "papan ketik", "Type slowly on the keyboard.", "Ketik pelan-pelan di papan ketik."],
      ["website", "situs web", "The school website has our schedule.", "Situs web sekolah punya jadwal kami."],
      ["online", "daring / online", "We study online when it rains.", "Kami belajar daring saat hujan."],
      ["offline", "luring / offline", "Download first, then learn offline.", "Unduh dulu, lalu belajar luring."],
      ["account", "akun", "Create an account with your email.", "Buat akun dengan emailmu."],
      ["search", "mencari", "Search for the word in the dictionary app.", "Cari katanya di aplikasi kamus.", "searched", "searched"],
      ["update", "memperbarui / pembaruan", "Update the app to fix the error.", "Perbarui aplikasinya untuk memperbaiki error.", "updated", "updated"],
    ],
    B1: [
      ["device", "perangkat", "This device works without electricity for days.", "Perangkat ini bekerja tanpa listrik berhari-hari."],
      ["software", "perangkat lunak", "The software is free for students.", "Perangkat lunaknya gratis untuk pelajar."],
      ["data", "data", "Save your data before closing the app.", "Simpan datamu sebelum menutup aplikasi."],
      ["network", "jaringan", "The network signal is weak in the village.", "Sinyal jaringan lemah di desa."],
      ["signal", "sinyal", "We climbed the hill for a better signal.", "Kami naik bukit demi sinyal lebih baik."],
      ["privacy", "privasi", "Protect your privacy online.", "Lindungi privasimu di internet."],
      ["security", "keamanan", "Strong passwords improve security.", "Kata sandi kuat meningkatkan keamanan."],
      ["artificial intelligence", "kecerdasan buatan (AI)", "Artificial intelligence can help you practise speaking.", "Kecerdasan buatan bisa membantumu berlatih bicara."],
      ["digital", "digital", "Digital books are easy to carry.", "Buku digital mudah dibawa."],
      ["connect", "menghubungkan / terhubung", "Connect to Wi-Fi before the lesson.", "Terhubung ke Wi-Fi sebelum pelajaran.", "connected", "connected"],
      ["share", "berbagi / membagikan", "Share the photo with your family.", "Bagikan fotonya ke keluargamu.", "shared", "shared"],
      ["error", "kesalahan / error", "The app showed an error message.", "Aplikasinya menampilkan pesan error."],
    ],
    B2: [
      ["innovation", "inovasi", "Innovation helps small farmers sell online.", "Inovasi membantu petani kecil berjualan daring."],
      ["automation", "otomatisasi", "Automation changes the kind of work people do.", "Otomatisasi mengubah jenis pekerjaan manusia."],
      ["algorithm", "algoritma", "The algorithm recommends videos you may like.", "Algoritma merekomendasikan video yang mungkin kamu suka."],
      ["database", "basis data", "The library stores books in a database.", "Perpustakaan menyimpan buku dalam basis data."],
      ["encryption", "enkripsi", "Encryption protects messages from strangers.", "Enkripsi melindungi pesan dari orang asing."],
      ["bandwidth", "lebar pita / kapasitas jaringan", "Video calls need more bandwidth.", "Panggilan video butuh kapasitas jaringan lebih besar."],
      ["interface", "antarmuka / tampilan aplikasi", "A simple interface helps beginners.", "Antarmuka sederhana membantu pemula."],
      ["virtual", "virtual / maya", "Virtual classes connect distant villages.", "Kelas virtual menghubungkan desa-desa jauh."],
      ["sustainable", "berkelanjutan", "Solar panels are a sustainable energy source.", "Panel surya adalah sumber energi berkelanjutan."],
      ["analyse data", "menganalisis data", "Farmers analyse data to plan planting.", "Petani menganalisis data untuk merencanakan tanam.", "analysed data", "analysed data"],
      ["platform", "platform / wadah digital", "The learning platform works on cheap phones.", "Platform belajar itu berjalan di HP murah."],
      ["literacy", "literasi / kemampuan membaca-menulis", "Digital literacy is now a basic skill.", "Literasi digital kini keterampilan dasar."],
    ],
  },
};

export type BankWord = {
  en: string;
  id: string;
  example: string;
  exampleId: string;
  level: BankLevel;
  themeId: string;
  themeTitle: string;
  /** Bentuk verb 2 (kemarin) bila kata ini kata kerja. */
  v2?: string;
  /** Bentuk verb 3 (sudah/pernah, setelah have/has) bila kata kerja. */
  v3?: string;
};

/**
 * Gelombang Kata Frekuensi (r35 + r43 + r44 + r45 + r46): 1.472 kata paling
 * sering dipakai yang dulu belum ada sama sekali di aplikasi (day,
 * way, thing, world, life, become, show, hear, big, small, ...
 * gelombang A2 wake, brush, know, say, see, ... lalu gelombang B1
 * amount, cause, citizen, employee, acquire, adapt, ...).
 * Urutannya urutan
 * kegunaan: checkpoint "Kata Paling Sering" mengajarkannya berurutan
 * 8 kata per sesi cerita di satu pintu, dan kata yang sama bisa
 * ditemui di Bank Kata dan Latihan.
 * Tema ini SENGAJA bukan BANK_THEMES: tema di sana otomatis jadi unit
 * peta, dan menambah unit menggeser indeks pelajaran lama.
 */
export const FREQ_THEME_ID = "frekuensi";
export const FREQ_BANK_WORDS: BankWord[] = (["A1", "A2", "B1", "B2", "C1"] as BankLevel[])
  .flatMap((level) => (FREQ_RAW[level] ?? "")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const p = line.split("|");
      return {
        en: p[0] ?? "",
        id: p[1] ?? "",
        example: p[2] ?? "",
        exampleId: p[3] ?? "",
        level,
        themeId: FREQ_THEME_ID,
        themeTitle: "Kata Frekuensi",
        v2: p[4],
        v3: p[5],
      };
    }));

export const BANK_WORDS: BankWord[] = [
  ...BANK_THEMES.flatMap((theme) =>
    BANK_LEVELS.flatMap((level) =>
      [
        ...(BANK_WORDS_RAW[theme.id]?.[level] ?? []),
        ...(BANK_EXTRA_RAW[theme.id]?.[level] ?? []),
      ].map((row) => ({
        en: row[0],
        id: row[1],
        example: row[2],
        exampleId: row[3],
        level,
        themeId: theme.id,
        themeTitle: theme.title,
        v2: row[4],
        v3: row[5],
      })),
    ),
  ),
  ...FREQ_BANK_WORDS,
];

export const BANK_TOTAL = BANK_WORDS.length;
export const BANK_VERB_TOTAL = BANK_WORDS.filter((w) => w.v2).length;

export function bankWords(level?: BankLevel, themeId?: string): BankWord[] {
  return BANK_WORDS.filter(
    (w) => (!level || w.level === level) && (!themeId || w.themeId === themeId),
  );
}

export function bankTheme(themeId: string): BankTheme {
  return BANK_THEMES.find((t) => t.id === themeId) ?? (BANK_THEMES[0] as BankTheme);
}

/**
 * Kata Hari Ini dari Bank Kata: berganti tiap tanggal, sesuai level
 * pengguna (bank kini sampai C1). Deterministik:
 * tanggal + level yang sama selalu memberi kata yang sama hari itu.
 */
export function wordOfDayBank(dateKey: string, level: string): BankWord {
  const bankLevel = (BANK_LEVELS.includes(level as BankLevel) ? level : "C1") as BankLevel;
  const pool = bankWords(bankLevel);
  let h = 2166136261;
  const seed = `${dateKey}-${bankLevel}`;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return pool[Math.abs(h) % pool.length] as BankWord;
}
