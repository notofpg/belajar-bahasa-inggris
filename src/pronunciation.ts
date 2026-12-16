// Contoh pengucapan Belajar Bahasa Inggris: panduan bunyi sederhana ala
// ejaan Indonesia supaya pemula tahu BAGAIMANA mengucapkan, bukan cuma
// disuruh bicara. Keluhan user: "belum lengkap belum ada kaya contoh
// pengucapan nya".
//
// Dua lapis:
// 1. SOUND_GUIDE — panduan kurasi manual untuk kata umum & kata sulit
//    (tidak beraturan), ditulis akurat per kata.
// 2. respell() — perkiraan bunyi berbasis aturan ejaan untuk kata lain.
//    Ini PERKIRAAN ("kira-kira"), bukan transkripsi fonetik; bunyi aslinya
//    selalu bisa didengar lewat tombol 🔊/🐢 (TTS suara Inggris).
//
// Catatan bunyi: "th" = ujung lidah di antara gigi (thank, three);
// "sy" = seperti "syarat"; "c" = seperti "cari"; "j" = seperti "jalan".

/** Panduan bunyi kurasi: kata Inggris -> bunyi ala ejaan Indonesia. */
export const SOUND_GUIDE: Record<string, string> = {
  // Kata fungsi & percakapan dasar
  the: "de", a: "e", an: "en", i: "ai", you: "yu", he: "hi", she: "syi",
  we: "wi", they: "dei", my: "mai", your: "yor", his: "his", her: "her",
  our: "aur", their: "der", me: "mi", him: "him", us: "as", them: "dem",
  this: "dis", that: "det", these: "diz", those: "douz", it: "it",
  is: "is", are: "ar", am: "em", was: "woz", were: "wer", be: "bi",
  been: "bin", have: "hev", has: "hez", had: "hed", do: "du", does: "daz",
  did: "did", done: "dan", will: "wil", would: "wud", can: "ken",
  could: "kud", should: "syud", may: "mei", might: "mait", must: "mast",
  what: "wot", where: "wer", when: "wen", who: "hu", why: "wai",
  how: "hau", which: "wic", here: "hir", there: "der", now: "nau",
  then: "den", today: "tudei", tomorrow: "tumorou", yesterday: "yesterdei",
  morning: "morning", afternoon: "afternun", evening: "ivning",
  night: "nait", hello: "helo", hi: "hai", please: "pliz",
  thank: "thengk", thanks: "thengks", sorry: "sori", excuse: "ikskyuz",
  welcome: "welkam", goodbye: "gudbai", yes: "yes", no: "no", not: "not",
  very: "veri", much: "mac", many: "meni", more: "mor", most: "moust",
  some: "sam", any: "eni", all: "ol", one: "wan", two: "tu",
  three: "thri", four: "for", five: "faiv", six: "siks", seven: "seven",
  eight: "eit", nine: "nain", ten: "ten", eleven: "ileven",
  twelve: "twelv", twenty: "twenti", thirty: "therti", forty: "forti",
  fifty: "fifti", hundred: "handred", first: "ferst", name: "neim",
  live: "liv", from: "from", work: "werk", study: "stadi", like: "laik",
  love: "lav", want: "wont", need: "nid", go: "gou", goes: "gouz",
  went: "went", come: "kam", eat: "it", ate: "eit", drink: "dringk",
  sleep: "slip", buy: "bai", bought: "bot", sell: "sel", speak: "spik",
  listen: "lisen", read: "rid", write: "rait", learn: "lern",
  teach: "tic", practice: "prektis", help: "help", make: "meik",
  take: "teik", give: "giv", get: "get", see: "si", look: "luk",
  watch: "woc", play: "plei", walk: "wok", run: "ran", sit: "sit",
  stand: "stend", open: "oupen", close: "klouz", cook: "kuk",
  wash: "wosy", start: "start", finish: "finisy", try: "trai",
  use: "yuz", think: "thingk", know: "nou", feel: "fil", good: "gud",
  bad: "bed", big: "big", small: "smol", happy: "hepi", sad: "sed",
  tired: "tayerd", hungry: "hanggri", thirsty: "thersti", sick: "sik",
  hot: "hot", cold: "kould", new: "nyu", old: "ould", young: "yang",
  beautiful: "byutiful", easy: "izi", difficult: "difikalt",
  important: "important", delicious: "dilisyus", favorite: "feivorit",
  // Bank kata: keluarga, makanan, rumah, sekolah
  family: "femili", mother: "mader", father: "fader", sister: "sister",
  brother: "brader", child: "caild", children: "cildren",
  people: "pipol", friend: "frend", teacher: "ticer", student: "studen",
  school: "skul", house: "haus", home: "houm", rice: "rais",
  water: "woter", food: "fud", money: "mani", time: "taim", day: "dei",
  week: "wik", year: "yir", village: "vilij", city: "siti",
  market: "market", field: "fild", english: "ingglisy", wife: "waif",
  baby: "beibi", egg: "eg", bread: "bred", fish: "fisy",
  chicken: "ciken", fruit: "frut", banana: "banana", tea: "ti",
  coffee: "kofi", sugar: "syuger", room: "rum", door: "dor",
  window: "windou", table: "teibel", chair: "cer", kitchen: "kicen",
  bathroom: "bethrum", key: "ki", bag: "beg", book: "buk", pen: "pen",
  class: "kles", lesson: "lesen", question: "kwescen", answer: "enser",
  word: "werd", homework: "houmwerk", red: "red", blue: "blu",
  green: "grin", yellow: "yelou", black: "blek", white: "wait",
  cat: "ket", dog: "dog", bird: "berd", duck: "dak", cow: "kau",
  goat: "gout", horse: "hors", mouse: "maus", snake: "sneik",
  fly: "flai", head: "hed", eye: "ai", hand: "hend", leg: "leg",
  mouth: "mauth", tooth: "tuth", doctor: "dokter", healthy: "helthi",
  rest: "rest", rain: "rein", sun: "san", cloud: "klaud", wind: "wind",
  monday: "mandei", tuesday: "tuzdei", wednesday: "wenzdei",
  thursday: "therzdei", friday: "fraidei", saturday: "seterdei",
  sunday: "sandei", month: "manth", calendar: "kelender",
  apple: "epel", orange: "orenj", mango: "menggo", grape: "greip",
  carrot: "keret", potato: "poteitou", tomato: "tomeitou",
  onion: "anyen", chili: "cili", vegetable: "vejetebel", sweet: "swit",
  sour: "sauer", salty: "solti", bitter: "biter", spicy: "spaisi",
  juice: "jus", soup: "sup", cake: "keik", candy: "kendi", salt: "solt",
  glasses: "glesiz", umbrella: "ambrela", wallet: "wolet", toy: "toi",
  ball: "bol", picture: "pikcer", clock: "klok", mirror: "mirer",
  towel: "tauel", garden: "garden", flower: "flauer", grass: "gres",
  mountain: "maunten", beach: "bic", sea: "si", lake: "leik",
  island: "ailend", sky: "skai", stone: "stoun", car: "kar",
  motorbike: "mouterbaik", bicycle: "baisikel", boat: "bout",
  plane: "plein", truck: "trak", wheel: "wil", helmet: "helmet",
  fuel: "fyuel", airport: "erport", tall: "tol", short: "syort",
  long: "long", fast: "fest", slow: "slou", man: "men", woman: "wumen",
  boy: "boi", girl: "gerl", neighbor: "neiber", guest: "gest",
  cousin: "kazen", uncle: "angkel", aunt: "ant", pencil: "pensil",
  paper: "peiper", ruler: "ruler", eraser: "ireiser",
  notebook: "noutbuk", dictionary: "diksyeneri", map: "mep",
  desk: "desk", backpack: "bekpek", lion: "layen", tiger: "taiger",
  elephant: "elefen", monkey: "mangki", rabbit: "rebit", frog: "frog",
  butterfly: "baterflai", ant: "ent", bee: "bi", spider: "spaider",
  pay: "pei", shop: "syop", discount: "diskount", pricey: "praisi",
  affordable: "efordabel", free: "fri", save: "seiv", enough: "inaf",
  bus: "bas", train: "trein", road: "roud", ticket: "tiket",
  trip: "trip", arrive: "eraiv", leave: "liv", travel: "trevel",
  farmer: "farmer", nurse: "ners", driver: "draiver", seller: "seler",
  office: "ofis", busy: "bizi", hard: "hard", sing: "sing",
  dance: "dens", game: "geim", music: "myuzik", movie: "muvi",
  football: "futbol", fishing: "fisying", fun: "fan", shirt: "syert",
  dress: "dres", shoes: "syuz", hat: "het", pants: "pents",
  wear: "wer", size: "saiz", hospital: "hospital", bank: "bengk",
  mosque: "mosk", bridge: "brij", river: "river", park: "park",
  street: "strit", corner: "korner", distance: "distens",
  angry: "enggri", afraid: "efreid", proud: "praud", shy: "syai",
  brave: "breiv", calm: "kam", worried: "werid",
  surprised: "serpraizd", hope: "houp", smartphone: "smartfoun",
  message: "mesij", photo: "foutou", video: "vidio", internet: "internet",
  send: "send", call: "kol", charge: "carj", screen: "skrin",
  button: "baten", swim: "swim", jump: "jamp", climb: "klaim",
  draw: "dro", drive: "draiv", ride: "raid", carry: "keri",
  wait: "weit", laugh: "lef", holiday: "holidei", visit: "vizit",
  picnic: "piknik", birthday: "berthdei", party: "parti", gift: "gift",
  invite: "invait", celebrate: "selibreit", weekend: "wikend",
  journey: "jerni", able: "eibel", careful: "kerful", quiet: "kwaiet",
  early: "erli", late: "leit", ready: "redi", safe: "seif",
  dangerous: "deinjeres", polite: "pelait", rule: "rul",
  little: "litel", few: "fyu", several: "sevrel", bottle: "botel",
  glass: "gles", cup: "kap", kilo: "kilou", best: "best",
  worst: "werst", chore: "cor", sweep: "swip", laundry: "londri",
  dishes: "disyiz", garbage: "garbij", floor: "flor", roof: "ruf",
  wall: "wol", stairs: "sterz", said: "sed", says: "sez",
  again: "egen", against: "egenst", area: "eria", idea: "aidia",
  real: "riel", really: "rili", usually: "yuzueli", often: "ofen",
  always: "olweiz", never: "never", sometimes: "samtainz",
  together: "tugeder", another: "anader", other: "ader", about: "ebaut",
  because: "bikoz", before: "bifor", after: "after", through: "thru",
  thought: "thot", though: "dou", although: "oldou",
  comfortable: "kamfterbel",
  chocolate: "coklet", clothes: "klouz", hour: "auer", honest: "onest",
  whole: "houl", wrong: "rong", knife: "naif", knee: "ni",
  comb: "koum", debt: "det", doubt: "daut", subtle: "satel",
  receipt: "risit", science: "saiens", muscle: "masel",
  schedule: "skedyul", choir: "kwaier", chaos: "keios",
  character: "kerikter", stomach: "stamek", ache: "eik",
  headache: "hedeik", stomachache: "stamekeik", toothache: "tutheik",
  knowledge: "nolij", university: "yuniversiti", government: "gavernmen",
  environment: "invairenmen", experience: "ikspiriens",
  opportunity: "oportyuniti", technology: "teknoloji",
  responsibility: "rispansibiliti", development: "divelopmen",
  grandmother: "grenmader", wound: "wund", daughter: "doter",
  business: "biznis", relationship: "rileisyensyip",
  achievement: "ecivmen", lecture: "lekcer", algorithm: "elgeridem",
  prison: "prizen", develop: "divelop", friendly: "frendli",
  monthly: "manthli", nowadays: "nauedeiz", tourist: "turist",
  biggest: "bigest", search: "serc", nature: "neicer",
  future: "fyucer", culture: "kalcer", picture2: "pikcer",
  education: "ejukeisyen", information: "informasyen",
};

