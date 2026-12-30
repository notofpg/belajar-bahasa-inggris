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
  correction: string;
  misconception: string;
};

export const GURU_AI_DIAGNOSIS = [
  {
    id: "diagnosis-order" as const,
    concept: "pesan-sopan" as const,
    speaker: "seller" as const,
    line: "Hello! What would you like?",
    lineId: "Halo! Kamu mau pesan apa?",
    question: "Jawaban mana yang paling tepat untuk memesan?",
    // r100: jawaban benar tidak selalu pilihan A (dulu diagnosis
    // 1-3 + alasan semuanya A, kunci ketebak dari posisi saja).
    options: [
      "I am hungry and tired today.",
      "I would like fried rice, please.",
      "I like coffee every morning at home.",
      "Thank you very much, see you tomorrow.",
    ],
    answer: "I would like fried rice, please.",
    why: "Bu Sari menanyakan pesanan, jadi jawab makanan yang kamu mau dengan “I would like …, please.”",
    misconception: "Menjawab pertanyaan pesanan dengan keadaan/kebiasaan, bukan pesanan yang diminta.",
  },
  {
    id: "diagnosis-can" as const,
    concept: "can-verb-dasar" as const,
    speaker: "qori" as const,
    line: "Can I ___ a glass of water?",
    lineId: "Boleh saya minta segelas air?",
    question: "Kata apa yang tepat untuk garis kosong satu kata itu?",
    options: ["has", "having", "have", "to have"],
    answer: "have",
    why: "Sesudah can, kata kerja kembali ke bentuk dasar: can have.",
    misconception: "Sesudah can masih memakai has/having/to have.",
  },
  {
    id: "diagnosis-price" as const,
    concept: "tanya-harga" as const,
    speaker: "qori" as const,
    line: "How much is it?",
    lineId: "",
    question: "Apa arti kalimat itu?",
    options: [
      "Kamu mau pesan apa?",
      "Di mana warungnya?",
      "Apakah ini enak?",
      "Berapa harganya?",
    ],
    answer: "Berapa harganya?",
    why: "“How much is it?” dipakai untuk menanyakan harga satu barang/makanan.",
    misconception: "Fungsi “How much is it?” tertukar dengan pertanyaan pesanan/tempat/rasa.",
  },
];

export const GURU_AI_REASON = {
  id: "reason-can" as const,
  question: "Kenapa “Can I have”, bukan “Can I has”?",
  options: [
    "Karena kata I selalu memakai has dalam semua kalimat.",
    "Karena sesudah can, kata kerja kembali ke bentuk dasar: have.",
    "Karena please di akhir mengubah has menjadi have.",
    "Karena makanan yang dipesan tidak bisa dihitung satu-satu.",
  ],
  answer: "Karena sesudah can, kata kerja kembali ke bentuk dasar: have.",
  why: "Can adalah kata bantu. Sesudah kata bantu can, kata kerja utamanya bentuk dasar: have.",
  misconception: "Alasan bentuk have sesudah can belum dipahami; jawaban benar sebelumnya mungkin tebakan.",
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
): GuruAiEvaluation {
  const a = norm(answer);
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
      title: "Tepat dan sopan",
      explanation: `Kamu memakai pola pesan sopan untuk ${itemLabel} dan menambahkan please.`,
      correction,
      misconception: "",
    };
  }
  if (politePattern && item && !hasPlease) {
    return {
      verdict: "near",
      classification: "paham-tapi-salah",
      concept: "pesan-sopan",
      title: "Paham polanya, kurang please",
      explanation: "Pesananmu sudah jelas. Tambahkan please di akhir agar terdengar sopan.",
      correction,
      misconception: "Pola pesanan benar, tetapi please penanda sopan belum dipakai.",
    };
  }
  if (/^i want .+/.test(a) && item) {
    return {
      verdict: "near",
      classification: "paham-tapi-salah",
      concept: "pesan-sopan",
      title: "Maksudnya sampai, kurang sopan",
      explanation: "“I want …” dimengerti, tetapi untuk memesan lebih sopan memakai “I would like …, please” atau “Can I have …, please?”",
      correction,
      misconception: "Memakai I want untuk memesan; bentuk sopannya belum dipilih.",
    };
  }
  if (/\bcan i has\b|\bcould i has\b/.test(a)) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Sesudah can, kembali ke have",
      explanation: "Jawabanmu memakai has sesudah can. Sesudah can, kata kerja bentuk dasar: can have.",
      correction,
      misconception: "Memakai can has; belum menerapkan can + kata kerja dasar.",
    };
  }
  if (/\bi would likes\b|\bi am would like\b/.test(a)) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "pesan-sopan",
      title: "Pola would like belum pas",
      explanation: "Bentuknya “I would like …” — tanpa am dan tanpa -s pada like.",
      correction,
      misconception: "Menambah am/-s pada pola I would like.",
    };
  }
  if (a.includes("how much")) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "pesan-sopan",
      title: "Itu pertanyaan harga",
      explanation: `“How much …?” menanyakan harga. Di langkah ini kamu perlu memesan ${itemLabel} dulu.`,
      correction,
      misconception: "Fungsi memesan tertukar dengan fungsi menanyakan harga.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "pesan-sopan",
    title: "Belum memakai pola pesanan",
    explanation: `Mulai dengan “Can I have …” atau “I would like …”, lalu sebut ${itemLabel} dan please.`,
    correction,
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
      title: "Benar: can have",
      explanation: "Sesudah can, kata kerja kembali ke bentuk dasar have.",
      correction,
      misconception: "",
    };
  }
  if (a === "has" || a.includes("can i has")) {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Has berubah sesudah can",
      explanation: "Tanpa can: She has. Dengan can: Can I have …? Kata kerjanya kembali ke have.",
      correction,
      misconception: "Memakai has sesudah can.",
    };
  }
  if (a === "having" || a === "to have") {
    return {
      verdict: "wrong",
      classification: "belum-paham",
      concept: "can-verb-dasar",
      title: "Can langsung diikuti have",
      explanation: `Sesudah can tidak ada -ing dan tidak ada to: can have. Jawabanmu “${answer.trim()}” belum mengikuti pola itu.`,
      correction,
      misconception: "Memakai having/to have sesudah can.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "can-verb-dasar",
    title: "Satu kata yang dicari: have",
    explanation: "Pola lengkapnya Can I have …? Sesudah can selalu kata kerja dasar.",
    correction,
    misconception: "Bentuk kata kerja sesudah can belum tepat.",
  };
}

