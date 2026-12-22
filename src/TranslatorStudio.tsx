import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight, BookOpen, Check, ChevronDown, Clock, Languages,
  Lightbulb, Play, RotateCcw, Sparkles, Star, Volume2, X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

const FIELDS = {
  translatorEvaluate: { text: { name: "text", maxLength: 2600, required: true } },
};
import { cefrRate } from "./exercises";
import { difficultyLabel, srsFocusWords, type GameState } from "./game";
import { MateriDibacakan } from "./LessonRunner";
import { SpeechRow } from "./Mascot";
import { speak, stopSpeaking } from "./speech";
import { ACADEMY_MODULES } from "./studio";
import {
  TRANSLATOR_GENRE_LABEL, TRANSLATOR_STAGES, TRANSLATOR_STATS,
  TRANSLATOR_TASKS, checkTranslation, nextTranslator,
  translatorFocusWords, translatorWordCount,
  type TranslatorCheckResult, type TranslatorLevel, type TranslatorTask,
} from "./translator";

// Translator Academy (r42): tahap translator serius bertingkat,
// satu pintu. Tombol utama memilihkan tugas berikutnya sesuai
// level dan progres; daftar lengkap 6 tahap di bawahnya tanpa
// kunci, teori penerjemah A-F tetap ada di bawah daftar. Alur tiap
// tugas tetap: konteks + contoh sejenis dan alasan pilihan kata ->
// terjemahkan sendiri (kamus kecil seperlunya) -> umpan balik jujur
// cek aturan (makna kunci utuh/hilang, jebakan harfiah, nama/angka
// wajib) + AI Bu Ratna bila diminta + acuan untuk dibandingkan ->
// perbaiki dan tulis ulang -> selesai, frasa kunci masuk Review
// Ingatan berjeda. Layar lazy; tidak ada permintaan jaringan
// sebelum tombol AI/dengar diketuk.

type Step = "contoh" | "tulis" | "umpan" | "revisi" | "selesai";
type AiResult = ApiResponse<typeof api, "translatorEvaluate">;

export type TranslatorReviewItem = { en: string; id: string; correct: boolean };

const DIRECTION_LABEL = {
  "id-en": "Indonesia → Inggris",
  "en-id": "Inggris → Indonesia",
} as const;

