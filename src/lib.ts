// Logika inti Belajar Bahasa Inggris standalone: progres lokal, soal, penilaian.
// Koin selalu unlimited (∞) — gamifikasi tidak boleh menghentikan belajar.

import { LESSONS, UNITS, VERBS, type Lesson } from "./data.ts";
import { WORD_BANK } from "./wordbank.ts";
import { looksIndonesian } from "./conversation.ts";

export interface Mistake {
  prompt: string;
  answer: string;
  category: string;
  at: string;
  /** Kotak pengulangan berjarak 0-3 (Fase 5). Progres lama tanpa field
   *  ini dianggap kotak 0 dan langsung jatuh tempo. */
  box?: number;
  /** Tanggal jatuh tempo review berikutnya (YYYY-MM-DD). */
  due?: string;
}

export interface SpeakingRecord {
  mode: string;
  prompt: string;
  transcript: string;
  score: number;
  at: string;
}

export interface Progress {
  name: string;
  dailyTarget: number;
  xp: number;
  hearts: number;
  completed: string[];
  stars: Record<string, number>;
  mistakes: Mistake[];
  speaking: SpeakingRecord[];
  studyDays: string[];
  xpToday: number;
  xpDate: string;
  verbDone: string[];
  /** Kunci soal latihan terakhir yang sudah muncul, agar sesi berikut berganti. */
  recentPractice: string[];
  /** ID topik percakapan Bicara terakhir, agar topik berganti-ganti. */
  recentTopics: string[];
  /** Sudah pernah cek level awal (atau memilih mulai dari nol). */
  placementDone: boolean;
  /** Label hasil cek level, mis. "A2 — mulai dari unit Kemarin (Verb 2)". */
  placementLevel: string;
  /** Perkiraan kemampuan dalam skala unit (0 = unit pertama). Bergerak
   *  pelan-pelan naik/turun mengikuti jawaban benar/salah (adaptif). */
  ability: number;
  /** Misi harian (Fase 5): penghitung hari berjalan, reset tiap hari baru.
   *  Misi hanya memotivasi — tidak pernah menghalangi belajar. */
  questDate: string;
  questLessons: number;
  questQuestions: number;
  questSpeaking: number;
  /** Tanggal-tanggal misi harian tuntas semua (untuk pencapaian). */
  questDays: string[];
  /** Jam pengingat belajar pilihan pengguna "HH:MM", "" = mati (Fase 5).
   *  Pengingat berbunyi saat aplikasi terbuka; tanpa server tidak ada
   *  push saat aplikasi tertutup total — itu dinyatakan jujur di UI. */
  reminderTime: string;
}

export const DEFAULT_PROGRESS: Progress = {
  name: "",
  dailyTarget: 30,
  xp: 0,
  hearts: 5,
  completed: [],
  stars: {},
  mistakes: [],
  speaking: [],
  studyDays: [],
  xpToday: 0,
  xpDate: "",
  verbDone: [],
  recentPractice: [],
  recentTopics: [],
  placementDone: false,
  placementLevel: "",
  ability: 0,
  questDate: "",
  questLessons: 0,
  questQuestions: 0,
  questSpeaking: 0,
  questDays: [],
  reminderTime: "",
};

const STORAGE = "english-quest-progress-v1";

export function normalizeProgress(raw: unknown): Progress {
  const p = (raw && typeof raw === "object" ? raw : {}) as Partial<Progress>;
  const num = (v: unknown, fallback: number, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  return {
    name: typeof p.name === "string" ? p.name.slice(0, 40) : "",
    dailyTarget: num(p.dailyTarget, 30, 5, 200),
    xp: num(p.xp, 0, 0, 10_000_000),
    hearts: num(p.hearts, 5, 0, 5),
    completed: arr<string>(p.completed).filter((x) => typeof x === "string"),
    stars: p.stars && typeof p.stars === "object" ? p.stars : {},
    mistakes: arr<Mistake>(p.mistakes).slice(-100),
    speaking: arr<SpeakingRecord>(p.speaking).slice(-50),
    studyDays: arr<string>(p.studyDays).filter((x) => typeof x === "string"),
    xpToday: num(p.xpToday, 0, 0, 100_000),
    xpDate: typeof p.xpDate === "string" ? p.xpDate : "",
    verbDone: arr<string>(p.verbDone).filter((x) => typeof x === "string"),
    recentPractice: arr<string>(p.recentPractice).filter((x) => typeof x === "string").slice(-80),
    recentTopics: arr<string>(p.recentTopics).filter((x) => typeof x === "string").slice(-8),
    placementDone: p.placementDone === true,
    placementLevel: typeof p.placementLevel === "string" ? p.placementLevel.slice(0, 120) : "",
    ability: num(p.ability, 0, 0, UNITS.length - 1),
    questDate: typeof p.questDate === "string" ? p.questDate : "",
    questLessons: num(p.questLessons, 0, 0, 1000),
    questQuestions: num(p.questQuestions, 0, 0, 100_000),
    questSpeaking: num(p.questSpeaking, 0, 0, 1000),
    questDays: arr<string>(p.questDays).filter((x) => typeof x === "string").slice(-365),
    reminderTime: typeof p.reminderTime === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.reminderTime)
      ? p.reminderTime : "",
  };
}

export function loadProgress(): Progress {
  try {
    return normalizeProgress(JSON.parse(localStorage.getItem(STORAGE) ?? "null"));
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(p));
  } catch {
    // Penyimpanan penuh/diblokir: aplikasi tetap jalan, progres sesi ini di memori.
  }
}

export function resetProgress(): void {
  localStorage.removeItem(STORAGE);
}