function priceEvaluation(answer: string): GuruAiEvaluation {
  const a = norm(answer);
  const correct = [
    "how much is it",
    "how much is the fried rice",
    "how much does it cost",
    "what is the price",
    "how much is this",
  ].includes(a);
  if (correct) {
    return {
      verdict: "correct",
      classification: "bukti-sementara",
      concept: "tanya-harga",
      title: "Tepat menanyakan harga",
      explanation: "Kamu memakai pertanyaan harga yang jelas dan natural.",
      correction: "How much is it?",
      misconception: "",
    };
  }
  if (a.includes("how many")) {
    return {
      verdict: "wrong",
      classification: "paham-tapi-salah",
      concept: "tanya-harga",
      title: "Harga memakai how much",
      explanation: "How many menanyakan jumlah benda yang bisa dihitung. Harga memakai how much.",
      correction: "How much is it?",
      misconception: "Memakai how many untuk harga; yang tepat how much.",
    };
  }
  return {
    verdict: "wrong",
    classification: "belum-paham",
    concept: "tanya-harga",
    title: "Belum menanyakan harga",
    explanation: "Untuk harga satu makanan/barang, pakai “How much is it?”",
    correction: "How much is it?",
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
    return {
      verdict: correct ? "correct" : "wrong",
      classification: correct ? "mungkin-menebak" : "belum-paham",
      concept: diagnosis.concept,
      title: correct ? "Diagnosis: sudah pernah bisa" : "Diagnosis: ini yang kita latih",
      explanation: diagnosis.why,
      correction: diagnosis.answer,
      misconception: correct ? "" : diagnosis.misconception,
    };
  }
  if (promptId === "reason-can") {
    const correct = answer === GURU_AI_REASON.answer;
    return {
      verdict: correct ? "correct" : "wrong",
      classification: correct ? "bukti-sementara" : "mungkin-menebak",
      concept: "can-verb-dasar",
      title: correct ? "Alasannya tepat" : "Alasannya belum tepat",
      explanation: GURU_AI_REASON.why,
      correction: GURU_AI_REASON.answer,
      misconception: correct ? "" : GURU_AI_REASON.misconception,
    };
  }
  switch (promptId) {
    case "explain-water":
      return orderEvaluation(
        answer,
        ["a glass of water", "glass of water", "water"],
        "Can I have a glass of water, please?",
        "segelas air",
      );
    case "practice-can":
      return canEvaluation(answer, "Can I have tea, please?");
    case "practice-bread":
      return orderEvaluation(
        answer,
        ["bread"],
        "I would like bread, please.",
        "roti",
      );
    case "simulation-fried-rice":
      return orderEvaluation(
        answer,
        ["fried rice"],
        "I would like fried rice, please.",
        "nasi goreng",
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
      );
    case "review-can":
      return canEvaluation(answer, "Can I have bread, please?");
    default:
      return {
        verdict: "wrong",
        classification: "belum-dinilai",
        concept: "pesan-sopan",
        title: "Belum dinilai",
        explanation: "Coba jawab lagi dengan pola yang diajarkan.",
        correction: "",
        misconception: "",
      };
  }
}

