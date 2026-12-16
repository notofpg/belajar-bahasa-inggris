// Panduan bunyi sederhana bahasa Indonesia untuk kata bahasa Inggris.
// Ini BUKAN fonetik IPA dan bukan pengganti suara: ini ejaan bantu agar
// pemula berani mengucapkan, sementara tombol suara (TTS) memberi bunyi
// sebenarnya. Kata yang bunyinya tidak beraturan ditulis tangan di
// kamus kecil di bawah (kata A1 paling sering + verb tidak beraturan);
// sisanya memakai aturan ejaan-bunyi sederhana.

const DICT: Record<string, string> = {
  // Keluarga & orang
  mother: "ma-der", father: "fa-der", brother: "bra-der", sister: "sis-ter",
  grandmother: "gren-ma-der", grandfather: "gren-fa-der", child: "caild",
  children: "cil-dren", husband: "has-ben", wife: "waif", woman: "wu-men",
  women: "wi-men", people: "pi-pel", friend: "frend", together: "tu-ge-der",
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
  hello: "he-lou", name: "neim", please: "pliz", thank: "thengk",
  thanks: "thengks", sorry: "so-ri", yes: "yes", no: "nou", what: "wot",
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
};

function guideWord(raw: string): string {
  const w = raw.toLowerCase().replace(/[^a-z']/g, "");
  if (!w) return "";
  const known = DICT[w];
  if (known) return known;
  let s = w.replace(/'/g, "");
  // Pola bunyi yang paling sering, urutan dari yang paling spesifik.
  s = s
    .replace(/tion/g, "syen")
    .replace(/sion/g, "zyen")
    .replace(/cian/g, "syen")
    .replace(/ture/g, "cer")
    .replace(/ough/g, "o")
    .replace(/augh/g, "o")
    .replace(/eigh/g, "ei")
    .replace(/ight/g, "ait")
    .replace(/ph/g, "f")
    .replace(/ck/g, "k")
    .replace(/qu/g, "kw")
    .replace(/wh/g, "w")
    .replace(/sh/g, "sy")
    .replace(/ch/g, "c")
    .replace(/th/g, "th")
    .replace(/ee/g, "i")
    .replace(/ea/g, "i")
    .replace(/oo/g, "u")
    .replace(/ou/g, "au")
    .replace(/ow/g, "au")
    .replace(/ai/g, "ei")
    .replace(/ay/g, "ei")
    .replace(/oa/g, "ou")
    .replace(/ie/g, "i")
    .replace(/ue/g, "u")
    .replace(/ui/g, "u")
    .replace(/au/g, "o")
    .replace(/aw/g, "o")
    .replace(/oi/g, "oi")
    .replace(/oy/g, "oi")
    .replace(/x/g, "ks");
  // c/g lunak sebelum e, i, y
  s = s.replace(/c(?=[eiy])/g, "s").replace(/g(?=[eiy])/g, "j");
  // e bisu di akhir kata (name -> neim sudah di kamus; cake -> keik)
  if (/[^aeiou]e$/.test(s) && s.length > 3) {
    const stem = s.slice(0, -1);
    s = stem.replace(/a([^aeiou])$/, "ei$1").replace(/i([^aeiou])$/, "ai$1")
      .replace(/o([^aeiou])$/, "ou$1").replace(/u([^aeiou])$/, "iu$1");
  }
  s = s.replace(/y$/, "i").replace(/er$/, "er").replace(/le$/, "el");
  return s;
}

/**
 * Panduan bunyi sederhana untuk satu kata/frasa, mis. "mother" -> "ma-der".
 * Frasa dipandu kata per kata. Kembalikan "" bila tidak ada huruf.
 */
export function pronounceGuide(en: string): string {
  const parts = en
    .split(/\s+/)
    .map((w) => guideWord(w))
    .filter(Boolean);
  return parts.join(" ");
}
