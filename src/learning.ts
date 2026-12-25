// Sistem pembelajaran adaptif Belajar Bahasa Inggris:
// placement test, estimasi CEFR, statistik kemampuan, skenario speaking,
// rencana belajar harian, dan rekomendasi latihan berdasarkan kelemahan.
import { ALL_LESSONS, CORE_PATH, type SpeakerId } from "./curriculum";
import type { Exercise } from "./exercises";
import { courseDueSrs, reviewItemUsable, reviewPairKey, srsFocusWords, type CefrLevel, type GameState } from "./game";

export const CEFR_ORDER: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1"];

// ============================ CEK LEVEL (PLACEMENT) ============================
// Cek level singkat yang dilihat pengguna baru saat pertama masuk:
// 11 soal (A1 tiga soal, level lain dua soal; tanpa speaking agar tidak
// perlu izin mikrofon di awal). Estimasi konservatif: pengguna hanya
// naik level bila lulus di SEMUA level bawahnya, jadi beberapa jawaban
// benar beruntung tidak langsung memberi level tinggi.

type PlacementQ = {
  level: CefrLevel;
  skill: string;
  exercise: Exercise;
};

function pq(
  level: CefrLevel, skill: string, n: number,
  partial: Omit<Exercise, "id" | "explain"> & { explain?: string },
): PlacementQ {
  return {
    level, skill,
    exercise: {
      explain: "Ini cek level, tidak apa-apa kalau belum bisa. Salah pun tidak mengurangi apa-apa.",
      ajar: "Ini cek level, bukan pelajaran, jadi memang tidak diajarkan dulu. Kalau belum tahu, pilih yang paling masuk akal saja. Salah tidak mengurangi apa-apa dan tidak mengunci belajar.",
      // r25: tanpa tombol bantuan di cek level — bantuannya tidak
      // mengajarkan jawaban, jadi tidak boleh mengubah estimasi.
      tanpaBantuan: true,
      ...partial,
      id: `pl-${level}-${n}`,
    },
  };
}

