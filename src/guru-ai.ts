// Rubrik lokal MVP Guru AI "Di Warung" (unit A1 Makanan & Minuman,
// pelajaran Di Warung). Rubrik ini otoritas benar/salah: AI boleh
// mempersonalisasi penjelasan dan pertanyaan Sokratik, tetapi tidak
// boleh membalikkan verdict atau mengklaim penguasaan dari satu soal.

import {
  GURU_AI_CONCEPTS,
  type GuruAiAnswer,
  type GuruAiClassification,
  type GuruAiConceptId,
  type GuruAiEvidence,
  type GuruAiProgress,
  type GuruAiVerdict,
} from "./guru-ai-state";

export type GuruAiPromptId =
  | "diagnosis-order"
  | "diagnosis-can"
  | "diagnosis-price"
  | "explain-water"
  | "practice-can"
  | "practice-bread"
  | "reason-can"
  | "simulation-fried-rice"
  | "simulation-price"
  | "review-tea"
  | "review-can"
  | "review-price";

export type GuruAiEvaluation = {
  verdict: GuruAiVerdict;
  classification: GuruAiClassification;
  concept: GuruAiConceptId;
  title: string;
  explanation: string;
  /** Acuan bahasa Inggris. Wajib selalu tampil berpasangan dengan
   * correctionId (bahasa Indonesia) — keluhan pengguna 2027-01-02:
   * acuan Inggris saja tidak bisa dimengerti pemula nol. */
  correction: string;
  correctionId: string;
  misconception: string;
};

/** Pasangan Indonesia untuk setiap acuan Inggris sesi ini, termasuk
 * acuan lama yang tersimpan di progres sebelum r102. */
const CORRECTION_ID: Record<string, string> = {
  "I would like fried rice, please.": "Saya mau nasi goreng.",
  "Can I have fried rice, please?": "Boleh saya minta nasi goreng?",
  "Can I have a glass of water, please?": "Boleh saya minta segelas air?",
  "Can I have a glass of water?": "Boleh saya minta segelas air?",
  "Can I have tea, please?": "Boleh saya minta teh?",
  "Can I have bread, please?": "Boleh saya minta roti?",
  "I would like bread, please.": "Saya mau roti.",
  "I would like tea, please.": "Saya mau teh.",
  "How much is it?": "Berapa harganya?",
  "I would like a glass of water, please.": "Saya mau segelas air.",
  "have": "have = minta/dapat. Sesudah can, pakai have.",
  "Berapa harganya?": "How much is it?",
};

export function guruAiCorrectionId(correctionEn: string): string {
  return CORRECTION_ID[correctionEn.trim()] ?? "";
}

export const GURU_AI_DIAGNOSIS = [
  {
    id: "diagnosis-order" as const,
    concept: "pesan-sopan" as const,
    speaker: "seller" as const,
    line: "Hello! What would you like?",
    lineId: "Halo! Kamu mau pesan apa?",
    question: "Kamu di warung Bu Sari dan mau nasi goreng. Jawaban mana yang tepat?",
    // r100: jawaban benar tidak selalu pilihan A (dulu diagnosis
    // 1-3 + alasan semuanya A, kunci ketebak dari posisi saja).
    options: [
      "I am hungry and tired today.",
      "I would like fried rice, please.",
      "I like coffee every morning at home.",
      "Thank you very much, see you tomorrow.",
    ],
    answer: "I would like fried rice, please.",
    why: "Bu Sari tanya pesananmu, jadi sebut makanan yang kamu mau.",
    misconception: "Menjawab pertanyaan pesanan dengan keadaan/kebiasaan, bukan pesanan yang diminta.",
  },
  {
    id: "diagnosis-can" as const,
    concept: "can-verb-dasar" as const,
    speaker: "qori" as const,
    line: "Can I ___ a glass of water?",
    lineId: "Boleh saya minta segelas air?",
    question: "Masih di warung yang sama, sekarang kamu minta minum. Kata apa yang tepat untuk garis kosong itu?",
    options: ["has", "having", "have", "to have"],
    answer: "have",
    why: "Sesudah can, pakai have. Bukan has.",
    misconception: "Sesudah can masih memakai has/having/to have.",
  },
  {
    id: "diagnosis-price" as const,
    concept: "tanya-harga" as const,
    speaker: "qori" as const,
    line: "How much is it?",
    lineId: "",
    question: "Pesananmu sudah siap dan kamu mau tahu harganya. Apa arti kalimat itu?",
    options: [
      "Kamu mau pesan apa?",
      "Di mana warungnya?",
      "Apakah ini enak?",
      "Berapa harganya?",
    ],
    answer: "Berapa harganya?",
    why: "Kalimat itu untuk menanyakan harga.",
    misconception: "Fungsi “How much is it?” tertukar dengan pertanyaan pesanan/tempat/rasa.",
  },
];

