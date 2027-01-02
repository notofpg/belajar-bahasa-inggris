// Layar MVP Guru AI satu unit A1 "Di Warung".
// Alur tetap pedagogis: tujuan -> diagnosis -> ajar satu pola ->
// murid memakai sendiri -> latihan tangga petunjuk -> alasan ->
// simulasi -> praktik nyata -> rangkuman/ulangan tertunda.
// Rubrik lokal menentukan benar/salah; AI hanya mempersonalisasi
// penjelasan dari jawaban murid dan boleh gagal tanpa menghentikan sesi.

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "./api";
import {
  CalendarDays, Check, Lightbulb, Play, RotateCcw, Sparkles,
  Square, Volume2, WifiOff, X,
} from "lucide-react";
import { NamedAvatar, SpeechRow } from "./Mascot";
import { fokusDiAtasKeyboard, useKeyboardInset } from "./keyboard";
import { speak, stopSpeaking } from "./speech";
import {
  GURU_AI_CONCEPTS, formatGuruAiDue, guruAiClassificationLabel,
  guruAiEvidenceLabel, guruAiReviewDue,
  type GuruAiConceptId, type GuruAiFeedback, type GuruAiProgress,
  type GuruAiStep,
} from "./guru-ai-state";
import {
  GURU_AI_DIAGNOSIS, GURU_AI_REASON, diagnosisPlan,
  evaluateGuruAiAnswer, guruAiCorrectionId, guruAiHints, guruAiReviewDueAt,
  markGuruAiTaught, recordGuruAiAnswer, skippedGuruAiEvaluation,
  summarizeGuruAi, type GuruAiEvaluation, type GuruAiPromptId,
} from "./guru-ai";

// Adaptasi runtime website: batas input dari skema server Muse, ditulis langsung.
const FIELDS = {
  guruAiFeedback: { answer: { name: "answer", maxLength: 240, required: true } },
};

type GuruAiStage = Exclude<
  GuruAiPromptId,
  "diagnosis-order" | "diagnosis-can" | "diagnosis-price"
>;

type TypedStage = Extract<
  GuruAiStep,
  | "explain" | "practice-can" | "practice-order"
  | "simulation-order" | "simulation-price"
  | "review-order" | "review-can" | "review-price"
>;

const TYPED_CONFIG: Record<TypedStage, {
  promptId: GuruAiStage;
  concept: GuruAiConceptId;
  kicker: string;
  title: string;
  instruction: string;
  placeholder: string;
  next: GuruAiStep;
  transfer?: boolean;
  delayed?: boolean;
}> = {
  explain: {
    promptId: "explain-water",
    concept: "pesan-sopan",
    kicker: "Di warung Bu Sari",
    title: "Pesan nasi goreng",
    instruction: "Kamu lapar dan mau nasi goreng (fried rice). Tulis satu kalimat Inggris untuk memesannya dengan sopan.",
    placeholder: "Tulis kalimat Inggrismu…",
    next: "practice-can",
  },
  "practice-can": {
    promptId: "practice-can",
    concept: "can-verb-dasar",
    kicker: "Masih di warung yang sama",
    title: "Sekarang minta minumnya",
    instruction: "Nasi gorengmu dipesan. Sekarang minta segelas air: Can I ___ a glass of water, please? Tulis satu kata untuk garis kosong itu.",
    placeholder: "Satu kata…",
    next: "practice-order",
  },
  "practice-order": {
    promptId: "practice-bread",
    concept: "pesan-sopan",
    kicker: "Masih di warung yang sama",
    title: "Tambah roti",
    instruction: "Bu Sari tanya, “Ada lagi?” Kamu juga mau roti (bread) untuk dibawa pulang. Pesan roti itu dengan sopan, pakai cara I would like …",
    placeholder: "Tulis kalimat Inggrismu…",
    next: "reason",
    transfer: true,
  },
  "simulation-order": {
    promptId: "simulation-fried-rice",
    concept: "pesan-sopan",
    kicker: "Besoknya, kamu balik lagi",
    title: "Bu Sari menunggu pesananmu",
    instruction: "Jawab Bu Sari: pesan nasi goreng (fried rice) dengan sopan, seperti kemarin.",
    placeholder: "Tulis kalimat Inggrismu…",
    next: "simulation-price",
    transfer: true,
  },
  "simulation-price": {
    promptId: "simulation-price",
    concept: "tanya-harga",
    kicker: "Simulasi warung",
    title: "Tanyakan harganya",
    instruction: "Nasi gorengmu sudah dipesan. Sekarang tanyakan harganya dalam bahasa Inggris.",
    placeholder: "Tulis pertanyaan Inggrismu…",
    next: "real-practice",
    transfer: true,
  },
  "review-order": {
    promptId: "review-tea",
    concept: "pesan-sopan",
    kicker: "Ulangan 1 dari 3 — di warung lagi",
    title: "Pesan teh dari ingatan",
    instruction: "Hari ini kamu cuma mau teh (tea). Tanpa melihat contoh, pesan teh itu dengan sopan dalam satu kalimat Inggris.",
    placeholder: "Tulis dari ingatanmu…",
    next: "review-can",
    delayed: true,
  },
  "review-can": {
    promptId: "review-can",
    concept: "can-verb-dasar",
    kicker: "Ulangan 2 dari 3 — teh yang sama",
    title: "Ingat kata sesudah can",
    instruction: "Tehmu tadi: Can I ___ tea, please? Tulis satu kata yang tepat untuk garis kosong itu.",
    placeholder: "Satu kata…",
    next: "review-price",
    delayed: true,
  },
  "review-price": {
    promptId: "review-price",
    concept: "tanya-harga",
    kicker: "Ulangan 3 dari 3 — teh yang sama",
    title: "Tanya harga teh itu",
    instruction: "Terakhir, tanyakan harga teh itu dalam bahasa Inggris, dari ingatanmu.",
    placeholder: "Tulis dari ingatanmu…",
    next: "review-summary",
    delayed: true,
  },
};

function stepLabel(progress: GuruAiProgress): string {
  if (progress.step.startsWith("review")) return "Ulangan tertunda";
  switch (progress.step) {
    case "intro": return "Tujuan sesi";
    case "diagnosis": return `Cek awal ${progress.diagnosisIndex + 1} dari 3`;
    case "teach": return "Belajar satu pola";
    case "explain": return "Coba sendiri";
    case "practice-can":
    case "practice-order":
    case "reason": return "Latihan bertahap";
    case "simulation-order":
    case "simulation-price": return "Simulasi warung";
    case "real-practice": return "Praktik nyata";
    case "summary": return "Rangkuman";
    default: return "Guru AI";
  }
}