/** Kata yang panduan kurasinya ada (tanpa kunci bantu berakhiran angka). */
export function curatedGuide(word: string): string | null {
  const w = word.toLowerCase().replace(/[^a-z'-]/g, "");
  return SOUND_GUIDE[w] ?? null;
}

// --- Perkiraan bunyi berbasis aturan ejaan (untuk kata di luar kurasi) ---

// Penanda sementara supaya hasil penggantian tidak diproses ulang.
const PH: Record<string, string> = {
  "\uE000": "ei", "\uE001": "ai", "\uE002": "ou", "\uE003": "au",
  "\uE004": "oi", "\uE005": "yu", "\uE006": "sy", "\uE007": "th",
  "\uE008": "ng", "\uE009": "er", "\uE00A": "or", "\uE00B": "ar",
  "\uE00C": "c",
};

function respellWord(raw: string): string {
  let w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return "";
  const curated = SOUND_GUIDE[w];
  if (curated) return curated;

  // Akhiran umum dulu.
  w = w
    .replace(/tion$/, "syen")
    .replace(/sion$/, "syen")
    .replace(/ture$/, "cer")
    .replace(/ious$/, "ies")
    .replace(/ous$/, "es")
    .replace(/able$/, "ebel")
    .replace(/ible$/, "ibel")
    .replace(/fulness$/, "fulnes")
    .replace(/ness$/, "nes")
    .replace(/ment$/, "men")
    .replace(/ity$/, "iti")
    .replace(/ive$/, "iv")
    .replace(/ful$/, "ful")
    .replace(/less$/, "les")
    .replace(/ly$/, "li")
    .replace(/ing$/, "ing")
    .replace(/ed$/, (_m, off: number, s: string) =>
      /[td]$/.test(s.slice(0, off)) ? "id" : "d");

  // Gugus huruf khusus.
  w = w
    .replace(/eigh/g, "\uE000")
    .replace(/igh/g, "\uE001")
    .replace(/ph/g, "f")
    .replace(/sh/g, "\uE006")
    .replace(/th/g, "\uE007")
    .replace(/wh/g, "w")
    .replace(/ck/g, "k")
    .replace(/qu/g, "kw")
    .replace(/tch/g, "\uE00C")
    .replace(/dge/g, "j")
    .replace(/ch/g, "\uE00C")
    .replace(/ng(?![aeiouy])/g, "\uE008")
    .replace(/x/g, "ks");

  // Vokal + konsonan + e di akhir (name -> neim, ride -> raid).
  w = w.replace(/([aeiou])([bcdfgjklmnpqrstvwxz])e$/, (_m, v: string, c: string) => {
    const map: Record<string, string> = {
      a: "\uE000", e: "i", i: "\uE001", o: "\uE002", u: "\uE005",
    };
    return `${map[v]}${c}`;
  });
  // -ble/-ple/-tle di akhir: table -> teibel, people -> pipol (kurasi).
  w = w.replace(/([bcdfgpt])le$/, "$1el");

  // Pasangan vokal.
  w = w
    .replace(/ee|ea/g, "i")
    .replace(/ai|ay|ei/g, "\uE000")
    .replace(/oa/g, "\uE002")
    .replace(/oo/g, "u")
    .replace(/ou/g, "\uE003")
    .replace(/ow/g, "\uE002")
    .replace(/oi|oy/g, "\uE004")
    .replace(/au|aw/g, "o")
    .replace(/ew/g, "\uE005")
    .replace(/ie/g, "i")
    .replace(/ue/g, "u")
    .replace(/ey$/g, "i")
    .replace(/ey/g, "\uE000");

  // Vokal + r.
  w = w
    .replace(/ar/g, "\uE00B")
    .replace(/er|ir|ur/g, "\uE009")
    .replace(/or/g, "\uE00A");

  w = w.replace(/([bcdfgjklmnpqrstvwxz])\1+/g, "$1");
  // c/g lunak, e akhir bisu, y akhir.
  w = w
    .replace(/c(?=[eiy])/g, "s")
    .replace(/c/g, "k")
    .replace(/g(?=[eiy])/g, "j")
    .replace(/e$/, "")
    .replace(/y$/, "i");

  // Vokal tunggal tersisa.
  w = w
    .replace(/a/g, "e")
    .replace(/u/g, "a")
    .replace(/o/g, "o");

  // Konsonan ganda diringkas; -es akhir.
  w = w.replace(/(.)\1+/g, "$1").replace(/es$/, "s");

  for (const [ph, out] of Object.entries(PH)) w = w.split(ph).join(out);
  return w;
}

/**
 * Panduan bunyi satu kata/frasa ala ejaan Indonesia.
 * Contoh: name -> "neim", mother -> "mader", thank -> "thengk".
 */
export function soundGuide(text: string): string {
  return text
    .toLowerCase()
    .split(/[\s-]+/)
    .map((w) => respellWord(w))
    .filter(Boolean)
    .join(" ");
}

/**
 * Kata-kata "sulit" dalam kalimat: yang panduan kurasinya ada dan bunyinya
 * tidak sama persis dengan ejaannya — inilah yang ditampilkan sebagai
 * bantuan bunyi, supaya tidak memenuhi layar dengan kata yang sudah jelas.
 */
export function hardWordsIn(sentence: string): { word: string; guide: string }[] {
  const seen = new Set<string>();
  const out: { word: string; guide: string }[] = [];
  for (const raw of sentence.split(/\s+/)) {
    const word = raw.toLowerCase().replace(/[^a-z'-]/g, "");
    if (!word || seen.has(word)) continue;
    seen.add(word);
    const guide = curatedGuide(word);
    if (guide && guide.replace(/-/g, "") !== word) out.push({ word, guide });
  }
  return out;
}

// --- Umpan balik per kata dari transkrip mikrofon ---

function normWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.!?,;:""]/g, "")
    .replace(/\bi'm\b/g, "i am")
    .replace(/\byou're\b/g, "you are")
    .replace(/\bdon't\b/g, "do not")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/'s\b/g, " is")
    .replace(/'re\b/g, " are")
    .replace(/'ve\b/g, " have")
    .replace(/'ll\b/g, " will")
    .split(/\s+/)
    .filter(Boolean);
}

export interface WordFeedback {
  /** Kata target yang terdengar dikenali mikrofon. */
  matched: string[];
  /** Kata target yang belum terdengar, lengkap dengan panduan bunyinya. */
  missed: { word: string; guide: string }[];
  /** 0-100, proporsi kata target yang dikenali (bukan nilai fonetik). */
  score: number;
}

/**
 * Bandingkan transkrip dengan kalimat target kata demi kata (LCS urutan).
 * Jujur soal batasnya: ini dari kata yang DIKENALI mikrofon, bukan
 * penilaian bunyi/fonetik — kata yang "belum terdengar" bisa jadi
 * pengucapannya belum pas atau mikrofonnya yang kurang menangkap.
 */
export function wordFeedback(transcript: string, target: string): WordFeedback {
  const t = normWords(target);
  const g = normWords(transcript);
  const dp = Array.from({ length: t.length + 1 }, () => new Array(g.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++)
    for (let j = 1; j <= g.length; j++)
      dp[i][j] = t[i - 1] === g[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const matchedIdx = new Set<number>();
  let i = t.length, j = g.length;
  while (i > 0 && j > 0) {
    if (t[i - 1] === g[j - 1]) { matchedIdx.add(i - 1); i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  const matched = t.filter((_, idx) => matchedIdx.has(idx));
  const missed = t
    .filter((_, idx) => !matchedIdx.has(idx))
    .map((word) => ({ word, guide: soundGuide(word) }));
  return {
    matched,
    missed,
    score: t.length ? Math.round((matched.length / t.length) * 100) : 0,
  };
}