export const GURU_AI_REASON = {
  id: "reason-can" as const,
  question: "Tadi kamu minta air: “Can I have a glass of water, please?” Kenapa have, bukan has?",
  options: [
    "Karena has artinya punya, jadi harus pakai has.",
    "Karena sesudah can, kata yang dipakai adalah have.",
    "Karena please di akhir mengubah has menjadi have.",
    "Karena please artinya tolong, jadi katanya berubah.",
  ],
  answer: "Karena sesudah can, kata yang dipakai adalah have.",
  why: "Ingat saja: sesudah can, pakai have.",
  misconception: "Belum ingat: sesudah can pakai have, bukan has.",
};

const norm = (value: string): string => value
  .toLowerCase()
  .replace(/[‘’]/g, "'")
  .replace(/[.,!?;:"()]/g, " ")
  .replace(/\bi'd like\b/g, "i would like")
  .replace(/\bthat's\b/g, "that is")
  .replace(/\s+/g, " ")
  .trim();

function orderEvaluation(
  answer: string,
  itemPatterns: string[],
  correction: string,
  itemLabel: string,
  itemEn: string,
): GuruAiEvaluation {
  const a = norm(answer);
  // r103: acuan mengikuti cara kalimat murid sendiri. Jawaban
  // "can I have fried rice please" acuannya kalimat itu juga yang
  // dirapikan, bukan diganti pola I would like yang membuat pemula
  // nol mengira jawabannya salah. Pasangan Indonesianya ikut pola.
  const chosen = /^i would like\b/.test(a)
    ? `I would like ${itemEn}, please.`
    : /^(can|could) i\b/.test(a)
      ? `Can I have ${itemEn}, please?`
      : correction;
  const item = itemPatterns.some((pattern) => a.includes(pattern));
  const politePattern = /^(can|could) i have .+/.test(a)
    || /^i would like .+/.test(a)
    || /^i would like to have .+/.test(a);
  const hasPlease = /\bplease\b/.test(a);

  if (politePattern && item && hasPlease) {
    return {
      verdict: "correct",
      classification: "bukti-sementara",
      concept: "pesan-sopan",
      title: "Betul, sopan",
      explanation: `Kalimatmu sudah benar untuk memesan ${itemLabel}.`,
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "",
    };
  }
  if (politePattern && item && !hasPlease) {
    return {
      verdict: "near",
      classification: "paham-tapi-salah",
      concept: "pesan-sopan",
      title: "Hampir betul",
      explanation: "Tinggal tambah please di akhir, biar sopan.",
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "Pola pesanan benar, tetapi please penanda sopan belum dipakai.",
    };
  }
  if (/^i want .+/.test(a) && item) {
    return {
      verdict: "near",
      classification: "paham-tapi-salah",
      concept: "pesan-sopan",
      title: "Maksudnya sampai, kurang sopan",
      explanation: "“I want” terdengar memerintah. Pakai cara sopan di acuan bawah ini.",
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "Memakai I want untuk memesan; bentuk sopannya belum dipilih.",
    };
  }
  if (/\bcan i has\b|\bcould i has\b/.test(a)) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Sesudah can, pakai have",
      explanation: "Kamu menulis has. Sesudah can, kata yang dipakai adalah have.",
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "Menulis can has; sesudah can harus have.",
    };
  }
  if (/\bi would likes\b|\bi am would like\b/.test(a)) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "pesan-sopan",
      title: "Hampir betul",
      explanation: "Tulis persis “I would like …”. Tidak pakai am, like tidak ditambah s.",
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "Menambah am/-s pada pola I would like.",
    };
  }
  if (a.includes("how much")) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "pesan-sopan",
      title: "Itu pertanyaan harga",
      explanation: `Itu kalimat tanya harga. Sekarang pesan ${itemLabel} dulu, harga belakangan.`,
      correction: chosen,
      correctionId: guruAiCorrectionId(chosen),
      misconception: "Fungsi memesan tertukar dengan fungsi menanyakan harga.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "pesan-sopan",
    title: "Belum tepat",
    explanation: `Mulai dengan “Can I have …” atau “I would like …”, sebut ${itemLabel}, akhiri please.`,
    correction,
    correctionId: guruAiCorrectionId(correction),
    misconception: "Belum memakai pola Can I have/I would like untuk memesan.",
  };
}

