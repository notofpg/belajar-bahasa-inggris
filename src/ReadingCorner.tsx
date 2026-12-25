import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, Check, ChevronDown, Clock, Play, Sparkles, Star, Volume2, X,
} from "lucide-react";
import {
  READINGS, READING_LEVELS, READING_STATS, nextReading, readingFocusWords,
  readingWordCount,
  type GradedReading, type ReadingGloss, type ReadingLevel,
  type ReadingQuestion,
} from "./reading";
import { difficultyLabel, srsFocusWords, type GameState } from "./game";
import { cefrRate } from "./exercises";
import { MateriDibacakan } from "./LessonRunner";
import { SpeechRow } from "./Mascot";
import { pronounceGuide } from "./pronounce";
import { speak, stopSpeaking } from "./speech";

// Reading Corner (r38): bacaan bertingkat A1-C1, satu pintu.
// Tombol utama selalu memilihkan bacaan berikutnya sesuai level dan
// progres; daftar lengkap di bawahnya untuk yang ingin memilih sendiri
// (tidak ada yang dikunci). Alur tiap bacaan tetap: kata sulit
// diajarkan dulu -> baca sambil dengar per paragraf -> pertanyaan
// pemahaman (tanpa suara, seperti soal pilihan lain) -> simpulkan.
// Kata sulit masuk SRS lewat onWordsTaught setelah diajarkan.
// Layar ini lazy: data bacaan tidak masuk bundel awal, dan suara AI
// hanya diminta saat tombol dengar diketuk (per paragraf), jadi
// ringan internet.

type Step = "kata" | "baca" | "soal" | "simpul" | "selesai";

const WPM: Record<ReadingLevel, number> = {
  A1: 55, A2: 75, B1: 95, B2: 115, C1: 135,
};

function minutesOf(r: GradedReading): number {
  return Math.max(2, Math.ceil(readingWordCount(r) / WPM[r.level]) + 2);
}

/** Bentuk kata dalam teks untuk kata sulit (bird->birds, fix->fixes). */
function glossForms(en: string): string[] {
  const base = en.toLowerCase();
  return [
    base, `${base}s`, `${base}es`, `${base}d`, `${base}ed`, `${base}ing`,
    base.endsWith("e") ? `${base.slice(0, -1)}ing` : base,
  ];
}

