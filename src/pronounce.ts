// Panduan bunyi sederhana bahasa Indonesia untuk kata bahasa Inggris.
// Ini BUKAN fonetik IPA dan bukan pengganti suara: ini ejaan bantu agar
// pemula berani mengucapkan, sementara tombol suara (TTS) memberi bunyi
// sebenarnya. Kata yang bunyinya tidak beraturan ditulis tangan di
// kamus kecil di bawah (kata A1 paling sering + verb tidak beraturan);
// sisanya memakai aturan ejaan-bunyi sederhana.

const DICT: Record<string, string> = {
  // Keluarga & orang
  mother: "ma-dhe", father: "fa-dhe", brother: "bra-dhe", sister: "sis-ter",
  grandmother: "gren-ma-dhe", grandfather: "gren-fa-dhe", child: "caild",
  children: "cil-dren", husband: "has-ben", wife: "waif", woman: "wu-men",
  women: "wi-men", people: "pi-pel", friend: "frend", friends: "frends",
  together: "te-ge-dhe", english: "ing-glish", one: "wan", other: "a-dhe",
  reading: "ri-ding", grandma: "gren-ma", songs: "songz", teeth: "tith",
  clock: "klok", cloud: "klaud", wind: "wind",
  young: "yang", daughter: "do-ter", neighbour: "nei-ber",
  // Makanan & minuman
  water: "wo-ter", bread: "bred", egg: "eg", chicken: "ci-ken", fish: "fisy",
  fruit: "frut", milk: "milk", tea: "ti", hungry: "hang-gri", eat: "it",
  drink: "dringk", sugar: "syu-ger", salt: "solt", apple: "e-pel",
  banana: "be-na-na", coffee: "ko-fi", cake: "keik", soup: "sup",
  breakfast: "brek-fest", vegetable: "vej-te-bel", delicious: "di-li-syes",
  // Rumah & benda
  house: "haus", door: "dor", window: "win-dou", room: "rum",
  kitchen: "ki-cen", bathroom: "bath-rum", bed: "bed", table: "tei-bel",
  chair: "cer", key: "ki", clean: "klin", garden: "gar-den",
  // Sekolah
  school: "skul", teacher: "ti-cer", student: "stiu-den", book: "buk",
  pen: "pen", bag: "beg", class: "klas", read: "rid", write: "rait",
  learn: "lern", question: "kwes-cen", pencil: "pen-sil", notebook: "nout-buk",
  // Kerja & uang
  work: "werk", farmer: "far-mer", chef: "syef", seller: "se-ler",
  driver: "drai-ver", office: "o-fis", earn: "ern", busy: "bi-zi",
  help: "help", start: "start", finish: "fi-nisy", job: "job",
  money: "ma-ni", price: "prais", cheap: "cip", expensive: "eks-pen-sif",
  buy: "bai", sell: "sel", shop: "syop", market: "mar-ket", pay: "pei",
  coin: "koin", basket: "bas-ket", free: "fri",
  // Perjalanan
  bus: "bas", train: "trein", road: "roud", map: "mep", ticket: "ti-ket",
  go: "gou", come: "kam", left: "left", right: "rait", near: "nir",
  // r98 temuan vision: leave bukan "laiv", have bukan "heiv".
  leave: "liv", leaves: "livz", have: "hev", has: "hez", having: "he-ving",
  far: "far", walk: "wok", car: "kar", bicycle: "bai-si-kel",
  street: "strit",
  // Kesehatan & tubuh
  body: "bo-di", head: "hed", hand: "hend", eye: "ai", sick: "sik",
  tired: "tai-erd", doctor: "dok-ter", medicine: "me-di-sin", sleep: "slip",
  strong: "strong", healthy: "hel-thi", pain: "pein",
  // Waktu & cuaca
  morning: "mor-ning", afternoon: "af-ter-nun", night: "nait", today: "tu-dei",
  tomorrow: "tu-mo-rou", yesterday: "yes-ter-dei", sun: "san", rain: "rein",
  hot: "hot", cold: "kould", week: "wik", hour: "au-er", evening: "iv-ning",
  // Perasaan
  happy: "he-pi", sad: "sed", angry: "eng-gri", afraid: "e-freid",
  thirsty: "thers-ti", love: "lav", like: "laik", hate: "heit",
  good: "gud", bad: "bed",
  // Hobi
  play: "plei", sing: "sing", dance: "dens", football: "fut-bol",
  music: "miu-zik", film: "film", game: "geim", draw: "dro", swim: "swim",
  run: "ran", fun: "fan", story: "sto-ri",
  // Teknologi
  phone: "foun", computer: "kom-piu-ter", internet: "in-ter-net",
  photo: "fou-tou", video: "vi-di-ou", message: "me-sij", call: "kol",
  send: "send", watch: "woc", listen: "li-sen", battery: "be-te-ri",
  charge: "carj",
  // Kata fungsi & sapaan
  hello: "he-lou", name: "neim", please: "pliz", thank: "thengk", now: "nau",
  // Unit 1 (r58): diaudit satu-satu, aturan ejaan saja salah untuk
  // kata-kata ini (I bukan "i", live bukan "laiv", village/country).
  i: "ai", my: "mai", am: "em", is: "iz", are: "ar", you: "yu",
  he: "hi", she: "syi", we: "wi", they: "dhei", hi: "hai",
  goodbye: "gud-bai", meet: "mit", nice: "nais", very: "ve-ri",
  fine: "fain", and: "end", live: "liv", from: "from", in: "in",
  village: "vil-ij", city: "si-ti", country: "kan-tri", a: "e",
  thanks: "thengks", sorry: "so-ri", yes: "yes", no: "nou", what: "wot",
  // Angka & warna dasar (r63): ejaannya menipu pemula Indonesia.
  two: "tu", three: "thri", four: "for", five: "faiv", six: "siks",
  seven: "se-ven", eight: "eit", nine: "nain", ten: "ten",
  red: "red", blue: "blu", green: "grin", yellow: "ye-lou",
  black: "blek", white: "wait",
  // Verb dasar (r63): do/make tidak dibaca seperti ejaannya;
  // read verb 1 dibaca "rid", verb 2/3 dibaca "red".
  do: "du", make: "meik", does: "daz", done: "dan",
  where: "wer", when: "wen", why: "wai", how: "hau", who: "hu",
  this: "dhis", that: "dhet", there: "dher", here: "hir",
  // Verb tidak beraturan (bentuk 1/2/3 yang sering dipakai)
  went: "went", gone: "gon", ate: "eit", eaten: "i-ten", drank: "drengk",
  drunk: "drangk", came: "keim", saw: "so", seen: "sin", took: "tuk",
  taken: "tei-ken", gave: "geiv", given: "gi-ven", wrote: "rout",
  written: "ri-ten", spoke: "spouk", spoken: "spou-ken", bought: "bot",
  brought: "brot", thought: "thot", taught: "tot", caught: "kot",
  began: "bi-gen", begun: "bi-gan", broke: "brouk", broken: "brou-ken",
  chose: "couz", chosen: "cou-zen", drove: "drouv", driven: "dri-ven",
  fell: "fel", fallen: "fo-len", felt: "felt", flew: "flu", flown: "floun",
  forgot: "for-got", forgotten: "for-go-ten", grew: "gru", grown: "groun",
  heard: "herd", knew: "nu", known: "noun", lost: "lost",
  made: "meid", met: "met", paid: "peid", ran: "ren", rode: "roud",
  ridden: "ri-den", sang: "seng", sung: "sang", sat: "set", slept: "slept",
  sold: "sould", stood: "stud", swam: "swem", swum: "swam", told: "tould",
  understood: "an-der-stud", woke: "wouk", woken: "wou-ken", wore: "wor",
  worn: "worn", won: "wan", became: "bi-keim", built: "bilt", sent: "sent",
  spent: "spent", kept: "kept", held: "held", found: "faund",
  said: "sed", beautiful: "byu-ti-ful", knowledge: "no-lij",
  schedule: "ske-jul", comfortable: "kamf-ter-bel", queue: "kyu",
  through: "thru", enough: "i-naf", responsibility: "ris-pon-si-bi-li-ti",
  experience: "eks-pi-ri-ens", environment: "en-vai-ren-men",
  government: "ga-vern-men", development: "di-ve-lop-men",
  information: "in-for-mei-syen", education: "e-ju-kei-syen",
  pronunciation: "pro-nan-si-ei-syen", vocabulary: "vo-ke-byu-le-ri",
  // Gelombang Kata Paling Sering (r35): kata paling sering dipakai yang
  // bunyinya tidak bisa ditebak dari ejaan oleh pemula Indonesia.
  thing: "thing", world: "werld", life: "laif", part: "part",
  place: "pleis", case: "keis", number: "nam-ber", group: "grup",
  problem: "prob-lem", fact: "fekt", kind: "kaind", service: "ser-vis",
  power: "pau-er", line: "lain", member: "mem-ber", law: "lo",
  community: "ke-myu-ni-ti", minute: "mi-nit", idea: "ai-di-e",
  parent: "pe-rent", face: "feis", others: "a-ders", level: "le-vel",
  health: "helth", person: "per-sen", art: "art", war: "wor",
  history: "his-te-ri", party: "par-ti", reason: "ri-zen",
  research: "ri-serc", air: "er", force: "fors", foot: "fut",
  boyfriend: "boi-frend", girl: "gerl", side: "said",
  airplane: "er-plein", bird: "berd", cat: "ket", dog: "dog",
  tree: "tri", flower: "flau-er", moon: "mun", star: "star",
  sea: "si", river: "ri-ver", mountain: "maun-ten", town: "taun",
  land: "lend", field: "fild", paper: "pei-per",
  restaurant: "res-te-rant", mosque: "mosk", church: "cerc",
  become: "bi-kam", show: "syou", hear: "hir", mean: "min",
  allow: "e-lau", add: "ed", offer: "o-fer", consider: "ken-si-der",
  appear: "e-pir", serve: "serv", die: "dai", build: "bild",
  fall: "fol", cut: "kat", reach: "ric", kill: "kil",
  remain: "ri-mein", suggest: "se-jest", pass: "pas",
  require: "ri-kwair", pull: "pul", return: "ri-tern",
  develop: "di-ve-lep", carry: "ke-ri", receive: "ri-siv",
  hit: "hit", produce: "pre-dyus", base: "beis", pick: "pik",
  lead: "lid", follow: "fo-lou", create: "kri-eit", aloud: "e-laud",
  down: "daun", stand: "stend", get: "get",
  back: "bek", out: "aut", look: "luk", talk: "tok", ask: "ask",
  think: "thingk", big: "big", small: "smol", new: "nyu",
  old: "ould", warm: "worm", cool: "kul", easy: "i-zi",
  difficult: "di-fi-kelt", hard: "hard", soft: "soft", fast: "fast",
  slow: "slou", high: "hai", low: "lou", long: "long",
  short: "syort", dirty: "der-ti", weak: "wik", ready: "re-di",
  sure: "syur", true: "tru", wrong: "rong", different: "di-fe-rent",
  same: "seim", another: "e-na-der", last: "last",
  next: "nekst", still: "stil", too: "tu", also: "ol-sou",
  only: "oun-li", really: "ri-e-li", maybe: "mei-bi",
  probably: "prob-e-bli", alone: "e-loun", eleven: "i-le-ven",
  twelve: "twelv", thirteen: "ther-tin", fourteen: "for-tin",
  fifteen: "fif-tin", sixteen: "siks-tin", seventeen: "se-ven-tin",
  eighteen: "ei-tin", nineteen: "nain-tin", twenty: "twen-ti",
  thirty: "ther-ti", forty: "for-ti", fifty: "fif-ti",
  sixty: "siks-ti", seventy: "se-ven-ti", eighty: "ei-ti",
  ninety: "nain-ti", hundred: "han-dred", thousand: "thau-zen",
  million: "mi-lyen", brown: "braun", pink: "pingk",
  purple: "per-pel", orange: "o-rinj", grey: "grei", ear: "ir",
  nose: "nouz", mouth: "mauth", tooth: "tuth", hair: "her",
  neck: "nek", shoulder: "syou-der", arm: "arm", leg: "leg",
  knee: "ni", finger: "fing-ger", heart: "hart", bone: "boun",
  skin: "skin", meat: "mit", noodle: "nu-del", chili: "ci-li",
  onion: "an-yen", garlic: "gar-lik", tomato: "te-mei-tou",
  potato: "pe-tei-tou", carrot: "ke-ret", cucumber: "kyu-kam-ber",
  corn: "korn", peanut: "pi-nat", coconut: "kou-ke-nat",
  mango: "meng-gou", lemon: "le-men", watermelon: "wo-ter-me-len",
  pineapple: "pain-e-pel", papaya: "pe-pai-e", trousers: "trau-zers",
  dress: "dres", skirt: "skert", jacket: "je-kit", hat: "het",
  socks: "soks", glasses: "gla-siz", umbrella: "am-bre-le",
  towel: "tau-el", soap: "soup", toothbrush: "tuth-brasy",
  mirror: "mi-rer", scissors: "si-zers", knife: "naif",
  spoon: "spun", fork: "fork", plate: "pleit", bowl: "boul",
  cup: "kap", glass: "glas", bottle: "bo-tel", box: "boks",
  rope: "roup", wood: "wud", stone: "stoun", iron: "ai-ern",
  plastic: "plas-tik", cloth: "kloth", gold: "gould",
  silver: "sil-ver", cow: "kau", goat: "gout", duck: "dak",
  pig: "pig", horse: "hors", buffalo: "ba-fe-lou", mouse: "maus",
  ant: "ent", mosquito: "mes-ki-tou", butterfly: "ba-ter-flai",
  snake: "sneik", frog: "frog", monkey: "mang-ki",
  elephant: "e-le-fent", tiger: "tai-ger", lion: "lai-en",
  bear: "ber", rabbit: "re-bit", turtle: "ter-tel",
  sky: "skai", earth: "erth", fire: "fai-er",
  smoke: "smouk", ice: "ais", snow: "snou", thunder: "than-der",
  lightning: "lait-ning", rainbow: "rein-bou", forest: "fo-rest",
  beach: "bic", island: "ai-lend", lake: "leik", ocean: "ou-syen",
  valley: "ve-li", cave: "keiv", sand: "send", mud: "mad",
  grass: "gras", leaf: "lif", root: "rut", seed: "sid",
  soil: "soil", calendar: "ke-len-der",
  weekend: "wik-end", age: "eij", some: "sam", any: "e-ni",
  every: "ev-ri", each: "ic", both: "bouth", few: "fyu",
  many: "me-ni", much: "mac", more: "mor", most: "moust",
  less: "les", least: "list", own: "oun", without: "wi-thaut",
  about: "e-baut", under: "an-der", over: "ou-ver",
  between: "bi-twin", behind: "bi-haind", inside: "in-said",
  outside: "aut-said", until: "en-til",
  // r79 temuan vision r78: panduan bunyi komparatif/cerita berikutnya
  // yang dulu salah (bigger=bigjer, cheaper=siper, proud=prod,
  // weather=wither, furniture=furniser, interview=interviw).
  bigger: "bi-ger", biggest: "bi-gest", smaller: "smo-ler",
  smallest: "smo-lest", faster: "fas-ter", fastest: "fas-test",
  better: "be-ter", best: "best", than: "dhen", cheaper: "ci-per",
  cheapest: "ci-pest", easier: "i-zi-er", easiest: "i-zi-est",
  yours: "yorz", proud: "praud", recover: "ri-ka-ver",
  quickly: "kwik-li", furniture: "fer-ni-cer", weather: "we-dhe",
  interview: "in-ter-vyu",
  fishing: "fi-sying", ability: "e-bi-li-ti", uncle: "ang-kel",
  wooden: "wu-den", fence: "fens",
  rent: "rent", join: "join", download: "daun-loud",
  stairs: "sters", journey: "jer-ni", traffic: "tre-fik",
  station: "stei-syen", quiet: "kwai-et", borrow: "bo-rou",
  cloudy: "klau-di", bridge: "brij", wedding: "we-ding",
  early: "er-li",
  // r80 temuan vision r79: panduan generik salah untuk kata di
  // sekitar posisi audit (straight=straeit, shoes=syoes,
  // useful=useful, these=thes, son=son, exam=eksam). Kata-kata
  // ini ditulis tangan; aturan generik tidak lagi menebaknya.
  straight: "streit", shirt: "syert", shoes: "syuz",
  useful: "yus-ful", worry: "we-ri", practice: "prek-tis",
  practise: "prek-tis", sentence: "sen-tens", these: "dhiz",
  those: "dhouz", son: "san", married: "me-rid",
  passport: "pas-port", uniform: "yu-ni-form", feeling: "fi-ling",
  connection: "ke-nek-syen", tastes: "teists", exam: "ig-zem",
  living: "li-ving", photography: "fe-to-gre-fi", budget: "ba-jet",
  bored: "bord", forecast: "for-kast", neighbourhood: "nei-ber-hud",
  neighborhood: "nei-ber-hud", throat: "throut", try: "trai",
  library: "lai-bre-ri", clinic: "kli-nik",
  birthday: "berth-dei", floor: "flor", windy: "win-di",
  lend: "lend", tank: "tengk",
  // r81 temuan vision r80: scared dulu panduan generiknya "sird"
  // (ea->i, c lunak). Keluarga -are/-ed perasaan ditulis tangan.
  scared: "skerd", scare: "sker", scary: "ske-ri",
  care: "ker", cared: "kerd", share: "syer", shared: "syerd",
  prepare: "pri-per", worried: "we-rid", excited: "ik-sai-ted",
  surprised: "ser-praizd", interested: "in-ter-es-ted",
  disappointed: "di-se-poin-ted", nervous: "ner-ves",
};