function canEvaluation(answer: string, correction: string): GuruAiEvaluation {
  const a = norm(answer);
  if (a === "have" || a === correction.toLowerCase().replace(/[?.,]/g, "")) {
    return {
      verdict: "correct",
      classification: "bukti-sementara",
      concept: "can-verb-dasar",
      title: "Betul: can have",
      explanation: "Sesudah can, pakai have.",
      correction,
      correctionId: guruAiCorrectionId(correction),
      misconception: "",
    };
  }
  if (a === "has" || a.includes("can i has")) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Sesudah can, pakai have",
      explanation: "Kamu menulis has. Sesudah can, kata yang dipakai adalah have.",
      correction,
      correctionId: guruAiCorrectionId(correction),
      misconception: "Memakai has sesudah can.",
    };
  }
  if (a === "having" || a === "to have") {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Can langsung diikuti have",
      explanation: `Sesudah can langsung have, tanpa to dan tanpa -ing. Kamu menulis “${answer.trim()}”.`,
      correction,
      correctionId: guruAiCorrectionId(correction),
      misconception: "Memakai having/to have sesudah can.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "can-verb-dasar",
    title: "Kata yang dicari: have",
    explanation: "Sesudah can, pakai have.",
    correction,
    correctionId: guruAiCorrectionId(correction),
    misconception: "Belum ingat: sesudah can pakai have.",
  };
}