export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function streakOf(studyDays: string[], today = todayKey()): number {
  const days = new Set(studyDays);
  let streak = 0;
  const cursor = new Date(`${today}T12:00:00Z`);
  if (!days.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function awardXp(p: Progress, amount: number): Progress {
  const today = todayKey();
  const xpToday = p.xpDate === today ? p.xpToday + amount : amount;
  const studyDays = p.studyDays.includes(today) ? p.studyDays : [...p.studyDays, today];
  return { ...p, xp: p.xp + amount, xpToday, xpDate: today, studyDays };
}

export function levelOf(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

// --- Misi harian (Fase 5) ---
// Tiga misi sederhana per hari. Hanya memotivasi: tidak ada hukuman,
// koin/nyawa tetap ∞, dan belajar tidak pernah terhalang misi.
export const QUEST_GOALS = { lessons: 1, questions: 10, speaking: 3 } as const;

export interface QuestToday {
  lessons: number;
  questions: number;
  speaking: number;
  done: boolean;
}

export function questToday(p: Progress, today = todayKey()): QuestToday {
  const fresh = p.questDate === today;
  const q = {
    lessons: fresh ? p.questLessons : 0,
    questions: fresh ? p.questQuestions : 0,
    speaking: fresh ? p.questSpeaking : 0,
  };
  return {
    ...q,
    done: q.lessons >= QUEST_GOALS.lessons &&
      q.questions >= QUEST_GOALS.questions &&
      q.speaking >= QUEST_GOALS.speaking,
  };
}

/** Tambah penghitung misi hari ini; hari berganti = penghitung mulai 0.
 *  Hari misi tuntas dicatat sekali untuk pencapaian. */
export function bumpQuest(
  p: Progress,
  patch: Partial<{ lessons: number; questions: number; speaking: number }>,
  today = todayKey(),
): Progress {
  const cur = questToday(p, today);
  const next: Progress = {
    ...p,
    questDate: today,
    questLessons: cur.lessons + (patch.lessons ?? 0),
    questQuestions: cur.questions + (patch.questions ?? 0),
    questSpeaking: cur.speaking + (patch.speaking ?? 0),
  };
  if (questToday(next, today).done && !next.questDays.includes(today)) {
    next.questDays = [...next.questDays, today].slice(-365);
  }
  return next;
}

// --- Review terjadwal (Fase 5) ---
// Kesalahan dijadwalkan ulang berjarak: benar → kotak naik dan jeda makin
// panjang (1, 3, 7, 16 hari), lulus kotak terakhir = tuntas dan hilang dari
// daftar. Salah lagi → kembali kotak 0, jatuh tempo besok.
export const REVIEW_INTERVALS = [1, 3, 7, 16];

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function mistakeKey(m: { prompt: string; answer: string }): string {
  return `${m.prompt.toLowerCase()}|${m.answer.toLowerCase()}`;
}

/** Catat kesalahan baru ke jadwal review; soal yang sama tidak digandakan,
 *  jadwalnya diulang dari kotak 0. */
export function scheduleMistakes(
  existing: Mistake[],
  fresh: { prompt: string; answer: string; category: string }[],
  today = todayKey(),
): Mistake[] {
  const byKey = new Map(existing.map((m) => [mistakeKey(m), m]));
  for (const m of fresh) {
    byKey.set(mistakeKey(m), {
      ...m, at: new Date().toISOString(), box: 0, due: addDays(today, REVIEW_INTERVALS[0]),
    });
  }
  return [...byKey.values()].slice(-100);
}

/** Kesalahan yang sudah jatuh tempo hari ini (termasuk progres lama yang
 *  belum punya jadwal). */
export function dueMistakes(mistakes: Mistake[], today = todayKey()): Mistake[] {
  return mistakes
    .filter((m) => !m.due || m.due <= today)
    .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
}

/** Sesudah sesi review: yang benar naik kotak (atau tuntas), yang salah
 *  kembali kotak 0 jatuh tempo besok. */
export function advanceReview(
  mistakes: Mistake[],
  reviewedKeys: string[],
  wrongKeys: string[],
  today = todayKey(),
): Mistake[] {
  const reviewed = new Set(reviewedKeys);
  const wrong = new Set(wrongKeys);
  const out: Mistake[] = [];
  for (const m of mistakes) {
    const key = mistakeKey(m);
    if (!reviewed.has(key)) { out.push(m); continue; }
    if (wrong.has(key)) {
      out.push({ ...m, box: 0, due: addDays(today, REVIEW_INTERVALS[0]) });
      continue;
    }
    const box = (m.box ?? 0) + 1;
    if (box >= REVIEW_INTERVALS.length) continue; // tuntas, tidak dijadwalkan lagi
    out.push({ ...m, box, due: addDays(today, REVIEW_INTERVALS[box]) });
  }
  return out;
}

/** Soal review terjadwal: kesalahan jatuh tempo dibuat ulang dalam bentuk
 *  soal BERBEDA dari aslinya (arti/terjemah/dengar dari bank kata), lalu
 *  dilengkapi kata materi lama yang sudah selesai tapi jauh dari posisi
 *  sekarang, supaya materi lama tidak terlupakan. */
export function scheduledReviewExercises(
  p: Progress,
  currentIdx: number,
  count = 8,
  today = todayKey(),
): { exercises: Exercise[]; reviewKeys: string[]; dueCount: number } {
  const due = dueMistakes(p.mistakes, today);
  const exercises: Exercise[] = [];
  const reviewKeys: string[] = [];
  const usedTargets = new Set<string>();

  const choicesFor = (correct: string, pool: string[], seedText: string) => {
    const others = shuffle([...new Set(pool.filter((x) => x !== correct))], seedFrom(seedText)).slice(0, 3);
    return shuffle([correct, ...others], seedFrom(`${seedText}#pilihan`));
  };

  // Kata dicari di bank kata, lalu di kosakata unit inti (mis. "name"
  // hanya ada di unit inti) supaya bentuk soal review tetap bisa berganti.
  const lookupWord = (answer: string) => {
    const fromBank = WORD_BANK.find(
      (w) => w.en.toLowerCase() === answer.toLowerCase() || w.id.toLowerCase() === answer.toLowerCase(),
    );
    if (fromBank) return fromBank;
    for (const unit of UNITS) {
      const pair = unit.vocab.find(
        ([en, idn]) => en.toLowerCase() === answer.toLowerCase() || idn.toLowerCase() === answer.toLowerCase(),
      );
      if (pair) {
        const sentence = unit.sentences.find(([en]) =>
          en.toLowerCase().includes(pair[0].toLowerCase())) ?? unit.sentences[0];
        return { en: pair[0], id: pair[1], example: sentence[0], exampleId: sentence[1] };
      }
    }
    return undefined;
  };

  for (const m of due) {
    if (exercises.length >= count) break;
    const word = lookupWord(m.answer);
    reviewKeys.push(mistakeKey(m));
    if (!word) {
      exercises.push({
        kind: "ketik", prompt: m.prompt, answer: m.answer,
        explain: `Jawaban benar: ${m.answer}`, category: m.category,
        target: `review|${mistakeKey(m)}`,
      });
      continue;
    }
    usedTargets.add(word.en.toLowerCase());
    // Bentuk berganti mengikuti kotak: makin tinggi kotak, makin menantang.
    const form = (m.box ?? 0) % 3;
    if (form === 0) {
      exercises.push({
        kind: "dengar", prompt: "Review: dengarkan, lalu pilih artinya.", speakText: word.example,
        choices: choicesFor(word.exampleId, WORD_BANK.map((w) => w.exampleId), `review|dengar|${word.en}`),
        answer: word.exampleId,
        explain: `Kalimatnya: “${word.example}” = “${word.exampleId}”.`, category: "Review",
        target: `review|${word.en}`,
      });
    } else if (form === 1) {
      exercises.push({
        kind: "terjemah", prompt: `Review: bahasa Inggrisnya “${word.id}” adalah…`,
        choices: choicesFor(word.en, WORD_BANK.map((w) => w.en), `review|terjemah|${word.en}`),
        answer: word.en, explain: `“${word.id}” = “${word.en}”.`, category: "Review",
        target: `review|${word.en}`,
      });
    } else {
      exercises.push({
        kind: "arti", prompt: `Review: apa arti “${word.en}”?`, speakText: word.en,
        choices: choicesFor(word.id, WORD_BANK.map((w) => w.id), `review|arti|${word.en}`),
        answer: word.id, explain: `“${word.en}” artinya “${word.id}”.`, category: "Review",
        target: `review|${word.en}`,
      });
    }
  }

  // Materi lama: kata dari unit yang sudah selesai dan letaknya jauh di
  // belakang posisi sekarang, dipilih berganti tiap hari.
  if (exercises.length < count) {
    const currentUnit = LESSONS[Math.min(currentIdx, LESSONS.length - 1)].unitIndex;
    const doneUnits = new Set(
      LESSONS.filter((l) => p.completed.includes(l.id)).map((l) => l.unitIndex),
    );
    const oldWords = UNITS
      .filter((_, i) => doneUnits.has(i) && i <= currentUnit - 3)
      .flatMap((u) => u.vocab)
      .filter(([en]) => !usedTargets.has(en.toLowerCase()));
    const picked = shuffle(oldWords, seedFrom(`review-lama|${today}`)).slice(0, count - exercises.length);
    for (const [en, idn] of picked) {
      exercises.push({
        kind: "arti", prompt: `Review materi lama: apa arti “${en}”?`, speakText: en,
        choices: choicesFor(idn, WORD_BANK.map((w) => w.id), `review|lama|${en}`),
        answer: idn, explain: `“${en}” artinya “${idn}”.`, category: "Review",
        target: `review|lama|${en}`,
      });
    }
  }

  return { exercises, reviewKeys, dueCount: due.length };
}

// --- Pencapaian (Fase 5: diperluas, tetap tanpa liga/kompetisi) ---
export interface Achievement { label: string; got: boolean; hint: string }

export function achievementsOf(p: Progress, streak: number): Achievement[] {
  const checkpoints = p.completed.filter((id) => id.endsWith("-3")).length;
  const list: [string, boolean, string][] = [
    ["🌱 Pelajaran pertama selesai", p.completed.length >= 1, "Selesaikan 1 level"],
    ["📚 10 level selesai", p.completed.length >= 10, "Selesaikan 10 level"],
    ["🗺️ 50 level selesai", p.completed.length >= 50, "Selesaikan 50 level"],
    ["🏔️ 100 level selesai", p.completed.length >= 100, "Selesaikan 100 level"],
    ["👑 Checkpoint unit pertama", checkpoints >= 1, "Selesaikan Tantangan Unit"],
    ["👑👑 10 checkpoint unit", checkpoints >= 10, "Selesaikan 10 Tantangan Unit"],
    ["⭐ 100 XP", p.xp >= 100, "Kumpulkan 100 XP"],
    ["⭐⭐ 500 XP", p.xp >= 500, "Kumpulkan 500 XP"],
    ["🌟 1.000 XP", p.xp >= 1000, "Kumpulkan 1.000 XP"],
    ["🔥 Streak 3 hari", streak >= 3, "Belajar 3 hari beruntun"],
    ["🔥🔥 Streak 7 hari", streak >= 7, "Belajar 7 hari beruntun"],
    ["🏆 Streak 30 hari", streak >= 30, "Belajar 30 hari beruntun"],
    ["🏃 Kuis Verb pertama", p.verbDone.length >= 1, "Selesaikan 1 level Belajar Verb"],
    ["🏃🏃 Belajar Verb tuntas", p.verbDone.length >= 3, "Selesaikan 3 level Belajar Verb"],
    ["🎤 Bicara pertama", p.speaking.length >= 1, "Bicara 1 kali di menu Bicara"],
    ["🎤🎤 10 kali bicara", p.speaking.length >= 10, "Bicara 10 kali di menu Bicara"],
    ["🎯 Misi harian pertama tuntas", p.questDays.length >= 1, "Tuntaskan misi harian 1 hari"],
    ["🎯🎯 Misi harian 7 hari", p.questDays.length >= 7, "Tuntaskan misi harian 7 hari"],
  ];
  return list.map(([label, got, hint]) => ({ label, got, hint }));
}

export function currentLessonIndex(completed: string[]): number {
  const done = new Set(completed);
  const idx = LESSONS.findIndex((l) => !done.has(l.id));
  return idx === -1 ? LESSONS.length - 1 : idx;
}

export function isUnlocked(index: number, completed: string[]): boolean {
  if (index <= 0) return true;
  const done = new Set(completed);
  return done.has(LESSONS[index - 1].id) || done.has(LESSONS[index].id);
}

// --- Soal ---
export type ExerciseKind = "arti" | "terjemah" | "dengar" | "isi" | "susun" | "ketik" | "ucap";

export interface Exercise {
  /** Id stabil soal latihan (untuk riwayat anti-berulang). */
  id?: string;
  /** Target materi (kata/kalimat/verb) agar satu sesi tidak mengulang target sama. */
  target?: string;
  unitIndex?: number;
  kind: ExerciseKind;
  prompt: string;
  hint?: string;
  speakText?: string;
  choices?: string[];
  answer: string;
  accept?: string[];
  words?: string[];
  explain: string;
  category: string;
}

function shuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function seedFrom(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 2147483647;
  return h;
}

export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.!?,;:'"]/g, "")
    .replace(/\bi'm\b/g, "i am")
    .replace(/\byou're\b/g, "you are")
    .replace(/\bdon't\b/g, "do not")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorrect(given: string, ex: Exercise): boolean {
  const g = normalizeAnswer(given);
  return [ex.answer, ...(ex.accept ?? [])].some((a) => normalizeAnswer(a) === g);
}

export function exercisesForLesson(lesson: Lesson): Exercise[] {
  const { unit, step } = lesson;
  const seed = seedFrom(lesson.id);
  const vocab = shuffle(unit.vocab, seed);
  const sentences = shuffle(unit.sentences, seed + 3);
  const poolId = UNITS.slice(0, lesson.unitIndex + 1).flatMap((u) => u.vocab.map((v) => v[1]));
  const poolEn = UNITS.slice(0, lesson.unitIndex + 1).flatMap((u) => u.vocab.map((v) => v[0]));
  const distract = (correct: string, pool: string[], n = 3) =>
    shuffle([...new Set(pool.filter((x) => x !== correct))], seed + correct.length).slice(0, n);

  const ex: Exercise[] = [];
  // Arti kata (Inggris -> Indonesia)
  for (const [en, id] of vocab.slice(0, step === 0 ? 3 : 2)) {
    ex.push({
      kind: "arti", prompt: `Apa arti “${en}”?`, speakText: en,
      choices: shuffle([id, ...distract(id, poolId)], seed + en.length),
      answer: id, explain: `“${en}” artinya “${id}”.`, category: "Kosakata",
    });
  }
  // Terjemah kata (Indonesia -> Inggris)
  const [en1, id1] = vocab[3 % vocab.length];
  ex.push({
    kind: "terjemah", prompt: `Bahasa Inggrisnya “${id1}” adalah…`,
    choices: shuffle([en1, ...distract(en1, poolEn)], seed + 11),
    answer: en1, explain: `“${id1}” = “${en1}”.`, category: "Kosakata",
  });
  // Listening
  const [sEn, sId] = sentences[0];
  ex.push({
    kind: "dengar", prompt: "Dengarkan, lalu pilih artinya.", speakText: sEn,
    choices: shuffle([sId, ...shuffle(UNITS.slice(0, lesson.unitIndex + 1).flatMap((u) => u.sentences.map((s) => s[1])).filter((x) => x !== sId), seed + 5).slice(0, 3)], seed + 7),
    answer: sId, explain: `Kalimatnya: “${sEn}” = “${sId}”.`, category: "Listening",
  });
  // Isi kata kosong dari kalimat unit
  const [fEn, fId] = sentences[1 % sentences.length];
  const fWords = fEn.replace(/[.!?]/g, "").split(" ");
  const blankAt = Math.min(fWords.length - 1, Math.max(1, Math.floor(fWords.length / 2)));
  const blankWord = fWords[blankAt];
  ex.push({
    kind: "isi", prompt: `Lengkapi: ${fWords.map((w, i) => (i === blankAt ? "____" : w)).join(" ")}`,
    hint: fId,
    choices: shuffle([blankWord, ...distract(blankWord, poolEn.flatMap((w) => w.split(" ")))], seed + 13),
    answer: blankWord, explain: `Kalimat lengkap: “${fEn}” (${fId}).`, category: "Grammar",
  });
  // Susun kalimat
  const [bEn, bId] = sentences[2 % sentences.length];
  const bWords = bEn.replace(/[.!?]/g, "").split(" ");
  ex.push({
    kind: "susun", prompt: `Susun jadi kalimat Inggris: “${bId}”`,
    words: shuffle(bWords, seed + 17), answer: bWords.join(" "),
    explain: `Susunan benar: “${bEn}”.`, category: "Menyusun Kalimat",
  });
  if (step >= 1) {
    // Ketik terjemahan
    const [tEn, tId] = sentences[0];
    ex.push({
      kind: "ketik", prompt: `Tulis dalam bahasa Inggris: “${tId}”`,
      answer: tEn.replace(/[.!?]/g, ""), explain: `Jawaban: “${tEn}”.`, category: "Menulis",
    });
  }
  if (step === 2) {
    // Ucapkan (checkpoint) — mikrofon bila ada, ketik sebagai cadangan jujur
    const [uEn, uId] = sentences[1 % sentences.length];
    ex.push({
      kind: "ucap", prompt: `Ucapkan kalimat ini: “${uEn}”`, hint: uId, speakText: uEn,
      answer: uEn.replace(/[.!?]/g, ""), explain: `Target: “${uEn}” (${uId}).`, category: "Speaking",
    });
  }
  // Pengulangan berjarak: kata unit sebelumnya dilatih lagi dalam bentuk
  // soal berbeda, supaya materi menempel — bukan tamat sekali lewat.
  if (lesson.unitIndex > 0 && step >= 1) {
    const prev = UNITS[lesson.unitIndex - 1];
    for (const [en, idn] of shuffle(prev.vocab, seed + 31).slice(0, 2)) {
      ex.push({
        kind: "arti", prompt: `Review: apa arti “${en}”?`, speakText: en,
        choices: shuffle([idn, ...distract(idn, poolId)], seed + en.length + 41),
        answer: idn, explain: `“${en}” artinya “${idn}” (dari unit ${prev.title}).`,
        category: "Review",
      });
    }
  }
  return shuffle(ex, seed + 23).slice(0, step >= 1 && lesson.unitIndex > 0 ? 9 : 8);
}

export function verbExercises(level: number): Exercise[] {
  const seed = 1000 + level * 77;
  const verbs = shuffle(VERBS, seed).slice(0, 8);
  return verbs.map(([v1, v2, v3, arti], i) => {
    if (level === 1) {
      return {
        kind: "arti" as const, prompt: `Apa arti verb “${v1}”?`, speakText: v1,
        choices: shuffle([arti, ...shuffle(VERBS.map((v) => v[3]).filter((x) => x !== arti), seed + i).slice(0, 3)], seed + i * 3),
        answer: arti, explain: `“${v1}” artinya “${arti}”.`, category: "Verb",
      };
    }
    if (level === 2) {
      const askV2 = i % 2 === 0;
      const answer = askV2 ? v2 : v3;
      const pool = VERBS.map((v) => (askV2 ? v[1] : v[2])).filter((x) => x !== answer);
      return {
        kind: "terjemah" as const,
        prompt: askV2 ? `Verb 2 dari “${v1}” (untuk kemarin) adalah…` : `Verb 3 dari “${v1}” (setelah have/has) adalah…`,
        choices: shuffle([answer, ...shuffle(pool, seed + i).slice(0, 3)], seed + i * 5),
        answer, explain: `${v1} → ${v2} → ${v3} (${arti}).`, category: "Verb",
      };
    }
    // Level 3: benar vs salah
    const correct = i % 2 === 0;
    const sentence = correct ? `Yesterday I ${v2}.` : `Yesterday I ${v1}.`;
    return {
      kind: "arti" as const, prompt: `Kalimat ini benar atau salah? “${sentence}”`,
      choices: ["Benar", "Salah"], answer: correct ? "Benar" : "Salah",
      explain: correct
        ? `Benar. “Yesterday” memakai verb 2: ${v2}.`
        : `Salah. “Yesterday” harus verb 2: “Yesterday I ${v2}.” Bukan verb 1 “${v1}”.`,
      category: "Verb",
    };
  });
}

// --- Latihan Cepat & Tantangan Campuran ---
// Dulu kedua mode mengambil dari soal pelajaran yang sudah terbuka saja.
// Untuk pemula di unit pertama pool-nya hanya ±11 soal unik, jadi 6 soal
// Latihan Cepat dan 10 soal Tantangan Campuran pasti hampir sama semua.
// Sekarang bank soal dibangkitkan dari SELURUH kosakata + kalimat unit yang
// sudah dibuka (semua tipe soal), kedua mode dibedakan fokusnya, dan soal
// yang baru muncul disimpan di progres (recentPractice) supaya sesi
// berikutnya berganti, bukan mengulang yang sama.

export type PracticeMode = "cepat" | "tantangan";

export function exerciseKey(ex: Exercise): string {
  return ex.id ?? `${ex.kind}|${ex.prompt.toLowerCase()}|${ex.answer.toLowerCase()}`;
}

function practicePool(currentIdx: number, mode: PracticeMode, verbDone: string[] = []): Exercise[] {
  const unlockedUnits = LESSONS[Math.min(currentIdx, LESSONS.length - 1)].unitIndex + 1;
  const units = UNITS.slice(0, unlockedUnits);
  const poolId = units.flatMap((u) => u.vocab.map((v) => v[1]));
  const poolEn = units.flatMap((u) => u.vocab.map((v) => v[0]));
  const poolSentenceId = units.flatMap((u) => u.sentences.map((s) => s[1]));
  // Pengecoh diambil dengan sampling indeks (bukan mengacak seluruh pool):
  // pool ujung peta ribuan soal, mengacak pool per soal membuat HP lemot.
  const uniq = (pool: string[]) => [...new Set(pool)];
  const pools = { id: uniq(poolId), en: uniq(poolEn), sentence: uniq(poolSentenceId),
    enWords: uniq(poolEn.flatMap((w) => w.split(" "))) };
  const distract = (correct: string, pool: string[], id: string) => {
    let seed = seedFrom(id) || 1;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const picked: string[] = [];
    let guard = 0;
    while (picked.length < 3 && guard++ < 200) {
      const cand = pool[Math.floor(rnd() * pool.length)];
      if (cand !== correct && !picked.includes(cand)) picked.push(cand);
    }
    return picked;
  };
  const choices = (correct: string, pool: string[], id: string) =>
    shuffle([correct, ...distract(correct, pool, id)], seedFrom(`${id}#pilihan`));

  const ex: Exercise[] = [];
  units.forEach((unit, unitIndex) => {
    for (const [en, idn] of unit.vocab) {
      const artiId = `${unit.id}|arti|${en}`;
      ex.push({
        id: artiId, target: `${unit.id}|kata|${en}`, unitIndex,
        kind: "arti", prompt: `Apa arti “${en}”?`, speakText: en,
        choices: choices(idn, pools.id, artiId), answer: idn,
        explain: `“${en}” artinya “${idn}”.`, category: "Kosakata",
      });
      const terjemahId = `${unit.id}|terjemah|${en}`;
      ex.push({
        id: terjemahId, target: `${unit.id}|kata|${en}`, unitIndex,
        kind: "terjemah", prompt: `Bahasa Inggrisnya “${idn}” adalah…`,
        choices: choices(en, pools.en, terjemahId), answer: en,
        explain: `“${idn}” = “${en}”.`, category: "Kosakata",
      });
    }
    for (const [sEn, sId] of unit.sentences) {
      const target = `${unit.id}|kalimat|${sEn}`;
      const dengarId = `${unit.id}|dengar|${sEn}`;
      ex.push({
        id: dengarId, target, unitIndex,
        kind: "dengar", prompt: "Dengarkan, lalu pilih artinya.", speakText: sEn,
        choices: choices(sId, pools.sentence, dengarId), answer: sId,
        explain: `Kalimatnya: “${sEn}” = “${sId}”.`, category: "Listening",
      });
      const words = sEn.replace(/[.!?]/g, "").split(" ");
      // Dua posisi kata hilang yang berbeda dari kalimat yang sama.
      const positions = [...new Set([
        Math.min(words.length - 1, Math.max(1, Math.floor(words.length / 2))),
        words.length - 1,
      ])].filter((pos) => words[pos].replace(/[^a-zA-Z']/g, "").length > 1);
      for (const pos of positions) {
        const blankWord = words[pos];
        const isiId = `${unit.id}|isi${pos}|${sEn}`;
        ex.push({
          id: isiId, target, unitIndex,
          kind: "isi",
          prompt: `Lengkapi: ${words.map((w, i) => (i === pos ? "____" : w)).join(" ")}`,
          hint: sId,
          choices: choices(blankWord, pools.enWords, isiId),
          answer: blankWord,
          explain: `Kalimat lengkap: “${sEn}” (${sId}).`, category: "Grammar",
        });
      }
      const susunId = `${unit.id}|susun|${sEn}`;
      ex.push({
        id: susunId, target, unitIndex,
        kind: "susun", prompt: `Susun jadi kalimat Inggris: “${sId}”`,
        words: shuffle(words, seedFrom(susunId)), answer: words.join(" "),
        explain: `Susunan benar: “${sEn}”.`, category: "Menyusun Kalimat",
      });
      if (mode === "tantangan") {
        const ketikId = `${unit.id}|ketik|${sEn}`;
        ex.push({
          id: ketikId, target, unitIndex,
          kind: "ketik", prompt: `Tulis dalam bahasa Inggris: “${sId}”`,
          answer: sEn.replace(/[.!?]/g, ""),
          explain: `Jawaban: “${sEn}”.`, category: "Menulis",
        });
        const ucapId = `${unit.id}|ucap|${sEn}`;
        ex.push({
          id: ucapId, target, unitIndex,
          kind: "ucap", prompt: `Ucapkan kalimat ini: “${sEn}”`, hint: sId, speakText: sEn,
          answer: sEn.replace(/[.!?]/g, ""),
          explain: `Target: “${sEn}” (${sId}).`, category: "Speaking",
        });
      }
    }
  });

  if (mode === "tantangan") {
    // Verb ikut Tantangan supaya terasa beda dari Latihan Cepat.
    // Verb 2/3 hanya bila materi kemarin (unit ke-6) sudah dibuka atau
    // level verb-nya sudah pernah dimainkan, agar pemula tidak kaget.
    const verbFormsOpen =
      units.some((u) => u.id === "a2-kemarin") || verbDone.includes("verb-2");
    for (const [v1, v2, v3, arti] of VERBS) {
      const target = `verb|${v1}`;
      const artiId = `verb|arti|${v1}`;
      ex.push({
        id: artiId, target, unitIndex: unlockedUnits - 1,
        kind: "arti", prompt: `Apa arti verb “${v1}”?`, speakText: v1,
        choices: choices(arti, VERBS.map((v) => v[3]), artiId), answer: arti,
        explain: `“${v1}” artinya “${arti}”.`, category: "Verb",
      });
      if (verbFormsOpen) {
        const v2Id = `verb|v2|${v1}`;
        ex.push({
          id: v2Id, target, unitIndex: unlockedUnits - 1,
          kind: "terjemah", prompt: `Verb 2 dari “${v1}” (untuk kemarin) adalah…`,
          choices: choices(v2, VERBS.map((v) => v[1]), v2Id), answer: v2,
          explain: `${v1} → ${v2} → ${v3} (${arti}).`, category: "Verb",
        });
        const v3Id = `verb|v3|${v1}`;
        ex.push({
          id: v3Id, target, unitIndex: unlockedUnits - 1,
          kind: "terjemah", prompt: `Verb 3 dari “${v1}” (setelah have/has) adalah…`,
          choices: choices(v3, VERBS.map((v) => v[2]), v3Id), answer: v3,
          explain: `${v1} → ${v2} → ${v3} (${arti}).`, category: "Verb",
        });
      }
    }
  }

  // Dedupe per id (jaga-jaga bila materi kelak tumpang tindih).
  return [...new Map(ex.map((e) => [exerciseKey(e), e])).values()];
}

export function practicePoolSize(currentIdx: number, mode: PracticeMode, verbDone: string[] = []): number {
  return practicePool(currentIdx, mode, verbDone).length;
}

export interface PracticePickOptions {
  mode: PracticeMode;
  count: number;
  currentIdx: number;
  mistakes?: Mistake[];
  /** Kunci soal yang baru muncul (lama → baru), dari progres. */
  recent?: string[];
  verbDone?: string[];
  /** Perkiraan kemampuan (skala unit) untuk menyesuaikan kesulitan soal. */
  ability?: number;
  /** Sumber acak; diisi benih tetap saat tes. */
  rng?: () => number;
}

export function pickPracticeExercises(opts: PracticePickOptions): Exercise[] {
  const { mode, count, currentIdx } = opts;
  const rng = opts.rng ?? Math.random;
  const recent = opts.recent ?? [];
  const recentAt = new Map(recent.map((key, i) => [key, i])); // makin besar = makin baru
  const latestUnit = LESSONS[Math.min(currentIdx, LESSONS.length - 1)].unitIndex;

  const weak = new Map<string, number>();
  (opts.mistakes ?? []).forEach((m) => weak.set(m.category, (weak.get(m.category) ?? 0) + 1));
  const weakCategories = new Set([...weak.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c));

  const candidates = practicePool(currentIdx, mode, opts.verbDone ?? []).map((ex) => {
    let score = rng() * 4;
    // Soal yang baru muncul didorong ke belakang: yang belum pernah muncul
    // selalu didahulukan, yang paling lama tidak muncul berikutnya.
    const seenAt = recentAt.get(exerciseKey(ex));
    if (seenAt !== undefined) score -= 30 + (seenAt / Math.max(1, recent.length)) * 70;
    // Soal sesi terakhir (±10 kunci terakhir riwayat) hampir tidak boleh
    // muncul lagi di sesi berikutnya, walau pool pemula mulai habis.
    if (recent.slice(-10).includes(exerciseKey(ex))) score -= 1000;
    // Kesulitan menyesuaikan kemampuan: soal di sekitar level pengguna
    // didahulukan, yang jauh lebih mudah/sulit didorong ke belakang.
    const ability = opts.ability ?? latestUnit;
    score -= Math.abs((ex.unitIndex ?? latestUnit) - ability) * (mode === "cepat" ? 1.2 : 0.8);
    if (mode === "cepat") {
      // Latihan Cepat: fokus materi terakhir + kategori terlemah.
      if (ex.unitIndex === latestUnit) score += 8;
      else if (ex.unitIndex === latestUnit - 1) score += 3;
      if (weakCategories.has(ex.category)) score += 5;
    } else {
      // Tantangan Campuran: campuran luas, sedikit dorongan kategori lemah.
      if (weakCategories.has(ex.category)) score += 2;
    }
    return { ex, score };
  });

  const kindCap: Record<string, number> = mode === "cepat"
    ? { arti: 2, terjemah: 2, isi: 2, dengar: 2, susun: 2 }
    : { arti: 4, terjemah: 4, isi: 3, dengar: 2, susun: 2, ketik: 2, ucap: 1 };

  const picked: Exercise[] = [];
  const usedKeys = new Set<string>();
  const usedTargets = new Set<string>();
  const kindCount = new Map<string, number>();
  const unitCount = new Map<number, number>();

  // Pemula baru membuka 1-2 unit: kuota verb Tantangan lebih besar supaya
  // target soal cukup beragam dan tidak cepat berulang.
  const verbQuota = latestUnit <= 1 ? 4 : 2;
  const take = (relaxTarget: boolean, relaxKind: boolean, onlyVerb = false) => {
    const verbCap = mode === "tantangan" && !relaxKind ? verbQuota : Infinity;
    while (picked.length < count) {
      let best: { ex: Exercise; score: number } | null = null;
      let bestScore = -Infinity;
      for (const c of candidates) {
        const key = exerciseKey(c.ex);
        if (usedKeys.has(key)) continue;
        if (onlyVerb && c.ex.category !== "Verb") continue;
        if (c.ex.category === "Verb" && picked.filter((e) => e.category === "Verb").length >= verbCap) continue;
        if (!relaxTarget && c.ex.target && usedTargets.has(c.ex.target)) continue;
        if (!relaxKind && (kindCount.get(c.ex.kind) ?? 0) >= (kindCap[c.ex.kind] ?? 2)) continue;
        // Tantangan: sebarkan antar unit & tipe, jangan menumpuk di satu tempat.
        const spread = mode === "tantangan"
          ? (unitCount.get(c.ex.unitIndex ?? 0) ?? 0) * 2.5 + (kindCount.get(c.ex.kind) ?? 0) * 1.5
          : (kindCount.get(c.ex.kind) ?? 0) * 1.5;
        const adjusted = c.score - spread;
        if (adjusted > bestScore) { bestScore = adjusted; best = c; }
      }
      if (!best) return;
      picked.push(best.ex);
      usedKeys.add(exerciseKey(best.ex));
      if (best.ex.target) usedTargets.add(best.ex.target);
      kindCount.set(best.ex.kind, (kindCount.get(best.ex.kind) ?? 0) + 1);
      unitCount.set(best.ex.unitIndex ?? 0, (unitCount.get(best.ex.unitIndex ?? 0) ?? 0) + 1);
      if (onlyVerb && picked.filter((e) => e.category === "Verb").length >= verbQuota) return;
    }
  };

  if (mode === "tantangan") take(false, false, true); // sisihkan soal verb
  take(false, false);
  if (picked.length < count) take(true, false);
  if (picked.length < count) take(true, true);

  // Urutan tampil diacak (Fisher–Yates), bukan urutan skor.
  const order = [...picked];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// --- Cek level awal (placement) ---
// Dulu hanya ada di versi Muse, tidak terpasang di standalone/website.
// Pengguna baru ditawari cek singkat ini saat pertama masuk; pengguna lama
// yang sudah punya progres TIDAK dipaksa — hanya ditawari di Profil, dan
// hasilnya tidak pernah menghapus XP/streak/pelajaran yang sudah selesai.

export interface PlacementQuestion {
  unitIndex: number;
  prompt: string;
  choices: string[];
  answer: string;
}

/** Indeks unit dari id-nya — titik cek level tidak bergeser walau peta
 *  bertambah unit baru di tengah. */
function unitIndexOf(id: string): number {
  const i = UNITS.findIndex((u) => u.id === id);
  return i === -1 ? 0 : i;
}

/** 10 soal bertingkat dari materi kurikulum sendiri, A1 → C1. */
export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  { unitIndex: unitIndexOf("a1-sapa"), prompt: "Apa arti “hello”?", choices: ["halo", "pagi", "teman", "nama"], answer: "halo" },
  { unitIndex: unitIndexOf("a1-benda"), prompt: "Bahasa Inggrisnya “air” adalah…", choices: ["rice", "water", "house", "phone"], answer: "water" },
  { unitIndex: unitIndexOf("a1-verb"), prompt: "Lengkapi: I ___ rice.", choices: ["eat", "eats", "am eat", "eating yesterday"], answer: "eat" },
  { unitIndex: unitIndexOf("a1-rasa"), prompt: "“I am hungry” artinya…", choices: ["Saya haus", "Saya lapar", "Saya capek", "Saya senang"], answer: "Saya lapar" },
  { unitIndex: unitIndexOf("a2-kemarin"), prompt: "Lengkapi: Yesterday I ___ to the market.", choices: ["go", "goes", "went", "gone"], answer: "went" },
  { unitIndex: unitIndexOf("a2-rutinitas"), prompt: "Lengkapi: She ___ at night.", choices: ["study", "studies", "studying yesterday", "am study"], answer: "studies" },
  { unitIndex: unitIndexOf("b1-perfect"), prompt: "Lengkapi: I have already ___.", choices: ["eat", "ate", "eaten", "eats"], answer: "eaten" },
  { unitIndex: unitIndexOf("b1-opini"), prompt: "Lengkapi: English is useful ___ many jobs need it.", choices: ["because", "but yesterday", "than", "already"], answer: "because" },
  { unitIndex: unitIndexOf("b2-syarat"), prompt: "Lengkapi: If it rains, we ___ home.", choices: ["will stay", "stays yesterday", "stayed tomorrow", "am stay"], answer: "will stay" },
  { unitIndex: unitIndexOf("c1-nuansa"), prompt: "“Break the ice” artinya…", choices: ["memecah es", "mencairkan suasana", "sangat mudah", "kurang enak badan"], answer: "mencairkan suasana" },
];

export interface PlacementResult {
  correct: number;
  total: number;
  startUnitIndex: number;
  cefr: string;
  label: string;
  ability: number;
}

/** Hasil cek level → titik mulai peta. Konservatif: lebih baik mulai
 *  sedikit di bawah kemampuan daripada langsung kewalahan. Titik mulai
 *  dirujuk dari id unit, bukan nomor urut, supaya tetap tepat saat peta
 *  diperpanjang. */
export function placementResult(answers: boolean[]): PlacementResult {
  const total = PLACEMENT_QUESTIONS.length;
  const correct = answers.filter(Boolean).length;
  const highestCorrectUnit = Math.max(
    -1,
    ...PLACEMENT_QUESTIONS.filter((_, i) => answers[i]).map((q) => q.unitIndex),
  );
  let startUnitIndex =
    correct <= 2 ? 0 :
    correct <= 4 ? unitIndexOf("a1-rasa") :
    correct <= 6 ? unitIndexOf("a2-kemarin") :
    correct === 7 ? unitIndexOf("a2-belanja") :
    correct === 8 ? unitIndexOf("b1-perfect") :
    correct === 9 ? unitIndexOf("b1-kerja") : unitIndexOf("b2-bisnis");
  // Jangan melompat jauh melewati soal tersulit yang benar-benar dijawab benar
  // (kecuali semua benar).
  if (correct < total) startUnitIndex = Math.min(startUnitIndex, highestCorrectUnit + 1);
  startUnitIndex = Math.max(0, Math.min(UNITS.length - 1, startUnitIndex));
  const unit = UNITS[startUnitIndex];
  return {
    correct,
    total,
    startUnitIndex,
    cefr: unit.cefr,
    label: startUnitIndex === 0
      ? "Pemula — mulai dari paling dasar"
      : `${unit.cefr} — mulai dari unit ${unit.title}`,
    ability: startUnitIndex,
  };
}

/** Pelajaran sebelum titik mulai dianggap sudah terbuka (bisa diulang dari
 *  peta kapan pun), tanpa memberi XP/bintang gratis. */
export function completedBeforeUnit(startUnitIndex: number): string[] {
  return LESSONS.filter((l) => l.unitIndex < startUnitIndex).map((l) => l.id);
}

/** Pengguna yang benar-benar baru: belum ada progres apa pun dan belum cek
 *  level. Pengguna lama (sudah ada XP/pelajaran) tidak dipaksa cek level. */
export function isNewProgress(p: Progress): boolean {
  return !p.placementDone && p.xp === 0 && p.completed.length === 0 &&
    p.studyDays.length === 0 && p.verbDone.length === 0 && p.mistakes.length === 0;
}

/** Penyesuaian adaptif: kemampuan bergerak pelan (±0,3 unit per sesi),
 *  tidak melonjak, mengikuti ketepatan jawaban terakhir. */
export function adjustAbility(ability: number, correct: number, total: number): number {
  if (total <= 0) return ability;
  const ratio = correct / total;
  const step = ratio >= 0.8 ? 0.3 : ratio <= 0.4 ? -0.3 : 0.05;
  return Math.max(0, Math.min(UNITS.length - 1, Math.round((ability + step) * 100) / 100));
}

/** Skor speaking sederhana: kata target yang dikenali, urutan ikut dihitung. Bukan nilai fonetik. */
export function speakingScore(transcript: string, target: string): number {
  const t = normalizeAnswer(target).split(" ").filter(Boolean);
  const g = normalizeAnswer(transcript).split(" ").filter(Boolean);
  if (!t.length || !g.length) return 0;
  // LCS urutan kata
  const dp = Array.from({ length: t.length + 1 }, () => new Array(g.length + 1).fill(0));
  for (let i = 1; i <= t.length; i++)
    for (let j = 1; j <= g.length; j++)
      dp[i][j] = t[i - 1] === g[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const matched = dp[t.length][g.length];
  const extra = Math.max(0, g.length - t.length);
  return Math.max(0, Math.min(100, Math.round((matched / t.length) * 100 - extra * 3)));
}

/** Koreksi offline sederhana Qori bila belum ada key Gemini. Jujur: aturan
 *  terbatas. Formatnya selalu pendek terstruktur (maksimal 5 baris) supaya
 *  tidak jadi dinding teks yang membingungkan pemula. */
export function offlineTutorReply(input: string): string {
  const text = input.trim();
  const lower = ` ${text.toLowerCase()} `;
  // Pemula bicara Indonesia: tuntun, jangan nilai gagal tanpa penjelasan.
  if (looksIndonesian(text) && !/^(halo|hai)\b/i.test(text)) {
    return [
      "Nggak apa-apa bicara Indonesia dulu, aku ngerti kok! 😊",
      "✅ Yang sudah bagus: kamu berani mencoba bicara.",
      "✏️ Perbaikan: sekarang coba versi Inggrisnya, pelan-pelan saja.",
      "🗣️ Coba ucapkan lagi: “Hello, my name is … I am from Indonesia.”",
    ].join("\n");
  }
  const fixes: [RegExp, string, string][] = [
    [/\bi goes\b/i, "I go", "Setelah “I” pakai verb 1 tanpa -s."],
    [/\bi is\b/i, "I am", "Untuk diri sendiri pakai I am."],
    [/\bi am go\b/i, "I go", "Tidak perlu “am” sebelum verb."],
    [/\bhe go\b/i, "He goes", "Untuk he/she, verb ditambah -s."],
    [/\bshe go\b/i, "She goes", "Untuk he/she, verb ditambah -s."],
    [/\byesterday i go\b/i, "Yesterday I went", "Kemarin pakai verb 2: go → went."],
    [/\bi wants\b/i, "I want", "Setelah “I” tanpa -s."],
    [/\bi am need\b/i, "I need", "Tidak perlu “am” sebelum verb."],
  ];
  for (const [pattern, fix, why] of fixes) {
    if (pattern.test(text)) {
      const corrected = text.replace(pattern, fix);
      return [
        "Bagus, berani mencoba! 💪",
        "✅ Yang sudah bagus: kalimatmu sudah bisa dimengerti.",
        `✏️ Perbaikan: “${corrected}” — ${why}`,
        `🗣️ Coba ucapkan lagi: “${corrected}”`,
      ].join("\n");
    }
  }
  if (/^(halo|hai|hello|hi)\b/i.test(text)) {
    return [
      "Hello! Senang bertemu kamu. 😊",
      "✅ Yang sudah bagus: sapaanmu benar.",
      "🗣️ Coba ucapkan lagi: “My name is … I am from Indonesia.”",
    ].join("\n");
  }
  if (lower.includes("verb")) {
    return [
      "Verb itu kata kerja, gampang kok!",
      "✏️ Verb 1 sekarang (I go) · verb 2 kemarin (I went) · verb 3 setelah have (I have gone).",
      "🗣️ Latihannya di menu Belajar > Belajar Verb ya.",
    ].join("\n");
  }
  return [
    "Kamu berani mencoba, itu yang penting! 💪",
    "✅ Yang sudah bagus: kalimatmu sudah terbentuk.",
    "✏️ Perbaikan: di mode offline aku baru bisa koreksi pola dasar. Tempel key Gemini di Profil untuk koreksi AI penuh.",
    "🗣️ Coba ucapkan lagi: “I am …” atau “I go to …”",
  ].join("\n");
}
