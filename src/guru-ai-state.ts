// Model murid khusus MVP Guru AI satu unit A1 "Di Warung".
// Berkas ini sengaja kecil dan tanpa materi besar: ia ikut state
// utama agar progres lama tetap terbaca, sedangkan layar dan
// rubrik sesi dimuat lazy dari GuruAiWarung.tsx/guru-ai.ts.

export type GuruAiStep =
  | "intro"
  | "diagnosis"
  | "teach"
  | "explain"
  | "practice-can"
  | "practice-order"
  | "reason"
  | "simulation-order"
  | "simulation-price"
  | "real-practice"
  | "summary"
  | "review-intro"
  | "review-order"
  | "review-can"
  | "review-price"
  | "review-summary";

export type GuruAiConceptId = "pesan-sopan" | "can-verb-dasar" | "tanya-harga";

export type GuruAiEvidence =
  | "belum"
  | "diajarkan"
  | "dibantu"
  | "mandiri"
  | "ingat-jeda"
  | "transfer";

export type GuruAiClassification =
  | "belum-dinilai"
  | "belum-paham"
  | "paham-tapi-salah"
  | "mungkin-menebak"
  | "bukti-sementara";

export type GuruAiVerdict = "correct" | "near" | "wrong" | "skipped";

export type GuruAiAnswer = {
  stage: string;
  concept: GuruAiConceptId;
  answer: string;
  verdict: GuruAiVerdict;
  classification: GuruAiClassification;
  misconception: string;
  hintsUsed: number;
  attempts: number;
  at: number;
};

export type GuruAiConceptState = {
  evidence: GuruAiEvidence;
  classification: GuruAiClassification;
  weak: string;
  independentCorrect: number;
  assistedCorrect: number;
  wrong: number;
  skipped: number;
};

export type GuruAiFeedback = {
  stage: string;
  verdict: GuruAiVerdict;
  classification: GuruAiClassification;
  title: string;
  explanation: string;
  correction: string;
  correctionId: string;
  misconception: string;
  canContinue: boolean;
  aiText: string;
  aiQuestion: string;
  aiVia: "ai" | "lokal" | "";
};

export type GuruAiProgress = {
  version: 1;
  status: "belum" | "berjalan" | "selesai" | "ulangan-selesai";
  step: GuruAiStep;
  diagnosisIndex: number;
  draft: string;
  selected: string;
  hintLevel: number;
  attempts: number;
  feedback: GuruAiFeedback | null;
  answers: GuruAiAnswer[];
  concepts: Record<GuruAiConceptId, GuruAiConceptState>;
  misconceptions: string[];
  taughtAt: number | null;
  completedAt: number | null;
  reviewDueAt: number | null;
  reviewCompletedAt: number | null;
  realPractice: "belum" | "sudah" | "dilewati" | "nanti";
  recommendation: string;
  aiMode: "ai" | "lokal";
  sessionCount: number;
  reviewCount: number;
  updatedAt: number;
};

export const GURU_AI_CONCEPTS: {
  id: GuruAiConceptId;
  label: string;
  target: string;
}[] = [
  {
    id: "pesan-sopan",
    label: "Memesan dengan sopan",
    target: "Can I have … , please? / I would like … , please.",
  },
  {
    id: "can-verb-dasar",
    label: "Sesudah can, pakai have",
    target: "Can I have …? Bukan can has.",
  },
  {
    id: "tanya-harga",
    label: "Bertanya harga",
    target: "How much is it?",
  },
];

const STEPS: GuruAiStep[] = [
  "intro", "diagnosis", "teach", "explain", "practice-can",
  "practice-order", "reason", "simulation-order", "simulation-price",
  "real-practice", "summary", "review-intro", "review-order",
  "review-can", "review-price", "review-summary",
];
const CONCEPT_IDS: GuruAiConceptId[] = [
  "pesan-sopan", "can-verb-dasar", "tanya-harga",
];
const EVIDENCE: GuruAiEvidence[] = [
  "belum", "diajarkan", "dibantu", "mandiri", "ingat-jeda", "transfer",
];
const CLASSIFICATIONS: GuruAiClassification[] = [
  "belum-dinilai", "belum-paham", "paham-tapi-salah",
  "mungkin-menebak", "bukti-sementara",
];
const VERDICTS: GuruAiVerdict[] = ["correct", "near", "wrong", "skipped"];

