import { ALL_LESSONS, CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS, type FlatLesson, type SpeakerId, type TeacherCheckpoint, type Vocab } from "./curriculum";
import { RUMUS, rumusOf, type Rumus } from "./rumus";
import { reviewItemUsable, reviewPairKey, reviewReconstructionKind, type SrsItem } from "./game";
import { VERBS, type Verb } from "./verbs";
import { type BankWord } from "./wordbank";
import {
  ALL_BANK_WORDS as BANK_WORDS, FREQ_BANK_WORDS, FREQ_THEME_ID,
  bankWordsAll as bankWords,
} from "./freqwords";
import { cefrRate, pronounceGuide } from "./pronounce";
import type { VocabStory } from "./vocabstories";
import { CONTRACTIONS, normalizeAnswer } from "./speech";
export { normalizeAnswer, speechScore, speechBreakdown, type SpeechBreakdown } from "./speech";
export { cefrRate } from "./pronounce";

export type ExerciseType =
  | "vocab" | "translate" | "listening" | "speaking" | "grammar"
  | "builder" | "fill" | "conversation" | "reading" | "match" | "typing";

export type Exercise = {
  id: string;
  type: ExerciseType;
  instruction: string;
  prompt: string;
  sub?: string;
  answer: string;
  options?: string[];
  words?: string[];
  speakText?: string;
  /** Kecepatan TTS sesuai level CEFR pelajaran asal soal. */
  speakRate?: number;
  explain: string;
  mistakeEn?: string;
  mistakeId?: string;
  pairs?: Vocab[];
  /** Karakter yang bicara/menemani soal ini (percakapan & speaking situasi). */
  speaker?: SpeakerId;
  /** Pelajaran asal soal (untuk fokus materi & pembuktian variasi soal). */
  lessonId?: string;
  /** Penanda kelompok soal, mis. "verb" untuk soal kata kerja. */
  tag?: string;
  /** Kunci riwayat anti-berulang dari mesin soal latihan. */
  historyKey?: string;
  /** Level CEFR materi soal ini (terutama soal Bank Kata tanpa pelajaran). */
  cefr?: string;
  /** Review Ingatan: jawaban tidak ditampilkan/diperdengarkan sebelum mencoba. */
  recall?: boolean;
  /**
   * Konteks/penjelasan/contoh bahasa Indonesia yang tampil SEBELUM soal
   * dijawab (r19). Keluhan pengguna di HP asli: soal terasa kosong,
   * "tidak ada apa-apa langsung disuruh jawab". Sekarang setiap soal
   * belajar membawa aturan, contoh, kata bantu, atau petunjuknya
   * sendiri di layar yang sama; hanya mode ujian yang menyembunyikannya.
   */
  ajar?: string;
  /**
   * Cek level: tidak ada tombol bantuan, karena bantuannya memang
   * tidak mengajarkan jawaban — mengkliknya tidak boleh menghukum
   * estimasi level pengguna (r25).
   */
  tanpaBantuan?: boolean;
  /**
   * r54 urutan soal Unit 1 (spesifikasi unit-1-perbaikan-spec.md):
   * langkah 1-10 tiap pelajaran Unit 1, selalu naik berurutan dan
   * bicara (9-10) selalu terakhir. Pelajaran lain tidak memakai ini.
   */
  langkah?: number;
  /**
   * Jawaban lain yang sama benarnya (mis. kabar sendiri: I am fine /
   * happy / tired ...). Dipakai soal ketik dan bicara.
   */
  answerAlternatives?: string[];
  /**
   * Awalan pola jawaban terbuka dengan data sendiri (mis. "my name
   * is" + nama pengguna, "i live in" + tempat tinggalnya). Benar
   * bila ucapannya diawali pola itu dan ada isian datanya sesudahnya.
   */
  openAnswerPrefixes?: string[];
  /**
   * r56 ujian akhir Unit 1: perkenalan dengan data sendiri tanpa
   * teks jadi. "ketik" = dua baris (nama + asal/tempat tinggal),
   * "bicara" = nama + kabar + asal/tempat tinggal. Dinilai pola
   * bagiannya, bukan menyalin data contoh.
   */
  perkenalanSendiri?: "ketik" | "bicara";
  /**
   * r56: tombol Dengarkan contoh tetap tampil di mode ujian
   * (spesifikasi ujian akhir Unit 1: contoh suara sebelum mulai,
   * tanpa teks jadi yang dibaca).
   */
  contohSuara?: boolean;
  /** r56: arah ulangan bila tugas ujian ini belum bisa. */
  simpulLemah?: string;
  /**
   * r59 dialog Unit 1: contoh percakapan sederhana yang tampil
   * TERBUKA di layar soal, sebelum soalnya — tanya-jawab utuh dua
   * avatar dengan arti, jawabannya beda data dari jawaban soal
   * (mengajarkan pola, bukan memberi jawaban). Menggantikan strip
   * Pelajari dulu yang harus diketuk dulu (keluhan HP pengguna:
   * contoh dan soal membingungkan).
   */
  contohDialog?: { tanya: string; tanyaId: string; jawab: string; jawabId: string };
  /**
   * r76 temuan vision r75: kata/frasa baru sesi cerita kata tampil
   * TERBUKA di layar soal pertama (ajar dulu sungguhan), bukan
   * tersembunyi di balik strip Pelajari dulu yang harus diketuk.
   * Vision menemukan neighbour/feel proud/recover quickly diuji di
   * soal 2 padahal gloss-nya tidak pernah terlihat. Daftar ini
   * dirender LessonRunner sebagai panel kata + tombol Dengarkan
   * per kata, di atas cerita, sebelum pertanyaan dijawab.
   */
  ajarKata?: { en: string; id: string }[];
  /**
   * r79 temuan vision r78: Cerita terasa daftar kata tanpa tokoh/
   * kejadian karena panel kata tampil sebelum ceritanya. Bingkai
   * cerita ini dirender LessonRunner paling atas: judul, tokoh, dan
   * kejadian yang akan diikuti, baru daftar kata dan pertanyaan.
   */
  cerita?: { title: string; titleId: string; tokoh: string; kejadian: string };
};

/**
 * r52: kotak "Pelajari dulu" tidak lagi besar di SETIAP soal (keluhan
 * pengguna di HP asli: panjang banget, makan separuh layar, teks yang
 * sama diulang-ulang). Pola sesi umumnya sekarang:
 * - ajaran ringkas terbuka hanya saat materinya benar-benar baru di
 *   sesi ini: aturan/rumus pertama atau kata baru pertama kali
 *   ditemui (cara mengerjakan tipe soal bukan materi: instruksi dan
 *   tombolnya sudah tertulis di layar, jadi cukup petunjuk);
 * - soal berikutnya cukup bar petunjuk satu baris yang bisa diketuk
 *   untuk membuka ajaran lengkapnya (gratis, tidak dihitung dibantu);
 * - soal pengulangan (recall) dan ulangan soal salah selalu bar
 *   petunjuk, bukan diajarkan ulang panjang-panjang.
 * Isi ajar tidak dibuang: yang berubah hanya kapan ia terbuka.
 */

/** Ringkasan ajar 1-3 baris: kalimat utuh sebisa mungkin, tanpa potong kata. */
export function ringkasAjar(ajar: string, maks = 150): string {
  const teks = ajar.trim().replace(/\s+/g, " ");
  if (teks.length <= maks) return teks;
  const kalimat = teks.split(/(?<=[.!?])\s+/).filter(Boolean);
  let hasil = "";
  for (const k of kalimat) {
    const calon = hasil ? `${hasil} ${k}` : k;
    if (calon.length > maks) break;
    hasil = calon;
  }
  if (hasil) return hasil;
  // Satu kalimat pertama saja sudah kepanjangan: potong di batas kata.
  const potong = teks.slice(0, maks);
  const spasi = potong.lastIndexOf(" ");
  return `${(spasi > 40 ? potong.slice(0, spasi) : potong).trimEnd()}…`;
}

function normalAjar(teks: string): string {
  return teks.toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * r82 temuan vision r81 (petunjuk + Warung): bar petunjuk gratis dan
 * Bantuan menampilkan ajar apa adanya, padahal ratusan ajar memuat
 * jawaban soal itu sendiri ("Setelah can, kata kerja bentuk dasar:
 * can have" untuk isian have di Di Warung; pola "Can I have +
 * pesanan"; kata bantu "house = rumah" untuk isian house). Membuka
 * petunjuk jadi tinggal menyalin, bukan mengingat. Sekarang jawaban
 * (dan alternatifnya) dikosongkan menjadi ___ di teks petunjuk:
 * polanya tetap diajarkan ("Can I ___ + pesanan"), kata yang harus
 * diingat tidak lagi tertulis. Pelajari dulu materi yang benar-benar
 * baru tetap utuh (ajar dulu, baru praktik) dan pembahasan sesudah
 * menjawab tetap lengkap.
 */
/**
 * r101 P0 bocor have (audit vision r100): bentuk tak beraturan
 * jawaban dulu lolos dari penyensor petunjuk — petunjuk "She has
 * tea" untuk isian have, "I am having tea", "Yesterday I went
 * home" untuk isian go. Keluarga kata bantu/modal di bawah +
 * wordForms() (bentuk verb 2/3 tak beraturan dari data aplikasi
 * sendiri) sekarang ikut dikosongkan, dua arah: jawaban has
 * menyensor have/having/had, jawaban have menyensor has.
 */
const KELUARGA_KATA: readonly (readonly string[])[] = [
  ["have", "has", "had", "having"],
  ["be", "am", "is", "are", "was", "were", "been", "being"],
  ["do", "does", "did", "done", "doing"],
  ["can", "could"],
  ["will", "would"],
  ["shall", "should"],
  ["may", "might"],
  ["go", "goes", "went", "gone", "going"],
];

function bentukKeluarga(kata: string): string[] {
  const k = kata.toLowerCase();
  const hasil = new Set<string>([k, ...wordForms(k)]);
  for (const keluarga of KELUARGA_KATA) {
    if (keluarga.includes(k)) {
      for (const anggota of keluarga) {
        hasil.add(anggota);
        for (const bentuk of wordForms(anggota)) hasil.add(bentuk);
      }
    }
  }
  // Bentuk verb 2/3 tak beraturan yang batangnya bukan jawaban:
  // jawaban "went" -> keluarga go (went/gone/goes) ikut kosong.
  for (const [batang, bentuk] of IRREGULAR_FORMS) {
    if (bentuk.includes(k)) {
      hasil.add(batang);
      for (const b of wordForms(batang)) hasil.add(b);
    }
  }
  return [...hasil].filter((b) => b.length >= 2 && !b.includes(" "));
}

const petunjukCache = new Map<string, string>();

export function petunjukTanpaJawaban(
  ajar: string, answer: string, alternatives: readonly string[] = [],
): string {
  const kunciCache = `${ajar} ${answer} ${alternatives.join(" ")}`;
  const tersimpan = petunjukCache.get(kunciCache);
  if (tersimpan !== undefined) return tersimpan;
  let hasil = ajar;
  const frasa = [answer, ...alternatives]
    .map((k) => k.trim().replace(/[.!?]+$/, ""))
    .filter((k) => k.length >= 2);
  // Frasa jawaban pendek (<=3 kata): tiap katanya pun kunci —
  // petunjuk "Can I have" untuk jawaban "have tea" tetap bocor
  // walau frasa utuhnya tidak tertulis.
  const kataKunci = frasa.flatMap((k) => {
    const kata = k.split(/\s+/);
    return kata.length <= 3 ? kata : [];
  });
  const kunci = [...new Set([
    ...frasa,
    ...kataKunci.flatMap((kata) => bentukKeluarga(kata)),
  ])]
    // Frasa panjang dulu, supaya kalimat jawaban utuh kosong sekali
    // jalan dan tidak menyisakan potongannya.
    .sort((a, b) => b.length - a.length);
  const ajarLower = ajar.toLowerCase();
  for (const k of kunci) {
    // Jalan cepat: batang jawaban tidak ada di petunjuk sama sekali.
    if (!ajarLower.includes(k.toLowerCase().split(/\s+/)[0] ?? "")) continue;
    const pola = k
      .split(/\s+/)
      .map((kata) => kata.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("\\s+");
    // Tanpa lookbehind (Safari lama): awalan bukan-huruf ditangkap
    // dan dikembalikan apa adanya.
    hasil = hasil.replace(
      new RegExp(`(^|[^\\p{L}\\p{N}'])(${pola})(?![\\p{L}\\p{N}'])`, "giu"),
      "$1___",
    );
    // Bentuk kontraksinya pun membocorkan batang kata yang sama
    // ("didn't" untuk jawaban Did, "don't" untuk do).
    if (!k.includes(" ") && !k.includes("'")) {
      hasil = hasil.replace(
        new RegExp(`(^|[^\\p{L}\\p{N}'])(${pola})(?:n't|'(?:t|s|re|ve|ll|d))(?![\\p{L}\\p{N}'])`, "giu"),
        "$1___",
      );
      // r83 temuan vision r82 (Bantuan): bentuk berimbuhan jawaban
      // juga membocorkan (goes/went-ish stem, playing, played,
      // bigger) — kosongkan juga, polanya tetap terbaca.
      hasil = hasil.replace(
        new RegExp(`(^|[^\\p{L}\\p{N}'])(${pola})(?:s|es|ed|ing|er|est|ly)(?![\\p{L}\\p{N}'])`, "giu"),
        "$1___",
      );
    }
  }
  if (petunjukCache.size > 200) petunjukCache.clear();
  petunjukCache.set(kunciCache, hasil);
  return hasil;
}

/**
 * Identitas materi sebuah ajaran di dalam sesi. Rumus yang sama,
 * cara mengerjakan tipe soal yang sama, dan kata yang sama dilatih
 * berkali-kali berbagi kunci yang sama, jadi hanya kemunculan
 * pertamanya yang diajarkan terbuka.
 */
export function kunciAjar(ex: Exercise): string {
  const ajar = (ex.ajar ?? "").trim();
  if (!ajar) return "";
  if (ex.tag === "rumus" || /^Rumus(nya| pelajaran ini):/.test(ajar)) {
    return `rumus:${normalAjar(ajar.split(/(?<=[.!?])\s+/)[0] ?? ajar)}`;
  }
  if (ajar.startsWith("Aturannya:")) {
    return `aturan:${normalAjar(ajar.split("Bagian ___")[0] ?? ajar)}`;
  }
  if (ajar.startsWith("Orang Indonesia sering keliru")) {
    return `aturan:${normalAjar(ajar)}`;
  }
  // Cara mengerjakan tipe soal (langkah dengar-tirukan, tombol biru,
  // urutan susun kata, cara membaca teks): diajarkan sekali per sesi,
  // bukan diulang di setiap soal sejenis.
  if (
    /^Langkahnya:/.test(ajar)
    || /^Ketuk "Dengarkan contoh"/.test(ajar)
    || ajar.includes("tombol biru besar")
    || ajar.startsWith("Urutan bahasa Inggris: siapa")
    || ajar.startsWith("Jawabannya ada di dalam teks")
    || ajar.startsWith("Baca teks dari pelajaran")
  ) {
    return `cara:${ex.type}`;
  }
  // Bicara dengan data sendiri (r54): bukan kata baru, cukup petunjuk.
  if (ex.openAnswerPrefixes || ex.answerAlternatives) {
    return `ajar:${normalAjar(ajar)}`;
  }
  // Kata yang sama: contoh kata pertama kali diajarkan, latihan kata
  // itu berikutnya (isi, dengar, tulis, ucap) cukup petunjuk.
  const kata = (ex.mistakeEn ?? "").trim();
  if (
    kata && kata.split(/\s+/).length <= 3
    && (ex.tag?.startsWith("vocab") || ex.type === "vocab"
      || (ex.type === "translate" && ex.answer.split(/\s+/).length <= 3))
  ) {
    return `kata:${kata.toLowerCase()}`;
  }
  return `ajar:${normalAjar(ajar)}`;
}

/**
 * Apakah ajaran soal ini tampil terbuka (ringkas) di sesi ini, atau
 * cukup bar petunjuk satu baris. `sebelumnya` = soal-soal sesi yang
 * sudah lewat sebelum soal ini.
 */
export function ajarTampilTerbuka(ex: Exercise, sebelumnya: Exercise[]): boolean {
  if (!ex.ajar || ex.recall || ex.id.endsWith("-retry")) return false;
  const kunci = kunciAjar(ex);
  if (!kunci) return false;
  if (sebelumnya.some((s) => kunciAjar(s) === kunci)) return false;
  // Yang dibuka hanya materi yang benar-benar baru: rumus, aturan,
  // kata baru, situasi percakapan baru, dan gloss kata baru cerita.
  // Cara mengerjakan tipe soal dan latihan kalimat biasa (isi/ketik/
  // susun kalimat yang sudah diajarkan) cukup petunjuk satu baris.
  return kunci.startsWith("rumus:") || kunci.startsWith("aturan:")
    || kunci.startsWith("kata:")
    || ex.type === "conversation" || ex.type === "grammar"
    || ex.tag === "vocab-story";
}

/** Kecepatan suara per level: pemula lebih pelan agar jelas. */

// RNG deterministik dari seed teks, agar soal satu sesi konsisten.
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Seed sesi baru: selalu berbeda agar soal tidak bisa dihafal dari percobaan lalu. */
function freshSeed(base: string): string {
  return `${base}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)] as T;
}

/** Pilih item yang targetnya belum dipakai di sesi ini bila masih ada. */
function pickUnused<T extends Vocab>(arr: T[], rand: () => number, used?: Set<string>): T {
  if (used && used.size > 0) {
    const fresh = arr.filter((x) => !used.has(x.en.toLowerCase()));
    if (fresh.length > 0) {
      const chosen = pick(fresh, rand);
      used.add(chosen.en.toLowerCase());
      return chosen;
    }
  }
  const chosen = pick(arr, rand);
  used?.add(chosen.en.toLowerCase());
  return chosen;
}

const KATA_FUNGSI_OPSI = new Set([
  "a", "an", "the", "is", "am", "are", "was", "were", "be", "been",
  "i", "you", "he", "she", "it", "we", "they", "my", "your", "his",
  "her", "our", "their", "in", "on", "at", "to", "of", "from", "and",
  "or", "but", "so", "half", "do", "does", "did", "can", "will",
]);

function optionsFor(answer: string, pool: string[], rand: () => number, count = 4): string[] {
  // r25: pengecoh tidak boleh kembar hanya beda huruf besar/kecil
  // ("Save" dan "save" pernah tampil bersamaan di satu soal isi kata,
  // pemula absolut melihat dua pilihan yang sama persis).
  // r75 temuan vision r74: pilihan duplikat ("are" dua kali, beda
  // tanda baca/kapital) dan pengecoh beda kategori. Dedupe sekarang
  // ternormalisasi penuh: kapital, tanda baca akhir, dan spasi
  // berlebih tidak membuat dua pilihan terlihat sama.
  const norm = (x: string) => x.trim().toLowerCase()
    .replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
  const kunci = norm(answer);
  const seen = new Set([kunci]);
  const unique = pool.filter((p) => {
    const key = norm(p);
    if (!key || seen.has(key)) return false;
    // r79 temuan vision r78: pengecoh kata isi tidak lagi dihadapkan
    // kata fungsi/angka seperti were/half yang kategorinya jelas beda.
    if (!KATA_FUNGSI_OPSI.has(kunci) && KATA_FUNGSI_OPSI.has(key)) return false;
    // r94 P0 pengecoh: kata sapaan (goodbye/hello/thanks) bukan
    // pengecoh kata isi — "Can I ___ a glass of water?" pilihannya
    // pernah have/to have/having/goodbye, kategorinya jelas beda.
    const SAPAAN = ["goodbye", "hello", "hi", "thanks", "thank you", "please", "sorry", "welcome"];
    if (!SAPAAN.includes(kunci) && SAPAAN.includes(key)) return false;
    // r103 audit menyeluruh (contoh pengguna: "I wake up early"
    // pengecohnya "Saya bangun jam lima"): pengecoh kalimat yang
    // mirip kunci lalu menambah detail jam/angka yang tidak disebut
    // kunci adalah soal ambigu, bukan pengecoh. Tolak bila berbagi
    // >= separuh kata kunci dan membawa kata jam/angka baru.
    const kata = (x: string) => new Set(x.replace(/[^a-z0-9' -]/g, " ").split(/[\s-]+/).filter(Boolean));
    const kataKunciSet = kata(kunci);
    const kataCalon = kata(key);
    if (kataKunciSet.size >= 3 && kataCalon.size >= 3) {
      const bersama = [...kataKunciSet].filter((w) => kataCalon.has(w)).length;
      const DETAIL = new Set(["jam", "pukul", "o'clock", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"]);
      const detailBaru = [...kataCalon].some((w) => DETAIL.has(w) && !kataKunciSet.has(w));
      if (bersama / kataKunciSet.size >= 0.5 && detailBaru) return false;
    }
    seen.add(key);
    return true;
  });
  // r75+r79: pengecoh sekategori dan sebahasa dengan kunci. Skornya
  // jumlah kata, panjang, akhiran bentuk kata (-er/-est/-ing/-ed),
  // dan urutan kolam (pemanggil menaruh materi pelajaran ini dulu),
  // dengan acak kecil di antara yang setara.
  const kataKunci = kunci.split(" ").length;
  const akhiran = (x: string) =>
    x.match(/(est|er|ing|ed|ly|s)$/)?.[1] ?? "";
  const akhiranKunci = akhiran(kunci);
  const terurut = unique
    .map((p, i) => {
      const n = norm(p);
      const skor = Math.abs(n.split(" ").length - kataKunci) * 20
        + Math.abs(n.length - kunci.length) * (kataKunci > 2 ? 0.25 : 0.7)
        + (akhiranKunci && akhiran(n) === akhiranKunci ? -3 : 0)
        + Math.min(i, 40) * 0.35
        + rand() * 1.2;
      return { p, skor };
    })
    .sort((a, b) => a.skor - b.skor)
    .map((x) => x.p);
  const distractors = terurut.slice(0, count - 1);
  return shuffle([answer, ...distractors], rand);
}

/**
 * Kolam kalimat satu pelajaran: kalimat latihan + contoh yang cukup pendek.
 * Ini memperluas target soal (dulu hanya 4 kalimat untuk 5 jenis soal,
 * sehingga hampir setiap sesi mengulang kalimat yang sama).
 */
export function lessonSentences(lesson: FlatLesson): Vocab[] {
  const fromExamples = lesson.examples
    .map((e) => ({ en: e.en.replace(/[.!?]+$/, ""), id: e.id.replace(/[.!?]+$/, "") }))
    .filter((e) => {
      const words = e.en.split(" ").length;
      return words >= 3 && words <= 9 && !/[.!?]/.test(e.en);
    });
  const seen = new Set<string>();
  return [...lesson.sentences, ...fromExamples].filter((s) => {
    const key = s.en.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Kolam pengecoh HANYA materi yang sudah diajarkan menurut URUTAN
// JALUR INTI (r60 A2). Dulu urutannya urutan unit: u4l3 menganggap
// u4l2 sudah diajarkan padahal di jalur inti u4l2 baru muncul jauh
// sesudahnya, dan u2l3 menganggap u2l2 sudah diajarkan padahal
// pelajaran itu tidak dilewati jalur Tahap 1. Pelajaran perpustakaan
// di luar jalur inti tetap memakai urutan unitnya sendiri.
function coreIndexOfLesson(lesson: FlatLesson): number {
  return CORE_PATH_IDS.indexOf(lesson.id);
}
function taughtLessons(lesson: FlatLesson): FlatLesson[] {
  const coreAt = coreIndexOfLesson(lesson);
  if (coreAt >= 0) return CORE_PATH.slice(0, coreAt + 1);
  const at = lesson.unit.lessons.findIndex((l) => l.id === lesson.id);
  return lesson.unit.lessons
    .slice(0, at < 0 ? lesson.unit.lessons.length : at + 1)
    .map((l) => ALL_LESSONS.find((x) => x.id === l.id) as FlatLesson);
}
const unitPoolCache = new Map<string, { vocab: Vocab[]; sentences: Vocab[] }>();
function unitPool(lesson: FlatLesson): { vocab: Vocab[]; sentences: Vocab[] } {
  const cached = unitPoolCache.get(lesson.id);
  if (cached) return cached;
  const lessons = taughtLessons(lesson);
  const pool = {
    vocab: lessons.flatMap((l) => l.vocab),
    sentences: lessons.flatMap((l) => lessonSentences(l)),
  };
  unitPoolCache.set(lesson.id, pool);
  return pool;
}
function unitVocab(lesson: FlatLesson): Vocab[] {
  return unitPool(lesson).vocab;
}
function unitSentences(lesson: FlatLesson): Vocab[] {
  return unitPool(lesson).sentences;
}

// ---- r60 A2: kata yang benar-benar sudah diajarkan di satu titik ----
// Pengantar pelajaran mengajarkan kosakata, contoh, kalimat, dialog,
// bacaan, dan rumus pelajaran itu; checkpoint kata sebelum titik itu
// mengajarkan kata ceritanya. Di luar itu, soal Tahap 1 tidak boleh
// memakai kata Inggris baru sebagai pengecoh, konteks Bank Kata,
// koreksi, atau target rumus — itulah "materi diuji sebelum
// diajarkan" yang ditemukan vision.
const NAMA_DIAJARKAN = [
  "emma", "nara", "dewi", "andi", "budi", "sari", "qori", "rina",
  "indonesia", "surabaya", "jakarta", "bandung", "english",
  "maya", "raka", "sinta", "dimas",
];
const KATA_FUNGSI_DIAJARKAN = [
  "i", "you", "he", "she", "we", "they", "it", "my", "your", "his",
  "her", "our", "their", "a", "an", "the", "is", "am", "are", "in",
  "on", "at", "to", "from", "of", "and", "or", "this", "these",
  // r76: ya/tidak/oke diajarkan sejak sapaan pertama.
  "yes", "no", "okay", "please", "thank", "thanks", "hello", "hi",
  // r77: kata penghubung dasar diajarkan di pelajaran inti awal;
  // tanpa ini panel ajar cerita mengulang but/so sebagai kata baru.
  "but", "so", "because", "if", "when", "before", "after",
];
const KATA_INDONESIA = new Set([
  "saya", "kamu", "dia", "kami", "kita", "mereka", "ini", "itu",
  "yang", "dan", "atau", "tidak", "bukan", "ada", "dari", "ke", "di",
  "pada", "untuk", "dengan", "tanpa", "sudah", "belum", "akan",
  "sedang", "bisa", "mau", "ingin", "suka", "hari", "besok",
  "kemarin", "pagi", "siang", "sore", "malam", "nama", "kabar",
  "baik", "senang", "capek", "lapar", "haus", "sakit", "rumah",
  "sekolah", "makan", "minum", "pergi", "datang", "tinggal",
  "teman", "guru", "pelajar", "keluarga", "anak", "ibu", "ayah",
  "besar", "kecil", "baru", "lama", "cepat", "pelan", "sangat",
  "sekali", "juga", "lagi", "saja", "apa", "siapa", "mana",
  "kapan", "kenapa", "bagaimana", "berapa", "kalimat", "kata",
  "arti", "artinya", "tekan", "tombol", "suara", "dengar",
  "mendengar", "pilih", "jawaban", "benar", "salah", "contoh",
  "pelajaran", "latihan", "ulangan", "sebelum", "sesudah",
  "setelah", "sekarang", "nanti", "selalu", "setiap", "bersama",
  "sendiri", "tempat", "kota", "desa", "negara", "bahasa",
  "inggris", "indonesia", "halo", "terima", "kasih", "selamat",
  "jumpa", "sampai", "tolong", "maaf", "ya", "tidak", "belajar",
  "bekerja", "kerja", "tidur", "bangun", "membaca", "menulis",
  "bermain", "membeli", "menjual", "uang", "harga", "murah",
  "mahal", "enak", "panas", "dingin", "manis", "pedas", "air",
  "nasi", "ikan", "telur", "roti", "kopi", "teh", "susu",
  "sayur", "sayuran", "buah", "buku", "tas", "meja", "kursi",
  "pintu", "jendela", "kamar", "dapur", "halaman", "jalan",
  "pasar", "warung", "dokter", "obat", "tubuh", "sehat",
  "kuat", "lemah", "sibuk", "selesai", "mulai", "membantu",
  "mendapat", "pekerjaan", "panen", "petani", "menghasilkan",
  "berjalan", "kaki", "belok", "kiri", "kanan", "dekat", "jauh",
  "berhenti", "cuaca", "hujan", "tenang", "hobi", "permainan",
  "cerita", "menggambar", "hewan", "berlari", "menyenangkan",
  "telepon", "baterai", "hampir", "habis", "mengirim", "foto",
  "menonton", "berita", "waktu", "jam", "menit", "minggu",
  "bulan", "tahun", "senin", "selasa", "rabu", "kamis", "jumat",
  "sabtu", "minggu", "bunyi", "huruf", "ejaan", "rasa", "bagus", "pola", "hai",
  "kalimatnya", "jawab", "perempuan", "bertemu", "temanku",
  "banyak", "namamu", "pakai", "tentang", "kabarmu", "adalah",
  "teks", "sebuah", "tempatmu", "ucapkan", "atas", "tertulis",
  "inggrisnya", "ingatanmu", "makanan", "lima", "laki",
  "memasak", "saudara", "apakah", "sini", "hp", "boleh",
  "seorang", "minta", "jangan", "tujuh", "harganya", "kelas",
  "goreng", "sebelah", "merasa", "nyeri", "punggung", "butuh",
  "kue", "secara", "daring", "membuat", "olahraga", "tubuhmu",
  "daya", "mu", "perjalanan", "duduk", "delapan", "sawah",
  "ladang", "hijau", "daun", "daunnya", "dua", "tiga",
  "sepuluh", "nenek", "naik", "sepeda", "sepanjang", "tinggi",
  "tenaga", "bola", "sayang", "tulis", "bercerita", "pertanyaan",
  "bu", "sepak", "saat", "tiba", "pesan", "dengarkan",
  "cukup", "belas", "puluh", "ia", "fotonya", "istirahat",
  "sup", "hati", "orang", "lain", "siap", "yakin",
  "lakukan", "memberi", "menaruh", "komputer", "dalam", "hal",
  "berlatih", "panjang", "lehernya", "hangat", "syal", "sedih",
  "sungai", "berenang", "garam", "sedikit", "segar", "membuka",
  "udara", "dulu", "sembilan", "jeruk", "mengisi", "keranjang",
  "musik", "lembut", "kebun", "tangga", "kantor", "satu",
  "papan", "pemerintah", "angka", "aula", "ujung", "antrelah",
  "tua", "kering", "pakailah", "topi", "kaus", "kaki",
  "sikat", "gigi", "lihat", "cermin", "suaminya", "tulisnya",
  "karena", "hanya", "sehari", "seribu", "putih", "kain",
  "tikar", "dompetnya", "mata", "mangga", "lagu", "menyanyikan",
  "tengah", "keras", "berbau", "miskin", "kaya", "tapi",
  "gurunya", "gula", "secangkir", "koki", "masuk", "bertanya",
  "layanan", "kekuatan", "ramah", "wajahnya", "aman", "seni",
  "sepatu", "terasa", "ceritanya", "nyata", "jawabannya", "berbeda",
  "mimpi", "sendirian", "kemungkinan", "jadi", "berdiri", "bernyanyi",
  "bertepuk", "khawatir", "menjadi", "detik", "seratus", "berbicara",
  "jutaan", "cokelat", "indah", "mudanya", "ungunya", "bawah",
  "langit", "abu", "bawang", "empuk", "tomatnya", "kentangnya",
  "sejuk", "wortelnya", "oranye", "mentimunnya", "menanam", "jagung",
  "kacang", "tanah", "rok", "jaketnya", "pisau", "kertasnya",
  "gunting", "mi", "garpu", "sendok", "gerbang", "ikat",
  "talinya", "kayu", "berat", "batunya", "besi", "kantong",
  "plastik", "hindari", "emas", "perak", "bersinar", "matahari",
  "temannya", "gadis", "berbagi", "peta", "tangan", "menemukan",
  "marah", "pulpen", "tangannya", "pekerja", "memegang", "hadiah",
  "pikiran", "membantuku", "dinding", "menunjukkan", "koin", "pisang",
  "mataharinya", "makanlah", "teduh", "buruk", "pensil", "cerah",
  "ibunya", "kepada", "mengirim", "takut", "tetapi", "menari",
  "mandi", "mandinya", "kakinya", "sepatunya", "mencuci", "jaket",
  "beristirahat", "kakek", "badan", "mendengarkan", "lezat", "silakan",
  "empat", "menunggu", "nyeri", "kesehatan", "sama", "bersama",
  "sana", "enam", "bau", "lutut", "cabai", "kelapa",
  "nanas", "pepaya", "kucing", "tadi",
  // r68: pilihan/jawaban bacaan arah Indonesia di ujian tahap
  // bukan kata Inggris belum diajarkan.
  "pabrik", "mempekerjakan", "dibandingkan", "lalu", "tumbuh",
  "seharusnya", "memberitahu", "sebenarnya", "pengangguran",
  "permintaan", "beras", "raya", "pasokan", "turun", "bersabarlah",
  "dirimu", "kesimpulannya", "membahas", "dituturkan", "kesabaran",
  "mencapai", "tujuanmu", "seandainya", "mobil", "jarak",
  "memungkinkannya", "baterainya", "hampir", "habis",
]);

function tokenInggris(text: string): string[] {
  return text.toLowerCase().replace(/[‘’]/g, "'")
    .match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
}

function tambahKataDiajarkan(set: Set<string>, text: string) {
  // Kata berstrip diajarkan utuh juga: trade-off = tradeoff.
  for (const m of text.toLowerCase().matchAll(/[a-z]+(?:-[a-z]+)+/g)) {
    set.add(m[0].replace(/-/g, ""));
  }
  for (const token of tokenInggris(text)) {
    set.add(token);
    for (const form of wordForms(token)) {
      for (const part of tokenInggris(form)) set.add(part);
    }
    const expanded = CONTRACTIONS[token];
    if (expanded) {
      for (const part of tokenInggris(expanded)) set.add(part);
    }
  }
}

function tambahPelajaranDiajarkan(set: Set<string>, lesson: FlatLesson) {
  for (const w of lesson.vocab) {
    tambahKataDiajarkan(set, w.en);
    if (w.example) tambahKataDiajarkan(set, w.example);
  }
  for (const e of lesson.examples) tambahKataDiajarkan(set, e.en);
  for (const s of lesson.sentences) tambahKataDiajarkan(set, s.en);
  if (lesson.dialogue) {
    tambahKataDiajarkan(set, lesson.dialogue.line);
    tambahKataDiajarkan(set, lesson.dialogue.answer);
  }
  if (lesson.reading) tambahKataDiajarkan(set, lesson.reading.text);
  tambahKataDiajarkan(set, lesson.grammar.q);
  tambahKataDiajarkan(set, lesson.grammar.answer);
  // Kutipan Inggris di penjelasan Indonesia ikut diajarkan di
  // pengantar ("I don't like ..." = saya tidak suka ...).
  for (const text of [lesson.explain, lesson.grammar.why, lesson.goal]) {
    for (const m of text.matchAll(/"([^"]+)"/g)) {
      tambahKataDiajarkan(set, m[1] ?? "");
    }
  }
  const rumus = rumusOf(lesson.id);
  if (rumus) {
    tambahKataDiajarkan(set, rumus.pola);
    for (const c of rumus.contoh) tambahKataDiajarkan(set, c.en);
    tambahKataDiajarkan(set, rumus.isian.soal);
    tambahKataDiajarkan(set, rumus.isian.jawab);
  }
}

const taughtTokenCache = new Map<string, Set<string>>();

/** Kata Inggris yang sudah diajarkan sampai pelajaran ini (termasuk). */
export function taughtTokensForLesson(lesson: FlatLesson): Set<string> {
  const coreAt = coreIndexOfLesson(lesson);
  // Checkpoint kata yang menempel di pelajaran ini berjalan SEBELUM
  // pelajarannya, jadi kata ceritanya sudah diajarkan di titik ini:
  // himpunan pelajaran jalur = himpunan sampai sesudah pelajaran itu.
  if (coreAt >= 0) return taughtTokensUpToCore(coreAt + 1);
  const cached = taughtTokenCache.get(lesson.id);
  if (cached) return cached;
  const set = new Set<string>();
  for (const w of [...NAMA_DIAJARKAN, ...KATA_FUNGSI_DIAJARKAN]) {
    tambahKataDiajarkan(set, w);
  }
  for (const l of taughtLessons(lesson)) tambahPelajaranDiajarkan(set, l);
  taughtTokenCache.set(lesson.id, set);
  return set;
}

/**
 * Kata yang sudah diajarkan sebelum indeks inti tertentu.
 * r68: dibangun inkremental dari titik sebelumnya (gerbang kata
 * sekarang berlaku seluruh jalur, jadi himpunan ini dipakai di
 * setiap pelajaran; membangun dari nol tiap titik membuat sesi
 * terasa berat di HP kelas bawah).
 */
export function taughtTokensUpToCore(endExclusive: number): Set<string> {
  const key = `core:${endExclusive}`;
  const cached = taughtTokenCache.get(key);
  if (cached) return cached;
  const set = endExclusive > 0
    ? new Set(taughtTokensUpToCore(endExclusive - 1))
    : new Set<string>();
  if (endExclusive === 0) {
    for (const w of [...NAMA_DIAJARKAN, ...KATA_FUNGSI_DIAJARKAN]) {
      tambahKataDiajarkan(set, w);
    }
  } else {
    const lesson = CORE_PATH[endExclusive - 1] as FlatLesson;
    tambahPelajaranDiajarkan(set, lesson);
    // Checkpoint kata yang menempel di pelajaran terakhir rentang
    // ini berjalan sebelum pelajarannya.
    for (const cp of TEACHER_CHECKPOINTS) {
      if (cp.kind !== "kata") continue;
      if (CORE_PATH_IDS.indexOf(cp.atLessonId) !== endExclusive - 1) continue;
      for (const w of kataFrekuensiWords(cp)) tambahKataDiajarkan(set, w.en);
    }
  }
  taughtTokenCache.set(key, set);
  return set;
}

/** Token Inggris di teks yang belum diajarkan menurut himpunan itu. */
export function unknownEnglishTokens(
  text: string,
  taught: ReadonlySet<string>,
  extra: readonly string[] = [],
): string[] {
  // Himpunan ekstra yang sama (mis. kunci jawaban) dipakai berulang
  // untuk tiap calon pengecoh; bangun sekali saja.
  const kunciExtra = extra.join("\u0000");
  let extraSet = extraTokenCache.get(kunciExtra);
  if (!extraSet) {
    extraSet = new Set<string>();
    for (const e of extra) tambahKataDiajarkan(extraSet, e);
    extraTokenCache.set(kunciExtra, extraSet);
  }
  return [...new Set(tokenInggris(text).filter((token) =>
    !taught.has(token) && !extraSet.has(token) && !KATA_INDONESIA.has(token)))];
}

const extraTokenCache = new Map<string, Set<string>>();

/**
 * r68 temuan vision: gerbang kata belum diajarkan berlaku di SELURUH
 * jalur kursus, bukan hanya Tahap 1. Di tahap berikutnya vision
 * masih menemukan kata yang belum dibuka ikut dites sebagai
 * pengecoh/konteks (may, since, so, him, who/which, kata absurd
 * seperti accord/lazy). Pelajaran Perpustakaan opsional di luar
 * jalur tetap memakai materi levelnya sendiri.
 */
function diJalur(lesson: FlatLesson): boolean {
  return coreIndexOfLesson(lesson) >= 0;
}

/**
 * Pilihan jawaban jalur kursus hanya memakai kata yang sudah
 * diajarkan (r68: seluruh jalur, dulu hanya Tahap 1). Pengecoh
 * tulisan tangan yang memuat kata baru (doesn't, yesterday, birds,
 * may, since, accord) dibuang dan diganti pengecoh dari materi yang
 * sudah diajarkan, supaya soal tidak menguji kata yang belum dibuka.
 * Penggantinya dipilih selevel: panjangnya sedekat mungkin dengan
 * kunci, jadi soal kalimat tidak diganti pengecoh satu kata dan
 * sebaliknya.
 */
function opsiDiajarkan(
  lesson: FlatLesson,
  options: readonly string[],
  answer: string,
  rand: () => number,
  fallback: readonly string[] | (() => readonly string[]),
): string[] {
  if (!diJalur(lesson)) return shuffle([...options], rand);
  const taught = taughtTokensForLesson(lesson);
  const kept: string[] = [];
  // r79 temuan vision r78: pilihan authored sekategori yang hanya
  // beda bentuk dari kunci (fast/fastest/more fast untuk faster)
  // dulu dibuang filter kata-belum-diajarkan lalu diganti kata benda
  // acak charge/job/mother. Bentuk lain dari kata yang sama adalah
  // pengecoh yang benar dan diajarkan lewat kontrasnya di soal ini.
  const kataJawaban = answer.toLowerCase().replace(/[^a-z ]/g, " ")
    .split(/\s+/).filter(Boolean);
  const batangKunci = kataJawaban.length === 1
    ? (kataJawaban[0] ?? "").replace(/(est|er|ing|ed)$/, "")
    : "";
  const sebatang = (option: string) => {
    if (batangKunci.length < 3) return false;
    return option.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/)
      .some((token) => token.length >= 3
        && token.replace(/(est|er|ing|ed)$/, "") === batangKunci);
  };
  for (const option of options) {
    if (option === answer || sebatang(option)
      || unknownEnglishTokens(option, taught, [answer]).length === 0) {
      if (!kept.includes(option)) kept.push(option);
    }
  }
  if (!kept.includes(answer)) kept.unshift(answer);
  if (kept.length >= 4) return shuffle(kept.slice(0, 4), rand);
  const kataKunci = answer.split(/\s+/).filter(Boolean).length;
  const kolam = typeof fallback === "function" ? fallback() : fallback;
  const pengganti = shuffle([...kolam], rand)
    .sort((a, b) =>
      Math.abs(a.split(/\s+/).filter(Boolean).length - kataKunci)
      - Math.abs(b.split(/\s+/).filter(Boolean).length - kataKunci));
  // r74: pilihan yang sama beda tanda baca ("I am fine, thank you"
  // vs "...thank you.") adalah pilihan dobel, bukan pengecoh.
  const kunciOpsi = (teks: string) =>
    teks.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  for (const candidate of pengganti) {
    if (kept.length >= 4) break;
    if (candidate === answer || kept.includes(candidate)) continue;
    // r94: pengganti dari kolam unit tidak boleh kata sapaan
    // untuk kunci kata isi (goodbye pernah menggantikan has).
    const SAPAAN = ["goodbye", "hello", "hi", "thanks", "thank you", "please", "sorry", "welcome"];
    if (!SAPAAN.includes(answer.toLowerCase())
      && SAPAAN.includes(candidate.toLowerCase())) continue;
    if (kept.some((k) => kunciOpsi(k) === kunciOpsi(candidate))) continue;
    if (unknownEnglishTokens(candidate, taught, [answer]).length > 0) continue;
    kept.push(candidate);
  }
  return shuffle(kept.slice(0, Math.max(2, Math.min(4, kept.length))), rand);
}

// ---- Konteks sebelum menjawab (r19) ----
function contohKata(lesson: FlatLesson, word: Vocab): string {
  const sent = vocabContextFor(lesson, word);
  return sent
    ? `Kata ini dipakai di kalimat: "${sent.example}"${sent.exampleId ? ` = "${sent.exampleId}"` : ""}.`
    // r25: jangan menjanjikan tombol suara yang tidak ada di layar
    // soal ini (soal terjemah/ketik kata tidak punya tombol itu).
    : `Kata dari pelajaran "${lesson.title}", yang baru kamu kenali di pengantar pelajaran. Baca pelan-pelan, lalu jawab — salah tidak apa-apa, nanti dijelaskan.`;
}
function kataBantu(lesson: FlatLesson, text = ""): string {
  const inText = lesson.vocab.filter((w) =>
    text.toLowerCase().includes(w.en.toLowerCase()));
  const list = (inText.length > 0 ? inText : lesson.vocab).slice(0, 6);
  return `Kata bantu: ${list.map((w) => `${w.en} = ${w.id}`).join(" · ")}.`;
}
function petunjukKata(_en: string): string {
  // r84 temuan vision r83 (Bantuan/Petunjuk bocor huruf): huruf
  // awal + jumlah huruf + panduan bunyi membuat jawaban tinggal
  // ditebak dari ejaannya. Petunjuk sekarang hanya cara mengingat,
  // tanpa satu huruf pun dari jawabannya.
  return "Petunjuk: ingat bunyinya dari contoh yang baru kamu dengar, lalu tulis kata yang kamu ingat.";
}
function petunjukKalimat(en: string): string {
  // r84: kata pertama kalimat juga bocoran; jumlah kata saja cukup
  // sebagai penanda bentuk, isinya tetap dari ingatan.
  const kata = en.split(" ").filter(Boolean);
  return `Petunjuk: kalimatnya ${kata.length} kata. Ingat urutannya dari cerita tadi.`;
}

// ---- Kata dalam kalimat (r40) ----
// Hafal daftar kata lepas itu cepat lupa. Mesin soal sekarang selalu
// mencari kalimat konteks kata itu dulu (kalimat pelajaran, dialog,
// bacaan, atau contoh Bank Kata), lalu kata ditulis sebagai isian
// kalimat, diucapkan sebagai kalimat utuh, dan muncul lagi di
// cerita/percakapan/review. Kata tanpa konteks sama sekali tetap
// bisa dilatih dari artinya, tapi itu jalan terakhir, bukan pola.
export type VocabContext = {
  en: string;
  id: string;
  example: string;
  exampleId: string;
  level: string;
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Bentuk tidak beraturan dari data aplikasi sendiri (verb 2/3 Bank
 * Kata + daftar Verb): steal -> stole/stolen, write down -> wrote
 * down. Tanpa ini kata seperti itu tidak pernah terdeteksi di
 * kalimat cerita/bacaan dan isian kalimatnya tidak bisa dikosongkan.
 */
const IRREGULAR_FORMS: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  const add = (base: string, v2?: string, v3?: string) => {
    const key = base.toLowerCase().trim();
    const forms = [v2, v3]
      .filter((f): f is string => Boolean(f))
      .map((f) => f.toLowerCase().trim());
    if (forms.length) map.set(key, [...(map.get(key) ?? []), ...forms]);
  };
  for (const w of BANK_WORDS) add(w.en, w.v2, w.v3);
  for (const v of VERBS) add(v.v1, v.v2, v.v3);
  return map;
})();

const wordFormsCache = new Map<string, string[]>();

/** Bentuk kata yang mungkin muncul di kalimat (drink -> drinks/drinking). */
export function wordForms(en: string): string[] {
  const base = en.toLowerCase().trim();
  const cached = wordFormsCache.get(base);
  if (cached) return cached;
  const hasil = wordFormsUncached(base);
  wordFormsCache.set(base, hasil);
  return hasil;
}

function wordFormsUncached(base: string): string[] {
  const irregular = IRREGULAR_FORMS.get(base) ?? [];
  const parts = base.split(/\s+/);
  // Frasa: kata pertama yang berubah bentuk ("taste good" ->
  // "tastes good", "pay the bill" -> "pays the bill").
  if (parts.length > 1) {
    const rest = parts.slice(1).join(" ");
    return [...new Set([
      base, ...irregular,
      ...wordForms(parts[0] as string).map((f) => `${f} ${rest}`),
    ])];
  }
  const forms = new Set([
    base, `${base}s`, `${base}es`, `${base}d`, `${base}ed`, `${base}ing`,
    // r68: bentuk perbandingan kata sifat yang sudah diajarkan
    // (fast -> faster/fastest, tall -> tallest, hard -> harder)
    // bukan kata baru; tanpa ini gerbang kata menolak pengecoh
    // perbandingan yang sah di pelajaran perbandingan itu sendiri.
    `${base}er`, `${base}est`,
    ...irregular,
  ]);
  if (base.endsWith("e")) {
    forms.add(`${base.slice(0, -1)}ing`);
    forms.add(`${base}r`);
    forms.add(`${base}st`);
  }
  if (base.endsWith("ie")) forms.add(`${base.slice(0, -2)}ying`);
  if (base.endsWith("y")) {
    forms.add(`${base.slice(0, -1)}ies`);
    forms.add(`${base.slice(0, -1)}ied`);
    forms.add(`${base.slice(0, -1)}ier`);
    forms.add(`${base.slice(0, -1)}iest`);
  }
  // Konsonan akhir digandakan sebelum -ed/-ing (admit -> admitted,
  // drop -> dropped, control -> controlled). Bentuk ekstra yang
  // salah eja (visitted) tidak pernah muncul di teks, jadi aman.
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(base)) {
    const doubled = base + base.slice(-1);
    forms.add(`${doubled}ed`);
    forms.add(`${doubled}ing`);
    forms.add(`${doubled}er`);
    forms.add(`${doubled}est`);
  }
  return [...forms];
}

const textTokenCache = new Map<string, { tokens: Set<string>; normal: string }>();

export function textContainsWord(text: string, en: string): boolean {
  // Teks yang sama diperiksa untuk banyak kata (cerita, cakupan
  // bacaan): tokenisasi sekali, bukan regex per bentuk kata.
  let entry = textTokenCache.get(text);
  if (!entry) {
    const normal = ` ${text.toLowerCase().replace(/[^a-z']+/g, " ")} `;
    entry = { tokens: new Set(normal.split(" ").filter(Boolean)), normal };
    if (textTokenCache.size >= 16) textTokenCache.clear();
    textTokenCache.set(text, entry);
  }
  const lower = text.toLowerCase();
  if (wordForms(en).some((raw) => {
    const form = raw.replace(/[^a-z']+/g, " ").trim();
    return form.includes(" ")
      ? entry.normal.includes(` ${form} `)
      : entry.tokens.has(form);
  })) {
    return true;
  }
  // Phrasal verb bisa dipisah objek: "cheer up" -> "cheer you up".
  const parts = en.toLowerCase().trim().split(/\s+/);
  if (parts.length === 2
    && ["up", "out", "off", "on", "in", "away", "back"].includes(parts[1] as string)) {
    return wordForms(parts[0] as string).some((form) =>
      new RegExp(
        `(^|[^a-z])${escapeRegExp(form)}\\s+[a-z]+\\s+${escapeRegExp(parts[1] as string)}([^a-z]|$)`,
      ).test(lower));
  }
  return false;
}

/** Garis kosong per kata jawaban: jawaban dua kata ("turn left")
 *  tampil "____ ____", bukan satu garis yang menyiratkan satu
 *  kata (screenshot HP asli: blank satu garis, jawaban dua kata,
 *  pemula bingung berapa kata yang harus diisi). */
export function garisKosongUntuk(jawaban: string): string {
  const n = jawaban.trim().split(/\s+/).filter(Boolean).length;
  return Array.from({ length: Math.max(1, n) }, () => "____").join(" ");
}

/** Sebutan jumlah kata jawaban untuk petunjuk soal. */
export function sebutanJumlahKata(jawaban: string): string {
  const n = jawaban.trim().split(/\s+/).filter(Boolean).length;
  return n <= 1 ? "satu kata" : n === 2 ? "dua kata" : `${n} kata`;
}

/** Kosongkan kata target (atau bentuknya) di dalam kalimat,
 *  satu garis per kata bentuk yang cocok. */
export function blankWordInSentence(sentence: string, en: string): string {
  for (const form of wordForms(en).sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(^|[^A-Za-z])(${escapeRegExp(form)})(?=[^A-Za-z]|$)`, "i");
    const m = sentence.match(re);
    if (m?.[2]) return sentence.replace(re, `$1${garisKosongUntuk(m[2])}`);
  }
  return sentence;
}

/**
 * Bentuk kata persis seperti tertulis di kalimat (drink -> "drinks"
 * di "She drinks water"): jawaban isian harus bentuk yang benar di
 * kalimat itu, bukan bentuk dasar yang membuat kalimatnya salah.
 */
export function wordFormInSentence(sentence: string, en: string): string {
  for (const form of wordForms(en).sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(^|[^A-Za-z])(${escapeRegExp(form)})(?=[^A-Za-z]|$)`, "i");
    const m = sentence.match(re);
    if (m?.[2]) return m[2].toLowerCase();
  }
  return en;
}

const bankContextByWord = new Map<string, BankWord>();
for (const w of BANK_WORDS) {
  const key = w.en.toLowerCase();
  if (!bankContextByWord.has(key)) bankContextByWord.set(key, w);
}

const vocabContextCache = new WeakMap<
  FlatLesson, Map<string, VocabContext | null>>();

/** Kalimat konteks satu kata pelajaran: kalimatnya sendiri dulu. */
export function vocabContextFor(lesson: FlatLesson, word: Vocab): VocabContext | null {
  const cacheKey = `${word.en.toLowerCase()}\u0000${word.id}`;
  let perLesson = vocabContextCache.get(lesson);
  if (!perLesson) {
    perLesson = new Map();
    vocabContextCache.set(lesson, perLesson);
  }
  if (perLesson.has(cacheKey)) return perLesson.get(cacheKey) ?? null;
  const result = vocabContextForUncached(lesson, word);
  perLesson.set(cacheKey, result);
  return result;
}

function vocabContextForUncached(lesson: FlatLesson, word: Vocab): VocabContext | null {
  // r60 A2: di Tahap 1 konteks hanya boleh memuat kata yang sudah
  // diajarkan sampai titik ini. Contoh Bank Kata seperti
  // "Vegetables are cheap today" sebelum vegetables diajarkan, atau
  // "Come to my house tomorrow" sebelum tomorrow, tidak dipakai;
  // soal jatuh ke arti kata saja daripada kalimat asing.
  const strict = diJalur(lesson)
    || (coreIndexOfLesson(lesson) < 0 && lesson.unit.cefr === "A1");
  const taught = strict ? taughtTokensForLesson(lesson) : null;
  const konteksAman = (example: string) =>
    !taught || unknownEnglishTokens(example, taught, [word.en]).length === 0;
  // Konteks eksplisit dari data pelajaran (r53: friend/goodbye di
  // Pelajaran 1) menang atas tebakan Bank Kata bila aman.
  if (word.example && konteksAman(word.example)) {
    return {
      en: word.en, id: word.id,
      example: word.example, exampleId: word.exampleId ?? "",
      level: lesson.unit.cefr,
    };
  }
  const candidates: Vocab[] = [
    ...lessonSentences(lesson),
    ...lesson.examples.map((e) => ({ en: e.en, id: e.id })),
    ...(lesson.dialogue
      ? [{ en: lesson.dialogue.line, id: lesson.dialogue.lineId ?? "" }, { en: lesson.dialogue.answer, id: "" }]
      : []),
    ...(lesson.reading
      ? lesson.reading.text.split(/(?<=[.!?])\s+/).filter(Boolean)
        .map((en) => ({ en, id: "" }))
      : []),
  ];
  const found = candidates.find((s) => textContainsWord(s.en, word.en));
  if (found) {
    return {
      en: word.en, id: word.id,
      example: found.en, exampleId: found.id,
      level: lesson.unit.cefr,
    };
  }
  const bank = bankContextByWord.get(word.en.toLowerCase());
  if (bank && konteksAman(bank.example)) {
    return {
      en: word.en, id: word.id,
      example: bank.example, exampleId: bank.exampleId,
      level: lesson.unit.cefr,
    };
  }
  return null;
}

/** Konteks kata dari Bank Kata (untuk review SRS kata checkpoint). */
export function bankContextFor(en: string, id: string): VocabContext | null {
  const bank = bankContextByWord.get(en.toLowerCase());
  if (!bank) return null;
  // r60 A2: contoh Bank Kata hanya dipakai bila seluruh kata
  // Inggrisnya sudah diajarkan sampai akhir tahap level itu.
  // Review kata A1 tidak lagi memakai kalimat berisi kata asing.
  const akhirTahap: Record<string, number> = {
    A1: 20, A2: 40, B1: 58, B2: 71, C1: 81,
  };
  const taught = taughtTokensUpToCore(akhirTahap[bank.level] ?? 20);
  if (unknownEnglishTokens(bank.example, taught, [en]).length > 0) return null;
  return {
    en, id, example: bank.example, exampleId: bank.exampleId, level: bank.level,
  };
}

/** Kata pelajaran yang punya kalimat konteks, dipilih lebih dulu. */
function pickVocabWithContext(
  lesson: FlatLesson, rand: () => number, used?: Set<string>,
): Vocab {
  const withContext = lesson.vocab.filter((w) => {
    const ctx = vocabContextFor(lesson, w);
    return ctx && ctx.exampleId
      && blankWordInSentence(ctx.example, w.en) !== ctx.example;
  });
  return pickUnused(
    withContext.length > 0 ? withContext : lesson.vocab, rand, used);
}

function vocabExerciseFor(
  lesson: FlatLesson, word: Vocab, rand: () => number, flip: boolean, id: string,
): Exercise {
  // r79: kata pelajaran ini dulu, baru kata unit yang sudah diajarkan.
  const pool = [...lesson.vocab, ...unitVocab(lesson)];
  if (flip) {
    return {
      id, type: "translate",
      instruction: "Pilih bahasa Inggris dari kata ini",
      ajar: contohKata(lesson, word),
      prompt: word.id,
      answer: word.en,
      options: optionsFor(word.en, pool.map((w) => w.en), rand),
      speakText: word.en, speakRate: cefrRate(lesson.unit.cefr),
      explain: `"${word.id}" dalam bahasa Inggris adalah "${word.en}".`,
      mistakeEn: word.en, mistakeId: word.id,
    };
  }
  return {
    id, type: "vocab",
    instruction: "Apa arti kata bahasa Inggris ini?",
    ajar: contohKata(lesson, word),
    prompt: word.en,
    answer: word.id,
    options: optionsFor(word.id, pool.map((w) => w.id), rand),
    speakText: word.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${word.en}" artinya "${word.id}".`,
    mistakeEn: word.en, mistakeId: word.id,
  };
}

function listeningExercise(
  lesson: FlatLesson, rand: () => number, id: string, used?: Set<string>,
): Exercise {
  // r40: dengarkan kalimat utuh, bukan kata lepas.
  const item = pickUnused(lessonSentences(lesson), rand, used);
  return listeningExerciseFor(lesson, item, true, rand, id);
}

function listeningExerciseFor(
  lesson: FlatLesson, item: Vocab, useSentence: boolean, rand: () => number, id: string,
): Exercise {
  // Distraktor hanya dari unit yang sama. Dulu kalimat distraktor diambil dari
  // SELURUH kurikulum, jadi pemula A1 melihat pilihan terjemahan level C1.
  const kalimatPelajaran = lessonSentences(lesson);
  const pool = useSentence
    ? (kalimatPelajaran.length >= 4
      ? kalimatPelajaran
      : [...kalimatPelajaran, ...unitSentences(lesson)])
    : [...lesson.vocab, ...unitVocab(lesson)];
  return {
    id, type: "listening",
    instruction: "Dengarkan suaranya, lalu pilih artinya",
    ajar: `Ketuk tombol biru besar untuk dengar ${useSentence ? "kalimatnya" : "katanya"}, boleh berkali-kali. Kalau tidak bunyi, putar lagi atau ketuk Lihat tulisannya.`,
    prompt: "",
    sub: "Tekan tombol suara untuk mendengar",
    answer: item.id,
    options: optionsFor(item.id, pool.map((w) => w.id), rand),
    speakText: item.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Yang kamu dengar: "${item.en}" artinya "${item.id}".`,
    mistakeEn: item.en, mistakeId: item.id,
  };
}

function builderExercise(
  lesson: FlatLesson, rand: () => number, id: string, used?: Set<string>,
): Exercise {
  return builderExerciseFor(lesson, pickUnused(lessonSentences(lesson), rand, used), rand, id);
}

function builderExerciseFor(
  lesson: FlatLesson, sent: Vocab, rand: () => number, id: string,
): Exercise {
  const words = sent.en.split(" ");
  let shuffled = shuffle(words, rand);
  if (shuffled.join(" ") === sent.en && words.length > 2) shuffled = [...words].reverse();
  return {
    id, type: "builder",
    instruction: "Susun kata menjadi kalimat yang benar",
    ajar: "Urutan bahasa Inggris: siapa/apa dulu, lalu kata kerja, lalu sisanya. Susun mengikuti artinya di layar ini.",
    prompt: sent.id,
    answer: sent.en,
    words: shuffled,
    speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Kalimat yang benar: "${sent.en}" = "${sent.id}".`,
    mistakeEn: sent.en, mistakeId: sent.id,
  };
}

const STOPWORDS = new Set([
  "a", "an", "the", "is", "am", "are", "was", "were", "to", "of", "in", "on", "at",
  "i", "you", "he", "she", "it", "we", "they", "my", "your", "his", "her", "and", "or",
]);

function fillExercise(
  lesson: FlatLesson, rand: () => number, id: string, used?: Set<string>,
): Exercise {
  const pool = lessonSentences(lesson).filter((s) => s.en.split(" ").length >= 3);
  const sent = pickUnused(pool.length > 0 ? pool : lessonSentences(lesson), rand, used);
  return fillExerciseFor(lesson, sent, rand, id);
}

function fillExerciseFor(
  lesson: FlatLesson, sent: Vocab, rand: () => number, id: string,
): Exercise {
  const words = sent.en.split(" ");
  // Utamakan kata isi (bukan a/the/is) agar soal benar-benar menguji materi.
  const contentIdx = words
    .map((w, i) => ({ w: w.toLowerCase().replace(/[^a-z']/g, ""), i }))
    .filter(({ w, i }) => i > 0 && w.length > 2 && !STOPWORDS.has(w))
    .map(({ i }) => i);
  const idx = contentIdx.length > 0
    ? (contentIdx[Math.floor(rand() * contentIdx.length)] as number)
    : 1 + Math.floor(rand() * (words.length - 1));
  // r53: jawaban/pilihan tanpa tanda baca nempel ("fine," vs "fine"
  // pernah tampil sebagai dua pilihan yang membingungkan).
  const token = words[idx] as string;
  const answer = token.replace(/[^A-Za-z']/g, "");
  const punct = token.slice(answer.length);
  const shown = words.map((w, i) => (i === idx ? `____${punct}` : w)).join(" ");
  // Distraktor dari kosakata unit ini, bukan seluruh kurikulum.
  // r25: kata yang sudah tampil di kalimat soal tidak ikut jadi
  // pilihan — dulu "Save a ____ every day" pilihannya Save/save/
  // every/little, dua di antaranya kata yang sudah ada di soal.
  const inSentence = new Set(
    words.map((w) => w.toLowerCase().replace(/[^a-z']/g, "")));
  // r79 temuan vision r78: "This ____ is faster" pengecohnya
  // half/student/were. Bila kata hilang mengikuti this/that/a/the/
  // my/your, pengecohnya kata benda yang menempati posisi sama di
  // kalimat yang sudah diajarkan (house/bag/phone/car), bukan kata
  // fungsi atau kata acak seluruh unit.
  const sebelum = (words[idx - 1] ?? "").toLowerCase()
    .replace(/[^a-z']/g, "");
  const posisiBenda = ["this", "that", "a", "an", "the", "my", "your",
    "his", "her", "our", "their"].includes(sebelum);
  const bendaDariKalimat = [...lessonSentences(lesson), ...unitSentences(lesson)]
    .flatMap((s) => {
      const token = s.en.split(/\s+/)
        .map((w) => w.toLowerCase().replace(/[^a-z']/g, ""));
      return token.flatMap((w, i) =>
        ["this", "that", "a", "an", "the", "my", "your", "his",
          "her", "our", "their"].includes(token[i - 1] ?? "")
          && w.length > 2 && !STOPWORDS.has(w)
          && !["bigger", "smaller", "faster", "better", "best",
            "cheaper", "cheapest", "easier", "biggest", "fastest"]
            .includes(w) ? [w] : []);
    });
  const jawabanSifat = ["bigger", "smaller", "faster", "better", "best",
    "cheaper", "cheapest", "easier", "biggest", "fastest"]
    .includes(answer.toLowerCase());
  const jawabanBenda = !jawabanSifat && (posisiBenda
    || bendaDariKalimat.includes(answer.toLowerCase())
    || ["student", "teacher", "house", "road", "phone", "bag",
      "car", "bicycle", "village", "name"].includes(answer.toLowerCase()));
  const distractorPool = (jawabanBenda && bendaDariKalimat.length >= 3
    ? [...bendaDariKalimat,
      ...lesson.vocab.map((w) => w.en.split(" ")[0] as string),
      ...unitVocab(lesson).map((w) => w.en.split(" ")[0] as string)]
    : [
      ...lesson.vocab.map((w) => w.en.split(" ")[0] as string),
      ...unitVocab(lesson).map((w) => w.en.split(" ")[0] as string),
      ...bendaDariKalimat,
    ]).filter((w) => !inSentence.has(w.toLowerCase()));
  return {
    id, type: "fill",
    instruction: "Lengkapi satu kata yang hilang",
    ajar: `Baca artinya dulu: "${sent.id}". Bagian ____ itu satu kata bahasa Inggris yang hilang dari kalimatnya. ${kataBantu(lesson, sent.en)}`,
    prompt: shown,
    sub: sent.id,
    answer,
    options: optionsFor(answer, distractorPool, rand),
    speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Kata yang tepat: "${answer}". Kalimat lengkap: "${sent.en}".`,
    mistakeEn: sent.en, mistakeId: sent.id,
  };
}

function typingExercise(
  lesson: FlatLesson, rand: () => number, id: string, used?: Set<string>,
): Exercise {
  // Kalimat mengetik dibatasi <=7 kata agar adil untuk pemula.
  const pool = lessonSentences(lesson).filter((s) => s.en.split(" ").length <= 7);
  const sent = pickUnused(pool.length > 0 ? pool : lessonSentences(lesson), rand, used);
  return typingExerciseFor(lesson, sent, id);
}

function typingExerciseFor(lesson: FlatLesson, sent: Vocab, id: string): Exercise {
  return {
    id, type: "typing",
    instruction: "Tulis kalimat ini dalam bahasa Inggris",
    ajar: `Kalimat dari pelajaran "${lesson.title}". ${petunjukKalimat(sent.en)} ${kataBantu(lesson, sent.en)}`,
    prompt: sent.id,
    answer: sent.en,
    speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Jawaban: "${sent.en}".`,
    mistakeEn: sent.en, mistakeId: sent.id,
  };
}

function speakingExercise(
  lesson: FlatLesson, rand: () => number, id: string, used?: Set<string>,
): Exercise {
  return speakingExerciseFor(lesson, pickUnused(lessonSentences(lesson), rand, used), id);
}

function speakingExerciseFor(lesson: FlatLesson, sent: Vocab, id: string): Exercise {
  return {
    id, type: "speaking",
    instruction: "Ucapkan kalimat ini dengan lantang",
    ajar: `Ketuk "Dengarkan contoh", tirukan, lalu ketuk mikrofon. Kalimat + artinya ada di bawah.`,
    prompt: sent.en,
    sub: sent.id,
    answer: sent.en,
    speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${sent.en}" artinya "${sent.id}".`,
    mistakeEn: sent.en, mistakeId: sent.id,
  };
}

/**
 * Tulis kata dari ingatan DI DALAM kalimatnya (r40), bukan kata lepas:
 * kalimat konteks dikosongkan satu kata, artinya jadi petunjuk makna.
 * Jawaban tidak tertulis di kartu konteks. Kata tanpa kalimat konteks
 * jatuh ke arti saja sebagai jalan terakhir.
 */
function vocabTypingExerciseFor(lesson: FlatLesson, word: Vocab, id: string): Exercise {
  const ctx = vocabContextFor(lesson, word);
  if (ctx && blankWordInSentence(ctx.example, word.en) !== ctx.example) {
    return {
      id, type: "typing", tag: "vocab-write", lessonId: lesson.id, recall: true,
      instruction: "Dari ingatan: tulis kata yang hilang di kalimat ini",
      ajar: word.id.toLowerCase() === wordFormInSentence(ctx.example, word.en)
        ? `Kata yang hilang bunyinya mirip bahasa Indonesia. Baca kalimatnya, ingat ejaan Inggrisnya, lalu tulis. ${petunjukKata(word.en)}`
        : `Kata yang hilang artinya "${word.id}". Baca kalimatnya, ingat kata Inggrisnya, lalu tulis. ${petunjukKata(word.en)}`,
      prompt: `${blankWordInSentence(ctx.example, word.en)}${ctx.exampleId ? ` (${ctx.exampleId})` : ""}`,
      answer: wordFormInSentence(ctx.example, word.en),
      speakText: ctx.example, speakRate: cefrRate(lesson.unit.cefr),
      explain: `"${word.en}" artinya "${word.id}"${wordFormInSentence(ctx.example, word.en) !== word.en.toLowerCase() ? `, di kalimat ini bentuknya "${wordFormInSentence(ctx.example, word.en)}"` : ""}. Kalimat lengkap: "${ctx.example}"${ctx.exampleId ? ` (${ctx.exampleId})` : ""}`,
      mistakeEn: word.en, mistakeId: word.id,
    };
  }
  return {
    id, type: "typing", tag: "vocab-write", lessonId: lesson.id, recall: true,
    instruction: "Dari ingatan: tulis kata bahasa Inggrisnya",
    ajar: `Kata dari pelajaran "${lesson.title}" yang artinya "${word.id}". ${petunjukKata(word.en)}`,
    prompt: word.id,
    answer: word.en,
    speakText: word.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${word.id}" dalam bahasa Inggris adalah "${word.en}".`,
    mistakeEn: word.en, mistakeId: word.id,
  };
}

/** Ucapkan kalimat konteks kata ini dari ingatan (bukan kata lepas). */
function vocabSpeakingExerciseFor(lesson: FlatLesson, word: Vocab, id: string): Exercise {
  const ctx = vocabContextFor(lesson, word);
  if (ctx && ctx.exampleId) {
    return {
      id, type: "speaking", tag: "vocab-speak", lessonId: lesson.id, recall: true,
      instruction: "Ucapkan kalimatnya dalam bahasa Inggris",
      ajar: `Kalimat ini memakai kata "${word.id}" dari pelajaran "${lesson.title}". ${petunjukKalimat(ctx.example)} Kalau lupa, pakai tombol Bantuan.`,
      prompt: ctx.exampleId,
      sub: "Artinya tertulis di atas. Ucapkan kalimat bahasa Inggrisnya.",
      answer: ctx.example.replace(/[.!?]+$/, ""),
      speakText: ctx.example, speakRate: cefrRate(lesson.unit.cefr),
      explain: `"${ctx.example}" artinya "${ctx.exampleId}". Kata kuncinya "${word.en}" = "${word.id}".`,
      mistakeEn: word.en, mistakeId: word.id,
    };
  }
  return {
    id, type: "speaking", tag: "vocab-speak", lessonId: lesson.id, recall: true,
    instruction: "Ucapkan kata bahasa Inggrisnya",
    ajar: `Kata dari pelajaran "${lesson.title}" yang artinya "${word.id}". ${petunjukKata(word.en)}`,
    prompt: word.id,
    sub: "Artinya tertulis di atas. Ucapkan bahasa Inggrisnya.",
    answer: word.en,
    speakText: word.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${word.id}" dalam bahasa Inggris adalah "${word.en}".`,
    mistakeEn: word.en, mistakeId: word.id,
  };
}

/** Lengkapi kata yang hilang di kalimat konteksnya (pilihan). */
function vocabFillExerciseFor(
  lesson: FlatLesson, word: Vocab, rand: () => number, id: string,
): Exercise {
  const ctx = vocabContextFor(lesson, word);
  if (!ctx || blankWordInSentence(ctx.example, word.en) === ctx.example) {
    return vocabExerciseFor(lesson, word, rand, false, id);
  }
  const answer = wordFormInSentence(ctx.example, word.en);
  return {
    id, type: "fill", tag: "vocab-context", lessonId: lesson.id,
    instruction: "Lengkapi kata yang hilang di kalimat ini",
    ajar: `Baca artinya dulu: "${ctx.exampleId}". Kata yang hilang artinya "${word.id}". Pilih kata yang membuat kalimatnya cocok.`,
    prompt: blankWordInSentence(ctx.example, word.en),
    sub: ctx.exampleId,
    answer,
    options: optionsFor(answer,
      [...lesson.vocab, ...unitVocab(lesson)].map((w) => w.en), rand),
    speakText: ctx.example, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${word.en}" artinya "${word.id}". Kalimat lengkap: "${ctx.example}" (${ctx.exampleId})`,
    mistakeEn: word.en, mistakeId: word.id,
  };
}

/** Dengarkan kalimat konteks kata ini, pilih artinya (bukan kata lepas). */
function vocabListeningExerciseFor(
  lesson: FlatLesson, word: Vocab, rand: () => number, id: string,
): Exercise {
  const ctx = vocabContextFor(lesson, word);
  if (!ctx || !ctx.exampleId) return listeningExerciseFor(lesson, word, false, rand, id);
  const kalimatPelajaran = lessonSentences(lesson);
  const pool = (kalimatPelajaran.length >= 4
    ? kalimatPelajaran
    : [...kalimatPelajaran, ...unitSentences(lesson)]).map((x) => x.id);
  return {
    id, type: "listening", tag: "vocab-context", lessonId: lesson.id,
    instruction: "Dengarkan kalimatnya, lalu pilih artinya",
    ajar: `Satu kalimat dari pelajaran "${lesson.title}" akan diucapkan. Ketuk tombol biru besar, boleh berkali-kali. Kalau tidak bunyi, putar lagi atau ketuk Lihat tulisannya.`,
    prompt: "", sub: "Tekan tombol suara untuk mendengar kalimatnya",
    answer: ctx.exampleId,
    options: optionsFor(ctx.exampleId, pool, rand),
    speakText: ctx.example, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Yang kamu dengar: "${ctx.example}" artinya "${ctx.exampleId}". Kata kuncinya "${word.en}" = "${word.id}".`,
    mistakeEn: word.en, mistakeId: word.id,
  };
}

/** Pilih terjemahan Indonesia dari kalimat Inggris (arah sebaliknya). */
function sentenceTranslateExerciseFor(
  lesson: FlatLesson, sent: Vocab, rand: () => number, id: string,
): Exercise {
  return {
    id, type: "translate",
    instruction: "Apa arti kalimat bahasa Inggris ini?",
    ajar: `Baca pelan-pelan, tidak perlu paham tiap kata. ${kataBantu(lesson, sent.en)}`,
    prompt: sent.en,
    answer: sent.id,
    options: optionsFor(sent.id,
      (lessonSentences(lesson).length >= 4
        ? lessonSentences(lesson)
        : [...lessonSentences(lesson), ...unitSentences(lesson)])
        .map((s) => s.id),
      rand),
    speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${sent.en}" artinya "${sent.id}".`,
    mistakeEn: sent.en, mistakeId: sent.id,
  };
}

function grammarExerciseFor(lesson: FlatLesson, rand: () => number, id: string): Exercise {
  return {
    id, type: "grammar",
    instruction: "Pakai aturan di atas: pilih kata untuk bagian kosong",
    ajar: `Aturannya: ${lesson.grammar.why} Bagian ${garisKosongUntuk(lesson.grammar.answer)} di kalimat bawah diisi ${sebutanJumlahKata(lesson.grammar.answer)} dari pilihan.`,
    prompt: lesson.grammar.q.replace("___", garisKosongUntuk(lesson.grammar.answer)),
    answer: lesson.grammar.answer,
    options: opsiDiajarkan(lesson, lesson.grammar.options, lesson.grammar.answer, rand, () => [...unitVocab(lesson).map((w) => w.en), ...unitSentences(lesson).map((x) => x.en)]),
    speakRate: cefrRate(lesson.unit.cefr),
    explain: lesson.grammar.why,
    mistakeEn: lesson.grammar.q.replace("___", lesson.grammar.answer),
    mistakeId: lesson.grammar.why,
  };
}

function dialogueExerciseFor(lesson: FlatLesson, rand: () => number, id: string): Exercise | null {
  if (!lesson.dialogue) return null;
  return {
    id, type: "conversation",
    instruction: "Pilih balasan yang paling tepat",
    ajar: `Petunjuk situasinya: ${lesson.dialogue.why} ${kataBantu(lesson, lesson.dialogue.line)} Ketuk "Dengarkan" untuk mendengar kalimatnya.`,
    prompt: lesson.dialogue.line,
    // r59: arti kalimat dialog ikut ke layar soal. Dulu lineId
    // hanya tampil di pengantar pelajaran, jadi di soal pemula
    // menebak arti pertanyaan Inggrisnya sendiri.
    sub: lesson.dialogue.lineId,
    speaker: lesson.dialogue.speaker,
    answer: lesson.dialogue.answer,
    options: opsiDiajarkan(lesson, lesson.dialogue.options, lesson.dialogue.answer, rand, () => unitSentences(lesson).map((x) => x.en)),
    speakText: lesson.dialogue.line, speakRate: cefrRate(lesson.unit.cefr),
    explain: lesson.dialogue.why,
    mistakeEn: lesson.dialogue.line,
    mistakeId: lesson.dialogue.answer,
  };
}

function readingExerciseFor(lesson: FlatLesson, rand: () => number, id: string): Exercise | null {
  if (!lesson.reading) return null;
  return {
    id, type: "reading",
    instruction: "Baca teksnya, lalu jawab pertanyaannya",
    ajar: `Jawabannya ada di dalam teks, tidak perlu paham semua kata. ${kataBantu(lesson, lesson.reading.text)} Boleh ketuk "Dengarkan teks" dulu.`,
    prompt: lesson.reading.q,
    sub: lesson.reading.text,
    answer: lesson.reading.answer,
    options: opsiDiajarkan(lesson, lesson.reading.options, lesson.reading.answer, rand, () => unitSentences(lesson).map((x) => x.en)),
    speakText: lesson.reading.text, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Jawaban yang benar: "${lesson.reading.answer}".`,
    mistakeEn: `${lesson.reading.text} — ${lesson.reading.q}`,
    mistakeId: lesson.reading.answer,
  };
}

// Kesalahan khas penutur Indonesia, dikoreksi di level saat pola itu
// mulai dipakai — bukan daftar grammar acak. Bahasa Indonesia tidak
// punya to be, perubahan verb, atau urutan sifat-benda yang sama,
// jadi justru di situlah murid Indonesia paling sering tersandung.
const INDONESIAN_ERRORS: Record<string, { wrong: string; right: string; why: string }[]> = {
  A1: [
    { wrong: "I very happy.", right: "I am very happy.", why: "Bahasa Indonesia boleh tanpa kata kerja, bahasa Inggris tidak: I am + kata sifat." },
    { wrong: "She go to school.", right: "She goes to school.", why: "Untuk he/she, verb ditambah -s: she goes." },
    { wrong: "I have a book red.", right: "I have a red book.", why: "Urutannya kebalik dari Indonesia: warna dulu, baru bendanya." },
    { wrong: "I want eat rice.", right: "I want to eat rice.", why: "Setelah want ada to: want to eat." },
    { wrong: "My house big.", right: "My house is big.", why: "Jangan hilangkan is: my house is big." },
    { wrong: "I am agree.", right: "I agree.", why: "Agree sudah kata kerja, tidak perlu am." },
    { wrong: "He is a teacher good.", right: "He is a good teacher.", why: "Kata sifat sebelum kata benda: a good teacher." },
    { wrong: "I don't hungry.", right: "I am not hungry.", why: "Hungry kata sifat, pasangannya am not, bukan don't." },
    { wrong: "She eat rice.", right: "She eats rice.", why: "Untuk he/she, verb ditambah -s: she eats." },
  ],
  A2: [
    { wrong: "Yesterday I go to the market.", right: "Yesterday I went to the market.", why: "Yesterday memaksa verb 2: go menjadi went." },
    { wrong: "Did you went home?", right: "Did you go home?", why: "Did sudah menandai lampau, verb kembali ke bentuk 1." },
    { wrong: "I didn't went.", right: "I didn't go.", why: "Sesudah didn't selalu verb 1." },
    { wrong: "She can speaks English.", right: "She can speak English.", why: "Sesudah can tidak ada -s: can speak." },
    { wrong: "This is more better.", right: "This is better.", why: "Better sudah berarti lebih baik, jangan ditambah more." },
    { wrong: "I will to call you.", right: "I will call you.", why: "Sesudah will langsung verb 1, tanpa to." },
    { wrong: "I am boring today.", right: "I am bored today.", why: "Bored = merasa bosan. Boring = membuat orang bosan." },
    { wrong: "He was go home.", right: "He went home.", why: "Satu penanda lampau saja: went, bukan was go." },
  ],
  B1: [
    { wrong: "I have went there.", right: "I have gone there.", why: "Sesudah have memakai verb 3: gone, bukan went." },
    { wrong: "I have seen him yesterday.", right: "I saw him yesterday.", why: "Ada yesterday, jadi verb 2 saja." },
    { wrong: "I learn English since two years.", right: "I have learned English for two years.", why: "For + lama waktu; since + titik awal." },
    { wrong: "Although it rained, but we went.", right: "Although it rained, we went.", why: "Although dan but tidak dipakai bersamaan." },
    { wrong: "Let's discuss about it.", right: "Let's discuss it.", why: "Discuss tidak butuh about." },
    { wrong: "I need many informations.", right: "I need a lot of information.", why: "Information tidak bisa dihitung, tidak ada -s." },
    { wrong: "I am used to wake up early.", right: "I am used to waking up early.", why: "Be used to diikuti verb-ing." },
    { wrong: "She told to me the story.", right: "She told me the story.", why: "Tell langsung orangnya: told me." },
  ],
  B2: [
    { wrong: "If I would have money, I would travel.", right: "If I had money, I would travel.", why: "Bagian if memakai verb 2, would di bagian hasil." },
    { wrong: "Despite of the rain, we continued.", right: "Despite the rain, we continued.", why: "Despite tidak pernah diikuti of." },
    { wrong: "He suggested me to practise.", right: "He suggested that I practise.", why: "Suggest tidak memakai pola suggest me to." },
    { wrong: "The reason is because I was tired.", right: "The reason is that I was tired.", why: "Reason dan because dobel; pilih salah satu." },
    { wrong: "People is busy.", right: "People are busy.", why: "People itu jamak: people are." },
    { wrong: "I look forward to meet you.", right: "I look forward to meeting you.", why: "To di sini kata depan, diikuti verb-ing." },
  ],
  C1: [
    { wrong: "Despite of the evidence, he refused.", right: "Despite the evidence, he refused.", why: "Despite tidak pernah diikuti of." },
    { wrong: "The data proves absolutely that it works.", right: "The data suggest that it works.", why: "Bahasa mahir itu hati-hati: suggest, bukan klaim mutlak." },
    { wrong: "I suggest you to reconsider.", right: "I suggest that you reconsider.", why: "Suggest that + subjek + verb dasar." },
    { wrong: "In my opinion, I think it is useful.", right: "In my opinion, it is useful.", why: "Satu penanda opini saja, jangan dobel." },
  ],
};

// r22: koreksi kesalahan HANYA di pelajaran yang baru mengajarkan pola
// itu. Dulu dipilih dari indeks peta, jadi pelajaran pertama langsung
// mengoreksi "I very happy" padahal happy belum diajarkan, dan
// pelajaran bank bisa kena pola yang belum pernah dibuka.
const ERROR_AT: Record<string, [string, number]> = {
  u1l2: ["A1", 0], u3l1: ["A1", 8], u4l1: ["A1", 1], u2l3: ["A1", 2], u3l2: ["A1", 7],
  u2l1: ["A1", 4], u9l1: ["A1", 5], u5l1: ["A2", 0], u5l3: ["A2", 1],
  u6l3: ["A2", 3], u7l3: ["A2", 4], u6l1: ["A2", 5], u8l1: ["B1", 0],
  u8l2: ["B1", 2], u8l3: ["B1", 1], u9l2: ["B1", 3], u17l2: ["B1", 6],
  u11l1: ["B2", 0], u12l2: ["B2", 5], u14l3: ["C1", 0], u20l1: ["C1", 1],
};

function indonesianErrorExercise(lesson: FlatLesson, rand: () => number, id: string): Exercise | null {
  const at = ERROR_AT[lesson.id];
  if (!at) return null;
  const item = (INDONESIAN_ERRORS[at[0]] ?? [])[at[1]];
  if (!item) return null;
  // r60 A2 + r68: koreksi di jalur kursus tidak boleh memakai kata
  // yang belum diajarkan di titik itu (dulu She goes to school di
  // u3l1, him di u8l3 sebelum kata ganti objek diajarkan).
  if (diJalur(lesson)) {
    const taught = taughtTokensForLesson(lesson);
    if (unknownEnglishTokens(`${item.wrong} ${item.right}`, taught).length > 0) {
      return null;
    }
  }
  return {
    id, type: "grammar",
    instruction: "Mana perbaikan yang benar?",
    ajar: `Orang Indonesia sering keliru di sini. Aturannya: ${item.why}`,
    prompt: `Kalimat yang salah: "${item.wrong}"`,
    answer: item.right,
    options: shuffle([item.right, item.wrong], rand),
    speakText: item.right, speakRate: cefrRate(lesson.unit.cefr),
    explain: item.why,
    mistakeEn: item.right, mistakeId: item.why,
    tag: "kesalahan-indonesia",
  };
}

// ============================ RUMUS, ULANGAN, EVALUASI (r18) ============================
// Rumus tidak cukup dibaca: di pelajaran ia dilengkapi lalu dipakai
// membuat kalimat baru, dua-duanya tanpa pilihan. Ulangan gugus dan
// Evaluasi tahap mengujinya lagi dari ingatan, dicampur kata dan
// kalimat rentang itu. Tidak ada satu pun pilihan jawaban di sini —
// memilih dari empat opsi membuktikan pengenalan, bukan ingatan.

/**
 * r80 temuan vision r79: petunjuk soal pertama Ulangan memuat
 * kalimat jawaban persis ("A car is faster than a bicycle" sebagai
 * contoh untuk isian faster; pola yang sama di Where is/How much
 * are/must). Ajar rumus sekarang dibersihkan dari kalimat jawaban
 * soal ini: contoh diambil yang berbeda, dan kalimat arti yang
 * memuat jawaban utuh dibuang. Polanya tetap diajarkan, jawabannya
 * tidak disalin dari petunjuk.
 */
function ajarRumusBersih(r: Rumus, jawabanEn: string): string {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ").trim();
  const kunci = norm(jawabanEn);
  const arti = r.arti.split(/(?<=[.!?])\s+/)
    .filter((kalimat) => !kunci || !norm(kalimat).includes(kunci))
    .join(" ");
  const contoh = r.contoh.find((c) => !kunci || !norm(c.en).includes(kunci));
  // Pola pun kadang memuat kalimat jawaban utuh ("How long does
  // it take?" di pola u16l2): segmen pola itu dibuang, segmen
  // pola lain tetap diajarkan.
  const pola = r.pola.split("·").map((x) => x.trim())
    .filter((segmen) => !kunci || !norm(segmen).includes(kunci))
    .join(" · ");
  return `Rumusnya: ${pola || r.judul}.${arti ? ` ${arti}` : ""}`
    + (contoh ? ` Contoh: "${contoh.en}" = "${contoh.id}".` : "");
}

function rumusIsianExercise(r: Rumus, lesson: FlatLesson, id: string): Exercise {
  return {
    id, type: "typing", tag: "rumus", lessonId: lesson.id, recall: true,
    instruction: `Rumus ${r.judul}: lengkapi kata yang hilang`,
    ajar: `${ajarRumusBersih(r, r.isian.en)} Sekarang isi bagian ${garisKosongUntuk(r.isian.jawab)} dengan ${sebutanJumlahKata(r.isian.jawab)}.`,
    prompt: `${r.isian.soal.replace("___", garisKosongUntuk(r.isian.jawab))} (${r.isian.id})`,
    answer: r.isian.jawab,
    speakText: r.isian.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `${r.pola}. Kalimat lengkap: "${r.isian.en}" = "${r.isian.id}". ${r.jebakan}`,
    mistakeEn: r.isian.en, mistakeId: r.isian.id,
  };
}

function rumusBuatExercise(
  r: Rumus, lesson: FlatLesson, id: string, which = 0, ujian = false,
): Exercise {
  // r60 A2: target buat kalimat Tahap 1 hanya memakai kata yang
  // sudah diajarkan (dulu "She eats bread" sebelum bread dibuka).
  const buatAman = diJalur(lesson)
    ? r.buat.filter((b) =>
      unknownEnglishTokens(b.en, taughtTokensForLesson(lesson)).length === 0)
    : r.buat;
  const poolBuat = buatAman.length > 0 ? buatAman : r.buat;
  const item = poolBuat[which % poolBuat.length] as { en: string; id: string };
  // r25+r80: contoh/arti yang ditampilkan tidak boleh kalimat
  // jawaban itu sendiri; ajarRumusBersih yang menjaganya.
  return {
    id, type: "typing", tag: "rumus", lessonId: lesson.id, recall: true,
    // r62: di ujian judul/pola rumus tidak ditampilkan — judul
    // seperti "how many" membocorkan jawaban soal pertama.
    instruction: ujian
      ? "Buat kalimat Inggrisnya dari ingatan"
      : `Pakai rumus ${r.judul}: buat kalimat Inggrisnya`,
    ajar: ujian
      ? "Ini ujian: pakai pola yang sudah kamu pelajari di tahap ini. Kalau lupa, tombol Bantuan ada, tapi dicatat dibantu."
      : `${ajarRumusBersih(r, item.en)} Tiru pola contoh itu untuk kalimat di bawah.`,
    prompt: item.id,
    answer: item.en,
    speakText: item.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `${r.pola}. "${item.en}" = "${item.id}". ${r.jebakan}`,
    mistakeEn: item.en, mistakeId: item.id,
  };
}

/**
 * Ulangan Gugus (8 soal, tanpa pilihan, langsung dibahas) dan
 * Ujian Tahap (14 soal, gerbang ganti tahap r51). Ujian Tahap
 * mencakup seluruh kemampuan tahap itu, bukan cuma mengetik:
 * 2 lengkapi pola + 2 buat kalimat dari pola (tulis), 2 kata dari
 * ingatan, 2 kalimat tulis, 2 dengar-pilih arti, 2 baca-jawab,
 * 2 ucap dari ingatan. Soal ucap boleh dilewati (mikrofon tidak
 * selalu aman di HP) dan melewati dua-duanya pun masih bisa lulus
 * dari 12 soal lain. Sampel menyebar ke seluruh rentang dan
 * berganti tiap percobaan, jadi mengulang ujian bukan menghafal soal.
 */
export function teacherTestExercises(
  cp: TeacherCheckpoint, completedIds?: ReadonlySet<string>,
): Exercise[] {
  const [from, to] = cp.range ?? [0, 5];
  // r22: bila progres diberikan, HANYA pelajaran yang benar-benar
  // selesai yang diujikan. Dulu seluruh rentang ikut walau baru
  // separuhnya dikerjakan — itulah "tiba-tiba susah" di HP pengguna.
  const lessons = CORE_PATH.slice(from, to)
    .filter((l) => !completedIds || completedIds.has(l.id));
  if (lessons.length === 0) return [];
  const evaluasi = cp.kind === "evaluasi";
  const rand = rng(freshSeed(cp.id));
  const used = new Set<string>();
  const ambil = (key: string) => {
    const k = key.toLowerCase();
    if (used.has(k)) return false;
    used.add(k);
    return true;
  };
  const rumusList = shuffle(
    RUMUS.filter((r) => lessons.some((l) => l.id === r.lessonId))
      // r60 A2 + r68: ulangan/ujian semua tahap hanya menguji rumus
      // yang kata targetnya sudah diajarkan sampai akhir rentang.
      .filter((r) =>
        unknownEnglishTokens(r.isian.en, taughtTokensUpToCore(to)).length === 0
        && r.buat.some((b) =>
          unknownEnglishTokens(b.en, taughtTokensUpToCore(to)).length === 0)),
    rand);
  const lessonOf = (r: Rumus) =>
    lessons.find((l) => l.id === r.lessonId) ?? (lessons[0] as FlatLesson);
  const kata = shuffle(lessons.flatMap((l) => l.vocab.map((w) => ({ w, l }))), rand)
    .sort((a, b) =>
      Number(Boolean(vocabContextFor(b.l, b.w)?.exampleId))
      - Number(Boolean(vocabContextFor(a.l, a.w)?.exampleId)));
  const kalimat = shuffle(
    lessons.flatMap((l) => lessonSentences(l)
      .filter((x) => x.en.split(" ").length <= 8).map((x) => ({ x, l }))), rand);
  const out: Exercise[] = [];
  const nRumus = 2;
  let rumusIsianMasuk = 0;
  for (const r of rumusList) {
    if (rumusIsianMasuk >= nRumus) break;
    if (ambil(r.isian.en)) {
      out.push(rumusIsianExercise(r, lessonOf(r), `t${out.length}`));
      rumusIsianMasuk++;
    }
  }
  let rumusBuatMasuk = 0;
  for (const [i, r] of shuffle(rumusList, rand).entries()) {
    if (rumusBuatMasuk >= nRumus) break;
    const ex = rumusBuatExercise(r, lessonOf(r), `t${out.length}`, i + (evaluasi ? 1 : 0), evaluasi);
    if (ambil(ex.answer)) {
      out.push(ex);
      rumusBuatMasuk++;
    }
  }
  const nKata = 2;
  let kataMasuk = 0;
  for (const { w, l } of kata) {
    if (kataMasuk >= nKata) break;
    if (!ambil(w.en)) continue;
    // r25: ulangan dari ingatan tidak boleh menampilkan contoh
    // kalimat yang memuat kata jawabannya (dulu "desa" ditemani
    // kalimat "I live in a village", tinggal menyalin). Petunjuk
    // huruf dan bunyi saja, seperti Review Ingatan.
    out.push({
      ...vocabTypingExerciseFor(l, w, `t${out.length}`), lessonId: l.id, recall: true,
      ajar: `Kata dari pelajaran "${l.title}" yang sudah kamu pelajari, sekarang dari ingatanmu. ${petunjukKata(w.en)} Kalau lupa, pakai tombol Bantuan — nanti dijadwalkan diulang lagi, bukan dihukum.`,
    });
    kataMasuk++;
  }
  const kalimatIngatan = (x: Vocab, l: FlatLesson): Exercise => ({
    ...typingExerciseFor(l, x, `t${out.length}`), lessonId: l.id, recall: true,
    instruction: "Dari ingatan: tulis kalimat Inggrisnya",
  });
  const nKalimat = evaluasi ? 2 : 1;
  let kalimatMasuk = 0;
  for (const { x, l } of kalimat) {
    if (kalimatMasuk >= nKalimat) break;
    if (!ambil(x.en)) continue;
    out.push(kalimatIngatan(x, l));
    kalimatMasuk++;
  }
  if (evaluasi) {
    // Dengar (r51): kalimat tahap ini diucapkan, pilih artinya.
    // Pengecoh hanya kalimat tahap yang sama, bukan level lain.
    let dengarMasuk = 0;
    for (const { x, l } of kalimat) {
      if (dengarMasuk >= 2) break;
      if (!ambil(x.en)) continue;
      out.push({
        id: `t${out.length}`, type: "listening", tag: "ujian-dengar",
        lessonId: l.id, recall: true,
        instruction: "Dengarkan suaranya, lalu pilih artinya",
        ajar: `Ketuk tombol biru besar untuk dengar kalimatnya, boleh berkali-kali. Kalau tidak bunyi, putar lagi atau Lewati; tulisan tidak ditampilkan di ujian.`,
        prompt: "", sub: "Tekan tombol suara untuk mendengar",
        answer: x.id,
        options: optionsFor(x.id, kalimat.map((k) => k.x.id), rand),
        speakText: x.en, speakRate: cefrRate(l.unit.cefr),
        explain: `Yang kamu dengar: "${x.en}" artinya "${x.id}".`,
        mistakeEn: x.en, mistakeId: x.id,
      });
      dengarMasuk++;
    }
    // Baca (r51): teks bacaan pelajaran tahap ini bila ada; bila
    // tidak cukup, kalimat tahap ini dibaca lalu dipilih artinya.
    let bacaMasuk = 0;
    for (const l of shuffle(lessons, rand)) {
      if (bacaMasuk >= 2) break;
      const ex = readingExerciseFor(l, rand, `t${out.length}`);
      if (!ex || !ex.mistakeEn || !ambil(ex.mistakeEn)) continue;
      out.push({
        ...ex, tag: "ujian-baca", lessonId: l.id, recall: true,
        ajar: `Baca teks dari pelajaran "${l.title}" pelan-pelan, jawabannya ada di dalam teks. Tidak perlu paham semua kata.`,
      });
      bacaMasuk++;
    }
    for (const { x, l } of kalimat) {
      if (bacaMasuk >= 2) break;
      if (!ambil(x.en)) continue;
      out.push({
        id: `t${out.length}`, type: "reading", tag: "ujian-baca",
        lessonId: l.id, recall: true,
        instruction: "Baca kalimatnya, lalu pilih artinya",
        ajar: `Baca kalimat bahasa Inggris dari pelajaran "${l.title}" pelan-pelan, lalu pilih artinya. Ini materi yang sudah kamu pelajari di tahap ini.`,
        prompt: "Apa arti kalimat ini?",
        sub: x.en,
        answer: x.id,
        options: optionsFor(x.id, kalimat.map((k) => k.x.id), rand),
        speakText: x.en, speakRate: cefrRate(l.unit.cefr),
        explain: `"${x.en}" artinya "${x.id}".`,
        mistakeEn: x.en, mistakeId: x.id,
      });
      bacaMasuk++;
    }
  }
  // Penutup selalu bicara dari ingatan: yang diuji kemampuan bicara,
  // bukan cuma jari. Ujian Tahap dua kalimat, ulangan satu.
  const nBicara = evaluasi ? 2 : 1;
  let bicaraMasuk = 0;
  for (const { x, l } of kalimat) {
    if (bicaraMasuk >= nBicara) break;
    if (!ambil(x.en)) continue;
    out.push({
      id: `t${out.length}`, type: "speaking", lessonId: l.id, recall: true,
      instruction: "Ucapkan dalam bahasa Inggris, dari ingatanmu",
      ajar: `Kalimat dari pelajaran "${l.title}" yang sudah kamu pelajari. ${petunjukKalimat(x.en)} Kalau lupa, pakai tombol Bantuan — nanti dijadwalkan diulang lagi, bukan dihukum.`,
      prompt: x.id, sub: "Artinya tertulis di atas. Ucapkan bahasa Inggrisnya.",
      answer: x.en, speakText: x.en, speakRate: cefrRate(l.unit.cefr),
      explain: `"${x.en}" artinya "${x.id}".`,
      mistakeEn: x.en, mistakeId: x.id,
    });
    bicaraMasuk++;
  }
  // Rentang tanpa rumus cukup tetap diisi sampai jumlahnya pas
  // dengan kalimat ingatan lain.
  const target = evaluasi ? 14 : 8;
  for (const { x, l } of kalimat) {
    if (out.length >= target) break;
    if (!ambil(x.en)) continue;
    out.splice(Math.max(0, out.length - bicaraMasuk), 0, kalimatIngatan(x, l));
  }
  const hasil = out.slice(0, target).map((ex, i) => ({ ...ex, id: `t${i}` }));
  // r80 temuan vision r79: Ulangan terasa menguji tanpa mengajar
  // (How much/Where satu vs jamak langsung ditanya). Soal pertama
  // Ulangan Gugus sekarang diawali ringkasan pola gugus ini —
  // pelajari dulu, baru jawab. Ujian Tahap tetap ujian sungguhan
  // tanpa ringkasan (pengantarnya sudah menjelaskan aturan main).
  if (!evaluasi && hasil[0]) {
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ").trim();
    const kunci = norm(hasil[0].mistakeEn ?? hasil[0].answer);
    const pola = RUMUS
      .filter((r) => lessons.some((l) => l.id === r.lessonId))
      .map((r) => `${r.judul}: ${r.pola.split("·").map((x) => x.trim())
        .filter((segmen) => kunci.split(" ").length < 3
          || !norm(segmen).includes(kunci))
        .join(" · ")}`)
      .slice(0, 5)
      // r81 temuan vision r80: ringkasan Ulangan dulu satu dinding
      // teks "·" panjang. Sekarang satu pola per baris (ajar
      // ditampilkan whitespace-pre-line), tetap tanpa kalimat
      // jawaban soal pertama.
      .join("\n• ");
    if (pola) {
      hasil[0] = {
        ...hasil[0],
        ajar: `Pelajari dulu · ringkasan sebelum Ulangan:\n• ${pola}.\n`
          + `Satu benda/tempat memakai is, banyak memakai are.\n`
          + `${hasil[0].ajar ?? ""}`,
      };
    }
  }
  return hasil;
}

/**
 * Kata Paling Sering (r34): kata Bank Kata selevel yang BELUM diajarkan
 * kosakata 81 pelajaran inti. Urutannya deterministik (seed level),
 * tiap checkpoint kata mengambil 8 kata berikutnya, jadi tidak ada
 * kata yang diajarkan dua kali dan urutannya sama di Muse/website.
 */
export const KATA_PER_CHECKPOINT = 8;

export function kataFrekuensiWords(cp: TeacherCheckpoint): BankWord[] {
  // Kata Paling Sering (r35): gelombang frekuensi diajarkan berurutan
  // dari kata paling berguna, 8 kata per checkpoint, tanpa acak.
  if (cp.freqIndex !== undefined) {
    return FREQ_BANK_WORDS.slice(
      cp.freqIndex * KATA_PER_CHECKPOINT,
      (cp.freqIndex + 1) * KATA_PER_CHECKPOINT);
  }
  const level = cp.level ?? "A1";
  // r62: kata cuaca/waktu kini diajarkan di pelajaran inti Tahap 1,
  // tetapi kolam sesi kata lama tidak boleh bergeser (cerita dan
  // progres lama harus tetap pas), jadi kata-kata itu tetap di kolam.
  const diajarkanLebihDulu = new Set([
    "rain", "sun", "cloud", "wind", "hot", "cold", "evening",
    "o'clock", "half past", "minute", "clock",
  ]);
  const coreVocab = new Set(
    CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase()))
      .filter((w) => !diajarkanLebihDulu.has(w)));
  const seen = new Set<string>();
  const pool = BANK_WORDS.filter((w) => {
    const key = w.en.toLowerCase();
    // Kolam r34 tidak memasukkan gelombang r35: pilihan kata
    // checkpoint lama tidak berubah, progres/SRS lama tetap pas.
    if (w.themeId === FREQ_THEME_ID) return false;
    if (w.level !== level || coreVocab.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const urut = shuffle(pool, rng(`kata-frekuensi-${level}`));
  const siblings = TEACHER_CHECKPOINTS.filter(
    (c) => c.kind === "kata" && c.level === level);
  const idx = Math.max(0, siblings.findIndex((c) => c.id === cp.id));
  return urut.slice(
    idx * KATA_PER_CHECKPOINT, (idx + 1) * KATA_PER_CHECKPOINT);
}

/**
 * Sesi kata dalam cerita (r40): 8 kata baru tidak lagi diajarkan
 * sebagai daftar hafalan (dengar kata lepas -> pilih arti -> tulis/
 * ucapkan kata lepas). Alurnya satu cerita pendek yang memakai
 * kedelapan kata itu:
 * 1 baca ceritanya (kata baru hidup di dalam kalimat, ada artinya)
 * 2 dengar-tirukan kalimat cerita (shadowing, mulut bergerak)
 * 3 tulis tiap kata dari ingatan sebagai isian kalimat cerita
 * 4 ucapkan kalimat cerita dari ingatan (petunjuk Indonesia saja)
 * 5 pakai kata dalam percakapan (pilih balasan yang tepat)
 * 6 susun kalimat baru yang memakai kata itu (menulis)
 * Sesudah sesi, tiap kata masuk SRS (8 jam, 2, 4, 7, 14, 30, 90
 * hari) dan review-nya berganti bentuk: isian kalimat, ucapkan
 * kalimat, balas percakapan, baca konteks, susun kalimat.
 * Cerita dimuat lazy dari vocabstories.ts oleh App; tanpa cerita
 * (jalan terakhir) kalimat contoh kata digabung berpasangan supaya
 * sesi tidak pernah rusak.
 */
export function kataFrekuensiExercises(
  cp: TeacherCheckpoint, story?: VocabStory,
  pool?: Record<string, VocabStory>,
): Exercise[] {
  const words = kataFrekuensiWords(cp);
  const rand = rng(freshSeed(cp.id));
  const level = cp.level ?? words[0]?.level ?? "A1";
  const rate = cefrRate(level);
  const cerita: VocabStory = story ?? {
    title: cp.title,
    titleId: cp.title,
    sentences: [0, 1, 2, 3].map((i) => {
      const a = words[i * 2] as BankWord;
      const b = words[i * 2 + 1] as BankWord;
      return [`${a.example} ${b.example}`, `${a.exampleId} ${b.exampleId}`] as [string, string];
    }),
    question: "Kata baru apa yang kamu temui di cerita ini?",
    options: [
      words.map((w) => w.en).join(", "),
      "Tidak ada kata baru",
      "Hanya satu kata",
    ],
    answer: words.map((w) => w.en).join(", "),
    why: "Kedelapan kata itu hidup di dalam kalimat ceritanya.",
    conversation: {
      line: "What did you learn today?",
      answer: `I learned the word "${words[0]?.en}".`,
      wrong: ["I learned nothing.", "Yesterday is tomorrow."],
      why: "Ceritakan kata yang baru kamu pelajari.",
    },
    writing: [
      (words[0]?.example ?? "").replace(/[.!?]+$/, ""),
      (words[0]?.exampleId ?? "").replace(/[.!?]+$/, ""),
    ],
  };
  const gloss = words.map((w) => `${w.en} = ${w.id}`).join(" · ");
  // r63 gerbang kata belum diajarkan: kata lain yang hidup di kalimat
  // cerita (frog, grass, sky, fire, coin, midnight...) diberi artinya
  // di awal sesi, sebelum kata itu ikut diuji di soal berikutnya.
  // Terjemahan kalimat utuh TIDAK ditampilkan, jadi jawaban soal
  // membaca tidak bocor.
  const artiKata = new Map<string, string>();
  for (const w of BANK_WORDS) artiKata.set(w.en.toLowerCase(), w.id);
  for (const l of ALL_LESSONS) {
    for (const w of l.vocab) {
      if (!artiKata.has(w.en.toLowerCase())) artiKata.set(w.en.toLowerCase(), w.id);
    }
  }
  // r69 temuan vision berulang: gloss "for = selama" menyesatkan
  // di cerita yang for-nya berarti untuk. Akar masalahnya: gloss
  // kata lain diambil first-wins dari bank/pelajaran, jadi kata
  // fungsi dan kata banyak-arti tampil satu arti saja yang bisa
  // salah konteks (change = kembalian, left = kiri, close =
  // menutup). Perbaikannya bukan tambal satu kata: peta gloss
  // aman terkurasi ini menimpa semua kata fungsi/banyak-arti
  // yang muncul di gloss cerita, sesudah bank dan pelajaran.
  const GLOSS_AMAN: Record<string, string> = {
    for: "untuk (selama, kalau lama waktu)",
    since: "sejak / karena",
    just: "baru saja / hanya",
    change: "berubah / perubahan / kembalian",
    left: "kiri / pergi (lampau)",
    right: "kanan / benar",
    free: "gratis / bebas / kosong",
    close: "menutup / dekat",
    charge: "mengisi daya / biaya / menagih",
    bill: "tagihan / bon",
    fall: "jatuh / musim gugur",
    spring: "musim semi / mata air",
    train: "kereta / melatih",
    park: "taman / parkir",
    light: "cahaya / ringan",
    fine: "baik-baik saja / denda",
    mean: "berarti / maksud",
    present: "sekarang / hadir / hadiah",
    record: "catatan / merekam",
    note: "catatan / memperhatikan",
    point: "titik / poin / maksud",
    case: "kasus / wadah",
    matter: "masalah / hal penting",
    mind: "pikiran / keberatan",
    bank: "bank / tepi sungai",
    kind: "jenis / baik hati",
    last: "terakhir / lalu / bertahan",
    hard: "keras / sulit / giat",
    well: "dengan baik / sumur",
    still: "masih / tetap",
    even: "bahkan / rata",
    only: "hanya / satu-satunya",
    too: "juga / terlalu",
    as: "sebagai / seperti / saat",
    so: "jadi / sehingga / sangat",
    by: "oleh / dengan / dekat / sebelum",
    with: "dengan / bersama",
    about: "tentang / kira-kira",
    over: "di atas / lebih dari / selesai",
    under: "di bawah / kurang dari",
    through: "melalui / lewat / sampai selesai",
    during: "selama / pada saat",
    until: "sampai (waktu)",
    any: "apa pun / ada / mana pun",
    some: "beberapa / sebagian",
    each: "masing-masing / tiap",
    both: "kedua-duanya",
    either: "salah satu dari dua / juga (tidak)",
    neither: "tidak satu pun dari dua",
    whether: "apakah",
    unless: "kecuali kalau",
    per: "per / tiap",
    off: "lepas / mati / libur",
    out: "keluar / di luar",
    up: "ke atas / naik",
    down: "ke bawah / turun",
    away: "pergi / jauh",
    back: "kembali / punggung / belakang",
    together: "bersama",
    alone: "sendiri / sendirian",
    again: "lagi",
    ever: "pernah / selalu",
    far: "jauh",
    near: "dekat / hampir",
    will: "akan",
    can: "bisa / kaleng",
    may: "boleh / mungkin",
    must: "harus",
    should: "sebaiknya",
    would: "akan (pengandaian) / mau",
    could: "bisa (lampau/sopan)",
    work: "bekerja / pekerjaan",
    play: "bermain / drama",
    watch: "menonton / jam tangan",
    look: "melihat / tampak",
    sound: "bunyi / terdengar",
    feel: "merasa / meraba",
    keep: "menyimpan / tetap / menjaga",
    get: "mendapat / menjadi / tiba",
    make: "membuat / menghasilkan",
    take: "mengambil / membawa / perlu waktu",
    come: "datang",
    go: "pergi",
    see: "melihat / mengerti",
    know: "tahu / kenal",
    think: "berpikir / menurut / rasa",
    want: "ingin / mau",
    need: "butuh / perlu",
    like: "suka / seperti",
    love: "cinta / sayang / sangat suka",
    live: "tinggal / hidup",
    stay: "tinggal / menginap / tetap",
    leave: "berangkat / meninggalkan / cuti",
    turn: "berbelok / giliran / berubah jadi",
    move: "pindah / bergerak",
    try: "mencoba / berusaha",
    ask: "bertanya / meminta",
    tell: "memberi tahu / bercerita",
    show: "menunjukkan / pertunjukan",
    call: "menelepon / panggilan / memanggil",
    help: "membantu / bantuan",
    start: "mulai / awal",
    begin: "mulai",
    finish: "selesai / menyelesaikan",
    open: "membuka / terbuka",
    stop: "berhenti / menghentikan / halte",
    wait: "menunggu",
    hope: "berharap / harapan",
    wish: "berharap / keinginan",
    seem: "tampak / sepertinya",
    become: "menjadi",
    grow: "tumbuh / menanam",
    stand: "berdiri / tahan",
    sit: "duduk",
    run: "berlari / menjalankan",
    walk: "berjalan kaki / jalan-jalan",
    speak: "berbicara",
    talk: "berbicara / mengobrol",
    read: "membaca",
    write: "menulis",
    listen: "mendengarkan",
    hear: "mendengar / kabar",
    eat: "makan",
    drink: "minum / minuman",
    sleep: "tidur",
    wake: "bangun (dari tidur)",
    buy: "membeli",
    sell: "menjual",
    pay: "membayar / gaji",
    send: "mengirim",
    bring: "membawa (ke sini)",
    carry: "membawa",
    put: "meletakkan / menaruh",
    set: "mengatur / seperangkat",
    let: "membiarkan / ayo",
    allow: "mengizinkan",
    follow: "mengikuti",
    lead: "memimpin / mengarah / timah",
    meet: "bertemu / memenuhi",
    visit: "mengunjungi / kunjungan",
    join: "bergabung / ikut",
    reach: "mencapai / tiba / meraih",
    pass: "melewati / lulus / oper",
    cross: "menyeberang / salib / marah",
    enter: "masuk ke",
    return: "kembali / mengembalikan",
    arrive: "tiba / sampai",
    travel: "bepergian / perjalanan",
    drive: "mengemudi / dorongan",
    ride: "mengendarai / naik / tumpangan",
    fly: "terbang / lalat",
    swim: "berenang",
    sing: "bernyanyi",
    dance: "menari / tarian",
    laugh: "tertawa / tawa",
    cry: "menangis / berteriak",
    smile: "tersenyum / senyum",
    worry: "khawatir / kekhawatiran",
    remember: "mengingat / ingat",
    forget: "lupa",
    understand: "mengerti / paham",
    believe: "percaya",
    decide: "memutuskan",
    choose: "memilih",
    learn: "belajar / mempelajari",
    teach: "mengajar",
    study: "belajar / penelitian",
    practice: "berlatih / latihan",
    exercise: "olahraga / latihan",
    rest: "istirahat / sisanya",
    relax: "bersantai",
    enjoy: "menikmati / senang",
    prefer: "lebih suka",
    agree: "setuju",
    argue: "bertengkar / berdebat / berargumen",
    promise: "janji / berjanji",
    invite: "mengundang",
    thank: "berterima kasih",
    welcome: "selamat datang / menyambut",
    sorry: "maaf / menyesal",
    please: "tolong / silakan",
    hello: "halo",
    goodbye: "selamat tinggal / sampai jumpa",
    yes: "ya",
    okay: "oke / baik-baik saja",
    maybe: "mungkin",
    perhaps: "mungkin",
    probably: "kemungkinan besar",
    certainly: "tentu saja",
    sure: "yakin / tentu",
    true: "benar / nyata",
    real: "nyata / sungguhan",
    whole: "seluruh / utuh",
    full: "penuh / kenyang",
    empty: "kosong",
    ready: "siap",
    busy: "sibuk (kata sifat)",
    early: "awal / pagi-pagi",
    late: "terlambat / akhir",
    young: "muda",
    old: "tua / lama",
    new: "baru",
    big: "besar",
    small: "kecil",
    long: "panjang / lama / rindu",
    short: "pendek / singkat",
    high: "tinggi",
    low: "rendah",
    hot: "panas",
    cold: "dingin",
    warm: "hangat",
    cool: "sejuk / keren",
    wet: "basah",
    dry: "kering",
    clean: "bersih / membersihkan",
    dirty: "kotor",
    easy: "mudah",
    difficult: "sulit",
    simple: "sederhana / mudah",
    important: "penting",
    different: "berbeda",
    same: "sama",
    other: "lain / yang lain",
    another: "satu lagi / yang lain",
    first: "pertama / tanggal satu",
    next: "berikutnya / selanjutnya",
    more: "lebih banyak / lagi",
    most: "paling / kebanyakan",
    less: "lebih sedikit",
    least: "paling sedikit",
    many: "banyak (bisa dihitung)",
    much: "banyak (tidak dihitung)",
    part: "bagian / peran",
    sort: "jenis / memilah",
    type: "jenis / mengetik",
    way: "jalan / cara",
    thing: "benda / hal",
    place: "tempat / meletakkan",
    time: "waktu / jam / kali",
    day: "hari",
    night: "malam",
    morning: "pagi",
    evening: "sore / petang",
    week: "minggu (7 hari)",
    month: "bulan (waktu)",
    year: "tahun",
    today: "hari ini",
    tomorrow: "besok",
    yesterday: "kemarin",
    always: "selalu",
    never: "tidak pernah",
    often: "sering",
    sometimes: "kadang-kadang",
    usually: "biasanya",
    really: "sungguh / sangat",
    quite: "cukup / lumayan",
    rather: "agak / lebih suka",
    almost: "hampir",
    nearly: "hampir",
    hardly: "hampir tidak",
    // r76: kata cerita yang ikut diuji tetapi dulu tidak tergloss
    // (depends di cerita Proud Neighbour tidak ada artinya).
    depends: "tergantung",
    depend: "tergantung / bergantung",
    proud: "bangga",
    quickly: "dengan cepat",
    medicine: "obat",
    furniture: "perabot",
    weather: "cuaca",
    neighbour: "tetangga",
    interview: "wawancara",
    son: "anak laki-laki",
    daughter: "anak perempuan",
    husband: "suami",
    wife: "istri",
    married: "sudah menikah",
    party: "pesta",
    lend: "meminjamkan",
    borrow: "meminjam",
    rice: "nasi / beras",
    sun: "matahari",
  };
  for (const [kata, arti] of Object.entries(GLOSS_AMAN)) {
    artiKata.set(kata, arti);
  }
  const targetSet = new Set(words.map((w) => w.en.toLowerCase()));
  // r77 temuan vision r76: panel ajar A2-8 berisi 15 baris karena
  // subkata frasa target ikut tampil sendiri (proud di samping
  // feel proud, recover + quickly di samping recover quickly,
  // win, interview). Kata yang sudah hidup di dalam frasa target
  // tidak diulang sebagai baris terpisah di panel/gloss/judul.
  const targetTokens = new Set(
    words.flatMap((w) => tokenInggris(w.en)));
  // r76: kata lain cerita sebagai pasangan terstruktur (untuk panel
  // ajar terbuka). Yang sudah diajarkan pelajaran inti sebelum
  // titik ini tidak diulang di panel, jadi kata yang benar-benar
  // baru (depends di Proud Neighbour) tidak terpotong batas daftar
  // oleh kata lama (can, feel, tomorrow...).
  const atCoreAwal = CORE_PATH_IDS.indexOf(cp.atLessonId);
  const sudahDiajarkan = atCoreAwal >= 0
    ? taughtTokensUpToCore(atCoreAwal) : new Set<string>();
  const kataLainPasangan = [...new Set(
    cerita.sentences.flatMap(([en]) => tokenInggris(en)),
  )].filter((t) => !targetSet.has(t) && !targetTokens.has(t)
    && artiKata.has(t)
    && !sudahDiajarkan.has(t)
    && !KATA_FUNGSI_DIAJARKAN.includes(t) && !NAMA_DIAJARKAN.includes(t))
    .slice(0, 6)
    .map((t) => ({ en: t, id: artiKata.get(t) as string }));
  // r60 A2 + r68: pengecoh cerita di semua tahap hanya memakai kata
  // yang sudah diajarkan sebelum checkpoint ini atau yang muncul di
  // cerita yang baru dibaca di awal sesi yang sama.
  const atCore = CORE_PATH_IDS.indexOf(cp.atLessonId);
  const taughtCerita = new Set<string>();
  if (atCore >= 0) {
    for (const w of taughtTokensUpToCore(atCore)) taughtCerita.add(w);
    for (const [en] of cerita.sentences) tambahKataDiajarkan(taughtCerita, en);
    for (const w of words) tambahKataDiajarkan(taughtCerita, w.en);
    tambahKataDiajarkan(taughtCerita, cerita.conversation.line);
    tambahKataDiajarkan(taughtCerita, cerita.conversation.answer);
    tambahKataDiajarkan(taughtCerita, cerita.question);
  }
  // r77 temuan vision r76: pengecoh bacaan salah kategori di
  // 87 dari 320 cerita. Akarnya filter kata-Inggris-belum-
  // diajarkan ikut membuang pilihan bacaan berbahasa Indonesia
  // lalu menggantinya kalimat Inggris pelajaran lain, jadi kunci
  // ketebak dari bahasanya saja. Pertanyaan bacaan cerita selalu
  // Indonesia dan pilihannya ditulis sekategori sebahasa, jadi
  // pilihan authored dipertahankan utuh (hanya urutannya diacak).
  const pairWords = (i: number): BankWord[] =>
    words.filter((w) => textContainsWord(cerita.sentences[i]?.[0] ?? "", w.en));
  const firstWord = (i: number): BankWord =>
    pairWords(i)[0] ?? (words[i * 2] as BankWord);
  // r79: bingkai tokoh + kejadian. Cerita authored baru menyebutnya
  // eksplisit; cerita lama diturunkan dari nama yang benar-benar ada
  // di kalimatnya dan kalimat Indonesia pertamanya, bukan karangan.
  const namaCerita = ["Bu Ani", "Sari", "Rian", "Dodi", "Budi", "Andi",
    "Dewi", "Emma", "Nara", "Qori", "Rina", "Maya", "Raka", "Sinta",
    "Dimas", "Ana"];
  const teksCerita = cerita.sentences.map(([en]) => en).join(" ");
  // r83 temuan vision r82 (placeholder Tokoh): 294 dari 320 cerita
  // dulu menampilkan placeholder tokoh generik. Cerita tanpa nama tokoh
  // kini jujur menyebut fokusnya dari judul Indonesianya sendiri,
  // dan kejadiannya alur awal -> akhir, bukan kalimat pertama saja.
  // r100: judul Indonesia/tokoh fallback kadang memuat seluruh
  // kata kunci jawaban (judul "Jejak Digital" untuk soal "Apa
  // yang mengikuti catatan masa sewa?" -> "Jejak digital").
  // Teks bingkai yang bocor seperti itu tidak ditampilkan
  // sebelum menjawab; judul Inggrisnya tetap tampil sebagai ajar.
  // r101 P0 Cerita bocor (audit vision r100): syarat "seluruh
  // kata kunci" menyisakan 38 dari 320 cerita bocor sebagian —
  // judul "Sari Membeli Komputer" untuk soal "Apa yang dibeli
  // Sari?" (jawaban "Komputer kecil") sudah menjawab separuhnya.
  // Sekarang SATU kata kunci jawaban yang belum disebut
  // pertanyaannya saja cukup menyembunyikan judul/tokoh itu.
  const pertanyaanLower = cerita.question.toLowerCase();
  const kataKunciJawaban = cerita.answer.toLowerCase()
    .split(/[^a-zà-ÿ]+/)
    .filter((w) => w.length > 3 && !pertanyaanLower.includes(w));
  const memuatKunci = (teks: string): boolean => kataKunciJawaban
    .some((w) => teks.toLowerCase().includes(w));
  const judulIdTampil = memuatKunci(cerita.titleId) ? "" : cerita.titleId;
  const tokohMentah = cerita.tokoh
    || namaCerita.filter((nama) => teksCerita.includes(nama)).join(" dan ")
    || judulIdTampil;
  const tokohCerita = tokohMentah && !memuatKunci(tokohMentah)
    ? tokohMentah : "Fokus teks ini";
  const awalCerita = cerita.sentences[0]?.[1] ?? cerita.titleId;
  const akhirCerita = cerita.sentences[cerita.sentences.length - 1]?.[1];
  const ringkasanKejadian = cerita.kejadian
    ?? (akhirCerita && akhirCerita !== awalCerita
      ? `${awalCerita} Di akhir: ${akhirCerita}`
      : awalCerita);
  // r100 P0 Cerita bocor (audit vision r98): ringkasan kejadian
  // bahasa Indonesia dulu tampil SEBELUM pertanyaan dijawab, dan
  // di 120 dari 320 cerita ringkasan itu memuat seluruh kata
  // kunci jawabannya (mis. "Sari bisa bayar sekarang untuk
  // komputer kecil" untuk soal "Apa yang dibeli Sari?") — soal
  // bacaan terjawab tanpa membaca cerita Inggrisnya. Sekarang
  // sebelum menjawab hanya panduan cara membaca; ringkasannya
  // pindah ke pembahasan sesudah menjawab (explain di bawah).
  const kejadianCerita =
    "Baca teksnya dari awal sampai akhir pelan-pelan, "
    + "lalu pilih jawaban yang sesuai.";

  const baca: Exercise = {
    id: "k-baca", type: "reading", tag: "vocab-story",
    lessonId: cp.atLessonId, cefr: level,
    // r68 ajar dulu judul dan kata: judul Inggris tidak lagi tampil
    // tanpa arti, dan instruksi menyebut urutan kerjanya jelas.
    instruction: judulIdTampil
      ? `Baca ceritanya, lalu jawab pertanyaannya: "${cerita.title}" (${judulIdTampil})`
      : `Baca ceritanya, lalu jawab pertanyaannya: "${cerita.title}"`,
    // r77: arti kata tampil SATU kali di panel "Pelajari dulu"
    // terbuka di layar ini; teks ajar tidak mengulang daftar yang
    // sama (dulu 15 baris panel + daftar gloss yang sama persis).
    ajar: `${judulIdTampil
      ? `Judulnya "${cerita.title}" artinya "${judulIdTampil}". `
      : `Judulnya "${cerita.title}". `}Kata barunya ada di panel "Pelajari dulu" di layar ini, lalu hidup di dalam ceritanya. Baca pelan-pelan, boleh ketuk "Dengarkan teks", lalu pilih jawaban pertanyaan di bawah cerita. Sesudah ini kata yang sama kamu tulis dan ucapkan.`,
    // r76 ajar dulu sungguhan: kedelapan kata baru + kata lain
    // cerita + kata judul tampil terbuka di layar ini juga,
    // sebelum pertanyaan pertama dijawab — bukan di balik ketukan.
    ajarKata: [
      ...words.map((w) => ({ en: w.en, id: w.id })),
      ...kataLainPasangan,
      ...tokenInggris(cerita.title)
        .filter((t) => !targetSet.has(t) && !targetTokens.has(t)
          && !kataLainPasangan.some((k) => k.en === t) && artiKata.has(t))
        .map((t) => ({ en: t, id: artiKata.get(t) as string })),
    ],
    prompt: cerita.question,
    sub: cerita.sentences.map(([en]) => en).join(" "),
    cerita: {
      title: cerita.title, titleId: judulIdTampil,
      tokoh: tokohCerita, kejadian: kejadianCerita,
    },
    answer: cerita.answer,
    options: shuffle([...cerita.options], rand),
    speakText: cerita.sentences.map(([en]) => en).join(" "),
    speakRate: rate,
    explain: `${cerita.why} Ringkasan kejadiannya: ${ringkasanKejadian} Kata barunya: ${gloss}.`,
    mistakeEn: words[0]?.en, mistakeId: words[0]?.id,
  };

  const tirukan: Exercise[] = cerita.sentences.map(([en, id], i) => {
    const pair = pairWords(i);
    const w = firstWord(i);
    return {
      id: `k-tiru-${i}`, type: "speaking" as const, tag: "vocab-shadow",
      lessonId: cp.atLessonId, cefr: level,
      instruction: "Dengar kalimat ceritanya, lalu tirukan keras-keras",
      ajar: `Ketuk "Dengarkan contoh", tirukan keras-keras, baru ketuk mikrofon. Kata baru di kalimat ini: ${pair.map((x) => `${x.en} = ${x.id}`).join(" · ")}.`,
      prompt: en, sub: id,
      answer: en.replace(/[.!?]+$/, ""),
      speakText: en, speakRate: rate,
      explain: `"${en}" artinya "${id}".`,
      mistakeEn: w.en, mistakeId: w.id,
    };
  });

  const tulis: Exercise[] = words.map((w) => {
    const sent = cerita.sentences.find(([en]) => textContainsWord(en, w.en))
      ?? [w.example, w.exampleId] as [string, string];
    const konteksAsing = taughtCerita.size > 0
      && unknownEnglishTokens(sent[0], taughtCerita, [w.en]).length > 0;
    const bunyi = pronounceGuide(w.en);
    const caraBaca = bunyi.toLowerCase() === w.en.toLowerCase()
      ? "" : ` Dibaca: ${bunyi}.`;
    // r76: kata baru LAIN yang hidup di kalimat soal ini (mis.
    // feel proud di soal neighbour) digloss di petunjuknya juga,
    // jadi tidak ada kata soal yang belum diajarkan — tanpa
    // membocorkan kata yang hilang itu sendiri.
    const kataLainKalimat = words
      .filter((x) => x.en !== w.en && textContainsWord(sent[0], x.en))
      .map((x) => `${x.en} = ${x.id}`)
      .join(" · ");
    const glossKalimat = kataLainKalimat
      ? ` Kata lain di kalimat ini: ${kataLainKalimat}.` : "";
    return {
      id: `k-tulis-${w.en}`, type: "typing" as const, tag: "vocab-write",
      lessonId: cp.atLessonId, cefr: level, recall: true,
      instruction: "Sekarang coba sendiri: tulis kata yang hilang di kalimat cerita",
      // r100: panduan bunyi (mis. "Dibaca: pei nau" untuk pay now)
      // tidak lagi tampil di petunjuk soal ingatan — itu mengeja
      // bunyi jawabannya sebelum dijawab. Panduan bunyi tetap ada
      // di pembahasan sesudah menjawab (explain di bawah).
      ajar: (w.id.toLowerCase() === wordFormInSentence(sent[0], w.en)
        ? `Kata yang hilang bunyinya mirip bahasa Indonesia. Ingat kalimat ceritanya, lalu tulis ejaan Inggrisnya. ${petunjukKata(w.en)} Kalau lupa, pakai tombol Bantuan — nanti dijadwalkan diulang lagi, bukan dihukum.`
        : `Kata yang hilang artinya "${w.id}". Ingat kalimat ceritanya, lalu tulis kata Inggrisnya. ${petunjukKata(w.en)} Kalau lupa, pakai tombol Bantuan — nanti dijadwalkan diulang lagi, bukan dihukum.`)
        + glossKalimat,
      prompt: konteksAsing
        ? `${garisKosongUntuk(w.en)} (${w.id})`
        : `${blankWordInSentence(sent[0], w.en)} (${sent[1]})`,
      answer: konteksAsing ? w.en : wordFormInSentence(sent[0], w.en),
      speakText: konteksAsing ? w.en : sent[0], speakRate: rate,
      explain: `"${w.en}" artinya "${w.id}".${caraBaca} Kalimat lengkap: "${sent[0]}" (${sent[1]})${w.v2 ? ` Bentuknya: ${w.en} (sekarang) → ${w.v2} (kemarin) → ${w.v3} (sudah/pernah).` : ""}`,
      mistakeEn: w.en, mistakeId: w.id,
    };
  });

  const ucapkan: Exercise[] = cerita.sentences.map(([en, id], i) => {
    const w = firstWord(i);
    return {
      id: `k-ucap-${i}`, type: "speaking" as const, tag: "vocab-speak",
      lessonId: cp.atLessonId, cefr: level, recall: true,
      instruction: "Sekarang coba sendiri: ucapkan kalimat ceritanya dalam bahasa Inggris",
      ajar: `Kalimat cerita yang barusan kamu baca, tirukan, dan tulis, sekarang ucapkan sendiri. ${petunjukKalimat(en)} Kalau lupa, pakai tombol Bantuan.`,
      prompt: id,
      sub: "Artinya tertulis di atas. Ucapkan kalimat bahasa Inggrisnya.",
      answer: en.replace(/[.!?]+$/, ""),
      speakText: en, speakRate: rate,
      explain: `"${en}" artinya "${id}".`,
      mistakeEn: w.en, mistakeId: w.id,
    };
  });

  const convWord = words.find((w) =>
    textContainsWord(cerita.conversation.answer, w.en)) ?? (words[0] as BankWord);
  // r68 pengecoh jelas selevel: pengecoh lama banyak yang absurd
  // ("Only last night is tired.", "The client is employment.") —
  // kalimat rusak tidak mengajar apa-apa dan jawaban benar jadi
  // ketebak dari bentuknya saja.
  // r74 temuan vision r73: kalimat cerita sebagai pengecoh juga
  // beda kategori (pernyataan cerita vs balasan dialog), jadi
  // jawaban benar tetap ketebak dari polanya. Pengecoh sekarang
  // balasan dialog sungguhan dari cerita lain sekelompok level:
  // sebahasa, sekategori, gramatikal, panjang mirip, dan kata-
  // katanya sudah diajarkan. Tanpa kolam cerita (tes/jalan
  // terakhir) kalimat cerita tetap jadi cadangan.
  const grupCerita = cp.id.replace(/-\d+$/, "");
  const kataJawaban = cerita.conversation.answer.split(/\s+/).length;
  // r76 temuan vision: pengecoh balasan beda fungsi (jawaban tempat
  // "Near the health clinic..." untuk "How do you feel today?")
  // membuat kunci ketebak dari kategorinya saja. Pengecoh sekarang
  // hanya balasan dari pertanyaan SEFUNGSI: kabar/perasaan, tempat,
  // waktu, orang, alasan, ya-tidak, atau apa.
  const fungsiTanya = (line: string): string => {
    // r80: "Excuse me, where is the library?" adalah pertanyaan
    // tempat, bukan fungsi apa — awalan sopan dibuang dulu.
    const t = line.trim().toLowerCase()
      .replace(/^(excuse me|please|hello|hi)[,!]?\s+/, "");
    if (/^how (do you feel|are you|is it going)/.test(t)) return "kabar";
    if (/^where\b/.test(t)) return "tempat";
    if (/^when\b/.test(t)) return "waktu";
    if (/^who\b/.test(t)) return "orang";
    if (/^why\b/.test(t)) return "alasan";
    if (/^(do|does|did|can|could|are|is|was|were|have|has|will|would)\b/.test(t)) return "ya-tidak";
    if (/^how\b/.test(t)) return "cara";
    // r80: tawaran pilihan ("Tea or coffee?") dijawab pilihan
    // minuman/makanan, bukan nama benda acak.
    if (/\bor\b/.test(t) && t.endsWith("?")) return "pilihan";
    // r80 temuan vision r79: pernyataan kebutuhan ("I need more
    // practice.") dulu jatuh ke fungsi apa dan pengecohnya "A
    // book." — beda kategori, kunci ketebak. Pernyataan dijawab
    // saran/tanggapan, bukan nama benda.
    if (/^(i|we|she|he|they) (need|want|feel|like|love|miss|hope)\b/.test(t)) {
      return "tanggapan";
    }
    // r84 temuan vision r83 (cerita nonsense cat/plane): pernyataan
    // keluhan/keadaan ("My foot hurts.") dulu jatuh ke fungsi apa,
    // pengecoh sefungsinya habis, lalu pengecoh authored nonsense
    // ("The airplane is a cat.") yang tampil. Keluhan dijawab
    // tanggapan/saran, bukan nama benda.
    if (/\b(hurts?|tired|sick|hungry|thirsty|afraid|scared|sad|worried|broken|lost)\b/.test(t)
      && !t.endsWith("?")) {
      return "tanggapan";
    }
    return "apa";
  };
  const fungsiIni = fungsiTanya(cerita.conversation.line);
  // Kolam sefungsi diperluas lintas kelompok (sekelompok tetap
  // didahulukan): kelompok kecil sering tidak punya dua balasan
  // sefungsi yang bersih, dan cadangan kalimat cerita beda
  // kategori persis yang dikeluhkan vision.
  const calonBalasan = pool
    ? Object.entries(pool)
      .filter(([id, lain]) => id !== cp.id
        && fungsiTanya(lain.conversation.line) === fungsiIni
        && lain.conversation.answer !== cerita.conversation.answer
        && Math.abs(lain.conversation.answer.split(/\s+/).length - kataJawaban) <= 4)
      .sort(([a], [b]) =>
        Number(b.replace(/-\d+$/, "") === grupCerita)
        - Number(a.replace(/-\d+$/, "") === grupCerita))
      .map(([, lain]) => lain.conversation.answer)
    : [];
  const balasanBersih = shuffle([...new Set(calonBalasan)], rand)
    .map((calon) => ({
      calon,
      asing: taughtCerita.size > 0
        ? unknownEnglishTokens(calon, taughtCerita, [cerita.conversation.answer]).length
        : 0,
    }))
    .sort((a, b) => a.asing - b.asing)
    .filter((x) => x.asing === 0)
    .map((x) => x.calon);
  // r76: cadangan pengecoh SEFUNGSI yang ditulis tangan dengan kata
  // sederhana yang sudah diajarkan. Kolam cerita kadang tidak punya
  // dua balasan sefungsi yang bersih (pertanyaan kabar hanya satu
  // di seluruh cerita); cadangan lama kalimat cerita beda kategori
  // persis yang membuat kunci ketebak.
  const PENGECOH_FUNGSI: Record<string, string[]> = {
    kabar: ["I am fine, thank you.", "I am happy today.",
      "I feel tired, but I am okay.", "I feel happy and healthy today."],
    tempat: ["Near my house.", "Far from here.",
      "It is near my house.", "It is far from here."],
    waktu: ["Tomorrow morning.", "Next week.",
      "Tomorrow morning, after breakfast.", "Next week, on Monday."],
    orang: ["My friend.", "My teacher.",
      "My friend does it every day.", "My teacher helps me with it."],
    alasan: ["Because I like it.", "Because it is good.",
      "Because I like it very much.", "Because it helps my family."],
    "ya-tidak": ["Yes, please.", "No, thank you.",
      "Yes, I do it every day.", "No, not today, thank you."],
    cara: ["Slowly, please.", "Together with my friend.",
      "Slowly and carefully, step by step.", "With my friend, together."],
    apa: ["A book.", "A gift for my family.",
      "A new book for school.", "Something good for my family."],
    pilihan: ["Tea, please.", "Coffee, please.",
      "Water, please.", "Rice, please."],
    tanggapan: ["Practice a little every day.",
      "Write your own sentence every day.",
      "Rest first, then practice again.",
      "Ask your teacher for help.",
      "Sit down and rest first.",
      "Take your time, I will help you."],
  };
  // Hanya pengecoh yang kata-katanya sudah diajarkan (atau hidup di
  // cerita ini) yang boleh tampil: gerbang kata belum diajarkan
  // berlaku juga untuk pengecoh.
  const pengecohFungsi = (PENGECOH_FUNGSI[fungsiIni] ?? PENGECOH_FUNGSI.apa ?? [])
    .filter((x) => x !== cerita.conversation.answer
      && (taughtCerita.size === 0
        || unknownEnglishTokens(x, taughtCerita,
          [cerita.conversation.answer]).length === 0));
  // r80: dua pengecoh sefungsi ditulis tangan didahulukan.
  // Balasan kolam cerita kadang nyasar kategorinya di data
  // ("Yes, and the watermelon is cold too." untuk pertanyaan
  // tempat), jadi kolam hanya cadangan bila sefungsi kurang.
  const pengecohCerita = [
    ...pengecohFungsi.slice(0, 2),
    // r84: pengecoh authored cerita TIDAK pernah dipakai lagi —
    // ratusan di antaranya kalimat nonsense ("The airplane is a
    // cat.", "Collect the bus.") yang membuat kunci ketebak dan
    // tidak mengajar apa-apa. Cadangan hanya balasan sefungsi
    // bersih, lalu kalimat cerita sendiri di bawah.
    ...balasanBersih.slice(0, 2),
    ...pengecohFungsi.slice(2),
    ...balasanBersih.slice(2),
    // Jalan terakhir saja bila tidak ada balasan sefungsi bersih:
    // kalimat cerita sendiri (kata-katanya baru diajarkan di sesi).
    ...shuffle(
      cerita.sentences.map(([en]) => en).filter((en) =>
        en !== cerita.conversation.answer && en !== cerita.conversation.line),
      rand),
  ].slice(0, 2);
  const percakapan: Exercise = {
    id: "k-ngobrol", type: "conversation", tag: "vocab-conversation",
    lessonId: cp.atLessonId, cefr: level, speaker: "friend",
    instruction: "Ngobrol: pilih balasan yang paling cocok untuk ucapan ini",
    ajar: `Kata baru dipakai ngobrol sungguhan, bukan cuma diingat. Baca ucapan lawan bicaramu, lalu pilih balasan yang nyambung. ${cerita.conversation.why}`,
    prompt: cerita.conversation.line,
    answer: cerita.conversation.answer,
    // r76: pengecoh sudah sefungsi dan bersih di atas; filter opsi
    // umum tidak boleh menggantinya diam-diam dengan kalimat
    // pelajaran beda kategori.
    options: shuffle(
      [cerita.conversation.answer, ...pengecohCerita], rand),
    speakText: cerita.conversation.line, speakRate: rate,
    explain: cerita.conversation.why,
    mistakeEn: convWord.en, mistakeId: convWord.id,
  };

  const writeWord = words.find((w) =>
    textContainsWord(cerita.writing[0], w.en)) ?? (words[0] as BankWord);
  const writingWords = cerita.writing[0].split(" ");
  let shuffled = shuffle(writingWords, rand);
  if (shuffled.join(" ") === cerita.writing[0] && writingWords.length > 2) {
    shuffled = [...writingWords].reverse();
  }
  const menulis: Exercise = {
    id: "k-tulis-kalimat", type: "builder", tag: "vocab-writing",
    lessonId: cp.atLessonId, cefr: level, recall: true,
    instruction: "Menulis: susun kalimat baru dengan kata barumu",
    ajar: `Susun kata-katanya jadi kalimat yang artinya "${cerita.writing[1]}". Ini kata yang sama, dipakai menulis kalimat baru.`,
    prompt: cerita.writing[1],
    answer: cerita.writing[0],
    words: shuffled,
    speakText: cerita.writing[0], speakRate: rate,
    explain: `Kalimatnya: "${cerita.writing[0]}" = "${cerita.writing[1]}". Kata barunya "${writeWord.en}" = "${writeWord.id}". Nanti kata ini muncul lagi di Review Ingatan, bacaan, tulisan, dan percakapan.`,
    mistakeEn: writeWord.en, mistakeId: writeWord.id,
  };

  // Diselang-seling supaya ada jeda ingatan di dalam sesi: cerita,
  // tirukan separuh, tulis separuh, tirukan sisanya, tulis sisanya,
  // ucapkan semua dari ingatan, lalu ngobrol dan menulis.
  // r62 volume: 19 -> 13 soal. Semua 8 kata tetap ditulis; kalimat
  // cerita tidak lagi ditirukan 4x lalu diucapkan 4x yang sama.
  void tirukan;
  return [
    baca,
    ...tulis,
    ...ucapkan.slice(0, 2),
    percakapan,
    menulis,
  ].map((ex, i) => ({ ...ex, id: `k${i}` }));
}

/**
 * Satu pelajaran ala guru (r17), urutan pedagoginya diluruskan r51
 * atas masukan pengguna di HP asli: baru mulai level pertama sudah
 * ditanya "Dari ingatan" + "Belum ingat?" padahal materinya belum
 * diajarkan. Sekarang pertemuan pertama selalu: diajarkan dulu
 * (pengantar Penjelasan -> Rumus -> Cerita & kata: arti, contoh
 * kalimat, dengar-tirukan), lalu latihan terpandu (dengar-pilih
 * arti, pola pilihan, susun/lengkapi, percakapan/bacaan pilihan),
 * baru produksi sendiri (tulis kata/kalimat, buat kalimat rumus,
 * ucapkan). Label "Dari ingatan" hanya untuk pengulangan materi
 * yang sudah pernah dipelajari (Review Ingatan, ulangan, ujian),
 * bukan di sesi pelajaran pertama ini.
 */
/**
 * r54 tahap 2 spesifikasi Unit 1: urutan soal tiap pelajaran Unit 1
 * selalu 1 dengar-pilih arti -> 2 pilih pola benar (Pelajari dulu
 * tidak berisi jawaban) -> 3 dialog -> 4 susun kata -> 5 ketik satu
 * kata hilang -> 6 ketik terjemahan pendek -> 7 baca teks pendek ->
 * 8 dengar tanpa teks -> 9 bicara membaca kalimat diajarkan ->
 * 10 bicara menjawab dengan data sendiri. Bicara selalu terakhir;
 * dulu soal pertama justru dengar-tirukan (bicara) dan urutannya
 * campur. Hanya Unit 1 yang memakai urutan ini di tahap ini;
 * pelajaran lain tetap urutan umumnya, fitur/kemajuan tidak berubah.
 */
const UNIT1_POLA_AJAR: Record<string, string> = {
  u1l1: "Aturannya: pola memperkenalkan diri: kata milik dulu, lalu kata nama, lalu kata be, lalu namamu. Pilih kata milik untuk bagian kosongnya.",
  u1l2: "Aturannya: untuk saya, pasangan kata be-nya khusus dan tetap, bukan pasangan untuk dia atau mereka. Pilih pasangan untuk saya.",
  u1l3: "Aturannya: sebelum nama kota pakai kata depan tempat. Kata asal dipakai untuk menjawab dari mana, bukan untuk tempat tinggal.",
};

function unit1LessonExercises(lesson: FlatLesson, rand: () => number): Exercise[] {
  const used = new Set<string>();
  const sentences = lessonSentences(lesson);
  const out: Exercise[] = [];
  const tambah = (langkah: number, ex: Exercise) => {
    ex.langkah = langkah;
    ex.lessonId = lesson.id;
    out.push(ex);
    return ex;
  };

  // 1. Dengar, pilih arti.
  const dengar = listeningExerciseFor(
    lesson, pickUnused(sentences, rand, used), true, rand, "u1-1-dengar");
  dengar.instruction = "Dengar, lalu pilih artinya";
  tambah(1, dengar);

  // 2. Pilih pola benar; ajaran tidak berisi jawaban soal itu.
  const pola = grammarExerciseFor(lesson, rand, "u1-2-pola");
  pola.instruction = "Pilih pola yang benar untuk bagian kosong";
  pola.ajar = UNIT1_POLA_AJAR[lesson.id] ?? pola.ajar;
  tambah(2, pola);
  const koreksi = indonesianErrorExercise(lesson, rand, "u1-2-koreksi");
  if (koreksi) {
    koreksi.instruction = "Pilih pola yang benar: mana perbaikan kalimat ini?";
    koreksi.ajar = "Bahasa Indonesia boleh tanpa kata kerja, bahasa Inggris tidak: untuk saya wajib ada kata be sebelum kata sifat. Pilih perbaikan yang memakai pola itu.";
    tambah(2, koreksi);
  }

  // 3. Dialog pilih jawaban; pengecoh hanya materi diajarkan.
  const dialog = dialogueExerciseFor(lesson, rand, "u1-3-dialog");
  if (dialog) {
    // r59: satu maksud, contoh sederhana dulu baru soal. Contohnya
    // tanya-jawab utuh dengan data lain (Sari/happy/Jakarta), jadi
    // polanya jelas tanpa jawaban soal ikut terbaca.
    dialog.instruction = "Lihat contohnya, lalu pilih jawabanmu";
    dialog.contohDialog = lesson.id === "u1l1"
      ? { tanya: "Hello! What is your name?", tanyaId: "Halo! Siapa namamu?", jawab: "My name is Sari.", jawabId: "Nama saya Sari." }
      : lesson.id === "u1l2"
        ? { tanya: "Hi! How are you?", tanyaId: "Hai! Apa kabarmu?", jawab: "I am happy, thank you.", jawabId: "Saya senang, terima kasih." }
        : { tanya: "Hello! Where do you live?", tanyaId: "Halo! Kamu tinggal di mana?", jawab: "I live in Jakarta.", jawabId: "Saya tinggal di Jakarta." };
    dialog.tag = "vocab-conversation";
    // r56 keluhan HP pengguna: petunjuk tidak memberi jawaban.
    // Ajar dialog umum memuat pola jawabannya ("My name is ..."),
    // jadi di Unit 1 diganti petunjuk situasi saja.
    dialog.ajar = lesson.id === "u1l1"
      ? "Petunjuk situasinya: Emma bertanya namamu. Pilih balasan yang menjawab pertanyaan nama, bukan sapaan, terima kasih, atau perpisahan."
      : lesson.id === "u1l2"
        ? "Petunjuk situasinya: temanmu bertanya kabarmu. Pilih balasan yang menjawab kabar, bukan nama, sapaan, atau perpisahan."
        : "Petunjuk situasinya: temanmu bertanya tempat tinggalmu. Pilih balasan yang menjawab tempat tinggal, bukan asal, rumah, atau sapaan.";
    tambah(3, dialog);
  }

  // 4. Susun kata.
  const susun = builderExerciseFor(
    lesson, pickUnused(sentences, rand, used), rand, "u1-4-susun");
  susun.instruction = "Susun kata menjadi kalimat yang benar";
  tambah(4, susun);

  // 5. Ketik satu kata hilang, label jelas. Kata dari kalimat yang
  // benar-benar diajarkan di pelajaran ini, bukan konteks Bank Kata.
  const rumus = rumusOf(lesson.id);
  if (rumus) {
    const isian = rumusIsianExercise(rumus, lesson, "u1-5-rumus");
    isian.instruction = `Ketik ${sebutanJumlahKata(isian.answer)} yang hilang (rumus ${rumus.judul})`;
    isian.ajar = `${isian.ajar} Ketik ${sebutanJumlahKata(isian.answer)} itu saja — kalimat penuh yang benar juga diterima.`;
    used.add(rumus.isian.en.toLowerCase());
    tambah(5, isian);
  }
  const teksDiajarkan = new Set([
    ...sentences.map((s) => s.en.toLowerCase()),
    ...lesson.examples.map((e) => e.en.replace(/[.!?]+$/, "").toLowerCase()),
    ...(lesson.dialogue
      ? [lesson.dialogue.line.replace(/[.!?]+$/, "").toLowerCase(),
        lesson.dialogue.answer.replace(/[.!?]+$/, "").toLowerCase()]
      : []),
    ...(lesson.reading
      ? lesson.reading.text.split(/(?<=[.!?])\s+/).filter(Boolean)
        .map((s) => s.replace(/[.!?]+$/, "").toLowerCase())
      : []),
  ]);
  const kataKonteks = lesson.vocab.filter((w) => {
    const ctx = vocabContextFor(lesson, w);
    return ctx && ctx.exampleId
      && teksDiajarkan.has(ctx.example.replace(/[.!?]+$/, "").toLowerCase())
      && blankWordInSentence(ctx.example, w.en) !== ctx.example;
  });
  const kata = pickUnused(
    kataKonteks.length > 0 ? kataKonteks : lesson.vocab, rand, used);
  const ketikKata = vocabTypingExerciseFor(lesson, kata, "u1-5-kata");
  ketikKata.instruction = `Ketik ${sebutanJumlahKata(kata.en)} yang hilang di kalimat ini`;
  ketikKata.ajar = `Bagian ${garisKosongUntuk(kata.en)} artinya "${kata.id}". Ketik ${sebutanJumlahKata(kata.en)} Inggrisnya saja — kalimat penuh yang benar juga diterima. ${petunjukKata(kata.en)}`;
  tambah(5, ketikKata);

  // 6. Ketik terjemahan pendek; kalimat penuh, toleran huruf
  // besar/tanda baca (answerMatches menormalkan keduanya).
  if (rumus) {
    const buat = rumusBuatExercise(
      rumus, lesson, "u1-6-terjemah", lesson.index % 2);
    buat.instruction = "Ketik terjemahan pendeknya dalam bahasa Inggris";
    used.add(buat.answer.toLowerCase());
    tambah(6, buat);
  }

  // 7. Baca teks pendek hanya materi diajarkan.
  const baca = readingExerciseFor(lesson, rand, "u1-7-baca");
  if (baca) {
    baca.instruction = "Baca teks pendek ini, lalu jawab";
    baca.tag = "bacaan-unit1";
    tambah(7, baca);
  }

  // 8. Dengar tanpa teks; tulisan hanya setelah menjawab atau
  // lewat tombol "Lihat tulisannya" (sudah ada di LessonRunner).
  const dengarKalimat = pickUnused(sentences, rand, used);
  tambah(8, {
    id: "u1-8-dengar-tanpa-teks", type: "listening",
    instruction: "Dengar tanpa teks: pilih kalimat yang kamu dengar",
    ajar: "Tulisannya tidak ditampilkan. Ketuk tombol biru besar untuk dengar, boleh berkali-kali. Kalau suaranya tidak keluar, ketuk Lihat tulisannya.",
    prompt: "",
    sub: "Tekan tombol suara untuk mendengar kalimatnya",
    answer: dengarKalimat.en,
    options: optionsFor(
      dengarKalimat.en, unitSentences(lesson).map((s) => s.en), rand),
    speakText: dengarKalimat.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `Yang kamu dengar: "${dengarKalimat.en}" artinya "${dengarKalimat.id}".`,
    mistakeEn: dengarKalimat.en, mistakeId: dengarKalimat.id,
  });

  // 9. Bicara membaca kalimat diajarkan, dengan contoh suara.
  const bacaKalimat = pickUnused(sentences, rand, used);
  const ucapBaca = speakingExerciseFor(lesson, bacaKalimat, "u1-9-bicara-baca");
  ucapBaca.instruction = "Bicara: baca kalimat ini dengan lantang";
  ucapBaca.tag = "vocab-shadow";
  tambah(9, ucapBaca);

  // 10. Bicara menjawab dengan data sendiri, selalu terakhir.
  // Contoh suara memakai nama/kabar/tempat contoh; yang dinilai pola
  // jawabannya, bukan menyalin data contoh itu.
  const rate = cefrRate(lesson.unit.cefr);
  if (lesson.id === "u1l1") {
    tambah(10, {
      id: "u1-10-bicara-sendiri", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: perkenalkan dirimu dengan namamu sendiri",
      ajar: "Petunjuk: jawab pertanyaan di bawah pakai namamu sendiri, bukan nama contoh. Ketuk Dengarkan contoh untuk dengar polanya dulu.",
      prompt: "What is your name?",
      sub: "Jawab: My name is ___ (pakai namamu sendiri).",
      answer: "My name is Andi",
      openAnswerPrefixes: ["my name is", "i am"],
      speakText: "My name is Andi", speakRate: rate,
      explain: "Contoh: \"My name is Andi\" = nama saya Andi. Kamu memakai namamu sendiri sesudah pola itu.",
      mistakeEn: "My name is Andi", mistakeId: "Nama saya Andi",
    });
  } else if (lesson.id === "u1l2") {
    const kabar = ["fine", "good", "well", "happy", "tired", "hungry", "thirsty", "sick"];
    tambah(10, {
      id: "u1-10-bicara-sendiri", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: jawab kabarmu sendiri",
      ajar: "Petunjuk: jawab sesuai keadaanmu sendiri. Ketuk Dengarkan contoh untuk dengar polanya dulu.",
      prompt: "How are you today?",
      sub: "Jawab: I am ___ (fine, happy, tired, hungry, thirsty, atau sick).",
      answer: "I am fine",
      answerAlternatives: kabar.flatMap((k) => [
        `I am ${k}`, `I am ${k} today`,
        ...(k === "fine" ? [] : [`I am very ${k}`, `I am very ${k} today`]),
      ]),
      speakText: "I am fine today", speakRate: rate,
      explain: "Contoh: \"I am fine\" = saya baik-baik saja. Kabar lain yang diajarkan juga benar: happy, tired, hungry, thirsty, sick.",
      mistakeEn: "I am fine today", mistakeId: "Saya baik-baik saja hari ini",
    });
  } else {
    tambah(10, {
      id: "u1-10-bicara-sendiri", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: bilang asal atau tempat tinggalmu sendiri",
      ajar: "Petunjuk: jawab pakai asal atau tempat tinggalmu sendiri, bukan tempat contoh. Ketuk Dengarkan contoh untuk dengar polanya dulu.",
      prompt: "Where are you from? Where do you live?",
      sub: "Jawab: I am from ___ atau I live in ___ (pakai tempatmu sendiri).",
      answer: "I am from Indonesia",
      openAnswerPrefixes: ["i am from", "i live in"],
      speakText: "I am from Indonesia", speakRate: rate,
      explain: "Contoh: \"I am from Indonesia\" = saya dari Indonesia. Kamu memakai tempatmu sendiri sesudah pola itu.",
      mistakeEn: "I am from Indonesia", mistakeId: "Saya dari Indonesia",
    });
  }
  return out;
}

/**
 * r55 simpul Dengar Unit 1: sesudah video penutur asli, dengar
 * perkenalan tokoh yang sudah dikenal (Emma) tanpa teks, lalu pilih
 * nama, kabar, dan tempat tinggalnya. Hanya materi Pelajaran 1-3
 * yang sudah diajarkan; tulisan hanya lewat tombol Lihat tulisannya
 * atau sesudah menjawab (LessonRunner).
 */
export function unit1ListeningExercises(): Exercise[] {
  const intro = "Hello! My name is Emma. I am very happy today. I am from Indonesia. I live in a big city.";
  const base = {
    type: "listening" as const,
    ajar: "Dengar perkenalan Emma tanpa teks. Ketuk tombol biru besar untuk dengar, boleh berkali-kali. Kalau suaranya tidak keluar, ketuk Lihat tulisannya.",
    speakText: intro, speakRate: cefrRate("A1"),
    speaker: "tourist" as const,
    lessonId: "u1l3",
  };
  return [
    {
      ...base, id: "u1-dengar-nama",
      instruction: "Dengar perkenalan Emma: siapa namanya?",
      prompt: "Siapa nama tokoh yang berkenalan?",
      sub: "Tekan tombol suara untuk mendengar perkenalannya",
      answer: "Emma", options: ["Emma", "Nara", "Dewi", "Andi"],
      explain: `Emma bilang: "My name is Emma" = nama saya Emma.`,
      mistakeEn: "My name is Emma", mistakeId: "Nama saya Emma",
    },
    {
      ...base, id: "u1-dengar-kabar",
      instruction: "Dengar perkenalan Emma: bagaimana kabarnya hari ini?",
      prompt: "Bagaimana kabar Emma hari ini?",
      sub: "Tekan tombol suara untuk mendengar perkenalannya lagi",
      answer: "very happy", options: ["very happy", "tired", "hungry", "sick"],
      explain: `Emma bilang: "I am very happy today" = saya sangat senang hari ini.`,
      mistakeEn: "I am very happy today", mistakeId: "Saya sangat senang hari ini",
    },
    {
      ...base, id: "u1-dengar-tempat",
      instruction: "Dengar perkenalan Emma: di mana dia tinggal?",
      prompt: "Di mana Emma tinggal?",
      sub: "Tekan tombol suara untuk mendengar perkenalannya lagi",
      answer: "I live in a big city",
      options: [
        "I live in a big city", "I live in a small village",
        "My house is small", "I am from a small village",
      ],
      explain: `Emma bilang: "I live in a big city" = saya tinggal di kota besar.`,
      mistakeEn: "I live in a big city", mistakeId: "Saya tinggal di kota besar",
    },
  ];
}

/**
 * r55 simpul Bicara Unit 1: contoh Qori dulu (tombol Dengarkan
 * contoh), lalu ucapkan nama sendiri, jawab kabar sendiri, dan
 * bilang asal/tempat tinggal sendiri. Yang dinilai pola jawabannya,
 * bukan menyalin data contoh Qori. Melewati boleh dan hasil tidak
 * disebut sempurna (r53).
 */
export function unit1SpeakingExercises(): Exercise[] {
  const rate = cefrRate("A1");
  const kabar = ["fine", "good", "well", "happy", "tired", "hungry", "thirsty", "sick"];
  return [
    {
      id: "u1-bicara-nama", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: ucapkan namamu sendiri",
      ajar: "Contoh Qori: ketuk Dengarkan contoh untuk dengar Qori memperkenalkan diri, lalu ucapkan namamu sendiri, bukan nama Qori.",
      prompt: "What is your name?",
      sub: "Jawab: My name is ___ (pakai namamu sendiri).",
      answer: "My name is Qori",
      openAnswerPrefixes: ["my name is", "i am"],
      speakText: "Hello! My name is Qori.", speakRate: rate,
      explain: "Contoh Qori: \"My name is Qori\" = nama saya Qori. Kamu memakai namamu sendiri sesudah pola itu.",
      mistakeEn: "My name is Qori", mistakeId: "Nama saya Qori",
      lessonId: "u1l1",
    },
    {
      id: "u1-bicara-kabar", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: jawab kabarmu sendiri",
      ajar: "Contoh Qori: ketuk Dengarkan contoh untuk dengar kabar Qori, lalu jawab sesuai keadaanmu sendiri.",
      prompt: "How are you today?",
      sub: "Jawab: I am ___ (fine, happy, tired, hungry, thirsty, atau sick).",
      answer: "I am fine",
      answerAlternatives: kabar.flatMap((k) => [
        `I am ${k}`, `I am ${k} today`,
        ...(k === "fine" ? [] : [`I am very ${k}`, `I am very ${k} today`]),
      ]),
      speakText: "I am fine today.", speakRate: rate,
      explain: "Contoh Qori: \"I am fine today\" = saya baik-baik saja hari ini. Kabar lain yang diajarkan juga benar.",
      mistakeEn: "I am fine today", mistakeId: "Saya baik-baik saja hari ini",
      lessonId: "u1l2",
    },
    {
      id: "u1-bicara-asal", type: "speaking", tag: "vocab-speak",
      instruction: "Bicara: bilang asal atau tempat tinggalmu sendiri",
      ajar: "Contoh Qori: ketuk Dengarkan contoh untuk dengar asal Qori, lalu jawab pakai asal atau tempat tinggalmu sendiri.",
      prompt: "Where are you from? Where do you live?",
      sub: "Jawab: I am from ___ atau I live in ___ (pakai tempatmu sendiri).",
      answer: "I am from Indonesia",
      openAnswerPrefixes: ["i am from", "i live in"],
      speakText: "I am from Indonesia. I live in a small village.",
      speakRate: rate,
      explain: "Contoh Qori: \"I am from Indonesia\" = saya dari Indonesia. Kamu memakai tempatmu sendiri sesudah pola itu.",
      mistakeEn: "I am from Indonesia", mistakeId: "Saya dari Indonesia",
      lessonId: "u1l3",
    },
  ];
}

/**
 * r56 tahap 4 spesifikasi Unit 1: ujian akhir tugas baru.
 * Tokohnya baru (belum pernah dilihat di pelajaran) dan berganti
 * tiap percobaan: Maya dari Bandung tinggal di kota besar, lalu
 * Raka dari Surabaya tinggal di desa kecil, dan seterusnya.
 * Tugasnya membuktikan hasil Unit 1 kepada tokoh baru itu tanpa
 * membaca teks jadi: dengar nama/asal, baca tempat tinggal, jawab
 * kabar pilihan dan ketik, susun Where do you live?, ketik
 * perkenalan dua baris data sendiri, bicara perkenalan hanya dari
 * petunjuk nama/kabar/asal dengan contoh suara sebelum mulai.
 * Bingkainya tetap: tidak wajib, tidak mengunci pelajaran
 * berikutnya, boleh salah, yang lemah masuk antrean ulangan dan
 * diarahkan ke simpul/pelajaran lemahnya. Bicara dilewati =
 * belum terverifikasi, bukan gagal dan bukan sempurna (App).
 */
export const UNIT1_EXAM_CHARACTERS = [
  { name: "Maya", from: "Bandung", live: "a big city", liveId: "kota besar" },
  { name: "Raka", from: "Surabaya", live: "a small village", liveId: "desa kecil" },
  { name: "Sinta", from: "Medan", live: "a big city", liveId: "kota besar" },
  { name: "Dimas", from: "Makassar", live: "a small village", liveId: "desa kecil" },
] as const;

export function unit1ExamExercises(attempt = 0): Exercise[] {
  const tokoh = UNIT1_EXAM_CHARACTERS[
    ((attempt % UNIT1_EXAM_CHARACTERS.length) + UNIT1_EXAM_CHARACTERS.length)
    % UNIT1_EXAM_CHARACTERS.length
  ] as (typeof UNIT1_EXAM_CHARACTERS)[number];
  const lain = UNIT1_EXAM_CHARACTERS.filter((c) => c.name !== tokoh.name);
  const rate = cefrRate("A1");
  const kabar = ["fine", "good", "well", "happy", "tired", "hungry", "thirsty", "sick"];
  // Posisi jawaban benar bergeser tiap percobaan, tidak hafalan letak.
  const putar = (options: string[]): string[] => {
    const geser = ((attempt % options.length) + options.length) % options.length;
    return [...options.slice(geser), ...options.slice(0, geser)];
  };
  const dengarIntro = `Hello! My name is ${tokoh.name}. I am from ${tokoh.from}.`;
  const base = { tag: "ujian-unit1", speakRate: rate };
  return [
    {
      ...base, id: "u1-ujian-dengar-nama", type: "listening",
      ajar: "Dengar perkenalan teman barumu baik-baik: namanya disebut sesudah pola nama saya. Boleh diputar berkali-kali, juga pelan-pelan.",
      instruction: "Ujian akhir: dengar perkenalan teman baru, siapa namanya?",
      prompt: "Siapa nama teman baru yang berkenalan?",
      sub: "Tekan tombol suara untuk mendengar perkenalannya",
      answer: tokoh.name,
      options: putar([tokoh.name, ...lain.map((c) => c.name)]),
      speakText: dengarIntro,
      explain: `Teman baru itu bilang: "My name is ${tokoh.name}" = nama saya ${tokoh.name}.`,
      mistakeEn: `My name is ${tokoh.name}`, mistakeId: `Nama saya ${tokoh.name}`,
      lessonId: "u1l1",
      simpulLemah: "Pelajaran 1 · Halo, Dunia! (simpul Dengar)",
    },
    {
      ...base, id: "u1-ujian-dengar-asal", type: "listening",
      ajar: "Dengar lagi perkenalan yang sama: asal disebut sesudah pola saya dari. Boleh diputar berkali-kali, juga pelan-pelan.",
      instruction: `Ujian akhir: dengar lagi, ${tokoh.name} dari mana?`,
      prompt: `${tokoh.name} berasal dari mana?`,
      sub: "Tekan tombol suara untuk mendengar perkenalannya lagi",
      answer: tokoh.from,
      options: putar([tokoh.from, ...lain.map((c) => c.from)]),
      speakText: dengarIntro,
      explain: `${tokoh.name} bilang: "I am from ${tokoh.from}" = saya dari ${tokoh.from}.`,
      mistakeEn: `I am from ${tokoh.from}`, mistakeId: `Saya dari ${tokoh.from}`,
      lessonId: "u1l3",
      simpulLemah: "Pelajaran 3 · Dari Mana Kamu? (simpul Dengar)",
    },
    {
      ...base, id: "u1-ujian-baca-tempat", type: "reading",
      ajar: "Baca tulisan teman barumu pelan-pelan. Tempat tinggal disebut dengan pola tinggal di, asal disebut dengan pola dari.",
      instruction: `Ujian akhir: baca tulisan ${tokoh.name}, di mana dia tinggal?`,
      prompt: `Pilih kalimat yang benar tentang tempat tinggal ${tokoh.name}:`,
      sub: `Hello! My name is ${tokoh.name}. I am from ${tokoh.from}. I live in ${tokoh.live}.`,
      answer: `I live in ${tokoh.live}.`,
      options: putar([
        `I live in ${tokoh.live}.`,
        tokoh.live === "a big city"
          ? "I live in a small village." : "I live in a big city.",
        "My house is small.",
        `I am from ${tokoh.live}.`,
      ]),
      speakText: `I live in ${tokoh.live}.`,
      explain: `${tokoh.name} menulis: "I live in ${tokoh.live}" = saya tinggal di ${tokoh.liveId}.`,
      mistakeEn: `I live in ${tokoh.live}`,
      mistakeId: `Saya tinggal di ${tokoh.liveId}`,
      lessonId: "u1l3",
      simpulLemah: "Pelajaran 3 · Dari Mana Kamu?",
    },
    {
      ...base, id: "u1-ujian-kabar-pilih", type: "grammar",
      ajar: "Pertanyaan kabar dijawab dengan pola saya + kata kabar. Untuk saya pasangan kata be-nya khusus, bukan pasangan untuk dia.",
      instruction: `Ujian akhir: ${tokoh.name} bertanya kabarmu, pilih jawaban yang benar`,
      prompt: "\"How are you today?\" Pilih jawaban kabar dengan pola yang benar:",
      answer: "I am fine, thank you.",
      options: putar([
        "I am fine, thank you.",
        "I is fine, thank you.",
        "My name is fine.",
        `I am from ${tokoh.from}.`,
      ]),
      speakText: "How are you today?",
      explain: "\"How are you today?\" menanyakan kabar. Jawab dengan pola I am + kabar, misalnya \"I am fine, thank you.\"",
      mistakeEn: "I am fine, thank you",
      mistakeId: "Saya baik-baik saja, terima kasih",
      lessonId: "u1l2",
      simpulLemah: "Pelajaran 2 · Apa Kabar?",
    },
    {
      ...base, id: "u1-ujian-kabar-ketik", type: "typing",
      ajar: "Ketik jawaban kabarmu sendiri dengan pola saya + kata kabar yang sudah diajarkan. Jujur saja, tidak harus selalu baik.",
      instruction: "Ujian akhir: ketik jawaban kabarmu sendiri",
      prompt: "How are you today?\nKetik jawaban kabarmu sendiri: I am ___",
      answer: "I am fine",
      answerAlternatives: kabar.flatMap((k) => [
        `I am ${k}`, `I am ${k} today`,
        `I am ${k} thank you`, `I am ${k} today thank you`,
        `I am very ${k}`, `I am very ${k} today`,
        `I am very ${k} thank you`, `I am very ${k} today thank you`,
      ]),
      speakText: "I am fine today",
      explain: "Contoh: \"I am fine\" = saya baik-baik saja. Kabar lain yang diajarkan juga benar: happy, tired, hungry, thirsty, sick.",
      mistakeEn: "I am fine today",
      mistakeId: "Saya baik-baik saja hari ini",
      lessonId: "u1l2",
      simpulLemah: "Pelajaran 2 · Apa Kabar?",
    },
    {
      ...base, id: "u1-ujian-susun-pertanyaan", type: "builder",
      ajar: "Susun pertanyaan tempat tinggal: kata tanya di mana dulu, lalu kata bantu, lalu kamu, lalu kata tinggal.",
      instruction: `Ujian akhir: susun pertanyaan untuk ${tokoh.name}`,
      prompt: "Kamu tinggal di mana?",
      answer: "Where do you live",
      words: putar(["live", "Where", "you", "do"]),
      speakText: "Where do you live?",
      explain: "\"Where do you live?\" = kamu tinggal di mana?",
      mistakeEn: "Where do you live",
      mistakeId: "Kamu tinggal di mana",
      lessonId: "u1l3",
      simpulLemah: "Pelajaran 3 · Dari Mana Kamu?",
    },
    {
      ...base, id: "u1-ujian-ketik-perkenalan", type: "typing",
      ajar: "Ketik dua baris dengan datamu sendiri: baris pertama namamu, baris kedua asal atau tempat tinggalmu.",
      instruction: "Ujian akhir: ketik perkenalan dua baris dengan datamu sendiri",
      prompt: "Baris 1: My name is ___ (namamu sendiri)\nBaris 2: I am from ___ atau I live in ___ (tempatmu sendiri)",
      answer: "My name is Andi. I am from Indonesia.",
      perkenalanSendiri: "ketik",
      speakText: "My name is Andi. I am from Indonesia.",
      explain: "Contoh dua baris: \"My name is Andi. I am from Indonesia.\" Kamu memakai nama dan tempatmu sendiri.",
      mistakeEn: "My name is Andi. I am from Indonesia.",
      mistakeId: "Nama saya Andi. Saya dari Indonesia.",
      lessonId: "u1l1",
      simpulLemah: "Simpul Menulis · perkenalkan dirimu",
    },
    {
      ...base, id: "u1-ujian-bicara-perkenalan", type: "speaking",
      ajar: "Dengarkan contoh suaranya dulu, lalu ucapkan perkenalanmu sendiri: nama, kabar hari ini, dan asal atau tempat tinggalmu.",
      instruction: `Ujian akhir: bicara, perkenalkan dirimu ke ${tokoh.name}`,
      prompt: `Perkenalkan dirimu ke ${tokoh.name} dengan lantang.`,
      sub: "Sebutkan tiga hal: namamu, kabarmu hari ini, dan asal atau tempat tinggalmu. Tanpa membaca teks jadi — contoh suara boleh didengar dulu. Boleh dilewati: hasilnya belum terverifikasi, bukan gagal.",
      answer: "Hello! My name is Qori. I am fine today. I am from Indonesia.",
      perkenalanSendiri: "bicara",
      contohSuara: true,
      speakText: "Hello! My name is Qori. I am fine today. I am from Indonesia.",
      explain: "Contoh suara Qori: \"Hello! My name is Qori. I am fine today. I am from Indonesia.\" Kamu memakai nama, kabar, dan tempatmu sendiri.",
      mistakeEn: "Hello! My name is Qori. I am fine today. I am from Indonesia.",
      mistakeId: "Halo! Nama saya Qori. Saya baik-baik saja hari ini. Saya dari Indonesia.",
      lessonId: "u1l1",
      simpulLemah: "Simpul Bicara · perkenalkan dirimu",
    },
  ];
}

export function lessonExercises(lesson: FlatLesson, seedSuffix = ""): Exercise[] {
  const rand = rng(lesson.id + seedSuffix);
  if (lesson.unit.id === "u1") return unit1LessonExercises(lesson, rand);
  const used = new Set<string>();
  const shadow = speakingExercise(lesson, rand, "e1", used);
  shadow.instruction = "Dengar, lalu tirukan keras-keras";
  shadow.tag = "vocab-shadow";
  const dengar = listeningExerciseFor(
    lesson, pickUnused(lessonSentences(lesson), rand, used), true, rand, "e2");
  const pola = grammarExerciseFor(lesson, rand, "e3");
  const susun = lesson.index % 2 === 0
    ? builderExercise(lesson, rand, "e4", used)
    : fillExercise(lesson, rand, "e4", used);
  const dialogue = dialogueExerciseFor(lesson, rand, "e5");
  const reading = readingExerciseFor(lesson, rand, "e5");
  const konteks = dialogue ?? reading ?? sentenceTranslateExerciseFor(
    lesson, pickUnused(lessonSentences(lesson), rand, used), rand, "e5");
  konteks.tag = dialogue ? "vocab-conversation"
    : reading ? "vocab-story" : "vocab-context";
  // Koreksi kesalahan khas Indonesia adalah soal pilihan terpandu;
  // ucapkan kata baru adalah produksi, jadi tempatnya belakangan.
  const koreksi = indonesianErrorExercise(lesson, rand, "e6");
  const tulisKata = vocabTypingExerciseFor(
    lesson, pickVocabWithContext(lesson, rand, used), "e7");
  // r62 volume: satu tulis kata cukup; produksi kedua adalah
  // rumusBuat/penutup, bukan pengulangan bentuk yang sama.
  const ucapKata = koreksi
    ? null
    : vocabSpeakingExerciseFor(lesson, pickVocabWithContext(lesson, rand, used), "e9");
  // r53: kalimat ucap kata ini jangan muncul lagi persis sama
  // sebagai soal ucap penutup (dulu "Hi, I am Sari" bisa dua kali
  // dalam satu sesi Pelajaran 1).
  if (ucapKata) used.add(ucapKata.answer.toLowerCase());
  // r18: rumus dipakai, bukan cuma dibaca — lengkapi polanya sebagai
  // latihan terpandu sesudah pola pilihan, buat kalimat barunya
  // sebagai produksi di dekat akhir. Pelajaran tanpa rumus baru
  // tetap dapat satu kata tambahan untuk ditulis sendiri.
  const rumus = rumusOf(lesson.id);
  const rumusIsian = rumus ? rumusIsianExercise(rumus, lesson, "e-rumus-1") : null;
  if (rumusIsian && rumus) used.add(rumus.isian.en.toLowerCase());
  const rumusBuat = rumus
    ? rumusBuatExercise(rumus, lesson, "e-rumus-2", lesson.index % 2)
    : vocabTypingExerciseFor(lesson, pickVocabWithContext(lesson, rand, used), "e-kata-lagi");
  if (rumus) used.add(rumusBuat.answer.toLowerCase());
  // Penutup produksi ucap: petunjuk Indonesia saja, kalimat
  // Inggrisnya tidak ditampilkan sebelum mencoba — tapi kalimat
  // ini sudah diajarkan dan dilatih di sesi yang sama.
  // r53: jangan persis kalimat soal ucap kata sebelumnya, walau
  // kolam kalimat pelajaran ini kecil dan semuanya sudah terpakai
  // untuk tipe soal lain.
  const poolPenutup = lessonSentences(lesson).filter(
    (s) => s.en.toLowerCase() !== ucapKata?.answer.toLowerCase());
  const target = pickUnused(
    poolPenutup.length > 0 ? poolPenutup : lessonSentences(lesson), rand, used);
  const penutup: Exercise = {
    id: "e10", type: "speaking", tag: "vocab-speak",
    instruction: "Sekarang giliranmu: ucapkan dalam bahasa Inggris",
    ajar: `${rumus ? `Rumus pelajaran ini: ${rumus.pola}. ` : ""}Kalimat ini baru saja diajarkan dan dilatih di pelajaran "${lesson.title}". ${petunjukKalimat(target.en)} Kalau belum bisa, ketuk Lihat contoh lagi.`,
    prompt: target.id,
    sub: "Artinya tertulis di atas. Ucapkan bahasa Inggrisnya.",
    answer: target.en,
    speakText: target.en, speakRate: cefrRate(lesson.unit.cefr),
    explain: `"${target.en}" artinya "${target.id}".`,
    mistakeEn: target.en, mistakeId: target.id,
    recall: true,
  };
  const listPenuh = [
    shadow, dengar, pola, susun, konteks,
    ...(koreksi ? [koreksi] : []),
    ...(rumusIsian ? [rumusIsian] : []),
    tulisKata,
    ...(ucapKata ? [ucapKata] : []),
    rumusBuat, penutup,
  ];
  // r79 temuan vision r78: komparatif masih padat. Sesi u7l3 tepat
  // 8 soal satu pola: dengar-tirukan, dengar arti, pola, isi,
  // bacaan Sinta, tulis kata, buat kalimat rumus, ucap penutup.
  // Koreksi more better dan isian rumus yang mengulang pola sama
  // dilepas di pelajaran ini saja; materi lain tidak berubah.
  const list = lesson.id === "u7l3"
    ? listPenuh.filter((ex) => ex.id !== "e6" && ex.id !== "e-rumus-1")
    : listPenuh;
  // Pertemuan pertama tidak memakai label ingatan: materi baru
  // saja diajarkan di pengantar dan latihan terpandu di atas.
  return list.map((ex) => ({
    ...ex,
    instruction: ex.instruction.replace(
      /^Dari ingatan: /, "Sekarang coba sendiri: "),
    ajar: ex.ajar
      ?.replaceAll("Kalau lupa, pakai tombol Bantuan",
        "Kalau belum bisa, ketuk Lihat contoh lagi")
      .replace("Baca kalimatnya, ingat kata Inggrisnya, lalu tulis.",
        "Kata barunya baru saja kamu temui di Cerita & kata. Baca kalimatnya, lalu tulis kata Inggrisnya.")
      .replace("Baca kalimatnya, ingat ejaan Inggrisnya, lalu tulis.",
        "Kata barunya baru saja kamu temui di Cerita & kata. Baca kalimatnya, lalu tulis ejaan Inggrisnya."),
  }));
}

// ============================ MESIN SOAL LATIHAN ============================
// Latihan Cepat & Tantangan Campuran dulu terasa sama semua karena:
// pool hanya pelajaran selesai (pemula = 1 pelajaran), urutan tipe soal
// tetap, dan tidak ada ingatan soal sesi sebelumnya. Mesin ini:
// - memperluas bank soal dari kurikulum yang ada (arti, terjemah dua arah,
//   dengar-pilih kata & kalimat, isi kata hilang, susun kalimat, ketik kata
//   & kalimat, grammar, percakapan, bacaan, dan verb) tanpa materi karangan;
// - dalam satu sesi target yang sama tidak muncul dua kali;
// - antar sesi menghindari soal yang baru saja muncul (riwayat tersimpan);
// - Latihan Cepat fokus materi terakhir/terlemah, Tantangan Campuran
//   menyebar ke semua materi yang sudah dibuka;
// - kesulitan mengikuti tingkat pengguna (hasil cek level + adaptif).

/** Kunci identitas satu soal (tipe + isi), untuk riwayat anti-berulang. */
export function exerciseKey(ex: Exercise): string {
  const body = (ex.speakText || ex.prompt || ex.mistakeEn || "").toLowerCase().trim();
  return `${ex.tag ?? ""}:${ex.type}:${body}:${ex.answer.toLowerCase().trim()}`.slice(0, 200);
}

/** Kunci target soal: kata/kalimat yang diuji, apa pun tipe soalnya. */
export function exerciseTargetKey(ex: Exercise): string {
  return (ex.mistakeEn ?? ex.prompt ?? ex.answer).toLowerCase().trim();
}

type Candidate = {
  key: string;
  target: string;
  /** ID numerik kunci/target untuk flag pemilihan yang cepat. */
  keyId: number;
  targetId: number;
  type: ExerciseType;
  tag?: string;
  lessonId?: string;
  /** Kata target kandidat bank/verb, untuk gerbang kata diajarkan. */
  word?: string;
  lessonIndex: number;
  cefrIdx: number;
  /** Perkiraan kesulitan bentuk soal ini, 0 (paling ringan) - 1 (paling berat). */
  hardness: number;
  build: (rand: () => number, id: string) => Exercise;
};

const CEFR_IDX: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };

// Kandidat soal dibangun sekali lalu dipakai ulang (r6, perbaikan
// berat): dulu tiap ketuk Latihan Cepat/Tantangan membangun ulang
// belasan ribu kandidat + closure dari semua pelajaran terbuka, verb,
// dan Bank Kata — terukur 6 ms (pemula) sampai 80 ms (357 pelajaran)
// di desktop, berkali lipat di HP kelas bawah, terasa macet sesaat.
// Kandidat per pelajaran tidak tergantung kesulitan, jadi di-cache per
// pelajaran (WeakMap; pelajaran adalah konstanta modul). Kandidat
// verb+bank hanya tergantung ambang kesulitan, di-cache per ambang.
const lessonCandidateCache = new WeakMap<FlatLesson, Candidate[]>();
const staticCandidateCache = new Map<string, Candidate[]>();
// ID numerik untuk kunci/target kandidat: pemilihan soal memakai
// array flag, bukan Set string yang dipindai belasan ribu kali.
const candidateIds = new Map<string, number>();
function candidateId(kind: string, value: string): number {
  const key = `${kind}:${value}`;
  let id = candidateIds.get(key);
  if (id === undefined) {
    id = candidateIds.size;
    candidateIds.set(key, id);
  }
  return id;
}

function lessonCandidates(lesson: FlatLesson): Candidate[] {
  const cached = lessonCandidateCache.get(lesson);
  if (cached) return cached;
  const out: Candidate[] = [];
  const push = (
    lessonArg: FlatLesson, type: ExerciseType, target: string, hardness: number,
    build: Candidate["build"], keyBody: string, answer: string,
  ) => {
    const key = `:${type}:${keyBody.toLowerCase().trim()}:${answer.toLowerCase().trim()}`.slice(0, 200);
    const targetNorm = target.toLowerCase().trim();
    out.push({
      key,
      target: targetNorm,
      keyId: candidateId("k", key),
      targetId: candidateId("t", targetNorm),
      type,
      lessonId: lessonArg.id,
      lessonIndex: lessonArg.index,
      cefrIdx: CEFR_IDX[lessonArg.unit.cefr] ?? 0,
      hardness,
      build: (rand, id) => ({ ...build(rand, id), lessonId: lessonArg.id }),
    });
  };
  {
    // r40: kata dilatih di dalam kalimatnya (dengar kalimat, lengkapi
    // kalimat, tulis isian dari ingatan, ucapkan kalimat), bukan
    // arti/terjemah kata lepas yang cepat lupa.
    for (const word of lesson.vocab) {
      const ctx = vocabContextFor(lesson, word);
      if (!ctx?.exampleId
        || blankWordInSentence(ctx.example, word.en) === ctx.example) continue;
      push(lesson, "listening", word.en, 0.3,
        (rand, id) => vocabListeningExerciseFor(lesson, word, rand, id), word.en, word.id);
      push(lesson, "fill", word.en, 0.45,
        (rand, id) => vocabFillExerciseFor(lesson, word, rand, id), word.en, word.en);
      push(lesson, "typing", word.en, 0.6,
        (_rand, id) => vocabTypingExerciseFor(lesson, word, id), word.id, word.en);
      push(lesson, "speaking", word.en, 0.7,
        (_rand, id) => vocabSpeakingExerciseFor(lesson, word, id), word.id, word.en);
    }
    for (const sent of lessonSentences(lesson)) {
      const words = sent.en.split(" ").length;
      // Kalimat panjang lebih berat untuk susun/ketik; pemula diarahkan
      // ke kalimat pendek, yang sudah mahir ke kalimat lebih panjang.
      const lengthHard = Math.min(0.35, Math.max(0, (words - 4) * 0.07));
      push(lesson, "listening", sent.en, 0.35 + lengthHard,
        (rand, id) => listeningExerciseFor(lesson, sent, true, rand, id), sent.en, sent.id);
      push(lesson, "translate", sent.en, 0.4 + lengthHard,
        (rand, id) => sentenceTranslateExerciseFor(lesson, sent, rand, id), sent.en, sent.id);
      if (words >= 3) {
        push(lesson, "builder", sent.en, 0.55 + lengthHard,
          (rand, id) => builderExerciseFor(lesson, sent, rand, id), sent.en, sent.en);
        push(lesson, "fill", sent.en, 0.65 + lengthHard,
          (rand, id) => fillExerciseFor(lesson, sent, rand, id), sent.en, sent.en);
      }
      if (words <= 8) {
        push(lesson, "typing", sent.en, 0.8 + lengthHard,
          (_rand, id) => typingExerciseFor(lesson, sent, id), sent.id, sent.en);
      }
    }
    push(lesson, "grammar", lesson.grammar.q, 0.7,
      (rand, id) => grammarExerciseFor(lesson, rand, id),
      lesson.grammar.q, lesson.grammar.answer);
    if (lesson.dialogue) {
      const dialogue = lesson.dialogue;
      push(lesson, "conversation", dialogue.line, 0.5,
        (rand, id) => dialogueExerciseFor(lesson, rand, id) as Exercise,
        dialogue.line, dialogue.answer);
    }
    if (lesson.reading) {
      const reading = lesson.reading;
      push(lesson, "reading", `${reading.text} — ${reading.q}`, 0.85,
        (rand, id) => readingExerciseFor(lesson, rand, id) as Exercise,
        reading.text, reading.answer);
    }
  }
  lessonCandidateCache.set(lesson, out);
  return out;
}

/** Kandidat verb + Bank Kata; hanya tergantung ambang kesulitan. */
function staticCandidates(difficulty: number): Candidate[] {
  // Ambang yang benar-benar mengubah isi: varian verb/bank berubah di
  // 0,75 dan level bank yang ikut berubah tiap difficulty melewati
  // cefrIdx - 0,6. Di luar ambang itu isinya identik.
  const includedLevels = [0, 1, 2, 3, 4].filter((i) => i <= difficulty + 0.6).length;
  const bucket = `${difficulty < 0.75 ? 0 : 1}:${includedLevels}`;
  const cached = staticCandidateCache.get(bucket);
  if (cached) return cached;
  const out: Candidate[] = [];
  // Verb: pemula kenal arti dulu; verb 2/3 masuk saat kesulitan naik.
  const verbVariants: { variant: VerbVariant; hardness: number; type: ExerciseType }[] =
    difficulty < 0.75
      ? [
          { variant: "arti", hardness: 0.35, type: "reading" },
          { variant: "terjemah", hardness: 0.55, type: "builder" },
          { variant: "dengar", hardness: 0.3, type: "listening" },
          { variant: "ketik", hardness: 0.6, type: "typing" },
        ]
      : [
          { variant: "verb2", hardness: 0.7, type: "grammar" },
          { variant: "verb3", hardness: 0.8, type: "grammar" },
          { variant: "isi", hardness: 0.75, type: "fill" },
          { variant: "ketik2", hardness: 0.9, type: "typing" },
          { variant: "balik", hardness: 0.85, type: "grammar" },
          { variant: "kalimat-benar", hardness: 0.8, type: "grammar" },
          { variant: "arti", hardness: 0.35, type: "reading" },
        ];
  for (const verb of VERBS) {
    for (const { variant, hardness, type } of verbVariants) {
      if (variant === "kalimat-benar" && verb.v1 === verb.v2) continue;
      const key = `verb:${type}:${variant}:${verb.v1}`.slice(0, 200);
      out.push({
        key,
        target: verb.v1,
        keyId: candidateId("k", key),
        targetId: candidateId("t", verb.v1),
        type,
        tag: "verb",
        word: verb.v1.toLowerCase(),
        lessonIndex: -1,
        cefrIdx: difficulty < 0.75 ? 0 : 1,
        hardness,
        build: (rand, id) => verbExerciseFor(verb, variant, rand, id),
      });
    }
  }
  // Bank Kata: kata sesuai tingkat pengguna. Level di atas kesulitan
  // pengguna tidak ikut; level lama tetap ikut sebagai pengulangan
  // berjarak, tapi bobotnya lebih kecil (lihat practiceExercises).
  // r40: Bank Kata dilatih di dalam kalimat contohnya, bukan arti
  // kata lepas: dengar kalimat, baca konteks, lengkapi kalimat,
  // tulis isian dari ingatan, susun kalimat, ucapkan kalimat.
  const bankVariants: { variant: BankVariant; hardness: number; type: ExerciseType }[] = [
    { variant: "dengar-kalimat", hardness: 0.3, type: "listening" },
    { variant: "baca-konteks", hardness: 0.4, type: "reading" },
    { variant: "isi", hardness: 0.5, type: "fill" },
    { variant: "ketik-isi", hardness: 0.6, type: "typing" },
    { variant: "ucap-kalimat", hardness: 0.7, type: "speaking" },
    { variant: "susun", hardness: 0.65, type: "builder" },
  ];
  for (const word of BANK_WORDS) {
    const cefrIdx = CEFR_IDX[word.level] ?? 0;
    if (cefrIdx > difficulty + 0.6) continue;
    const variants = [...bankVariants];
    if (word.v2 && difficulty >= 0.75) {
      variants.push(
        { variant: "verb2", hardness: 0.7, type: "grammar" },
        { variant: "verb3", hardness: 0.8, type: "grammar" },
      );
    }
    for (const { variant, hardness, type } of variants) {
      if (variant === "isi"
        && !word.example.toLowerCase().includes(word.en.toLowerCase())) continue;
      if (variant === "susun" && word.example.split(" ").length > 9) continue;
      const key = `bank:${type}:${variant}:${word.en.toLowerCase()}:${word.level}`;
      out.push({
        key,
        target: word.en.toLowerCase(),
        keyId: candidateId("k", key),
        targetId: candidateId("t", word.en.toLowerCase()),
        type,
        tag: "bank",
        word: word.en.toLowerCase(),
        lessonIndex: -1,
        cefrIdx,
        hardness,
        build: (rand, id) => bankExerciseFor(word, variant, rand, id),
      });
    }
  }
  staticCandidateCache.set(bucket, out);
  return out;
}

/**
 * Semua kandidat soal dari pelajaran yang dibuka + verb + Bank Kata.
 * r99 audit pemula: kandidat bank/verb HANYA kata yang sudah
 * diajarkan (kosakata pelajaran terbuka + vocabLearned). Dulu semua
 * kata Bank Kata level pengguna ikut, jadi pemula 0/81 di Latihan
 * Cepat diuji kalimat kamar/husband/noodle yang belum pernah
 * diajarkan — separuh sesi materi asing.
 */
function practiceCandidates(
  lessons: FlatLesson[], difficulty: number, taughtWords: ReadonlySet<string>,
): Candidate[] {
  const out: Candidate[] = [];
  for (const lesson of lessons) out.push(...lessonCandidates(lesson));
  for (const c of staticCandidates(difficulty)) {
    if (c.word && taughtWords.has(c.word)) out.push(c);
  }
  return out;
}


// ---- Soal dari Bank Kata (wordbank.ts) ----
// Kata yang sama dilatih di dalam kalimat contohnya (r40): dengar
// kalimat, baca konteks, lengkapi kalimat, tulis isian dari ingatan,
// susun kalimat, ucapkan kalimat, dan bentuk verb 2/3 untuk kata
// kerja. Distraktor hanya dari tema+level yang sama, jadi pemula
// tidak melihat pilihan level atas.
type BankVariant =
  | "dengar-kalimat" | "baca-konteks" | "isi" | "ketik-isi"
  | "ucap-kalimat" | "susun" | "verb2" | "verb3";

function bankPool(word: BankWord): BankWord[] {
  return bankWords(word.level, word.themeId);
}

function bankExerciseFor(
  word: BankWord, variant: BankVariant, rand: () => number, id: string,
): Exercise {
  const pool = bankPool(word);
  const rate = cefrRate(word.level);
  const base = {
    id, tag: "bank", cefr: word.level, speakRate: rate,
    ajar: `Kata dari Bank Kata. Contoh pemakaiannya: "${word.example}" = "${word.exampleId}".`,
    mistakeEn: word.en, mistakeId: word.id,
  };
  const example = word.example.replace(/[.!?]+$/, "");
  const exampleId = word.exampleId.replace(/[.!?]+$/, "");
  switch (variant) {
    case "dengar-kalimat":
      return { ...base, type: "listening",
        instruction: "Dengarkan kalimatnya, lalu pilih artinya",
        ajar: "Satu kalimat bahasa Inggris akan diucapkan. Ketuk tombol biru besar, boleh berkali-kali. Kalau tidak bunyi, putar lagi atau ketuk Lihat tulisannya.",
        prompt: "", sub: "Tekan tombol suara untuk mendengar kalimatnya",
        answer: word.exampleId,
        options: optionsFor(word.exampleId, pool.map((w) => w.exampleId), rand),
        speakText: word.example,
        explain: `Yang kamu dengar: "${word.example}" artinya "${word.exampleId}". Kata kuncinya "${word.en}" = "${word.id}".` };
    case "baca-konteks":
      return { ...base, type: "reading",
        instruction: "Baca kalimatnya, lalu jawab",
        ajar: `Kata "${word.en}" hidup di dalam kalimat ini. Baca kalimatnya, jangan hafalkan katanya sendirian.`,
        prompt: `Apa arti "${word.en}" di kalimat ini?`,
        sub: word.example,
        answer: word.id,
        options: optionsFor(word.id, pool.map((w) => w.id), rand),
        speakText: word.example,
        explain: `"${word.en}" artinya "${word.id}". Kalimatnya: "${word.example}" (${word.exampleId})` };
    case "ketik-isi":
      return { ...base, type: "typing", recall: true,
        instruction: "Dari ingatan: tulis kata yang hilang di kalimat ini",
        ajar: `Kata yang hilang artinya "${word.id}". ${petunjukKata(word.en)}`,
        prompt: `${blankWordInSentence(word.example, word.en)} (${word.exampleId})`,
        answer: wordFormInSentence(word.example, word.en),
        speakText: word.example,
        explain: `"${word.en}" artinya "${word.id}". Kalimat lengkap: "${word.example}" (${word.exampleId})` };
    case "ucap-kalimat":
      return { ...base, type: "speaking", recall: true,
        instruction: "Ucapkan kalimatnya dalam bahasa Inggris",
        ajar: `Kalimat ini memakai kata "${word.id}". ${petunjukKalimat(example)} Kalau lupa, pakai tombol Bantuan.`,
        prompt: exampleId,
        sub: "Artinya tertulis di atas. Ucapkan kalimat bahasa Inggrisnya.",
        answer: example, speakText: word.example,
        explain: `"${word.example}" artinya "${word.exampleId}". Kata kuncinya "${word.en}" = "${word.id}".` };
    case "isi": {
      const shown = blankWordInSentence(word.example, word.en);
      // r25: ajar bawaan memuat kalimat contoh utuh, jadi kata yang
      // hilang tinggal disalin dari kartu di atas soal.
      return { ...base, type: "fill", instruction: "Lengkapi kalimat yang kosong",
        ajar: `Baca artinya dulu: "${word.exampleId}". Bagian ${garisKosongUntuk(word.en)} itu ${sebutanJumlahKata(word.en)} bahasa Inggris yang hilang dari kalimatnya. Pilih yang membuat kalimatnya cocok dengan artinya.`,
        prompt: shown, sub: word.exampleId, answer: word.en,
        options: optionsFor(word.en, pool.map((w) => w.en), rand),
        speakText: word.example,
        explain: `Kata yang tepat: "${word.en}" (${word.id}). Kalimat lengkap: "${word.example}"` };
    }
    case "susun": {
      const words = example.split(" ");
      let shuffled = shuffle(words, rand);
      if (shuffled.join(" ") === example && words.length > 2) shuffled = [...words].reverse();
      // r25: ajar bawaan menulis kalimat contoh utuh persis yang
      // harus disusun — urutannya tinggal disalin.
      return { ...base, type: "builder", instruction: "Susun kata menjadi kalimat yang benar",
        ajar: "Urutan bahasa Inggris: siapa/apa dulu, lalu kata kerja, lalu sisanya. Susun mengikuti artinya di layar ini.",
        prompt: exampleId, answer: example, words: shuffled, speakText: example,
        explain: `Kalimat yang benar: "${example}" = "${exampleId}".` };
    }
    case "verb2":
      return { ...base, type: "grammar",
        instruction: "Pilih verb 2 (bentuk kemarin) yang benar",
        ajar: `Verb 1 untuk sekarang atau biasa, verb 2 untuk kemarin, verb 3 sesudah have/has (sudah/pernah) atau sesudah be untuk pasif (was eaten, is broken). Kata ini: "${word.en}" = "${word.id}".`,
        prompt: `${word.en} (verb 1) -> ${garisKosongUntuk(word.v2 as string)} (verb 2, kemarin)`,
        answer: word.v2 as string,
        options: optionsFor(word.v2 as string,
          [word.en, word.v3 as string, bentukIng(word.en), bentukS(word.en)], rand),
        speakText: word.v2,
        explain: `"${word.en}" (${word.id}): verb 1 ${word.en} untuk sekarang, verb 2 ${word.v2} untuk kemarin, verb 3 ${word.v3} untuk sudah/pernah (setelah have/has).` };
    case "verb3":
      return { ...base, type: "grammar",
        instruction: "Pilih verb 3 (setelah have/has) yang benar",
        ajar: `Sesudah have/has selalu verb 3, artinya sudah atau pernah. Contoh: "I have eaten" = "Saya sudah makan". Kata ini: "${word.en}" = "${word.id}".`,
        prompt: `I have ${garisKosongUntuk(word.v3 as string)} . (${word.en} = ${word.id})`,
        answer: word.v3 as string,
        options: optionsFor(word.v3 as string,
          [word.en, word.v2 as string, bentukIng(word.en), bentukS(word.en)], rand),
        speakText: word.v3,
        explain: `"${word.en}" (${word.id}): verb 3-nya ${word.v3}, dipakai setelah have/has untuk sudah/pernah. Verb 2-nya ${word.v2} untuk kemarin.` };
    default:
      return { ...base, type: "reading",
        instruction: "Baca kalimatnya, lalu jawab",
        prompt: `Apa arti "${word.en}" di kalimat ini?`,
        sub: word.example, answer: word.id,
        options: optionsFor(word.id, pool.map((w) => w.id), rand),
        speakText: word.example,
        explain: `"${word.en}" artinya "${word.id}". Contoh: "${word.example}" (${word.exampleId})` };
  }
}

export type PracticeMode = "quick" | "challenge";

export type PracticeOptions = {
  mode: PracticeMode;
  count: number;
  /** Materi yang sudah dibuka (selesai + pelajaran berikutnya). */
  lessons: FlatLesson[];
  /** Pelajaran fokus Latihan Cepat (materi terakhir); boleh kosong. */
  focusLessonId?: string;
  /** Tipe soal terlemah pengguna, dibantu lebih sering di Latihan Cepat. */
  weakestType?: string | null;
  /** Kunci soal yang baru saja muncul (lama -> baru), untuk dihindari. */
  recent?: string[];
  /** Tingkat kesulitan 0-4 (A1-C1) dari cek level + adaptif. */
  difficulty?: number;
  /** Kata yang sudah diajarkan di luar pelajaran terbuka (vocabLearned). */
  taughtWords?: readonly string[];
  /** Seed tetap untuk pengujian; kosong = acak baru tiap sesi. */
  seed?: string;
};

/**
 * Bangun satu sesi Latihan Cepat (fokus, 6 soal) atau Tantangan Campuran
 * (luas + verb, 10 soal). Target tidak berulang dalam sesi, soal yang
 * baru saja muncul dihindari, tipe soal beragam dan urutannya berganti.
 */
export function practiceExercises(opts: PracticeOptions): Exercise[] {
  const count = Math.max(1, opts.count);
  const difficulty = Math.min(4, Math.max(0, opts.difficulty ?? 0));
  const lessons = opts.lessons.length > 0 ? opts.lessons : ALL_LESSONS.slice(0, 1);
  const rand = rng(opts.seed ?? freshSeed(opts.mode));
  const taughtWords = new Set<string>();
  for (const lesson of lessons) {
    for (const w of lesson.vocab) taughtWords.add(w.en.toLowerCase());
  }
  for (const w of opts.taughtWords ?? []) taughtWords.add(w.toLowerCase());
  const candidates = practiceCandidates(lessons, difficulty, taughtWords);

  // Jendela anti-berulang: soal terakhir yang dihindari. Cukup besar agar
  // beberapa sesi berurutan berganti, tidak sebesar bank soal pemula.
  const recent = opts.recent ?? [];
  const avoidWindow = recent.slice(-(opts.mode === "challenge" ? 48 : 36));
  const recentRank = new Map<string, number>();
  avoidWindow.forEach((key, i) => recentRank.set(key, i));

  const maxIndex = Math.max(...lessons.map((l) => l.index), 0);
  const targetHardness = 0.12 + difficulty * 0.17;
  const lessonCapFor = (c: Candidate): number => {
    if (opts.mode === "quick") {
      // Latihan Cepat memang fokus: materi terakhir boleh mendominasi,
      // materi lain hanya selingan.
      return c.lessonId && c.lessonId === opts.focusLessonId
        ? Math.ceil(count * 0.85)
        : Math.max(2, Math.ceil(count / 3));
    }
    // Tantangan menyebar: bila materi terbuka banyak, satu pelajaran
    // maksimal 2 soal agar sesi menyentuh banyak pelajaran berbeda.
    return lessons.length >= 6
      ? 2
      : lessons.length >= 4
        ? Math.ceil(count / 2)
        : lessons.length >= 2
          ? Math.ceil(count * 0.75)
          : count;
  };
  const weighted = candidates.map((c) => {
    let weight = 1;
    // Kesesuaian level materi dengan kesulitan pengguna.
    const levelDiff = c.cefrIdx - difficulty;
    // r40: bentuk soal konteks lebih berat di semua level, jadi
    // kesesuaian LEVEL materi harus lebih tegas agar kesulitan yang
    // naik benar-benar mengambil materi lebih tinggi, bukan hanya
    // bentuk soal yang lebih berat di level lama.
    weight *= Math.exp(-(levelDiff * levelDiff) / 1.1);
    if (levelDiff > 0.6) weight *= 0.35;
    // Kesesuaian berat bentuk soal (ketik/susun lebih berat dari arti).
    const hardDiff = c.hardness - targetHardness;
    weight *= Math.exp(-(hardDiff * hardDiff) / 0.09);
    if (opts.mode === "quick") {
      // Fokus materi terakhir; materi lain tetap sesekali muncul.
      // Bobot naik mengikuti banyaknya materi terbuka agar fokusnya
      // tidak tenggelam saat pool sudah besar.
      if (opts.focusLessonId && c.lessonId === opts.focusLessonId) {
        weight *= 18 + lessons.length * 1.6;
      }
      else if (c.lessonIndex >= maxIndex - 1) weight *= 2;
      // Bantu tipe terlemah lebih sering, tanpa mendominasi sesi.
      if (opts.weakestType && c.type === opts.weakestType) weight *= 2.4;
      // Verb hanya sesekali di latihan cepat; rumahnya di Tantangan/Kuis Verb.
      if (c.tag === "verb") weight *= 0.35;
      // Bank kata jadi selingan pengulangan; fokus tetap materi terakhir.
      // Bobot per kandidat turun sesudah gelombang r35 (bank A1
      // 225 -> 544 kata): tanpa ini jumlah kandidat bank yang besar
      // menenggelamkan fokus materi terakhir di Latihan Cepat.
      if (c.tag === "bank") weight *= 0.15;
    } else {
      // Tantangan: menyebar ke semua materi terbuka, sedikit condong terbaru.
      weight *= 1 + (maxIndex > 0 ? (c.lessonIndex / maxIndex) * 0.25 : 0);
      if (c.tag === "verb") weight *= 1.6;
      // Tantangan Campuran menarik banyak kata dari Bank Kata sesuai level.
      if (c.tag === "bank") weight *= 2.2;
    }
    // Acak berbobot (Efraimidis-Spirakis): urutan berganti tiap sesi,
    // kandidat berbobot besar cenderung di depan.
    const score = Math.pow(Math.max(rand(), 1e-9), 1 / Math.max(weight, 1e-6));
    return {
      c,
      score,
      keyId: c.keyId,
      targetId: c.targetId,
      recentRank: recentRank.get(c.key) ?? -1,
      cap: lessonCapFor(c),
    };
  });
  // Saring kandidat teratas (r6): pemilihan memindai pool tiap soal,
  // jadi pool dibatasi 1.200 skor tertinggi + 80 bank + 80 verb
  // teratas (kuota bank/verb tetap terpenuhi) + semua soal yang baru
  // muncul (untuk jalan terakhir anti-berulang). Kandidat di luar itu
  // praktis tidak pernah terpilih (pengali keragaman maksimal 1,7x).
  const pool = (() => {
    // Penyaringan hanya menguntungkan sesi panjang (Intensive);
    // sesi 6-12 soal lebih cepat memindai langsung.
    if (weighted.length <= 1500 || count < 18) return weighted;
    const sorted = [...weighted].sort((a, b) => b.score - a.score);
    const keep = new Set(sorted.slice(0, 1200));
    let bankKept = 0;
    let verbKept = 0;
    for (const w of sorted) {
      if (bankKept < 80 && w.c.tag === "bank") { keep.add(w); bankKept += 1; }
      if (verbKept < 80 && w.c.tag === "verb") { keep.add(w); verbKept += 1; }
      if (bankKept >= 80 && verbKept >= 80) break;
    }
    for (const w of weighted) if (w.recentRank >= 0) keep.add(w);
    return weighted.filter((w) => keep.has(w));
  })();

  const typeCap = 2;
  const verbCap = opts.mode === "challenge" && difficulty >= 1 ? 2 : 1;
  // Bank kata besar tidak boleh menenggelamkan fokus Latihan Cepat,
  // dan Tantangan tetap campuran materi pelajaran + bank kata.
  const bankCap = opts.mode === "challenge" ? Math.ceil(count * 0.4) : 2;
  const bankTarget = opts.mode === "challenge" ? 3 : 1;
  const verbTarget = opts.mode === "challenge" ? (difficulty >= 1 ? 2 : 1) : 0;
  const chosen: Candidate[] = [];
  // Flag numerik, bukan Set string: pemindaian pemilihan berjalan
  // belasan ribu kandidat x jumlah soal, dan pencarian string di
  // tiap langkah adalah penyebab utama macet sesaat di HP (r6).
  const usedKeyIds = new Uint8Array(candidateIds.size + candidates.length);
  const usedTargetIds = new Uint8Array(candidateIds.size + candidates.length);
  const typeCounts: Record<string, number> = {};
  const lessonCounts = new Int16Array(ALL_LESSONS.length);
  let verbCount = 0;
  let bankCount = 0;

  type Weighted = (typeof weighted)[number];
  const eligible = (w: Weighted, relax: number): boolean => {
    const c = w.c;
    if (usedKeyIds[w.keyId]) return false;
    // Target sama tidak boleh dua kali dalam satu sesi (dilonggarkan
    // hanya bila bank soal benar-benar kehabisan target).
    if (relax < 3 && usedTargetIds[w.targetId]) return false;
    if (relax < 2 && (typeCounts[c.type] ?? 0) >= typeCap) return false;
    // Verb ikut serta, tapi tidak mendominasi sesi.
    if (relax < 3 && c.tag === "verb" && verbCount >= verbCap) return false;
    if (relax < 2 && c.tag === "bank" && bankCount >= bankCap) return false;
    if (relax < 1 && c.lessonIndex >= 0 && (lessonCounts[c.lessonIndex] ?? 0) >= w.cap) return false;
    return true;
  };
  const take = (w: Weighted) => {
    const c = w.c;
    chosen.push(c);
    usedKeyIds[w.keyId] = 1;
    usedTargetIds[w.targetId] = 1;
    typeCounts[c.type] = (typeCounts[c.type] ?? 0) + 1;
    if (c.tag === "verb") verbCount += 1;
    if (c.tag === "bank") bankCount += 1;
    if (c.lessonIndex >= 0) lessonCounts[c.lessonIndex] = (lessonCounts[c.lessonIndex] ?? 0) + 1;
  };
  // Pilih kandidat terbaik berikutnya; tipe yang belum muncul diberi
  // dorongan agar satu sesi benar-benar beragam bentuk soalnya.
  // tagFilter: hanya kandidat bertag itu (bank/verb) atau null = semua;
  // kandidat yang baru muncul (recentRank >= 0) selalu dilewati di sini.
  const pickNext = (tagFilter: string | null, relax: number): boolean => {
    let best: Weighted | null = null;
    let bestScore = -1;
    for (const w of pool) {
      if (w.recentRank >= 0) continue;
      if (tagFilter !== null && w.c.tag !== tagFilter) continue;
      if (!eligible(w, relax)) continue;
      const seen = typeCounts[w.c.type] ?? 0;
      const eff = w.score * (seen === 0 ? 1.7 : seen === 1 ? 0.5 : 0.2);
      if (eff > bestScore) {
        bestScore = eff;
        best = w;
      }
    }
    if (!best) return false;
    take(best);
    return true;
  };

  // 0) Selalu ada soal Bank Kata sesuai level (pengulangan kata lama
  //    dalam bentuk baru), tanpa mendominasi sesi.
  while (bankCount < bankTarget && chosen.length < count) {
    if (!pickNext("bank", 0)) break;
  }
  // 1) Tantangan Campuran selalu memuat soal verb.
  while (verbCount < verbTarget && chosen.length < count) {
    if (!pickNext("verb", 0)) break;
  }
  // 2) Isi sesi menghindari soal yang baru saja muncul. Bank kecil
  //    (pemula 1 pelajaran) melonggarkan batas bertahap: batas pelajaran
  //    dulu, lalu soal lama (paling lama tidak muncul) demi keragaman
  //    tipe, baru batas tipe, dan terakhir target berulang.
  const stale = pool
    .filter((w) => w.recentRank >= 0)
    .sort((a, b) => a.recentRank - b.recentRank);
  const fillFresh = (relax: number) => {
    while (chosen.length < count && pickNext(null, relax)) {
      // terus ambil sampai tidak ada kandidat yang memenuhi syarat
    }
  };
  const fillStale = (relax: number, protectLastSession = false) => {
    for (const w of stale) {
      if (chosen.length >= count) break;
      // Soal sesi terakhir tidak dipakai lagi demi keragaman tipe;
      // hanya sebagai jalan terakhir bila bank benar-benar habis.
      if (protectLastSession && w.recentRank >= avoidWindow.length - count) continue;
      if (eligible(w, relax)) take(w);
    }
  };
  fillFresh(0);
  fillFresh(1);
  if (chosen.length < count) fillStale(0, true);
  if (chosen.length < count) fillStale(1, true);
  if (chosen.length < count) fillFresh(2);
  if (chosen.length < count) fillStale(2);
  if (chosen.length < count) fillFresh(3);
  if (chosen.length < count) fillStale(3);

  // Urutan soal berganti tiap sesi, tapi soal pembuka dibuat ringan
  // (arti/dengar) agar pemula tidak langsung dihantam soal ketik.
  const ordered = shuffle(chosen, rand);
  const lightIdx = ordered.findIndex((c) => c.hardness <= 0.35);
  if (lightIdx > 0) {
    const [light] = ordered.splice(lightIdx, 1);
    if (light) ordered.unshift(light);
  }
  return ordered.map((c, i) => {
    const ex = c.build(rand, `${opts.mode === "quick" ? "q" : "ch"}${i}`);
    // Kunci riwayat = kunci kandidat, apa pun hasil acaknya (mis. kata
    // kosong yang terpilih di soal isi-kalimat), agar sesi berikutnya
    // benar-benar menghindari soal yang sama.
    return { ...ex, tag: ex.tag ?? c.tag, historyKey: c.key };
  });
}

/** Kunci riwayat untuk sekumpulan soal yang baru ditampilkan. */
export function practiceHistoryKeys(exercises: Exercise[]): string[] {
  return exercises.map((ex) => ex.historyKey ?? exerciseKey(ex));
}

/** Latihan campuran dari pelajaran yang sudah terbuka, tanpa target berulang. */
export function mixedExercises(lessons: FlatLesson[], count: number, seed: string): Exercise[] {
  const pool = lessons.length > 0 ? lessons : ALL_LESSONS.slice(0, 1);
  const difficulty = Math.max(...pool.map((l) => CEFR_IDX[l.unit.cefr] ?? 0));
  return practiceExercises({
    mode: "challenge",
    count,
    lessons: pool,
    difficulty,
    seed: freshSeed(seed),
  });
}

export function listeningSet(lessons: FlatLesson[], count = 8): Exercise[] {
  const rand = rng(freshSeed("listen"));
  const pool = lessons.length > 0 ? lessons : ALL_LESSONS.slice(0, 1);
  const sentences = shuffle(
    pool.flatMap((lesson) => lessonSentences(lesson)
      .map((sent) => ({ lesson, sent }))),
    rand,
  );
  const seen = new Set<string>();
  const unique = sentences.filter(({ sent }) => {
    const key = sent.en.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const chosen = unique.length >= count
    ? unique.slice(0, count)
    : Array.from({ length: count }, (_, i) =>
      unique[i % Math.max(1, unique.length)] as (typeof unique)[number]);
  return chosen.map(({ lesson, sent }, i) =>
    listeningExerciseFor(lesson, sent, true, rand, `l${i}`));
}

export function speakingSet(
  lessons: FlatLesson[], count = 6, focusWords: readonly string[] = [],
): Exercise[] {
  const rand = rng(freshSeed("speak"));
  const pool = lessons.length > 0 ? lessons : ALL_LESSONS.slice(0, 1);
  const used = new Set<string>();
  // r40: kata yang sedang diulang muncul lagi di bicara — kalimat
  // yang memuat kata fokus dipilih lebih dulu, sisanya seperti biasa.
  const focus = focusWords.filter(Boolean);
  const focusSentences = focus.length > 0
    ? shuffle(pool.flatMap((lesson) => lessonSentences(lesson)
      .filter((sent) => focus.some((w) => textContainsWord(sent.en, w)))
      .map((sent) => ({ lesson, sent }))), rand)
    : [];
  return Array.from({ length: count }, (_, i) => {
    const hit = focusSentences.find(
      ({ sent }) => !used.has(sent.en.toLowerCase()));
    if (hit) {
      used.add(hit.sent.en.toLowerCase());
      const ex = speakingExerciseFor(hit.lesson, hit.sent, `s${i}`);
      ex.tag = "vocab-speak";
      ex.ajar = `Kalimat ini memakai kata yang sedang kamu ulang. ${ex.ajar}`;
      return ex;
    }
    return speakingExercise(pick(pool, rand), rand, `s${i}`, used);
  });
}

/**
 * Pool dialog/bacaan: yang sudah terbuka; bila masih sedikit, tambahkan hanya
 * dari level CEFR yang sama (bukan melompat ke materi jauh di depan).
 */
function sameLevelPool(
  lessons: FlatLesson[],
  has: (l: FlatLesson) => boolean,
): FlatLesson[] {
  const unlocked = lessons.filter(has);
  if (unlocked.length >= 3) return unlocked;
  const maxIndex = lessons.length > 0 ? Math.max(...lessons.map((l) => l.index)) : 0;
  const cefr = (ALL_LESSONS[maxIndex] as FlatLesson).unit.cefr;
  const sameLevel = ALL_LESSONS.filter((l) => l.unit.cefr === cefr && has(l));
  const merged = [...unlocked];
  for (const l of sameLevel) if (!merged.some((u) => u.id === l.id)) merged.push(l);
  return merged;
}

export function conversationSet(
  lessons: FlatLesson[], focusWords: readonly string[] = [],
): Exercise[] {
  const rand = rng(freshSeed("conv"));
  const pool = sameLevelPool(lessons, (l) => Boolean(l.dialogue));
  const focus = focusWords.filter(Boolean);
  // Dialog yang memuat kata ulanganmu tampil lebih dulu (r40).
  const scored = shuffle(pool, rand).map((lesson) => ({
    lesson,
    hits: focus.filter((w) => textContainsWord(
      `${lesson.dialogue?.line ?? ""} ${lesson.dialogue?.answer ?? ""}`, w)).length,
  })).sort((a, b) => b.hits - a.hits);
  return scored.slice(0, 6)
    .map(({ lesson }, i) => dialogueExerciseFor(lesson, rand, `c${i}`))
    .filter((e): e is Exercise => e !== null);
}

export function readingSet(lessons: FlatLesson[]): Exercise[] {
  const rand = rng(freshSeed("read"));
  const pool = sameLevelPool(lessons, (l) => Boolean(l.reading));
  return shuffle(pool, rand).slice(0, 5)
    .map((lesson, i) => readingExerciseFor(lesson, rand, `r${i}`))
    .filter((e): e is Exercise => e !== null);
}

/**
 * Review pengulangan berjeda (SRS) SEMUA materi yang jatuh tempo.
 * Kata tidak diulang sebagai kata lepas (r40): bentuknya berganti
 * mengikuti kotak SRS — tulis isian kalimat, ucapkan kalimatnya,
 * balas percakapan dengan kalimat itu, baca konteksnya, lalu susun
 * kalimatnya. Jadi kata yang sama muncul lagi di menulis, bicara,
 * percakapan, dan membaca, bukan cuma ditebak artinya. Materi
 * kalimat bergantian ketik/ucapkan; materi percakapan/bacaan lama
 * tetap dijawab dari ingatan tanpa pilihan.
 */
export function reviewExercises(items: SrsItem[]): Exercise[] {
  // r65: karantina yang sama dengan angka antrean di semua layar.
  // Butir yang sumbernya lengkap dibangun ulang utuh (dialog/bacaan/
  // grammar dengan pilihan aslinya; verb menjadi have/has + verb 3),
  // bukan ditampilkan sebagai potongan prompt yang kuncinya tidak
  // bisa disimpulkan. Butir cacat tidak ditampilkan dan tidak berulang.
  const seenPairs = new Set<string>();
  const valid = items.filter((m) => {
    const pair = reviewPairKey(m.en, m.id);
    if (seenPairs.has(pair)) return false;
    seenPairs.add(pair);
    return reviewItemUsable(m);
  });
  const sorted = [...valid].sort((a, b) => b.wrong - a.wrong || a.due - b.due).slice(0, 8);
  return sorted.map((m, i) => {
    const lesson = ALL_LESSONS.find((l) => l.id === m.lessonId);
    const base = {
      id: `rv${i}`,
      lessonId: m.lessonId || undefined,
      recall: true,
      mistakeEn: m.en, mistakeId: m.id,
    };
    const reconstruction = reviewReconstructionKind(m);
    if (reconstruction === "verb-forms") {
      const verb = VERBS.find((v) => v.v1.toLowerCase() === m.en.trim().toLowerCase());
      if (verb) {
        const ex = verbExerciseFor(verb, "have-benar", rng(`review-verb-${m.key}-${m.box}`), `rv${i}`);
        return {
          ...ex, ...base, type: "fill" as const, tag: "verb",
          instruction: "Ulangan: lengkapi have/has + verb 3",
        };
      }
    }
    if (reconstruction === "dialogue") {
      const source = ALL_LESSONS.find((l) => l.dialogue
        && reviewPairKey(l.dialogue.line, l.dialogue.answer)
          === reviewPairKey(m.en, m.id));
      if (source?.dialogue) {
        const dialogue = source.dialogue;
        return {
          ...base, type: "conversation" as const, tag: "vocab-conversation",
          instruction: "Ulangan percakapan: pilih balasan yang paling tepat",
          ajar: `Situasinya: ${dialogue.why} ${kataBantu(source, dialogue.line)}`,
          prompt: dialogue.line,
          sub: dialogue.lineId ?? "Pilih balasan yang cocok dengan kalimat di atas.",
          speaker: dialogue.speaker,
          answer: dialogue.answer,
          options: shuffle([...dialogue.options], rng(`review-dialogue-${m.key}-${m.box}`)),
          speakText: dialogue.line, speakRate: cefrRate(source.unit.cefr),
          explain: dialogue.why,
        };
      }
    }
    if (reconstruction === "reading") {
      const source = ALL_LESSONS.find((l) => l.reading
        && (reviewPairKey(l.reading.text, l.reading.answer)
            === reviewPairKey(m.en, m.id)
          || reviewPairKey(`${l.reading.text} — ${l.reading.q}`, l.reading.answer)
            === reviewPairKey(m.en, m.id)));
      if (source?.reading) {
        const reading = source.reading;
        return {
          ...base, type: "reading" as const, tag: "vocab-story",
          instruction: "Ulangan membaca: baca teksnya, lalu jawab",
          ajar: `Jawabannya ada di dalam teks, tidak perlu paham semua kata. ${kataBantu(source, reading.text)}`,
          prompt: reading.q,
          sub: reading.text,
          answer: reading.answer,
          options: shuffle([...reading.options], rng(`review-reading-${m.key}-${m.box}`)),
          speakText: reading.text, speakRate: cefrRate(source.unit.cefr),
          explain: `Jawaban yang tepat: "${reading.answer}". Teksnya: "${reading.text}"`,
        };
      }
    }
    if (reconstruction === "grammar") {
      const source = ALL_LESSONS.find((l) =>
        reviewPairKey(l.grammar.q.replace("___", l.grammar.answer), l.grammar.why)
          === reviewPairKey(m.en, m.id));
      if (source) {
        return {
          ...base, type: "grammar" as const, tag: "grammar",
          instruction: "Ulangan grammar: pilih kata untuk bagian kosong",
          ajar: `Aturannya: ${source.grammar.why} Bagian ${garisKosongUntuk(source.grammar.answer)} di kalimat bawah diisi ${sebutanJumlahKata(source.grammar.answer)} dari pilihan.`,
          prompt: source.grammar.q.replace("___", garisKosongUntuk(source.grammar.answer)),
          sub: `Dari pelajaran "${source.title}".`,
          answer: source.grammar.answer,
          options: shuffle([...source.grammar.options], rng(`review-grammar-${m.key}-${m.box}`)),
          speakText: m.en, speakRate: cefrRate(source.unit.cefr),
          explain: source.grammar.why,
        };
      }
    }

    const isWord = m.en.trim().split(/\s+/).length <= 3;
    // r60 A2: konteks pelajaran yang ditolak karena kata asing
    // tidak diganti diam-diam dengan konteks Bank Kata asing.
    const ctx = isWord
      ? lesson
        ? vocabContextFor(lesson, { en: m.en, id: m.id })
        : bankContextFor(m.en, m.id)
      : null;
    if (ctx && ctx.exampleId
      && blankWordInSentence(ctx.example, m.en) !== ctx.example) {
      const mode = (m.box + i) % 5;
      const rate = cefrRate(ctx.level);
      const asal = lesson ? ` dari pelajaran "${lesson.title}"` : "";
      if (mode === 0) {
        return {
          ...base, type: "typing" as const, tag: "vocab-write",
          instruction: "Ulangan: tulis kata yang hilang di kalimat ini",
          // r77: terjemahan kalimat tidak bocor di prompt ulangan;
          // artinya ada di petunjuk terlipat bila benar-benar lupa.
          ajar: `Kata yang hilang artinya "${m.id}"${asal}. Arti kalimatnya: "${ctx.exampleId}". ${petunjukKata(m.en)} Kalau benar-benar lupa, pakai tombol Bantuan — nanti dijadwalkan lagi, bukan dihukum.`,
          prompt: blankWordInSentence(ctx.example, m.en),
          answer: wordFormInSentence(ctx.example, m.en),
          speakText: ctx.example, speakRate: rate,
          explain: `"${m.en}" artinya "${m.id}". Kalimat lengkap: "${ctx.example}" (${ctx.exampleId})`,
        };
      }
      if (mode === 1 || mode === 2) {
        return {
          ...base, type: "speaking" as const,
          tag: mode === 2 ? "vocab-conversation" : "vocab-speak",
          speaker: mode === 2 ? "friend" as const : undefined,
          instruction: mode === 2
            ? "Ulangan ngobrol: balas dengan kalimat bahasa Inggrisnya"
            : "Ulangan: ucapkan kalimatnya dalam bahasa Inggris",
          ajar: `Kalimat ini memakai kata "${m.id}"${asal}. ${petunjukKalimat(ctx.example)} Kalau benar-benar lupa, pakai tombol Bantuan.`,
          prompt: ctx.exampleId,
          sub: "Artinya tertulis di atas. Ucapkan kalimat bahasa Inggrisnya dari ingatanmu.",
          answer: ctx.example.replace(/[.!?]+$/, ""),
          speakText: ctx.example, speakRate: rate,
          explain: `"${ctx.example}" artinya "${ctx.exampleId}". Kata kuncinya "${m.en}" = "${m.id}".`,
        };
      }
      if (mode === 3) {
        const rand = rng(`review-${m.key}-${m.box}`);
        const akhirTahap: Record<string, number> = {
          A1: 20, A2: 40, B1: 58, B2: 71, C1: 81,
        };
        const artiBersih = (x: string) => x.split("/")[0]?.trim() ?? x;
        const pool = (lesson
          ? unitVocab(lesson).map((w) => w.id)
          : CORE_PATH.slice(0, akhirTahap[ctx.level] ?? 20)
            .flatMap((l) => l.vocab.map((w) => w.id))).map(artiBersih);
        return {
          ...base, type: "reading" as const, tag: "vocab-story",
          instruction: "Ulangan membaca: baca kalimatnya, lalu jawab",
          ajar: `Kata "${m.en}" muncul lagi di dalam kalimat${asal}. Baca konteksnya, jangan hafalkan katanya sendirian.`,
          prompt: `Apa arti "${m.en}" di kalimat ini?`,
          sub: ctx.example,
          answer: m.id.split("/")[0]?.trim() ?? m.id,
          options: optionsFor(m.id.split("/")[0]?.trim() ?? m.id, pool, rand),
          speakText: ctx.example, speakRate: rate,
          explain: `"${m.en}" artinya "${m.id}". Kalimatnya: "${ctx.example}" (${ctx.exampleId})`,
        };
      }
      const sentence = ctx.example.replace(/[.!?]+$/, "");
      const words = sentence.split(" ");
      const rand = rng(`review-builder-${m.key}-${m.box}`);
      let shuffled = shuffle(words, rand);
      if (shuffled.join(" ") === sentence && words.length > 2) {
        shuffled = [...words].reverse();
      }
      return {
        ...base, type: "builder" as const, tag: "vocab-writing",
        instruction: "Ulangan menulis: susun kalimatnya",
        ajar: `Susun kalimat yang artinya "${ctx.exampleId}". Kata kuncinya artinya "${m.id}"${asal}.`,
        prompt: ctx.exampleId.replace(/[.!?]+$/, ""),
        answer: sentence,
        words: shuffled,
        speakText: ctx.example, speakRate: rate,
        explain: `Kalimatnya: "${ctx.example}" = "${ctx.exampleId}". Kata kuncinya "${m.en}" = "${m.id}".`,
      };
    }
    const speak = i % 2 === 1;
    return {
      ...base,
      type: speak ? "speaking" as const : "typing" as const,
      tag: speak ? "vocab-speak" : "vocab-write",
      instruction: speak
        ? "Ulangan: ucapkan bahasa Inggrisnya"
        : "Ulangan: ketik bahasa Inggrisnya",
      ajar: `Ini materi yang sudah pernah kamu pelajari${lesson ? ` di pelajaran "${lesson.title}"` : ""}, muncul lagi supaya ingatanmu makin kuat. ${m.en.includes(" ") ? petunjukKalimat(m.en) : petunjukKata(m.en)} Kalau benar-benar lupa, pakai tombol Bantuan — nanti dijadwalkan lagi, bukan dihukum.`,
      prompt: m.id,
      sub: speak
        ? "Ucapkan dari ingatanmu, jangan membaca jawaban."
        : "Kalimat Indonesianya tertulis di atas.",
      answer: m.en,
      speakText: m.en,
      explain: `"${m.id}" = "${m.en}".`,
    };
  });
}

export type VerbMode = "dasar" | "bentuk" | "kalimat" | "campuran";

export type VerbVariant =
  | "arti" | "terjemah" | "dengar" | "ketik"
  | "verb2" | "verb3" | "isi" | "ketik2" | "balik"
  | "kalimat-benar" | "have-benar" | "ucap";

/** Bentuk -ing sederhana untuk pengecoh se-kata di kuis Verb. */
function bentukIng(v1: string): string {
  if (v1.endsWith("ie")) return `${v1.slice(0, -2)}ying`;
  if (/[^aeiou]e$/.test(v1) && v1.length > 2) return `${v1.slice(0, -1)}ing`;
  if (/[^aeiou][aeiou][^aeiouwxy]$/.test(v1) && v1.length <= 4) {
    return `${v1}${v1.slice(-1)}ing`;
  }
  return `${v1}ing`;
}

/** Bentuk he/she/it untuk pengecoh se-kata (watch -> watches). */
function bentukS(v1: string): string {
  if (v1 === "have") return "has";
  if (/[^aeiou]y$/.test(v1)) return `${v1.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh|o)$/.test(v1)) return `${v1}es`;
  return `${v1}s`;
}

/** Satu soal verb dari satu kata kerja dan satu variasi bentuk soal. */
function verbExerciseFor(
  verb: Verb, variant: VerbVariant, rand: () => number, id: string,
): Exercise {
  // r25: soal bentuk verb (verb 2/3, isi kalimat kemarin, kalimat
  // benar) tidak boleh ditemani kalimat contoh utuh, karena contoh
  // itu memakai verb 2 — jawabannya tertulis di kartu konteks.
  // Soal arti/terjemah/ketik tetap dapat contoh kalimatnya.
  const bentuk = variant !== "arti" && variant !== "terjemah"
    && variant !== "ketik" && variant !== "ucap" && variant !== "dengar";
  // r40: verb dasar pun dipakai di dalam kalimat contohnya (baca
  // konteks, dengar kalimat, tulis isian), bukan arti kata lepas.
  // Ajar bawaan yang memuat kalimat utuh hanya untuk varian yang
  // tidak menanyakan kalimat itu sendiri.
  const base = {
    id,
    tag: "verb",
    ajar: bentuk
      ? `Aturannya: verb 1 untuk sekarang atau biasa, verb 2 untuk kemarin, verb 3 sesudah have/has (sudah/pernah) atau sesudah be untuk pasif (was eaten, is broken). Contoh polanya: ${verb.v1 === "eat" ? '"go" kemarin jadi "went", sudah pergi "have gone"' : '"eat" kemarin jadi "ate", sudah makan "have eaten"'}.`
      : `Kata kerja "${verb.v1}" dipakai di kalimat: "${verb.example}" = "${verb.exampleId}". Ingat: verb 1 sekarang/biasa, verb 2 kemarin, verb 3 sesudah have/has (sudah/pernah) atau sesudah be untuk pasif (was eaten, is broken).`,
    explain:
      `${verb.v1} → ${verb.v2} → ${verb.v3} artinya "${verb.id}". ` +
      `Verb 1 untuk sekarang/biasa, verb 2 untuk kemarin, verb 3 untuk sudah/pernah (have/has + verb 3) dan pasif (be + verb 3: was eaten, is broken).`,
    mistakeEn: verb.v1,
    mistakeId: `${verb.id} · ${verb.v1} → ${verb.v2} → ${verb.v3}`,
  };
  switch (variant) {
    case "arti":
      return {
        ...base, type: "reading",
        instruction: "Baca kalimatnya, lalu jawab",
        ajar: `Kata kerja "${verb.v1}" hidup di dalam kalimat ini. Verb 1 sekarang/biasa, verb 2 kemarin, verb 3 sesudah have/has.`,
        prompt: `Apa arti "${verb.v1}" di kalimat ini?`,
        sub: verb.example,
        answer: verb.id,
        options: optionsFor(verb.id, VERBS.map((x) => x.id), rand),
        speakText: verb.example, speakRate: 0.85,
      };
    case "terjemah": {
      const sentence = verb.example.replace(/[.!?]+$/, "");
      const words = sentence.split(" ");
      let shuffled = shuffle(words, rand);
      if (shuffled.join(" ") === sentence && words.length > 2) {
        shuffled = [...words].reverse();
      }
      return {
        ...base, type: "builder",
        instruction: "Susun kalimat kemarin ini",
        ajar: `Susun kalimat yang artinya "${verb.exampleId}". Kemarin memakai verb 2: ${verb.v1} menjadi ${verb.v2}.`,
        prompt: verb.exampleId.replace(/[.!?]+$/, ""),
        answer: sentence, words: shuffled,
        speakText: verb.example, speakRate: 0.85,
      };
    }
    case "dengar":
      return {
        ...base, type: "listening",
        instruction: "Dengarkan kalimatnya, lalu pilih artinya",
        ajar: "Satu kalimat bahasa Inggris akan diucapkan. Ketuk tombol biru besar, boleh berkali-kali. Kalau tidak bunyi, putar lagi atau ketuk Lihat tulisannya.",
        prompt: "",
        sub: "Tekan tombol suara untuk mendengar kalimatnya",
        answer: verb.exampleId,
        options: optionsFor(verb.exampleId, VERBS.map((x) => x.exampleId), rand),
        speakText: verb.example, speakRate: 0.85,
      };
    case "ketik":
      return {
        ...base, type: "typing", recall: true,
        instruction: "Dari ingatan: tulis kata yang hilang di kalimat ini",
        // read: verb 2 ejaannya sama dengan verb 1 tetapi dibaca
        // "red" — mengutip verb 1 di sini membocorkan jawabannya.
        ajar: verb.v1 === verb.v2
          ? `Kalimat kemarin memakai verb 2 dari kata "${verb.id}". Ejaannya sama dengan bentuk sekarang, tetapi dibaca berbeda: kemarin dibaca red. Ingat ejaannya dari contoh tadi.`
          : `Kalimat kemarin memakai verb 2 dari "${verb.v1}" (${verb.id}). ${petunjukKata(verb.v2)}`,
        prompt: `${blankWordInSentence(verb.example, verb.v2)} (${verb.exampleId})`,
        answer: verb.v2,
        speakText: verb.example, speakRate: 0.85,
      };
    case "verb2":
      return {
        ...base, type: "grammar",
        instruction: "Pilih verb 2 yang benar",
        prompt: `Verb 2 (kemarin) dari "${verb.v1}" (${verb.id}) adalah…`,
        answer: verb.v2,
        // r63 pengecoh se-kata: bentuk lain kata yang sama, bukan
        // kata kerja lain yang mustahil ketebak salahnya.
        options: optionsFor(verb.v2,
          [verb.v1, verb.v3, bentukIng(verb.v1), bentukS(verb.v1)], rand),
        speakText: verb.v2, speakRate: 0.85,
      };
    case "verb3":
      return {
        ...base, type: "grammar",
        instruction: "Pilih verb 3 yang benar",
        prompt: `Verb 3 (sudah/pernah) dari "${verb.v1}" (${verb.id}) adalah…`,
        answer: verb.v3,
        options: optionsFor(verb.v3,
          [verb.v1, verb.v2, bentukIng(verb.v1), bentukS(verb.v1)], rand),
        speakText: verb.v3, speakRate: 0.85,
      };
    case "isi":
      return {
        ...base, type: "fill",
        instruction: "Lengkapi kalimat kemarin ini",
        prompt: blankWordInSentence(verb.example, verb.v2),
        sub: verb.exampleId,
        answer: verb.v2,
        options: optionsFor(verb.v2, [verb.v1, verb.v3, ...VERBS.map((x) => x.v2)], rand),
        speakText: verb.example, speakRate: 0.85,
      };
    case "ketik2":
      return {
        ...base, type: "typing",
        instruction: "Tulis verb 2-nya (bentuk kemarin)",
        ajar: `Verb 2 dipakai untuk kemarin. Contoh kalimatnya: "${verb.example}" = "${verb.exampleId}". ${petunjukKata(verb.v2)}`,
        prompt: `Verb 2 dari "${verb.v1}" (${verb.id})`,
        answer: verb.v2,
        speakText: verb.v2, speakRate: 0.85,
      };
    case "balik":
      return {
        ...base, type: "grammar",
        ajar: `${base.ajar} Kata yang ditanyakan artinya "${verb.id}".`,
        instruction: "Ini verb 2 dari kata apa?",
        prompt: `"${verb.v2}" adalah verb 2 dari…`,
        answer: verb.v1,
        options: optionsFor(verb.v1, VERBS.map((x) => x.v1), rand),
        speakText: verb.v2, speakRate: 0.85,
      };
    case "kalimat-benar": {
      // Benar vs salah: kalimat kemarin harus memakai verb 2.
      const wrong = verb.example.replace(new RegExp(`\\b${verb.v2}\\b`), verb.v1);
      return {
        ...base, type: "grammar",
        instruction: "Kalimat mana yang benar?",
        prompt: `Kemarin = verb 2. "${verb.v1}" kemarin menjadi "${verb.v2}".`,
        answer: verb.example,
        options: shuffle([verb.example, wrong], rand),
        speakText: verb.example, speakRate: 0.85,
      };
    }
    case "have-benar": {
      // r62/r63: kuis benar-benar menguji have/has + verb 3 DI DALAM
      // kalimat berobjek, pengecohnya bentuk lain kata yang sama
      // (verb 1, verb 2, -ing), tanpa membocorkan bentuknya.
      const pakaiHas = Number(id.replace(/\D/g, "")) % 2 === 1;
      const subjek = pakaiHas ? "She has" : "I have";
      const contoh = verb.example.replace(/[.!?]+$/, "");
      const sesudahVerb2 = contoh.includes(` ${verb.v2} `)
        ? contoh.split(` ${verb.v2} `)[1] ?? ""
        : contoh.endsWith(` ${verb.v2}`) ? "" : "";
      const objek = sesudahVerb2
        .replace(/\b(yesterday|last night|this morning|early|all day|today)\b/g, "")
        .replace(/\s+/g, " ").trim();
      const ekor = objek ? ` ${objek}` : "";
      const correct = `${subjek} ${verb.v3}${ekor}.`;
      return {
        ...base, type: "fill",
        instruction: "Lengkapi: sudah/pernah = have/has + verb 3",
        prompt: `${subjek} ____${ekor}. (${verb.v1} = ${verb.id})`,
        sub: pakaiHas ? "She memakai has, bukan have." : "I memakai have, bukan has.",
        answer: verb.v3,
        options: optionsFor(verb.v3,
          [verb.v1, verb.v2, bentukIng(verb.v1), bentukS(verb.v1)], rand),
        speakText: correct, speakRate: 0.85,
      };
    }
    case "ucap":
      return {
        ...base, type: "speaking",
        instruction: "Ucapkan kalimat ini dengan lantang",
        prompt: verb.example,
        sub: verb.exampleId,
        answer: verb.example,
        speakText: verb.example, speakRate: 0.85,
      };
  }
}

/**
 * Kuis Verb sebagai jalur level sendiri:
 * - "dasar": kenal arti kata kerja (go = pergi) lewat dengar, pilih, tulis.
 * - "bentuk": verb 1/2/3 dan kapan memakainya (sekarang, kemarin, sudah).
 * - "kalimat": pilih kalimat yang benar, bukan yang salah.
 * - "campuran": semua jenis bergantian, termasuk speaking.
 * Selalu 8 soal dari 8 kata kerja berbeda agar tidak mengulang target.
 */
export function verbExercises(count = 8, mode: VerbMode = "campuran"): Exercise[] {
  const rand = rng(freshSeed(`verb-${mode}`));
  // Mode kalimat butuh bentuk yang terlihat beda (read/read/read tidak bisa
  // dijadikan soal benar-vs-salah), jadi kata seperti itu dilewati di mode ini.
  const pool = mode === "kalimat" ? VERBS.filter((verb) => verb.v1 !== verb.v2) : VERBS;
  const chosen = shuffle(pool, rand).slice(0, count);
  const patterns: Record<VerbMode, VerbVariant[]> = {
    dasar: ["arti", "terjemah", "dengar", "ketik"],
    // r65: have/has + verb 3 harus benar-benar ditemui, bukan
    // menunggu soal ketiga. Soal 1 = I have, soal 4 = She has.
    bentuk: ["have-benar", "verb2", "verb3", "have-benar", "ketik2", "balik", "isi", "verb2"],
    kalimat: ["have-benar", "have-benar", "kalimat-benar", "isi"],
    campuran: ["have-benar", "have-benar", "isi", "arti", "ketik2", "dengar", "balik", "ucap"],
  };
  const pattern = patterns[mode];
  return chosen.map((verb, i) =>
    verbExerciseFor(verb, pattern[i % pattern.length] as VerbVariant, rand, `vb${i}`));
}

export function answerMatches(given: string, expected: string): boolean {
  return normalizeAnswer(given) === normalizeAnswer(expected);
}

/**
 * r54: jawaban terbuka dengan data sendiri. Benar bila diawali pola
 * yang diajarkan dan ada datanya sesudah pola itu ("My name is
 * Budi", "I live in Jakarta"). Pola saja tanpa data ("My name is")
 * belum benar, dan huruf besar/tanda baca tidak dihukum.
 */
export function openAnswerMatches(given: string, prefixes: string[]): boolean {
  const g = normalizeAnswer(given);
  return prefixes.some((p) => {
    const pola = normalizeAnswer(p);
    return g.startsWith(`${pola} `) && g.slice(pola.length).trim().length > 0;
  });
}

/**
 * r54: soal ketik satu kata hilang menerima kata hilang itu SAJA
 * maupun kalimat penuh yang benar (spesifikasi Unit 1 langkah 5-6:
 * "kalimat penuh benar diterima, toleran huruf besar/tanda baca").
 * Kalimat penuhnya adalah speakText soal isian itu sendiri.
 */
/**
 * r56 ujian akhir Unit 1: perkenalan dengan data sendiri.
 * Ketik: dua baris/kalimat — nama sendiri, lalu asal atau tempat
 * tinggal sendiri. Bicara: nama + kabar + asal/tempat tinggal,
 * tanpa teks jadi. Yang dinilai pola tiap bagiannya; nama, kabar,
 * dan tempatnya bebas data pengguna sendiri. Huruf besar dan
 * tanda baca tidak dihukum.
 */
export function perkenalanSendiriMatches(
  given: string, mode: "ketik" | "bicara",
): boolean {
  const g = normalizeAnswer(given);
  if (!g) return false;
  const kabar = "fine|good|well|okay|ok|happy|tired|hungry|thirsty|sick";
  const adaNama = /\bmy name is [a-z]+/.test(g)
    || new RegExp(`\\bi am (?!${kabar}|very|from\\b)[a-z]+`).test(g);
  const adaKabar = new RegExp(`\\bi am (very )?(${kabar})\\b`).test(g);
  const adaTempat = /\bi am from [a-z]+/.test(g)
    || /\bi live in [a-z]+/.test(g);
  if (mode === "bicara") return adaNama && adaKabar && adaTempat;
  const bagian = given.split(/[\n.!?]+/).map((s) => s.trim()).filter(Boolean);
  return bagian.length >= 2 && adaNama && adaTempat;
}

export type TypingVerdict = {
  correct: boolean;
  alternative: boolean;
  typo?: { given: string; correct: string };
  example: string;
  note?: string;
};

const EJAAN_VARIAN: Record<string, string> = {
  colour: "color", color: "colour",
  favourite: "favorite", favorite: "favourite",
  organise: "organize", organize: "organise",
  centre: "center", center: "centre",
  travelled: "traveled", traveled: "travelled",
  practise: "practice", practice: "practise",
};

/**
 * r71 akar kunci jawaban (temuan vision r70 berulang: watched,
 * start, sun, luggage, rice, government, are/were, that, waiting,
 * film, snow, another, They're, watch, leaves, married, daughter,
 * will, fresh air ditolak padahal wajar). Tambal per kata tidak
 * pernah selesai; yang dibangun di sini MESINNYA, dari data yang
 * sudah ada di aplikasi sendiri:
 * 1. Bentuk kata yang sama: verb 1/2/3/-ing/-s dari VERBS + Bank
 *    Kata (watch/watched/watching/watches, leave/left/leaves,
 *    marry/married), be (am/is/are/was/were), have, do, will/shall/
 *    would, tunggal/jamak benda. Soal yang memang menuntut bentuk
 *    persis (verb 2/3, kemarin/sudah di kalimat penuh) tidak
 *    dilonggarkan — penjaganya di pemanggil.
 * 2. Sinonim kata umum dua arah (film=movie, luggage=baggage,
 *    government=administration, watch=see, snow=snowy, ...).
 * 3. Inti frasa: subjek+be/modal boleh lepas (They're married ->
 *    married, it will snow -> snow/will snow), artikel/possessive
 *    lepas (my daughter -> daughter, the government -> government),
 *    kata isi frasa pendek adalah inti yang sah.
 * 4. Inti sesuai yang ditanyakan prompt: gloss Indonesia kata itu
 *    (dari Bank Kata/pelajaran/verb) muncul di prompt pendek, maka
 *    kata Inggrisnya sendiri adalah jawaban inti yang wajar
 *    (prompt "matahari" -> sun, "salju" -> snow, "nasi" -> rice).
 *    Kalimat penuh tidak lolos satu kata: prompt panjang + kunci
 *    panjang tetap menuntut kalimatnya.
 */
const SINONIM_KATA: string[][] = [
  ["film", "movie"], ["luggage", "baggage"], ["government", "administration"],
  ["watch", "see"], ["watched", "saw"], ["watches", "sees"],
  ["watching", "seeing"], ["snow", "snowy"], ["sun", "sunny", "sunshine"],
  ["married", "wed"], ["another", "other"],
  ["will", "shall", "would"], ["fresh", "clean"],
  ["rice", "cooked rice"], ["rice", "steamed rice"], ["luggage", "bags"],
  ["start", "begin"], ["waiting", "wait"], ["leaves", "leaf"],
  ["government", "govt"], ["each", "every"], ["little", "small"],
  // r73: meminjamkan = loan (verb), sekelas tense-nya.
  ["lend", "loan"], ["lent", "loaned"], ["lends", "loans"],
  ["lending", "loaning"],
  // r77: varian wajar yang dulu ditolak lalu menunggu AI timeout.
  ["quickly", "fast"], ["game", "match"], ["games", "matches"],
  ["proud", "pleased"], ["medicine", "medication"],
  // r81 temuan vision r80: scared/afraid sama-sama "takut".
  ["scared", "afraid"], ["scary", "frightening"],
];

/**
 * r72 penjaga kelas kata: substitusi bentuk/sinonim di dalam kalimat
 * hanya bila posisi gramatikalnya tetap sah. Tanpa ini "The sun is
 * hot" menerima "The sunny is hot" dan "I am waiting" menerima
 * "I am wait" — jawaban salah grammar tidak boleh diajarkan benar.
 * Frasa sangat pendek (<=2 kata) tetap longgar: di sana yang dinilai
 * inti katanya (sunny -> sun, wait -> waiting), bukan kalimatnya.
 */
let bentukLampauSet: Set<string> | null = null;
function gantiKataGramatikal(
  w: string, baru: string, kata: string[], i: number,
): boolean {
  if (kata.length <= 2) return true;
  const sebelum = kata[i - 1] ?? "";
  const sesudah = kata[i + 1] ?? "";
  const be = ["am", "is", "are", "was", "were", "be", "been", "being"];
  const modal = ["will", "would", "shall", "can", "could", "must",
    "should", "may", "might", "to"];
  if (!bentukLampauSet) {
    bentukLampauSet = new Set<string>();
    for (const verb of VERBS) {
      bentukLampauSet.add(verb.v2);
      bentukLampauSet.add(verb.v3);
    }
  }
  const lampau = (x: string) => bentukLampauSet?.has(x) || /ed$/.test(x);
  // Kata sifat cuaca tidak menggantikan kata benda subjek/objek,
  // dan sebaliknya: sunny/snowy hanya adjektiva, sun/snow benda.
  if (["sunny", "snowy"].includes(baru) && w !== baru) {
    return false;
  }
  if (["sun", "snow", "sunshine", "sunlight"].includes(baru)
    && /^(sunn|snowy|snowies)/.test(w)) {
    return false;
  }
  // waiting/wait dan married/wed: sesudah be harus bentuk -ing/
  // adjektiva, bukan kata kerja dasar.
  if (be.includes(sebelum)
    && !/ing$/.test(baru) && !lampau(baru)
    && ["wait", "wed", "watch", "see", "start", "begin"].includes(baru)) {
    return false;
  }
  // Sesudah modal/to harus kata kerja dasar.
  if (modal.includes(sebelum)
    && (/ing$/.test(baru) || lampau(baru)
      || (baru.endsWith("s") && !baru.endsWith("ss")
        && bentukKataSama(w).includes(baru)
        && ["watches", "sees", "starts", "begins", "waits"].includes(baru)))) {
    return false;
  }
  // Subjek he/she/it: kata kerja dasar polos tidak sah (She leaf,
  // She watch); subjek i/you/we/they: bentuk -s/-ing polos tidak sah.
  if (["he", "she", "it"].includes(sebelum)
    && ["leaf", "watch", "see", "wait", "start", "begin", "leave"]
      .includes(baru)) {
    return false;
  }
  if (["i", "you", "we", "they"].includes(sebelum)
    && (/ing$/.test(baru)
      || ["watches", "sees", "starts", "begins", "waits", "leaves"]
        .includes(baru))) {
    return false;
  }
  // cooked/steamed rice tidak sesudah fried/some yang sudah
  // berpenjelas, dan tidak menggantikan rice di rice fields.
  if ((baru === "cooked rice" || baru === "steamed rice")
    && (["fried", "cooked", "steamed"].includes(sebelum)
      || sesudah === "fields" || sesudah === "field")) {
    return false;
  }
  void sesudah;
  return true;
}

const cacheSinonimKata = new Map<string, string[]>();
function sinonimKata(w: string): string[] {
  const tersimpan = cacheSinonimKata.get(w);
  if (tersimpan) return tersimpan;
  const hasil = new Set<string>();
  for (const grup of SINONIM_KATA) {
    if (grup.includes(w)) for (const lain of grup) if (lain !== w) hasil.add(lain);
  }
  const daftar = [...hasil];
  cacheSinonimKata.set(w, daftar);
  return daftar;
}

let petaBentukKata: Map<string, Set<string>> | null = null;
let kataKerjaDasar: Set<string> | null = null;
const KATA_FUNGSI = new Set([
  "a", "an", "the", "my", "your", "his", "her", "our", "their",
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "us", "them",
  "this", "that", "these", "those", "only", "just", "very", "really",
  "in", "on", "at", "to", "of", "for", "with", "from", "by", "about",
  "and", "or", "but", "if", "so", "as", "than", "then", "there", "here",
  "some", "any", "no", "not", "one", "two", "all", "every", "each",
]);
const cacheBentukKata = new Map<string, string[]>();
function bentukKataSama(w: string): string[] {
  const tersimpan = cacheBentukKata.get(w);
  if (tersimpan) return tersimpan;
  const hasilBentuk = bentukKataSamaHitung(w);
  cacheBentukKata.set(w, hasilBentuk);
  return hasilBentuk;
}

function bentukKataSamaHitung(w: string): string[] {
  if (!petaBentukKata) {
    petaBentukKata = new Map();
    const kelompok = (bentuk: string[]) => {
      const bersih = [...new Set(bentuk.map((b) => normalizeAnswer(b))
        .filter((b) => b && !b.includes(" ")))];
      for (const b of bersih) {
        const set = petaBentukKata?.get(b) ?? new Set<string>();
        for (const lain of bersih) if (lain !== b) set.add(lain);
        petaBentukKata?.set(b, set);
      }
    };
    for (const verb of VERBS) {
      kelompok([verb.v1, verb.v2, verb.v3,
        bentukIng(verb.v1), bentukS(verb.v1)]);
    }
    for (const word of BANK_WORDS) {
      if (word.v2 && !word.en.includes(" ")) {
        kelompok([word.en, word.v2, word.v3 ?? word.v2,
          bentukIng(word.en), bentukS(word.en)]);
      }
    }
    // Kata fungsi yang bentuknya satu keluarga.
    kelompok(["am", "is", "are", "was", "were", "be", "been", "being"]);
    kelompok(["have", "has", "had", "having"]);
    kelompok(["do", "does", "did", "done", "doing"]);
    kelompok(["will", "shall", "would"]);
    kelompok(["can", "could"]);
    kelompok(["marry", "married", "marries", "marrying"]);
    kelompok(["snow", "snows", "snowed", "snowing", "snowy"]);
    kelompok(["sun", "sunny", "sunshine", "sunlight"]);
    kelompok(["leaf", "leaves"]);
    kelompok(["child", "children"]);
    kelompok(["person", "people"]);
    kelompok(["man", "men"]);
    kelompok(["woman", "women"]);
    kelompok(["tooth", "teeth"]);
    kelompok(["foot", "feet"]);
  }
  if (KATA_FUNGSI.has(w)) return [];
  // Be/have/do/modal hanya bentuk keluarganya sendiri, bukan aturan
  // beraturan: am tidak jadi ams/amed (varian antara yang salah
  // grammar itu dulu menjembatani "I am waiting" -> "I am wait").
  if (["am", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did",
    "will", "shall", "would", "can", "could"].includes(w)) {
    return [...(petaBentukKata.get(w) ?? [])];
  }
  // Kata sifat tidak punya bentuk verb/jamak di mesin ini:
  // small -> smalls -> small dulu menghidupkan sifat sebagai inti.
  if (["small", "big", "large", "little", "hot", "cold", "new",
    "good", "bad", "red", "blue", "green", "black", "white",
    "grey", "gray", "old", "young", "happy", "sad", "fresh"]
    .includes(w)) return [];
  if (!kataKerjaDasar) {
    kataKerjaDasar = new Set<string>();
    for (const verb of VERBS) kataKerjaDasar.add(verb.v1);
    for (const word of BANK_WORDS) {
      if (word.v2 && !word.en.includes(" ")) kataKerjaDasar.add(word.en);
    }
  }
  const hasil = new Set<string>(petaBentukKata.get(w) ?? []);
  // Aturan beraturan umum: -ed/-ing/-s/-es/-ies dan sebaliknya,
  // supaya kata di luar daftar verb pun bentuknya dikenali.
  const dasar = new Set<string>([w]);
  if (/ied$/.test(w)) dasar.add(`${w.slice(0, -3)}y`);
  if (/ies$/.test(w)) dasar.add(`${w.slice(0, -3)}y`);
  if (/ing$/.test(w)) {
    dasar.add(w.slice(0, -3));
    dasar.add(`${w.slice(0, -3)}e`);
    if (/(.)\1ing$/.test(w)) dasar.add(w.slice(0, -4));
  }
  if (/ed$/.test(w)) {
    dasar.add(w.slice(0, -2));
    dasar.add(w.slice(0, -1));
    if (/(.)\1ed$/.test(w)) dasar.add(w.slice(0, -3));
  }
  if (/es$/.test(w)) dasar.add(w.slice(0, -2));
  if (/s$/.test(w) && !/ss$/.test(w)) dasar.add(w.slice(0, -1));
  for (const d of dasar) {
    if (d.length < 2 || KATA_FUNGSI.has(d)) continue;
    // Bentuk verb hanya untuk kata kerja yang dikenal data aplikasi
    // (watch/watched, wait/waiting, marry/married, leave/leaves);
    // kata benda hanya tunggal/jamak (daughter/daughters,
    // film/films) — bukan earthing/ouring yang mengada-ada dan
    // meledakkan jumlah varian.
    const kataKerja = kataKerjaDasar.has(d)
      || (petaBentukKata.get(d)?.size ?? 0) > 0;
    hasil.add(d);
    if (kataKerja) {
      hasil.add(bentukIng(d));
      hasil.add(bentukS(d));
      hasil.add(/[^aeiou]y$/.test(d) ? `${d.slice(0, -1)}ied`
        : /e$/.test(d) ? `${d}d` : `${d}ed`);
    } else if (!/(s|x|z|ch|sh)$/.test(d)) {
      hasil.add(bentukS(d));
    }
    for (const lain of petaBentukKata.get(d) ?? []) hasil.add(lain);
  }
  hasil.delete(w);
  return [...hasil];
}

let petaGlossKata: Map<string, Set<string>> | null = null;
function glossKata(w: string): string[] {
  const tersimpan = cacheGlossKata.get(w);
  if (tersimpan) return tersimpan;
  if (!petaGlossKata) {
    petaGlossKata = new Map();
    const tambahGloss = (en: string, id: string) => {
      const kunci = normalizeAnswer(en);
      if (!kunci || kunci.includes(" ")) return;
      const set = petaGlossKata?.get(kunci) ?? new Set<string>();
      for (const bagian of id.toLowerCase().split(/[/,;()]/)) {
        const bersih = bagian.trim().replace(/\s+/g, " ");
        if (bersih.length >= 3) set.add(bersih);
      }
      petaGlossKata?.set(kunci, set);
    };
    for (const word of BANK_WORDS) tambahGloss(word.en, word.id);
    for (const lesson of ALL_LESSONS) {
      for (const v of lesson.vocab) tambahGloss(v.en, v.id);
    }
    for (const verb of VERBS) tambahGloss(verb.v1, verb.id);
    // Kata fungsi/frasa yang glossnya tidak ada di bank sebagai
    // kata tunggal, tetapi prompt pendek memang menanyakannya.
    const manual: Record<string, string[]> = {
      another: ["lagi", "satu lagi", "lain"],
      that: ["itu"], this: ["ini"], will: ["akan"], they: ["mereka"],
      are: ["adalah"], were: ["adalah", "dulu"], was: ["adalah", "dulu"],
      married: ["menikah", "sudah menikah"], waiting: ["menunggu", "sedang menunggu"],
      watched: ["menonton", "sudah menonton"], watch: ["menonton", "melihat"],
      leaves: ["daun", "pergi", "berangkat"], daughter: ["anak perempuan", "putri"],
      luggage: ["koper", "bagasi", "barang bawaan"], rice: ["nasi", "beras", "padi", "sawah"],
      government: ["pemerintah"], film: ["film"], snow: ["salju"],
      sun: ["matahari"], start: ["mulai"], fresh: ["segar"], air: ["udara"],
      little: ["kecil", "sedikit"], some: ["sedikit", "beberapa"],
      saw: ["menonton", "melihat"], movie: ["film"],
      sunny: ["cerah"], daily: ["setiap hari", "harian"],
      each: ["setiap", "masing-masing", "tiap"],
      every: ["setiap", "masing-masing", "tiap"],
      party: ["pesta"], lend: ["meminjamkan", "pinjamkan"],
    };
    for (const [en, glosses] of Object.entries(manual)) {
      for (const g of glosses) tambahGloss(en, g);
    }
  }
  // r73 akar lent/party: bentuk infleksi mewarisi gloss kata
  // dasarnya. Bank hanya menyimpan gloss lend/party, jadi soal
  // "Dia meminjamkan sepedanya" -> "He lent ..." tidak pernah
  // mengenali lent sebagai kata yang disebut prompt, dan inti
  // katanya ditolak. Warisan hanya bila kata itu sendiri belum
  // punya gloss, supaya leaves (daun/pergi) tidak tertukar.
  let daftar = [...(petaGlossKata.get(w) ?? [])];
  if (daftar.length === 0) {
    const warisan = new Set<string>();
    for (const bentuk of bentukKataSama(w)) {
      for (const g of petaGlossKata.get(bentuk) ?? []) warisan.add(g);
    }
    daftar = [...warisan];
  }
  cacheGlossKata.set(w, daftar);
  return daftar;
}

const cacheGlossKata = new Map<string, string[]>();

let petaGlossBalik: Map<string, Set<string>> | null = null;
/** Kata Inggris lain yang gloss Indonesianya sama (good/fine/well
 *  sama-sama "baik"): dipakai prefilter verdict, bukan untuk
 *  membangkitkan varian bebas konteks. */
function kataGlossSama(w: string): string[] {
  glossKata(w);
  if (!petaGlossBalik && petaGlossKata) {
    petaGlossBalik = new Map();
    for (const [en, glosses] of petaGlossKata) {
      for (const g of glosses) {
        const set = petaGlossBalik.get(g) ?? new Set<string>();
        set.add(en);
        petaGlossBalik.set(g, set);
      }
    }
  }
  const hasil = new Set<string>();
  for (const g of glossKata(w)) {
    for (const en of petaGlossBalik?.get(g) ?? []) hasil.add(en);
  }
  return [...hasil];
}

const cacheVarian = new Map<string, Set<string>>();
function varianJawabanWajar(
  ex: Exercise, expected: string, cari?: string,
): Set<string> {
  const kunciCache = `${ex.prompt}\n${ex.instruction}\n${expected}`;
  const tersimpan = cacheVarian.get(kunciCache);
  if (tersimpan) return tersimpan;
  // Berhenti dini begitu jawaban pengguna ditemukan: membangkitkan
  // semua varian kalimat di HP kelas bawah terasa sebagai jeda.
  // Set parsial tidak di-cache, supaya jawaban lain tetap dinilai
  // dari set lengkap.
  const { varian, lengkap } = varianJawabanWajarHitung(ex, expected, cari);
  if (lengkap) {
    if (cacheVarian.size > 400) cacheVarian.clear();
    cacheVarian.set(kunciCache, varian);
  }
  return varian;
}

/**
 * r72: batang kata Indonesia sederhana supaya gloss tetap dikenali
 * walau prompt memakai imbuhan alami: nasinya -> nasi, ditonton /
 * menonton -> tonton, mataharinya -> matahari, dibeli / membeli ->
 * beli. Tanpa ini inti kata hilang hanya karena prompt berbahasa
 * Indonesia yang wajar, bukan karena jawaban pengguna salah.
 */
function batangIndonesia(w: string): string {
  let s = w.replace(/(nya|ku|mu|lah|kah)$/, "");
  s = s.replace(/^(meng|meny|men|mem|peng|peny|pen|pem|ber|ter|me|pe|di|ke|se)/, "");
  if (s.length > 4) s = s.replace(/(kan|i)$/, "");
  return s.length >= 3 ? s : w;
}

function glossDisebutDiPrompt(promptBatang: string[], gloss: string): boolean {
  const kataGloss = gloss.split(" ").filter(Boolean).map(batangIndonesia);
  if (kataGloss.length === 0) return false;
  for (let i = 0; i + kataGloss.length <= promptBatang.length; i++) {
    if (kataGloss.every((g, j) => promptBatang[i + j] === g)) return true;
  }
  return false;
}

function varianJawabanWajarHitung(
  ex: Exercise, expected: string, cari?: string,
): { varian: Set<string>; lengkap: boolean } {
  const awal = normalizeAnswer(expected);
  const hasil = new Set<string>([awal]);
  const prompt = `${ex.prompt} ${ex.instruction}`.toLowerCase();
  const konteksKabar = /kabar|baik|how are you|apa kabar/.test(prompt)
    || /\b(i am|i feel) (very )?(fine|good|well|okay|ok)\b/.test(awal)
    || /^(fine|good|well|okay|ok)$/.test(awal);
  const konteksAsal = /dari mana|asal|from/.test(prompt)
    || /\b(am|is|are) from\b/.test(awal);
  const konteksSapaan = /halo|hai|hello|hi\b|sapa/.test(prompt)
    || /^(hello|hi|hey)$/.test(awal);
  const konteksMinta = /minta|boleh.*minta|can i have|some bread|roti|pesan|order/.test(prompt)
    || /^(can|could|may) i (have|get|order)\b/.test(awal)
    || /^i would like\b/.test(awal);
  const konteksBenar = /benar|nyata|sungguhan|asli|true|real/.test(prompt)
    || /\b(true|real)\b/.test(awal);
  const konteksPulang = /pulang|home/.test(prompt) || /\bhome\b/.test(awal);
  const diaTanpaGender = /\bdia\b/.test(prompt)
    && !/perempuan|laki-laki|wanita|pria/.test(prompt);
  const konteksGigi = /gigi|mulut|dokter|tooth|teeth/.test(prompt)
    || /\b(tooth|teeth)\b/.test(awal);
  const konteksSore = /sore|afternoon|evening/.test(prompt)
    || /\b(afternoon|evening)\b/.test(awal);
  const promptBatangSemua = prompt.split(/[^a-zà-ÿ]+/).filter(Boolean)
    .map(batangIndonesia);
  const cacheDisebut = new Map<string, boolean>();
  // r73: prompt tirukan bahasa Inggris menyebut kata sasarannya
  // sendiri ("They got married two years ago" -> they), bukan
  // gloss Indonesianya; dua-duanya bukti kata itu yang ditanyakan.
  const tokenPromptMentah = new Set(
    prompt.split(/[^a-zà-ÿ]+/).filter(Boolean));
  const disebutDiPrompt = (w: string): boolean => {
    const tersimpan = cacheDisebut.get(w);
    if (tersimpan !== undefined) return tersimpan;
    const hasil = tokenPromptMentah.has(w)
      || glossKata(w)
        .some((g) => glossDisebutDiPrompt(promptBatangSemua, g));
    cacheDisebut.set(w, hasil);
    return hasil;
  };
  let frontier = [awal];
  let ketemu = cari !== undefined && hasil.has(cari);
  for (let putaran = 0; putaran < 3 && !ketemu; putaran++) {
    const berikut: string[] = [];
    const tambah = (s: string) => {
      // Batas aman performa HP kelas bawah: varian kalimat cerita
      // panjang tidak boleh meledak tanpa henti.
      if (hasil.size >= 9000) return;
      const n = normalizeAnswer(s);
      if (/\b(am|is|are|was|were) [a-z]+ing\b/.test(awal)
        && /\b(am|is|are|was|were) (wait|watch|see|start|begin|leave|go|come|eat|drink|read|write|play|work|study|learn|sleep|run|walk|talk|speak|listen)\b/.test(n)) {
        return;
      }
      if (/^(he|she|it) [a-z]+s\b/.test(awal)
        && /^(he|she|it) (leaf|watch|see|wait|start|begin|leave|go|come|eat|drink|read|write|play|work|study|learn|sleep|run|walk|talk|speak|listen)\b/.test(n)) {
        return;
      }
      if (n && !hasil.has(n)) {
        hasil.add(n); berikut.push(n);
        if (n === cari) ketemu = true;
      }
    };
    for (const kalimat of frontier) {
      if (ketemu) break;
      const kata = kalimat.split(" ").filter(Boolean);
      // r77 varian wajar frasa pendek yang dulu menunggu AI:
      // artikel a/an/the bertukar atau hilang (win the game,
      // take the medicine), to di depan frasa kerja (to win),
      // keterangan -ly di depan kata kerja (quickly recover),
      // so/very di depan kata sifat (feel so proud).
      if (kata.length <= 6) {
        kata.forEach((w, i) => {
          if (["a", "an", "the"].includes(w)) {
            for (const art of ["a", "an", "the"]) {
              if (art !== w) {
                const salin = [...kata]; salin[i] = art;
                tambah(salin.join(" "));
              }
            }
            tambah(kata.filter((_, j) => j !== i).join(" "));
          } else if (i > 0) {
            const salin = [...kata]; salin.splice(i, 0, "the");
            tambah(salin.join(" "));
          }
        });
        if (kata[0] !== "to") tambah(`to ${kalimat}`);
        if (kata[0] === "to") tambah(kata.slice(1).join(" "));
        kata.forEach((w, i) => {
          if (/ly$/.test(w) && i > 0) {
            const salin = kata.filter((_, j) => j !== i);
            tambah([w, ...salin].join(" "));
            tambah([...salin, w].join(" "));
          }
        });
        if (kata.length >= 2) {
          for (const penguat of ["so", "very", "really"]) {
            const salin = [...kata];
            salin.splice(kata.length - 1, 0, penguat);
            tambah(salin.join(" "));
          }
        }
      }
      // Keterangan waktu boleh di awal atau akhir kalimat.
      for (const waktu of ["today", "tomorrow", "yesterday"]) {
        if (kata[0] === waktu && kata.length > 2) {
          tambah([...kata.slice(1), waktu].join(" "));
        }
        if (kata[kata.length - 1] === waktu && kata.length > 2) {
          tambah([waktu, ...kata.slice(0, -1)].join(" "));
        }
      }
      // ===== r71 mesin inti/bentuk/sinonim (lihat kepala fungsi) =====
      // r72 temuan vision r71 (sun/rice/watched masih gagal walau
      // probe frasa pendek lulus): gerbang lama hanya membuka mesin
      // untuk kunci <=5 kata, padahal soal nyata kuncinya kalimat
      // 6-7 kata ("She watched a film last night", "My mother cooks
      // rice every morning", "I like sun in the morning"). Di situlah
      // jawaban wajar ditolak: movie/saw, some rice, the sun, dan
      // inti kata/frasanya. Perbaikannya kelas mesinnya:
      // 1. Sinonim sekelas tense berlaku di kalimat penuh juga
      //    (film=movie, watched=saw, each=every).
      // 2. Bentuk kata yang sama berlaku di kalimat sedang TANPA
      //    penanda waktu; ada kemarin/tadi malam/setiap hari, tense
      //    tetap dinilai (watch tidak lolos untuk last night).
      // 3. Inti kata/frasa yang glossnya disebut prompt berlaku
      //    untuk kalimat sedang (prompt <=7, kunci <=7); kalimat
      //    penuh panjang tetap tidak lolos satu kata (coin).
      // 4. some/the boleh ikut atau tidak di dalam kalimat
      //    (eat some rice, like the sun), daily = every day.
      {
        const soalBentukPersis = /verb [123]|bentuk (kemarin|sudah|lampau)|kemarin menjadi|sudah\/pernah|tulis verb|bentuk -ing|sedang berlangsung/
          .test(prompt);
        // Panjang prompt dihitung dari prompt saja; instruksi
        // ("Ucapkan kalimatnya dalam bahasa Inggris") bukan isi soal
        // dan dulu ikut membuat prompt tidak pernah "pendek".
        const promptSajaKata = ex.prompt.toLowerCase()
          .split(/[^a-zà-ÿ]+/).filter(Boolean);
        const promptPendek = promptSajaKata.length <= 4;
        // Berdasarkan kunci ASLI, bukan varian antara yang sudah
        // memendek — kalau tidak, kalimat penuh menyusut sendiri
        // lalu lolos satu kata (penjaga r70 coin).
        const awalKata = awal.split(" ").filter(Boolean);
        const frasaPendek = awalKata.length <= 5;
        const kalimatSedang = awalKata.length <= 9;
        const penandaWaktu = /yesterday|last night|last week|last year|tadi malam|kemarin|minggu lalu|tahun lalu|every day|every morning|every night|setiap|usually|biasanya|always|selalu|tomorrow|besok|\bwill\b|\bakan\b/
          .test(`${prompt} ${awal}`);
        if (!soalBentukPersis) {
          const bentukBoleh = kata.length <= 5 || promptPendek
            || (kalimatSedang && !penandaWaktu);
          const sinonimBoleh = kata.length <= 16;
          kata.forEach((w, i) => {
            const gantiKata = (baru: string) => {
              const salin = [...kata];
              salin[i] = baru;
              tambah(salin.join(" "));
            };
            if (bentukBoleh) {
              for (const bentuk of bentukKataSama(w)) {
                if (gantiKataGramatikal(w, bentuk, kata, i)) {
                  gantiKata(bentuk);
                }
              }
            }
            if (sinonimBoleh) {
              for (const lain of sinonimKata(w)) {
                if (gantiKataGramatikal(w, lain, kata, i)) gantiKata(lain);
              }
            }
          });
        }
        // some/any dan the boleh ikut atau tidak di dalam kalimat:
        // eat rice = eat some rice, like sun = like the sun,
        // in morning = in the morning. Sisipan hanya di posisi
        // yang gramatikal (sesudah kata kerja/preposisi untuk some;
        // benda unik/waktu untuk the), bukan "fried some rice".
        if (kata.length <= 16) {
          tambah(kalimat.replace(/\b(some|any) /g, ""));
          tambah(kalimat.replace(/\bevery day\b/g, "daily"));
          tambah(kalimat.replace(/\bdaily\b/g, "every day"));
          const bendaMassa = new Set([
            "rice", "water", "bread", "tea", "coffee", "milk", "sugar",
            "salt", "money", "food", "soup", "fruit", "meat", "fish",
            "chicken", "homework", "information", "advice", "furniture",
            "luggage", "baggage", "weather", "rain", "snow", "air",
            "music", "time", "help", "work",
          ]);
          const sebelumSome = new Set([
            "eat", "eats", "ate", "cook", "cooks", "cooked", "buy",
            "buys", "bought", "need", "needs", "want", "wants", "have",
            "has", "had", "like", "likes", "drink", "drinks", "drank",
            "make", "makes", "made", "sell", "sells", "get", "gets",
            "for", "of", "with", "without", "more", "much", "bring",
            "take", "give", "harvest", "produce", "purchase", "measure",
            "put", "turned", "into",
          ]);
          const bendaUnik = new Set([
            "sun", "moon", "sky", "earth", "weather", "news", "morning",
            "afternoon", "evening", "east", "west", "north", "south",
          ]);
          kata.forEach((w, i) => {
            const sebelum = kata[i - 1] ?? "";
            if (bendaMassa.has(w)
              && (i === 0 || sebelumSome.has(sebelum))) {
              tambah([...kata.slice(0, i), "some", ...kata.slice(i)].join(" "));
            }
            if (bendaUnik.has(w)
              && !["the", "a", "an", "my", "your", "his", "her", "our",
                "their", "this", "that"].includes(sebelum)) {
              tambah([...kata.slice(0, i), "the", ...kata.slice(i)].join(" "));
            }
          });
        }
        // Inti frasa: subjek + be/modal lepas, artikel/possessive
        // lepas, relative that lepas. They're married -> married,
        // it will snow -> snow + will snow, my daughter -> daughter.
        tambah(kalimat.replace(
          /^(i|you|he|she|it|we|they) (am|is|are|was|were|will|would|shall|can|could) /,
          ""));
        tambah(kalimat.replace(
          /^(i|you|he|she|it|we|they) (will|would|shall) ([a-z]+)$/,
          "$2 $3"));
        tambah(kalimat.replace(/\b(a|an|the|my|your|his|her|our|their) /g, ""));
        tambah(kalimat.replace(/\bthat (i|you|he|she|we|they) /g, "$1 "));
        // Kuantitas sedikit: a little = some (a little water =
        // some water), dan kata tunggalnya some = little untuk
        // prompt "sedikit". Bukan "a some": hanya frasa a little
        // utuh yang ditukar.
        if (frasaPendek || promptPendek) {
          tambah(kalimat.replace(/\ba little\b/g, "some"));
          tambah(kalimat.replace(/\bsome\b/g, "a little"));
          if (kalimat === "some") tambah("little");
          if (kalimat === "little") tambah("some");
        }
        if (/^that [a-z]+$/.test(kalimat)) {
          tambah("that");
          tambah(kata[1] as string);
        }
        // Kata isi frasa pendek adalah inti (<=4 kata): luggage dari
        // my luggage, rice dari some rice, government dari the
        // government, air/fresh dari fresh air, another dari
        // another cup. Kata fungsi/sifat penjelas bukan inti.
        if (kata.length >= 2 && kata.length <= 4) {
          const bukanInti71 = new Set([
            "a", "an", "the", "my", "your", "his", "her", "our", "their",
            "some", "any", "one", "two", "this", "up", "out", "of", "to",
            "in", "on", "at", "for", "with", "is", "are", "was", "were",
            "am", "be", "been", "i", "you", "he", "she", "it", "we", "please",
            "small", "big", "large", "little", "hot", "cold", "new",
            "good", "bad", "red", "blue", "green", "black", "white",
          ]);
          for (const w of kata) if (!bukanInti71.has(w)) tambah(w);
          // Pasangan inti berdampingan: fresh air, watched film,
          // will snow, are married (tanpa artikel di tengahnya).
          const isi = kata.filter((w) =>
            !["a", "an", "the", "please"].includes(w));
          for (let i = 0; i + 1 < isi.length; i++) {
            // Pasangan inti berakhir kata isi (fresh air, watched
            // film, will snow); please small bukan pasangan inti
            // dan tidak boleh menyusut jadi small saja.
            if (!bukanInti71.has(isi[i + 1] as string)) {
              tambah(`${isi[i]} ${isi[i + 1]}`);
            }
          }
        }
        // Inti sesuai prompt: gloss kata ini disebut prompt, jadi
        // kata Inggrisnya sendiri jawaban inti yang wajar, juga
        // bentuk/sinonim dan frasa intinya (prompt salju ->
        // snowy/snow, prompt menonton film -> watched/watched a
        // film, prompt nasi goreng -> rice/fried rice/some rice).
        // r72: berlaku juga kalimat sedang (prompt <=7 kata, kunci
        // <=7 kata) — soal nyata sun/rice/watched bentuknya begitu.
        // r73 temuan vision r72 (rice/they/party/lend masih gagal):
        // enumerasi soal nyata menunjukkan kelas yang sama di
        // kalimat 8 kata ("They raised four children on a small
        // income", "They took a loan to repair the house") dan
        // soal cerita dua kalimat 11-12 kata ("We had a small
        // party at home. Give me one reason to stay", "He lent me
        // his bicycle. It is windy near the sea"), plus prompt
        // tirukan bahasa Inggris ("They got married two years
        // ago") yang gloss Indonesianya memang tidak ada di
        // prompt. Kata sasaran yang disebut prompt — glossnya di
        // prompt Indonesia, atau katanya sendiri di prompt
        // Inggris — adalah inti yang sah sampai 14 kata (soal
        // cerita dua kalimat nyata 11-13 kata); di atas
        // itu kalimat penuh tetap menuntut kalimatnya. Sifat
        // penjelas tetap bukan inti (small), bentuk persis tetap
        // persis (verb 2/3 di penjaga pemanggil).
        const intiBoleh = promptPendek || frasaPendek
          || (promptSajaKata.length <= 16 && awalKata.length <= 14);
        // Frasa inti kalimat sedang juga sah walau promptnya bahasa
        // Inggris (soal tirukan yang dijawab ketik intinya saja):
        // watched a film dari She watched a film last night,
        // fried rice dari She ate fried rice last night. Kalimat
        // panjang (>7 kata, penjaga coin) tidak menyusut jadi frasa.
        if (awalKata.length >= 3 && awalKata.length <= 7
          && kalimat === awal) {
          for (let i = 0; i + 1 < awalKata.length; i++) {
            const a = awalKata[i] as string;
            const b = awalKata[i + 1] as string;
            if (!KATA_FUNGSI.has(a) && !KATA_FUNGSI.has(b)
              && !["am", "is", "are", "was", "were"].includes(a)) {
              tambah(`${a} ${b}`);
            }
            const c = awalKata[i + 2] ?? "";
            if (["a", "an", "the"].includes(b) && c
              && !KATA_FUNGSI.has(a) && !KATA_FUNGSI.has(c)) {
              tambah(`${a} ${b} ${c}`);
              tambah(`${a} ${c}`);
            }
          }
        }
        if (intiBoleh) {
          const disebutKata = kata.filter(disebutDiPrompt);
          const disebutAwal = awalKata.filter(disebutDiPrompt);
          const kataSifat = new Set([
            "small", "big", "large", "little", "hot", "cold", "new",
            "good", "bad", "red", "blue", "green", "black", "white",
            "grey", "gray", "old", "young", "happy", "sad",
          ]);
          for (const w of kata) {
            const disebutIni = disebutKata.includes(w);
            if (!disebutIni) continue;
            // Kata sifat penjelas bukan inti bila prompt juga
            // menyebut kata isi lain (koin kecil -> coin, bukan
            // small); bila hanya sifat itu yang ditanyakan
            // (segar -> fresh), ia inti yang sah.
            // Berdasarkan kunci ASLI: varian antara yang sudah
            // kehilangan kata isinya (small one) tidak boleh
            // menghidupkan lagi sifatnya sebagai inti.
            if (kataSifat.has(w) && disebutAwal.length > 1) continue;
            tambah(w);
            // Frasa inti dari kunci asli: kata yang disebut prompt
            // bersama tetangga isinya (fried rice, watched a film,
            // watched film) dan bentuk some/the-nya (some rice,
            // the sun) sama wajarnya dengan kata intinya saja.
            tambah(`some ${w}`);
            tambah(`the ${w}`);
            awalKata.forEach((aw, ai) => {
              if (aw !== w) return;
              const sebelum = awalKata[ai - 1] ?? "";
              const sesudah = awalKata[ai + 1] ?? "";
              const sesudah2 = awalKata[ai + 2] ?? "";
              if (sebelum && !KATA_FUNGSI.has(sebelum)
                && !["i", "you", "he", "she", "it", "we", "they",
                  "am", "is", "are", "was", "were"].includes(sebelum)) {
                tambah(`${sebelum} ${w}`);
              }
              if (sesudah && !KATA_FUNGSI.has(sesudah)) {
                tambah(`${w} ${sesudah}`);
              }
              if (["a", "an", "the"].includes(sesudah) && sesudah2) {
                tambah(`${w} ${sesudah} ${sesudah2}`);
                tambah(`${w} ${sesudah2}`);
              }
            });
            if (!soalBentukPersis) {
              for (const bentuk of bentukKataSama(w)) tambah(bentuk);
              for (const lain of sinonimKata(w)) tambah(lain);
            }
          }
        }
      }
      // Sapaan kabar: thank you/thanks boleh ikut atau tidak.
      if (konteksKabar) {
        tambah(`${kalimat} thank you`);
        tambah(`${kalimat} thanks`);
        tambah(kalimat.replace(/ thank you$/, "").replace(/ thanks$/, ""));
        if (kalimat === "how are you") {
          tambah("how are you today");
          tambah("how are you doing");
        }
        if (kalimat === "how are you today" || kalimat === "how are you doing") {
          tambah("how are you");
        }
      }
      if (!/sopan|please|tolong/.test(prompt)) {
        tambah(kalimat.replace(/ please$/, ""));
      }
      // Please boleh di awal/akhir; artikel a/an/the boleh ikut
      // atau tidak pada jawaban benda pendek (coin = a coin).
      tambah(kalimat.replace(/^please /, ""));
      if (!kalimat.startsWith("please ")) tambah(`please ${kalimat}`);
      if (!kalimat.endsWith(" please")) tambah(`${kalimat} please`);
      tambah(kalimat.replace(/\b(a|an|the) /g, ""));
      if (kata.length <= 2) {
        tambah(`a ${kalimat}`); tambah(`an ${kalimat}`); tambah(`the ${kalimat}`);
      }
      // r74: benda satu kata boleh dijawab dengan possessive-nya
      // (daughter -> my daughter), sama wajarnya dengan a/the.
      // Soal bentuk verb persis tidak dilonggarkan.
      if (kata.length === 1
        && !/verb [123]|bentuk (kemarin|sudah|lampau)|tulis verb/.test(prompt)) {
        for (const milik of ["my", "your", "his", "her", "our", "their"]) {
          tambah(`${milik} ${kalimat}`);
        }
      }
      // Send me the photo = Please send the photo to me.
      tambah(kalimat.replace(
        /^(please )?send me (.+?)( please)?$/,
        (_m, awalPlease: string, benda: string) =>
          `${awalPlease ?? ""}send ${benda} to me`));
      tambah(kalimat.replace(
        /^(please )?send (.+?) to me( please)?$/,
        (_m, awalPlease: string, benda: string) =>
          `${awalPlease ?? ""}send me ${benda}`));
      // I want to ... = I'd like to ... untuk keinginan sopan.
      tambah(kalimat.replace(/\bi want to\b/g, "i would like to"));
      tambah(kalimat.replace(/\bi would like to\b/g, "i want to"));
      tambah(kalimat.replace(/\bwall clock\b/g, "clock"));
      tambah(kalimat.replace(/\bclock\b/g, "wall clock"));
      // Ejaan Amerika/Inggris sama-sama benar: gray = grey.
      tambah(kalimat.replace(/\bgrey\b/g, "gray"));
      tambah(kalimat.replace(/\bgray\b/g, "grey"));
      tambah(kalimat.replace(/\bcolour\b/g, "color"));
      tambah(kalimat.replace(/\bcolor\b/g, "colour"));
      // Ke dokter: see a doctor = go to the doctor = go to doctor.
      // Inti frasanya saja juga diterima, seperti have another cup.
      tambah(kalimat.replace(/\bsee a doctor\b/g, "go to the doctor"));
      tambah(kalimat.replace(/\bsee a doctor\b/g, "go to doctor"));
      tambah(kalimat.replace(/\bgo to (the )?doctor\b/g, "see a doctor"));
      tambah(kalimat.replace(/\bvisit (a |the )?doctor\b/g, "go to doctor"));
      if (/\b(see a doctor|go to (the )?doctor|visit (a |the )?doctor)\b/.test(kalimat)) {
        tambah("go to doctor");
        tambah("go to the doctor");
        tambah("see a doctor");
      }
      // Cari uang: earn money = make money.
      tambah(kalimat.replace(/\bearn (money|a living)\b/g, "make $1"));
      tambah(kalimat.replace(/\bmake (money|a living)\b/g, "earn $1"));
      // Dua benda dihubungkan and: urutan boleh bertukar dan and
      // boleh tidak ditulis pada jawaban pendek (leg knee).
      tambah(kalimat.replace(
        /\b([a-z]+) and ([a-z]+)\b/g,
        (m, a: string, b: string) =>
          /^(i|you|he|she|we|they|the|a|an|my|your|is|are|was|were)$/.test(a)
            || /^(i|you|he|she|we|they|the|a|an|my|your|is|are|was|were)$/.test(b)
            ? m : `${b} and ${a}`));
      tambah(kalimat.replace(
        /\b([a-z]+) and ([a-z]+)\b/g,
        (m, a: string, b: string) =>
          /^(i|you|he|she|we|they|the|a|an|my|your|is|are|was|were)$/.test(a)
            || /^(i|you|he|she|we|they|the|a|an|my|your|is|are|was|were)$/.test(b)
            ? m : `${a} ${b}`));
      // Cuci tangan: wash your hands = wash hands, inti frasanya
      // saja juga diterima.
      tambah(kalimat.replace(/\bwash your hands\b/g, "wash hands"));
      tambah(kalimat.replace(/\bwash hands\b/g, "wash your hands"));
      if (/\bwash (your )?hands\b/.test(kalimat)) {
        tambah("wash your hands");
        tambah("wash hands");
      }
      // Inti dua benda saja: leg knee dari My leg and knee hurt.
      const duaBenda = /\b([a-z]+) and ([a-z]+)\b/.exec(kalimat);
      if (duaBenda && !/^(i|you|he|she|we|they|the|a|an|my|your)$/.test(duaBenda[1] as string)) {
        tambah(`${duaBenda[1]} ${duaBenda[2]}`);
        tambah(`${duaBenda[2]} ${duaBenda[1]}`);
        tambah(`${duaBenda[1]} and ${duaBenda[2]}`);
      }
      // go doctor: bentuk pendek yang wajar dari go to the doctor.
      tambah(kalimat.replace(/\bgo to (the )?doctor\b/g, "go doctor"));
      tambah(kalimat.replace(/\bsee a doctor\b/g, "go doctor"));
      if (/\b(see a doctor|go to (the )?doctor|go doctor)\b/.test(kalimat)) {
        tambah("go doctor");
      }
      // Of course sebagai balasan: inti saja diterima, sure juga.
      if (/^of course\b/.test(kalimat)) {
        tambah("of course");
        tambah("sure");
        tambah("certainly");
      }
      if (/^(sure|certainly)$/.test(kalimat)) tambah("of course");
      // Bawang merah: shallot = red onion; onion diterima hanya
      // dalam konteks bawang merah/shallot.
      tambah(kalimat.replace(/\bshallot\b/g, "red onion"));
      tambah(kalimat.replace(/\bred onion\b/g, "shallot"));
      if (/bawang merah|shallot/.test(prompt)) {
        tambah(kalimat.replace(/\bonion\b/g, "shallot"));
        tambah(kalimat.replace(/\bshallot\b/g, "onion"));
      }
      // r73 temuan vision r72: party/lend/rice parafrase wajar.
      // Pesta: party = celebration hanya konteks pesta (party
      // politik tidak ditukar). Sawah: rice fields = paddy fields.
      // Meminjamkan: lent me X = let me borrow X, dua arah.
      if (/pesta|party|celebration/.test(prompt)) {
        tambah(kalimat.replace(/\bparty\b/g, "celebration"));
        tambah(kalimat.replace(/\bcelebration\b/g, "party"));
        tambah(kalimat.replace(/\bparties\b/g, "celebrations"));
      }
      tambah(kalimat.replace(/\brice fields\b/g, "paddy fields"));
      tambah(kalimat.replace(/\bpaddy fields\b/g, "rice fields"));
      tambah(kalimat.replace(
        /^([a-z]+) (?:lent|lend|lends) (me|you|him|her|us|them) (.+)$/,
        "$1 let $2 borrow $3"));
      tambah(kalimat.replace(
        /^([a-z]+) let (me|you|him|her|us|them) borrow (.+)$/,
        "$1 lent $2 $3"));
      // r69 temuan vision r68: coin, peanuts, wake, hang, sun, job
      // ditolak padahal wajar. Sebabnya satu pola: kunci berupa
      // frasa pendek (small coin, some peanuts, wake up, hang the
      // towel, the sun, my job) dan jawaban intinya satu kata.
      // Inti kata isi frasa pendek diterima; kalimat penuh (>3 kata)
      // tidak lolos hanya dengan satu kata, dan kata sifat penjelas
      // (small, hot, new...) bukan inti.
      if (kata.length >= 2 && kata.length <= 3) {
        const bukanInti = new Set([
          "a", "an", "the", "my", "your", "his", "her", "our", "their",
          "some", "any", "one", "two", "this", "that", "up", "out",
          "small", "big", "large", "little", "hot", "cold", "new",
          "good", "bad", "red", "blue", "green", "black", "white",
        ]);
        for (const w of kata) {
          if (!bukanInti.has(w)) tambah(w);
        }
      }
      // Bangun: wake up = wake = get up (rutinitas pagi).
      tambah(kalimat.replace(/\bwake up\b/g, "wake"));
      tambah(kalimat.replace(/\bwake\b(?! up)/g, "wake up"));
      tambah(kalimat.replace(/\bwake up\b/g, "get up"));
      tambah(kalimat.replace(/\bget up\b/g, "wake up"));
      tambah(kalimat.replace(/\bget up\b/g, "wake"));
      // Menggantung: hang the towel = hang; bentuk lampau hung
      // diterima sebagai kata yang sama hanya bila soal memang
      // tentang menggantung, bukan soal tense yang menuntut hung.
      if (/gantung|hang|hung|towel|handuk/.test(prompt) && kata.length <= 3) {
        tambah(kalimat.replace(/\bhung\b/g, "hang"));
        tambah(kalimat.replace(/\bhang\b/g, "hung"));
      }
      tambah(kalimat.replace(/^hang (the|a|an|your|my) [a-z]+$/, "hang"));
      // Koin & kacang: tunggal/jamak dan some/one/small boleh
      // ikut atau tidak (coin = coins = a coin = small coin,
      // peanuts = peanut = some peanuts).
      tambah(kalimat.replace(/\bcoins\b/g, "coin"));
      tambah(kalimat.replace(/\bcoin\b/g, "coins"));
      tambah(kalimat.replace(/\b(small|one) coin\b/g, "coin"));
      tambah(kalimat.replace(/\bpeanuts\b/g, "peanut"));
      tambah(kalimat.replace(/\bpeanut\b(?!s)/g, "peanuts"));
      tambah(kalimat.replace(/\bsome peanuts\b/g, "peanuts"));
      // Matahari: the sun = sun; sunny diterima untuk cerah/
      // matahari dan sebaliknya hanya dalam konteks itu.
      tambah(kalimat.replace(/\bthe sun\b/g, "sun"));
      if (/matahari|cerah|sun|sunny|cuaca|weather/.test(prompt)) {
        // r72: sun<->sunny hanya frasa pendek/intinya; di kalimat
        // penuh kelas katanya beda (The sunny is hot itu salah).
        if (kata.length <= 2) {
          tambah(kalimat.replace(/\bsunny\b/g, "sun"));
          tambah(kalimat.replace(/\bsun\b(?!ny)/g, "sunny"));
        }
        tambah(kalimat.replace(/\bsunshine\b/g, "sun"));
      }
      // Pekerjaan: job = work sebagai kata benda (my job = my
      // work, get a job = get work tidak dipakai; inti job dari
      // get/find a job diterima), bukan work kata kerja.
      tambah(kalimat.replace(/\b(my|your|his|her|our|their|this|that|new|good) job\b/g, "$1 work"));
      tambah(kalimat.replace(/\b(my|your|his|her|our|their|this|that|new|good) work\b/g, "$1 job"));
      if (/pekerjaan|job/.test(prompt) && /^[a-z]+$/.test(kalimat)) {
        tambah(kalimat.replace(/\bjob\b/g, "work"));
        tambah(kalimat.replace(/\bwork\b/g, "job"));
      }
      tambah(kalimat.replace(/^(get|find|have|has) (a|an|the|my|your|his|her) job$/, "job"));
      tambah(kalimat.replace(/^(get|find) (a|an) job$/, "get a job"));
      // r69 lanjutan temuan vision: sun, pineapples, pants, friend,
      // weather juga ditolak padahal wajar — pola inti yang sama.
      // Nanas: tunggal/jamak dan some boleh ikut atau tidak.
      tambah(kalimat.replace(/\bpineapples\b/g, "pineapple"));
      tambah(kalimat.replace(/\bpineapple\b(?!s)/g, "pineapples"));
      tambah(kalimat.replace(/\bsome pineapples\b/g, "pineapples"));
      // Celana: pants = trousers, a pair of pants intinya pants.
      tambah(kalimat.replace(/\btrousers\b/g, "pants"));
      tambah(kalimat.replace(/\bpants\b/g, "trousers"));
      tambah(kalimat.replace(/\ba pair of pants\b/g, "pants"));
      tambah(kalimat.replace(/\ba pair of trousers\b/g, "pants"));
      // Teman: friend = friends, my friend intinya friend.
      tambah(kalimat.replace(/\bfriends\b/g, "friend"));
      tambah(kalimat.replace(/\bfriend\b(?!s)/g, "friends"));
      tambah(kalimat.replace(/\b(my|your|his|her|our|their|good|best) friend\b/g, "friend"));
      // Cuaca: the weather intinya weather; tanya cuaca boleh
      // dijawab intinya saja pada soal pendek.
      tambah(kalimat.replace(/\bthe weather\b/g, "weather"));
      // r77: hanya bila kunci memang tentang cuaca; kata weather
      // yang kebetulan ada di kalimat soal isian lain (wawancara
      // kerja) bukan jawaban yang benar.
      if (/cuaca|weather/.test(prompt) && kata.length <= 5
        && /\bweather\b/.test(awal)) {
        tambah("weather");
      }
      // Matahari lagi: sunshine/sunlight/sunny day intinya sun.
      tambah(kalimat.replace(/\bsunshine\b/g, "sun"));
      tambah(kalimat.replace(/\bsunlight\b/g, "sun"));
      if (/\bsunny\b/.test(kalimat)) tambah("sun");
      if (kalimat === "sun") {
        tambah("sunny"); tambah("sunshine"); tambah("the sun");
      }
      // r69 lanjutan lagi: earn rice, start rice, plate, day off
      // ditolak padahal wajar. Inti verb+benda dari kalimat yang
      // memuat keduanya diterima (earn money from rice -> earn
      // rice, start ... rice -> start rice), piring dan hari
      // libur intinya saja.
      if (/\bearn\b/.test(kalimat) && /\brice\b/.test(kalimat)) {
        tambah("earn rice");
      }
      if (/\bstart\b/.test(kalimat) && /\brice\b/.test(kalimat)) {
        tambah("start rice");
      }
      tambah(kalimat.replace(/\bplates\b/g, "plate"));
      tambah(kalimat.replace(/\bplate\b(?!s)/g, "plates"));
      tambah(kalimat.replace(/\ba plate of [a-z]+\b/g, "plate"));
      tambah(kalimat.replace(/\bplate of [a-z]+\b/g, "plate"));
      tambah(kalimat.replace(/\bdays off\b/g, "day off"));
      tambah(kalimat.replace(/\bday off\b/g, "days off"));
      tambah(kalimat.replace(/\ba day off\b/g, "day off"));
      if (/libur|day off|holiday/.test(prompt)) {
        tambah(kalimat.replace(/\bholiday\b/g, "day off"));
        tambah(kalimat.replace(/\bday off\b/g, "holiday"));
        if (/\b(day off|holiday)\b/.test(kalimat)) tambah("day off");
      }
      // r70 temuan vision r69: sun, seven, lesson, wooden, iron,
      // this, greet, start working, sleeping ditolak padahal wajar.
      // Polanya sama: inti kata/frasa dari kunci yang lebih panjang,
      // bentuk kata yang sama (sleep/sleeping, greet/greeting),
      // angka kata = angka digit, dan bahan (wood = wooden,
      // made of iron = iron). Soal bentuk verb yang memang menuntut
      // bentuk persis (verb 2/3, kemarin, sudah) tidak dilonggarkan.
      const soalBentukVerb = /verb [123]|bentuk (kemarin|sudah|lampau)|kemarin menjadi|sudah\/pernah/
        .test(prompt);
      // Angka: seven = 7, juga di dalam frasa (7 o'clock).
      const angkaKata: Record<string, string> = {
        zero: "0", one: "1", two: "2", three: "3", four: "4",
        five: "5", six: "6", seven: "7", eight: "8", nine: "9",
        ten: "10", eleven: "11", twelve: "12", thirteen: "13",
        fourteen: "14", fifteen: "15", sixteen: "16",
        seventeen: "17", eighteen: "18", nineteen: "19",
        twenty: "20", thirty: "30", forty: "40", fifty: "50",
        sixty: "60", seventy: "70", eighty: "80", ninety: "90",
        hundred: "100",
      };
      for (const [kataAngka, digit] of Object.entries(angkaKata)) {
        tambah(kalimat.replace(new RegExp(`\\b${kataAngka}\\b`, "g"), digit));
        tambah(kalimat.replace(new RegExp(`\\b${digit}\\b`, "g"), kataAngka));
      }
      // Tujuh bukan ketujuh: ordinal hanya ditukar bila soal tidak
      // menyebut urutan (ke-), supaya "seventh" tetap dinilai urutan.
      if (!/ke-|ketujuh|urutan|ordinal/.test(prompt)) {
        tambah(kalimat.replace(/\bseventh\b/g, "seven"));
        tambah(kalimat.replace(/\bfirst\b/g, "one"));
        tambah(kalimat.replace(/\bsecond\b/g, "two"));
        tambah(kalimat.replace(/\bthird\b/g, "three"));
      }
      // Matahari di kalimat penuh: intinya sun bila soal memang
      // tentang matahari/cerah (seperti weather di r69).
      if (/matahari|cerah|sun|sunny|cuaca|weather/.test(prompt)
        && /\b(sun|sunny|sunshine|sunlight)\b/.test(kalimat)) {
        tambah("sun");
      }
      if (/matahari/.test(prompt) && !/terbit|terbenam|sunrise|sunset/.test(prompt)) {
        tambah(kalimat.replace(/\b(sunrise|sunset)\b/g, "sun"));
      }
      // Pelajaran: lesson = lessons, dan lesson = class dalam
      // konteks pelajaran/kelas (English lesson = English class).
      tambah(kalimat.replace(/\blessons\b/g, "lesson"));
      tambah(kalimat.replace(/\blesson\b(?!s)/g, "lessons"));
      if (/pelajaran|kelas|lesson|class|sekolah|school/.test(prompt)
        || /\b(lesson|class)\b/.test(kalimat)) {
        tambah(kalimat.replace(/\blesson\b/g, "class"));
        tambah(kalimat.replace(/\bclass\b/g, "lesson"));
        if (/\b(lesson|class)\b/.test(kalimat) && kata.length <= 4) {
          tambah("lesson");
          tambah("class");
        }
      }
      // Bahan: wood = wooden; made of wood/iron intinya bahannya.
      // Besi: iron, dan metal/steel diterima hanya konteks besi.
      tambah(kalimat.replace(/\bwooden\b/g, "wood"));
      tambah(kalimat.replace(/\bwood\b(?!en)/g, "wooden"));
      if (/\bmade of (wood|iron|metal|steel)\b/.test(kalimat)) {
        const bahan = /\bmade of (wood|iron|metal|steel)\b/.exec(kalimat)?.[1];
        if (bahan) {
          tambah(bahan);
          if (bahan === "wood") tambah("wooden");
        }
      }
      if (/kayu|wood/.test(prompt) && /\b(wood|wooden)\b/.test(kalimat)
        && kata.length <= 5) {
        tambah("wooden");
        tambah("wood");
      }
      if (/besi|iron/.test(prompt) && /\b(iron|metal|steel)\b/.test(kalimat)) {
        tambah(kalimat.replace(/\b(metal|steel)\b/g, "iron"));
        if (kata.length <= 5) tambah("iron");
      }
      // Ini/itu: this/that adalah inti yang sah bila soal memang
      // menanyakan ini/itu (this one, this book -> this).
      if (/\bini\b|\bitu\b|this|that/.test(prompt)) {
        tambah(kalimat.replace(/\bthis one\b/g, "this"));
        tambah(kalimat.replace(/\bthat one\b/g, "that"));
        if (/^this\b/.test(kalimat) && kata.length <= 3) tambah("this");
        if (/^that\b/.test(kalimat) && kata.length <= 3) tambah("that");
        if (kalimat === "this") tambah("this one");
        if (kalimat === "that") tambah("that one");
      }
      // Menyapa: greet = greets/greeting; say hello intinya greet
      // dalam konteks sapa.
      if (!soalBentukVerb) {
        tambah(kalimat.replace(/\bgreeting\b/g, "greet"));
        tambah(kalimat.replace(/\bgreets\b/g, "greet"));
        tambah(kalimat.replace(/\bgreet\b(?!s|ing)/g, "greeting"));
        if (/menyapa|sapa|greet|hello|halo/.test(prompt)
          && /\b(greet|greeting|say hello)\b/.test(kalimat)) {
          tambah("greet");
        }
        // Tidur: sleep = sleeping = sleeps; is sleeping intinya
        // sleeping; go to sleep/asleep dalam konteks tidur.
        tambah(kalimat.replace(/\bsleeping\b/g, "sleep"));
        tambah(kalimat.replace(/\bsleeps\b/g, "sleep"));
        tambah(kalimat.replace(/\bsleep\b(?!s|ing)/g, "sleeping"));
        tambah(kalimat.replace(/\b(am|is|are) sleeping\b/g, "sleeping"));
        tambah(kalimat.replace(/\b(am|is|are) sleeping\b/g, "sleep"));
        if (/tidur|sleep/.test(prompt)
          && /\b(sleep|sleeping|asleep)\b/.test(kalimat)) {
          tambah("sleeping");
          tambah("sleep");
        }
        // Mulai bekerja: starts/begins working, start working at
        // seven intinya start working; begin = start di awal frasa.
        tambah(kalimat.replace(/\b(starts|begins) ([a-z]+)ing\b/g,
          "start $2ing"));
        tambah(kalimat.replace(/\b(start|begin) ([a-z]+)ing\b/g,
          "start $2ing"));
        tambah(kalimat.replace(/\b(start|begin) ([a-z]+)ing\b/g,
          "begin $2ing"));
        if (/\b(start|begin|starts|begins) [a-z]+ing\b/.test(kalimat)) {
          const intiKerja = /\b(?:start|begin|starts|begins) ([a-z]+ing)\b/
            .exec(kalimat)?.[1];
          if (intiKerja) {
            tambah(`start ${intiKerja}`);
            tambah(`begin ${intiKerja}`);
          }
        }
        if (/mulai|start|begin/.test(prompt)
          && /\b(started|began) [a-z]+ing\b/.test(kalimat)) {
          const intiLampau = /\b(?:started|began) ([a-z]+ing)\b/
            .exec(kalimat)?.[1];
          if (intiLampau) tambah(`start ${intiLampau}`);
        }
      }
      // Verb orang ketiga: makes = make dalam konteks he/she,
      // makes money = earns money, keeps promise tanpa his.
      tambah(kalimat.replace(/\bmakes money\b/g, "earns money"));
      tambah(kalimat.replace(/\bearns money\b/g, "makes money"));
      tambah(kalimat.replace(/\b(my|your|his|her|our|their) /g, ""));
      if (/^[a-z]+$/.test(kalimat)) {
        tambah(`${kalimat}s`);
        if (kalimat.endsWith("s")) tambah(kalimat.slice(0, -1));
      }
      // start working = start to work = start work.
      tambah(kalimat.replace(
        /\b(start|begin) ([a-z]+)ing\b/g,
        (_m, awal: string, dasar: string) => `${awal} to ${dasar}`));
      tambah(kalimat.replace(
        /\b(start|begin) ([a-z]+)ing\b/g,
        (_m, awal: string, dasar: string) => `${awal} ${dasar}`));
      tambah(kalimat.replace(
        /\b(start|begin) to ([a-z]+)\b/g,
        (_m, awal: string, dasar: string) => `${awal} ${dasar}ing`));
      tambah(kalimat.replace(
        /\b(start|begin) to ([a-z]+)\b/g,
        (_m, awal: string, dasar: string) => `${awal} ${dasar}`));
      tambah(kalimat.replace(/\bgrandmother\b/g, "grandma"));
      tambah(kalimat.replace(/\bgrandma\b/g, "grandmother"));
      tambah(kalimat.replace(/\bsing a song\b/g, "sing songs"));
      tambah(kalimat.replace(/\bsing songs\b/g, "sing a song"));
      tambah(kalimat.replace(/\bsing song\b/g, "sing songs"));
      // Sapaan alami: Hello/Hi/Hey sama-sama benar untuk halo.
      if (konteksSapaan && /^(hello|hi|hey)$/.test(kalimat)) {
        tambah("hello"); tambah("hi"); tambah("hey");
      }
      // Minta/pesan dengan sopan: Can/Could/May I have/get/order
      // ... please, dan I would like ... — semuanya wajar di warung.
      if (konteksMinta) {
        for (const awalMinta of ["can i have", "could i have", "may i have",
          "can i get", "could i get", "can i order", "could i order",
          "may i order", "i would like", "i want"]) {
          tambah(kalimat.replace(
            /^(can i have|could i have|may i have|can i get|could i get|can i order|could i order|may i order|i would like|i want) /,
            `${awalMinta} `));
        }
        tambah(kalimat.replace(/ some /, " "));
        tambah(kalimat.replace(/ (bread)( please)?$/, " some $1$2"));
        tambah(kalimat.replace(/ bread( please)?$/, " a piece of bread$1"));
        tambah(kalimat.replace(/ bread( please)?$/, " a loaf of bread$1"));
        tambah(kalimat.replace(/ a piece of bread( please)?$/, " bread$1"));
        tambah(kalimat.replace(/ a loaf of bread( please)?$/, " bread$1"));
        tambah(kalimat.replace(/ some bread( please)?$/, " a piece of bread$1"));
        tambah(kalimat.replace(/ some bread( please)?$/, " a loaf of bread$1"));
        if (!kalimat.endsWith(" please")) tambah(`${kalimat} please`);
        // r68 temuan vision: "have another cup" disalahkan padahal
        // wajar. Inti permintaannya boleh ditulis tanpa "Can I" di
        // depan (isian/ketik pendek), dan isi cangkirnya boleh
        // disebut atau tidak: another cup = another cup of tea.
        tambah(kalimat.replace(/^(can|could|may) i /, ""));
        tambah(kalimat.replace(/\b(cup|glass) of (tea|coffee|water)\b/g, "$1"));
        // Secangkir lagi di warung wajar disebut isinya sekalian.
        tambah(kalimat.replace(/\bcup\b(?! of)/g, "cup of tea"));
        tambah(kalimat.replace(/\bcup\b(?! of)/g, "cup of coffee"));
      }
      // r68: another = one more di depan kata benda (another cup =
      // one more cup, judul cerita "One More Cup" itu sendiri).
      tambah(kalimat.replace(/\banother (?=\w)/g, "one more "));
      tambah(kalimat.replace(/\bone more (?=\w)/g, "another "));
      // Pulang: went home = came home sama-sama wajar; earlier
      // boleh ikut bila soal menyebut lebih awal.
      if (konteksPulang) {
        tambah(kalimat.replace(/\bwent home\b/g, "came home"));
        tambah(kalimat.replace(/\bcame home\b/g, "went home"));
        tambah(kalimat.replace(/\bwent home earlier\b/g, "came home earlier"));
        // "She came home" untuk kunci "...went home earlier" tetap
        // diterima (contoh persis vision); kunci lengkap ditampilkan
        // di umpan balik supaya earlier tetap dipelajari.
        tambah(kalimat.replace(/\b(went|came) home earlier\b/g, "came home"));
        tambah(kalimat.replace(/\b(went|came) home earlier\b/g, "went home"));
        if (/lebih awal|earlier/.test(prompt)) {
          tambah(kalimat.replace(/ home$/, " home earlier"));
        }
      }
      // Sekolah: class = classroom untuk "kelas saya" (temuan vision).
      tambah(kalimat.replace(/\bmy class\b/g, "my classroom"));
      tambah(kalimat.replace(/\bmy classroom\b/g, "my class"));
      // Menonton: watch a video = watch videos.
      tambah(kalimat.replace(/\bwatch a video\b/g, "watch videos"));
      tambah(kalimat.replace(/\bwatch videos\b/g, "watch a video"));
      tambah(kalimat.replace(/\bwatching a video\b/g, "watching videos"));
      tambah(kalimat.replace(/\bwatching videos\b/g, "watching a video"));
      // Probably boleh sebelum/sesudah will; dia tanpa gender
      // menerima he maupun she.
      tambah(kalimat.replace(/^(\w+) will probably /, "$1 probably will "));
      tambah(kalimat.replace(/^(\w+) probably will /, "$1 will probably "));
      tambah(kalimat.replace(/^(\w+) will probably (\w+)$/, "probably $1 will $2"));
      if (diaTanpaGender) {
        tambah(kalimat.replace(/^she\b/, "he"));
        tambah(kalimat.replace(/^he\b/, "she"));
      }
      // Asal: I am from X = I come from X.
      if (konteksAsal) {
        tambah(kalimat.replace(/^i am from /, "i come from "));
        tambah(kalimat.replace(/^i come from /, "i am from "));
        tambah(kalimat.replace(/^(he|she) is from /, "$1 comes from "));
        tambah(kalimat.replace(/^(he|she) comes from /, "$1 is from "));
      }
      kata.forEach((w, i) => {
        const ganti = (baru: string) => {
          const salin = [...kata];
          salin[i] = baru;
          tambah(salin.join(" "));
        };
        const ejaan = EJAAN_VARIAN[w];
        if (ejaan) ganti(ejaan);
        if (w === "very") ganti("really");
        if (w === "really") ganti("very");
        // Kabar baik: fine/good/well/okay/ok sama-sama wajar
        // sesudah be/feel, bukan untuk "bagus/enak" benda.
        if (["fine", "good", "well", "okay", "ok"].includes(w)
          && konteksKabar
          && (kata.length === 1
            || ["am", "is", "are", "feel", "feels", "very", "really"]
              .includes(kata[i - 1] ?? ""))) {
          for (const lain of ["fine", "good", "well", "okay", "ok"]) {
            if (lain !== w) ganti(lain);
          }
        }
        if (w === "sick") ganti("ill");
        if (w === "ill") ganti("sick");
        // Benar/nyata: true = real dalam konteks yang sama.
        if (konteksBenar && w === "true") ganti("real");
        if (konteksBenar && w === "real") ganti("true");
        if (w === "happy") ganti("glad");
        if (w === "glad") ganti("happy");
        // Enak: tasty/delicious/yummy wajar untuk makanan.
        if (["tasty", "delicious", "yummy"].includes(w)) {
          for (const lain of ["tasty", "delicious", "yummy"]) {
            if (lain !== w) ganti(lain);
          }
        }
        const sebelumBenda = i + 1 < kata.length
          && !["today", "tomorrow", "yesterday"].includes(kata[i + 1] ?? "");
        if (sebelumBenda && w === "small") ganti("little");
        if (sebelumBenda && w === "little") ganti("small");
        if (sebelumBenda && w === "big") ganti("large");
        if (sebelumBenda && w === "large") ganti("big");
        // r70: verb di AWAL frasa (start working, greet ...) juga
        // posisi verb; dulu hanya sesudah subjek/to/modal, jadi
        // begin working ditolak untuk kunci start working.
        const posisiVerb = i === 0 || ["i", "you", "he", "she", "we", "they", "to",
          "can", "will", "must", "should"].includes(kata[i - 1] ?? "");
        if (posisiVerb && w === "start") ganti("begin");
        if (posisiVerb && w === "begin") ganti("start");
        if (posisiVerb && w === "finish") ganti("end");
        if (posisiVerb && w === "end") ganti("finish");
        if ((posisiVerb || kata.length === 1) && w === "learn") ganti("study");
        if ((posisiVerb || kata.length === 1) && w === "study") ganti("learn");
        if (konteksGigi && w === "tooth") ganti("teeth");
        if (konteksGigi && w === "teeth") ganti("tooth");
        if (konteksGigi && w === "hurts") ganti("hurt");
        if (konteksGigi && w === "hurt") ganti("hurts");
        if (konteksSore && w === "afternoon") ganti("evening");
        if (konteksSore && w === "evening") ganti("afternoon");
        // r68 temuan vision: "just" ditolak maunya "only" padahal
        // keduanya berarti hanya di posisi ini (only five minutes =
        // just five minutes, I only want tea = I just want tea).
        // Penjaganya: bukan "the only ..." (satu-satunya, kata
        // sifat) dan bukan "have/has just + verb 3" (baru saja:
        // I have just finished tidak boleh jadi only finished).
        const sebelum = kata[i - 1] ?? "";
        const sesudah = kata[i + 1] ?? "";
        const angkaAtauJumlah = /^(one|two|three|four|five|six|seven|eight|nine|ten|a|an|some|few|little|\d+)$/
          .test(sesudah);
        if (w === "only"
          && !/satu-satunya|satu satunya/.test(prompt)
          && !["the", "a", "an", "my", "your", "his", "her", "our", "their"]
            .includes(sebelum)
          && sesudah !== "") {
          ganti("just");
        }
        const sesudahLampau = /(ed|en)$/.test(sesudah)
          || ["went", "came", "ate", "saw", "took", "gave", "bought",
            "thought", "brought", "left", "met", "spoke", "wrote",
            "read", "began", "drank", "slept", "woke", "got", "made",
            "said", "told", "found", "lost", "knew", "grew"].includes(sesudah);
        if (w === "just"
          && !/baru saja/.test(prompt)
          && !( ["have", "has", "had"].includes(sebelum)
            && !angkaAtauJumlah )
          && !sesudahLampau
          && sesudah !== "") {
          ganti("only");
        }
      });
    }
    frontier = berikut;
    if (frontier.length === 0) break;
  }
  return { varian: hasil, lengkap: !ketemu };
}

function jarakEditSatu(a: string, b: string): boolean {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length === b.length) {
    const beda = [...a].map((c, i) => (c === b[i] ? -1 : i)).filter((i) => i >= 0);
    if (beda.length === 1) return true;
    if (beda.length === 2) {
      const [i = 0, j = 0] = beda;
      return j === i + 1 && a[i] === b[j] && a[j] === b[i];
    }
    return false;
  }
  const pendek = a.length < b.length ? a : b;
  const panjang = a.length < b.length ? b : a;
  let i = 0;
  let j = 0;
  let lewati = false;
  while (i < pendek.length && j < panjang.length) {
    if (pendek[i] === panjang[j]) { i++; j++; }
    else if (!lewati) { lewati = true; j++; }
    else return false;
  }
  return true;
}

function typoKecil(
  given: string, expected: string,
): { given: string; correct: string } | undefined {
  const g = normalizeAnswer(given).split(" ").filter(Boolean);
  const e = normalizeAnswer(expected).split(" ").filter(Boolean);
  // Soal ejaan satu kata tetap menilai ejaan; typo hanya ditoleransi
  // di dalam kalimat, satu kata panjang, huruf pertama sama.
  if (e.length < 2 || g.length !== e.length) return undefined;
  const beda = e.map((w, i) => (w === g[i] ? -1 : i)).filter((i) => i >= 0);
  if (beda.length !== 1) return undefined;
  const at = beda[0] as number;
  const benar = e[at] as string;
  const tulis = g[at] as string;
  if (benar.length < 5 || benar[0] !== tulis[0]) return undefined;
  return jarakEditSatu(tulis, benar) ? { given: tulis, correct: benar } : undefined;
}

/**
 * r60 A3: jawaban ketik dinilai dari makna yang wajar, bukan satu
 * kalimat persis. "i am good today" untuk "Saya baik-baik saja hari
 * ini" diterima, dengan contoh lain disebut di umpan balik.
 */
/**
 * r73 jalan pintas inti sasaran: jawaban satu-dua kata yang memang
 * kata sasaran soal (glossnya disebut prompt Indonesia, atau
 * katanya sendiri ada di prompt Inggris) dinilai langsung tanpa
 * membangkitkan ribuan varian kalimat panjang — di soal cerita dua
 * kalimat varian bisa menabrak batas aman sebelum inti katanya
 * sempat ditambahkan, dan di HP kelas bawah itu juga jeda nyata.
 * Penjaga sama seperti mesin varian: bentuk persis tidak
 * dilonggarkan, sifat penjelas bukan inti bila kata isi lain juga
 * disebut, kalimat di atas 14 kata tetap menuntut kalimatnya.
 */
function intiSasaranMatches(
  ex: Exercise, target: string, g: string,
): boolean {
  const kataJawaban = g.split(" ").filter(Boolean);
  if (kataJawaban.length === 0 || kataJawaban.length > 2) return false;
  const promptTeks = `${ex.prompt} ${ex.instruction}`.toLowerCase();
  if (/verb [123]|bentuk (kemarin|sudah|lampau)|kemarin menjadi|sudah\/pernah|tulis verb|bentuk -ing|sedang berlangsung/
    .test(promptTeks)) return false;
  const awalKata = normalizeAnswer(target).split(" ").filter(Boolean);
  const promptKata = ex.prompt.toLowerCase()
    .split(/[^a-zà-ÿ]+/).filter(Boolean);
  if (awalKata.length > 14 || promptKata.length > 16) return false;
  const promptBatang = promptTeks.split(/[^a-zà-ÿ]+/).filter(Boolean)
    .map(batangIndonesia);
  const tokenPrompt = new Set(promptTeks.split(/[^a-zà-ÿ]+/).filter(Boolean));
  const disebut = (w: string) => tokenPrompt.has(w)
    || glossKata(w).some((gl) => glossDisebutDiPrompt(promptBatang, gl));
  const kataSifat = new Set([
    "small", "big", "large", "little", "hot", "cold", "new",
    "good", "bad", "red", "blue", "green", "black", "white",
    "grey", "gray", "old", "young", "happy", "sad",
  ]);
  const disebutAwal = awalKata.filter(disebut);
  // Kata jawaban harus kata kunci itu sendiri, bentuk katanya, atau
  // sinonimnya (celebration untuk party, lend untuk lent).
  const cocokKata = (w: string) => awalKata.some((aw) =>
    aw === w || bentukKataSama(aw).includes(w)
    || sinonimKata(aw).includes(w)
    || sinonimKata(w).includes(aw));
  if (kataJawaban.length === 1) {
    const w = kataJawaban[0] as string;
    if (!cocokKata(w)) return false;
    const sasaran = awalKata.filter((aw) =>
      aw === w || bentukKataSama(aw).includes(w)
      || sinonimKata(aw).includes(w));
    if (!sasaran.some(disebut) && !disebut(w)) return false;
    if (kataSifat.has(w) && disebutAwal.length > 1) return false;
    return true;
  }
  // Frasa inti dua kata berdampingan di kunci (fried rice,
  // watched film) atau some/the + kata sasaran.
  const [a = "", b = ""] = kataJawaban;
  if ((a === "some" || a === "the") && cocokKata(b)
    && (disebut(b) || awalKata.some((aw) => disebut(aw)
      && (aw === b || sinonimKata(aw).includes(b))))) return true;
  for (let i = 0; i + 1 < awalKata.length; i++) {
    if (awalKata[i] === a && awalKata[i + 1] === b) return true;
  }
  return false;
}

export function typingAnswerVerdict(ex: Exercise, given: string): TypingVerdict {
  const example = ex.answer;
  if (ex.perkenalanSendiri === "ketik") {
    return {
      correct: perkenalanSendiriMatches(given, "ketik"),
      alternative: false, example,
    };
  }
  const kunciInti = [ex.answer, ...(ex.answerAlternatives ?? [])];
  const targets = [...kunciInti];
  const penuh = ex.speakText ?? "";
  const soalIsian = /_{2,}/.test(ex.prompt);
  if (!soalIsian
    && penuh.trim().split(/\s+/).length > ex.answer.trim().split(/\s+/).length) {
    targets.push(penuh);
  }
  const g = normalizeAnswer(given);
  // Cocok persis dengan salah satu kunci/alternatif: langsung
  // benar tanpa membangkitkan ribuan varian (soal kabar punya
  // 64 alternatif; di HP kelas bawah ini bedanya terasa).
  const persis = targets.some((t) => normalizeAnswer(t) === g)
    || (soalIsian && penuh !== "" && normalizeAnswer(penuh) === g);
  // r73: inti sasaran dinilai langsung (lihat intiSasaranMatches).
  // r77: inti sasaran hanya dari kunci itu sendiri. Dulu kalimat
  // penuh speakText ikut, jadi kata lain di kalimat soal isian
  // (weather/can/son) ikut diterima sebagai jawaban kata hilang.
  if (!persis && kunciInti.some((t) => intiSasaranMatches(ex, t, g))) {
    return {
      correct: true, alternative: true, example,
      note: `“${given.trim()}” adalah kata intinya. Kalimat lengkapnya: “${example}.”`,
    };
  }
  // Prefilter token isi: target yang tidak berbagi satu pun kata
  // isi (termasuk bentuk/sinonimnya) dengan jawaban tidak mungkin
  // cocok, jadi variannya tidak dibangkitkan. Ini yang membuat
  // soal 64 alternatif tetap cepat di HP kelas bawah.
  const tokenIsi = (teks: string) => teks.split(" ").filter((w) =>
    w && !KATA_FUNGSI.has(w)
    && !["am", "is", "are", "was", "were", "be", "been", "being",
      "have", "has", "had", "do", "does", "did", "will", "would",
      "shall", "can", "could", "please", "thank", "you"].includes(w));
  const tokenJawaban = new Set<string>();
  for (const w of tokenIsi(g)) {
    tokenJawaban.add(w);
    for (const b of bentukKataSama(w)) tokenJawaban.add(b);
    for (const lain of sinonimKata(w)) tokenJawaban.add(lain);
    if (w === "another") { tokenJawaban.add("one"); tokenJawaban.add("more"); }
    if (w === "one" || w === "more") tokenJawaban.add("another");
    for (const lain of kataGlossSama(w)) tokenJawaban.add(lain);
    const angkaPrefilter: Record<string, string> = {
      zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5",
      six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
      "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
      "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
      "10": "ten",
    };
    const pasanganAngka = angkaPrefilter[w];
    if (pasanganAngka) tokenJawaban.add(pasanganAngka);
    for (const grup of [
      ["wood", "wooden"], ["iron", "metal", "steel"],
      ["lesson", "class"], ["earn", "make"], ["that", "this"],
      ["good", "fine", "well", "okay", "ok"], ["greet", "greeting", "hello"],
      ["doctor", "go", "see"], ["wash", "hands"], ["sun", "sunny", "sunshine"],
      ["daily", "every", "day"], ["saw", "watched", "watch", "see"],
      ["movie", "film"], ["some", "rice", "water", "bread"],
      ["party", "celebration"], ["lend", "lent", "loan", "borrow"],
      ["rice", "paddy", "steamed", "cooked"], ["they", "them"],
    ]) {
      if (grup.includes(w)) for (const lain of grup) tokenJawaban.add(lain);
    }
  }
  const tercakup = new Set<string>();
  for (const target of targets) {
    // Target yang sudah termasuk varian target sebelumnya tidak
    // perlu dibangkitkan ulang: variannya sama.
    if (!persis && tercakup.has(normalizeAnswer(target))) continue;
    // Hanya soal banyak alternatif yang diprefilter; kunci tunggal
    // selalu dibangkitkan penuh supaya parafrase tanpa kata
    // bersama (shallot = red onion, of course = sure) tetap sah.
    if (!persis && targets.length > 8 && tokenJawaban.size > 0
      && !tokenIsi(normalizeAnswer(target)).some((w) =>
        tokenJawaban.has(w)
        || bentukKataSama(w).some((b) => tokenJawaban.has(b)))) {
      continue;
    }
    const varian = persis ? new Set([g]) : varianJawabanWajar(ex, target, g);
    for (const v of varian) tercakup.add(v);
    if (varian.has(g)) {
      const alternative = !answerMatches(given, ex.answer);
      const iKecil = /(^|\s)i(\s|$)/.test(given.trim());
      return {
        correct: true,
        alternative,
        example,
        note: alternative
          ? `“${given.trim()}” juga wajar. Contoh lain: “${example}.”${iKecil ? " Ingat, I selalu huruf besar." : ""}`
          : iKecil
            ? `Benar. Ingat, I selalu huruf besar: “${example}.”`
            : undefined,
      };
    }
  }
  // Kalimat lengkap yang memuat inti jawaban + keterangan tempat
  // yang memang ada di soal Indonesia diterima, mis. kunci
  // "She lives in a small village" dijawab "... near the river"
  // untuk soal yang menyebut dekat sungai.
  for (const target of targets) {
    const inti = normalizeAnswer(target);
    const prompt = `${ex.prompt} ${ex.instruction}`.toLowerCase();
    const tambahanSah = [
      [/sungai|river/, "near the river"],
      [/sekolah|school/, "near the school"],
      [/pasar|market/, "near the market"],
    ] as const;
    for (const [pola, tambahan] of tambahanSah) {
      if (pola.test(prompt) && g === `${inti} ${tambahan}`) {
        return {
          correct: true, alternative: true, example,
          note: `“${given.trim()}” juga wajar. Contoh lain: “${example}.”`,
        };
      }
    }
    if (inti.split(" ").length >= 4 && g.startsWith(`${inti} `)
      && !/\b(not|never|no)\b/.test(g.slice(inti.length))
      && g.slice(inti.length).trim().split(" ").length <= 5
      && /^(near|in|on|at|with|today|tomorrow|every)\b/.test(
        g.slice(inti.length).trim())) {
      return {
        correct: true, alternative: true, example,
        note: `“${given.trim()}” juga wajar. Contoh lain: “${example}.”`,
      };
    }
  }
  if (ex.openAnswerPrefixes && openAnswerMatches(given, ex.openAnswerPrefixes)) {
    return { correct: true, alternative: true, example };
  }
  for (const target of targets) {
    const typo = typoKecil(given, target);
    if (typo) {
      return {
        correct: true, alternative: false, typo, example,
        note: `Hampir persis: ejaan yang benar “${typo.correct}”, bukan “${typo.given}”.`,
      };
    }
  }
  return { correct: false, alternative: false, example };
}

export function typingAnswerMatches(ex: Exercise, given: string): boolean {
  return typingAnswerVerdict(ex, given).correct;
}

/**
 * r98: keputusan aplikasi sendiri bila AI pemeriksa timeout/tidak
 * tersedia. Jawaban wajar yang memuat hampir semua kata inti kunci
 * (mis. "Rice fields surround our village" untuk kunci "Our village
 * is surrounded by rice fields": village+rice+fields) tidak boleh
 * dihukum hanya karena AI lambat. Syarat ketat: minimal 2 kata inti
 * sama dan minimal 2/3 kata inti kunci hadir (bentuk kata mirip
 * dihitung sama), supaya jawaban asal tetap salah.
 */
export function timeoutFallbackBenar(
  answer: string, alternatives: readonly string[], given: string,
): boolean {
  const fungsi = new Set(["a", "an", "the", "i", "you", "he", "she",
    "it", "we", "they", "is", "are", "am", "was", "were", "to", "of",
    "in", "on", "at", "for", "with", "and", "or", "my", "your", "by"]);
  const isi = (t: string) => t.toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").split(" ")
    .filter((w) => w && !fungsi.has(w));
  const kataJawaban = isi(given);
  if (kataJawaban.length === 0) return false;
  const mirip = (a: string, b: string) => a === b
    || (a.length >= 4 && b.length >= 4
      && (a.startsWith(b.slice(0, 4)) || b.startsWith(a.slice(0, 4))));
  return [answer, ...alternatives].some((kunci) => {
    const inti = isi(kunci);
    if (inti.length === 0) return false;
    const hadir = inti.filter((w) => kataJawaban.some((g) => mirip(g, w))).length;
    return hadir >= Math.min(2, inti.length)
      && hadir / inti.length >= 2 / 3;
  });
}

/**
 * r60 A3: satu baris isi umpan balik. Judul verdict adalah baris
 * pertama di layar; fungsi ini baris keduanya — tidak ada lagi
 * jadwal SRS panjang atau rincian skor berparagraf.
 */
export function ringkasUmpanBalik(
  ex: Exercise,
  opts: {
    correct: boolean;
    skipped?: boolean;
    helped?: boolean;
    note?: string;
    score?: {
      recognized: number; matched: number; total: number; missing: string[];
    } | null;
    retry?: boolean;
    /** Blok review: materi dijadwalkan lagi ±1 jam, tidak berputar. */
    reviewDeferred?: boolean;
  },
): string {
  const ekor = opts.retry
    ? " Soal ini muncul lagi di akhir sesi."
    : opts.reviewDeferred
      ? " Materi ini dijadwalkan lagi sekitar 1 jam lagi dan keluar dari total antrean sekarang, tidak berputar di blok ini."
      : "";
  // r65: yang dilewati/dibantu/salah tidak dipuji. Penjelasan lama
  // yang diawali "Bagus!" tidak boleh tampil sebagai isi umpan balik
  // skip pertama (temuan Sekolah), jadi pujiannya dilepas dan kalimat
  // materinya yang ditampilkan.
  const tanpaPujian = (teks: string) => (opts.correct && !opts.skipped && !opts.helped
    ? teks
    : teks.replace(/^(bagus|hebat|mantap|luar biasa|kerja bagus|sempurna)[!.,:]\s*/i, ""));
  // r98 temuan vision (rice fields ditolak sesudah AI timeout,
  // kunci tidak tampil): umpan balik salah/dilewati/dibantu WAJIB
  // menyebut jawaban yang tepat, apa pun catatannya — catatan
  // timeout/AI tidak boleh menggantikan kunci. Soal data sendiri
  // (perkenalan/pola terbuka) tidak punya satu kunci, jadi contoh
  // tidak dipaksakan sebagai satu-satunya jawaban.
  const kunciTampil = (isi: string): string => {
    if (opts.correct && !opts.skipped && !opts.helped) return "";
    if (!ex.answer?.trim() || ex.openAnswerPrefixes || ex.perkenalanSendiri
      || ex.type === "match") return "";
    const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ").trim();
    if (norm(isi).includes(norm(ex.answer))) return "";
    return ` Jawaban yang tepat: “${ex.answer}”.`;
  };
  if (opts.note) {
    const note = tanpaPujian(opts.note.replace(/\s+/g, " ").trim());
    const satu = note.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? note;
    const isi = satu.length > 170 ? `${satu.slice(0, 167).trimEnd()}…` : satu;
    return `${isi}${kunciTampil(isi)}${ekor}`;
  }
  if (opts.score) {
    const hilang = opts.score.missing.length > 0
      ? ` Belum terdengar: ${opts.score.missing.join(", ")}.`
      : "";
    return `Kata dikenali ${opts.score.recognized}% · lengkap ${opts.score.matched}/${opts.score.total}.${hilang}${ekor}`;
  }
  const explain = tanpaPujian((ex.explain ?? "").replace(/\s+/g, " ").trim());
  const kalimatPertama = explain.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? explain;
  const ringkas = kalimatPertama.length > 170
    ? `${kalimatPertama.slice(0, 167).trimEnd()}…`
    : kalimatPertama;
  if (ringkas) return `${ringkas}${kunciTampil(ringkas)}${ekor}`;
  if (opts.correct) return `Jawabanmu tepat.${ekor}`;
  return ex.answer?.trim()
    ? `Jawaban yang tepat: “${ex.answer}”.${ekor}`
    : `Belum tepat. Coba lagi ya.${ekor}`;
}

/** Latihan bunyi sulit untuk penutur Indonesia: dengar contoh, lalu tirukan. */
export const SOUND_DRILLS = [
  { id: "th", title: "Bunyi th", tip: "Ujung lidah di antara gigi, tiup pelan. Bukan t, bukan s.", examples: ["thank you", "I think so", "three brothers"] },
  { id: "vf", title: "Bunyi v dan f", tip: "v: gigi atas menyentuh bibir bawah, bergetar. f: sama tapi tanpa getar.", examples: ["very fine", "I have five", "visit my friend"] },
  { id: "ed", title: "Akhiran -ed (kemarin)", tip: "Akhir kata harus terdengar: worked, played, wanted.", examples: ["I worked yesterday", "We played together", "She wanted water"] },
  { id: "s", title: "Akhiran -s (banyak / he-she)", tip: "Jangan telan s di akhir: books, cats, he goes.", examples: ["two books", "He goes to school", "She likes cats"] },
] as const;


// ============================ SET LATIHAN PER KEMAMPUAN ============================
// Dipakai Practice (Daily/Quick/Intensive/Free/Exam) dan mini-boss unit.
// Semua soal dibangkitkan dari materi pelajaran yang relevan, distraktor
// dibatasi levelnya, dan target tidak berulang dalam satu sesi.

function poolOrFirst(lessons: FlatLesson[]): FlatLesson[] {
  return lessons.length > 0 ? lessons : ALL_LESSONS.slice(0, 1);
}

/**
 * Latihan Kosakata (r40): bukan arti kata lepas dua arah. Kata yang
 * sama berganti bentuk di dalam kalimatnya — dengar kalimat,
 * lengkapi kalimat, tulis isian dari ingatan, ucapkan kalimatnya —
 * supaya kata dipakai, bukan cuma dikenali.
 */
export function vocabularySet(lessons: FlatLesson[], count = 8): Exercise[] {
  const rand = rng(freshSeed("vocab"));
  const pool = poolOrFirst(lessons);
  const used = new Set<string>();
  return Array.from({ length: count }, (_, i) => {
    const lesson = pick(pool, rand);
    const word = pickVocabWithContext(lesson, rand, used);
    switch (i % 4) {
      case 0: return vocabListeningExerciseFor(lesson, word, rand, `vc${i}`);
      case 1: return vocabFillExerciseFor(lesson, word, rand, `vc${i}`);
      case 2: return vocabTypingExerciseFor(lesson, word, `vc${i}`);
      default: return vocabSpeakingExerciseFor(lesson, word, `vc${i}`);
    }
  });
}

export function grammarSet(lessons: FlatLesson[], count = 8): Exercise[] {
  const rand = rng(freshSeed("grammar"));
  const pool = poolOrFirst(lessons);
  const used = new Set<string>();
  const usedGrammar = new Set<string>();
  return Array.from({ length: count }, (_, i) => {
    const lesson = pick(pool, rand);
    // Soal grammar pelajaran yang sama tidak boleh muncul dua kali dalam
    // satu sesi (dulu pemula 1 pelajaran mendapat soal yang sama persis);
    // slot berikutnya diganti soal isi-kalimat dari pelajaran itu.
    if (i % 2 === 0 && !usedGrammar.has(lesson.id)) {
      usedGrammar.add(lesson.id);
      return { ...grammarExerciseFor(lesson, rand, `gr${i}`), lessonId: lesson.id };
    }
    return { ...fillExercise(lesson, rand, `gr${i}`, used), lessonId: lesson.id };
  });
}

export function sentenceSet(lessons: FlatLesson[], count = 8): Exercise[] {
  const rand = rng(freshSeed("sentence"));
  const pool = poolOrFirst(lessons);
  const used = new Set<string>();
  return Array.from({ length: count }, (_, i) =>
    builderExercise(pick(pool, rand), rand, `sb${i}`, used));
}

export function writingSet(lessons: FlatLesson[], count = 6): Exercise[] {
  const rand = rng(freshSeed("writing"));
  const pool = poolOrFirst(lessons);
  const used = new Set<string>();
  return Array.from({ length: count }, (_, i) =>
    typingExercise(pick(pool, rand), rand, `wr${i}`, used));
}

export function translationSet(lessons: FlatLesson[], count = 8): Exercise[] {
  const rand = rng(freshSeed("translation"));
  const pool = poolOrFirst(lessons);
  const used = new Set<string>();
  return Array.from({ length: count }, (_, i) => {
    const lesson = pick(pool, rand);
    // Bergantian: Indonesia->Inggris (ketik) dan Inggris->Indonesia (pilih).
    if (i % 2 === 0) return typingExercise(lesson, rand, `tr${i}`, used);
    const sent = pickUnused(lessonSentences(lesson), rand, used);
    return {
      id: `tr${i}`, type: "translate" as const,
      instruction: "Apa arti kalimat bahasa Inggris ini?",
      ajar: `Baca pelan-pelan, tidak perlu paham tiap kata. ${kataBantu(lesson, sent.en)}`,
      prompt: sent.en,
      answer: sent.id,
      options: optionsFor(sent.id, unitSentences(lesson).map((s) => s.id), rand),
      speakText: sent.en, speakRate: cefrRate(lesson.unit.cefr),
      explain: `"${sent.en}" artinya "${sent.id}".`,
      mistakeEn: sent.en, mistakeId: sent.id,
    };
  });
}

export type SkillId =
  | "vocabulary" | "grammar" | "listening" | "speaking"
  | "reading" | "writing" | "translation" | "sentence" | "conversation";

export function skillSet(
  skill: SkillId, lessons: FlatLesson[], count: number,
  focusWords: readonly string[] = [],
): Exercise[] {
  switch (skill) {
    case "vocabulary": return vocabularySet(lessons, count);
    case "grammar": return grammarSet(lessons, count);
    case "listening": return listeningSet(lessons, count);
    case "speaking":
      return speakingSet(lessons, Math.min(count, 8), focusWords);
    case "reading": return readingSet(lessons);
    case "writing": return writingSet(lessons, Math.min(count, 8));
    case "translation": return translationSet(lessons, count);
    case "sentence": return sentenceSet(lessons, count);
    case "conversation": return conversationSet(lessons, focusWords);
  }
}

/** Tantangan akhir unit (mini-boss): campuran semua pelajaran unit itu. */
export function unitBossSet(unitId: string, count = 10): Exercise[] {
  const lessons = ALL_LESSONS.filter((l) => l.unit.id === unitId);
  return mixedExercises(lessons, count, `boss-${unitId}`);
}

/** Tes per unit: grammar + kosakata + listening + susun kalimat unit itu. */
export function unitTestSet(unitId: string): Exercise[] {
  const lessons = ALL_LESSONS.filter((l) => l.unit.id === unitId);
  return [
    ...grammarSet(lessons, 4),
    ...vocabularySet(lessons, 4),
    ...listeningSet(lessons, 3),
    ...sentenceSet(lessons, 3),
  ];
}

/**
 * Ujian Pengulangan satu unit: 12 soal campuran HANYA dari pelajaran
 * unit itu (materi yang sudah dipelajari), tanpa soal cocokkan dan
 * tanpa bantuan berlebihan. Bentuk soal beragam seperti les:
 * kosakata, terjemahan, listening, grammar, isi kosong, susun kalimat,
 * ketik (mengingat aktif), percakapan/bacaan, dan speaking penutup.
 * Target tidak berulang dalam satu ujian; soal berganti tiap percobaan
 * agar mengulang ujian benar-benar menguji ingatan, bukan hafalan soal.
 */
export function unitExamSet(unitId: string, seedSuffix = ""): Exercise[] {
  // r56: ujian akhir Unit 1 adalah tugas baru tokoh baru, bukan
  // campuran generik. seedSuffix membawa nomor percobaan ("-0",
  // "-1", ...) supaya tokohnya berganti tiap percobaan.
  if (unitId === "u1") {
    const attempt = Number.parseInt(seedSuffix.replace(/[^0-9]/g, ""), 10);
    return unit1ExamExercises(Number.isNaN(attempt) ? 0 : attempt);
  }
  const lessons = ALL_LESSONS.filter((l) => l.unit.id === unitId);
  const pool = lessons.length > 0 ? lessons : ALL_LESSONS.slice(0, 3);
  const rand = rng(freshSeed(`exam-${unitId}${seedSuffix}`));
  const used = new Set<string>();
  const shuffledLessons = shuffle(pool, rand);
  const lessonAt = (i: number): FlatLesson =>
    shuffledLessons[i % shuffledLessons.length] as FlatLesson;
  const tag = (ex: Exercise, lesson: FlatLesson): Exercise => ({
    ...ex, tag: "exam", lessonId: lesson.id,
  });

  const list: Exercise[] = [];
  const push = (ex: Exercise | null, lesson: FlatLesson) => {
    if (ex) list.push(tag(ex, lesson));
  };

  // Pembuka ringan, lalu makin menuntut ingatan aktif.
  push(vocabFillExerciseFor(lessonAt(0),
    pickVocabWithContext(lessonAt(0), rand, used), rand, "ex1"), lessonAt(0));
  push(listeningExercise(lessonAt(1), rand, "ex2", used), lessonAt(1));
  push(grammarExerciseFor(lessonAt(0), rand, "ex3"), lessonAt(0));
  push(vocabTypingExerciseFor(lessonAt(2),
    pickVocabWithContext(lessonAt(2), rand, used), "ex4"), lessonAt(2));
  push(fillExercise(lessonAt(1), rand, "ex5", used), lessonAt(1));
  push(builderExercise(lessonAt(2), rand, "ex6", used), lessonAt(2));
  push(grammarExerciseFor(lessonAt(1), rand, "ex7"), lessonAt(1));
  // Percakapan atau bacaan dari unit ini bila ada; bila tidak ada,
  // ganti terjemahan kalimat agar jumlah soal tetap 12.
  const dialogueLesson = shuffledLessons.find((l) => l.dialogue);
  const readingLesson = shuffledLessons.find((l) => l.reading);
  if (dialogueLesson) {
    push(dialogueExerciseFor(dialogueLesson, rand, "ex9"), dialogueLesson);
  } else if (readingLesson) {
    push(readingExerciseFor(readingLesson, rand, "ex9"), readingLesson);
  } else {
    const lesson = lessonAt(0);
    push(
      sentenceTranslateExerciseFor(
        lesson, pickUnused(lessonSentences(lesson), rand, used), rand, "ex9"),
      lesson,
    );
  }
  if (readingLesson && readingLesson !== dialogueLesson) {
    push(readingExerciseFor(readingLesson, rand, "ex10"), readingLesson);
  } else {
    push(fillExercise(lessonAt(2), rand, "ex10", used), lessonAt(2));
  }
  // Mengingat aktif tanpa pilihan: ketik kata + ketik kalimat.
  push(
    vocabTypingExerciseFor(lessonAt(1), pickVocabWithContext(lessonAt(1), rand, used), "ex11"),
    lessonAt(1),
  );
  push(typingExercise(lessonAt(2), rand, "ex12", used), lessonAt(2));
  // Penutup berani bicara (boleh dilewati, tidak menghukum).
  push(speakingExercise(lessonAt(0), rand, "ex13", used), lessonAt(0));
  return list;
}

/** Tes per level CEFR: campuran pelajaran level itu (yang sudah terbuka). */
export function cefrTestSet(cefr: string, unlocked: FlatLesson[]): Exercise[] {
  const inLevel = unlocked.filter((l) => l.unit.cefr === cefr);
  const pool = inLevel.length > 0 ? inLevel : ALL_LESSONS.filter((l) => l.unit.cefr === cefr).slice(0, 3);
  return [
    ...vocabularySet(pool, 4),
    ...grammarSet(pool, 4),
    ...listeningSet(pool, 3),
    ...translationSet(pool, 3),
    ...readingSet(pool).slice(0, 2),
  ];
}