export const PLACEMENT_QUESTIONS: PlacementQ[] = [
  pq("A1", "Kosakata", 1, {
    type: "vocab", instruction: "Cek level: apa arti kata ini?",
    prompt: "mother", answer: "ibu",
    options: ["ibu", "ayah", "saudara", "teman"], speakText: "mother", speakRate: 0.8,
  }),
  pq("A1", "Grammar", 2, {
    type: "grammar", instruction: "Cek level: pilih kata yang benar",
    prompt: "I ___ a student.", answer: "am",
    options: ["am", "is", "are", "be"],
  }),
  pq("A1", "Menyusun kalimat", 3, {
    type: "builder", instruction: "Cek level: susun kata menjadi kalimat",
    prompt: "Nama saya Andi", answer: "My name is Andi",
    words: ["is", "Andi", "My", "name"], speakText: "My name is Andi", speakRate: 0.8,
  }),
  pq("A2", "Grammar", 1, {
    type: "grammar", instruction: "Cek level: pilih kata yang benar",
    prompt: "Yesterday I ___ to the market.", answer: "went",
    options: ["went", "go", "goes", "going"],
  }),
  pq("A2", "Kosakata", 2, {
    type: "vocab", instruction: "Cek level: apa arti kata ini?",
    prompt: "expensive", answer: "mahal",
    options: ["mahal", "murah", "besar", "cepat"], speakText: "expensive", speakRate: 0.88,
  }),
  pq("A2", "Listening", 3, {
    type: "listening", instruction: "Cek level: dengarkan, lalu pilih artinya",
    prompt: "", sub: "Tekan tombol suara untuk mendengar",
    answer: "Saya akan pergi besok",
    options: ["Saya akan pergi besok", "Saya pergi kemarin", "Saya sedang pergi", "Saya tidak pergi"],
    speakText: "I will go tomorrow", speakRate: 0.88,
  }),
  pq("B1", "Grammar", 1, {
    type: "grammar", instruction: "Cek level: pilih kata yang benar",
    prompt: "I have lived here ___ 2020.", answer: "since",
    options: ["since", "for", "from", "until"],
  }),
  pq("B1", "Reading", 2, {
    type: "reading", instruction: "Cek level: baca teks ini, lalu jawab",
    prompt: "Why did Sari stay at home?",
    sub: "Sari wanted to visit her friend, but it rained heavily all afternoon, so she stayed at home and read a book instead.",
    answer: "Because it rained heavily",
    options: ["Because it rained heavily", "Because she was sick", "Because she had no friend", "Because she lost her book"],
    speakText: "Sari wanted to visit her friend, but it rained heavily all afternoon, so she stayed at home and read a book instead.",
    speakRate: 0.95,
  }),
  pq("B1", "Menyusun kalimat", 3, {
    type: "builder", instruction: "Cek level: susun kata menjadi kalimat",
    prompt: "Menurut saya belajar itu penting", answer: "In my opinion learning is important",
    words: ["learning", "opinion", "important", "In", "is", "my"],
    speakText: "In my opinion learning is important", speakRate: 0.95,
  }),
  pq("B2", "Grammar", 1, {
    type: "grammar", instruction: "Cek level: pilih kata yang benar",
    prompt: "If I ___ rich, I would travel the world.", answer: "were",
    options: ["were", "am", "will be", "was being"],
  }),
  pq("B2", "Kosakata", 2, {
    type: "vocab", instruction: "Cek level: apa arti kata ini?",
    prompt: "responsibility", answer: "tanggung jawab",
    options: ["tanggung jawab", "kesempatan", "pengalaman", "keputusan"],
    speakText: "responsibility", speakRate: 1,
  }),
  pq("B2", "Reading", 3, {
    type: "reading", instruction: "Cek level: baca teks ini, lalu jawab",
    prompt: "What is the writer's main point?",
    sub: "Although remote work offers flexibility, it can weaken team communication unless companies deliberately create regular moments for people to talk.",
    answer: "Remote work needs deliberate communication",
    options: [
      "Remote work needs deliberate communication",
      "Remote work should be banned",
      "Flexibility is not important",
      "Teams never need to talk",
    ],
    // r25: tombol "Dengarkan teks" wajib benar-benar berbunyi.
    speakText: "Although remote work offers flexibility, it can weaken team communication unless companies deliberately create regular moments for people to talk.",
    speakRate: 1,
  }),
  pq("C1", "Grammar", 1, {
    type: "grammar", instruction: "Cek level: pilih kata yang benar",
    prompt: "___ the bad weather, the event was a success.", answer: "Despite",
    options: ["Despite", "Although", "Because", "Unless"],
  }),
  pq("C1", "Kosakata", 2, {
    type: "vocab", instruction: "Cek level: apa arti ungkapan ini?",
    prompt: "a piece of cake", answer: "sangat mudah",
    options: ["sangat mudah", "sepotong kue", "sangat mahal", "tidak mungkin"],
    speakText: "a piece of cake", speakRate: 1,
  }),
  pq("C1", "Reading", 3, {
    type: "reading", instruction: "Cek level: baca teks ini, lalu jawab",
    prompt: "What does the writer imply?",
    sub: "The policy was praised for its ambition, yet its funding told a different story: without sustained investment, even the boldest plans quietly expire.",
    answer: "Ambition without funding fails",
    options: [
      "Ambition without funding fails",
      "The policy was fully funded",
      "Ambition is always enough",
      "Investment does not matter",
    ],
    speakText: "The policy was praised for its ambition, yet its funding told a different story: without sustained investment, even the boldest plans quietly expire.",
    speakRate: 1,
  }),
  pq("A2", "Speaking", 4, {
    type: "speaking", instruction: "Cek level (boleh dilewati): ucapkan kalimat ini",
    prompt: "Hello, my name is Andi and I am from Indonesia",
    sub: "Halo, nama saya Andi dan saya dari Indonesia",
    answer: "Hello my name is Andi and I am from Indonesia",
    speakText: "Hello, my name is Andi and I am from Indonesia", speakRate: 0.88,
  }),
];

/**
 * Soal cek level singkat (11 soal): A1 lengkap 3 soal karena di situlah
 * kebanyakan pemula berada, level di atasnya 2 soal terpilih. Soal
 * speaking tidak ikut agar pengguna baru tidak langsung diminta mikrofon.
 */
