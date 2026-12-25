import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, Check, ChevronDown, Clock, Lightbulb, PenLine, Play,
  RotateCcw, Sparkles, Star, X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

const FIELDS = {
  writingEvaluate: { text: { name: "text", maxLength: 2600, required: true } },
};
import { difficultyLabel, srsFocusWords, type GameState } from "./game";
import { MateriDibacakan } from "./LessonRunner";
import { SpeechRow } from "./Mascot";
import { stopSpeaking } from "./speech";
import {
  WRITING_GENRE_LABEL, WRITING_LEVELS, WRITING_STATS, WRITING_TASKS,
  checkWriting, nextWriting, writingById, writingFocusWords,
  writingUsesFocusWord, writingWordCount,
  type WritingCheckResult, type WritingLevel, type WritingTask,
} from "./writing";

// Writing Studio (r39): menulis bebas bertingkat A1-C1, satu pintu.
// Tombol utama memilihkan tugas berikutnya sesuai level dan progres;
// daftar lengkap di bawahnya tanpa kunci. Alur tiap tugas tetap:
// contoh + rumus dulu -> tulis sendiri (bantuan kata seperlunya,
// dibuka hanya bila dibutuhkan) -> umpan balik jujur cek aturan
// (+ AI Qori bila diminta) -> perbaiki dan tulis ulang -> selesai,
// pola penting masuk Review Ingatan. Layar lazy, tidak ada
// permintaan jaringan sebelum tombol AI/dengar diketuk.

type Step = "contoh" | "tulis" | "umpan" | "revisi" | "selesai";
type HelpTab = "ulangan" | "awalan" | "kata" | "penghubung";
type AiResult = ApiResponse<typeof api, "writingEvaluate">;

export type WritingReviewItem = { en: string; id: string; correct: boolean };