export function ReadingCorner({
  state, initialLevel, onClose, onWordsTaught, onFinish,
}: {
  state: GameState;
  initialLevel?: ReadingLevel;
  onClose: () => void;
  /** Kata sulit selesai diajarkan: masukkan ke SRS + kosakata. */
  onWordsTaught: (reading: GradedReading) => void;
  /** Bacaan selesai: catat progres + XP, kembalikan XP yang didapat. */
  onFinish: (reading: GradedReading, correct: number, total: number) => number;
}) {
  const doneIds = useMemo(
    () => Object.keys(state.readings ?? {}),
    [state.readings],
  );
  const myLevel = (initialLevel
    ?? difficultyLabel(state.difficulty)) as ReadingLevel;
  const [current, setCurrent] = useState<GradedReading | null>(null);
  const [step, setStep] = useState<Step>("kata");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [ownSummary, setOwnSummary] = useState("");
  const [xpGained, setXpGained] = useState(0);
  const [tappedGloss, setTappedGloss] = useState<ReadingGloss | null>(null);
  const taughtRef = useRef<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // Pindah bacaan/langkah selalu mulai dari atas, bukan sisa guliran
  // langkah sebelumnya (tombol lanjut ada di bawah).
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step, current?.id]);
  const finishedRef = useRef<Set<string>>(new Set());

  const focusWords = useMemo(() => srsFocusWords(state, 12), [state]);
  const next = nextReading(doneIds, myLevel, focusWords);
  const nextFocus = readingFocusWords(next, focusWords);
  const allDone = doneIds.length >= READINGS.length;

  function openReading(r: GradedReading) {
    stopSpeaking();
    // Mengulang bacaan yang sama adalah penyelesaian baru (XP
    // pengulangan + times bertambah); penanda hanya mencegah
    // pencatatan ganda dalam satu penyelesaian yang sama.
    finishedRef.current.delete(r.id);
    setCurrent(r);
    setStep("kata");
    setQIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setOwnSummary("");
    setXpGained(0);
    setTappedGloss(null);
  }

  function backToList() {
    stopSpeaking();
    setCurrent(null);
  }

  function answer(question: ReadingQuestion, option: string) {
    if (selected !== null) return;
    setSelected(option);
    if (option === question.answer) setCorrectCount((n) => n + 1);
  }

  function finishReading() {
    if (!current) return;
    const total = current.questions.length + 1;
    if (!finishedRef.current.has(current.id)) {
      finishedRef.current.add(current.id);
      setXpGained(onFinish(current, correctCount, total));
    }
    setStep("selesai");
  }

  // ---------- Daftar bacaan (satu pintu) ----------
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
              Reading Corner
            </h2>
            <p className="font-semibold text-[var(--dim)]">
              {READING_STATS.totalTexts} bacaan bertingkat A1–C1,{" "}
              {READING_STATS.totalWords.toLocaleString("id-ID")} kata. Panjangnya
              naik pelan-pelan: A1 sekitar {READING_STATS.perLevel[0]?.avg} kata,
              C1 sekitar {READING_STATS.perLevel[4]?.avg} kata.
            </p>

            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  {allDone
                    ? "Semua bacaan sudah kamu selesaikan. Hebat! Ulangi yang paling kamu suka, atau naikkan levelmu di pelajaran."
                    : `Satu tombol saja: aku pilihkan bacaan berikutnya untuk level ${myLevel}. Kata sulitnya kuajarkan dulu, baru kamu membaca sambil mendengar.`}
                </p>
              </SpeechRow>
            </div>

            <button
              type="button"
              onClick={() => openReading(next)}
              aria-label={`${doneIds.length > 0 ? "Lanjut membaca" : "Mulai membaca"}: ${next.title}, level ${next.level}, ${readingWordCount(next)} kata`}
              className="btn3d mt-4 flex w-full items-center gap-3 rounded-3xl bg-[var(--accent)] px-5 py-4 text-left text-white"
            >
              <Play size={30} fill="currentColor" className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {doneIds.length > 0 ? "Lanjut Membaca" : "Mulai Membaca"}
                </span>
                <span className="block font-semibold leading-snug">
                  {next.level} · {next.title} — {next.titleId}
                </span>
                <span className="block text-sm font-semibold opacity-90">
                  {readingWordCount(next)} kata · ±{minutesOf(next)} menit ·{" "}
                  {next.gloss.length} kata baru masuk Review Ingatan
                </span>
                {nextFocus.length > 0 && (
                  <span className="mt-1 block text-sm font-bold leading-snug">
                    Kata ulanganmu muncul lagi di sini: {nextFocus.join(", ")}
                  </span>
                )}
              </span>
            </button>

            <p className="mt-3 text-center font-display font-bold text-[var(--dim)]">
              Selesai {doneIds.length} dari {READINGS.length} bacaan
            </p>
            <div
              className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={doneIds.length}
              aria-valuemin={0}
              aria-valuemax={READINGS.length}
              aria-label={`Progres bacaan ${doneIds.length} dari ${READINGS.length}`}
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${(doneIds.length / READINGS.length) * 100}%` }}
              />
            </div>

            {READING_LEVELS.map((level) => (
              <section key={level} className="mt-6" aria-label={`Bacaan level ${level}`}>
                <h3 className="font-display text-lg font-bold">
                  Level {level}
                  <span className="ml-2 text-sm font-semibold text-[var(--dim)]">
                    ±{READING_STATS.perLevel.find((x) => x.level === level)?.avg} kata per teks
                  </span>
                </h3>
                <div className="mt-2 grid gap-2.5">
                  {READINGS.filter((r) => r.level === level).map((r) => {
                    const rec = state.readings?.[r.id];
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => openReading(r)}
                        aria-label={`Baca ${r.title}, level ${r.level}, ${readingWordCount(r)} kata${rec ? `, sudah selesai, terbaik ${rec.best}` : ""}`}
                        className="eq-row flex w-full items-center gap-3 px-3 py-3 text-left"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white ${rec ? "bg-[var(--accent)]" : "bg-[var(--blue)]"}`}>
                          {rec ? <Check size={22} /> : <BookOpen size={22} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-base font-bold leading-tight">
                            {r.title}
                          </span>
                          <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
                            {r.titleId} · {r.topic} · {readingWordCount(r)} kata
                            {rec ? ` · terbaik ${rec.best}` : ""}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-[var(--dim)]">
                          <Clock size={15} />±{minutesOf(r)} mnt
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ---------- Satu bacaan ----------
  const totalQuestions = current.questions.length + 1;
  const stepLabel = step === "kata"
    ? "Langkah 1 · Kata dalam kalimat dulu"
    : step === "baca"
      ? "Langkah 2 · Baca sambil dengar"
      : step === "soal"
        ? `Langkah 3 · Pertanyaan ${qIndex + 1} dari ${current.questions.length}`
        : step === "simpul"
          ? "Langkah 4 · Simpulkan"
          : "Selesai";

  function questionBlock(question: ReadingQuestion, onNext: () => void, nextLabel: string) {
    return (
      <div>
        <p className="font-display text-xl font-bold leading-snug">{question.q}</p>
        <div className="mt-3 grid gap-2.5">
          {question.options.map((option) => {
            const isAnswer = option === question.answer;
            const isPicked = selected === option;
            const revealed = selected !== null;
            return (
              <button
                key={option}
                type="button"
                disabled={revealed}
                onClick={() => answer(question, option)}
                aria-label={`Pilihan: ${option}`}
                className={`eq-row w-full px-4 py-3 text-left font-semibold leading-snug ${
                  revealed && isAnswer
                    ? "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)]"
                    : revealed && isPicked
                      ? "border-[var(--red)] bg-[var(--bad-bg)] text-[var(--bad-text)]"
                      : ""
                }`}
              >
                <span className="flex items-start gap-2">
                  {revealed && isAnswer && <Check size={20} className="mt-0.5 shrink-0" />}
                  {revealed && isPicked && !isAnswer && <X size={20} className="mt-0.5 shrink-0" />}
                  <span>{option}</span>
                </span>
              </button>
            );
          })}
        </div>
        {selected !== null && (
          <div className="anim-slide-up mt-4">
            <p className={`rounded-2xl px-4 py-3 font-semibold leading-snug ${selected === question.answer ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--bad-bg)] text-[var(--bad-text)]"}`}>
              {selected === question.answer ? "Benar! " : `Belum tepat. Jawabannya: "${question.answer}". `}
              {question.why}
            </p>
            {nextLabel && (
              <button
                type="button"
                onClick={onNext}
                className="btn3d mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                {nextLabel}
              </button>
            )}
          </div>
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
              aria-label="Kembali ke daftar bacaan"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-bold leading-tight">
                {current.level} · {current.title}
              </p>
              <p className="truncate text-sm font-semibold text-[var(--dim)]">
                {stepLabel} · {readingWordCount(current)} kata
              </p>
            </div>
          </div>

          {step === "kata" && (
            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  Sebelum membaca, lihat dulu {current.gloss.length} kata sulit
                  hidup di dalam kalimatnya. Dengarkan kalimatnya, tirukan,
                  baru lihat artinya. Kata-kata ini masuk Review Ingatan
                  supaya tidak cepat lupa.
                  {readingFocusWords(current, focusWords).length > 0
                    ? ` Kata ulanganmu yang muncul lagi: ${readingFocusWords(current, focusWords).join(", ")}.`
                    : ""}
                </p>
              </SpeechRow>
              <div className="mt-4 grid gap-2.5">
                {current.gloss.map((g) => (
                  <div key={g.en} className="eq-card px-4 py-3">
                    <button
                      type="button"
                      data-sound="none"
                      onClick={() => speak(g.example, cefrRate(current.level))}
                      aria-label={`Dengarkan kalimat contoh: ${g.example}`}
                      className="flex w-full items-start gap-2 text-left"
                    >
                      <Volume2 size={20} className="mt-0.5 shrink-0 text-[var(--blue-dark)]" />
                      <span className="text-[17px] font-bold leading-snug">
                        {g.example}
                        <span className="block text-sm font-semibold text-[var(--dim)]">
                          {g.exampleId}
                        </span>
                      </span>
                    </button>
                    <div className="mt-2 flex items-center gap-2">
                      <p className="min-w-0 flex-1 font-semibold leading-snug">
                        <span className="font-display text-lg font-bold">{g.en}</span>
                        <span className="ml-2 text-[var(--dim)]">
                          {pronounceGuide(g.en)} = {g.id}
                        </span>
                      </p>
                      <button
                        type="button"
                        data-sound="none"
                        onClick={() => speak(g.en, cefrRate(current.level))}
                        aria-label={`Dengarkan kata ${g.en}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--info-bg)] text-[var(--blue-dark)]"
                      >
                        <Volume2 size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!taughtRef.current.has(current.id)) {
                    taughtRef.current.add(current.id);
                    onWordsTaught(current);
                  }
                  setStep("baca");
                }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Saya Siap Membaca
              </button>
            </div>
          )}

          {step === "baca" && (
            <div className="mt-4">
              <p className="font-semibold leading-snug text-[var(--dim)]">
                Baca pelan-pelan. Kata yang <strong className="text-[var(--blue-dark)]">berwarna biru</strong> bisa
                diketuk untuk melihat artinya. Dengarkan tiap paragraf sambil
                mengikuti kata yang disorot — suara hanya dimuat saat kamu mengetuknya.
              </p>
              {tappedGloss && (
                <p className="anim-pop mt-3 rounded-2xl bg-[var(--info-bg)] px-4 py-2.5 font-semibold text-[var(--info-text)]" role="status">
                  <strong>{tappedGloss.en}</strong> = {tappedGloss.id}
                </p>
              )}
              {current.paragraphs.map((paragraph, i) => (
                <div key={i} className="eq-card mt-3 px-4 py-3.5">
                  <p className="text-[17px] font-semibold leading-relaxed">
                    {paragraph.split(/(\s+)/).map((token, j) => {
                      const clean = token.toLowerCase().replace(/[^a-z']/g, "");
                      const gloss = clean
                        ? current.gloss.find((g) => glossForms(g.en).includes(clean))
                        : undefined;
                      if (!gloss) return <span key={j}>{token}</span>;
                      return (
                        <button
                          key={j}
                          type="button"
                          onClick={() => setTappedGloss(gloss)}
                          aria-label={`Arti kata ${gloss.en}: ${gloss.id}`}
                          className="rounded px-0.5 font-black text-[var(--blue-dark)] underline decoration-2 underline-offset-2"
                        >
                          {token}
                        </button>
                      );
                    })}
                  </p>
                  <MateriDibacakan
                    text={paragraph}
                    lang="en"
                    label={`Dengarkan paragraf ${i + 1}`}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => { stopSpeaking(); setStep("soal"); }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Selesai Membaca, Jawab Pertanyaan
              </button>
            </div>
          )}

          {step === "soal" && current.questions[qIndex] && (
            <div className="mt-4">
              {questionBlock(
                current.questions[qIndex],
                () => {
                  setSelected(null);
                  if (qIndex + 1 < current.questions.length) setQIndex(qIndex + 1);
                  else setStep("simpul");
                },
                qIndex + 1 < current.questions.length ? "Pertanyaan Berikutnya" : "Lanjut ke Simpulan",
              )}
            </div>
          )}

          {step === "simpul" && (
            <div className="mt-4">
              {questionBlock(current.summary, () => undefined, "")}
              {selected !== null && (
                <div className="anim-slide-up mt-4">
                  <label className="block">
                    <span className="font-display font-bold">
                      Sekarang simpulkan dengan katamu sendiri (boleh bahasa Indonesia)
                    </span>
                    <textarea
                      value={ownSummary}
                      onChange={(e) => setOwnSummary(e.target.value)}
                      rows={3}
                      maxLength={400}
                      aria-label="Tulis simpulanmu sendiri"
                      placeholder="Teks ini bercerita tentang…"
                      className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold leading-snug"
                    />
                  </label>
                  <div className="eq-card mt-3 px-4 py-3">
                    <p className="flex items-center gap-2 font-display font-bold">
                      <Sparkles size={18} className="text-[var(--gold-dark)]" />
                      Simpulan contoh
                    </p>
                    <p className="mt-1 font-semibold leading-snug">{current.modelSummary}</p>
                    <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
                      {current.modelSummaryId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={finishReading}
                    className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                  >
                    Selesai
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "selesai" && (
            <div className="mt-6 text-center">
              <div className="flex justify-center gap-1" aria-label={`Skor ${correctCount} dari ${totalQuestions}`}>
                {Array.from({ length: totalQuestions }).map((_, i) => (
                  <Star
                    key={i}
                    size={34}
                    className={i < correctCount ? "text-[var(--gold)]" : "text-[var(--border)]"}
                    fill={i < correctCount ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold leading-tight">
                Bacaan selesai!
              </h3>
              <p className="mt-1 font-semibold text-[var(--dim)]">
                Benar {correctCount} dari {totalQuestions} · +{xpGained} XP ·{" "}
                {current.gloss.length} kata baru terjadwal di Review Ingatan
                (8 jam, lalu 2, 4, 7, 14, 30, 90 hari).
              </p>
              <div className="mt-4 text-left">
                <SpeechRow guide="qori" mood="celebrate" size={52}>
                  <p className="font-semibold leading-snug">
                    {correctCount === totalQuestions
                      ? "Sempurna! Kamu memahami teksnya dan bisa menyimpulkannya."
                      : "Bagus, kamu menyelesaikan bacaan sampai akhir. Kata barunya akan muncul lagi di Review Ingatan supaya makin nempel."}
                  </p>
                </SpeechRow>
              </div>
              <button
                type="button"
                onClick={() => openReading(nextReading(
                  [...doneIds, current.id], current.level, focusWords,
                ))}
                className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Lanjut Bacaan Berikutnya
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-display text-lg font-bold"
              >
                Kembali ke Daftar Bacaan
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