const PLACEMENT_SHORT_IDS = new Set([
  "pl-A1-1", "pl-A1-2", "pl-A1-3",
  "pl-A2-1", "pl-A2-3",
  "pl-B1-1", "pl-B1-2",
  "pl-B2-2", "pl-B2-3",
  "pl-C1-1", "pl-C1-2",
]);

const PLACEMENT_LIGHT_IDS = new Set([
  "pl-A1-1", "pl-A1-2", "pl-A1-3",
  "pl-A2-1", "pl-A2-3",
  "pl-B1-1", "pl-B1-2",
  "pl-B2-2",
]);

/**
 * Varian cek level mengikuti pengakuan pengguna di sambutan:
 * "sedikit" = 8 soal ringan (estimasi maksimal B1, tidak menghakimi),
 * "bisa" = 11 soal penuh sampai C1. Tanpa varian = 11 soal penuh
 * (cek level ulang dari Profil/Latihan).
 */
export function placementExercises(variant?: "sedikit" | "bisa"): Exercise[] {
  const ids = variant === "sedikit" ? PLACEMENT_LIGHT_IDS : PLACEMENT_SHORT_IDS;
  return PLACEMENT_QUESTIONS
    .filter((q) => ids.has(q.exercise.id))
    .map((q) => q.exercise);
}

/** Indeks pelajaran pertama satu level CEFR (titik lompat cek level). */
export function firstLessonIndexOfLevel(level: CefrLevel): number {
  const found = ALL_LESSONS.find((l) => l.unit.cefr === level);
  return found ? found.index : 0;
}

export type PlacementResult = {
  level: CefrLevel;
  score: number; // persen benar keseluruhan
  perLevel: { level: CefrLevel; correct: number; total: number }[];
};

/** Hitung estimasi level dari jawaban tes (percobaan pertama saja). */
export function scorePlacement(
  records: { exercise: Exercise; correct: boolean; skipped?: boolean; retry?: boolean }[],
): PlacementResult {
  const first = records.filter((r) => !r.retry);
  const byId = new Map(first.map((r) => [r.exercise.id, r]));
  // Hitung dari soal yang benar-benar dikerjakan (cek singkat 11 soal),
  // bukan seluruh bank soal, agar total per level jujur.
  const asked = PLACEMENT_QUESTIONS.filter(
    (q) => q.skill !== "Speaking" && byId.has(q.exercise.id),
  );
  const perLevel = CEFR_ORDER.map((level) => {
    const qs = asked.filter((q) => q.level === level);
    const correct = qs.filter((q) => byId.get(q.exercise.id)?.correct).length;
    return { level, correct, total: qs.length };
  });
  // Naik hanya bila level ini dan semua level bawahnya lulus:
  // minimal 2 benar dan minimal dua pertiga soal level itu.
  let estimate: CefrLevel = "A1";
  for (let i = 0; i < CEFR_ORDER.length; i++) {
    const row = perLevel[i];
    if (!row || row.total === 0 || row.correct < 2 || row.correct / row.total < 2 / 3) break;
    estimate = CEFR_ORDER[Math.min(i + 1, CEFR_ORDER.length - 1)] as CefrLevel;
  }
  const scored = first.filter((r) => !r.skipped);
  const score = scored.length > 0
    ? Math.round((scored.filter((r) => r.correct).length / scored.length) * 100)
    : 0;
  return { level: estimate, score, perLevel };
}

/** Pelajaran di bawah level hasil tes (untuk opsi melewati materi yang sudah dikuasai). */
export function lessonsBelowLevel(level: CefrLevel) {
  const idx = CEFR_ORDER.indexOf(level);
  return ALL_LESSONS.filter((l) => CEFR_ORDER.indexOf(l.unit.cefr as CefrLevel) < idx);
}

// ============================ ESTIMASI & DASHBOARD ============================

/**
 * Estimasi CEFR dari bukti belajar: unit yang benar-benar selesai dan
 * hasil placement test. Ini estimasi, bukan sertifikat.
 */