function emptyConcept(): GuruAiConceptState {
  return {
    evidence: "belum",
    classification: "belum-dinilai",
    weak: "",
    independentCorrect: 0,
    assistedCorrect: 0,
    wrong: 0,
    skipped: 0,
  };
}

export function defaultGuruAiProgress(): GuruAiProgress {
  return {
    version: 1,
    status: "belum",
    step: "intro",
    diagnosisIndex: 0,
    draft: "",
    selected: "",
    hintLevel: 0,
    attempts: 0,
    feedback: null,
    answers: [],
    concepts: {
      "pesan-sopan": emptyConcept(),
      "can-verb-dasar": emptyConcept(),
      "tanya-harga": emptyConcept(),
    },
    misconceptions: [],
    taughtAt: null,
    completedAt: null,
    reviewDueAt: null,
    reviewCompletedAt: null,
    realPractice: "belum",
    recommendation: "",
    aiMode: "ai",
    sessionCount: 0,
    reviewCount: 0,
    updatedAt: 0,
  };
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
const asString = (value: unknown, max = 300): string =>
  typeof value === "string" ? value.slice(0, max) : "";
const asInt = (value: unknown, min: number, max: number, fallback = 0): number => {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n)
    ? Math.min(max, Math.max(min, Math.floor(n)))
    : fallback;
};
const asTime = (value: unknown): number | null => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(Date.now() + 400 * 86400000, Math.floor(n));
};
const oneOf = <T extends string>(value: unknown, allowed: T[], fallback: T): T =>
  typeof value === "string" && allowed.includes(value as T)
    ? value as T
    : fallback;

/** State lama/rusak tidak boleh merusak progres utama. */
export function normalizeGuruAiProgress(raw: unknown): GuruAiProgress {
  const base = defaultGuruAiProgress();
  const r = asRecord(raw);
  if (Object.keys(r).length === 0) return base;

  const conceptsRaw = asRecord(r.concepts);
  const concepts = { ...base.concepts };
  for (const id of CONCEPT_IDS) {
    const c = asRecord(conceptsRaw[id]);
    concepts[id] = {
      evidence: oneOf(c.evidence, EVIDENCE, "belum"),
      classification: oneOf(c.classification, CLASSIFICATIONS, "belum-dinilai"),
      weak: asString(c.weak, 240),
      independentCorrect: asInt(c.independentCorrect, 0, 1000),
      assistedCorrect: asInt(c.assistedCorrect, 0, 1000),
      wrong: asInt(c.wrong, 0, 1000),
      skipped: asInt(c.skipped, 0, 1000),
    };
  }

  const answers = (Array.isArray(r.answers) ? r.answers : [])
    .map((value): GuruAiAnswer | null => {
      const a = asRecord(value);
      const stage = asString(a.stage, 60);
      if (!stage) return null;
      return {
        stage,
        concept: oneOf(a.concept, CONCEPT_IDS, "pesan-sopan"),
        answer: asString(a.answer, 240),
        verdict: oneOf(a.verdict, VERDICTS, "wrong"),
        classification: oneOf(a.classification, CLASSIFICATIONS, "belum-dinilai"),
        misconception: asString(a.misconception, 240),
        hintsUsed: asInt(a.hintsUsed, 0, 4),
        attempts: asInt(a.attempts, 1, 20, 1),
        at: asInt(a.at, 0, Date.now() + 400 * 86400000),
      };
    })
    .filter((a): a is GuruAiAnswer => a !== null)
    .slice(-60);

  const feedbackRaw = asRecord(r.feedback);
  const feedback: GuruAiFeedback | null = asString(feedbackRaw.stage, 60)
    ? {
        stage: asString(feedbackRaw.stage, 60),
        verdict: oneOf(feedbackRaw.verdict, VERDICTS, "wrong"),
        classification: oneOf(
          feedbackRaw.classification, CLASSIFICATIONS, "belum-dinilai"),
        title: asString(feedbackRaw.title, 160),
        explanation: asString(feedbackRaw.explanation, 600),
        correction: asString(feedbackRaw.correction, 240),
        correctionId: asString(feedbackRaw.correctionId, 240),
        misconception: asString(feedbackRaw.misconception, 240),
        canContinue: feedbackRaw.canContinue === true,
        aiText: asString(feedbackRaw.aiText, 600),
        aiQuestion: asString(feedbackRaw.aiQuestion, 300),
        aiVia: feedbackRaw.aiVia === "ai" || feedbackRaw.aiVia === "lokal"
          ? feedbackRaw.aiVia
          : "",
      }
    : null;

  return {
    version: 1,
    status: oneOf(
      r.status,
      ["belum", "berjalan", "selesai", "ulangan-selesai"] as const,
      "belum",
    ),
    step: oneOf(r.step, STEPS, "intro"),
    diagnosisIndex: asInt(r.diagnosisIndex, 0, 2),
    draft: asString(r.draft, 240),
    selected: asString(r.selected, 240),
    hintLevel: asInt(r.hintLevel, 0, 4),
    attempts: asInt(r.attempts, 0, 20),
    feedback,
    answers,
    concepts,
    misconceptions: [...new Set(
      (Array.isArray(r.misconceptions) ? r.misconceptions : [])
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
        .map((v) => v.slice(0, 240)),
    )].slice(-12),
    taughtAt: asTime(r.taughtAt),
    completedAt: asTime(r.completedAt),
    reviewDueAt: asTime(r.reviewDueAt),
    reviewCompletedAt: asTime(r.reviewCompletedAt),
    realPractice: oneOf(
      r.realPractice,
      ["belum", "sudah", "dilewati", "nanti"] as const,
      "belum",
    ),
    recommendation: asString(r.recommendation, 400),
    aiMode: r.aiMode === "lokal" ? "lokal" : "ai",
    sessionCount: asInt(r.sessionCount, 0, 1000),
    reviewCount: asInt(r.reviewCount, 0, 1000),
    updatedAt: asInt(r.updatedAt, 0, Date.now() + 400 * 86400000),
  };
}