export function guruAiHints(promptId: GuruAiPromptId): string[] {
  switch (promptId) {
    case "explain-water":
      return [
        "Ingat polanya: Can I ____ + benda + please. Satu kata kerja dasar di garis kosong.",
        "Contoh mirip: Can I ____ fried rice, please? Kata kerjanya sama, makanannya ganti segelas air.",
        "Petunjuk sebagian: Can I ____ a glass of water, please? Sesudah can, kata kerja bentuk dasar.",
        "Jawabannya: Can I have a glass of water, please? Can diikuti have, lalu benda, lalu please.",
      ];
    case "practice-can":
    case "review-can":
      return [
        "Ingat: sesudah can, kata kerja kembali ke bentuk dasar.",
        "Contoh mirip: She has tea. Sesudah can, has berubah jadi bentuk dasarnya.",
        "Pilihannya bukan has dan bukan bentuk -ing. Bentuk dasar kata kerja itu yang dipakai sesudah can, tanpa to di depannya.",
        "Jawabannya: have. Polanya can + have.",
      ];
    case "practice-bread":
      return [
        "Pakai pola I would like + makanan + please.",
        "Contoh mirip: I would like fried rice, please. Ganti dengan roti (bread).",
        "Petunjuk sebagian: I would like ____, please.",
        "Jawabannya: I would like bread, please.",
      ];
    case "simulation-fried-rice":
      return [
        "Bu Sari menanyakan pesanan. Jawab makanan yang kamu mau.",
        "Contoh mirip: I would like tea, please. Sekarang nasi goreng = fried rice.",
        "Petunjuk sebagian: I would like ____ ____, please. Dua kata untuk nasi goreng.",
        "Jawabannya: I would like fried rice, please.",
      ];
    case "simulation-price":
    case "review-price":
      return [
        "Harga ditanyakan dengan how much.",
        "Contoh mirip: How much is this bag? Untuk makanan ini, kata terakhirnya it.",
        "Petunjuk sebagian: How much is ____?",
        "Jawabannya: How much is it?",
      ];
    case "review-tea":
      // r101: petunjuk 1-3 tidak menulis have (seperti r98 di
      // explain-water) — ulangan tertunda menguji ingatan pola
      // can + kata kerja dasar, bukan menyalin petunjuknya.
      return [
        "Ingat pola Can I ____ + minuman + please. Satu kata kerja dasar di garis kosong.",
        "Contoh mirip: Can I ____ water, please? Kata kerjanya sama, minumannya teh = tea.",
        "Petunjuk sebagian: Can I ____ tea, please? Sesudah can, kata kerja bentuk dasar.",
        "Jawabannya: Can I have tea, please?",
      ];
    default:
      return [
        "Baca lagi fungsi kalimatnya: memesan, pola can, atau harga.",
        "Cari kata kunci yang diajarkan Qori.",
        "Singkirkan pilihan yang fungsinya berbeda.",
        "Lihat pembahasan sesudah menjawab; itu bagian dari belajar.",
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
    explanation: "Tidak apa-apa. Lewati tidak memberi selesai, bintang, XP penguasaan, atau status dikuasai. Materi ini tetap masuk ulangan.",
    correction: "",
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
        `${concept.label}: jawaban benar belum cukup bukti; perlu alasan/contoh baru.`,
      );
    } else if (state.evidence === "dibantu" || state.evidence === "diajarkan") {
      weaknesses.push(`${concept.label}: belum terbukti mandiri tanpa bantuan.`);
    }
  }
  if (progress.realPractice === "sudah") {
    strengths.push("Praktik nyata kecil sudah dicoba menurut laporanmu.");
  } else if (progress.realPractice === "dilewati") {
    weaknesses.push("Praktik nyata dilewati; itu tidak dihukum, tetapi belum jadi bukti pemakaian.");
  }

  const weakConcepts = GURU_AI_CONCEPTS.filter((concept) => {
    const state = progress.concepts[concept.id];
    return state.classification === "belum-paham"
      || state.classification === "mungkin-menebak"
      || EVIDENCE_RANK[state.evidence] < EVIDENCE_RANK.mandiri;
  });
  const readyToContinue = weakConcepts.length === 0;
  const recommendation = readyToContinue
    ? "Bukti hari ini cukup untuk lanjut ke langkah Beranda berikutnya. Ulangan besok tetap penting: penguasaan baru lebih kuat bila kamu masih ingat setelah jeda."
    : `Belum lanjut dulu. Fokus berikutnya: ${weakConcepts.map((c) => c.label.toLowerCase()).join(", ")}. Kerjakan ulangan besok, lalu ulangi bagian lemah itu dengan contoh berbeda.`;

  return {
    strengths: strengths.length > 0
      ? strengths
      : ["Belum ada kekuatan yang terbukti dari jawaban mandiri."],
    weaknesses: weaknesses.length > 0
      ? weaknesses
      : ["Tidak ada kelemahan besar dari sesi ini; ingatan besok tetap perlu dibuktikan."],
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
    return "Diagnosis awalmu benar semua, tetapi itu belum penguasaan. Rencana Qori: buktikan dengan kalimat sendiri, alasan, dan simulasi baru.";
  }
  return `Rencana personal Qori: fokus dulu pada ${[...new Set(weak)].join(", ")}, dengan contoh warung dan petunjuk bertahap.`;
}