export function cefrEstimate(s: GameState): CefrLevel {
  // r77 temuan vision r76: Bicara masih A1 padahal jalur kursus
  // sudah A2. Akarnya estimasi menuntut SEMUA pelajaran
  // Perpustakaan level itu selesai (A1 = 87 pelajaran opsional),
  // padahal jalur kursus A1 hanya 20 pelajaran inti. Estimasi
  // sekarang mengikuti jalur kursus yang sama dengan Beranda:
  // level pelajaran inti berikutnya yang belum selesai (atau
  // level terakhir bila jalur tuntas).
  const nextCore = CORE_PATH.find((l) => !s.completed[l.id]);
  const fromProgress = (nextCore?.unit.cefr
    ?? CORE_PATH[CORE_PATH.length - 1]?.unit.cefr
    ?? "A1") as CefrLevel;
  const fromPlacement = s.placement?.level ?? "A1";
  return CEFR_ORDER.indexOf(fromPlacement) > CEFR_ORDER.indexOf(fromProgress)
    ? fromPlacement
    : fromProgress;
}

export type SkillStat = {
  id: string;
  label: string;
  right: number;
  total: number;
  pct: number | null; // null = belum cukup data
};

const SKILL_TYPES: { id: string; label: string; types: string[] }[] = [
  { id: "vocab", label: "Kosakata", types: ["vocab", "match", "translate", "typing"] },
  { id: "grammar", label: "Grammar", types: ["grammar", "fill", "builder"] },
  { id: "listening", label: "Listening", types: ["listening"] },
  { id: "speaking", label: "Speaking", types: ["speaking"] },
  { id: "reading", label: "Reading", types: ["reading"] },
  { id: "conversation", label: "Percakapan", types: ["conversation"] },
];

export function skillStats(s: GameState): SkillStat[] {
  return SKILL_TYPES.map((skill) => {
    let right = 0;
    let total = 0;
    for (const t of skill.types) {
      const w = s.weakness[t];
      if (w) {
        right += w.right;
        total += w.right + w.wrong;
      }
    }
    return {
      id: skill.id, label: skill.label, right, total,
      pct: total >= 3 ? Math.round((right / total) * 100) : null,
    };
  });
}

export type Mastery = {
  vocabMastered: number;
  vocabToReview: number;
  vocabDue: number;
  lessonsMastered: number;
  lessonsInProgress: number;
  weakestSkill: SkillStat | null;
  strongestSkill: SkillStat | null;
};

/** Bedakan materi yang pernah dikerjakan vs yang benar-benar dikuasai. */
export function mastery(s: GameState, now = Date.now()): Mastery {
  const mistakeKeys = new Set(s.mistakes.map((m) => m.key));
  const vocabMastered = s.vocabLearned.filter((w) => !mistakeKeys.has(w)).length;
  // SRS semua materi: yang terjadwal & yang jatuh tempo hari ini.
  // Bank kesalahan lama ikut dihitung bila belum termigrasi ke SRS.
  const srs = (s.srs ?? []).filter((m) => reviewItemUsable(m));
  const scheduledKeys = new Set(srs.map((m) => reviewPairKey(m.en, m.id)));
  // r63: satu angka antrean di semua layar — yang jatuh tempo dan
  // benar-benar akan ditampilkan sebagai soal review.
  const dueKeys = new Set(courseDueSrs(s, now).map((m) => reviewPairKey(m.en, m.id)));
  const completed = Object.values(s.completed);
  const skills = skillStats(s).filter((x) => x.pct !== null);
  const sorted = [...skills].sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));
  return {
    vocabMastered,
    vocabToReview: scheduledKeys.size,
    vocabDue: dueKeys.size,
    lessonsMastered: completed.filter((c) => c.best >= 80).length,
    lessonsInProgress: completed.filter((c) => c.best < 80).length,
    weakestSkill: sorted[0] ?? null,
    strongestSkill: sorted[sorted.length - 1] ?? null,
  };
}