export function WritingStudio({
  state, initialLevel, initialTaskId, checkpointId,
  onClose, onDraft, onFinish, onNextStep,
}: {
  state: GameState;
  initialLevel?: WritingLevel;
  initialTaskId?: string;
  checkpointId?: string;
  onClose: () => void;
  /** Draf tersimpan otomatis agar tulisan tidak hilang. */
  onDraft: (task: WritingTask, text: string) => void;
  /** Selesai: catat progres + XP + SRS, kembalikan XP & jumlah ulangan. */
  onFinish: (args: {
    task: WritingTask;
    text: string;
    firstScore: number;
    finalScore: number;
    checkpointId?: string;
    reviewItems: WritingReviewItem[];
  }) => { xp: number; reviewCount: number };
  /** Sesudah gerbang jalur guru: lanjut langkah berikutnya. */
  onNextStep?: () => void;
}) {
  const doneIds = useMemo(
    () => Object.entries(state.writings ?? {})
      .filter(([, v]) => v.times > 0).map(([id]) => id),
    [state.writings],
  );
  const myLevel = (initialLevel
    ?? difficultyLabel(state.difficulty)) as WritingLevel;
  const [current, setCurrent] = useState<WritingTask | null>(
    () => (initialTaskId ? writingById(initialTaskId) ?? null : null),
  );
  const [step, setStep] = useState<Step>("contoh");
  const [text, setText] = useState(
    () => (initialTaskId ? state.writings?.[initialTaskId]?.draft ?? "" : ""),
  );
  const [firstResult, setFirstResult] = useState<WritingCheckResult | null>(null);
  const [finalResult, setFinalResult] = useState<WritingCheckResult | null>(null);
  const [ai, setAi] = useState<AiResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const [helpTab, setHelpTab] = useState<HelpTab | null>(null);
  // r55: contoh bisa disembunyikan (simpul Menulis Unit 1), supaya
  // menulis tiga baris sendiri tanpa membaca contoh terus.
  const [showModel, setShowModel] = useState(true);
  // r66: satu contoh kalimat dulu; contoh lengkap hanya bila diminta.
  const [showFullModel, setShowFullModel] = useState(false);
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
    const saved = state.writings?.[current.id]?.draft ?? "";
    if (text === saved) return undefined;
    const timer = setTimeout(() => onDraft(current, text), 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, current?.id, step]);

  const focusWords = useMemo(() => srsFocusWords(state, 12), [state]);
  const focusItems = useMemo(() => focusWords.flatMap((en) => {
    const item = (state.srs ?? []).find(
      (m) => m.en.toLowerCase() === en.toLowerCase());
    return item ? [{ en: item.en, id: item.id }] : [];
  }), [focusWords, state.srs]);
  const next = nextWriting(doneIds, myLevel, focusWords);
  const nextFocus = writingFocusWords(next, focusWords);
  const allDone = doneIds.length >= WRITING_TASKS.length;
  const live = current ? checkWriting(current, text) : null;

  function openTask(task: WritingTask) {
    stopSpeaking();
    finishedRef.current.delete(task.id);
    setCurrent(task);
    setStep("contoh");
    setText(state.writings?.[task.id]?.draft ?? "");
    setFirstResult(null);
    setFinalResult(null);
    setAi(null);
    setAiNote("");
    setHelpTab(null);
    setShowModel(true);
    setShowFullModel(false);
    setRechecked(false);
    setXpGained(0);
    setReviewCount(0);
  }

  function backToList() {
    stopSpeaking();
    // r70: draf parsial disimpan SEKETIKA saat keluar, tidak
    // menunggu debounce 700ms yang bisa hilang bila layar ditutup.
    if (current && step !== "selesai") onDraft(current, text);
    setCurrent(null);
  }

  function insertHelp(phrase: string) {
    const el = textareaRef.current;
    const clean = phrase.replace(/…/g, "").trim();
    if (!el) {
      setText((t) => `${t}${t && !/\s$/.test(t) ? " " : ""}${clean} `);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const prefix = before && !/[\s\n]$/.test(before) ? " " : "";
    const inserted = `${prefix}${clean} `;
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
      const result = await api.writingEvaluate({
        taskTitle: current.title,
        genre: WRITING_GENRE_LABEL[current.genre],
        level: current.level,
        promptId: current.promptId,
        checklist: current.checklist.map((c) => c.label),
        formula: current.formula,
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

  function buildReviewItems(
    task: WritingTask, hasilAkhir?: WritingCheckResult,
  ): WritingReviewItem[] {
    // Kata ulangan yang benar-benar dipakai di tulisan akhir dihitung
    // sebagai ingatan yang terbukti, jadi jadwal SRS-nya diperbarui.
    const usedFocus = focusItems
      .filter((item) => writingUsesFocusWord(text, item.en))
      .map((item) => ({ ...item, correct: true }));
    const items: WritingReviewItem[] = [
      ...usedFocus,
      ...task.review.map((r) => ({ en: r.en, id: r.id, correct: true })),
    ];
    const finalIds = new Set(
      ((hasilAkhir ?? finalResult)?.issues ?? []).map((i) => i.id));
    for (const issue of firstResult?.issues ?? []) {
      if (!issue.wrong || !issue.correct) continue;
      if (issue.id.startsWith("missing-")) continue;
      // Pola mekanik (huruf besar, tanda baca) bukan kartu ulangan.
      if (["capital-start", "capital-i", "end-punctuation",
        "repeated-word", "indonesian-word", "copied-model",
        "too-short", "too-long", "few-sentences", "few-paragraphs",
        "few-connectors"].includes(issue.id)) continue;
      items.push({
        en: issue.correct,
        id: `Bukan "${issue.wrong}" — ${issue.whyId}`,
        correct: !finalIds.has(issue.id),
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
    if (!current) return;
    // r70 temuan vision r69: Menulis "hariku" macet tanpa tombol
    // selesai karena tombolnya hanya muncul sesudah periksa ulang
    // DAN syarat panjang terpenuhi. Sekarang tombol selesai selalu
    // ada di langkah umpan balik/revisi; skor dihitung jujur dari
    // tulisan apa adanya (pendek = skor lebih kecil, bukan macet),
    // dan progresnya tersimpan. Satu-satunya penahan: menyalin
    // contoh persis, yang memang belum menulis sendiri.
    const hasil = checkWriting(current, text);
    setFinalResult(hasil);
    setRechecked(true);
    if (hasil.copiedModel) {
      // Jangan diam: bawa ke revisi, peringatan menyalin contoh
      // tampil di sana dan tulisan bisa diubah dengan milik sendiri.
      setStep("revisi");
      return;
    }
    if (!finishedRef.current.has(current.id)) {
      finishedRef.current.add(current.id);
      const result = onFinish({
        task: current,
        text,
        firstScore: firstResult?.score ?? hasil.score,
        finalScore: hasil.score,
        checkpointId,
        reviewItems: buildReviewItems(current, hasil),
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
          <div className="mx-auto w-full max-w-xl px-4 pb-32 md:max-w-[680px] lg:max-w-[840px] pt-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Kembali"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>

            <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">
              Writing Studio
            </h2>
            <p className="font-semibold text-[var(--dim)]">
              {WRITING_STATS.totalTasks} tugas menulis bebas A1–C1: kalimat,
              paragraf, pesan, email, cerita, pendapat, esai pendek.
              Contoh dan rumus dulu, lalu tulis sendiri, perbaiki, tulis ulang.
            </p>

            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  {allDone
                    ? "Semua tugas menulis sudah selesai. Hebat! Ulangi yang paling menantang, atau naikkan levelmu di pelajaran."
                    : `Satu tombol saja: aku pilihkan tugas berikutnya untuk level ${myLevel}. Contohnya kuberi dulu, bantuan kata ada kalau kamu butuh.`}
                </p>
              </SpeechRow>
            </div>

            <button
              type="button"
              onClick={() => openTask(next)}
              aria-label={`${doneIds.length > 0 ? "Lanjut menulis" : "Mulai menulis"}: ${next.titleId}, level ${next.level}, ${WRITING_GENRE_LABEL[next.genre]}, target ${next.minWords} sampai ${next.maxWords} kata`}
              className="btn3d mt-4 flex w-full items-center gap-3 rounded-3xl bg-[var(--accent)] px-5 py-4 text-left text-white"
            >
              <Play size={30} fill="currentColor" className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {doneIds.length > 0 ? "Lanjut Menulis" : "Mulai Menulis"}
                </span>
                <span className="block font-semibold leading-snug">
                  {next.level} · {WRITING_GENRE_LABEL[next.genre]} · {next.titleId}
                </span>
                <span className="block text-sm font-semibold opacity-90">
                  target {next.minWords}–{next.maxWords} kata · ±{next.minutes} menit
                </span>
                {nextFocus.length > 0 && (
                  <span className="mt-1 block text-sm font-bold leading-snug">
                    Kata ulanganmu bisa dipakai lagi: {nextFocus.join(", ")}
                  </span>
                )}
              </span>
            </button>

            <p className="mt-3 text-center font-display font-bold text-[var(--dim)]">
              Selesai {doneIds.length} dari {WRITING_TASKS.length} tugas
            </p>
            <div
              className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={doneIds.length}
              aria-valuemin={0}
              aria-valuemax={WRITING_TASKS.length}
              aria-label={`Progres menulis ${doneIds.length} dari ${WRITING_TASKS.length}`}
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${(doneIds.length / WRITING_TASKS.length) * 100}%` }}
              />
            </div>

            {WRITING_LEVELS.map((level) => {
              const stat = WRITING_STATS.perLevel.find((x) => x.level === level);
              return (
                <section key={level} className="mt-6" aria-label={`Tugas menulis level ${level}`}>
                  <h3 className="font-display text-lg font-bold">
                    Level {level}
                    <span className="ml-2 text-sm font-semibold text-[var(--dim)]">
                      target {stat?.minWords}–{stat?.maxWords} kata
                    </span>
                  </h3>
                  <div className="mt-2 grid gap-2.5">
                    {WRITING_TASKS.filter((t) => t.level === level).map((t) => {
                      const rec = state.writings?.[t.id];
                      const done = (rec?.times ?? 0) > 0;
                      const hasDraft = Boolean(rec?.draft?.trim()) && !done;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => openTask(t)}
                          aria-label={`Tulis ${t.titleId}, level ${t.level}, ${WRITING_GENRE_LABEL[t.genre]}, target ${t.minWords} sampai ${t.maxWords} kata${done ? `, sudah selesai, terbaik ${rec?.best}` : hasDraft ? ", draf tersimpan" : ""}`}
                          className="eq-row flex w-full items-center gap-3 px-3 py-3 text-left"
                        >
                          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white ${done ? "bg-[var(--accent)]" : "bg-[#ff86d0]"}`}>
                            {done ? <Check size={22} /> : <PenLine size={22} />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-display text-base font-bold leading-tight">
                              {t.titleId}
                            </span>
                            <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
                              {WRITING_GENRE_LABEL[t.genre]} · {t.minWords}–{t.maxWords} kata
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
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---------- Satu tugas ----------
  const stepLabel = step === "contoh" ? "Langkah 1 · Contoh & rumus"
    : step === "tulis" ? "Langkah 2 · Tulis sendiri"
      : step === "umpan" ? "Langkah 3 · Umpan balik"
        : step === "revisi" ? "Langkah 4 · Perbaiki & tulis ulang"
          : "Selesai";
  const wordCount = writingWordCount(text);
  const targetPct = Math.min(100, Math.round((wordCount / current.minWords) * 100));

  function helpPanel() {
    if (!current) return null;
    const tabs: { id: HelpTab; label: string }[] = [
      ...(focusItems.length > 0
        ? [{ id: "ulangan" as const, label: "Kata ulanganmu" }]
        : []),
      { id: "awalan", label: "Awalan kalimat" },
      { id: "kata", label: "Kata bantu" },
      { id: "penghubung", label: "Penghubung" },
    ];
    return (
      <div className="mt-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Bantuan menulis seperlunya">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={helpTab === tab.id}
              onClick={() => setHelpTab(helpTab === tab.id ? null : tab.id)}
              className={`flex items-center gap-1.5 rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
                helpTab === tab.id
                  ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              <Lightbulb size={16} /> {tab.label}
            </button>
          ))}
        </div>
        {helpTab === "ulangan" && (
          <div className="anim-slide-up mt-2.5">
            <p className="text-sm font-semibold text-[var(--dim)]">
              Pakai 1–3 kata ini di tulisanmu kalau cocok. Tidak wajib dan
              tidak mengurangi skor; kalau dipakai, jadwal ulangannya
              diperbarui.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {focusItems.map((h) => {
                const used = writingUsesFocusWord(text, h.en);
                return (
                  <button
                    key={h.en}
                    type="button"
                    onClick={() => insertHelp(h.en)}
                    aria-label={`Sisipkan kata ulangan ${h.en}, artinya ${h.id}${used ? ", sudah dipakai" : ""}`}
                    className={`rounded-2xl border-2 border-b-4 px-3 py-2 text-left ${
                      used
                        ? "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)]"
                        : "border-[var(--border)] bg-[var(--surface)]"
                    }`}
                  >
                    <span className="flex items-center gap-1 font-display font-bold leading-tight">
                      {used && <Check size={16} />}{h.en}
                    </span>
                    <span className="block text-[13px] font-semibold text-[var(--dim)]">
                      {h.id}{used ? " · sudah dipakai" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {helpTab === "awalan" && (
          <div className="anim-slide-up mt-2.5 grid gap-2">
            {current.starters.map((h) => (
              <button
                key={h.en}
                type="button"
                onClick={() => insertHelp(h.en)}
                aria-label={`Sisipkan awalan: ${h.en}, artinya ${h.id}`}
                className="eq-row px-3.5 py-2.5 text-left"
              >
                <span className="block font-bold leading-snug">{h.en}</span>
                <span className="block text-sm font-semibold text-[var(--dim)]">{h.id} · ketuk untuk menyisipkan</span>
              </button>
            ))}
          </div>
        )}
        {helpTab === "kata" && (
          <div className="anim-slide-up mt-2.5 flex flex-wrap gap-2">
            {current.wordBank.map((h) => (
              <button
                key={h.en}
                type="button"
                onClick={() => insertHelp(h.en)}
                aria-label={`Sisipkan kata ${h.en}, artinya ${h.id}`}
                className="rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left"
              >
                <span className="block font-display font-bold leading-tight">{h.en}</span>
                <span className="block text-[13px] font-semibold text-[var(--dim)]">{h.id}</span>
              </button>
            ))}
          </div>
        )}
        {helpTab === "penghubung" && (
          <div className="anim-slide-up mt-2.5 flex flex-wrap gap-2">
            {current.connectors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => insertHelp(c)}
                aria-label={`Sisipkan kata penghubung ${c}`}
                className="rounded-full border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-display font-bold"
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  function editor(rows: number) {
    if (!current || !live) return null;
    return (
      <div>
        <label className="block">
          <span className="font-display font-bold">
            Tulisanmu ({WRITING_GENRE_LABEL[current.genre]} {current.level})
          </span>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 2600))}
            rows={rows}
            {...FIELDS.writingEvaluate.text}
            aria-label={`Tulis ${current.titleId} dalam bahasa Inggris`}
            placeholder="Write in English here… Tulis dengan katamu sendiri."
            className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-[16px] font-semibold leading-relaxed"
          />
        </label>
        <div className="mt-2 flex items-center gap-3">
          <div
            className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]"
            role="progressbar"
            aria-valuenow={Math.min(wordCount, current.minWords)}
            aria-valuemin={0}
            aria-valuemax={current.minWords}
            aria-label={`${wordCount} dari target minimal ${current.minWords} kata`}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${targetPct}%` }}
            />
          </div>
          <p className="shrink-0 text-sm font-black text-[var(--dim)]">
            {wordCount}/{current.minWords}–{current.maxWords} kata · {live.sentences}/{current.minSentences} kalimat
          </p>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Isi wajib tugas">
          {live.checklist.map((c) => (
            <span
              key={c.label}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-bold ${
                c.ok
                  ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {c.ok ? <Check size={14} /> : <X size={14} />} {c.label}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[13px] font-semibold text-[var(--dim)]">
          Draf tersimpan otomatis. Bantuan di bawah hanya dibuka kalau kamu butuh.
        </p>
        {helpPanel()}
      </div>
    );
  }

  function issueList(result: WritingCheckResult) {
    // r66: umpan balik maksimal dua blok — satu kekuatan dan satu
    // perbaikan terpenting dulu, bukan daftar panjang yang membingungkan.
    const strengths = result.strengths.slice(0, 1);
    const issues = result.issues.slice(0, strengths.length ? 1 : 2);
    return (
      <div className="grid gap-2.5">
        {strengths.map((s) => (
          <p key={s} className="flex items-start gap-2 rounded-2xl bg-[var(--good-bg)] px-4 py-3 font-semibold leading-snug text-[var(--good-text)]">
            <Check size={19} className="mt-0.5 shrink-0" /> {s}
          </p>
        ))}
        {issues.map((issue) => (
          <div key={issue.id} className="eq-card px-4 py-3">
            {issue.wrong && (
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
            Cek aturan tidak menemukan masalah. Tetap baca sekali lagi keras-keras sebelum selesai.
          </p>
        )}
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-32 md:max-w-[680px] lg:max-w-[840px] pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={backToList}
              aria-label="Kembali ke daftar tugas menulis"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-bold leading-tight">
                {current.level} · {WRITING_GENRE_LABEL[current.genre]} · {current.titleId}
              </p>
              <p className="truncate text-sm font-semibold text-[var(--dim)]">
                {stepLabel} · target {current.minWords}–{current.maxWords} kata
              </p>
            </div>
          </div>

          {step === "contoh" && (
            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">{current.promptId}</p>
              </SpeechRow>

              <section className="eq-card mt-4 px-4 py-3.5" aria-label="Rumus tulisan ini">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                  <BookOpen size={20} className="text-[var(--blue-dark)]" /> Rumusnya
                </h3>
                <p className="mt-1.5 whitespace-pre-line rounded-2xl bg-[var(--info-bg)] px-3.5 py-3 font-bold leading-relaxed text-[var(--info-text)]">
                  {current.formula}
                </p>
                <p className="mt-2 font-semibold leading-snug text-[var(--dim)]">
                  {current.formulaId}
                </p>
                <MateriDibacakan
                  text={current.formulaId}
                  lang="id"
                  label="Dengarkan penjelasan rumus"
                />
                <ol className="mt-3 grid gap-1.5">
                  {current.steps.map((s, i) => (
                    <li key={s} className="flex items-start gap-2.5 font-semibold leading-snug">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-display text-sm font-black text-white">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </section>

              <section className="eq-card mt-3 px-4 py-3.5" aria-label="Contoh tulisan">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                    <Sparkles size={20} className="text-[var(--gold-dark)]" /> Contohnya
                  </h3>
                  <button
                    type="button"
                    aria-pressed={!showModel}
                    aria-label={showModel ? "Sembunyikan contoh tulisan" : "Tampilkan contoh tulisan"}
                    onClick={() => setShowModel(!showModel)}
                    className="shrink-0 rounded-full border-2 border-b-[3px] border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-[13px] font-bold text-[var(--dim)]"
                  >
                    {showModel ? "Sembunyikan contoh" : "Lihat contoh lagi"}
                  </button>
                </div>
                {showModel ? (
                  <>
                    <p className="mt-1.5 whitespace-pre-line text-[16px] font-semibold leading-relaxed">
                      {showFullModel
                        ? current.model
                        : current.model.split(/(?<=[.!?])\s+/)[0]}
                    </p>
                    {!showFullModel && current.model.split(/(?<=[.!?])\s+/).length > 1 && (
                      <button
                        type="button"
                        onClick={() => setShowFullModel(true)}
                        className="mt-1 font-display text-sm font-bold text-[var(--blue-dark)] underline"
                      >
                        Lihat contoh lengkapnya
                      </button>
                    )}
                    <MateriDibacakan
                      text={current.model}
                      lang="en"
                      label="Dengarkan contoh tulisan"
                    />
                    <p className="mt-2 rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5 text-sm font-semibold leading-snug text-[var(--dim)]">
                      {current.modelId}
                    </p>
                    <p className="mt-2 text-sm font-bold text-[var(--dim)]">
                      Satu contoh dulu. Tulis satu kalimat versimu sendiri,
                      periksa, lalu tambah kalimat lain kalau mau — tidak
                      wajib semuanya sekaligus, dan tidak harus persis sama
                      dengan contoh. Huruf besar dan tanda baca ditoleransi.
                    </p>
                  </>
                ) : (
                  <p className="mt-1.5 text-sm font-semibold leading-snug text-[var(--dim)]">
                    Contoh disembunyikan. Coba tulis dari ingatanmu; kalau
                    macet, ketuk Lihat contoh lagi.
                  </p>
                )}
              </section>

              <button
                type="button"
                onClick={() => setStep("tulis")}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                {text.trim() ? "Lanjut Menulis Drafku" : "Saya Siap Menulis"}
              </button>
            </div>
          )}

          {step === "tulis" && (
            <div className="mt-4">
              <p className="rounded-2xl bg-[var(--info-bg)] px-4 py-3 font-semibold leading-snug text-[var(--info-text)]">
                {current.promptId}
              </p>
              <div className="mt-4">{editor(10)}</div>
              <button
                type="button"
                disabled={wordCount < 3}
                onClick={() => {
                  setFirstResult(checkWriting(current, text));
                  setAi(null);
                  setAiNote("");
                  setStep("umpan");
                }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Periksa Tulisanku
              </button>
              {wordCount < 3 && (
                <p className="mt-2 text-center text-sm font-bold text-[var(--dim)]">
                  Tulis satu kalimat dulu (minimal 3 kata), lalu periksa.
                  Tambah kalimat lain sesudahnya kalau mau.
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
                  skor cek aturan · {firstResult.words} kata · {firstResult.sentences} kalimat
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm font-semibold leading-snug text-[var(--dim)]">
                  Cek aturan menilai isi wajib, panjang, penghubung, huruf
                  besar/tanda baca, dan pola kesalahan khas. Makna dan
                  grammar keseluruhan dinilai Qori AI bila kamu memintanya.
                </p>
              </section>

              <div className="mt-4">{issueList(firstResult)}</div>

              <section className="mt-4" aria-label="Umpan balik AI Qori">
                {!ai?.evaluation && (
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => void askAi()}
                    className="btn3d flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
                    style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                  >
                    <Sparkles size={21} />
                    {aiLoading ? "Qori sedang membaca…" : "Minta Qori AI Periksa"}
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
                      Kata Qori AI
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
                        ["Isi tugas", ai.evaluation.task_label, ai.evaluation.task_note],
                        ["Struktur", ai.evaluation.organization_label, ai.evaluation.organization_note],
                        ["Bahasa", ai.evaluation.language_label, ai.evaluation.language_note],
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
                        Lihat versi revisi Qori (untuk dibandingkan, bukan disalin)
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
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Perbaiki &amp; Tulis Ulang
              </button>
              {/* r70: jalan selesai selalu terlihat, tidak menunggu
                  revisi/syarat panjang. Skor jujur apa adanya. */}
              <button
                type="button"
                onClick={finishTask}
                className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-display text-lg font-bold"
              >
                Selesai &amp; Simpan Sekarang
              </button>
            </div>
          )}

          {step === "revisi" && firstResult && (
            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={48}>
                <p className="font-semibold leading-snug">
                  Skor pertamamu {firstResult.score}. Perbaiki satu per satu
                  dari umpan balik tadi, lalu periksa ulang. Menulis ulang
                  inilah yang membuat polanya nempel.
                </p>
              </SpeechRow>
              <div className="mt-4">{editor(10)}</div>

              {rechecked && finalResult && (
                <section className="anim-slide-up mt-4" aria-label="Hasil periksa ulang">
                  <p className="rounded-2xl bg-[var(--info-bg)] px-4 py-3 text-center font-display text-lg font-bold text-[var(--info-text)]">
                    Skor cek aturan: {firstResult.score} → {finalResult.score}
                    {finalResult.score > firstResult.score
                      ? ` (naik ${finalResult.score - firstResult.score})`
                      : finalResult.score === firstResult.score
                        ? " (tetap)"
                        : ` (turun ${firstResult.score - finalResult.score}, periksa lagi)`}
                  </p>
                  <div className="mt-3">{issueList(finalResult)}</div>
                  {!finalResult.canFinish && (
                    <p className="mt-3 rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]">
                      {finalResult.copiedModel
                        ? "Tulisan masih terlalu mirip contoh. Ubah orang, tempat, dan kejadiannya dengan milikmu dulu, baru bisa selesai."
                        : `Tulisanmu masih pendek (target ${current.minWords} kata, ${current.minSentences} kalimat). Tambah isi supaya skornya naik — atau ketuk Selesai & Simpan di bawah, progresmu tetap tersimpan dengan skor apa adanya.`}
                    </p>
                  )}
                </section>
              )}

              <button
                type="button"
                onClick={() => {
                  setFinalResult(checkWriting(current, text));
                  setRechecked(true);
                }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--blue)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                Periksa Ulang
              </button>
              {/* r70: tombol selesai SELALU ada di revisi, sebelum
                  periksa ulang pun. Dulu ia hanya muncul sesudah
                  periksa ulang + syarat panjang, jadi tulisan pendek
                  terasa macet tanpa jalan selesai. */}
              <button
                type="button"
                onClick={finishTask}
                className="btn3d mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Selesai &amp; Simpan
              </button>
              <p className="mt-2 text-center text-sm font-bold text-[var(--dim)]">
                Boleh selesai kapan saja; skor dihitung jujur dari
                tulisanmu dan progresnya tersimpan.
              </p>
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
                Tulisan selesai!
              </h3>
              <p className="mt-1 font-semibold text-[var(--dim)]">
                Skor cek aturan {firstResult?.score ?? finalResult.score} → {finalResult.score}
                {" · "}+{xpGained} XP · {reviewCount} pola masuk Review Ingatan
                (8 jam, lalu 2, 4, 7, 14, 30, 90 hari).
              </p>
              <div className="mt-4 text-left">
                <SpeechRow guide="qori" mood="celebrate" size={52}>
                  <p className="font-semibold leading-snug">
                    {finalResult.score >= 85
                      ? "Tulisanmu rapi dan lengkap. Pola pentingnya akan muncul lagi di Review Ingatan supaya tidak hilang."
                      : "Kamu menulis, memeriksa, dan memperbaikinya sendiri. Itu cara penulis sungguhan belajar; polanya akan diulang berjarak."}
                  </p>
                </SpeechRow>
              </div>
              {checkpointId && onNextStep ? (
                <button
                  type="button"
                  onClick={onNextStep}
                  className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                >
                  Lanjut Langkah Berikutnya
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openTask(nextWriting(
                    [...doneIds, current.id], current.level, focusWords,
                  ))}
                  className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                >
                  Lanjut Tugas Berikutnya
                </button>
              )}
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