function priceEvaluation(answer: string): GuruAiEvaluation {
  const a = norm(answer);
  // r103: harga benda yang sedang dibicarakan juga benar, mis.
  // ulangan teh "How much is the tea?" dan simulasi "How much is
  // the fried rice?" — dulu ditolak padahal nyambung ceritanya.
  const correct = /^how much$/.test(a)
    || /^how much is (it|this|that|the .+|a .+)$/.test(a)
    || a === "how much does it cost"
    || /^what is the price( of .+)?$/.test(a);
  if (correct) {
    return {
      verdict: "correct",
      classification: "bukti-sementara",
      concept: "tanya-harga",
      title: "Betul",
      explanation: "Itu cara menanyakan harga.",
      correction: "How much is it?",
      correctionId: "Berapa harganya?",
      misconception: "",
    };
  }
  if (a.includes("how many")) {
    return {
      verdict: "wrong",
      classification: "paham-tapi-salah",
      concept: "tanya-harga",
      title: "Harga memakai how much",
      explanation: "How many itu untuk jumlah benda. Untuk harga, pakai how much.",
      correction: "How much is it?",
      correctionId: "Berapa harganya?",
      misconception: "Memakai how many untuk harga; yang tepat how much.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "tanya-harga",
    title: "Belum menanyakan harga",
    explanation: "Untuk menanyakan harga, pakai kalimat di acuan bawah ini.",
    correction: "How much is it?",
    correctionId: "Berapa harganya?",
    misconception: "Belum memakai How much is it? untuk menanyakan harga.",
  };
}

export function evaluateGuruAiAnswer(
  promptId: GuruAiPromptId,
  answer: string,
): GuruAiEvaluation {
  const diagnosis = GURU_AI_DIAGNOSIS.find((q) => q.id === promptId);
  if (diagnosis) {
    const correct = answer === diagnosis.answer;
    // Acuan diagnosis selalu kalimat utuh Inggris + Indonesia,
    // bukan satu kata atau jawaban Indonesia saja.
    const correction = diagnosis.id === "diagnosis-can"
      ? "Can I have a glass of water?"
      : diagnosis.id === "diagnosis-price"
        ? "How much is it?"
        : diagnosis.answer;
    return {
      verdict: correct ? "correct" : "wrong",
      classification: correct ? "mungkin-menebak" : "belum-paham",
      concept: diagnosis.concept,
      title: correct ? "Betul" : "Belum tepat, kita latih",
      explanation: diagnosis.why,
      correction,
      correctionId: guruAiCorrectionId(correction),
      misconception: correct ? "" : diagnosis.misconception,
    };
  }
  if (promptId === "reason-can") {
    const correct = answer === GURU_AI_REASON.answer;
    return {
      verdict: correct ? "correct" : "wrong",
      classification: correct ? "bukti-sementara" : "mungkin-menebak",
      concept: "can-verb-dasar",
      title: correct ? "Betul" : "Belum tepat",
      explanation: GURU_AI_REASON.why,
      correction: "Can I have a glass of water, please?",
      correctionId: "Boleh saya minta segelas air? Sesudah can, pakai have.",
      misconception: correct ? "" : GURU_AI_REASON.misconception,
    };
  }
  // r102 satu kunjungan warung yang nyambung, bukan loncat-loncat:
  // pesan nasi goreng -> minta segelas air -> tambah roti ->
  // alasan can have -> besoknya simulasi pesan nasi goreng lagi ->
  // tanya harganya. Ulangan besok: pesan teh -> can ___ tea ->
  // tanya harga teh itu. (Id tahap lama dipertahankan agar progres
  // tersimpan tetap terbaca.)
  switch (promptId) {
    case "explain-water":
      return orderEvaluation(
        answer,
        ["fried rice"],
        "Can I have fried rice, please?",
        "nasi goreng",
        "fried rice",
      );
    case "practice-can":
      return canEvaluation(answer, "Can I have a glass of water, please?");
    case "practice-bread":
      return orderEvaluation(
        answer,
        ["bread"],
        "I would like bread, please.",
        "roti",
        "bread",
      );
    case "simulation-fried-rice":
      return orderEvaluation(
        answer,
        ["fried rice"],
        "I would like fried rice, please.",
        "nasi goreng",
        "fried rice",
      );
    case "simulation-price":
    case "review-price":
      return priceEvaluation(answer);
    case "review-tea":
      return orderEvaluation(
        answer,
        ["tea"],
        "Can I have tea, please?",
        "teh",
        "tea",
      );
    case "review-can":
      return canEvaluation(answer, "Can I have tea, please?");
    default:
      return {
        verdict: "wrong",
        classification: "belum-dinilai",
        concept: "pesan-sopan",
        title: "Belum dinilai",
        explanation: "Coba jawab lagi dengan pola yang diajarkan.",
        correction: "",
        correctionId: "",
        misconception: "",
      };
  }
}

export function guruAiHints(promptId: GuruAiPromptId): string[] {
  // r102: petunjuk mengikuti cerita yang sama dan bahasa sederhana.
  // Petunjuk 1-3 soal isian sesudah can tidak menulis kata jawabannya;
  // petunjuk 4 mengungkap acuan Inggris + Indonesia berpasangan.
  switch (promptId) {
    case "explain-water":
      return [
        "Mulai dengan Can I ____, lalu nama makanannya, akhiri please.",
        "Nasi goreng bahasa Inggrisnya fried rice.",
        "Hampir jadi: Can I ____ fried rice, please? Sesudah can, kata apa yang dipakai?",
        "Jawabannya: Can I have fried rice, please? Artinya: Boleh saya minta nasi goreng?",
      ];
    case "practice-can":
      return [
        "Sesudah can, kata apa yang tadi dipakai untuk memesan nasi goreng?",
        "Bukan has dan bukan having.",
        "Kalimatnya: Can I ____ a glass of water, please?",
        "Jawabannya: have. Can I have a glass of water, please? Artinya: Boleh saya minta segelas air?",
      ];
    case "review-can":
      return [
        "Sesudah can, kata apa yang dipakai untuk memesan?",
        "Bukan has dan bukan having.",
        "Kalimatnya: Can I ____ tea, please?",
        "Jawabannya: have. Can I have tea, please? Artinya: Boleh saya minta teh?",
      ];
    case "practice-bread":
      return [
        "Pakai cara lain yang juga sopan: I would like + makanan + please.",
        "Roti bahasa Inggrisnya bread.",
        "Hampir jadi: I would like ____, please.",
        "Jawabannya: I would like bread, please. Artinya: Saya mau roti.",
      ];
    case "simulation-fried-rice":
      return [
        "Bu Sari tanya pesananmu. Sebut makanan yang kamu mau.",
        "Nasi goreng bahasa Inggrisnya fried rice. Boleh mulai Can I have … atau I would like …",
        "Hampir jadi: I would like ____ ____, please. Dua kata untuk nasi goreng.",
        "Jawabannya: I would like fried rice, please. Artinya: Saya mau nasi goreng.",
      ];
    case "simulation-price":
    case "review-price":
      return [
        "Untuk harga, kata tanyanya how much.",
        "How many itu untuk jumlah benda, bukan harga.",
        "Hampir jadi: How much is ____?",
        "Jawabannya: How much is it? Artinya: Berapa harganya?",
      ];
    case "review-tea":
      return [
        "Mulai dengan Can I ____, lalu nama minumannya, akhiri please.",
        "Teh bahasa Inggrisnya tea.",
        "Hampir jadi: Can I ____ tea, please? Sesudah can, kata apa yang dipakai?",
        "Jawabannya: Can I have tea, please? Artinya: Boleh saya minta teh?",
      ];
    default:
      return [
        "Ingat ceritanya: pesan makanan, minta minum, lalu tanya harga.",
        "Cari kata yang tadi diajarkan Qori.",
        "Singkirkan pilihan yang tidak nyambung dengan cerita warung ini.",
        "Lihat acuan Inggris dan Indonesianya sesudah menjawab.",
      ];
  }
}

const EVIDENCE_RANK: Record<GuruAiEvidence, number> = {
  belum: 0,
  diajarkan: 1,
  dibantu: 2,
  mandiri: 3,
  "ingat-jeda": 4,
  transfer: 5,
};

function strongerEvidence(
  current: GuruAiEvidence,
  next: GuruAiEvidence,
): GuruAiEvidence {
  return EVIDENCE_RANK[next] > EVIDENCE_RANK[current] ? next : current;
}

/**
 * Catat satu bukti tanpa memberi XP/bintang/status selesai.
 * Lewati tidak menaikkan bukti; benar dibantu tidak menjadi mandiri;
 * satu benar pilihan ganda tetap mungkin tebakan sampai ada produksi
 * atau alasan yang benar.
 */
export function recordGuruAiAnswer(
  progress: GuruAiProgress,
  args: {
    stage: string;
    evaluation: GuruAiEvaluation;
    answer: string;
    hintsUsed: number;
    attempts: number;
    delayed?: boolean;
    transfer?: boolean;
    now?: number;
  },
): GuruAiProgress {
  const now = args.now ?? Date.now();
  const conceptId = args.evaluation.concept;
  const before = progress.concepts[conceptId];
  const assisted = args.hintsUsed > 0 || args.attempts > 1;
  let evidence = before.evidence;
  let classification = args.evaluation.classification;

  if (args.evaluation.verdict === "skipped") {
    classification = "belum-dinilai";
  } else if (args.evaluation.verdict === "correct") {
    if (args.delayed && !assisted) {
      evidence = strongerEvidence(evidence, "ingat-jeda");
      classification = "bukti-sementara";
    } else if (args.transfer && !assisted) {
      evidence = strongerEvidence(evidence, "transfer");
      classification = "bukti-sementara";
    } else if (assisted) {
      evidence = strongerEvidence(evidence, "dibantu");
      classification = "paham-tapi-salah";
    } else if (args.stage.startsWith("diagnosis")) {
      evidence = strongerEvidence(evidence, "diajarkan");
      classification = "mungkin-menebak";
    } else {
      evidence = strongerEvidence(evidence, "mandiri");
      classification = "bukti-sementara";
    }
  } else if (args.evaluation.verdict === "near") {
    evidence = strongerEvidence(evidence, assisted ? "dibantu" : "diajarkan");
    classification = "paham-tapi-salah";
  }

  const record: GuruAiAnswer = {
    stage: args.stage,
    concept: conceptId,
    answer: args.answer.slice(0, 240),
    verdict: args.evaluation.verdict,
    classification,
    misconception: args.evaluation.misconception,
    hintsUsed: Math.min(4, Math.max(0, args.hintsUsed)),
    attempts: Math.max(1, args.attempts),
    at: now,
  };
  const misconceptions = args.evaluation.misconception
    ? [...new Set([...progress.misconceptions, args.evaluation.misconception])]
      .slice(-12)
    : progress.misconceptions;

  return {
    ...progress,
    answers: [...progress.answers, record].slice(-60),
    concepts: {
      ...progress.concepts,
      [conceptId]: {
        ...before,
        evidence,
        classification,
        weak: args.evaluation.verdict === "correct"
          ? (assisted ? "Masih perlu petunjuk/percobaan ulang." : "")
          : args.evaluation.misconception || before.weak,
        independentCorrect: before.independentCorrect
          + (args.evaluation.verdict === "correct" && !assisted ? 1 : 0),
        assistedCorrect: before.assistedCorrect
          + (args.evaluation.verdict === "correct" && assisted ? 1 : 0),
        wrong: before.wrong
          + (args.evaluation.verdict === "wrong" || args.evaluation.verdict === "near" ? 1 : 0),
        skipped: before.skipped
          + (args.evaluation.verdict === "skipped" ? 1 : 0),
      },
    },
    misconceptions,
    updatedAt: now,
  };
}

export function skippedGuruAiEvaluation(
  concept: GuruAiConceptId,
  weak: string,
): GuruAiEvaluation {
  return {
    verdict: "skipped",
    classification: "belum-dinilai",
    concept,
    title: "Dilewati, belum dinilai",
    explanation: "Tidak apa-apa. Soal ini akan muncul lagi di ulangan besok.",
    correction: "",
    correctionId: "",
    misconception: weak,
  };
}

export function markGuruAiTaught(
  progress: GuruAiProgress,
  now = Date.now(),
): GuruAiProgress {
  const concepts = { ...progress.concepts };
  for (const concept of GURU_AI_CONCEPTS) {
    const current = concepts[concept.id];
    concepts[concept.id] = {
      ...current,
      evidence: strongerEvidence(current.evidence, "diajarkan"),
    };
  }
  return {
    ...progress,
    concepts,
    taughtAt: progress.taughtAt ?? now,
    updatedAt: now,
  };
}

export type GuruAiSummary = {
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
  readyToContinue: boolean;
};

export function summarizeGuruAi(progress: GuruAiProgress): GuruAiSummary {
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  for (const concept of GURU_AI_CONCEPTS) {
    const state = progress.concepts[concept.id];
    if (state.evidence === "transfer") {
      strengths.push(`${concept.label}: bisa dipakai di simulasi situasi baru.`);
    } else if (state.evidence === "ingat-jeda") {
      strengths.push(`${concept.label}: masih ingat setelah jeda.`);
    } else if (state.evidence === "mandiri" && state.independentCorrect >= 1) {
      strengths.push(`${concept.label}: pernah benar mandiri hari ini.`);
    }
    if (state.classification === "belum-paham" || state.weak) {
      weaknesses.push(
        `${concept.label}: ${state.weak || "masih perlu latihan terarah."}`,
      );
    } else if (state.classification === "mungkin-menebak") {
      weaknesses.push(
        `${concept.label}: baru benar sekali, belum yakin kamu paham.`,
      );
    } else if (state.evidence === "dibantu" || state.evidence === "diajarkan") {
      weaknesses.push(`${concept.label}: belum bisa sendiri tanpa petunjuk.`);
    }
  }
  if (progress.realPractice === "sudah") {
    strengths.push("Praktik nyata kecil sudah dicoba menurut laporanmu.");
  } else if (progress.realPractice === "dilewati") {
    weaknesses.push("Praktik mengucapkan keras-keras dilewati. Tidak apa-apa.");
  }

  const weakConcepts = GURU_AI_CONCEPTS.filter((concept) => {
    const state = progress.concepts[concept.id];
    return state.classification === "belum-paham"
      || state.classification === "mungkin-menebak"
      || EVIDENCE_RANK[state.evidence] < EVIDENCE_RANK.mandiri;
  });
  const readyToContinue = weakConcepts.length === 0;
  const recommendation = readyToContinue
    ? "Hari ini kamu sudah bisa. Besok ada ulangan singkat untuk mengecek kamu masih ingat."
    : `Belum lanjut dulu. Fokus berikutnya: ${weakConcepts.map((c) => c.label.toLowerCase()).join(", ")}. Kerjakan ulangan besok, lalu ulangi bagian lemah itu dengan contoh berbeda.`;

  return {
    strengths: strengths.length > 0
      ? strengths
      : ["Belum ada yang bisa sendiri hari ini. Tidak apa-apa, kita ulangi besok."],
    weaknesses: weaknesses.length > 0
      ? weaknesses
      : ["Tidak ada yang lemah hari ini. Besok kita cek kamu masih ingat."],
    recommendation,
    readyToContinue,
  };
}

/** Jadwal ulangan tertunda tepat satu hari dari selesai sesi. */
export function guruAiReviewDueAt(completedAt: number): number {
  return completedAt + 24 * 60 * 60 * 1000;
}

export function diagnosisPlan(progress: GuruAiProgress): string {
  const diagnosis = progress.answers.filter((a) => a.stage.startsWith("diagnosis"));
  const weak = diagnosis
    .filter((a) => a.verdict !== "correct")
    .map((a) => GURU_AI_CONCEPTS.find((c) => c.id === a.concept)?.label)
    .filter((v): v is string => Boolean(v));
  if (diagnosis.length === 0) {
    return "Rencana Qori: diagnosis singkat, satu pola pesanan sopan, latihan bertahap, simulasi, lalu ulangan besok.";
  }
  if (weak.length === 0) {
    return "Tiga soal awalmu benar semua. Sekarang buktikan dengan membuat kalimatmu sendiri di warung Bu Sari.";
  }
  return `Rencana personal Qori: fokus dulu pada ${[...new Set(weak)].join(", ")}, dengan contoh warung dan petunjuk bertahap.`;
}