/** Rekomendasi latihan adaptif: review jatuh tempo dulu, lalu skill terlemah. */
export function adaptiveRecommendation(s: GameState): { practiceId: string; reason: string } {
  const m = mastery(s);
  if (m.vocabDue > 0) {
    return {
      practiceId: "review",
      reason: `Total antrean review ${m.vocabDue} materi jatuh tempo, dikerjakan satu blok ${Math.min(8, m.vocabDue)} soal. Mengulang tepat waktu membuat ingatan jauh lebih kuat.`,
    };
  }
  const weak = m.weakestSkill;
  if (weak && (weak.pct ?? 100) < 75) {
    const map: Record<string, string> = {
      listening: "listening", speaking: "speaking", reading: "reading",
      conversation: "conversation", grammar: "quick", vocab: "quick",
    };
    return {
      practiceId: map[weak.id] ?? "quick",
      reason: `Kemampuan ${weak.label} kamu ${weak.pct}% (${weak.right}/${weak.total} benar). Latihan terarah di sini memberi kemajuan tercepat.`,
    };
  }
  return {
    practiceId: "quick",
    reason: "Semua kemampuanmu seimbang. Latihan campuran menjaga semuanya tetap tajam.",
  };
}

// ============================ SKENARIO SPEAKING ============================

export type SpeakingScenario = {
  id: string;
  title: string;
  desc: string;
  cefr: CefrLevel;
  lines: { en: string; id: string }[];
};

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: "intro", title: "Perkenalan Diri", cefr: "A1",
    desc: "Bilang nama, asal, dan pekerjaanmu dengan percaya diri.",
    lines: [
      { en: "Hello, my name is Andi", id: "Halo, nama saya Andi" },
      { en: "I am from Indonesia", id: "Saya dari Indonesia" },
      { en: "I am learning English every day", id: "Saya belajar bahasa Inggris setiap hari" },
      { en: "Nice to meet you", id: "Senang bertemu kamu" },
    ],
  },
  {
    id: "daily", title: "Obrolan Sehari-hari", cefr: "A1",
    desc: "Sapaan dan obrolan ringan dengan teman.",
    lines: [
      { en: "Good morning, how are you today", id: "Selamat pagi, apa kabarmu hari ini" },
      { en: "I am fine, thank you", id: "Saya baik, terima kasih" },
      { en: "What are you doing today", id: "Kamu sedang apa hari ini" },
      { en: "See you tomorrow", id: "Sampai jumpa besok" },
    ],
  },
  {
    id: "food", title: "Pesan Makanan", cefr: "A1",
    desc: "Memesan makanan dan minuman dengan sopan di warung atau kafe.",
    lines: [
      { en: "Excuse me, I would like fried rice please", id: "Permisi, saya mau nasi goreng" },
      { en: "Can I have a glass of water", id: "Boleh minta segelas air" },
      { en: "How much is it", id: "Berapa harganya" },
      { en: "Thank you, it is delicious", id: "Terima kasih, ini enak" },
    ],
  },
  {
    id: "shopping", title: "Belanja", cefr: "A2",
    desc: "Bertanya harga, ukuran, dan memilih barang.",
    lines: [
      { en: "Excuse me, how much is this shirt", id: "Permisi, berapa harga baju ini" },
      { en: "Do you have a smaller size", id: "Ada ukuran yang lebih kecil" },
      { en: "It is too expensive for me", id: "Ini terlalu mahal untuk saya" },
      { en: "I will take this one, thank you", id: "Saya ambil yang ini, terima kasih" },
    ],
  },
  {
    id: "directions", title: "Tanya Arah", cefr: "A2",
    desc: "Bertanya jalan dan memahami petunjuk arah.",
    lines: [
      { en: "Excuse me, where is the station", id: "Permisi, di mana stasiunnya" },
      { en: "Is it far from here", id: "Apakah jauh dari sini" },
      { en: "Turn left or turn right", id: "Belok kiri atau belok kanan" },
      { en: "Thank you very much for your help", id: "Terima kasih banyak atas bantuannya" },
    ],
  },
  {
    id: "family", title: "Bercerita tentang Keluarga", cefr: "A2",
    desc: "Memperkenalkan keluarga dan kegiatan mereka.",
    lines: [
      { en: "I live with my family in a small village", id: "Saya tinggal bersama keluarga di desa kecil" },
      { en: "My father is a farmer and my mother is a teacher", id: "Ayah saya petani dan ibu saya guru" },
      { en: "I have one brother and one sister", id: "Saya punya satu saudara laki-laki dan satu saudara perempuan" },
      { en: "We eat dinner together every night", id: "Kami makan malam bersama setiap malam" },
    ],
  },
  {
    id: "work", title: "Bercerita tentang Pekerjaan", cefr: "B1",
    desc: "Menjelaskan pekerjaan dan tanggung jawabmu.",
    lines: [
      { en: "I work as a farmer in my village", id: "Saya bekerja sebagai petani di desa saya" },
      { en: "My job is hard but I enjoy it", id: "Pekerjaan saya berat tapi saya menikmatinya" },
      { en: "I usually start work early in the morning", id: "Saya biasanya mulai bekerja pagi-pagi" },
      { en: "I want to learn new skills for my future", id: "Saya ingin belajar keterampilan baru untuk masa depan" },
    ],
  },
  {
    id: "opinion", title: "Menyampaikan Pendapat", cefr: "B1",
    desc: "Memberi pendapat beserta alasannya.",
    lines: [
      { en: "In my opinion, learning English is very important", id: "Menurut saya, belajar bahasa Inggris sangat penting" },
      { en: "I think practice is more important than talent", id: "Saya pikir latihan lebih penting daripada bakat" },
      { en: "However, it also takes time and patience", id: "Namun, itu juga butuh waktu dan kesabaran" },
      { en: "That is why I study a little every day", id: "Itulah sebabnya saya belajar sedikit setiap hari" },
    ],
  },
  {
    id: "interview", title: "Wawancara Kerja", cefr: "B2",
    desc: "Menjawab pertanyaan wawancara dengan tenang dan jelas.",
    lines: [
      { en: "Thank you for giving me this opportunity", id: "Terima kasih sudah memberi saya kesempatan ini" },
      { en: "I have experience working with a team", id: "Saya punya pengalaman bekerja dalam tim" },
      { en: "My strength is that I learn quickly", id: "Kekuatan saya adalah saya cepat belajar" },
      { en: "I would love to grow with this company", id: "Saya ingin berkembang bersama perusahaan ini" },
    ],
  },
  {
    id: "free", title: "Percakapan Bebas", cefr: "B1",
    desc: "Kalimat pembuka untuk ngobrol bebas. Lanjutkan dengan AI Tutor Qori.",
    lines: [
      { en: "Can we talk about your hobbies", id: "Bisakah kita bicara tentang hobimu" },
      { en: "What did you do last weekend", id: "Apa yang kamu lakukan akhir pekan lalu" },
      { en: "That sounds interesting, tell me more", id: "Kedengarannya menarik, ceritakan lagi" },
      { en: "I agree with you, but I also think differently", id: "Saya setuju denganmu, tapi saya juga berpikir berbeda" },
    ],
  },
];

