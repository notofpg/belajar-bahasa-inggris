import { useEffect, useMemo, useRef, useState } from "react";
import {
Check, Heart, Mic, RotateCcw, ShoppingBag, Square, Turtle, Volume2, X,
} from "lucide-react";
import { answerMatches, speechScore, type Exercise } from "./exercises";
import { listenOnce, playSound, recognitionSupported, speak, stopSpeaking, ttsSupported } from "./speech";
import { GUIDE_INFO, Mascot, NamedAvatar, SpeechRow, type GuideId } from "./Mascot";

export type AnswerRecord = { exercise: Exercise; correct: boolean; skipped?: boolean; retry?: boolean };

type Props = {
  title: string;
  exercises: Exercise[];
  hearts: number;
  sound: boolean;
  loseHearts: boolean;
  onAnswer: (rec: AnswerRecord) => void;
  onBuyHearts: () => boolean;
  onFinish: (records: AnswerRecord[]) => void;
  onQuit: () => void;
  /** Tes penempatan: soal salah tidak diulang di akhir sesi. */
  noRetry?: boolean;
};

export function LessonRunner({
  title, exercises, hearts, sound, loseHearts, onAnswer, onBuyHearts, onFinish, onQuit, noRetry,
}: Props) {
  // Antrean soal lokal: soal yang salah diulang sekali di akhir sesi.
  const [queue, setQueue] = useState<Exercise[]>(exercises);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string>("");
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<null | { correct: boolean; skipped?: boolean }>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [shake, setShake] = useState(false);
  // match
  const [matchLeft, setMatchLeft] = useState<string>("");
  const [matched, setMatched] = useState<string[]>([]);
  const [matchErrors, setMatchErrors] = useState(0);
  const [wrongPair, setWrongPair] = useState<string>("");
  // speaking
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [micError, setMicError] = useState("");
  const stopRef = useRef<(() => void) | null>(null);
  const recordedRef = useRef<Set<number>>(new Set());
  const finishedRef = useRef(false);
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const ex = queue[index];
  const total = queue.length;
  const isRetry = Boolean(ex?.id.endsWith("-retry"));
  const canSpeak = useMemo(() => recognitionSupported(), []);
  const hasTts = useMemo(() => ttsSupported(), []);

  useEffect(() => {
    setSelected("");
    setTyped("");
    setBuilt([]);
    setFeedback(null);
    setMatchLeft("");
    setMatched([]);
    setMatchErrors(0);
    setTranscript("");
    setMicError("");
    setLastScore(null);
    setSpeaking(false);
    if (ex?.type === "listening" && ex.speakText) {
      const t = setTimeout(() => {
        setSpeaking(true);
        speak(ex.speakText as string, ex.speakRate ?? 0.88, () => setSpeaking(false));
      }, 350);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [index, ex?.type, ex?.speakText, ex?.speakRate]);

  // Hentikan suara & mikrofon saat keluar dari sesi.
  useEffect(() => () => {
    stopSpeaking();
    stopRef.current?.();
  }, []);

  // Escape menutup dialog.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setConfirmQuit(false);
        setOutOfHearts(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!ex) return null;

  const builtSentence = built.map((i) => ex.words?.[i] ?? "").join(" ");

  const canCheck =
    ex.type === "builder" ? built.length === (ex.words?.length ?? 0) && built.length > 0
    : ex.type === "typing" ? typed.trim().length > 0
    : ex.type === "speaking" ? (transcript.trim().length > 0 || typed.trim().length > 0)
    : ex.type === "match" ? false
    : selected.length > 0;

  function record(correct: boolean, skipped = false) {
    if (!ex) return;
    // Penjaga klik ganda: satu soal hanya tercatat sekali.
    if (recordedRef.current.has(index)) return;
    recordedRef.current.add(index);
    const rec: AnswerRecord = { exercise: ex, correct, skipped, retry: isRetry };
    setRecords((r) => [...r, rec]);
    onAnswer(rec);
    setFeedback({ correct, skipped });
    if (!skipped) playSound(correct ? "correct" : "wrong", sound);
    if (!correct && !skipped) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      // Ulangi soal yang salah sekali di akhir sesi (tanpa mengurangi heart lagi).
      if (!noRetry && !isRetry && ex.type !== "match") {
        setQueue((q) => [...q, { ...ex, id: `${ex.id}-retry`, instruction: `Coba lagi: ${ex.instruction}` }]);
      }
    }
  }

  function check() {
    if (!ex || feedback) return;
    if (ex.type === "builder") record(answerMatches(builtSentence, ex.answer));
    else if (ex.type === "typing") record(answerMatches(typed, ex.answer));
    else if (ex.type === "speaking") {
      const spoken = transcript.trim() || typed.trim();
      const score = speechScore(spoken, ex.answer);
      setLastScore(score);
      record(score >= 60);
    } else record(selected === ex.answer);
  }

  function next() {
    stopSpeaking();
    if (loseHearts && hearts <= 0 && index < total - 1 && !isRetry) {
      setOutOfHearts(true);
      return;
    }
    if (index >= total - 1) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(records);
    } else setIndex(index + 1);
  }

  function startMic() {
    setMicError("");
    setTranscript("");
    setListening(true);
    stopRef.current = listenOnce(
      (t) => setTranscript(t),
      (msg) => setMicError(msg),
      () => setListening(false),
      ex?.answer,
    );
    if (!stopRef.current) setListening(false);
  }

  function tapMatchRight(idValue: string) {
    if (!ex?.pairs || !matchLeft || matched.includes(matchLeft)) return;
    const pair = ex.pairs.find((p) => p.en === matchLeft);
    if (pair && pair.id === idValue) {
      const nextMatched = [...matched, matchLeft];
      setMatched(nextMatched);
      setMatchLeft("");
      playSound("select", sound);
      if (nextMatched.length === ex.pairs.length) {
        setTimeout(() => record(matchErrors <= 1), 350);
      }
    } else {
      setMatchErrors((e) => e + 1);
      setWrongPair(idValue);
      playSound("wrong", sound);
      setTimeout(() => setWrongPair(""), 500);
    }
  }

  const matchRight = ex.type === "match" && ex.pairs
    ? [...ex.pairs].sort((a, b) => a.id.localeCompare(b.id))
    : [];

  // Setiap soal selalu ditemani avatar karakter yang relevan dengan nama +
  // gelembung berisi instruksi, agar tidak ada layar belajar tanpa avatar.
  // Percakapan ditemani dua avatar di badannya (pembicara + Kamu), speaking
  // situasi ditemani teman bicara + Kamu, jadi keduanya tanpa header ini.
  const isVerbSession = /verb/i.test(title);
  const guide: GuideId =
    ex.type === "grammar" || ex.type === "fill" || ex.type === "reading" || isVerbSession
      ? "teacher"
      : ex.type === "vocab" || ex.type === "match" || ex.type === "listening"
        ? "friend"
        : "qori";
  const showGuideHeader = ex.type !== "conversation" && ex.type !== "speaking";
  const speaker: GuideId = ex.speaker ?? "friend";

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[var(--bg)]">
      {/* Header sesi */}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            aria-label="Keluar dari pelajaran"
            onClick={() => setConfirmQuit(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <X size={24} />
          </button>
          <div
            className="h-4 flex-1 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuenow={index}
            aria-valuemax={total}
            aria-label={`Kemajuan pelajaran ${index} dari ${total}`}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${((index + (feedback ? 1 : 0)) / total) * 100}%` }}
            />
          </div>
          <div className="flex shrink-0 items-center gap-1 font-display text-lg font-bold text-[var(--red)]" aria-label={`${hearts} hearts tersisa`}>
            <Heart size={22} fill="currentColor" />
            {loseHearts ? hearts : "∞"}
          </div>
        </div>
        <p className="mx-auto w-full max-w-xl px-4 text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
          {title} · Soal {index + 1} dari {total}
        </p>
      </div>

      {/* Isi soal */}
      <div className="flex-1 overflow-y-auto">
        <div className={`mx-auto w-full max-w-xl px-4 py-5 ${shake ? "anim-shake" : ""}`} key={ex.id + index}>
          {showGuideHeader ? (
            <SpeechRow guide={guide} mood="encourage" size={52}>
              <h2 className="font-display text-[22px] font-bold leading-snug">{ex.instruction}</h2>
            </SpeechRow>
          ) : (
            <h2 className="font-display text-2xl font-bold leading-snug">{ex.instruction}</h2>
          )}

          {ex.type === "reading" && ex.sub && (
            <div className="mt-4 eq-card p-4">
              <p className="text-base leading-relaxed">{ex.sub}</p>
              <button
                type="button"
                onClick={() => ex.speakText && speak(ex.speakText, ex.speakRate ?? 0.88)}
                className="btn3d mt-3 inline-flex items-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                <Volume2 size={18} /> Dengarkan teks
              </button>
            </div>
          )}

          {ex.type === "conversation" && (
            <div className="mt-4 grid gap-3">
              {/* Pembicara sesuai isi dialog di kiri, Kamu di kanan:
                  dua avatar bergantian, jelas siapa bicara apa. */}
              <SpeechRow guide={speaker} mood="happy" size={56}>
                <p className="text-lg font-bold">{ex.prompt}</p>
                <button
                  type="button"
                  aria-label={`Dengarkan kalimat ${GUIDE_INFO[speaker].name}`}
                  onClick={() => ex.speakText && speak(ex.speakText, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-[var(--blue)]"
                >
                  <Volume2 size={16} /> Dengarkan
                </button>
              </SpeechRow>
              <SpeechRow guide="you" mood="think" size={56} side="right">
                <p className="font-display font-bold text-[var(--good-text)]">
                  Giliranmu — pilih balasan di bawah
                </p>
              </SpeechRow>
            </div>
          )}

          {ex.type === "listening" && (
            <div className="mt-6 flex flex-col items-center gap-3">
              <div className="flex items-center gap-4">
                <NamedAvatar guide="friend" mood="encourage" size={64} />
                <button
                type="button"
                data-sound="none"
                aria-label="Putar suara"
                onClick={() => {
                  if (!ex.speakText) return;
                  setSpeaking(true);
                  speak(ex.speakText, ex.speakRate ?? 0.88, () => setSpeaking(false));
                }}
                className="btn3d flex h-24 w-24 items-center justify-center rounded-[28px] bg-[var(--blue)] text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                <Volume2 size={44} />
                </button>
              </div>
              <p className="font-semibold text-[var(--dim)]">
                {GUIDE_INFO.friend.name} yang bicara — dengarkan baik-baik ya.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!ex.speakText) return;
                    setSpeaking(true);
                    speak(ex.speakText, Math.max(0.5, (ex.speakRate ?? 0.88) - 0.3), () => setSpeaking(false));
                  }}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--blue)]"
                >
                  <Turtle size={18} /> Putar pelan-pelan
                </button>
                {speaking && (
                  <button
                    type="button"
                    aria-label="Hentikan suara"
                    onClick={() => { stopSpeaking(); setSpeaking(false); }}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--red)]"
                  >
                    <Square size={16} fill="currentColor" /> Berhenti
                  </button>
                )}
              </div>
              {!hasTts && ex.speakText && (
                <p className="rounded-2xl bg-[var(--surface2)] px-4 py-2 text-center font-bold">
                  Perangkatmu tidak mendukung suara. Baca ini: “{ex.speakText}”
                </p>
              )}
            </div>
          )}

          {(ex.type === "vocab" || ex.type === "translate" || ex.type === "grammar" || ex.type === "fill") && (
            <div className="mt-4 flex items-center gap-3">
              <p className="font-display text-3xl font-bold leading-tight">{ex.prompt}</p>
              {/* Tombol suara hanya untuk soal kosakata (prompt bahasa Inggris).
                  Di soal translate, suara akan membocorkan jawaban. */}
              {ex.speakText && ex.type === "vocab" && (
                <button
                  type="button"
                  aria-label={`Dengarkan pengucapan ${ex.speakText}`}
                  onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                >
                  <Volume2 size={20} />
                </button>
              )}
            </div>
          )}
          {ex.type === "fill" && ex.sub && <p className="mt-1 font-semibold text-[var(--dim)]">Artinya: {ex.sub}</p>}
          {ex.type === "reading" && <p className="mt-4 font-display text-xl font-bold">{ex.prompt}</p>}

          {/* Pilihan jawaban */}
          {ex.options && (
            <div className="mt-6 grid gap-3">
              {ex.options.map((opt) => {
                const isSel = selected === opt;
                const showState = feedback !== null;
                const isAnswer = opt === ex.answer;
                let cls = "border-[var(--border)] bg-[var(--surface)]";
                if (showState && isAnswer) cls = "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)]";
                else if (showState && isSel && !isAnswer) cls = "border-[var(--red)] bg-[var(--bad-bg)] text-[var(--bad-text)]";
                else if (isSel) cls = "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]";
                return (
                  <button
                    key={opt}
                    type="button"
                    data-sound="select"
                    disabled={feedback !== null}
                    aria-pressed={isSel}
                    onClick={() => setSelected(opt)}
                    className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3.5 text-left text-base font-bold transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Sentence builder */}
          {ex.type === "builder" && ex.words && (
            <div className="mt-6">
              <p className="font-semibold text-[var(--dim)]">Artinya: {ex.prompt}</p>
              <div className="mt-3 flex min-h-16 flex-wrap items-start gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-3" aria-label="Kalimat yang kamu susun">
                {built.length === 0 && <span className="px-1 py-2 text-[var(--dim)]">Ketuk kata di bawah untuk menyusun…</span>}
                {built.map((wi, pos) => (
                  <button
                    key={`${wi}-${pos}`}
                    type="button"
                    aria-label={`Hapus kata ${ex.words?.[wi]}`}
                    disabled={feedback !== null}
                    onClick={() => setBuilt(built.filter((_, p) => p !== pos))}
                    className="rounded-xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-3 py-2 font-display font-bold text-[var(--info-text)]"
                  >
                    {ex.words?.[wi]}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {ex.words.map((w, wi) => {
                  const used = built.includes(wi);
                  return (
                    <button
                      key={wi}
                      type="button"
                      data-sound="select"
                      disabled={used || feedback !== null}
                      aria-label={`Pilih kata ${w}`}
                      onClick={() => setBuilt([...built, wi])}
                      className={`rounded-xl border-2 border-b-4 px-3 py-2 font-display font-bold ${
                        used
                          ? "border-transparent bg-[var(--border)] text-transparent"
                          : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mengetik terjemahan */}
          {ex.type === "typing" && (
            <div className="mt-6">
              <p className="font-display text-2xl font-bold">{ex.prompt}</p>
              <label className="mt-4 block">
                <span className="sr-only">Tulis terjemahan bahasa Inggris</span>
                <input
                  value={typed}
                  disabled={feedback !== null}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && canCheck && !feedback) check(); }}
                  onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
                  placeholder="Tulis dalam bahasa Inggris…"
                  autoCapitalize="off"
                  autoComplete="off"
                  className="w-full eq-card px-4 py-3.5 text-base font-semibold outline-none focus:border-[var(--blue)]"
                />
              </label>
            </div>
          )}

          {/* Speaking / pronunciation */}
          {ex.type === "speaking" && (
            <>
            <div className="mt-5 grid gap-3">
              <SpeechRow guide={ex.speaker ?? "qori"} mood="encourage" size={56}>
                <p className="font-display text-lg font-bold leading-snug">
                  {ex.speaker
                    ? `Ayo ngobrol bareng ${GUIDE_INFO[ex.speaker].name}. Ucapkan kalimat ini:`
                    : "Ayo ucapkan kalimat ini dengan lantang:"}
                </p>
              </SpeechRow>
              <SpeechRow guide="you" mood="think" size={56} side="right">
                <p className="font-display text-2xl font-bold leading-snug text-[var(--good-text)]">{ex.prompt}</p>
                {ex.sub && <p className="mt-1 font-semibold text-[var(--good-text)]">{ex.sub}</p>}
                <button
                  type="button"
                  onClick={() => ex.speakText && speak(ex.speakText, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex items-center gap-2 rounded-full bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                >
                  <Volume2 size={18} /> Dengarkan contoh
                </button>
              </SpeechRow>
            </div>
            <div className="mt-2">
              {canSpeak ? (
                <div className="mt-5 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    data-sound="none"
                    aria-label={listening ? "Berhenti mendengarkan" : "Mulai berbicara"}
                    disabled={feedback !== null}
                    onClick={() => {
                      if (listening) { stopRef.current?.(); setListening(false); }
                      else startMic();
                    }}
                    className={`btn3d flex h-20 w-20 items-center justify-center rounded-full text-white ${
                      listening ? "bg-[var(--red)] anim-pulse-ring" : "bg-[var(--accent)]"
                    }`}
                    style={{ "--btn-shadow": listening ? "var(--red-dark)" : "var(--accent-dark)" } as React.CSSProperties}
                  >
                    <Mic size={36} />
                  </button>
                  <p className="text-center font-semibold text-[var(--dim)]">
                    {listening ? "Mendengarkan… ucapkan kalimatnya" : "Ketuk mikrofon lalu ucapkan kalimat di atas"}
                  </p>
                  {transcript && (
                    <p className="rounded-2xl bg-[var(--surface2)] px-4 py-2 text-center font-bold">
                      Kamu mengucapkan: “{transcript}”
                    </p>
                  )}
                  {micError && <p className="text-center font-semibold text-[var(--red)]">{micError}</p>}
                  <p className="max-w-sm text-center text-sm font-semibold text-[var(--dim)]">
                    Skor dihitung dari kata yang dikenali mikrofon, bukan penilaian bunyi/fonetik.
                    Kamu boleh mencoba lagi sebelum menekan Periksa.
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-2xl bg-[var(--surface2)] px-4 py-3 text-center font-semibold">
                  Mikrofon tidak tersedia di browser ini. Ucapkan kalimatnya dengan lantang, lalu ketik kalimatnya di bawah untuk memeriksa.
                </p>
              )}
              {(!canSpeak || micError) && (
              <label className="mt-4 block">
                <span className="sr-only">Ketik kalimat yang kamu ucapkan</span>
                <input
                  value={typed}
                  disabled={feedback !== null}
                  onChange={(e) => setTyped(e.target.value)}
                  onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
                  placeholder="Ketik kalimatnya di sini sebagai ganti mikrofon…"
                  autoCapitalize="off"
                  autoComplete="off"
                  className="w-full eq-card px-4 py-3.5 text-base font-semibold outline-none focus:border-[var(--blue)]"
                />
              </label>
              )}
            </div>
            </>
          )}

          {/* Mencocokkan kata */}
          {ex.type === "match" && ex.pairs && (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="grid content-start gap-3">
                {ex.pairs.map((p) => {
                  const done = matched.includes(p.en);
                  return (
                    <button
                      key={p.en}
                      type="button"
                      data-sound="select"
                      disabled={done || feedback !== null}
                      aria-pressed={matchLeft === p.en}
                      aria-label={`Kata ${p.en}`}
                      onClick={() => setMatchLeft(p.en)}
                      className={`rounded-2xl border-2 border-b-4 px-3 py-3.5 font-display font-bold ${
                        done
                          ? "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)] opacity-60"
                          : matchLeft === p.en
                            ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                            : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      {p.en}
                    </button>
                  );
                })}
              </div>
              <div className="grid content-start gap-3">
                {matchRight.map((p) => {
                  const done = matched.includes(p.en);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-sound="none"
                      disabled={done || feedback !== null}
                      aria-label={`Arti ${p.id}`}
                      onClick={() => tapMatchRight(p.id)}
                      className={`rounded-2xl border-2 border-b-4 px-3 py-3.5 font-display font-bold ${
                        done
                          ? "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)] opacity-60"
                          : wrongPair === p.id
                            ? "anim-shake border-[var(--red)] bg-[var(--bad-bg)] text-[var(--bad-text)]"
                            : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      {p.id}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bar bawah: periksa / umpan balik */}
      <div className="pb-safe">
        {feedback === null ? (
          <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-4">
            {ex.type === "speaking" && (
              <button
                type="button"
                onClick={() => record(false, true)}
                className="eq-card px-4 py-3 font-display font-bold text-[var(--dim)]"
              >
                Lewati
              </button>
            )}
            {ex.type !== "match" && (
              <button
                type="button"
                data-sound="none"
                disabled={!canCheck}
                onClick={check}
                className="btn3d flex-1 rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Periksa
              </button>
            )}
            {ex.type === "match" && (
              <p className="flex-1 text-center font-semibold text-[var(--dim)]">
                Ketuk kata bahasa Inggris, lalu ketuk artinya.
              </p>
            )}
          </div>
        ) : (
          <div
            className={`anim-slide-up ${feedback.correct ? "bg-[var(--good-bg)]" : "bg-[var(--bad-bg)]"}`}
            role="status"
          >
            <div className="mx-auto flex w-full max-w-xl items-start gap-3 px-4 py-4">
              <div className="relative shrink-0 text-center">
                <Mascot size={54} mood={feedback.correct ? "proud" : "encourage"} />
                <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
                <span
                  className={`absolute -top-1 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ${
                    feedback.correct ? "text-[var(--accent-dark)]" : "text-[var(--red)]"
                  }`}
                  aria-hidden="true"
                >
                  {feedback.correct ? <Check size={16} strokeWidth={3.5} /> : <X size={16} strokeWidth={3.5} />}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-display text-xl font-bold ${feedback.correct ? "text-[var(--good-text)]" : "text-[var(--bad-text)]"}`}>
                  {feedback.skipped ? "Tidak apa-apa, lanjut!" : feedback.correct ? "Benar! Kerja bagus!" : "Belum tepat, tetap semangat!"}
                </p>
                <p className={`font-semibold ${feedback.correct ? "text-[var(--good-text)]" : "text-[var(--bad-text)]"}`}>{ex.explain}</p>
                {ex.type === "speaking" && lastScore !== null && (
                  <p className={`font-semibold ${feedback.correct ? "text-[var(--good-text)]" : "text-[var(--bad-text)]"}`}>
                    Kata yang dikenali cocok {lastScore}% dengan kalimat target (bukan nilai fonetik).
                  </p>
                )}
                {!feedback.correct && !feedback.skipped && !noRetry && !isRetry && ex.type !== "match" && (
                  <p className="font-semibold text-[var(--bad-text)]">Soal ini akan muncul sekali lagi di akhir sesi.</p>
                )}
                {ex.speakText && (
                  <button
                    type="button"
                    onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                    className={`mt-1 inline-flex items-center gap-1 font-bold ${feedback.correct ? "text-[var(--good-text)]" : "text-[var(--bad-text)]"}`}
                  >
                    <Volume2 size={16} /> Dengarkan jawaban
                  </button>
                )}
              </div>
            </div>
            <div className="mx-auto w-full max-w-xl px-4 pb-4">
              <button
                type="button"
                data-sound={index >= total - 1 ? "none" : "primary"}
                onClick={next}
                className="btn3d w-full rounded-2xl px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{
                  background: feedback.correct ? "var(--accent)" : "var(--red)",
                  "--btn-shadow": feedback.correct ? "var(--accent-dark)" : "var(--red-dark)",
                } as React.CSSProperties}
              >
                {index >= total - 1 ? "Selesai" : "Lanjut"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Konfirmasi keluar */}
      {confirmQuit && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Konfirmasi keluar">
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-[var(--surface)] p-5 text-center">
            <Mascot size={80} mood="sad" className="mx-auto" />
            <h3 className="mt-2 font-display text-xl font-bold">Keluar dari pelajaran?</h3>
            <p className="mt-1 font-semibold text-[var(--dim)]">Kemajuan sesi ini tidak akan disimpan dan XP sesi ini tidak diberikan. Hearts yang sudah berkurang dan catatan kesalahan tetap tersimpan.</p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => setConfirmQuit(false)}
                className="btn3d rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white"
              >
                Lanjut belajar
              </button>
              <button
                type="button"
                onClick={onQuit}
                className="rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-display font-bold text-[var(--red)]"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hearts habis */}
      {outOfHearts && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Hearts habis">
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-[var(--surface)] p-5 text-center">
            <div className="relative mx-auto w-fit">
              <Mascot size={80} mood="encourage" className="mx-auto" />
              <span className="absolute -bottom-1 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bad-bg)] text-[var(--red)]" aria-hidden="true">
                <Heart size={18} fill="currentColor" />
              </span>
            </div>
            <p className="text-xs font-black text-[var(--dim)]">Qori</p>
            <h3 className="mt-3 font-display text-xl font-bold">Hearts kamu habis!</h3>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              Koinmu unlimited (∞), jadi isi ulang hearts sekarang dan lanjut belajar!
              Hearts juga pulih 1 setiap 30 menit, dan latihan Review memulihkan 1 heart.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                data-sound="none"
                onClick={() => {
                  if (onBuyHearts()) {
                    setOutOfHearts(false);
                    if (index < total - 1) setIndex(index + 1);
                  }
                }}
                className="btn3d inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--gold)] px-4 py-3 font-display font-bold text-[#5c4300]"
                style={{ "--btn-shadow": "var(--gold-dark)" } as React.CSSProperties}
              >
                <ShoppingBag size={18} /> Isi ulang hearts · ∞ koin
              </button>
              <button
                type="button"
                onClick={onQuit}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-display font-bold"
              >
                <RotateCcw size={18} /> Istirahat dulu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