export function TranslatorStudio({
  state, onClose, onDraft, onFinish,
}: {
  state: GameState;
  onClose: () => void;
  /** Draf tersimpan otomatis agar terjemahan tidak hilang. */
  onDraft: (task: TranslatorTask, text: string) => void;
  /** Selesai: catat progres + XP + SRS, kembalikan XP & jumlah ulangan. */
  onFinish: (args: {
    task: TranslatorTask;
    text: string;
    firstScore: number;
    finalScore: number;
    reviewItems: TranslatorReviewItem[];
  }) => { xp: number; reviewCount: number };
}) {
  const doneIds = useMemo(
    () => Object.entries(state.translations ?? {})
      .filter(([, v]) => v.times > 0).map(([id]) => id),
    [state.translations],
  );
  const myLevel = difficultyLabel(state.difficulty) as TranslatorLevel;
  const [current, setCurrent] = useState<TranslatorTask | null>(null);
  const [step, setStep] = useState<Step>("contoh");
  const [text, setText] = useState("");
  const [firstResult, setFirstResult] = useState<TranslatorCheckResult | null>(null);
  const [finalResult, setFinalResult] = useState<TranslatorCheckResult | null>(null);
  const [ai, setAi] = useState<AiResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const [showGloss, setShowGloss] = useState(false);
  const [openTheory, setOpenTheory] = useState("");
  const [xpGained, setXpGained] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [rechecked, setRechecked] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const finishedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step, current?.id]);

  // Draf tersimpan otomatis (debounce) ke progres.
  useEffect(() => {
    if (!current || step === "selesai") return undefined;
    const saved = state.translations?.[current.id]?.draft ?? "";
    if (text === saved) return undefined;
    const timer = setTimeout(() => onDraft(current, text), 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, current?.id, step]);

  const focusWords = useMemo(() => srsFocusWords(state, 12), [state]);
  const next = nextTranslator(doneIds, myLevel, focusWords);
  const nextFocus = translatorFocusWords(next, focusWords);
  const allDone = doneIds.length >= TRANSLATOR_TASKS.length;
  const live = current ? checkTranslation(current, text) : null;
  const wordCount = translatorWordCount(text);

  function openTask(task: TranslatorTask) {
    stopSpeaking();
    finishedRef.current.delete(task.id);
    setCurrent(task);
    setStep("contoh");
    setText(state.translations?.[task.id]?.draft ?? "");
    setFirstResult(null);
    setFinalResult(null);
    setAi(null);
    setAiNote("");
    setShowGloss(false);
    setRechecked(false);
    setXpGained(0);
    setReviewCount(0);
  }

  function backToList() {
    stopSpeaking();
    setCurrent(null);
  }

  function insertGloss(phrase: string) {
    const el = textareaRef.current;
    if (!el) {
      setText((t) => `${t}${t && !/\s$/.test(t) ? " " : ""}${phrase} `);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const prefix = before && !/[\s\n]$/.test(before) ? " " : "";
    const inserted = `${prefix}${phrase} `;
    setText(`${before}${inserted}${after}`);
    requestAnimationFrame(() => {
      el.focus();
      const pos = before.length + inserted.length;
      el.setSelectionRange(pos, pos);
    });
  }

  async function askAi() {
    if (!current || aiLoading) return;
    setAiLoading(true);
    setAiNote("");
    try {
      const result = await api.translatorEvaluate({
        taskTitle: current.titleId,
        genre: TRANSLATOR_GENRE_LABEL[current.genre],
        level: current.level,
        direction: current.direction,
        contextId: current.contextId,
        source: current.source,
        reference: current.reference,
        text: text.trim().slice(0, 2600),
      });
      setAi(result);
      if (!result.ok) {
        setAiNote(result.note
          ?? "AI belum bisa menjawab sekarang. Umpan balik aturan tetap berlaku.");
      }
    } catch {
      setAiNote("AI belum bisa dihubungi. Umpan balik aturan tetap berlaku; kamu bisa perbaiki dan tulis ulang tanpa menunggu AI.");
    } finally {
      setAiLoading(false);
    }
  }

  function buildReviewItems(task: TranslatorTask): TranslatorReviewItem[] {
    const items: TranslatorReviewItem[] = task.review.map(
      (r) => ({ en: r.en, id: r.id, correct: true }));
    const finalTrapIds = new Set(
      (finalResult?.trapsHit ?? []).map((t) => t.correct));
    for (const t of firstResult?.trapsHit ?? []) {
      items.push({
        en: t.correct,
        id: `Bukan "${t.wrong[0] ?? ""}" — ${t.whyId}`,
        correct: !finalTrapIds.has(t.correct),
      });
    }
    for (const m of ai?.evaluation?.mistakes ?? []) {
      items.push({
        en: m.correct,
        id: `Bukan "${m.wrong}" — ${m.why_id}`,
        correct: !text.toLowerCase().includes(m.wrong.toLowerCase()),
      });
    }
    const seen = new Set<string>();
    return items.filter((i) => {
      const key = i.en.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
  }

  function finishTask() {
    if (!current || !finalResult) return;
    if (!finishedRef.current.has(current.id)) {
      finishedRef.current.add(current.id);
      const result = onFinish({
        task: current,
        text,
        firstScore: firstResult?.score ?? finalResult.score,
        finalScore: finalResult.score,
        reviewItems: buildReviewItems(current),
      });
      setXpGained(result.xp);
      setReviewCount(result.reviewCount);
    }
    setStep("selesai");
  }

  // ---------- Daftar tugas (satu pintu) ----------
  if (!current) {
    return (
      <div ref={scrollRef} className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
        <div className="pt-safe">
          <div className="mx-auto w-full max-w-xl px-4 pb-32 pt-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>

            <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">
              Translator Academy
            </h2>
            <p className="font-semibold text-[var(--dim)]">
              {TRANSLATOR_STATS.totalTasks} tugas menerjemahkan bolak-balik
              Indonesia ⇄ Inggris dalam 6 tahap: kalimat, pesan, paragraf,
              email, idiom &amp; makna tersirat, artikel. Contoh dan alasan
              pilihan kata dulu, lalu terjemahkan sendiri, perbaiki, tulis ulang.
            </p>

            <div className="mt-4">
              <SpeechRow guide="teacher" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  {allDone
                    ? "Semua tugas terjemahan sudah selesai. Hebat! Ulangi tahap yang paling menantang; menerjemahkan ulang sesudah jeda adalah latihan penerjemah sungguhan."
                    : `Satu tombol saja: Ibu pilihkan tugas berikutnya untuk level ${myLevel}. Kita menerjemahkan makna dan konteks, bukan kata per kata.`}
                </p>
              </SpeechRow>
            </div>

            <button
              type="button"
              onClick={() => openTask(next)}
              aria-label={`${doneIds.length > 0 ? "Lanjut menerjemahkan" : "Mulai menerjemahkan"}: ${next.titleId}, tahap ${next.stage}, ${TRANSLATOR_GENRE_LABEL[next.genre]}, ${DIRECTION_LABEL[next.direction]}, level ${next.level}`}
              className="btn3d mt-4 flex w-full items-center gap-3 rounded-3xl bg-[#0b4a6b] px-5 py-4 text-left text-white"
              style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
            >
              <Play size={30} fill="currentColor" className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {doneIds.length > 0 ? "Lanjut Menerjemahkan" : "Mulai Menerjemahkan"}
                </span>
                <span className="block font-semibold leading-snug">
                  Tahap {next.stage} · {TRANSLATOR_GENRE_LABEL[next.genre]} · {next.titleId}
                </span>
                <span className="block text-sm font-semibold opacity-90">
                  {DIRECTION_LABEL[next.direction]} · {next.level} · ±{next.minutes} menit
                </span>
                {nextFocus.length > 0 && (
                  <span className="mt-1 block text-sm font-bold leading-snug">
                    Kata ulanganmu muncul lagi di sini: {nextFocus.join(", ")}
                  </span>
                )}
              </span>
            </button>

            <p className="mt-3 text-center font-display font-bold text-[var(--dim)]">
              Selesai {doneIds.length} dari {TRANSLATOR_TASKS.length} tugas
            </p>
            <div
              className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={doneIds.length}
              aria-valuemin={0}
              aria-valuemax={TRANSLATOR_TASKS.length}
              aria-label={`Progres translator ${doneIds.length} dari ${TRANSLATOR_TASKS.length}`}
            >
              <div
                className="h-full rounded-full bg-[#0b4a6b] transition-all"
                style={{ width: `${(doneIds.length / TRANSLATOR_TASKS.length) * 100}%` }}
              />
            </div>

            {TRANSLATOR_STAGES.map((stage) => (
              <section key={stage.stage} className="mt-6" aria-label={stage.title}>
                <h3 className="font-display text-lg font-bold">
                  {stage.title}
                  <span className="ml-2 text-sm font-semibold text-[var(--dim)]">
                    {stage.levelLabel}
                  </span>
                </h3>
                <p className="text-sm font-semibold text-[var(--dim)]">{stage.goal}</p>
                <div className="mt-2 grid gap-2.5">
                  {TRANSLATOR_TASKS.filter((t) => t.stage === stage.stage).map((t) => {
                    const rec = state.translations?.[t.id];
                    const done = (rec?.times ?? 0) > 0;
                    const hasDraft = Boolean(rec?.draft?.trim()) && !done;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTask(t)}
                        aria-label={`Terjemahkan ${t.titleId}, ${TRANSLATOR_GENRE_LABEL[t.genre]}, ${DIRECTION_LABEL[t.direction]}, level ${t.level}${done ? `, sudah selesai, terbaik ${rec?.best}` : hasDraft ? ", draf tersimpan" : ""}`}
                        className="eq-row flex w-full items-center gap-3 px-3 py-3 text-left"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white ${done ? "bg-[var(--accent)]" : "bg-[#0b4a6b]"}`}>
                          {done ? <Check size={22} /> : <Languages size={22} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-base font-bold leading-tight">
                            {t.titleId}
                          </span>
                          <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
                            {DIRECTION_LABEL[t.direction]} · {t.level}
                            {done ? ` · terbaik ${rec?.best}` : hasDraft ? " · draf tersimpan" : ""}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-[var(--dim)]">
                          <Clock size={15} />±{t.minutes} mnt
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

            <section className="mt-8" aria-label="Teori penerjemah A sampai F">
              <h3 className="font-display text-lg font-bold">Teori Penerjemah A–F</h3>
              <p className="text-sm font-semibold text-[var(--dim)]">
                Penjelasan dan contoh dari Bu Ratna. Latihannya adalah tugas
                bertingkat di atas; teori ini bekal sebelum dan sesudah praktik.
              </p>
              <div className="mt-2 divide-y-2 divide-[var(--border)]">
                {ACADEMY_MODULES.map((mod) => {
                  const open = openTheory === mod.id;
                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`${mod.title}, level ${mod.cefr}`}
                        onClick={() => setOpenTheory(open ? "" : mod.id)}
                        className="flex w-full items-center gap-3 py-3.5 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-display font-bold leading-tight">{mod.title}</span>
                          <span className="block text-sm font-semibold text-[var(--dim)]">{mod.goal}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-[var(--info-bg)] px-2 py-0.5 text-xs font-black text-[var(--info-text)]">
                          {mod.cefr}
                        </span>
                        <ChevronDown size={20} className={`shrink-0 text-[var(--dim)] transition ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && (
                        <div className="pb-5">
                          <SpeechRow guide="teacher" mood="encourage" size={48}>
                            <p className="font-semibold leading-relaxed">{mod.explain}</p>
                          </SpeechRow>
                          <div className="mt-3 grid gap-2">
                            {mod.examples.map((e) => (
                              <div key={e.en} className="rounded-2xl bg-[var(--surface2)] p-3">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-display font-bold leading-snug">{e.en}</p>
                                  <button
                                    type="button"
                                    aria-label={`Dengarkan: ${e.en}`}
                                    onClick={() => speak(e.en, cefrRate(mod.cefr))}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                                  >
                                    <Volume2 size={17} />
                                  </button>
                                </div>
                                <p className="text-sm font-semibold text-[var(--dim)]">{e.id} · {e.note}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Satu tugas ----------
  const stepLabel = step === "contoh" ? "Langkah 1 · Konteks & contoh"
    : step === "tulis" ? "Langkah 2 · Terjemahkan sendiri"
      : step === "umpan" ? "Langkah 3 · Umpan balik"
        : step === "revisi" ? "Langkah 4 · Perbaiki & tulis ulang"
          : "Selesai";
  const sourceIsEnglish = current.direction === "en-id";

  function sourceCard() {
    if (!current) return null;
    return (
      <section className="eq-card px-4 py-3.5" aria-label="Teks sumber">
        <h3 className="flex items-center gap-2 font-display text-base font-bold">
          <ArrowLeftRight size={18} className="text-[#0b4a6b]" />
          {DIRECTION_LABEL[current.direction]}
          <span className="text-sm font-semibold text-[var(--dim)]">
            · {translatorWordCount(current.source)} kata sumber
          </span>
        </h3>
        <p className="mt-1.5 whitespace-pre-line text-[16px] font-semibold leading-relaxed">
          {current.source}
        </p>
        {sourceIsEnglish && (
          <MateriDibacakan
            text={current.source}
            lang="en"
            label="Dengarkan teks sumber"
          />
        )}
      </section>
    );
  }

  function editor(rows: number) {
    if (!current || !live) return null;
    return (
      <div>
        <label className="block">
          <span className="font-display font-bold">
            Terjemahanmu ({current.direction === "id-en" ? "bahasa Inggris" : "bahasa Indonesia"})
          </span>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 2600))}
            rows={rows}
            {...FIELDS.translatorEvaluate.text}
            aria-label={`Tulis terjemahan ${current.titleId} dalam bahasa ${current.direction === "id-en" ? "Inggris" : "Indonesia"}`}
            placeholder={current.direction === "id-en"
              ? "Write your translation here… Tulis maknanya, bukan kata per kata."
              : "Tulis terjemahanmu di sini… Sampaikan maknanya dengan wajar."}
            className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[16px] font-semibold leading-relaxed"
          />
        </label>
        <p className="mt-2 text-sm font-black text-[var(--dim)]">
          {wordCount} kata · sumber {live.sourceWords} kata · draf tersimpan otomatis
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Makna kunci yang sudah terbawa">
          {live.units.map((unit) => (
            <span
              key={unit.label}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-bold ${
                unit.ok
                  ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {unit.ok ? <Check size={14} /> : <X size={14} />} {unit.label}
            </span>
          ))}
        </div>
        <div className="mt-3">
          <button
            type="button"
            aria-pressed={showGloss}
            onClick={() => setShowGloss(!showGloss)}
            className={`flex items-center gap-1.5 rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
              showGloss
                ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            <Lightbulb size={16} /> Kamus kecil
          </button>
          {showGloss && (
            <div className="anim-slide-up mt-2.5">
              <p className="text-sm font-semibold text-[var(--dim)]">
                Penerjemah boleh membuka kamus. Frasa kunci tugas ini;
                ketuk untuk menyisipkan ke terjemahanmu.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {current.review.map((r) => {
                  const phrase = current.direction === "id-en" ? r.en : r.id;
                  return (
                    <button
                      key={r.en}
                      type="button"
                      onClick={() => insertGloss(phrase)}
                      aria-label={`Sisipkan frasa ${phrase}, artinya ${current.direction === "id-en" ? r.id : r.en}`}
                      className="rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left"
                    >
                      <span className="block font-display font-bold leading-tight">{r.en}</span>
                      <span className="block text-[13px] font-semibold text-[var(--dim)]">{r.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  function issueList(result: TranslatorCheckResult) {
    return (
      <div className="grid gap-2.5">
        {result.strengths.map((s) => (
          <p key={s} className="flex items-start gap-2 rounded-2xl bg-[var(--good-bg)] px-4 py-3 font-semibold leading-snug text-[var(--good-text)]">
            <Check size={19} className="mt-0.5 shrink-0" /> {s}
          </p>
        ))}
        {result.issues.map((issue) => (
          <div key={issue.id} className="eq-card px-4 py-3">
            {issue.wrong && issue.correct && (
              <p className="font-semibold leading-snug">
                <span className="rounded bg-[var(--bad-bg)] px-1.5 py-0.5 text-[var(--bad-text)] line-through decoration-2">
                  {issue.wrong}
                </span>{" "}
                →{" "}
                <span className="rounded bg-[var(--good-bg)] px-1.5 py-0.5 font-black text-[var(--good-text)]">
                  {issue.correct}
                </span>
              </p>
            )}
            <p className="mt-1 font-semibold leading-snug text-[var(--dim)]">
              {issue.whyId}
            </p>
          </div>
        ))}
        {result.issues.length === 0 && (
          <p className="rounded-2xl bg-[var(--good-bg)] px-4 py-3 font-semibold text-[var(--good-text)]">
            Cek aturan tidak menemukan masalah. Tetap bandingkan dengan acuan
            dan baca sekali lagi sebelum selesai.
          </p>
        )}
      </div>
    );
  }

  function choicesCard() {
    if (!current) return null;
    return (
      <section className="eq-card mt-4 px-4 py-3.5" aria-label="Alasan pilihan kata">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold">
          <BookOpen size={20} className="text-[#0b4a6b]" /> Kenapa Pilihan Kata Ini?
        </h3>
        <div className="mt-2 grid gap-2">
          {current.choices.map((c) => (
            <p key={c.phrase} className="rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5 font-semibold leading-snug">
              <strong>{c.phrase}</strong> — {c.whyId}
            </p>
          ))}
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer font-display font-bold text-[var(--blue-dark)]">
            Bandingkan dengan terjemahan acuan
          </summary>
          <p className="mt-2 whitespace-pre-line rounded-2xl bg-[var(--info-bg)] px-3.5 py-3 font-semibold leading-relaxed text-[var(--info-text)]">
            {current.reference}
          </p>
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">
            Acuan ini satu versi yang benar, bukan satu-satunya. Versimu yang
            berbeda tetapi maknanya utuh dan wajar tetap benar.
          </p>
        </details>
      </section>
    );
  }

  return (
    <div ref={scrollRef} className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-32 pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={backToList}
              aria-label="Kembali ke daftar tugas translator"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-bold leading-tight">
                Tahap {current.stage} · {TRANSLATOR_GENRE_LABEL[current.genre]} · {current.titleId}
              </p>
              <p className="truncate text-sm font-semibold text-[var(--dim)]">
                {stepLabel} · {DIRECTION_LABEL[current.direction]} · {current.level}
              </p>
            </div>
          </div>

          {step === "contoh" && (
            <div className="mt-4">
              <SpeechRow guide="teacher" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  {current.contextId} {current.briefId}
                </p>
              </SpeechRow>

              <section className="eq-card mt-4 px-4 py-3.5" aria-label="Contoh sejenis">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <Sparkles size={20} className="text-[var(--gold-dark)]" /> Contoh Sejenis
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-[16px] font-semibold leading-relaxed">
                  {current.example.source}
                </p>
                <p className="mt-2 whitespace-pre-line rounded-2xl bg-[var(--info-bg)] px-3.5 py-3 font-semibold leading-relaxed text-[var(--info-text)]">
                  {current.example.translation}
                </p>
                <p className="mt-2 font-semibold leading-snug text-[var(--dim)]">
                  {current.example.whyId}
                </p>
                <MateriDibacakan
                  text={current.example.whyId}
                  lang="id"
                  label="Dengarkan alasan contoh"
                />
              </section>

              <div className="mt-3">{sourceCard()}</div>

              <button
                type="button"
                onClick={() => setStep("tulis")}
                className="btn3d mt-4 w-full rounded-2xl bg-[#0b4a6b] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
              >
                {text.trim() ? "Lanjut Menerjemahkan Drafku" : "Saya Siap Menerjemahkan"}
              </button>
            </div>
          )}

          {step === "tulis" && (
            <div className="mt-4">
              {sourceCard()}
              <div className="mt-4">{editor(8)}</div>
              <button
                type="button"
                disabled={wordCount < 3}
                onClick={() => {
                  setFirstResult(checkTranslation(current, text));
                  setAi(null);
                  setAiNote("");
                  setStep("umpan");
                }}
                className="btn3d mt-4 w-full rounded-2xl bg-[#0b4a6b] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white disabled:opacity-50"
                style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
              >
                Periksa Terjemahanku
              </button>
              {wordCount < 3 && (
                <p className="mt-2 text-center text-sm font-bold text-[var(--dim)]">
                  Tulis dulu terjemahanmu, lalu periksa.
                </p>
              )}
            </div>
          )}

          {step === "umpan" && firstResult && (
            <div className="mt-4">
              <section className="eq-card px-4 py-4 text-center" aria-label="Hasil cek aturan">
                <p className="font-display text-5xl font-black leading-none">
                  {firstResult.score}
                </p>
                <p className="mt-1 font-bold text-[var(--dim)]">
                  skor makna kunci · {firstResult.unitsOk}/{firstResult.units.length} makna utuh
                  {firstResult.keep.length > 0
                    ? ` · nama/angka ${firstResult.keep.filter((x) => x.ok).length}/${firstResult.keep.length}`
                    : ""}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-snug text-[var(--dim)]">
                  Cek aturan memeriksa makna kunci, jebakan harfiah yang
                  dikenal, dan nama/angka wajib. Nuansa, nada, dan grammar
                  keseluruhan dinilai Bu Ratna AI bila kamu memintanya —
                  skor ini bukan vonis kemampuan translator.
                </p>
              </section>

              <div className="mt-4">{issueList(firstResult)}</div>
              {choicesCard()}

              <section className="mt-4" aria-label="Umpan balik AI Bu Ratna">
                {!ai?.evaluation && (
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => void askAi()}
                    className="btn3d flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
                    style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                  >
                    <Sparkles size={21} />
                    {aiLoading ? "Bu Ratna sedang membaca…" : "Minta Bu Ratna AI Periksa"}
                  </button>
                )}
                {aiNote && (
                  <p className="mt-2 rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]" role="status">
                    {aiNote}
                  </p>
                )}
                {ai?.evaluation && (
                  <div className="eq-card px-4 py-3.5">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                      <Sparkles size={20} className="text-[var(--blue-dark)]" />
                      Kata Bu Ratna AI
                      <span className="text-[13px] font-bold text-[var(--dim)]">
                        {ai.via === "gemini" ? "dari API key-mu"
                          : ai.via === "server" ? "AI server website" : "AI bawaan"}
                        {ai.latency_ms ? ` · ${(ai.latency_ms / 1000).toFixed(1)} dtk` : ""}
                      </span>
                    </h3>
                    <p className="mt-1.5 font-semibold leading-snug">
                      {ai.evaluation.summary_id}
                    </p>
                    <div className="mt-3 grid gap-2">
                      {[
                        ["Akurasi makna", ai.evaluation.accuracy_label, ai.evaluation.accuracy_note],
                        ["Kealamian", ai.evaluation.naturalness_label, ai.evaluation.naturalness_note],
                        ["Nada", ai.evaluation.tone_label, ai.evaluation.tone_note],
                      ].map(([label, value, note]) => (
                        <p key={label} className="rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5 font-semibold leading-snug">
                          <strong>{label}: {value}.</strong> {note}
                        </p>
                      ))}
                    </div>
                    {ai.evaluation.strengths.length > 0 && (
                      <ul className="mt-3 grid gap-1.5">
                        {ai.evaluation.strengths.map((s) => (
                          <li key={s} className="flex items-start gap-2 font-semibold leading-snug">
                            <Check size={18} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" /> {s}
                          </li>
                        ))}
                      </ul>
                    )}
                    {ai.evaluation.mistakes.length > 0 && (
                      <div className="mt-3 grid gap-2.5">
                        {ai.evaluation.mistakes.map((m) => (
                          <div key={`${m.wrong}-${m.correct}`} className="rounded-2xl border-2 border-[var(--border)] px-3.5 py-2.5">
                            <p className="font-semibold leading-snug">
                              <span className="rounded bg-[var(--bad-bg)] px-1.5 py-0.5 text-[var(--bad-text)] line-through decoration-2">{m.wrong}</span>
                              {" → "}
                              <span className="rounded bg-[var(--good-bg)] px-1.5 py-0.5 font-black text-[var(--good-text)]">{m.correct}</span>
                            </p>
                            <p className="mt-1 font-semibold leading-snug text-[var(--dim)]">{m.why_id}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <details className="mt-3">
                      <summary className="cursor-pointer font-display font-bold text-[var(--blue-dark)]">
                        Lihat versi revisi Bu Ratna (untuk dibandingkan, bukan disalin)
                      </summary>
                      <p className="mt-2 whitespace-pre-line rounded-2xl bg-[var(--info-bg)] px-3.5 py-3 font-semibold leading-relaxed text-[var(--info-text)]">
                        {ai.evaluation.revised_version}
                      </p>
                    </details>
                    <p className="mt-3 flex items-start gap-2 font-semibold leading-snug">
                      <RotateCcw size={19} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
                      {ai.evaluation.next_step_id}
                    </p>
                  </div>
                )}
              </section>

              <button
                type="button"
                onClick={() => { setRechecked(false); setStep("revisi"); }}
                className="btn3d mt-4 w-full rounded-2xl bg-[#0b4a6b] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
              >
                Perbaiki &amp; Tulis Ulang
              </button>
            </div>
          )}

          {step === "revisi" && firstResult && (
            <div className="mt-4">
              <SpeechRow guide="teacher" mood="encourage" size={48}>
                <p className="font-semibold leading-snug">
                  Skor makna kuncimu {firstResult.score}. Perbaiki satu per
                  satu dari umpan balik tadi, lalu periksa ulang. Penerjemah
                  sungguhan selalu merevisi; di situlah kualitas lahir.
                </p>
              </SpeechRow>
              <div className="mt-4">{sourceCard()}</div>
              <div className="mt-4">{editor(8)}</div>

              {rechecked && finalResult && (
                <section className="anim-slide-up mt-4" aria-label="Hasil periksa ulang">
                  <p className="rounded-2xl bg-[var(--info-bg)] px-4 py-3 text-center font-display text-lg font-bold text-[var(--info-text)]">
                    Skor makna kunci: {firstResult.score} → {finalResult.score}
                    {finalResult.score > firstResult.score
                      ? ` (naik ${finalResult.score - firstResult.score})`
                      : finalResult.score === firstResult.score
                        ? " (tetap)"
                        : ` (turun ${firstResult.score - finalResult.score}, periksa lagi)`}
                  </p>
                  <div className="mt-3">{issueList(finalResult)}</div>
                  {!finalResult.canFinish && (
                    <p className="mt-3 rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]">
                      {finalResult.copiedSource
                        ? "Terjemahan masih menyalin bahasa sumber. Sampaikan maknanya ke bahasa tujuan dulu."
                        : "Terjemahan masih terlalu pendek dibanding sumbernya. Lengkapi makna yang tertinggal, lalu periksa ulang."}
                    </p>
                  )}
                </section>
              )}

              <button
                type="button"
                onClick={() => {
                  setFinalResult(checkTranslation(current, text));
                  setRechecked(true);
                }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--blue)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                Periksa Ulang
              </button>
              {rechecked && finalResult?.canFinish && (
                <button
                  type="button"
                  onClick={finishTask}
                  className="btn3d anim-slide-up mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                >
                  Selesai &amp; Simpan
                </button>
              )}
            </div>
          )}

          {step === "selesai" && finalResult && (
            <div className="mt-6 text-center">
              <div className="flex justify-center gap-1" aria-label={`Skor akhir ${finalResult.score} dari 100`}>
                {[20, 40, 60, 80, 100].map((at) => (
                  <Star
                    key={at}
                    size={34}
                    className={finalResult.score >= at ? "text-[var(--gold)]" : "text-[var(--border)]"}
                    fill={finalResult.score >= at ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold leading-tight">
                Terjemahan selesai!
              </h3>
              <p className="mt-1 font-semibold text-[var(--dim)]">
                Skor makna kunci {firstResult?.score ?? finalResult.score} → {finalResult.score}
                {" · "}+{xpGained} XP · {reviewCount} frasa masuk Review Ingatan
                (8 jam, lalu 2, 4, 7, 14, 30, 90 hari).
              </p>
              <div className="mt-4 text-left">
                <SpeechRow guide="teacher" mood="celebrate" size={52}>
                  <p className="font-semibold leading-snug">
                    {finalResult.score >= 85
                      ? "Maknanya utuh dan pilihan katamu tepat. Frasa kuncinya akan muncul lagi di Review Ingatan supaya nempel."
                      : "Kamu menerjemahkan, memeriksa, dan memperbaikinya sendiri. Itu proses penerjemah sungguhan; frasa kuncinya akan diulang berjarak."}
                  </p>
                </SpeechRow>
              </div>
              <button
                type="button"
                onClick={() => openTask(nextTranslator(
                  [...doneIds, current.id], current.level, focusWords,
                ))}
                className="btn3d mt-5 w-full rounded-2xl bg-[#0b4a6b] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
              >
                Lanjut Tugas Berikutnya
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-display text-lg font-bold"
              >
                Kembali ke Daftar Tugas
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