/** Teman bicara tiap skenario speaking (sama dengan kartu skenarionya). */
export function scenarioSpeaker(scenarioId: string): SpeakerId {
  if (scenarioId === "food" || scenarioId === "shopping") return "seller";
  if (scenarioId === "directions") return "tourist";
  if (scenarioId === "work" || scenarioId === "opinion" || scenarioId === "interview") return "teacher";
  return "friend";
}

export function scenarioExercises(scenario: SpeakingScenario): Exercise[] {
  return scenario.lines.map((line, i) => ({
    speaker: scenarioSpeaker(scenario.id),
    id: `sc-${scenario.id}-${i}`,
    type: "speaking" as const,
    instruction: `${scenario.title}: ucapkan kalimat ini`,
    ajar: "Ketuk \"Dengarkan contoh\", tirukan, lalu ketuk mikrofon. Kalimat + artinya ada di bawah.",
    prompt: line.en,
    sub: line.id,
    answer: line.en,
    speakText: line.en,
    speakRate: scenario.cefr === "A1" ? 0.8 : scenario.cefr === "A2" ? 0.88 : 0.95,
    explain: `"${line.en}" artinya "${line.id}". Skor dari kata yang dikenali mikrofon, bukan penilaian fonetik.`,
    mistakeEn: line.en,
    mistakeId: line.id,
  }));
}

// ============================ RENCANA BELAJAR HARIAN ============================

