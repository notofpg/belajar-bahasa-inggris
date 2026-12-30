import { ALL_LESSONS, CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS, checkpointLabel, coreStageOf, type FlatLesson, type TeacherCheckpoint } from "./curriculum";
import { VERBS } from "./verbs";
import {
  defaultGuruAiProgress, normalizeGuruAiProgress,
  type GuruAiProgress,
} from "./guru-ai-state";

export type { GuruAiProgress } from "./guru-ai-state";

/** Penanda versi terlihat di Profil > Pengaturan, untuk cek parity Muse vs website. */
export const APP_VERSION = "2026.12.30-r101";

/** Label jujur cakupan aplikasi: fondasi kuat, bukan janji mahir C1. */
export const LEVEL_SCOPE_LABEL =
  "Fondasi A1–A2 menuju awal B1. Materi B2/C1 di aplikasi ini pengenalan lanjutan, bukan jaminan mahir C1.";

export type Mistake = {
  key: string;
  en: string;
  id: string;
  type: string;
  count: number;
  lessonId: string;
  /** Kotak spaced repetition 0-3. Naik tiap ingat benar saat sudah jatuh tempo. */
  box?: number;
  /** Timestamp kapan materi ini perlu di-review lagi. */
  due?: number;
};

/** Satu materi dalam jadwal pengulangan berjeda (SRS) — SEMUA materi yang
 * pernah dijawab masuk sini, bukan hanya yang salah. */
export type SrsItem = {
  key: string;
  en: string;
  id: string;
  type: string;
  lessonId: string;
  /** Kotak 0-6; jedanya SRS_INTERVAL_HOURS[box] jam. */
  box: number;
  due: number;
  seen: number;
  correct: number;
  wrong: number;
  /** Jawaban terakhir (r40): mencegah salah-lalu-benar dalam sesi
   *  yang sama dianggap ingatan berjeda dan melompat kotak. State
   *  lama tanpa field ini tetap valid. */
  lastAt?: number;
  lastCorrect?: boolean;
};

export type HistoryItem = {
  date: string;
  title: string;
  xp: number;
  accuracy: number;
  kind: string;
};

export type GameState = {
  name: string;
  xp: number;
  coins: number;
  hearts: number;
  heartsAt: number;
  streak: number;
  lastStudy: string;
  freeze: number;
  boost: boolean;
  dailyGoal: number;
  /** Target menit belajar aktif per hari (5/10/15/30). Api streak hari
   *  ini menyala saat target ini tercapai. Pengguna baru memilih di
   *  sambutan dengan bawaan 10 menit (r58); target pengguna lama
   *  dipertahankan apa adanya, bisa diganti di Beranda/Profil. */
  dailyMinutes: number;
  sound: boolean;
  /** Musik latar (backsound) orisinal; mulai setelah ketukan pertama. */
  music: boolean;
  /** Volume musik latar 0-100 (kecil secara bawaan). */
  musicVolume: number;
  /** Kostum Qori yang dipakai (gratis, tersimpan). */
  costume: string;
  /**
   * Karakter Kamu pilihan pemain: "cowok" atau "cewek". Dipilih di
   * sambutan, bisa diganti kapan saja di Profil/Pengaturan, tersimpan
   * bersama progres. Pengguna lama yang belum punya field ini tetap
   * memakai cowok (tampilan lama) dan progresnya tidak berubah.
   */
  playerCharacter: "cowok" | "cewek";
  theme: "system" | "light" | "dark";
  completed: Record<string, { stars: number; best: number; times: number }>;
  vocabLearned: string[];
  mistakes: Mistake[];
  /** Jadwal SRS semua materi (benar maupun salah). */
  srs: SrsItem[];
  weakness: Record<string, { right: number; wrong: number }>;
  today: { date: string; xp: number; lessons: number; correct: number; claimed: string[]; tutorXp: number; speaking: number; /** Detik belajar AKTIF hari ini (pelajaran/latihan/Bicara/Verb/Bank Kata/video, layar menyala, bukan sekadar aplikasi dibuka). */ seconds: number };
  week: { key: string; xp: number };
  history: HistoryItem[];
  achievements: string[];
  totalCorrect: number;
  totalAnswered: number;
  perfectLessons: number;
  tutorChats: number;
  shopBuys: number;
  /** Hasil placement test terakhir (null = belum pernah tes). */
  placement: { level: CefrLevel; score: number; date: string } | null;
  /**
   * Sudah melewati cek level awal (ikut tes, atau memilih mulai dari nol).
   * Pengguna lama yang sudah punya progres dianggap sudah melewatinya,
   * jadi mereka tidak pernah dipaksa mengulang dari nol.
   */
  levelChecked: boolean;
  /**
   * Tingkat kesulitan soal latihan: 0 = A1 … 4 = C1, boleh pecahan.
   * Diatur dari hasil cek level, lalu bergerak pelan-pelan (langkah kecil)
   * mengikuti jawaban benar/salah di Latihan Cepat & Tantangan Campuran.
   */
  difficulty: number;
  /**
   * Kunci soal Latihan Cepat/Tantangan Campuran yang baru saja muncul
   * (urutan lama -> baru). Sesi berikutnya menghindari soal-soal ini
   * agar soal berganti antar sesi, tidak itu-itu saja.
   */
  recentQuestions: string[];
  /** Rencana belajar hari ini; tersimpan agar bisa dilanjutkan. */
  plan: { date: string; minutes: number; done: string[] } | null;
  /** Mode AI Tutor Qori yang terakhir dipilih. */
  tutorMode: string;
  /**
   * Titik lompat dari cek level: indeks pelajaran pertama level hasil tes.
   * Pelajaran di bawahnya TIDAK ditandai selesai (itu mengarang progres);
   * mereka hanya terbuka untuk diulang, dan pelajaran berikutnya dicari
   * mulai dari titik ini.
   */
  jumpIndex: number;
  /**
   * Hasil Ujian Pengulangan per unit (kunci = id unit). Ujian terbuka
   * setelah semua pelajaran unit selesai, boleh diulang kapan saja,
   * dan TIDAK pernah mengunci pelajaran berikutnya.
   */
  exams: Record<string, ExamRecord>;
  /** Langkah guru (video/bicara) yang sudah dikerjakan di jalur satu pintu. */
  teacherDone: string[];
  /** Pelajaran inti yang sudah dilewati posisi lama saat jalur guru lahir;
   *  pengguna lama tidak diseret mundur ke materi yang sudah dilewatinya. */
  teacherSkipped: string[];
  /**
   * Progres Reading Corner (r38): bacaan bertingkat yang sudah
   * diselesaikan, kunci = id bacaan (r-a1-1 dst). Progres lama
   * tanpa field ini mulai kosong; tidak ada progres lain yang
   * disentuh.
   */
  readings: Record<string, { best: number; times: number }>;
  /**
   * Progres Writing Studio (r39): tugas menulis bebas yang sudah
   * diselesaikan, kunci = id tugas (w-a1-1 dst). Draf terakhir ikut
   * tersimpan agar tulisan yang belum selesai tidak hilang saat
   * aplikasi ditutup. State lama tanpa field ini mulai kosong.
   */
  writings: Record<string, {
    best: number; last: number; times: number; draft: string; lastAt: string;
  }>;
  /**
   * Progres Listening Studio (r41): audio bertingkat yang sudah
   * diselesaikan, kunci = id audio (l-a1-1 dst). State lama tanpa
   * field ini mulai kosong; progres lain tidak disentuh.
   */
  listenings: Record<string, { best: number; times: number }>;
  /**
   * Progres Translator Academy (r42): tugas terjemahan bertingkat
   * yang sudah diselesaikan, kunci = id tugas (t1-1 … t6-6). Draf
   * terakhir ikut tersimpan agar terjemahan belum selesai tidak
   * hilang. State lama tanpa field ini mulai kosong; progres lain
   * tidak disentuh.
   */
  translations: Record<string, {
    best: number; last: number; times: number; draft: string; lastAt: string;
  }>;
  /**
   * r60 A4: kunci posisi terakhir blok ulangan selesai di jalur satu
   * pintu. Ulangan maksimal satu blok di antara pelajaran baru;
   * sesudah satu blok, langkah berikutnya pelajaran/checkpoint
   * bukan ulangan, walau masih ada SRS jatuh tempo. State lama
   * tanpa field ini mulai -1 dan progresnya tidak berubah.
   */
  lastReviewGate: number;
  /**
   * r61: progres sesi yang sedang berjalan (soal, posisi, jawaban,
   * umpan balik) tersimpan bersama state/XP. Keluar lalu masuk lagi
   * melanjutkan di tempat yang sama, bukan mengulang dari soal 1.
   * Bentuk detailnya milik LessonRunner/App; di sini disimpan sebagai
   * data JSON tervalidasi dangkal agar tidak ada impor melingkar.
   */
  activeSession: ActiveSessionSnapshot | null;
  /** r62: fase pengantar pelajaran tersimpan persis (Penjelasan/
   * Rumus/Cerita & kata), muat ulang tidak kembali ke awal. */
  activeIntro: { lessonId: string; phase: number } | null;
  /** r62: pilihan bicara sejak awal: bicara / ketik saja / mati. */
  speakingMode: "bicara" | "ketik" | "mati";
  /**
   * r97 MVP Guru AI satu unit A1 Di Warung: diagnosis, bukti per
   * konsep, miskonsepsi, sesi yang bisa dilanjutkan, dan ulangan
   * tertunda satu hari. Terpisah dari XP/bintang/pelajaran selesai:
   * melewati sesi ini tidak mengarang penguasaan. State lama tanpa
   * field ini mulai kosong dan progres lain tidak berubah.
   */
  guruAiWarung: GuruAiProgress;
};

export type ActiveSessionSnapshot = {
  key: string;
  title: string;
  kind: string;
  practiceId?: string;
  lessonId?: string;
  examUnitId?: string;
  vocabWords?: { en: string; id: string }[];
  queue: unknown[];
  index: number;
  records: unknown[];
  selected: string;
  typed: string;
  built: number[];
  feedback: { correct: boolean; skipped?: boolean; helped?: boolean; note?: string } | null;
  matched: string[];
  matchErrors: number;
  transcript: string;
  dibantu: boolean;
  updatedAt: number;
};

export type ExamRecord = {
  /** Skor terbaik 0-100. */
  best: number;
  /** Skor percobaan terakhir 0-100. */
  last: number;
  attempts: number;
  /** Pernah lulus (skor >= EXAM_PASS_SCORE). */
  passed: boolean;
  /** Tanggal percobaan terakhir YYYY-MM-DD. */
  lastAt: string;
};

/** Nilai lulus Ujian Pengulangan. Di bawah ini bukan gagal total:
 *  materi yang salah masuk Review Ingatan dan ujian boleh diulang. */
export const EXAM_PASS_SCORE = 70;

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 30 * 60 * 1000;

/**
 * r77 temuan vision r76: XP dan menit "hari ini" tidak reset di
 * tengah malam waktu pengguna. Akarnya tanggal harian mengikuti
 * zona browser yang membuka aplikasi (browser audit UTC masih
 * kemarin saat di Indonesia sudah lewat tengah malam WIB), jadi
 * resetnya baru terjadi jam 07.00 WIB. Hari belajar sekarang
 * selalu hari Asia/Jakarta (WIB): tengah malam WIB adalah
 * pergantian hari di semua browser, dan labelnya ditulis jujur
 * "hari ini (WIB)" di layar.
 */
const jakartaDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric", month: "2-digit", day: "2-digit",
});

export function todayKey(d = new Date()): string {
  // en-CA memberi YYYY-MM-DD persis.
  return jakartaDay.format(d);
}