export function guruAiReviewDue(
  progress: GuruAiProgress, now = Date.now(),
): boolean {
  return progress.status === "selesai"
    && progress.reviewDueAt !== null
    && progress.reviewDueAt <= now;
}

export function guruAiEntryLabel(
  progress: GuruAiProgress, now = Date.now(),
): { title: string; desc: string; badge: string } {
  if (guruAiReviewDue(progress, now)) {
    return {
      title: "Guru AI: Ulangan Di Warung",
      desc: "Ingatan tertunda jatuh tempo. Tiga soal dari materi yang sudah diajarkan Qori.",
      badge: "Jatuh tempo",
    };
  }
  if (progress.status === "berjalan") {
    return {
      title: "Guru AI: Lanjutkan Di Warung",
      desc: "Sesi Qori tersimpan di langkah terakhirmu. Diagnosis, petunjuk, dan kelemahanmu diingat.",
      badge: "Lanjutkan",
    };
  }
  if (progress.status === "selesai" && progress.reviewDueAt) {
    return {
      title: "Guru AI: Di Warung",
      desc: `Sesi selesai. Ulangan ingatan dijadwalkan ${formatGuruAiDue(progress.reviewDueAt)}.`,
      badge: "Terjadwal",
    };
  }
  if (progress.status === "ulangan-selesai") {
    return {
      title: "Guru AI: Di Warung",
      desc: progress.recommendation
        || "Ulangan tertunda sudah dikerjakan. Boleh mengulang sesi tanpa farming penghargaan.",
      badge: "Selesai",
    };
  }
  return {
    title: "Guru AI: Di Warung",
    desc: "Qori mendiagnosis, mengajar satu pola, memberi petunjuk bertahap, lalu menjadwalkan ulangan besok.",
    badge: "A1 · ±7 menit",
  };
}

export function formatGuruAiDue(timestamp: number): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp)) + " WIB";
}

export function guruAiEvidenceLabel(evidence: GuruAiEvidence): string {
  return {
    belum: "Belum bisa",
    diajarkan: "Pernah diajarkan",
    dibantu: "Bisa dengan bantuan",
    mandiri: "Bisa mandiri hari ini",
    "ingat-jeda": "Ingat setelah jeda",
    transfer: "Bisa di situasi baru",
  }[evidence];
}

export function guruAiClassificationLabel(
  classification: GuruAiClassification,
): string {
  return {
    "belum-dinilai": "Belum dinilai",
    "belum-paham": "Belum bisa",
    "paham-tapi-salah": "Hampir bisa",
    "mungkin-menebak": "Benar, tapi belum yakin paham",
    "bukti-sementara": "Sudah bisa hari ini",
  }[classification];
}