export type PlanStep = {
  id: string;
  label: string;
  minutes: number;
  /** Aksi yang dibuka langkah ini: practiceId, "lesson", atau "tutor". */
  action: string;
};

export function planSteps(minutes: number): PlanStep[] {
  if (minutes <= 10) {
    return [
      { id: "review", label: "Review kosakata", minutes: 3, action: "review" },
      { id: "lesson", label: "Materi baru", minutes: 4, action: "lesson" },
      { id: "speaking", label: "Speaking", minutes: 3, action: "speaking" },
    ];
  }
  if (minutes >= 45) {
    return [
      { id: "review", label: "Review kosakata", minutes: 10, action: "review" },
      { id: "lesson", label: "Grammar / materi baru", minutes: 10, action: "lesson" },
      { id: "listening", label: "Listening", minutes: 5, action: "listening" },
      { id: "speaking", label: "Speaking dengan Qori", minutes: 15, action: "tutor" },
      { id: "mixed", label: "Latihan campuran", minutes: 5, action: "quick" },
    ];
  }
  return [
    { id: "review", label: "Review kosakata", minutes: 5, action: "review" },
    { id: "lesson", label: "Grammar / materi baru", minutes: 5, action: "lesson" },
    { id: "listening", label: "Listening", minutes: 5, action: "listening" },
    { id: "speaking", label: "Speaking dengan Qori", minutes: 10, action: "tutor" },
    { id: "mixed", label: "Latihan campuran", minutes: 5, action: "quick" },
  ];
}

// ============================ MODE AI TUTOR ============================

export const TUTOR_MODES = [
  { id: "beginner", label: "Pemula", desc: "Kalimat sangat pendek, banyak bantuan bahasa Indonesia." },
  { id: "conversation", label: "Percakapan", desc: "Ngobrol santai seperti teman, koreksi seperlunya." },
  { id: "grammar", label: "Grammar Coach", desc: "Fokus pola grammar dan kenapa kalimatmu salah/benar." },
  { id: "vocab", label: "Vocabulary Coach", desc: "Kata baru sesuai levelmu, dipakai dalam kalimat." },
  { id: "speaking", label: "Speaking Practice", desc: "Qori memberi kalimat untuk kamu ucapkan dan ulangi." },
  { id: "free", label: "Free Talk", desc: "Topik bebas, tantangan sedikit lebih tinggi." },
  { id: "public", label: "Public Speaking", desc: "Qori melatihmu bicara di depan umum: topik, struktur, feedback." },
  { id: "debate", label: "Debate", desc: "Pendapat dan argumen: setuju, membantah sopan, memberi alasan." },
  { id: "story", label: "Storytelling", desc: "Bercerita runtut dengan kata penghubung dan verb lampau." },
] as const;

export type TutorModeId = (typeof TUTOR_MODES)[number]["id"];

/** Ringkasan konteks belajar untuk Qori (tanpa data pribadi selain nama panggilan). */
export function tutorContext(s: GameState): string {
  const done = ALL_LESSONS.filter((l) => s.completed[l.id]);
  const recent = done.slice(-3).map((l) => l.title).join(", ");
  const m = mastery(s);
  const weak = m.weakestSkill;
  const frequent = [...s.mistakes].sort((a, b) => b.count - a.count).slice(0, 3)
    .map((x) => x.en).join("; ");
  const ulang = srsFocusWords(s, 6);
  return [
    `Estimasi level CEFR: ${cefrEstimate(s)}.`,
    `Pelajaran selesai: ${done.length} dari ${ALL_LESSONS.length}${recent ? `, terakhir: ${recent}` : ""}.`,
    `Kosakata dipelajari: ${s.vocabLearned.length}.`,
    weak ? `Kemampuan terlemah: ${weak.label} (${weak.pct}%).` : "",
    frequent ? `Materi yang sering salah: ${frequent}.` : "",
    ulang.length > 0
      ? `Kata ulangan: ${ulang.join(", ")}. Pakai 2-3 kata itu secara alami dalam percakapan/latihan kalimat, jangan beri daftar hafalan.`
      : "",
  ].filter(Boolean).join(" ").slice(0, 600);
}