/** Kunci tanggal digeser n hari (aritmetika kalender, bebas zona). */
export function shiftDayKey(key: string, days: number): string {
  const [y = 1970, m = 1, d = 1] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${mm}-${dd}`;
}

export function weekKey(d = new Date()): string {
  const [y = 1970, m = 1, day = 1] = todayKey(d).split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, day));
  const dayNum = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const fDay = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - fDay + 3);
  const week = 1 + Math.round((date.getTime() - firstThursday.getTime()) / (7 * 24 * 3600 * 1000));
  return `${date.getUTCFullYear()}-W${week}`;
}

export function defaultState(): GameState {
  return {
    name: "",
    xp: 0,
    coins: 40,
    hearts: MAX_HEARTS,
    heartsAt: Date.now(),
    streak: 0,
    lastStudy: "",
    freeze: 0,
    boost: false,
    dailyGoal: 30,
    dailyMinutes: 10,
    sound: true,
    music: true,
    musicVolume: 35,
    costume: "penjelajah",
    playerCharacter: "cowok",
    theme: "system",
    completed: {},
    vocabLearned: [],
    mistakes: [],
    srs: [],
    weakness: {},
    today: { date: todayKey(), xp: 0, lessons: 0, correct: 0, claimed: [], tutorXp: 0, speaking: 0, seconds: 0 },
    placement: null,
    levelChecked: false,
    difficulty: 0,
    recentQuestions: [],
    plan: null,
    tutorMode: "beginner",
    jumpIndex: 0,
    exams: {},
    teacherDone: [],
    teacherSkipped: [],
    readings: {},
    writings: {},
    listenings: {},
    translations: {},
    lastReviewGate: -1,
    activeSession: null,
    activeIntro: null,
    speakingMode: "bicara",
    guruAiWarung: defaultGuruAiProgress(),
    week: { key: weekKey(), xp: 0 },
    history: [],
    achievements: [],
    totalCorrect: 0,
    totalAnswered: 0,
    perfectLessons: 0,
    tutorChats: 0,
    shopBuys: 0,
  };
}

const clampInt = (value: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
};
const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const asString = (value: unknown, max = 200): string =>
  typeof value === "string" ? value.slice(0, max) : "";

/**
 * Validasi state tersimpan. Data lama/rusak/terutak-atik tidak boleh membuat
 * aplikasi crash atau memberi nilai mustahil (hearts 999, XP negatif, dsb).
 * Field yang tidak dikenal dibuang, progres sah dipertahankan.
 */
export function normalizeState(raw: unknown): GameState {
  const base = defaultState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const r = raw as Record<string, unknown>;
  const knownLessons = new Set(ALL_LESSONS.map((l) => l.id));
  const knownAchievements = new Set(ACHIEVEMENTS.map((a) => a.id));

  const completed: GameState["completed"] = {};
  for (const [id, value] of Object.entries(asRecord(r.completed))) {
    if (!knownLessons.has(id)) continue;
    const v = asRecord(value);
    completed[id] = {
      stars: clampInt(v.stars, 0, 3, 1),
      best: clampInt(v.best, 0, 100, 0),
      times: clampInt(v.times, 1, 100000, 1),
    };
  }

  const weakness: GameState["weakness"] = {};
  for (const [type, value] of Object.entries(asRecord(r.weakness))) {
    const v = asRecord(value);
    weakness[type.slice(0, 30)] = {
      right: clampInt(v.right, 0, 1000000, 0),
      wrong: clampInt(v.wrong, 0, 1000000, 0),
    };
  }

  const mistakes: Mistake[] = (Array.isArray(r.mistakes) ? r.mistakes : [])
    .map((value): Mistake | null => {
      const v = asRecord(value);
      const en = asString(v.en, 600);
      const id = asString(v.id, 600);
      if (!en || !id) return null;
      return {
        key: asString(v.key, 600) || en.toLowerCase(),
        en,
        id,
        type: asString(v.type, 30) || "vocab",
        count: clampInt(v.count, 1, 1000, 1),
        lessonId: knownLessons.has(asString(v.lessonId, 30)) ? asString(v.lessonId, 30) : "",
        box: clampInt(v.box, 0, 3, 0),
        due: clampInt(v.due, 0, Date.now() + 365 * 86400000, 0),
      };
    })
    .filter((m): m is Mistake => m !== null)
    .slice(-60);

  const srsRaw: SrsItem[] = (Array.isArray(r.srs) ? r.srs : [])
    .map((value): SrsItem | null => {
      const v = asRecord(value);
      const en = asString(v.en, 600);
      const id = asString(v.id, 600);
      if (!en || !id) return null;
      return {
        key: asString(v.key, 600) || en.toLowerCase(),
        en, id,
        type: asString(v.type, 30) || "vocab",
        lessonId: knownLessons.has(asString(v.lessonId, 30)) ? asString(v.lessonId, 30) : "",
        box: clampInt(v.box, 0, 6, 0),
        due: clampInt(v.due, 0, Date.now() + 400 * 86400000, 0),
        seen: clampInt(v.seen, 0, 100000, 1),
        correct: clampInt(v.correct, 0, 100000, 0),
        wrong: clampInt(v.wrong, 0, 100000, 0),
        ...(typeof v.lastAt === "number" && Number.isFinite(v.lastAt)
          ? { lastAt: clampInt(v.lastAt, 0, Date.now() + 400 * 86400000, 0) }
          : {}),
        ...(typeof v.lastCorrect === "boolean"
          ? { lastCorrect: v.lastCorrect }
          : {}),
      };
    })
    .filter((m): m is SrsItem => m !== null);
  // Migrasi progres lama: bank kesalahan lama masuk jadwal SRS, tidak hilang.
  // r65: identitas materi adalah pasangan Inggris-Indonesia, bukan
  // kata Inggrisnya saja. Kunci lama yang sama untuk dua pasangan
  // berbeda tidak lagi membuat satu materi menimpa materi lain.
  const srsByKey = new Map(srsRaw.map((m) => [reviewPairKey(m.en, m.id), m]));
  for (const m of mistakes) {
    if (!srsByKey.has(reviewPairKey(m.en, m.id))) {
      srsByKey.set(reviewPairKey(m.en, m.id), {
        key: m.key, en: m.en, id: m.id, type: m.type, lessonId: m.lessonId,
        box: Math.min(5, m.box ?? 0), due: m.due ?? 0,
        seen: m.count, correct: 0, wrong: m.count,
      });
    }
  }
  // 800, bukan 400: jalur inti saja sekitar 700 materi; batas lama
  // diam-diam membuang jadwal materi awal sebelum sempat nempel.
  const srsMentah = [...srsByKey.values()].slice(-800);
  // r75 migrasi antrean lama aman: tumpukan jatuh tempo raksasa
  // (vision r74: 569) tidak dihapus dan progres tidak hilang —
  // 40 paling mendesak tetap jatuh tempo sekarang, sisanya
  // dijadwalkan ulang tersebar deterministik 1-14 hari ke depan
  // supaya total yang tampil jujur, bisa turun nyata per blok,
  // dan tidak melonjak lagi tanpa sebab. Materi yang pernah
  // salah didahulukan.
  const sekarang = Date.now();
  const jatuhTempo = srsMentah.filter((m) => m.due <= sekarang);
  const srs = jatuhTempo.length <= 40 ? srsMentah : (() => {
    const urut = [...jatuhTempo].sort(
      (a, b) => b.wrong - a.wrong || a.due - b.due);
    const tetap = new Set(urut.slice(0, 40).map(
      (m) => reviewPairKey(m.en, m.id)));
    return srsMentah.map((m) => {
      if (m.due > sekarang || tetap.has(reviewPairKey(m.en, m.id))) return m;
      const kunci = reviewPairKey(m.en, m.id);
      let h = 2166136261;
      for (let i = 0; i < kunci.length; i++) {
        h ^= kunci.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      const hari = 1 + (Math.abs(h) % 14);
      return { ...m, due: sekarang + hari * 86400000 + (Math.abs(h) % 720) * 60000 };
    });
  })();

  const todayRaw = asRecord(r.today);
  const weekRaw = asRecord(r.week);
  const dailyGoalRaw = clampInt(r.dailyGoal, 5, 500, base.dailyGoal);

  // Field cek level/kesulitan/riwayat soal (baru). State lama tidak punya
  // field ini: turunkan dari progres yang ada agar pengguna lama tidak
  // dipaksa cek level dari nol dan kesulitannya tetap masuk akal.
  const placementRaw = asRecord(r.placement);
  const placementLevel = asString(placementRaw.level, 2);
  const hasPlacement = ["A1", "A2", "B1", "B2", "C1"].includes(placementLevel);
  const xpValue = clampInt(r.xp, 0, 10000000, 0);
  const completedCount = Object.keys(completed).length;
  const hasProgress = hasPlacement || xpValue > 0 || completedCount > 0
    || clampInt(r.totalAnswered, 0, 1000000, 0) > 0;
  const cefrIndex = (cefr: string) => Math.max(0, ["A1", "A2", "B1", "B2", "C1"].indexOf(cefr));
  const derivedDifficulty = hasPlacement
    ? cefrIndex(placementLevel)
    : ALL_LESSONS.filter((l) => completed[l.id])
        .reduce((max, l) => Math.max(max, cefrIndex(l.unit.cefr)), 0);
  const difficultyRaw = typeof r.difficulty === "number" && Number.isFinite(r.difficulty)
    ? Math.min(4, Math.max(0, r.difficulty))
    : derivedDifficulty;

  return {
    name: asString(r.name, 30),
    xp: clampInt(r.xp, 0, 10000000, 0),
    coins: clampInt(r.coins, 0, 1000000, base.coins),
    hearts: MAX_HEARTS, // hearts unlimited: selalu penuh, salah tidak menghukum
    heartsAt: clampInt(r.heartsAt, 0, Date.now(), Date.now()),
    streak: clampInt(r.streak, 0, 10000, 0),
    lastStudy: /^\d{4}-\d{2}-\d{2}$/.test(asString(r.lastStudy, 10)) ? asString(r.lastStudy, 10) : "",
    freeze: clampInt(r.freeze, 0, 99, 0),
    boost: r.boost === true,
    dailyGoal: [15, 30, 50].includes(dailyGoalRaw) ? dailyGoalRaw : base.dailyGoal,
    // Target menit: pilihan tersimpan selalu dipertahankan. State lama
    // berprogres yang belum punya field ini tetap 30 seperti tampilannya
    // dulu (streak lama utuh); pengguna yang benar-benar baru bawaan 10.
    dailyMinutes: [5, 10, 15, 30].includes(clampInt(r.dailyMinutes, 1, 600, 0))
      ? clampInt(r.dailyMinutes, 1, 600, 0) : hasProgress ? 30 : 10,
    sound: r.sound !== false,
    // Progres lama belum punya field musik: ikuti pengaturan suara yang
    // sudah ada (suara mati = musik ikut mati sampai dinyalakan sendiri).
    music: typeof r.music === "boolean" ? r.music : r.sound !== false,
    musicVolume: clampInt(r.musicVolume, 0, 100, 35),
    costume: ["penjelajah", "pelajar", "mahkota", "koki", "astronot"].includes(asString(r.costume, 20))
      ? asString(r.costume, 20)
      : "penjelajah",
    // Progres lama belum punya pilihan karakter: tetap cowok seperti
    // tampilan sebelumnya, tidak dipaksa memilih ulang, progres utuh.
    playerCharacter: r.playerCharacter === "cewek" ? "cewek" : "cowok",
    theme: r.theme === "light" || r.theme === "dark" || r.theme === "system" ? r.theme : "system",
    completed,
    vocabLearned: [...new Set((Array.isArray(r.vocabLearned) ? r.vocabLearned : [])
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.toLowerCase().slice(0, 80)))].slice(0, 5000),
    mistakes,
    srs,
    weakness,
    today: {
      date: /^\d{4}-\d{2}-\d{2}$/.test(asString(todayRaw.date, 10)) ? asString(todayRaw.date, 10) : todayKey(),
      xp: clampInt(todayRaw.xp, 0, 100000, 0),
      lessons: clampInt(todayRaw.lessons, 0, 1000, 0),
      correct: clampInt(todayRaw.correct, 0, 100000, 0),
      claimed: [...new Set((Array.isArray(todayRaw.claimed) ? todayRaw.claimed : [])
        .filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 30)))],
      tutorXp: clampInt(todayRaw.tutorXp, 0, 1000, 0),
      speaking: clampInt(todayRaw.speaking, 0, 100000, 0),
      seconds: clampInt(todayRaw.seconds, 0, 86400, 0),
    },
    week: {
      key: asString(weekRaw.key, 20) || weekKey(),
      xp: clampInt(weekRaw.xp, 0, 100000, 0),
    },
    history: (Array.isArray(r.history) ? r.history : [])
      .map((value): HistoryItem | null => {
        const v = asRecord(value);
        const title = asString(v.title, 120);
        if (!title) return null;
        return {
          date: asString(v.date, 10),
          title,
          xp: clampInt(v.xp, 0, 10000, 0),
          accuracy: clampInt(v.accuracy, 0, 100, 0),
          kind: asString(v.kind, 20) || "practice",
        };
      })
      .filter((h): h is HistoryItem => h !== null)
      .slice(0, 50),
    achievements: [...new Set((Array.isArray(r.achievements) ? r.achievements : [])
      .filter((v): v is string => typeof v === "string" && knownAchievements.has(v)))],
    totalCorrect: clampInt(r.totalCorrect, 0, 1000000, 0),
    totalAnswered: clampInt(r.totalAnswered, 0, 1000000, 0),
    perfectLessons: clampInt(r.perfectLessons, 0, 100000, 0),
    tutorChats: clampInt(r.tutorChats, 0, 1000000, 0),
    shopBuys: clampInt(r.shopBuys, 0, 100000, 0),
    placement: hasPlacement
      ? {
          level: placementLevel as CefrLevel,
          score: clampInt(placementRaw.score, 0, 100, 0),
          date: /^\d{4}-\d{2}-\d{2}$/.test(asString(placementRaw.date, 10))
            ? asString(placementRaw.date, 10)
            : "",
        }
      : null,
    // Pengguna lama berprogres tidak pernah dipaksa cek level ulang.
    levelChecked: r.levelChecked === true || hasProgress,
    difficulty: difficultyRaw,
    recentQuestions: (Array.isArray(r.recentQuestions) ? r.recentQuestions : [])
      .filter((v): v is string => typeof v === "string" && v.length > 0)
      .map((v) => v.slice(0, 200))
      .slice(-160),
    plan: (() => {
      const p = asRecord(r.plan);
      const date = asString(p.date, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
      const minutes = clampInt(p.minutes, 5, 120, 30);
      return {
        date,
        minutes: [10, 30, 45].includes(minutes) ? minutes : 30,
        done: [...new Set((Array.isArray(p.done) ? p.done : [])
          .filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 20)))],
      };
    })(),
    tutorMode: ["beginner", "conversation", "grammar", "vocab", "speaking", "free", "public", "debate", "story"].includes(asString(r.tutorMode, 20))
      ? asString(r.tutorMode, 20)
      : "beginner",
    jumpIndex: clampInt(r.jumpIndex, 0, Math.max(0, ALL_LESSONS.length - 1), 0),
    exams: (() => {
      // Progres lama belum punya field ujian: mulai kosong, tidak ada
      // yang hilang. Unit tak dikenal / nilai mustahil dibuang.
      const knownUnits = new Set([...ALL_LESSONS.map((l) => l.unit.id), ...TEACHER_CHECKPOINTS.filter((c) => c.range).map((c) => c.id)]);
      const out: Record<string, ExamRecord> = {};
      for (const [unitId, value] of Object.entries(asRecord(r.exams))) {
        if (!knownUnits.has(unitId)) continue;
        const v = asRecord(value);
        const best = clampInt(v.best, 0, 100, 0);
        out[unitId] = {
          best,
          last: clampInt(v.last, 0, 100, best),
          attempts: clampInt(v.attempts, 0, 100000, 0),
          passed: v.passed === true || best >= EXAM_PASS_SCORE,
          lastAt: /^\d{4}-\d{2}-\d{2}$/.test(asString(v.lastAt, 10)) ? asString(v.lastAt, 10) : "",
        };
      }
      return out;
    })(),
    teacherDone: [...new Set((Array.isArray(r.teacherDone) ? r.teacherDone : [])
      .filter((v): v is string => typeof v === "string" && TEACHER_CHECKPOINTS.some((c) => c.id === v)))],
    // r22 — PERBAIKAN POSISI. Migrasi r17 menandai semua pelajaran inti
    // di belakang pelajaran selesai TERTINGGI sebagai "sudah dilewati".
    // Satu pelajaran jauh yang pernah dibuka (perpustakaan/eksplorasi)
    // cukup untuk melompati pengguna ke materi susah yang belum
    // diajarkan, dan tombol Beranda masuk ke node jauh yang di peta
    // belum dilewati. Penanda itu dibuang: progres selesai tetap utuh,
    // posisi kembali ke pelajaran inti belum selesai PALING AWAL.
    // r63: simpul video yang dilewati secara jujur (belum ditonton)
    // tetap tercatat sebagai dilewati, bukan selesai dan bukan
    // menghalangi langkah berikutnya. Id asing dibuang.
    teacherSkipped: [...new Set((Array.isArray(r.teacherSkipped) ? r.teacherSkipped : [])
      .filter((v): v is string => typeof v === "string" && TEACHER_CHECKPOINTS.some((c) => c.id === v)))],
    // r38: progres bacaan bertingkat. Id divalidasi pola saja di sini
    // agar data bacaan (lazy) tidak masuk bundel awal; id asing/rusak
    // dibuang, progres lain tidak disentuh.
    readings: (() => {
      const out: GameState["readings"] = {};
      for (const [id, value] of Object.entries(asRecord(r.readings))) {
        if (!/^r-(a1|a2|b1|b2|c1)-[1-9]$/.test(id)) continue;
        const v = asRecord(value);
        out[id] = {
          best: clampInt(v.best, 0, 100, 0),
          times: clampInt(v.times, 1, 100000, 1),
        };
      }
      return out;
    })(),
    // r39: progres + draf Writing Studio. Id divalidasi pola saja
    // agar data tugas (lazy) tidak masuk bundel awal; draf dibatasi
    // 2.600 karakter, id rusak dibuang, progres lain tidak disentuh.
    writings: (() => {
      const out: GameState["writings"] = {};
      for (const [id, value] of Object.entries(asRecord(r.writings))) {
        if (!/^w-(a1|a2|b1|b2|c1)-[1-6]$/.test(id)) continue;
        const v = asRecord(value);
        const best = clampInt(v.best, 0, 100, 0);
        out[id] = {
          best,
          last: clampInt(v.last, 0, 100, best),
          times: clampInt(v.times, 0, 100000, 0),
          draft: asString(v.draft, 2600),
          lastAt: /^\d{4}-\d{2}-\d{2}$/.test(asString(v.lastAt, 10))
            ? asString(v.lastAt, 10) : "",
        };
      }
      return out;
    })(),
    // r41: progres listening bertingkat. Id divalidasi pola saja
    // agar data audio (lazy) tidak masuk bundel awal; id asing/rusak
    // dibuang, progres lain tidak disentuh.
    listenings: (() => {
      const out: GameState["listenings"] = {};
      for (const [id, value] of Object.entries(asRecord(r.listenings))) {
        if (!/^l-(a1|a2|b1|b2|c1)-[1-4]$/.test(id)) continue;
        const v = asRecord(value);
        out[id] = {
          best: clampInt(v.best, 0, 100, 0),
          times: clampInt(v.times, 1, 100000, 1),
        };
      }
      return out;
    })(),
    // r42: progres + draf Translator Academy. Id divalidasi pola
    // saja agar data tugas (lazy) tidak masuk bundel awal; draf
    // dibatasi 2.600 karakter, id rusak dibuang, progres lain
    // tidak disentuh.
    translations: (() => {
      const out: GameState["translations"] = {};
      for (const [id, value] of Object.entries(asRecord(r.translations))) {
        if (!/^t[1-6]-[1-6]$/.test(id)) continue;
        const v = asRecord(value);
        const best = clampInt(v.best, 0, 100, 0);
        out[id] = {
          best,
          last: clampInt(v.last, 0, 100, best),
          times: clampInt(v.times, 0, 100000, 0),
          draft: asString(v.draft, 2600),
          lastAt: /^\d{4}-\d{2}-\d{2}$/.test(asString(v.lastAt, 10))
            ? asString(v.lastAt, 10) : "",
        };
      }
      return out;
    })(),
    lastReviewGate: clampInt(r.lastReviewGate, -1, 1000000000, -1),
    activeSession: (() => {
      const a = asRecord(r.activeSession);
      const key = asString(a.key, 120);
      const queue = Array.isArray(a.queue) ? a.queue.slice(0, 80) : [];
      if (!key || queue.length === 0) return null;
      const fb = asRecord(a.feedback);
      return {
        key,
        title: asString(a.title, 160),
        kind: asString(a.kind, 30) || "practice",
        practiceId: asString(a.practiceId, 120) || undefined,
        lessonId: asString(a.lessonId, 60) || undefined,
        examUnitId: asString(a.examUnitId, 60) || undefined,
        vocabWords: (Array.isArray(a.vocabWords) ? a.vocabWords : [])
          .map((v) => { const w = asRecord(v); return { en: asString(w.en, 80), id: asString(w.id, 120) }; })
          .filter((w) => w.en && w.id).slice(0, 40),
        queue,
        index: clampInt(a.index, 0, Math.max(0, queue.length - 1), 0),
        records: Array.isArray(a.records) ? a.records.slice(0, 80) : [],
        selected: asString(a.selected, 600),
        typed: asString(a.typed, 2600),
        built: (Array.isArray(a.built) ? a.built : [])
          .filter((v): v is number => typeof v === "number")
          .map((v) => clampInt(v, 0, 100, 0)).slice(0, 40),
        feedback: typeof fb.correct === "boolean"
          ? { correct: fb.correct, skipped: fb.skipped === true,
              helped: fb.helped === true, note: asString(fb.note, 400) || undefined }
          : null,
        matched: (Array.isArray(a.matched) ? a.matched : [])
          .filter((v): v is string => typeof v === "string").map((v) => v.slice(0, 120)).slice(0, 40),
        matchErrors: clampInt(a.matchErrors, 0, 100, 0),
        transcript: asString(a.transcript, 1200),
        dibantu: a.dibantu === true,
        updatedAt: clampInt(a.updatedAt, 0, Date.now() + 86400000, 0),
      };
    })(),
    activeIntro: (() => {
      const a = asRecord(r.activeIntro);
      const lessonId = asString(a.lessonId, 60);
      if (!knownLessons.has(lessonId)) return null;
      return { lessonId, phase: clampInt(a.phase, 0, 2, 0) };
    })(),
    speakingMode: r.speakingMode === "ketik" || r.speakingMode === "mati"
      ? r.speakingMode : "bicara",
    guruAiWarung: normalizeGuruAiProgress(r.guruAiWarung),
  };
}

/** Terapkan regenerasi hearts, reset harian/mingguan, dan streak freeze. */
export function refreshDaily(s: GameState, now = new Date()): GameState {
  const next = { ...s };
  const today = todayKey(now);
  if (next.today.date !== today) {
    next.today = { date: today, xp: 0, lessons: 0, correct: 0, claimed: [], tutorXp: 0, speaking: 0, seconds: 0 };
  }
  const wk = weekKey(now);
  if (next.week.key !== wk) next.week = { key: wk, xp: 0 };

  // Streak: setiap hari yang terlewat memakai 1 freeze bila tersedia.
  // (Dulu hanya tepat 1 hari terlewat yang dilindungi; 2 hari terlewat
  // langsung memutus streak walau freeze masih banyak.)
  if (next.lastStudy && next.streak > 0) {
    const last = new Date(`${next.lastStudy}T00:00:00`);
    const now = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((now.getTime() - last.getTime()) / 86400000);
    const missed = diffDays - 1;
    if (missed > 0 && next.freeze >= missed) {
      next.freeze -= missed;
      next.lastStudy = shiftDayKey(today, -1);
    } else if (missed > 0) {
      next.streak = 0;
    }
  }

  // Hearts unlimited: selalu penuh, tidak ada regenerasi/pembatas.
  // heartsAt tidak digeser bila sudah penuh, supaya pemeriksaan
  // berkala tengah malam tidak memicu render/simpan tanpa perubahan.
  next.hearts = MAX_HEARTS;
  if (s.hearts !== MAX_HEARTS) next.heartsAt = now.getTime();
  return next;
}

/** Catat aktivitas belajar hari ini untuk streak. */
export function markStudied(s: GameState, now = new Date()): GameState {
  const today = todayKey(now);
  if (s.lastStudy === today) return s;
  const yesterday = shiftDayKey(today, -1);
  const streak = s.lastStudy === yesterday ? s.streak + 1 : 1;
  return { ...s, lastStudy: today, streak };
}

/** Pilihan target menit harian. */
export const DAILY_MINUTE_CHOICES = [5, 10, 15, 30] as const;

/** Target menit hari ini sudah tercapai? */
export function dailyTargetReached(s: GameState): boolean {
  return s.today.date === todayKey() && s.today.seconds >= s.dailyMinutes * 60;
}

/**
 * Nyalakan streak hari ini HANYA bila target menit tercapai. Belum
 * tercapai tidak menghukum apa pun: streak kemarin tetap tampil, tidak
 * ada yang dikurangi, dan belajar tidak pernah diblokir.
 */
export function applyDailyTarget(s: GameState): GameState {
  return dailyTargetReached(s) ? markStudied(s) : s;
}

/**
 * r100 P0 farm XP Ngobrol Bebas (audit vision r98): dulu SETIAP
 * pesan chat yang dibalas AI memberi +5 XP sampai 25/hari —
 * mengetuk prompt cepat yang sama 5 kali, atau mengirim "a"
 * berulang, memanen 25 XP dalam hitungan detik tanpa membuat
 * satu kalimat pun. Evaluasi bicara juga bisa diulang untuk
 * transkrip yang sama dan melewati batas (25 + 10 = 35).
 * Sekarang XP tutor/bicara hanya untuk produksi sendiri:
 * kalimat minimal 3 kata dengan 2 kata berbeda, bukan prompt
 * cepat bawaan aplikasi, bukan pengulangan pesan yang sama
 * hari ini, dan satu batas bersama 25 XP/hari untuk chat +
 * evaluasi. Ngobrolnya sendiri tidak pernah diblokir — pesan
 * pendek/ulangan tetap dibalas Qori, hanya tanpa XP.
 */
export const TUTOR_XP_CAP = 25;

function kataProduksi(text: string): string[] {
  return text.toLowerCase().replace(/[^a-zà-ÿ0-9\s'-]/gi, " ")
    .split(/\s+/).filter((w) => /[a-zà-ÿ]/i.test(w));
}

export function produksiSendiri(text: string): boolean {
  const kata = kataProduksi(text);
  return kata.length >= 3 && new Set(kata).size >= 2;
}

export function xpNgobrolBebas(args: {
  tutorXpHariIni: number;
  pesan: string;
  pesanPenggunaHariIni: readonly string[];
  dariPromptCepat?: boolean;
}): number {
  if (args.dariPromptCepat) return 0;
  if (!produksiSendiri(args.pesan)) return 0;
  const kunci = kataProduksi(args.pesan).join(" ");
  const sudah = args.pesanPenggunaHariIni
    .some((p) => kataProduksi(p).join(" ") === kunci);
  if (sudah) return 0;
  return Math.max(0, Math.min(5, TUTOR_XP_CAP - args.tutorXpHariIni));
}

export function xpEvaluasiBicara(args: {
  tutorXpHariIni: number;
  transkrip: string;
}): number {
  if (!produksiSendiri(args.transkrip)) return 0;
  return Math.max(0, Math.min(10, TUTOR_XP_CAP - args.tutorXpHariIni));
}

/**
 * r101 P0 farm XP pengulangan (audit vision r100): pengulangan
 * sesi yang sama dulu berlantai 5 XP + 2 koin SELAMANYA, dan
 * Reading/Listening/Writing/Translator memberi XP pengulangan
 * penuh tanpa pengurang sama sekali — materi termudah yang sama
 * bisa dipanen tanpa batas dalam sehari. Sekarang hadiah
 * pengulangan judul yang sama hari yang sama menyusut sampai
 * habis: pertama hari ini penuh, pengulangan ke-1 separuh,
 * ke-2 seperempat, ke-3 dan seterusnya 0. Belajarnya sendiri
 * tidak pernah diblokir dan progres/bintang tetap tercatat;
 * yang habis hanya XP/koin panenannya. Besok penuh lagi.
 */
export function hadiahPengulangan(
  hadiahDasar: number,
  pengulanganHariIni: number,
): number {
  if (hadiahDasar <= 0) return 0;
  if (pengulanganHariIni <= 0) return hadiahDasar;
  if (pengulanganHariIni === 1) return Math.floor(hadiahDasar / 2);
  if (pengulanganHariIni === 2) return Math.floor(hadiahDasar / 4);
  return 0;
}

/** Berapa kali judul ini sudah selesai hari ini (dari riwayat). */
export function pengulanganJudulHariIni(
  history: readonly { date: string; title: string }[],
  title: string,
): number {
  const hariIni = todayKey();
  return history.filter((h) => h.date === hariIni && h.title === title).length;
}

/**
 * Tambah waktu belajar aktif (dihitung App hanya saat layar belajar
 * sungguhan terbuka, HP menyala, dan ada aktivitas — bukan sekadar
 * aplikasi dibuka). Sekali target tercapai, api streak hari ini menyala.
 */
export function addStudySeconds(s: GameState, seconds: number): GameState {
  const base = s.today.date === todayKey() ? s : refreshDaily(s);
  const add = Math.max(0, Math.min(3600, Math.round(seconds)));
  if (add === 0) return base;
  return applyDailyTarget({
    ...base,
    today: { ...base.today, seconds: Math.min(86400, base.today.seconds + add) },
  });
}

export function levelOf(xpRaw: number): { level: number; into: number; need: number; pct: number } {
  const xp = Number.isFinite(xpRaw) ? Math.max(0, xpRaw) : 0;
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const start = 100 * (level - 1) * (level - 1);
  const end = 100 * level * level;
  const into = xp - start;
  const need = end - start;
  return { level, into, need, pct: Math.min(100, Math.round((into / need) * 100)) };
}

/** Level CEFR yang sedang dipelajari (pelajaran berikutnya), untuk tutor & profil. */
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1"];

/** Indeks CEFR 0-4 (A1=0 … C1=4), sejalan dengan skala `difficulty`. */
export function cefrIndexOf(level: string): number {
  return Math.max(0, CEFR_LEVELS.indexOf(level as CefrLevel));
}

/** Label CEFR terdekat dari tingkat kesulitan pecahan. */
export function difficultyLabel(difficulty: number): CefrLevel {
  const idx = Math.min(4, Math.max(0, Math.round(difficulty)));
  return CEFR_LEVELS[idx] as CefrLevel;
}

/**
 * Sesuaikan kesulitan setelah satu sesi latihan, langkah kecil saja
 * (maksimal 0,25 tingkat per sesi) agar tidak melonjak: sering benar
 * naik pelan-pelan, sering salah turun pelan-pelan.
 */
export function adjustDifficulty(current: number, accuracy: number, answered: number): number {
  const base = Math.min(4, Math.max(0, Number.isFinite(current) ? current : 0));
  if (answered < 4) return base;
  let delta = 0;
  if (accuracy >= 85) delta = 0.25;
  else if (accuracy >= 70) delta = 0.1;
  else if (accuracy < 35) delta = -0.25;
  else if (accuracy < 50) delta = -0.1;
  return Math.min(4, Math.max(0, Math.round((base + delta) * 100) / 100));
}
export function cefrOf(s: GameState): CefrLevel {
  return nextLesson(s).unit.cefr as CefrLevel;
}

// ============================ POSISI KURSUS (r22) ============================
// SATU keputusan posisi untuk Beranda, Peta Kursus, kunci node, ulangan,
// dan review. Keluhan pengguna di HP asli: tombol utama Beranda masuk ke
// node bintang jauh yang belum dilewati dan pelajaran tiba-tiba susah
// padahal ia masih di belakang. Penyebabnya tiga: (1) teacherSkipped
// migrasi r17 (lihat normalizeState), (2) urutan jalur inti tidak sama
// dengan urutan peta 357 node sehingga "posisi" terlihat melompat
// melewati puluhan node, (3) ulangan boleh jalan bila separuh rentangnya
// selesai lalu menguji seluruh rentang termasuk yang belum diajarkan.
// Sekarang: posisi = pelajaran inti belum selesai paling awal, Peta
// Kursus menggambar urutan yang sama persis (courseSequence), node
// sesudah posisi terkunci, dan tidak ada ujian/review dari materi yang
// belum selesai. Perpustakaan 357 pelajaran tetap ada sebagai pilihan
// sadar, bukan jalur utama.

/** Indeks inti tempat kursus mulai: 0, kecuali pengguna sendiri memilih
 *  mulai dari hasil cek level (jumpIndex) — maka pelajaran inti pertama
 *  level itu. Bukan dari pelajaran selesai tertinggi. */
export function courseStartIndex(s: GameState): number {
  if (!s.jumpIndex || s.jumpIndex <= 0) return 0;
  const cefr = ALL_LESSONS[s.jumpIndex]?.unit.cefr;
  if (!cefr || cefr === "A1") return 0;
  const i = CORE_PATH.findIndex((l) => l.unit.cefr === cefr);
  return i < 0 ? 0 : i;
}

export type CoursePosition = {
  start: number;
  /** Indeks inti pelajaran sekarang; CORE_PATH.length bila kursus tuntas. */
  coreIndex: number;
  lesson: FlatLesson;
  done: number;
  total: number;
  finished: boolean;
};

export function coursePosition(s: GameState): CoursePosition {
  const start = courseStartIndex(s);
  let coreIndex = CORE_PATH.length;
  for (let i = start; i < CORE_PATH.length; i += 1) {
    const l = CORE_PATH[i];
    if (l && !s.completed[l.id]) { coreIndex = i; break; }
  }
  const finished = coreIndex >= CORE_PATH.length;
  const relevant = CORE_PATH.slice(start);
  return {
    start, coreIndex, finished,
    lesson: (finished
      ? ALL_LESSONS.find((l) => !s.completed[l.id]) ?? CORE_PATH[CORE_PATH.length - 1]
      : CORE_PATH[coreIndex]) as FlatLesson,
    done: relevant.filter((l) => s.completed[l.id]).length,
    total: relevant.length,
  };
}

export function nextLesson(s: GameState): FlatLesson {
  return coursePosition(s).lesson;
}

/**
 * r65 karantina review cacat — SATU predikat untuk semua layar.
 *
 * Uji ulang r64 membuktikan karantina lama masih bocor: soal grammar
 * hanya menampilkan alasan ("Untuk she pakai has") tanpa kalimatnya,
 * soal verb menampilkan "pergi · go → went → gone" lalu menanyakan
 * "go", dan percakapan hanya menampilkan kalimat Inggris tanpa arti
 * atau pilihan balasan. Butir seperti itu sekarang hanya boleh masuk
 * antrean bila sumber lengkapnya benar-benar bisa direkonstruksi di
 * layar review (dialog/bacaan/grammar dengan pilihan aslinya, atau
 * verb menjadi soal have/has + verb 3). Sisanya harus berupa pasangan
 * terjemahan utuh: prompt Indonesia lengkap dan kunci Inggrisnya
 * bisa disimpulkan dari prompt itu. Penjelasan aturan, potongan
 * kalimat, nama orang, dan pasangan yang tidak nyambung dikarantina:
 * tidak dihitung, tidak ditampilkan, dan tidak berulang.
 */
export function reviewPairKey(en: string, id: string): string {
  const norm = (x: string) => x.trim().toLowerCase()
    .replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
  return `${norm(en)}\n${norm(id)}`;
}

export type ReviewReconstruction = "dialogue" | "reading" | "grammar" | "verb-forms";

const reviewNorm = (x: string) => x.trim().toLowerCase()
  .replace(/[.!?]+$/g, "").replace(/\s+/g, " ");

// r88 P0 HP lemah (Beranda/Belajar parah di Realme C35, antrean
// review 38): dulu reviewReconstructionKind memindai 357
// pelajaran + normalisasi regex untuk SETIAP butir antrean, dan
// courseDueSrs/nextTeacherStep dipanggil berulang tiap render
// Beranda/Belajar/timer. Di HP lemah itu ratusan ms per render.
// Sekarang indeks dibangun SEKALI (satu lintasan kurikulum),
// sesudahnya semua lookup Set/Map, dan verdict reviewItemUsable
// di-cache per butir (fungsi murni, hasil tidak berubah).
type ReviewIndexes = {
  known: Set<string>;
  dialogue: Set<string>;
  reading: Set<string>;
  grammar: Set<string>;
  verbByV1: Map<string, (typeof VERBS)[number]>;
};
let reviewIndexes: ReviewIndexes | null = null;
function indexesReview(): ReviewIndexes {
  if (reviewIndexes) return reviewIndexes;
  const known = new Set<string>();
  const dialogue = new Set<string>();
  const reading = new Set<string>();
  const grammar = new Set<string>();
  for (const lesson of ALL_LESSONS) {
    for (const pair of [...lesson.vocab, ...lesson.sentences, ...lesson.examples]) {
      known.add(reviewPairKey(pair.en, pair.id));
    }
    if (lesson.dialogue && lesson.dialogue.options.includes(lesson.dialogue.answer)) {
      dialogue.add(`${reviewNorm(lesson.dialogue.line)}\n${reviewNorm(lesson.dialogue.answer)}`);
    }
    if (lesson.reading && lesson.reading.options.includes(lesson.reading.answer)) {
      reading.add(`${reviewNorm(lesson.reading.text)}\n${reviewNorm(lesson.reading.answer)}`);
      reading.add(`${reviewNorm(`${lesson.reading.text} — ${lesson.reading.q}`)}\n${reviewNorm(lesson.reading.answer)}`);
    }
    if (lesson.grammar.options.includes(lesson.grammar.answer)) {
      grammar.add(`${reviewNorm(lesson.grammar.q.replace("___", lesson.grammar.answer))}\n${reviewNorm(lesson.grammar.why)}`);
    }
  }
  const verbByV1 = new Map<string, (typeof VERBS)[number]>();
  for (const verb of VERBS) {
    known.add(reviewPairKey(verb.v1, verb.id));
    known.add(reviewPairKey(verb.example, verb.exampleId));
    if (!verbByV1.has(reviewNorm(verb.v1))) verbByV1.set(reviewNorm(verb.v1), verb);
  }
  reviewIndexes = { known, dialogue, reading, grammar, verbByV1 };
  return reviewIndexes;
}
function knownPair(en: string, id: string): boolean {
  return indexesReview().known.has(reviewPairKey(en, id));
}

/** Sumber lengkap yang bisa dibangun ulang persis di layar review. */
export function reviewReconstructionKind(
  m: Pick<SrsItem, "en" | "id" | "type">,
): ReviewReconstruction | null {
  const en = m.en.trim();
  const id = m.id.trim();
  const idx = indexesReview();
  const kunci = `${reviewNorm(en)}\n${reviewNorm(id)}`;
  if (m.type === "conversation" && idx.dialogue.has(kunci)) return "dialogue";
  if (m.type === "reading" && idx.reading.has(kunci)) return "reading";
  if (m.type === "grammar" && idx.grammar.has(kunci)) return "grammar";
  const verb = idx.verbByV1.get(reviewNorm(en));
  if (verb && id.includes("→")
    && id.includes(verb.v1) && id.includes(verb.v2) && id.includes(verb.v3)) {
    return "verb-forms";
  }
  return null;
}

const usableCache = new Map<string, boolean>();

export function reviewItemUsable(m: SrsItem): boolean {
  const cacheKey = `${m.type}\n${m.en}\n${m.id}`;
  const cached = usableCache.get(cacheKey);
  if (cached !== undefined) return cached;
  const verdict = reviewItemUsableHitung(m);
  if (usableCache.size >= 4000) usableCache.clear();
  usableCache.set(cacheKey, verdict);
  return verdict;
}

function reviewItemUsableHitung(m: SrsItem): boolean {
  const en = m.en.trim();
  const id = m.id.trim();
  if (!en || !id) return false;
  if (reviewReconstructionKind(m)) return true;

  const enWords = en.split(/\s+/).filter(Boolean);
  const idWords = id.split(/\s+/).filter(Boolean);
  const known = knownPair(en, id);

  // Potongan soal/penjelasan bukan pasangan terjemahan. Ini menangkap
  // butir Writing/Translator lama berbentuk Bukan "salah" — alasan,
  // grammar tanpa kalimat sumber, dan daftar bentuk verb tanpa kata
  // kerja yang dikenal.
  if (/_{2,}|…|\.\.\./.test(en) || /_{2,}|…|\.\.\./.test(id)) return false;
  if (/^bukan\s+["“]/i.test(id) || id.includes("→") || en.includes("→")) return false;
  if (/^kalimat sumber\s*:/i.test(id)) return false;
  if (!known && (/\b(dipakai|digunakan|pasangannya|kata kerja|kata sifat|kata benda|verb\s*[123]|verb-ing|bentuk tidaknya|jamak|tunggal|diawali bunyi|jangan hilangkan|urutannya kebalik|sebelum nama|setelah kata|untuk he\/she)\b/i.test(id)
    || /["“][^"”]+["”]\s+(artinya|berarti)\b/i.test(id))) {
    return false;
  }
  // Prompt yang memuat kunci Inggrisnya utuh bukan soal ingatan.
  if (!known && enWords.length >= 2
    && reviewNorm(id).includes(reviewNorm(en))) return false;
  if (!known && enWords.length === 1
    && new RegExp(`(^|[\\s"“(])${en.replace(/[.*+?^${"{}"}()|[\]\\]/g, "\\$&")}([\\s"”)=.:,]|$)`, "i").test(id)) {
    return false;
  }

  // Nama orang/kota satu kata bukan materi yang bisa disimpulkan dari
  // petunjuk umum ("Emma" -> "Andi", "Andi" -> "nama orang").
  if (/^[A-Z][a-z]+$/.test(en)
    && (!known || reviewNorm(id).includes(reviewNorm(en))
      || /^(nama orang|nama|orang|kota|negara)$/i.test(id))) {
    return false;
  }
  // Petunjuk Indonesia yang sama persis dengan kunci Inggrisnya
  // (kecuali kata yang memang sama ejaannya, mis. "film"/"video")
  // berarti terjemahannya hilang.
  if (en.toLowerCase() === id.toLowerCase()
    && !/^(film|video|hotel|radio|bus|taxi|pizza|salad|internet|online|menu|sofa|piano|guitar|doctor|problem|idea|area|data|media|final|total|normal|special|general|natural|modern|popular|regular|similar|vitamin|novel|digital|visa|bank)$/i.test(en)) {
    return false;
  }
  // Kunci tidak bisa disimpulkan dari petunjuk: "I am" -> "senang".
  if (/^(i am|i|you|he|she|we|they)$/i.test(en)
    && /happy|senang/i.test(id)) return false;

  // Tipe yang prompt aslinya bukan pasangan terjemahan hanya lolos
  // lewat rekonstruksi sumber di atas atau pasangan kata/kalimat yang
  // benar-benar dikenal kurikulum.
  if (["conversation", "reading", "grammar"].includes(m.type) && !known) {
    return false;
  }
  if (!["vocab", "typing", "translate", "listening", "speaking",
    "builder", "fill", "conversation", "reading", "grammar"].includes(m.type)) {
    return false;
  }

  // Prompt harus cukup lengkap untuk menyimpulkan kunci. Kalimat
  // Inggris panjang dengan petunjuk Indonesia sangat pendek hampir
  // selalu berarti terjemahan sumbernya hilang; kata Inggris satu
  // dengan penjelasan Indonesia panjang adalah definisi/aturan,
  // bukan arti yang diajarkan.
  if (enWords.length >= 3 && idWords.length < Math.ceil(enWords.length / 3)) {
    return false;
  }
  if (!known && enWords.length === 1 && idWords.length > 8) return false;
  if (!known && enWords.length === 2 && idWords.length > 10) return false;

  // Pasangan terbalik / prompt masih bahasa Inggris: balasan dialog
  // atau kalimat Inggris tidak boleh tampil sebagai petunjuk lalu
  // menanyakan kalimat Inggris lain yang tidak bisa disimpulkan.
  const idEnglish = /\b(the|a|an|is|are|was|were|i|you|he|she|we|they|my|your|please|thank|hello|what|where|when|how)\b/i.test(id);
  const idIndonesian = /\b(saya|kamu|dia|kami|kita|mereka|ini|itu|yang|dan|atau|tidak|bukan|ada|di|ke|dari|untuk|dengan|pada|adalah|nama|halo|terima|tolong|silakan|selamat|pagi|siang|sore|malam|hari|kemarin|besok|sudah|belum|akan|bisa|harus|ingin|mau|suka|pergi|makan|minum|rumah|sekolah|buku|air|nasi|kucing|kursi|meja|merah|besar|kecil)\b/i.test(id);
  if (!known && enWords.length >= 3 && idEnglish && !idIndonesian) return false;
  const enIndonesian = /\b(saya|kamu|tidak|yang|dan|dari|untuk|dengan|adalah|nama|halo|terima kasih|tolong|selamat|kemarin|besok|sudah|belum|akan|bisa|harus|ingin)\b/i.test(en);
  if (!known && enIndonesian && idEnglish) return false;

  return true;
}

/** Alasan satu butir antrean review, untuk daftar yang jujur. */
export function reviewQueueReason(m: SrsItem): string {
  if (m.wrong > 0 && m.lastCorrect === false) {
    return `pernah salah ${m.wrong} kali, diulang lagi`;
  }
  if (m.seen === 0) return "baru diajarkan, dicek ingatannya";
  if (m.wrong > 0) return `jadwal ulangan (pernah salah ${m.wrong} kali)`;
  return "jadwal ulangan berjeda";
}

/** Review yang boleh datang di satu pintu: HANYA materi pelajaran inti
 *  yang sudah selesai dan berada di belakang posisi sekarang. Materi
 *  dari pelajaran jauh/perpustakaan menunggu sampai jalurnya sampai
 *  di sana — bukan menyergap pemula dengan soal susah. Butir cacat
 *  dikarantina di sini juga, jadi angka antrean di Beranda, Latihan,
 *  Peta, dan Profil selalu angka yang sama. */
export function courseDueSrs(s: GameState, now = Date.now()): SrsItem[] {
  const pos = coursePosition(s);
  // Bank kesalahan lama yang belum termigrasi ke SRS ikut antrean
  // yang sama (satu angka), sesudah karantina butir cacat.
  const srsKeys = new Set((s.srs ?? []).map((m) => reviewPairKey(m.en, m.id)));
  const legacy: SrsItem[] = dueMistakes(s, now)
    .filter((m) => !srsKeys.has(reviewPairKey(m.en, m.id)))
    .map((m) => ({
      key: m.key, en: m.en, id: m.id, type: m.type, lessonId: m.lessonId,
      box: m.box ?? 0, due: m.due ?? 0, seen: m.count, correct: 0, wrong: m.count,
    }));
  const seenPairs = new Set<string>();
  // r74 temuan vision r73: fungsi ini mengembalikan TOTAL antrean
  // yang sebenarnya, tanpa potongan 24. Dulu total ditampilkan 24
  // padahal antrean aslinya lebih besar, jadi sesudah menjawab
  // benar pun angka tetap 24 (butir berikutnya mengisi potongan)
  // dan total terasa tidak pernah turun. Sekarang semua layar
  // membaca total yang sama dari sini dan menampilkannya apa
  // adanya; yang dibatasi hanya BLOK yang dikerjakan sekali jalan
  // (courseReviewQueue), bukan angkanya. Yang paling mendesak dulu
  // (pernah salah, paling lama jatuh tempo).
  return [...dueSrs(s, now), ...legacy]
    .sort((a, b) => b.wrong - a.wrong || a.due - b.due)
    .filter((m) => {
      const pair = reviewPairKey(m.en, m.id);
      if (seenPairs.has(pair)) return false;
      seenPairs.add(pair);
      return reviewItemUsable(m);
    })
    .filter((m) => {
      // Materi Reading/Writing diajarkan di layarnya sendiri dan sudah
      // selesai dikerjakan pengguna, jadi boleh diulang walau tidak
      // menempel ke pelajaran inti (lessonId kosong).
      if (!m.lessonId) return true;
      const i = CORE_PATH_IDS.indexOf(m.lessonId);
      if (i >= 0) return i < pos.coreIndex && Boolean(s.completed[m.lessonId]);
      return pos.finished && Boolean(s.completed[m.lessonId]);
    });
}

/** Satu blok Review Ingatan yang dikerjakan sekali jalan. */
export const REVIEW_BLOCK_SIZE = 8;

export type ReviewQueue = {
  /** Total materi jatuh tempo sebenarnya (angka yang ditampilkan). */
  total: number;
  /** Materi blok ini (maks. REVIEW_BLOCK_SIZE), urut paling mendesak. */
  block: SrsItem[];
  /** Sisa yang menunggu blok berikutnya sesudah pelajaran baru. */
  waiting: number;
};

/**
 * Satu sumber antrean review untuk semua layar (r74): total jujur,
 * blok yang dikerjakan sekarang, dan sisa yang menunggu. Benar/
 * salah/lewat di blok ini mengeluarkan materinya dari total
 * (dijadwalkan ulang), jadi total benar-benar turun; blok tidak
 * berputar mengulang soal yang sama di sesi yang sama.
 */
export function courseReviewQueue(s: GameState, now = Date.now()): ReviewQueue {
  const due = courseDueSrs(s, now);
  const block = due.slice(0, REVIEW_BLOCK_SIZE);
  return { total: due.length, block, waiting: due.length - block.length };
}

/**
 * Materi review yang dilewati (belum ingat, bukan bicara yang belum
 * dinilai) dijadwalkan lagi sekitar 1 jam lagi tanpa dicatat salah:
 * ia keluar dari total sekarang dan tidak berputar kembali sebagai
 * soal pertama blok berikutnya. Dulu skip tidak mengubah jadwal,
 * jadi soal yang sama menyergap lagi terus.
 */
export function deferReviewItem(
  srs: SrsItem[],
  item: { en: string; id: string },
  now = Date.now(),
): SrsItem[] {
  return srs.map((m) =>
    reviewPairKey(m.en, m.id) === reviewPairKey(item.en, item.id)
      ? { ...m, box: 0, due: now + 3600000, lastAt: now, lastCorrect: false }
      : m);
}

/** Gerbang di satu titik, urut seperti dijalankan satu pintu:
 *  ulangan/evaluasi dulu, lalu video/bicara. */
function checkpointsAt(lessonId: string): TeacherCheckpoint[] {
  const here = TEACHER_CHECKPOINTS.filter(
    (c) => c.atLessonId === lessonId && c.id !== "evaluasi-5");
  return [...here.filter((c) => c.range), ...here.filter((c) => !c.range)];
}

/** Ulangan/evaluasi hanya bila SELURUH rentangnya sudah selesai
 *  (bagian sebelum titik cek level tidak dihitung dan tidak diujikan). */
export function checkpointReady(s: GameState, c: TeacherCheckpoint): boolean {
  if (!c.range) return true;
  const start = courseStartIndex(s);
  const rentang = CORE_PATH.slice(Math.max(c.range[0], start), c.range[1]);
  return rentang.length > 0 && rentang.every((l) => s.completed[l.id]);
}

// ============================ UJIAN TAHAP (r51) ============================
// Permintaan pengguna: setiap mau ganti tahap ada ujian dulu. Ujian
// Tahap (checkpoint evaluasi-1..5) sekarang GERBANG sungguhan: tahap
// berikutnya baru terbuka sesudah lulus (skor >= EXAM_PASS_SCORE).
// Belum lulus bukan hukuman: hasil + pembahasan + ulasan terarah
// muncul, materi yang salah masuk Review Ingatan, dan ujian boleh
// dicoba lagi kapan saja dengan soal yang berganti. Progres lama
// aman: siapa yang sudah melewati gerbangnya (teacherDone lama,
// pelajaran tahap berikutnya sudah selesai, atau titik mulai cek
// level di atas gerbang itu) tidak pernah ditagih mundur.

/** Ujian Tahap ini sudah dilewati? Lulus tercatat, atau gerbang lama
 *  yang sudah dilewati sebelum r51 (teacherDone) — tidak ditagih. */
export function stageExamPassed(s: GameState, c: TeacherCheckpoint): boolean {
  if (c.kind !== "evaluasi") return (s.teacherDone ?? []).includes(c.id);
  return Boolean(s.exams?.[c.id]?.passed)
    || (s.teacherDone ?? []).includes(c.id);
}

/**
 * Ujian Tahap yang sedang menahan pengguna di perbatasan tahap:
 * seluruh pelajaran tahap ini selesai, posisi tepat di pelajaran
 * pertama tahap berikutnya, dan ujiannya belum lulus. Null bila
 * tidak ada yang menahan (termasuk progres lama yang sudah lewat
 * perbatasan — mereka tidak diseret mundur).
 */
export function pendingStageExam(s: GameState): TeacherCheckpoint | null {
  const pos = coursePosition(s);
  if (pos.finished) return null;
  const exam = TEACHER_CHECKPOINTS.find(
    (c) => c.kind === "evaluasi" && c.range && c.range[1] === pos.coreIndex);
  if (!exam || !exam.range) return null;
  // Titik mulai cek level di perbatasan/atasnya: materi tahap
  // sebelumnya tidak diajarkan di sini, jadi tidak diujikan.
  if (pos.start >= exam.range[1]) return null;
  if (stageExamPassed(s, exam)) return null;
  if (!checkpointReady(s, exam)) return null;
  return exam;
}

/** Nama tahap yang dibuka ujian ini, untuk teks hasil/peta. */
export function stageExamNextStage(c: TeacherCheckpoint): string {
  const next = c.range ? CORE_PATH[c.range[1]] : undefined;
  return next ? coreStageOf(next.id) : "Tahap 6 · Translator & perpustakaan";
}

export type CourseNode =
  | { kind: "lesson"; id: string; coreIndex: number; lesson: FlatLesson; stage: string }
  | { kind: "checkpoint"; id: string; coreIndex: number; checkpoint: TeacherCheckpoint; lesson: FlatLesson; stage: string };

/** Urutan kursus persis seperti dijalankan tombol Beranda: pelajaran
 *  inti + gerbangnya, ditutup Evaluasi Akhir. Peta Kursus menggambar
 *  daftar ini, jadi Beranda dan peta tidak bisa lagi tidak sinkron.
 *  r91: urutannya statis, jadi dibangun sekali lalu dipakai ulang —
 *  membuka tab Belajar berulang tidak membayar bangun 455 simpul
 *  (dan pemindaian checkpoint per pelajaran) tiap kali. Pemanggil
 *  tidak boleh mengubah array ini. */
let courseSequenceCache: CourseNode[] | null = null;
export function courseSequence(): CourseNode[] {
  if (courseSequenceCache) return courseSequenceCache;
  const out: CourseNode[] = [];
  CORE_PATH.forEach((lesson, coreIndex) => {
    for (const checkpoint of checkpointsAt(lesson.id)) {
      // r62: Ujian Tahap tampil di wilayah tahap yang DIUJI, bukan
      // tahap berikutnya (Ujian Tahap 1 di Tahap 1).
      const stageUjian = checkpoint.kind === "evaluasi" && checkpoint.range
        ? coreStageOf(CORE_PATH[checkpoint.range[1] - 1]?.id ?? lesson.id)
        : coreStageOf(lesson.id);
      out.push({ kind: "checkpoint", id: checkpoint.id, coreIndex, checkpoint,
        lesson, stage: stageUjian });
    }
    out.push({ kind: "lesson", id: lesson.id, coreIndex, lesson,
      stage: coreStageOf(lesson.id) });
  });
  const akhir = TEACHER_CHECKPOINTS.find((c) => c.id === "evaluasi-5");
  const last = CORE_PATH[CORE_PATH.length - 1];
  if (akhir && last) {
    out.push({ kind: "checkpoint", id: akhir.id, coreIndex: CORE_PATH.length,
      checkpoint: akhir, lesson: last, stage: "Tahap 5 · Master" });
  }
  courseSequenceCache = out;
  return out;
}

/** Id node Peta Kursus yang sama dengan langkah tombol Beranda sekarang. */
export function currentCourseNodeId(s: GameState, step = nextTeacherStep(s)): string {
  // r55: Ingat lagi dulu tombol tersendiri di peta; penanda
  // "Kamu di sini" tetap di simpul kursus berikutnya yang
  // sebenarnya, dan mengetuk simpul itu membuka isinya sendiri.
  //
  // r89 P0 HP asli (screenshot 18:52, 411 XP, jalur 6/81,
  // antrean 38): "RangeError: Maximum call stack size exceeded"
  // di tab Belajar. Akarnya rekursi lama hanya mengosongkan
  // srs, padahal antrean review juga datang dari bank
  // kesalahan lama (mistakes, ikut courseDueSrs dan tetap
  // dipertahankan normalizeState sesudah migrasi ke SRS).
  // Begitu srs dikosongkan, butir mistakes yang tadinya
  // ter-dedupe muncul lagi sebagai review, jadi langkah
  // berikutnya review lagi selamanya — tiap putaran
  // menghitung ulang antrean, HP membeku lama lalu stack
  // overflow. Sekarang iteratif, KEDUA sumber antrean
  // dikosongkan, dan penjaga siklus membatasi putaran:
  // bentuk progres apa pun tidak bisa lagi mengunci Belajar.
  let langkah = step;
  for (let jaga = 0; jaga < 4; jaga += 1) {
    if (langkah.kind === "lesson") return langkah.lesson.id;
    if (langkah.kind !== "review") return langkah.checkpoint.id;
    langkah = nextTeacherStep({ ...s, srs: [], mistakes: [] });
  }
  return coursePosition(s).lesson.id;
}

export type TeacherStep =
  | { kind: "review"; title: string; desc: string; minutes: number; count: number; blockCount: number; stage: string }
  | { kind: "lesson"; title: string; desc: string; minutes: number; lesson: FlatLesson; stage: string }
  | { kind: "video" | "speaking" | "ulangan" | "evaluasi" | "kata" | "writing"; title: string; desc: string; minutes: number; checkpoint: TeacherCheckpoint; lesson: FlatLesson; stage: string };

/** Kunci posisi untuk gerbang satu blok ulangan (r60 A4). */
export function reviewGateKey(s: GameState): number {
  return coursePosition(s).coreIndex * 10000
    + Object.keys(s.completed).length;
}

/** Tandai blok ulangan di posisi sekarang sudah selesai. */
export function markReviewBlockDone(s: GameState): GameState {
  return { ...s, lastReviewGate: reviewGateKey(s) };
}

/**
 * Satu-satunya keputusan "belajar apa sekarang?": review materi yang
 * sudah selesai, lalu gerbang tepat di titik ini, lalu pelajaran inti
 * belum selesai paling awal. Tidak pernah node terkunci, tidak pernah
 * materi yang belum diajarkan.
 */
export function nextTeacherStep(s: GameState, now = Date.now()): TeacherStep {
  const pos = coursePosition(s);
  const lesson = pos.lesson;
  const stage = pos.finished ? "Tahap 6 · Translator & perpustakaan" : coreStageOf(lesson.id);
  const akhir = TEACHER_CHECKPOINTS.find((c) => c.id === "evaluasi-5");
  if (akhir && pos.finished && !stageExamPassed(s, akhir)
      && checkpointReady(s, akhir)) {
    return { kind: "evaluasi", title: akhir.title, desc: akhir.desc,
      minutes: akhir.minutes, checkpoint: akhir, lesson, stage: "Tahap 5 · Master" };
  }
  const checkpointDiTitik = pos.finished
    || (pos.coreIndex === pos.start && pos.start > 0)
    ? undefined
    : checkpointsAt(lesson.id).find(
        (c) => !(s.teacherDone ?? []).includes(c.id)
          && !(s.teacherSkipped ?? []).includes(c.id)
          && !(c.kind === "evaluasi" && stageExamPassed(s, c))
          && checkpointReady(s, c));
  // r63: simpul keterampilan (Dengar/video, Bicara, Menulis, kata)
  // yang tertinggal karena bintang pelajaran diketuk langsung TIDAK
  // hilang diam-diam: ia kembali sebagai langkah Beranda berikutnya
  // sampai dikerjakan atau dilewati jujur (belum dinilai).
  const tertinggal = pos.finished || checkpointDiTitik ? undefined
    : TEACHER_CHECKPOINTS.find((c) => {
      if (c.kind === "ulangan" || c.kind === "evaluasi") return false;
      if ((s.teacherDone ?? []).includes(c.id)) return false;
      if ((s.teacherSkipped ?? []).includes(c.id)) return false;
      const at = CORE_PATH_IDS.indexOf(c.atLessonId);
      return at >= pos.start && at < pos.coreIndex && checkpointReady(s, c);
    });
  const checkpoint = checkpointDiTitik ?? tertinggal;
  // r60 A4: ulangan gugus/ujian tahap yang siap adalah SATU blok
  // ulangan di titik ini. Ia didahulukan atas Review Ingatan SRS,
  // lalu gerbangnya menahan review berikutnya sampai ada pelajaran
  // baru selesai — ulangan tidak lagi menyela berblok-blok dan
  // progres tetap berjalan. Ujian tahap belum lulus tetap langkah
  // sekarang (gerbang), tidak ditunda oleh gerbang review.
  if (checkpoint && (checkpoint.kind === "ulangan"
      || checkpoint.kind === "evaluasi")) {
    return { kind: checkpoint.kind, title: checkpointLabel(checkpoint),
      desc: checkpoint.desc, minutes: checkpoint.minutes,
      checkpoint, lesson, stage };
  }
  const antrean = courseReviewQueue(s, now);
  if (antrean.total > 0 && (s.lastReviewGate ?? -1) !== reviewGateKey(s)) {
    return {
      kind: "review", count: antrean.total, blockCount: antrean.block.length, stage,
      title: "Ingat lagi dulu",
      desc: antrean.waiting > 0
        ? `Total antrean ${antrean.total} materi · blok ini ${antrean.block.length} soal tanpa pilihan jawaban. Sesudahnya pelajaran baru jalan; ${antrean.waiting} sisanya menunggu blok berikutnya.`
        : `Total antrean ${antrean.total} materi, semuanya blok ini: ${antrean.block.length} soal tanpa pilihan jawaban. Sesudahnya pelajaran baru jalan lagi.`,
      minutes: 3,
    };
  }
  if (checkpoint) {
    // r63: sisipan sebelum pelajaran berikutnya selalu berlabel —
    // janji pelajaran (mis. Sekolah) tidak disisipi sesi kata/video
    // tanpa keterangan, jadi pengguna tahu ini apa dan sesudahnya apa.
    return { kind: checkpoint.kind, title: checkpointLabel(checkpoint),
      desc: checkpoint === tertinggal && tertinggal
        ? `Simpul yang tertinggal, belum dinilai: ${checkpoint.desc} Sesudah ini pelajaran "${lesson.title}" jalan lagi.`
        : `Sisipan sebelum pelajaran "${lesson.title}": ${checkpoint.desc}`,
      minutes: checkpoint.minutes, checkpoint, lesson, stage };
  }
  return {
    kind: "lesson", lesson, stage,
    title: lesson.title,
    desc: lesson.goal,
    minutes: 6,
  };
}

/**
 * Kunci node Peta Kursus (r24) — dihitung dari POSISI PELAJARAN,
 * bukan dari urutan node di daftar. Dulu peta mengunci semua node
 * sesudah node "Kamu di sini": begitu langkah Beranda adalah ulangan/
 * video/bicara, bintang pelajaran yang belum dilewati (tepat sesudah
 * gerbang itu) ikut tergembok abu-abu, dan pelajaran jauh yang sudah
 * pernah selesai juga terkunci walau isUnlocked bilang terbuka —
 * pengguna melihat dirinya "berada di bintang yang terkunci" dan
 * materi Beranda terasa bukan milik bintangnya. Sekarang: node yang
 * sudah selesai tidak pernah terkunci, semua node di titik posisi
 * sekarang (gerbang + bintang pelajarannya) terbuka, dan yang
 * terkunci hanya pelajaran sesudah posisi. Sama persis dengan
 * isUnlocked, jadi peta, perpustakaan, dan Beranda satu jawaban.
 */
export function isCourseNodeLocked(s: GameState, node: CourseNode): boolean {
  const done = node.kind === "lesson"
    ? Boolean(s.completed[node.id])
    : node.checkpoint.kind === "evaluasi"
      ? stageExamPassed(s, node.checkpoint)
      : (s.teacherDone ?? []).includes(node.id);
  if (done) return false;
  const pos = coursePosition(s);
  if (pos.finished) return false;
  // r51 gerbang Ujian Tahap: selama ujian perbatasan belum lulus,
  // pelajaran pertama tahap berikutnya (dan gerbang lain di titik
  // yang sama) terkunci — yang terbuka hanya node ujiannya sendiri.
  // Dulu bintang pelajaran itu bisa diketuk langsung melewati ujian.
  const pending = pendingStageExam(s);
  if (pending && node.coreIndex >= pos.coreIndex && node.id !== pending.id) {
    return true;
  }
  return node.coreIndex > pos.coreIndex;
}

/**
 * Posisi kursus untuk ditampilkan jujur di Beranda. r63: penyebut
 * selalu seluruh jalur inti (81) dan pembilang pelajaran inti yang
 * selesai — tidak berubah diam-diam karena titik mulai cek level
 * atau simpul sisipan yang bertambah.
 */
export function coreProgress(s: GameState): { done: number; total: number } {
  return {
    done: CORE_PATH.filter((l) => s.completed[l.id]).length,
    total: CORE_PATH.length,
  };
}

export function isUnlocked(s: GameState, index: number): boolean {
  const lesson = ALL_LESSONS[index];
  if (!lesson) return false;
  if (s.completed[lesson.id]) return true;
  const pos = coursePosition(s);
  const coreIndex = CORE_PATH_IDS.indexOf(lesson.id);
  // r51: Ujian Tahap belum lulus menahan tahap berikutnya juga di
  // Perpustakaan, bukan cuma di Peta Kursus.
  const pending = pendingStageExam(s);
  if (coreIndex >= 0) {
    // Jalur kursus ketat berurutan: yang terbuka posisi sekarang dan
    // sebelumnya. Node sesudahnya terkunci sampai gilirannya.
    if (pending && coreIndex >= pos.coreIndex) return false;
    return pos.finished || coreIndex <= pos.coreIndex;
  }
  // Perpustakaan opsional: terbuka sampai level yang sedang dipelajari,
  // bukan melompat ke level yang belum diajarkan. Selama gerbang
  // ujian menahan, batasnya level tahap yang baru selesai.
  const batas = pending && pending.range
    ? CORE_PATH[pending.range[1] - 1]?.unit.cefr ?? pos.lesson.unit.cefr
    : pos.lesson.unit.cefr;
  return pos.finished
    || cefrIndexOf(lesson.unit.cefr) <= cefrIndexOf(batas);
}

// ============================ UJIAN PENGULANGAN ============================
// Setelah semua pelajaran satu unit selesai, Ujian Pengulangan unit itu
// terbuka: soal campuran materi unit tersebut, hasil + pembahasan di
// akhir, yang salah masuk Review Ingatan. Ujian tidak pernah mengunci
// pelajaran berikutnya dan boleh diulang kapan saja.

export type UnitExamStatus = {
  unitId: string;
  unitTitle: string;
  cefr: string;
  lessonsDone: number;
  lessonsTotal: number;
  /** Semua pelajaran unit selesai: ujian bisa dimulai dan diulang. */
  ready: boolean;
  record: ExamRecord | null;
};

/** Status ujian semua unit, urut jalur belajar. */
export function unitExamStatuses(s: GameState): UnitExamStatus[] {
  const order: string[] = [];
  const byUnit = new Map<string, FlatLesson[]>();
  for (const lesson of ALL_LESSONS) {
    if (!byUnit.has(lesson.unit.id)) {
      byUnit.set(lesson.unit.id, []);
      order.push(lesson.unit.id);
    }
    byUnit.get(lesson.unit.id)?.push(lesson);
  }
  return order.map((unitId) => {
    const lessons = byUnit.get(unitId) ?? [];
    const first = lessons[0];
    const done = lessons.filter((l) => s.completed[l.id]).length;
    return {
      unitId,
      unitTitle: first?.unit.title ?? unitId,
      cefr: first?.unit.cefr ?? "A1",
      lessonsDone: done,
      lessonsTotal: lessons.length,
      ready: lessons.length > 0 && done === lessons.length,
      record: s.exams?.[unitId] ?? null,
    };
  });
}

/**
 * Ujian berikutnya yang perlu perhatian pengguna:
 * - `ready`: unit selesai tapi ujiannya belum lulus (paling awal).
 * - `next`: unit yang sedang dikerjakan, untuk keterangan kapan ujian
 *   berikutnya terbuka. Null bila semua unit tuntas & lulus.
 */
export function nextExam(s: GameState): {
  ready: UnitExamStatus | null;
  next: UnitExamStatus | null;
} {
  const statuses = unitExamStatuses(s);
  const ready = statuses.find((u) => u.ready && !u.record?.passed) ?? null;
  const upcoming = nextLesson(s);
  const next = statuses.find((u) => u.unitId === upcoming.unit.id && !u.ready) ?? null;
  return { ready, next };
}

/** Catat hasil satu percobaan ujian ke state (murni). */
export function recordExamResult(
  s: GameState, unitId: string, score: number, date = todayKey(),
): GameState {
  const prev = s.exams?.[unitId];
  const clamped = Math.min(100, Math.max(0, Math.round(score)));
  return {
    ...s,
    exams: {
      ...(s.exams ?? {}),
      [unitId]: {
        best: Math.max(prev?.best ?? 0, clamped),
        last: clamped,
        attempts: (prev?.attempts ?? 0) + 1,
        passed: Boolean(prev?.passed) || clamped >= EXAM_PASS_SCORE,
        lastAt: date,
      },
    },
  };
}

export type Quest = {
  id: string;
  title: string;
  desc: string;
  target: number;
  progress: number;
  reward: number;
  icon: string;
};

export function dailyQuests(s: GameState): Quest[] {
  // Quest ketiga berganti tiap hari agar tidak monoton:
  // ketepatan jawaban, speaking, atau dua pelajaran.
  const daySeed = [...s.today.date].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
  const third: Quest =
    daySeed === 1
      ? {
          id: "q-speaking", title: "Berani Bicara", desc: "Jawab 3 soal speaking dengan benar hari ini",
          target: 3, progress: Math.min(s.today.speaking, 3), reward: 30, icon: "chat",
        }
      : daySeed === 2
        ? {
            id: "q-lessons2", title: "Dua Langkah", desc: "Selesaikan 2 pelajaran hari ini",
            target: 2, progress: Math.min(s.today.lessons, 2), reward: 35, icon: "book",
          }
        : {
            id: "q-correct", title: "Tajam & Tepat", desc: "Jawab 10 soal dengan benar hari ini",
            target: 10, progress: Math.min(s.today.correct, 10), reward: 30, icon: "target",
          };
  return [
    {
      id: "q-xp", title: "Pemburu XP", desc: `Kumpulkan ${s.dailyGoal} XP hari ini`,
      target: s.dailyGoal, progress: Math.min(s.today.xp, s.dailyGoal), reward: 25, icon: "zap",
    },
    {
      id: "q-lesson", title: "Satu Langkah Lagi", desc: "Selesaikan 1 pelajaran hari ini",
      target: 1, progress: Math.min(s.today.lessons, 1), reward: 20, icon: "book",
    },
    third,
  ];
}

export type Achievement = {
  id: string;
  title: string;
  desc: string;
  icon: string;
  test: (s: GameState) => boolean;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "Langkah Pertama", desc: "Selesaikan pelajaran pertamamu", icon: "footprints", test: (s) => Object.keys(s.completed).length >= 1 },
  { id: "lessons-10", title: "Penjelajah", desc: "Selesaikan 10 pelajaran", icon: "compass", test: (s) => Object.keys(s.completed).length >= 10 },
  { id: "lessons-25", title: "Petualang Hebat", desc: "Selesaikan 25 pelajaran", icon: "mountain", test: (s) => Object.keys(s.completed).length >= 25 },
  { id: "all-lessons", title: "Master Bahasa Inggris", desc: "Selesaikan semua pelajaran (fondasi A1–A2 menuju B1, B2/C1 pengenalan)", icon: "crown", test: (s) => Object.keys(s.completed).length >= ALL_LESSONS.length },
  { id: "xp-500", title: "Bintang XP", desc: "Kumpulkan 500 XP", icon: "star", test: (s) => s.xp >= 500 },
  { id: "xp-2000", title: "Legenda XP", desc: "Kumpulkan 2.000 XP", icon: "gem", test: (s) => s.xp >= 2000 },
  { id: "streak-3", title: "Hangat Terus", desc: "Streak belajar 3 hari", icon: "flame", test: (s) => s.streak >= 3 },
  { id: "streak-7", title: "Seminggu Penuh", desc: "Streak belajar 7 hari", icon: "calendar", test: (s) => s.streak >= 7 },
  { id: "streak-30", title: "Tak Terbendung", desc: "Streak belajar 30 hari", icon: "rocket", test: (s) => s.streak >= 30 },
  { id: "perfect-1", title: "Sempurna!", desc: "Selesaikan pelajaran tanpa salah", icon: "sparkles", test: (s) => s.perfectLessons >= 1 },
  { id: "perfect-5", title: "Tanpa Cela", desc: "5 pelajaran sempurna", icon: "award", test: (s) => s.perfectLessons >= 5 },
  { id: "vocab-50", title: "Kolektor Kata", desc: "Pelajari 50 kosakata", icon: "book", test: (s) => s.vocabLearned.length >= 50 },
  { id: "vocab-150", title: "Kamus Berjalan", desc: "Pelajari 150 kosakata", icon: "library", test: (s) => s.vocabLearned.length >= 150 },
  { id: "correct-100", title: "Penjawab Ulung", desc: "100 jawaban benar", icon: "target", test: (s) => s.totalCorrect >= 100 },
  { id: "tutor-1", title: "Teman Ngobrol", desc: "Ngobrol pertama dengan AI Tutor", icon: "chat", test: (s) => s.tutorChats >= 1 },
  { id: "tutor-10", title: "Sahabat Qori", desc: "10 kali ngobrol dengan AI Tutor", icon: "heart", test: (s) => s.tutorChats >= 10 },
  { id: "shop-1", title: "Bantuan Pertama", desc: "Ambil bantuan belajar pertama dari Bu Sari", icon: "shop", test: (s) => s.shopBuys >= 1 },
  { id: "placement-1", title: "Tahu Titik Awal", desc: "Selesaikan tes penempatan level", icon: "compass", test: (s) => s.placement !== null },
  { id: "speaking-20", title: "Berani Bicara", desc: "20 jawaban speaking benar", icon: "chat", test: (s) => (s.weakness.speaking?.right ?? 0) >= 20 },
  { id: "mastered-10", title: "Benar-Benar Paham", desc: "10 pelajaran dikuasai (skor terbaik 80%+)", icon: "award", test: (s) => Object.values(s.completed).filter((c) => c.best >= 80).length >= 10 },
  { id: "exam-pass-1", title: "Lulus Ujian Pertama", desc: "Lulus Ujian Pengulangan satu unit (skor 70+)", icon: "award", test: (s) => Object.values(s.exams ?? {}).some((e) => e.passed) },
  { id: "exam-pass-5", title: "Rajin Mengulang", desc: "Lulus Ujian Pengulangan 5 unit", icon: "crown", test: (s) => Object.values(s.exams ?? {}).filter((e) => e.passed).length >= 5 },
];

/** Kembalikan achievement yang baru terbuka. */
export function checkAchievements(s: GameState): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.test(s));
}

/** Bantuan belajar Bu Sari: gratis tanpa mata uang, supaya
 * belajar sambil main tidak pernah terhalang. */
export const SHOP = [
  { id: "freeze", title: "Streak Freeze", desc: "Lindungi streak-mu 1 hari bila kamu lupa belajar.", icon: "snow" },
  { id: "boost", title: "Boost XP 2x", desc: "XP pelajaran berikutnya menjadi dua kali lipat.", icon: "zap" },
] as const;


export const TYPE_LABELS: Record<string, string> = {
  vocab: "Kosakata",
  translate: "Menerjemahkan",
  listening: "Mendengarkan",
  speaking: "Berbicara",
  grammar: "Grammar",
  builder: "Menyusun Kalimat",
  fill: "Mengisi Kosong",
  conversation: "Percakapan",
  reading: "Membaca",
  match: "Mencocokkan Kata",
  typing: "Menulis Terjemahan",
  writing: "Menulis Bebas",
};

export function weakestType(s: GameState): { type: string; label: string; wrong: number } | null {
  let worst: { type: string; wrong: number; rate: number } | null = null;
  for (const [type, w] of Object.entries(s.weakness)) {
    const total = w.right + w.wrong;
    if (total < 3 || w.wrong === 0) continue;
    const rate = w.wrong / total;
    if (!worst || rate > worst.rate) worst = { type, wrong: w.wrong, rate };
  }
  if (!worst) return null;
  return { type: worst.type, label: TYPE_LABELS[worst.type] ?? worst.type, wrong: worst.wrong };
}

/**
 * Jadwal pengulangan berjeda per kotak, dalam JAM (r18, diperapat untuk
 * pemula absolut atas keluhan "cuma bisa pas belajar doang"):
 * benar pertama kali -> 8 jam lagi (hari yang sama kalau kembali
 * malamnya, atau besok pagi), lalu 2 hari, 4 hari, 7 hari, 14 hari,
 * 30 hari, 90 hari. Dulu 1/3/7/16/30/90 hari: lompatan 7 ke 16 hari
 * terlalu jauh untuk ingatan yang baru dua kali terbukti. Salah selalu
 * kembali ke awal dan muncul lagi hari itu juga.
 */
export const SRS_INTERVAL_HOURS = [8, 48, 96, 168, 336, 720, 2160];
/** Teks jadwal yang sama untuk ditampilkan ke pengguna. */
export const SRS_SCHEDULE_LABEL = "mulai 8 jam lalu tersebar sehari, kemudian 2, 4, 7, 14, 30, lalu 90 hari";

/**
 * r71 akar antrean menumpuk (297): semua jawaban benar dulu jatuh
 * tempo pada jam yang PERSIS sama (now + interval), jadi satu sesi
 * panjang = ratusan materi jatuh tempo serentak keesokan harinya.
 * Sekarang jatuh tempo disebar deterministik dari pasangan
 * materinya sendiri: interval dasar tetap, ditambah sebaran tetap
 * per materi (kotak 0: 8-24 jam, kotak berikutnya sampai +36 jam).
 * Materi yang sama selalu sebaran yang sama; tidak ada acak yang
 * berubah tiap dibuka, dan salah tetap kembali sekarang juga.
 */
export function srsDueAt(
  now: number, box: number, en: string, id: string,
): number {
  const interval = SRS_INTERVAL_HOURS[
    Math.min(Math.max(box, 0), SRS_INTERVAL_HOURS.length - 1)] ?? 8;
  const kunci = reviewPairKey(en, id);
  let h = 2166136261;
  for (let i = 0; i < kunci.length; i++) {
    h ^= kunci.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // r75 temuan vision r74: sebaran 16 jam membuat ratusan materi
  // satu sesi panjang jatuh tempo serentak keesokan harinya
  // (antrean 24 -> 569). Sekarang kotak 0 tersebar 8 jam s.d.
  // 3 hari dan kotak berikutnya sampai +7 hari, deterministik
  // per materi: antrean matang bertahap, tidak melonjak tanpa sebab.
  const sebarJam = box <= 0 ? 64 : 168;
  const tambahan = Math.abs(h) % (sebarJam * 60);
  return now + interval * 3600000 + tambahan * 60000;
}

/** SEMUA materi yang jatuh tempo untuk di-review sekarang (bukan hanya kesalahan). */
export function dueSrs(s: GameState, now = Date.now()): SrsItem[] {
  return (s.srs ?? [])
    .filter((m) => m.due <= now)
    .sort((a, b) => b.wrong - a.wrong || a.due - b.due);
}

/**
 * Kata/frasa pendek yang sedang diulang (r40): jatuh tempo dulu,
 * lalu yang paling dekat jadwalnya. Dipakai supaya kata yang sama
 * muncul lagi di bicara, percakapan, bacaan, tulisan, dan tutor —
 * bukan hanya di Review Ingatan. Kalimat utuh tidak ikut.
 */
export function srsFocusWords(
  s: GameState, limit = 12, now = Date.now(),
): string[] {
  const seen = new Set<string>();
  return [...(s.srs ?? [])]
    .filter((m) => reviewItemUsable(m)
      && m.en.trim().split(/\s+/).length <= 3
      && !/[.!?]$/.test(m.en.trim()))
    .sort((a, b) =>
      Number(b.due <= now) - Number(a.due <= now)
      || b.wrong - a.wrong
      || a.due - b.due)
    .map((m) => m.en)
    .filter((en) => {
      const key = en.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, Math.max(0, limit));
}

/** Kompatibilitas lama: kesalahan jatuh tempo (untuk hearts/teks lama). */
export function dueMistakes(s: GameState, now = Date.now()): Mistake[] {
  return s.mistakes
    .filter((m) => (m.due ?? 0) <= now)
    .sort((a, b) => b.count - a.count || (a.due ?? 0) - (b.due ?? 0));
}

/** Kapan review berikutnya jatuh tempo (null bila jadwal kosong). */
export function nextReviewDue(s: GameState, now = Date.now()): number | null {
  const future = (s.srs ?? []).map((m) => m.due).filter((d) => d > now);
  return future.length > 0 ? Math.min(...future) : null;
}

/**
 * Catat satu jawaban ke jadwal SRS. Materi BENAR pun dijadwalkan ulang
 * (8 jam lagi, lalu makin jarang sampai 90 hari) supaya tidak lupa diam-diam.
 * Kotak hanya naik bila mengingat setelah jatuh tempo; menjawab benar
 * berkali-kali di sesi yang sama tidak mempercepat jadwal.
 * Salah: kembali ke kotak 0 (di review diberi jeda 1 jam anti-farming).
 */
/**
 * r77: aliran masuk antrean dibatasi. Sesi panjang dulu memasukkan
 * ratusan materi baru yang jatuh tempo berdekatan, jadi antrean
 * melonjak tanpa sebab. Materi baru benar/diajarkan maksimal 24
 * yang jatuh tempo pada hari WIB yang sama; selebihnya digeser
 * hari berikutnya, urutan materinya tidak hilang.
 */
export function batasiAliranAntrean(
  srs: SrsItem[], due: number, maksPerHari = 24,
): number {
  let hasil = due;
  for (let geser = 0; geser < 21; geser += 1) {
    const hari = todayKey(new Date(hasil));
    const sama = srs.filter((m) => todayKey(new Date(m.due)) === hari).length;
    if (sama < maksPerHari) return hasil;
    hasil += 24 * 3600000;
  }
  return hasil;
}

export function recordSrsAnswer(
  srs: SrsItem[],
  item: { en: string; id: string; type: string; lessonId?: string },
  correct: boolean,
  opts: { now?: number; isReview?: boolean } = {},
): SrsItem[] {
  const now = opts.now ?? Date.now();
  // r65: pasangan yang sama adalah materi yang sama walau tipe soalnya
  // berganti; kata Inggris yang sama dengan arti/sumber berbeda adalah
  // materi berbeda dan tidak boleh saling menimpa.
  const existing = srs.find((m) =>
    reviewPairKey(m.en, m.id) === reviewPairKey(item.en, item.id));
  const key = existing?.key
    ?? (srs.some((m) => m.key === item.en.toLowerCase())
      ? `${item.en.toLowerCase()}::${item.id.toLowerCase()}`.slice(0, 600)
      : item.en.toLowerCase());
  if (!existing) {
    const fresh: SrsItem = {
      key, en: item.en, id: item.id, type: item.type,
      lessonId: item.lessonId ?? "", box: 0,
      // r80 temuan vision r79: salah di pelajaran langsung jatuh
      // tempo membuat total antrean naik sesudah muat ulang
      // (30 -> 31) tanpa materi baru yang matang. Pengulangan
      // seketika sudah terjadi sebagai soal ulangan di akhir sesi
      // yang sama; review berjeda pertamanya 1 jam lagi, sama
      // seperti salah di Review Ingatan.
      due: correct ? batasiAliranAntrean(srs, srsDueAt(now, 0, item.en, item.id)) : now + 3600000,
      seen: 1, correct: correct ? 1 : 0, wrong: correct ? 0 : 1,
      lastAt: now, lastCorrect: correct,
    };
    return [...srs, fresh].slice(-800);
  }
  return srs.map((m) => {
    if (m !== existing) return m;
    const base = {
      ...m, en: item.en, id: item.id, type: item.type,
      lessonId: item.lessonId || m.lessonId,
      seen: m.seen + 1,
      correct: m.correct + (correct ? 1 : 0),
      wrong: m.wrong + (correct ? 0 : 1),
      lastAt: now, lastCorrect: correct,
    };
    if (!correct) {
      // r80: jeda 1 jam berlaku di semua sesi (lihat di atas),
      // bukan hanya Review Ingatan.
      void opts;
      return { ...base, box: 0, due: now + 3600000 };
    }
    // r40: benar sesudah salah terakhir BUKAN bukti ingatan berjeda,
    // walaupun due sudah lewat (salah membuat due=sekarang/+1 jam).
    // Jadwal mulai lagi dari 8 jam di kotak 0; kotak hanya naik bila
    // jawaban sebelumnya juga benar dan jeda sungguhan sudah lewat.
    if (m.lastCorrect === false) {
      return { ...base, box: 0, due: srsDueAt(now, 0, item.en, item.id) };
    }
    if (m.due > now) return base; // belum jatuh tempo: jadwal tidak berubah
    const box = Math.min(SRS_INTERVAL_HOURS.length - 1, m.box + 1);
    return { ...base, box, due: srsDueAt(now, box, item.en, item.id) };
  });
}

/**
 * Kata yang baru DIAJARKAN (mis. muncul di cerita) tetapi belum terbukti
 * diingat: masuk antrean ulangan sekarang, tanpa dicatat benar/salah dan
 * tanpa menaikkan interval. Bukti ingatan datang dari review berikutnya.
 */
export function scheduleTaughtSrs(
  srs: SrsItem[],
  item: { en: string; id: string; type: string; lessonId?: string },
  now = Date.now(),
): SrsItem[] {
  if (srs.some((m) =>
    reviewPairKey(m.en, m.id) === reviewPairKey(item.en, item.id))) return srs;
  const key = srs.some((m) => m.key === item.en.toLowerCase())
    ? `${item.en.toLowerCase()}::${item.id.toLowerCase()}`.slice(0, 600)
    : item.en.toLowerCase();
  return [...srs, {
    key, en: item.en, id: item.id, type: item.type,
    // r63: kata yang baru diajarkan jatuh tempo 8 jam lagi (jadwal
    // pertama yang sama), bukan sekarang — antrean review tidak
    // melonjak belasan butir tanpa alasan sesudah satu sesi kata.
    lessonId: item.lessonId ?? "", box: 0,
    due: batasiAliranAntrean(srs, srsDueAt(now, 0, item.en, item.id)),
    seen: 0, correct: 0, wrong: 0, lastAt: now, lastCorrect: false,
  }].slice(-800);
}

// ============================ EXPORT / IMPORT PROGRES ============================
// Progres website hanya ada di Chrome ini; file export adalah cadangannya.
// File TIDAK berisi Gemini API key.

export type ProgressExport = {
  app: "belajar-bahasa-inggris";
  version: string;
  exportedAt: string;
  state: GameState;
};

export function makeProgressExport(state: GameState): ProgressExport {
  return {
    app: "belajar-bahasa-inggris",
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    state: normalizeState(state),
  };
}

/** Baca file export; null bila bukan file progres Belajar Bahasa Inggris. */
export function parseProgressImport(text: string): GameState | null {
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    if (raw.app !== "belajar-bahasa-inggris" || !raw.state) return null;
    return normalizeState(raw.state);
  } catch {
    return null;
  }
}

/**
 * Kata Hari Ini: deterministik per tanggal, diambil hanya dari kosakata
 * pelajaran yang sudah selesai atau pelajaran berikutnya (tidak melompat level).
 */
export function wordOfDay(s: GameState): { en: string; id: string; lessonTitle: string } {
  const upcoming = nextLesson(s);
  const pool = ALL_LESSONS.filter((l) => s.completed[l.id] || l.id === upcoming.id)
    .flatMap((l) => l.vocab.map((w) => ({ ...w, lessonTitle: l.title })));
  const key = todayKey();
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const idx = pool.length > 0 ? Math.abs(h) % pool.length : 0;
  return pool[idx] ?? { en: "hello", id: "halo", lessonTitle: upcoming.title };
}