function localQuestion(concept: GuruAiConceptId): string {
  if (concept === "can-verb-dasar") {
    return "Sesudah can, kata apa yang dipakai?";
  }
  if (concept === "tanya-harga") {
    return "Untuk harga, how much atau how many?";
  }
  return "Kalimat pesananmu dimulai dengan kata apa?";
}

function feedbackFromEvaluation(
  stage: string,
  evaluation: GuruAiEvaluation,
  canContinue: boolean,
): GuruAiFeedback {
  return {
    stage,
    verdict: evaluation.verdict,
    classification: evaluation.classification,
    title: evaluation.title,
    explanation: evaluation.explanation,
    correction: evaluation.correction,
    correctionId: evaluation.correctionId,
    misconception: evaluation.misconception,
    canContinue,
    aiText: "",
    aiQuestion: "",
    aiVia: "",
  };
}

export function GuruAiWarung({
  progress,
  profile,
  onChange,
  onClose,
}: {
  progress: GuruAiProgress;
  profile: {
    name: string;
    level: string;
    dailyMinutes: number;
    completedWarung: boolean;
  };
  onChange: (next: GuruAiProgress, immediate?: boolean) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(progress.draft);
  const [draftError, setDraftError] = useState("");
  const [aiPending, setAiPending] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const aiTokenRef = useRef(0);
  const feedbackRef = useRef<HTMLElement | null>(null);
  const keyboard = useKeyboardInset();
  const summary = useMemo(() => summarizeGuruAi(progress), [progress]);
  const reviewDue = guruAiReviewDue(progress);

  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
      stopSpeaking();
    };
  }, []);

  // Draf ketikan disimpan pelan-pelan agar reload kembali ke soal
  // yang sama, tanpa menulis state pada setiap huruf.
  useEffect(() => {
    if (draft === progressRef.current.draft || progressRef.current.feedback) {
      return undefined;
    }
    const timer = setTimeout(() => {
      const current = progressRef.current;
      if (draft !== current.draft && !current.feedback) {
        onChange({ ...current, draft, updatedAt: Date.now() }, true);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [draft, onChange]);

  // Feedback tidak boleh lahir di bawah lipatan tanpa terlihat,
  // terutama sesudah pilihan ganda panjang di HP kecil.
  useEffect(() => {
    if (progress.feedback) {
      feedbackRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [progress.feedback?.stage, progress.feedback?.title]);

  useEffect(() => {
    setDraft(progress.draft);
    setDraftError("");
    stopSpeaking();
    // Hanya langkah yang mengganti draf; perubahan feedback tidak
    // boleh menghapus jawaban yang sedang diperbaiki murid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress.step, progress.diagnosisIndex]);

  const aiMutation = useMutation({
    mutationFn: (args: {
      token: number;
      stage: GuruAiStage;
      answer: string;
      evaluation: GuruAiEvaluation;
      diagnosisSummary: string;
      attempts: number;
      hintsUsed: number;
    }) => api.guruAiFeedback({
      stage: args.stage,
      answer: args.answer,
      localVerdict: args.evaluation.verdict,
      concept: args.evaluation.concept,
      misconception: args.evaluation.misconception,
      correction: args.evaluation.correctionId
        ? `${args.evaluation.correction} (Indonesia: ${args.evaluation.correctionId})`
        : args.evaluation.correction,
      diagnosisSummary: args.diagnosisSummary,
      attempts: args.attempts,
      hintsUsed: args.hintsUsed,
      name: profile.name,
    }),
    onSuccess: (data, args) => {
      if (args.token !== aiTokenRef.current) return;
      setAiPending(false);
      const current = progressRef.current;
      if (!current.feedback || current.feedback.stage !== args.stage) return;
      onChange({
        ...current,
        feedback: {
          ...current.feedback,
          aiText: data.feedback_id,
          // Pertanyaan hanya untuk jawaban salah, tentang kalimat
          // yang sama, dijawab lewat kotak jawaban yang sama.
          aiQuestion: args.evaluation.verdict === "wrong"
            ? data.socratic_question_id
            : "",
          aiVia: data.via,
        },
        updatedAt: Date.now(),
      });
    },
    onError: (_error, args) => {
      if (args.token !== aiTokenRef.current) return;
      setAiPending(false);
      const current = progressRef.current;
      if (!current.feedback || current.feedback.stage !== args.stage) return;
      onChange({
        ...current,
        feedback: {
          ...current.feedback,
          aiText: "",
          aiQuestion: localQuestion(args.evaluation.concept),
          aiVia: "lokal",
        },
        updatedAt: Date.now(),
      });
    },
  });

  function save(next: GuruAiProgress, immediate = true) {
    progressRef.current = next;
    onChange(next, immediate);
  }

  function requestAi(
    stage: GuruAiStage,
    answer: string,
    evaluation: GuruAiEvaluation,
    next: GuruAiProgress,
    attempts: number,
    hintsUsed: number,
  ) {
    // r102 keluhan pengguna: jawaban betul tidak perlu ceramah AI
    // panjang dan tidak perlu soal/pertanyaan baru yang tidak
    // nyambung. Penjelasan pendek + acuan Inggris-Indonesia cukup;
    // AI hanya membantu saat jawaban hampir betul atau salah.
    if (evaluation.verdict === "correct") {
      save(next);
      return;
    }
    if (next.aiMode === "lokal" || !online) {
      save({
        ...next,
        feedback: next.feedback
          ? {
              ...next.feedback,
              aiText: "",
              aiQuestion: localQuestion(evaluation.concept),
              aiVia: "lokal",
            }
          : null,
      });
      return;
    }
    const token = aiTokenRef.current + 1;
    aiTokenRef.current = token;
    setAiPending(true);
    const diagnosisSummary = [
      diagnosisPlan(next),
      next.misconceptions.length > 0
        ? `Kelemahan tercatat: ${next.misconceptions.slice(-3).join(" ")}`
        : "",
    ].filter(Boolean).join(" ").slice(0, 400);
    aiMutation.mutate({
      token,
      stage,
      answer,
      evaluation,
      diagnosisSummary,
      attempts,
      hintsUsed,
    });
  }

  function startSession() {
    const now = Date.now();
    if (reviewDue) {
      save({
        ...progress,
        status: "berjalan",
        step: "review-intro",
        draft: "",
        selected: "",
        hintLevel: 0,
        attempts: 0,
        feedback: null,
        updatedAt: now,
      });
      return;
    }
    const restarting = progress.status === "selesai"
      || progress.status === "ulangan-selesai";
    save({
      ...progress,
      status: "berjalan",
      step: "diagnosis",
      diagnosisIndex: 0,
      draft: "",
      selected: "",
      hintLevel: 0,
      attempts: 0,
      feedback: null,
      answers: restarting ? [] : progress.answers,
      realPractice: restarting ? "belum" : progress.realPractice,
      sessionCount: progress.sessionCount + 1,
      updatedAt: now,
    });
  }

  function goStep(step: GuruAiStep, patch: Partial<GuruAiProgress> = {}) {
    aiTokenRef.current += 1;
    setAiPending(false);
    save({
      ...progressRef.current,
      ...patch,
      step,
      draft: "",
      selected: "",
      hintLevel: 0,
      attempts: 0,
      feedback: null,
      updatedAt: Date.now(),
    });
    setDraft("");
  }

  function answerChoice(promptId: GuruAiPromptId, answer: string) {
    if (progress.feedback) return;
    const evaluation = evaluateGuruAiAnswer(promptId, answer);
    const attempts = progress.attempts + 1;
    let next = recordGuruAiAnswer(progress, {
      stage: promptId,
      evaluation,
      answer,
      hintsUsed: progress.hintLevel,
      attempts,
    });
    next = {
      ...next,
      selected: answer,
      attempts,
      feedback: feedbackFromEvaluation(promptId, evaluation, true),
      updatedAt: Date.now(),
    };
    save(next);
    if (promptId === "reason-can") {
      requestAi(promptId, answer, evaluation, next, attempts, progress.hintLevel);
    }
  }

  function skipChoice(promptId: GuruAiPromptId, concept: GuruAiConceptId, weak: string) {
    if (progress.feedback) return;
    const evaluation = skippedGuruAiEvaluation(concept, weak);
    let next = recordGuruAiAnswer(progress, {
      stage: promptId,
      evaluation,
      answer: "",
      hintsUsed: progress.hintLevel,
      attempts: Math.max(1, progress.attempts),
    });
    next = {
      ...next,
      selected: "",
      feedback: feedbackFromEvaluation(promptId, evaluation, true),
      updatedAt: Date.now(),
    };
    save(next);
  }

  function submitTyped(stage: TypedStage) {
    const config = TYPED_CONFIG[stage];
    const answer = draft.trim();
    if (!answer) {
      setDraftError("Tulis jawabanmu dulu, atau ketuk Lewati bila belum bisa.");
      return;
    }
    setDraftError("");
    const evaluation = evaluateGuruAiAnswer(config.promptId, answer);
    const attempts = progress.attempts + 1;
    const reviewStage = Boolean(config.delayed);
    const canContinue = evaluation.verdict === "correct"
      || evaluation.verdict === "near"
      || reviewStage
      || attempts >= 3;
    let next = recordGuruAiAnswer(progress, {
      stage: config.promptId,
      evaluation,
      answer,
      hintsUsed: progress.hintLevel,
      attempts,
      delayed: config.delayed,
      transfer: config.transfer,
    });
    next = {
      ...next,
      draft: answer,
      attempts,
      feedback: feedbackFromEvaluation(config.promptId, evaluation, canContinue),
      updatedAt: Date.now(),
    };
    save(next);
    requestAi(
      config.promptId, answer, evaluation, next, attempts, progress.hintLevel);
  }

  function skipTyped(stage: TypedStage) {
    const config = TYPED_CONFIG[stage];
    const weak = `Belum dinilai pada ${config.title.toLowerCase()}; perlu ulangan terarah.`;
    const evaluation = skippedGuruAiEvaluation(config.concept, weak);
    let next = recordGuruAiAnswer(progress, {
      stage: config.promptId,
      evaluation,
      answer: draft.trim(),
      hintsUsed: progress.hintLevel,
      attempts: Math.max(1, progress.attempts),
      delayed: config.delayed,
      transfer: config.transfer,
    });
    next = {
      ...next,
      feedback: feedbackFromEvaluation(config.promptId, evaluation, true),
      updatedAt: Date.now(),
    };
    save(next);
  }

  function retryTyped() {
    aiTokenRef.current += 1;
    setAiPending(false);
    save({
      ...progress,
      feedback: null,
      updatedAt: Date.now(),
    });
  }

  function requestHint() {
    const hintLevel = Math.min(4, progress.hintLevel + 1);
    save({
      ...progress,
      hintLevel,
      feedback: progress.feedback && !progress.feedback.canContinue
        ? null
        : progress.feedback,
      updatedAt: Date.now(),
    });
  }

  function continueFromFeedback() {
    const step = progress.step;
    if (step === "diagnosis") {
      if (progress.diagnosisIndex < 2) {
        save({
          ...progress,
          diagnosisIndex: progress.diagnosisIndex + 1,
          draft: "",
          selected: "",
          hintLevel: 0,
          attempts: 0,
          feedback: null,
          updatedAt: Date.now(),
        });
        setDraft("");
      } else {
        goStep("teach");
      }
      return;
    }
    if (step === "reason") {
      goStep("simulation-order");
      return;
    }
    if (step in TYPED_CONFIG) {
      const config = TYPED_CONFIG[step as TypedStage];
      if (config.next === "review-summary") {
        finishReview();
      } else {
        goStep(config.next);
      }
    }
  }

  function finishSession(realPractice: GuruAiProgress["realPractice"]) {
    const now = Date.now();
    const withPractice = { ...progress, realPractice };
    const result = summarizeGuruAi(withPractice);
    const keepExistingReview = progress.status === "selesai"
      && progress.reviewDueAt !== null
      && progress.reviewDueAt > now
      && !progress.reviewCompletedAt;
    save({
      ...withPractice,
      status: "selesai",
      step: "summary",
      draft: "",
      selected: "",
      hintLevel: 0,
      attempts: 0,
      feedback: null,
      completedAt: keepExistingReview ? progress.completedAt : now,
      reviewDueAt: keepExistingReview
        ? progress.reviewDueAt
        : guruAiReviewDueAt(now),
      reviewCompletedAt: keepExistingReview ? progress.reviewCompletedAt : null,
      recommendation: result.recommendation,
      updatedAt: now,
    });
  }

  function finishReview() {
    const now = Date.now();
    const reviewAnswers = progress.answers
      .filter((a) => a.stage.startsWith("review-"))
      .slice(-3);
    const delayedProof = reviewAnswers.length === 3
      && reviewAnswers.every((a) =>
        a.verdict === "correct" && a.hintsUsed === 0 && a.attempts === 1);
    const result = summarizeGuruAi(progress);
    save({
      ...progress,
      status: delayedProof ? "ulangan-selesai" : "selesai",
      step: "review-summary",
      draft: "",
      selected: "",
      hintLevel: 0,
      attempts: 0,
      feedback: null,
      completedAt: delayedProof ? progress.completedAt : now,
      reviewDueAt: delayedProof ? null : guruAiReviewDueAt(now),
      reviewCompletedAt: delayedProof ? now : null,
      reviewCount: progress.reviewCount + 1,
      recommendation: delayedProof
        ? "Kamu masih ingat sesudah jeda sehari. Bagus, lanjut ke langkah berikutnya di Beranda."
        : `Kamu belum ingat sendiri. ${result.recommendation}`,
      updatedAt: now,
    });
  }

  function toggleAiMode() {
    save({
      ...progress,
      aiMode: progress.aiMode === "ai" ? "lokal" : "ai",
      updatedAt: Date.now(),
    });
  }

  const diagnosis = GURU_AI_DIAGNOSIS[progress.diagnosisIndex]
    ?? GURU_AI_DIAGNOSIS[0] as (typeof GURU_AI_DIAGNOSIS)[number];
  const typedConfig = progress.step in TYPED_CONFIG
    ? TYPED_CONFIG[progress.step as TypedStage]
    : null;
  const currentPromptId: GuruAiPromptId | null = progress.step === "diagnosis"
    ? diagnosis.id
    : progress.step === "reason"
      ? "reason-can"
      : typedConfig?.promptId ?? null;
  const hints = currentPromptId ? guruAiHints(currentPromptId) : [];
  const visibleHint = progress.hintLevel > 0
    ? hints[progress.hintLevel - 1]
    : "";

  function feedbackPanel() {
    const feedback = progress.feedback;
    if (!feedback) return null;
    const good = feedback.verdict === "correct";
    const near = feedback.verdict === "near";
    // r102: acuan WAJIB Inggris + Indonesia berdampingan. Feedback
    // lama tersimpan tanpa correctionId diisi dari tabel pasangan.
    const correctionId = feedback.correctionId
      || guruAiCorrectionId(feedback.correction);
    const showCorrection = Boolean(feedback.correction)
      && (feedback.canContinue || progress.hintLevel >= 4);
    // Jawaban betul yang caranya beda dari acuan bukan jawaban salah:
    // acuan dilabeli cara lain, bukan seolah jawabanmu keliru.
    const normAnswer = (value: string) => value.toLowerCase()
      .replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
    const userAnswer = progress.draft || progress.selected;
    const otherWay = good && userAnswer
      && normAnswer(userAnswer) !== normAnswer(feedback.correction);
    return (
      <section
        ref={feedbackRef}
        className={`mt-4 rounded-3xl border-2 p-4 ${
          good
            ? "border-[var(--accent)] bg-[var(--good-bg)]"
            : near
              ? "border-[#ffd9a8] bg-[var(--warn-bg)]"
              : "border-[var(--border)] bg-[var(--surface)]"
        }`}
        role="status"
        aria-live="polite"
        aria-label={`Umpan balik Qori: ${feedback.title}`}
      >
        <div className="flex items-start gap-3">
          <NamedAvatar guide="qori" mood={good ? "proud" : "encourage"} size={46} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-bold leading-tight">{feedback.title}</p>
            {!feedback.aiText && (
              <p className="mt-1 font-semibold leading-relaxed">{feedback.explanation}</p>
            )}
            {showCorrection && (
              <div
                className="mt-3 rounded-2xl bg-[var(--surface)] p-3"
                aria-label={otherWay
                  ? `Cara lain yang juga benar. Inggris: ${feedback.correction} Indonesia: ${correctionId}`
                  : `Acuan. Inggris: ${feedback.correction} Indonesia: ${correctionId}`}
              >
                <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">
                  {otherWay ? "Cara lain yang juga benar" : "Acuan"}
                </p>
                <p className="mt-1.5 font-semibold leading-snug">
                  <span className="font-black text-[var(--dim)]">Inggris: </span>
                  <span className="font-display font-bold">{feedback.correction}</span>
                </p>
                {correctionId && (
                  <p className="mt-1 font-semibold leading-snug">
                    <span className="font-black text-[var(--dim)]">Indonesia: </span>
                    {correctionId}
                  </p>
                )}
              </div>
            )}
            {aiPending && (
              <p className="mt-3 font-semibold text-[var(--dim)]" role="status">
                Qori sedang membaca jawabanmu…
              </p>
            )}
            {!good && feedback.aiText && (
              <p className="mt-3 font-semibold leading-relaxed">
                {feedback.aiText}
              </p>
            )}
            {!good && feedback.aiQuestion && (
              <p className="mt-2 font-display font-bold leading-snug">
                Coba ingat: {feedback.aiQuestion}
              </p>
            )}
          </div>
        </div>
        {progress.attempts >= 2 && feedback.verdict === "wrong" && (
          <div className="mt-3 rounded-2xl bg-[var(--surface2)] p-3">
            <p className="font-display font-bold">Ingat ini saja</p>
            {feedback.stage.includes("can") || feedback.misconception.includes("can") ? (
              <p className="mt-1 font-semibold leading-relaxed">
                Sesudah <strong>can</strong>, pakai <strong>have</strong>. Bukan has.
              </p>
            ) : feedback.stage.includes("price") ? (
              <p className="mt-1 font-semibold leading-relaxed">
                Harga = <strong>how much</strong>. Jumlah benda = <strong>how many</strong>.
              </p>
            ) : (
              <p className="mt-1 font-semibold leading-relaxed">
                Urutannya: cara memesan, nama makanan/minuman, lalu <strong>please</strong>.
              </p>
            )}
          </div>
        )}
      </section>
    );
  }

  // Pilihan kalimat Inggris selalu ditemani artinya, supaya pemula
  // nol tidak menebak buta (r102). Kata yang sedang diuji (have/has)
  // sengaja tanpa arti, karena itu soalnya.
  const OPTION_GLOSS: Record<string, string> = {
    "I am hungry and tired today.": "Saya lapar dan capek hari ini.",
    "I would like fried rice, please.": "Saya mau nasi goreng.",
    "I like coffee every morning at home.": "Saya suka kopi tiap pagi di rumah.",
    "Thank you very much, see you tomorrow.": "Terima kasih banyak, sampai jumpa besok.",
  };

  function choiceList(
    promptId: GuruAiPromptId,
    options: string[],
    answer: string,
  ) {
    return (
      <div className="mt-4 grid gap-2.5" role="group" aria-label="Pilihan jawaban">
        {options.map((option, index) => {
          const selected = progress.selected === option;
          const revealed = Boolean(progress.feedback);
          const correct = option === answer;
          return (
            <button
              key={option}
              type="button"
              disabled={revealed}
              aria-pressed={selected}
              aria-label={`Pilihan ${String.fromCharCode(65 + index)}: ${option}`}
              onClick={() => answerChoice(promptId, option)}
              className={`flex min-h-[54px] w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3 text-left font-display font-bold leading-snug ${
                revealed && correct
                  ? "border-[var(--accent-dark)] bg-[var(--good-bg)] text-[var(--good-text)]"
                  : revealed && selected
                    ? "border-[#ffd9a8] bg-[var(--warn-bg)] text-[var(--warn-text)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-sm font-black">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1">
                {option}
                {OPTION_GLOSS[option] && (
                  <span className="block text-sm font-semibold text-[var(--dim)]">
                    Artinya: {OPTION_GLOSS[option]}
                  </span>
                )}
              </span>
              {revealed && correct && <Check size={20} strokeWidth={3} />}
            </button>
          );
        })}
      </div>
    );
  }

  function summaryContent(review = false) {
    return (
      <div>
        <SpeechRow guide="qori" mood="encourage" size={54}>
          <p className="font-semibold leading-relaxed">
            {review
              ? "Ini hasil ulanganmu. Di bawah ini yang sudah kamu ingat dan yang masih perlu dilatih."
              : "Ini rangkumanmu: yang sudah bisa dan yang masih perlu dilatih."}
          </p>
        </SpeechRow>

        <section className="mt-5" aria-label="Hasil per materi">
          <h3 className="font-display text-xl font-bold">Hasil per materi</h3>
          <div className="mt-2 divide-y-2 divide-[var(--border)] border-y-2 border-[var(--border)]">
            {GURU_AI_CONCEPTS.map((concept) => {
              const state = progress.concepts[concept.id];
              return (
                <div key={concept.id} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display font-bold">{concept.label}</p>
                    <span className="rounded-full bg-[var(--info-bg)] px-2.5 py-1 text-xs font-black text-[var(--info-text)]">
                      {guruAiEvidenceLabel(state.evidence)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
                    {concept.target} · {guruAiClassificationLabel(state.classification)}
                  </p>
                  {state.weak && (
                    <p className="mt-1 text-sm font-semibold text-[var(--warn-text)]">
                      Masih lemah: {state.weak}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-5" aria-label="Yang sudah bisa">
          <h3 className="font-display text-xl font-bold">Yang sudah bisa</h3>
          <ul className="mt-2 grid gap-1.5">
            {summary.strengths.map((item) => (
              <li key={item} className="flex gap-2 font-semibold leading-relaxed">
                <Check className="mt-1 shrink-0 text-[var(--accent-dark)]" size={18} strokeWidth={3} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5" aria-label="Yang masih lemah">
          <h3 className="font-display text-xl font-bold">Yang masih perlu dilatih</h3>
          <ul className="mt-2 grid gap-1.5">
            {summary.weaknesses.map((item) => (
              <li key={item} className="flex gap-2 font-semibold leading-relaxed">
                <Lightbulb className="mt-1 shrink-0 text-[#e08600]" size={18} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-5 rounded-3xl bg-[var(--surface2)] p-4" aria-label="Rekomendasi berikutnya">
          <p className="flex items-center gap-2 font-display text-lg font-bold">
            <Sparkles size={20} className="text-[var(--accent-dark)]" />
            Langkah berikutnya
          </p>
          <p className="mt-1 font-semibold leading-relaxed">
            {progress.recommendation || summary.recommendation}
          </p>
          {progress.reviewDueAt && (
            <p className="mt-3 flex items-start gap-2 font-display font-bold leading-snug">
              <CalendarDays className="mt-0.5 shrink-0" size={20} />
              Ulangan tertunda: {formatGuruAiDue(progress.reviewDueAt)}.
              Hanya materi yang sudah diajarkan di sesi ini.
            </p>
          )}
          {progress.status === "ulangan-selesai" && (
            <p className="mt-3 font-display font-bold">
              Ulangan sudah dikerjakan dan hasilnya tersimpan.
            </p>
          )}
        </section>
      </div>
    );
  }

  function mainContent() {
    if (progress.step === "summary") return summaryContent(false);
    if (progress.step === "review-summary") return summaryContent(true);

    if (progress.step === "intro") {
      const due = reviewDue;
      const finished = progress.status === "selesai"
        || progress.status === "ulangan-selesai";
      return (
        <div>
          <SpeechRow guide="qori" mood="encourage" size={58}>
            <p className="font-semibold leading-relaxed">
              {profile.name ? `Halo, ${profile.name}. ` : "Halo. "}
              {due
                ? "Ulangan Di Warungmu sudah jatuh tempo. Kita cek apakah pola kemarin masih kamu ingat tanpa contoh."
                : finished
                  ? "Sesi Di Warungmu sudah selesai dan hasilnya tersimpan. Kamu boleh melihat rangkuman atau mengulang sesinya."
                  : "Kita belajar satu pola saja sampai bisa kamu pakai: memesan makanan/minuman dengan sopan di warung, lalu menanyakan harganya."}
            </p>
          </SpeechRow>

          <section className="mt-5 border-y-2 border-[var(--border)] py-4" aria-label="Profil dan rencana sesi">
            <h3 className="font-display text-xl font-bold">Rencana untukmu</h3>
            <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
              Level perkiraanmu {profile.level}, target belajarmu {profile.dailyMinutes} menit/hari.
              {profile.completedWarung
                ? " Pelajaran Di Warung sudah pernah kamu selesaikan; sesi ini mengecek kamu masih bisa memakainya."
                : " Kamu belum harus menyelesaikan pelajaran Di Warung dulu; Qori mengajarkan polanya dari dasar di sesi ini."}
            </p>
            <ol className="mt-3 grid gap-2 font-semibold leading-relaxed">
              <li>1. Cek awal 3 soal singkat.</li>
              <li>2. Qori mengajarkan satu pola dengan contoh warung.</li>
              <li>3. Kamu membuat kalimat sendiri, boleh minta petunjuk bertahap.</li>
              <li>4. Simulasi dengan Bu Sari dan praktik nyata kecil yang boleh dilewati.</li>
              <li>5. Rangkuman kelemahan dan ulangan besok.</li>
            </ol>
            <p className="mt-3 rounded-2xl bg-[var(--surface2)] p-3 font-semibold leading-relaxed">
              Boleh lewati soal yang belum bisa, tidak dihukum.
              Soal itu akan muncul lagi di ulangan besok.
            </p>
          </section>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display font-bold">Bantuan AI Qori</p>
              <p className="text-sm font-semibold leading-snug text-[var(--dim)]">
                {progress.aiMode === "ai"
                  ? online
                    ? "AI membaca jawabanmu dan memberi pertanyaan penuntun. Batas tunggu sekitar 8 detik."
                    : "Kamu offline, jadi mode lokal dipakai otomatis."
                  : "Mode lokal cepat: petunjuknya tetap lengkap tanpa menunggu AI."}
              </p>
            </div>
            <button
              type="button"
              aria-pressed={progress.aiMode === "ai"}
              aria-label={progress.aiMode === "ai"
                ? "Matikan bantuan AI dan pakai mode lokal"
                : "Nyalakan bantuan AI Qori"}
              onClick={toggleAiMode}
              className={`shrink-0 rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
                progress.aiMode === "ai"
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              {progress.aiMode === "ai" ? "AI nyala" : "Mode lokal"}
            </button>
          </div>
          {!online && (
            <p className="mt-3 flex items-center gap-2 font-semibold text-[var(--warn-text)]" role="status">
              <WifiOff size={18} /> Offline. Sesi inti tetap berjalan dengan mode lokal.
            </p>
          )}
          {finished && !due && progress.reviewDueAt && (
            <p className="mt-4 flex items-start gap-2 font-display font-bold leading-snug">
              <CalendarDays className="mt-0.5 shrink-0" size={20} />
              Ulangan berikutnya {formatGuruAiDue(progress.reviewDueAt)}.
            </p>
          )}
        </div>
      );
    }

    if (progress.step === "diagnosis") {
      return (
        <div>
          <SpeechRow guide={diagnosis.speaker} mood="encourage" size={54}>
            <p className="font-display text-xl font-bold leading-snug">{diagnosis.line}</p>
            {diagnosis.lineId && (
              <p className="mt-1 font-semibold text-[var(--dim)]">{diagnosis.lineId}</p>
            )}
          </SpeechRow>
          <h3 className="mt-5 font-display text-2xl font-bold leading-tight">
            {diagnosis.question}
          </h3>
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Cek awal, bukan ujian. Salah atau lewati tidak dihukum.
          </p>
          {choiceList(diagnosis.id, diagnosis.options, diagnosis.answer)}
          {feedbackPanel()}
        </div>
      );
    }

    if (progress.step === "teach") {
      const examples = [
        ["Can I have fried rice, please?", "Boleh saya minta nasi goreng?"],
        ["Can I have a glass of water, please?", "Boleh saya minta segelas air?"],
        ["How much is it?", "Berapa harganya?"],
      ] as const;
      return (
        <div>
          <SpeechRow guide="qori" mood="encourage" size={54}>
            <p className="font-semibold leading-relaxed">
              {diagnosisPlan(progress)} Kita ikuti satu kunjungan warung: pesan nasi goreng, minta segelas air, lalu tanya harganya.
            </p>
          </SpeechRow>

          <section className="mt-5" aria-label="Rumus memesan sopan">
            <h3 className="font-display text-2xl font-bold leading-tight">
              Can I have … , please?
            </h3>
            <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
              Artinya “Boleh saya minta …?” Kata please di akhir membuat
              kalimatmu sopan, tidak seperti memerintah.
            </p>
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-center font-display text-sm font-bold sm:text-base">
              <span className="rounded-2xl bg-[var(--info-bg)] px-2 py-3 text-[var(--info-text)]">Can I have</span>
              <span aria-hidden="true">+</span>
              <span className="rounded-2xl bg-[var(--warn-bg)] px-2 py-3 text-[var(--warn-text)]">makanan/minuman</span>
              <span aria-hidden="true">+</span>
              <span className="rounded-2xl bg-[var(--good-bg)] px-2 py-3 text-[var(--good-text)]">please</span>
            </div>
            <p className="mt-3 font-semibold leading-relaxed">
              Cara lain yang juga sopan: <strong>I would like … , please.</strong>
              {" "}Artinya “Saya mau …” dengan nada sopan.
            </p>
            <p className="mt-2 rounded-2xl bg-[var(--surface2)] p-3 font-semibold leading-relaxed">
              Ingat: sesudah <strong>can</strong>, pakai <strong>have</strong>.
              Bukan has, bukan having, bukan to have.
            </p>
          </section>

          <section className="mt-5" aria-label="Contoh kalimat warung">
            <h3 className="font-display text-xl font-bold">Contohnya, urut seperti di warung</h3>
            <div className="mt-2 divide-y-2 divide-[var(--border)] border-y-2 border-[var(--border)]">
              {examples.map(([en, id]) => (
                <div key={en} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-bold leading-snug">{en}</p>
                    <p className="font-semibold text-[var(--dim)]">{id}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Dengarkan contoh: ${en}`}
                    onClick={() => speak(en, 0.82)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              aria-label="Berhenti mendengarkan contoh"
              onClick={stopSpeaking}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 font-display font-bold text-[var(--red)]"
            >
              <Square size={16} /> Berhenti
            </button>
          </section>

          <section className="mt-3" aria-label="Kata yang dipakai sesi ini">
            <h3 className="font-display text-xl font-bold">Kata sesi ini</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                ["fried rice", "nasi goreng"],
                ["a glass of water", "segelas air"],
                ["tea", "teh"],
                ["bread", "roti"],
                ["please", "tolong/silakan"],
              ].map(([en, id]) => (
                <span key={en} className="rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-semibold">
                  <strong>{en}</strong> = {id}
                </span>
              ))}
            </div>
          </section>
        </div>
      );
    }

    if (progress.step === "reason") {
      return (
        <div>
          <SpeechRow guide="qori" mood="think" size={54}>
            <p className="font-semibold leading-relaxed">
              Satu cek kecil, masih soal kalimat air yang tadi kamu buat.
            </p>
          </SpeechRow>
          <h3 className="mt-5 font-display text-2xl font-bold leading-tight">
            {GURU_AI_REASON.question}
          </h3>
          {choiceList("reason-can", GURU_AI_REASON.options, GURU_AI_REASON.answer)}
          {feedbackPanel()}
        </div>
      );
    }

    if (progress.step === "review-intro") {
      return (
        <div>
          <SpeechRow guide="qori" mood="encourage" size={54}>
            <p className="font-semibold leading-relaxed">
              Ini ulangan dari yang kemarin kamu pelajari:
              memesan sopan, pola can, dan tanya harga. Coba dari ingatan dulu.
              Petunjuk tetap boleh dipakai, tetapi dianggap ingat sendiri hanya
              bila kamu benar tanpa petunjuk.
            </p>
          </SpeechRow>
          <section className="mt-5 border-y-2 border-[var(--border)] py-4" aria-label="Aturan ulangan tertunda">
            <h3 className="font-display text-xl font-bold">Tiga soal, tanpa hukuman</h3>
            <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
              Salah atau lewati tidak mengurangi apa pun. Hasilnya menentukan
              apakah kamu siap lanjut atau perlu mengulang bagian lemah besok.
            </p>
          </section>
        </div>
      );
    }

    if (progress.step === "real-practice") {
      return (
        <div>
          <SpeechRow guide="qori" mood="encourage" size={54}>
            <p className="font-semibold leading-relaxed">
              Terakhir, ucapkan pesanan nasi gorengmu keras-keras sekali,
              seperti benar-benar di warung Bu Sari.
            </p>
          </SpeechRow>
          <div className="mt-5 rounded-3xl bg-[var(--surface2)] p-4">
            <p className="font-display text-xl font-bold">“Can I have fried rice, please?”</p>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              Artinya: Boleh saya minta nasi goreng? Dilewati tidak apa-apa.
            </p>
            <button
              type="button"
              aria-label="Dengarkan contoh praktik: Can I have fried rice, please?"
              onClick={() => speak("Can I have fried rice, please?", 0.82)}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--blue)] px-4 font-display font-bold text-white"
            >
              <Volume2 size={18} /> Dengarkan contoh
            </button>
          </div>
        </div>
      );
    }

    if (typedConfig) {
      const stage = progress.step as TypedStage;
      const sellerTurn = stage === "simulation-order" || stage === "simulation-price";
      return (
        <div>
          {sellerTurn ? (
            <SpeechRow guide="seller" mood="encourage" size={54}>
              <p className="font-display text-xl font-bold leading-snug">
                {stage === "simulation-order"
                  ? "Hello! What would you like?"
                  : "Sure, fried rice. Anything else?"}
              </p>
              <p className="mt-1 font-semibold text-[var(--dim)]">
                {stage === "simulation-order"
                  ? "Halo! Kamu mau pesan apa?"
                  : "Boleh, nasi goreng. Ada lagi?"}
              </p>
            </SpeechRow>
          ) : (
            <SpeechRow guide="qori" mood="encourage" size={54}>
              <p className="font-semibold leading-relaxed">
                {stage === "explain"
                  ? "Sekarang giliranmu. Tulis kalimatmu sendiri, Qori tidak memberi jawaban dulu."
                  : typedConfig.delayed
                    ? "Coba dari ingatan dulu. Petunjuk ada kalau kamu butuh."
                    : "Coba dulu. Kalau salah, ada petunjuk dan kamu bisa coba lagi."}
              </p>
            </SpeechRow>
          )}

          <p className="mt-5 text-sm font-black uppercase tracking-wide text-[var(--dim)]">
            {typedConfig.kicker}
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold leading-tight">
            {typedConfig.title}
          </h3>
          <p className="mt-1 font-semibold leading-relaxed text-[var(--dim)]">
            {typedConfig.instruction}
          </p>

          <div className="mt-4 flex items-start gap-2.5">
            <NamedAvatar guide="you" mood="think" size={46} />
            <label className="min-w-0 flex-1" aria-label="Jawaban bahasa Inggrismu">
              <input
                {...FIELDS.guruAiFeedback.answer}
                value={draft}
                disabled={Boolean(progress.feedback)}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setDraftError("");
                }}
                onFocus={(event) => fokusDiAtasKeyboard(event.currentTarget)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !progress.feedback) {
                    event.preventDefault();
                    submitTyped(stage);
                  }
                }}
                placeholder={typedConfig.placeholder}
                aria-label="Jawaban bahasa Inggrismu"
                aria-invalid={Boolean(draftError)}
                autoComplete="off"
                autoCapitalize="sentences"
                className="min-h-[56px] w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-display text-lg font-bold outline-none focus:border-[var(--blue)] disabled:opacity-70"
              />
            </label>
          </div>
          {draftError && (
            <p className="mt-2 font-semibold text-[var(--red)]" role="alert">
              {draftError}
            </p>
          )}

          {visibleHint && (
            <section
              className="mt-4 rounded-2xl border-2 border-[#ffd9a8] bg-[var(--warn-bg)] p-3.5"
              aria-label={`Petunjuk ${progress.hintLevel} dari 4`}
            >
              <p className="flex items-center gap-2 font-display font-bold text-[var(--warn-text)]">
                <Lightbulb size={19} /> Petunjuk {progress.hintLevel} dari 4
              </p>
              <p className="mt-1 font-semibold leading-relaxed text-[var(--warn-text)]">
                {visibleHint}
              </p>
            </section>
          )}
          {feedbackPanel()}
        </div>
      );
    }

    return null;
  }

  function footer() {
    const primaryClass =
      "btn3d flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold text-white disabled:opacity-50";
    const secondaryClass =
      "flex min-h-[54px] items-center justify-center rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 font-display font-bold text-[var(--dim)]";

    if (progress.step === "intro") {
      const finished = progress.status === "selesai"
        || progress.status === "ulangan-selesai";
      return (
        <div className="flex gap-2">
          {finished && !reviewDue && (
            <button
              type="button"
              aria-label="Lihat rangkuman Guru AI"
              onClick={() => goStep(
                progress.status === "ulangan-selesai" ? "review-summary" : "summary")}
              className={secondaryClass}
            >
              Rangkuman
            </button>
          )}
          <button
            type="button"
            data-sound="primary"
            aria-label={reviewDue
              ? "Mulai ulangan tertunda Guru AI Di Warung"
              : finished
                ? "Ulangi sesi Guru AI Di Warung"
                : "Mulai sesi Guru AI Di Warung"}
            onClick={startSession}
            className={primaryClass}
          >
            <Play size={21} fill="currentColor" />
            {reviewDue ? "Mulai Ulangan" : finished ? "Ulangi Sesi" : "Mulai"}
          </button>
        </div>
      );
    }

    if (progress.step === "teach") {
      return (
        <button
          type="button"
          data-sound="primary"
          aria-label="Saya siap mencoba membuat kalimat sendiri"
          onClick={() => {
            const taught = markGuruAiTaught(progress);
            save({
              ...taught,
              step: "explain",
              draft: "",
              selected: "",
              hintLevel: 0,
              attempts: 0,
              feedback: null,
              updatedAt: Date.now(),
            });
            setDraft("");
          }}
          className={`${primaryClass} w-full`}
        >
          Saya Siap Mencoba
        </button>
      );
    }

    if (progress.step === "review-intro") {
      return (
        <button
          type="button"
          data-sound="primary"
          aria-label="Mulai tiga soal ulangan tertunda"
          onClick={() => goStep("review-order")}
          className={`${primaryClass} w-full`}
        >
          <Play size={21} fill="currentColor" /> Mulai Ulangan
        </button>
      );
    }

    if (progress.step === "real-practice") {
      return (
        <div className="grid gap-2">
          <button
            type="button"
            data-sound="primary"
            aria-label="Saya sudah mencoba praktik nyata"
            onClick={() => finishSession("sudah")}
            className={`${primaryClass} w-full`}
          >
            <Check size={21} strokeWidth={3} /> Sudah Kucoba
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Praktik nyata nanti saja"
              onClick={() => finishSession("nanti")}
              className={`${secondaryClass} flex-1`}
            >
              Nanti Saja
            </button>
            <button
              type="button"
              aria-label="Lewati praktik nyata tanpa hukuman"
              onClick={() => finishSession("dilewati")}
              className={`${secondaryClass} flex-1`}
            >
              Lewati
            </button>
          </div>
        </div>
      );
    }

    if (progress.step === "summary" || progress.step === "review-summary") {
      return (
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Ulangi sesi Guru AI Di Warung"
            onClick={() => {
              save({ ...progress, step: "intro", feedback: null, updatedAt: Date.now() });
            }}
            className={secondaryClass}
          >
            <RotateCcw size={19} /> Ulangi
          </button>
          <button
            type="button"
            data-sound="primary"
            aria-label="Selesai dan kembali ke Latihan"
            onClick={onClose}
            className={primaryClass}
          >
            Kembali ke Latihan
          </button>
        </div>
      );
    }

    if (progress.feedback) {
      if (!progress.feedback.canContinue) {
        return (
          <div className="flex gap-2">
            {currentPromptId && progress.hintLevel < 4 && (
              <button
                type="button"
                aria-label={`Minta petunjuk ${progress.hintLevel + 1} dari 4`}
                onClick={() => requestHint()}
                className={secondaryClass}
              >
                <Lightbulb size={19} /> Petunjuk
              </button>
            )}
            <button
              type="button"
              data-sound="primary"
              aria-label="Coba jawab lagi"
              onClick={retryTyped}
              className={primaryClass}
            >
              Coba Lagi
            </button>
          </div>
        );
      }
      return (
        <div className="flex gap-2">
          {progress.feedback.verdict === "near" && typedConfig && (
            <button
              type="button"
              aria-label="Perbaiki jawaban sekali lagi"
              onClick={retryTyped}
              className={secondaryClass}
            >
              Perbaiki
            </button>
          )}
          {aiPending && (
            <button
              type="button"
              aria-label="Lanjut tanpa menunggu AI"
              onClick={() => {
                aiTokenRef.current += 1;
                setAiPending(false);
                continueFromFeedback();
              }}
              className={secondaryClass}
            >
              Tanpa Menunggu AI
            </button>
          )}
          <button
            type="button"
            data-sound="primary"
            aria-label="Lanjut ke langkah berikutnya"
            onClick={continueFromFeedback}
            className={primaryClass}
          >
            Lanjut
          </button>
        </div>
      );
    }

    if (progress.step === "diagnosis") {
      return (
        <button
          type="button"
          aria-label="Lewati soal diagnosis ini tanpa hukuman"
          onClick={() => skipChoice(
            diagnosis.id,
            diagnosis.concept,
            `Diagnosis ${diagnosis.concept} dilewati; belum dinilai.`,
          )}
          className={`${secondaryClass} w-full`}
        >
          Lewati, Belum Bisa
        </button>
      );
    }
    if (progress.step === "reason") {
      return (
        <button
          type="button"
          aria-label="Lewati pertanyaan alasan tanpa hukuman"
          onClick={() => skipChoice(
            "reason-can",
            "can-verb-dasar",
            "Alasan pola can belum dinilai; jawaban benar sebelumnya belum cukup bukti.",
          )}
          className={`${secondaryClass} w-full`}
        >
          Lewati, Belum Tahu Alasannya
        </button>
      );
    }
    if (typedConfig) {
      const stage = progress.step as TypedStage;
      return (
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Lewati soal ini tanpa hukuman"
            onClick={() => skipTyped(stage)}
            className={secondaryClass}
          >
            Lewati
          </button>
          {currentPromptId && progress.hintLevel < 4 && (
            <button
              type="button"
              aria-label={`Minta petunjuk ${progress.hintLevel + 1} dari 4`}
              onClick={() => requestHint()}
              className={secondaryClass}
            >
              <Lightbulb size={19} /> Petunjuk
            </button>
          )}
          <button
            type="button"
            data-sound="primary"
            aria-label="Periksa jawabanku"
            onClick={() => submitTyped(stage)}
            className={primaryClass}
          >
            Periksa
          </button>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className="eq-fixed-screen eq-dots fixed inset-0 z-40 flex flex-col bg-[var(--bg)] text-[var(--text)]"
      role="dialog"
      aria-modal="true"
      aria-label="Guru AI Qori, sesi Di Warung"
    >
      <header className="shrink-0 border-b-2 border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex w-full max-w-xl items-center gap-2 px-4 py-2.5 md:max-w-[680px]">
          <NamedAvatar guide="qori" mood="encourage" size={42} />
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-xl font-bold leading-tight">
              Guru AI: Di Warung
            </h2>
            <p className="text-sm font-bold leading-tight text-[var(--dim)]">
              {stepLabel(progress)} · {progress.aiMode === "ai" && online ? "AI Qori" : "Mode lokal"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup sesi Guru AI, progres tersimpan"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
          >
            <X size={22} />
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-xl px-4 py-4 pb-8 md:max-w-[680px]">
          {mainContent()}
        </div>
      </main>

      <footer
        className="shrink-0 border-t-2 border-[var(--border)] bg-[var(--bg)]"
        style={keyboard > 0 ? { marginBottom: keyboard } : undefined}
      >
        <div className="eq-bottom-pad mx-auto w-full max-w-xl px-4 pt-3 md:max-w-[680px]">
          {footer()}
        </div>
      </footer>
    </div>
  );
}
