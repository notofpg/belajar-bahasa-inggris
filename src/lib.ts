// Logika inti Belajar Bahasa Inggris standalone: progres lokal, soal, penilaian.
// Koin selalu unlimited (∞) — gamifikasi tidak boleh menghentikan belajar.

import { LESSONS, UNITS, VERBS, type Lesson } from "./data.ts";

export interface Mistake {
  prompt: string;
  answer: string;
  category: string;
  at: string;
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
  return shuffle(ex, seed + 23).slice(0, 8);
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

/** Koreksi offline sederhana Qori bila belum ada key Gemini. Jujur: aturan terbatas. */
export function offlineTutorReply(input: string): string {
  const text = input.trim();
  const lower = ` ${text.toLowerCase()} `;
  const fixes: [RegExp, string, string][] = [
    [/\bi goes\b/i, "I go", "Setelah “I” pakai verb 1 tanpa -s: I go (bukan I goes)."],
    [/\bi is\b/i, "I am", "Untuk diri sendiri: I am (bukan I is)."],
    [/\bi am go\b/i, "I go", "Tidak perlu “am” sebelum verb: I go."],
    [/\bhe go\b/i, "He goes", "Untuk he/she, verb ditambah -s: He goes."],
    [/\bshe go\b/i, "She goes", "Untuk he/she, verb ditambah -s: She goes."],
    [/\byesterday i go\b/i, "Yesterday I went", "Kemarin = verb 2: go → went."],
    [/\bi wants\b/i, "I want", "Setelah “I” tanpa -s: I want."],
    [/\bi am need\b/i, "I need", "Tidak perlu “am”: I need."],
  ];
  for (const [pattern, fix, why] of fixes) {
    if (pattern.test(text)) {
      return `Bagus, berani mencoba! Sedikit koreksi: pakai “${fix}”. ${why}\n\nCoba tulis ulang kalimatmu dengan perbaikan itu ya. (Mode offline Qori: koreksi aturan dasar. Tempel API key Gemini di Profil untuk koreksi AI penuh.)`;
    }
  }
  if (/^(halo|hai|hello|hi)\b/i.test(text)) {
    return "Hello! Senang bertemu kamu. Kita mulai pelan-pelan ya: coba perkenalkan dirimu, contohnya “My name is … I am from Indonesia.” (Mode offline Qori — tempel API key Gemini di Profil untuk ngobrol AI penuh.)";
  }
  if (lower.includes("verb")) {
    return "Verb itu kata kerja. Verb 1 untuk sekarang/biasa (I go), verb 2 untuk kemarin (I went), verb 3 setelah have/has (I have gone). Buka menu Belajar > Belajar Verb untuk latihan levelnya ya.";
  }
  return `Kamu menulis: “${text}”. Di mode offline aku hanya bisa mengoreksi pola dasar (I go, I am, verb 2 untuk yesterday). Untuk koreksi grammar lengkap, penjelasan, dan percakapan bebas, tempel API key Gemini-mu di Profil > Koneksi Gemini AI. Sementara itu, coba buat satu kalimat pendek: “I am …” atau “I go to …”.`;
}