function guideWord(raw: string): string {
  const w = raw.toLowerCase().replace(/[^a-z']/g, "");
  if (!w) return "";
  const known = DICT[w];
  if (known) return known;
  let s = w.replace(/'/g, "");
  // r79: bunyi gabungan dilindungi penanda sementara supaya aturan
  // berikutnya tidak mengubahnya lagi (cheaper dulu ciper -> siper,
  // proud dulu praud -> prod, furniture dulu furnicer -> furniser).
  const CH = "\uE000";
  const SH = "\uE001";
  const TH = "\uE002";
  const CER = "\uE003";
  // Pola bunyi yang paling sering, urutan dari yang paling spesifik.
  s = s
    .replace(/tion/g, "syen")
    .replace(/sion/g, "zyen")
    .replace(/cian/g, "syen")
    .replace(/ture/g, CER)
    .replace(/ough/g, "o")
    .replace(/augh/g, "o")
    .replace(/eigh/g, "ei")
    .replace(/ight/g, "ait")
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/qu/g, "kw")
    .replace(/wh/g, "w")
    .replace(/sh/g, SH)
    .replace(/ch/g, CH)
    .replace(/th/g, TH)
    .replace(/ee/g, "i")
    .replace(/ea/g, "i")
    .replace(/oo/g, "u")
    // au/aw asli dulu, baru ou/ow menjadi au; urutan terbalik
    // mengubah proud menjadi prod.
    .replace(/au/g, "o")
    .replace(/aw/g, "o")
    .replace(/ou/g, "au")
    .replace(/ow/g, "au")
    .replace(/ai/g, "ei")
    .replace(/ay/g, "ei")
    .replace(/oa/g, "ou")
    .replace(/ie/g, "i")
    .replace(/ue/g, "u")
    .replace(/ui/g, "u")
    .replace(/oi/g, "oi")
    .replace(/oy/g, "oi")
    .replace(/x/g, "ks");
  // c/g lunak sebelum e, i, y; gg tetap g keras (bigger, biggest).
  s = s.replace(/gg/g, "g")
    .replace(/c(?=[eiy])/g, "s").replace(/g(?=[eiy])/g, "j");
  // e bisu di akhir kata (name -> neim sudah di kamus; cake -> keik)
  if (/[^aeiou]e$/.test(s) && s.length > 3) {
    const stem = s.slice(0, -1);
    s = stem.replace(/a([^aeiou])$/, "ei$1").replace(/i([^aeiou])$/, "ai$1")
      .replace(/o([^aeiou])$/, "ou$1").replace(/u([^aeiou])$/, "iu$1");
  }
  s = s.replace(/y$/, "i").replace(/er$/, "er").replace(/le$/, "el");
  return s
    .replaceAll(CH, "c")
    .replaceAll(SH, "sy")
    .replaceAll(TH, "th")
    .replaceAll(CER, "cer");
}

/**
 * Panduan bunyi sederhana untuk satu kata/frasa, mis. "mother" -> "ma-dhe".
 * Frasa dipandu kata per kata. Kembalikan "" bila tidak ada huruf.
 */
export function pronounceGuide(en: string): string {
  const parts = en
    .split(/\s+/)
    .map((w) => guideWord(w))
    .filter(Boolean);
  return parts.join(" ");
}

// r88: kecepatan bicara per level hidup di sini (modul kecil)
// supaya pengantar pelajaran tidak menarik exercises.ts.
export function cefrRate(cefr: string): number {
  if (cefr === "A1") return 0.8;
  if (cefr === "A2") return 0.88;
  if (cefr === "B1") return 0.95;
  return 1;
}
