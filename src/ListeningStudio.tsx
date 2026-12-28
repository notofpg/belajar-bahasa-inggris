import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check, ChevronDown, Clock, Ear, Headphones, MessagesSquare, Play,
  RotateCcw, Square, Star, Volume2, X,
} from "lucide-react";
import {
  LISTENINGS, LISTENING_BASE_RATE, LISTENING_LEVELS, LISTENING_STATS,
  checkDictation, listeningFocusWords, listeningPitch, listeningWordCount, nextListening,
  type DictationResult, type GradedListening, type ListeningGloss,
  type ListeningLevel, type ListeningQuestion,
} from "./listening";
import { difficultyLabel, srsFocusWords, type GameState } from "./game";
import { SpeechRow } from "./Mascot";
import { pronounceGuide } from "./pronounce";
import { SPEECH_STOPPED_EVENT, speak, stopSpeaking, ttsSupported } from "./speech";

// Listening Studio (r41): listening bertingkat A1-C1, satu pintu.
// Tombol utama selalu memilihkan audio berikutnya sesuai level dan
// progres; daftar lengkap di bawahnya untuk yang ingin memilih
// sendiri (tidak ada yang dikunci). Alur tiap audio tetap dan
// serius: dengarkan TANPA teks dulu (boleh diulang, kecepatan bisa
// dipilih) -> jawab pertanyaan pemahaman (transkrip masih tertutup)
// -> dikte satu kalimat kunci dari pendengaran -> baru transkrip
// dibuka baris demi baris, kata sulit diajarkan dan masuk SRS.
// Layar ini lazy: data audio tidak masuk bundel awal, dan suara
// hanya diminta saat tombol dengar diketuk, jadi ringan internet.
// Suara yang berbicara adalah suara perangkat; dua pembicara
// percakapan dibedakan nada suaranya.

type Step = "dengar" | "soal" | "dikte" | "transkrip" | "selesai";
type Speed = "lambat" | "normal" | "cepat";

const SPEED_MULT: Record<Speed, number> = {
  lambat: 0.8, normal: 1, cepat: 1.12,
};
const SPEED_LABEL: Record<Speed, string> = {
  lambat: "Lambat", normal: "Normal", cepat: "Cepat",
};

/** Durasi audio saja (r94 vision: 35 kata dilabeli ±4 menit terasa
 *  mustahil — angka lama itu total latihan termasuk soal+dikte). */
function audioMinutesOf(item: GradedListening): number {
  const listen = listeningWordCount(item) / (110 * LISTENING_BASE_RATE[item.level]);
  return Math.max(1, Math.ceil(listen));
}

/** Total satu sesi latihan: dengar + pertanyaan + dikte + transkrip. */
function minutesOf(item: GradedListening): number {
  return Math.max(3, audioMinutesOf(item) + 3);
}

function kindLabel(item: GradedListening): string {
  return item.kind === "percakapan" ? "Percakapan" : "Monolog";
}

export function ListeningStudio({
  state, initialLevel, onClose, onWordsTaught, onHardWord, onFinish,
}: {
  state: GameState;
  initialLevel?: ListeningLevel;
  onClose: () => void;
  /** Transkrip dibuka: kata sulit masuk SRS sebagai materi diajarkan. */
  onWordsTaught: (item: GradedListening) => void;
  /** Kata ditandai belum tertangkap: jatuh tempo ulangan sekarang. */
  onHardWord: (item: GradedListening, gloss: ListeningGloss) => void;
  /** Audio selesai: catat progres + XP, kembalikan XP yang didapat. */
  onFinish: (item: GradedListening, correct: number, total: number) => number;
}) {
  const doneIds = useMemo(
    () => Object.keys(state.listenings ?? {}),
    [state.listenings],
  );
  const myLevel = (initialLevel
    ?? difficultyLabel(state.difficulty)) as ListeningLevel;
  const [current, setCurrent] = useState<GradedListening | null>(null);
  const [step, setStep] = useState<Step>("dengar");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [plays, setPlays] = useState(0);
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [dictInput, setDictInput] = useState("");
  const [dictResult, setDictResult] = useState<DictationResult | null>(null);
  const [dictSkipped, setDictSkipped] = useState(false);
  const [hardWords, setHardWords] = useState<Set<string>>(new Set());
  const [xpGained, setXpGained] = useState(0);
  const [ttsFailed, setTtsFailed] = useState(false);
  // r60 A1: transkrip hanya dibuka manual sesudah suara gagal,
  // tidak pernah otomatis membocorkan jawaban.
  const [transcriptManual, setTranscriptManual] = useState(false);
  const taughtRef = useRef<Set<string>>(new Set());
  const finishedRef = useRef<Set<string>>(new Set());
  const playSeqRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step, current?.id]);
  // Suara berhenti saat layar ditutup; tidak lanjut sendiri di belakang.
  useEffect(() => () => {
    playSeqRef.current += 1;
    stopSpeaking();
  }, []);
  // r85: tombol Berhenti melayang global menghentikan suara dari
  // mana pun; status putar di layar ini ikut berhenti, antrean
  // baris berikutnya tidak jalan sendiri.
  useEffect(() => {
    const berhenti = () => {
      playSeqRef.current += 1;
      setPlayingLine(null);
    };
    window.addEventListener(SPEECH_STOPPED_EVENT, berhenti);
    return () => window.removeEventListener(SPEECH_STOPPED_EVENT, berhenti);
  }, []);

  const focusWords = useMemo(() => srsFocusWords(state, 12), [state]);
  const next = nextListening(doneIds, myLevel, focusWords);
  const nextFocus = listeningFocusWords(next, focusWords);
  const allDone = doneIds.length >= LISTENINGS.length;
  const playing = playingLine !== null;

  function rateOf(item: GradedListening): number {
    const rate = LISTENING_BASE_RATE[item.level] * SPEED_MULT[speed];
    return Math.min(1.15, Math.max(0.55, rate));
  }

  /**
   * Nada per pembicara: pertama sedikit lebih rendah, kedua sedikit
   * lebih tinggi. r82 bukti HP vision (Di Warung): geseran nada lama
   * 0,92/1,18 di mesin TTS HP kelas bawah bunyinya kresek/artefak.
   * Geseran kecil 0,96/1,07 tetap membedakan pembicara tanpa
   * merusak bunyi.
   */
  function pitchOf(item: GradedListening, speaker?: string): number {
    if (item.kind !== "percakapan" || !speaker) return 1;
    const speakers = [...new Set(item.lines.map((l) => l.speaker).filter(Boolean))] as string[];
    return listeningPitch(speakers, speaker);
  }

  function stopAudio() {
    playSeqRef.current += 1;
    stopSpeaking();
    setPlayingLine(null);
  }

  /** Putar baris demi baris berurutan; hanya sesudah diketuk. */
  function playLines(item: GradedListening, from = 0, single = false) {
    if (!ttsSupported()) {
      setTtsFailed(true);
      return;
    }
    const seq = ++playSeqRef.current;
    let counted = false;
    const playAt = (index: number) => {
      if (seq !== playSeqRef.current) return;
      const line = item.lines[index];
      if (!line || (single && index > from)) {
        setPlayingLine(null);
        return;
      }
      setPlayingLine(index);
      const ok = speak(
        line.en,
        rateOf(item),
        // r82: jeda napas antarbaris percakapan. Dulu baris berikut
        // langsung menimpa ekor baris ini (cancel+speak seketika di
        // Chrome Android) sehingga akhir kalimat terasa terpotong.
        () => {
          if (single || index + 1 >= item.lines.length) { playAt(index + 1); return; }
          window.setTimeout(() => playAt(index + 1), 380);
        },
        () => {
          // Putaran hanya dihitung bila suara benar-benar mulai.
          if (!counted && from === 0 && !single) {
            counted = true;
            setPlays((n) => n + 1);
          }
        },
        pitchOf(item, line.speaker),
        () => {
          if (seq !== playSeqRef.current) return;
          // r83: suara perangkat diam bukan akhir — coba suara AI
          // (jalur speech.ts tanpa onError) untuk baris yang sama,
          // urutan percakapan tetap jalan sesudahnya.
          const aiOk = speak(line.en, rateOf(item), () => {
            if (seq !== playSeqRef.current) return;
            if (single || index + 1 >= item.lines.length) { playAt(index + 1); return; }
            window.setTimeout(() => playAt(index + 1), 380);
          }, () => {
            // r84 temuan vision r83 (Listening terkunci): suara AI
            // yang benar-benar bunyi ikut dihitung putaran, tombol
            // Jawab tidak terkunci padahal audio sudah didengar.
            if (!counted && from === 0 && !single) {
              counted = true;
              setPlays((n) => n + 1);
            }
          }, pitchOf(item, line.speaker));
          if (!aiOk) {
            setTtsFailed(true);
            setPlayingLine(null);
          }
        },
      );
      if (!ok) {
        setTtsFailed(true);
        setPlayingLine(null);
      }
    };
    playAt(from);
  }

  function playDictation(item: GradedListening) {
    if (!ttsSupported()) {
      setTtsFailed(true);
      return;
    }
    const seq = ++playSeqRef.current;
    setPlayingLine(-1);
    const ok = speak(item.dictation, rateOf(item), () => {
      if (seq === playSeqRef.current) setPlayingLine(null);
    }, undefined, 1, () => {
      if (seq !== playSeqRef.current) return;
      // r84: dikte suara perangkat diam beralih suara AI seperti
      // baris percakapan, bukan langsung dinyatakan gagal.
      const aiOk = speak(item.dictation, rateOf(item), () => {
        if (seq === playSeqRef.current) setPlayingLine(null);
      });
      if (!aiOk) {
        setTtsFailed(true);
        setPlayingLine(null);
      }
    });
    if (!ok) {
      setTtsFailed(true);
      setPlayingLine(null);
    }
  }

  function openItem(item: GradedListening) {
    stopAudio();
    // Mengulang audio yang sama adalah penyelesaian baru; penanda
    // hanya mencegah pencatatan ganda dalam satu penyelesaian.
    finishedRef.current.delete(item.id);
    taughtRef.current.delete(item.id);
    setCurrent(item);
    setStep("dengar");
    setQIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setPlays(0);
    setSpeed("normal");
    setDictInput("");
    setDictResult(null);
    setDictSkipped(false);
    setHardWords(new Set());
    setXpGained(0);
    setTtsFailed(false);
    setTranscriptManual(false);
  }

  function backToList() {
    stopAudio();
    setCurrent(null);
  }

  function answer(question: ListeningQuestion, option: string) {
    if (selected !== null) return;
    setSelected(option);
    if (option === question.answer) setCorrectCount((n) => n + 1);
  }

  function openTranscript(item: GradedListening) {
    stopAudio();
    if (!taughtRef.current.has(item.id)) {
      taughtRef.current.add(item.id);
      onWordsTaught(item);
    }
    setStep("transkrip");
  }

  function finishItem() {
    if (!current) return;
    const dictationCorrect = dictResult !== null && dictResult.score >= 80 ? 1 : 0;
    const total = current.questions.length + 1;
    if (!finishedRef.current.has(current.id)) {
      finishedRef.current.add(current.id);
      setXpGained(onFinish(current, correctCount + dictationCorrect, total));
    }
    setStep("selesai");
  }

  function speedChips(item: GradedListening) {
    return (
      <div className="flex items-center justify-center gap-2" role="group" aria-label="Kecepatan suara">
        {(Object.keys(SPEED_LABEL) as Speed[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSpeed(s)}
            aria-pressed={speed === s}
            aria-label={`Kecepatan ${SPEED_LABEL[s]} untuk audio level ${item.level}`}
            className={`rounded-full px-4 py-2 font-display font-bold ${
              speed === s
                ? "bg-[var(--blue)] text-white"
                : "border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {SPEED_LABEL[s]}
          </button>
        ))}
      </div>
    );
  }

  function replayRow(item: GradedListening) {
    return (
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          data-sound="none"
          onClick={() => {
            if (playing) stopAudio();
            else playLines(item);
          }}
          aria-label={playing ? "Berhenti memutar audio" : "Dengar lagi audionya"}
          className="flex items-center gap-2 rounded-full bg-[var(--info-bg)] px-4 py-2.5 font-display font-bold text-[var(--blue-dark)]"
        >
          {playing ? <Square size={18} /> : <RotateCcw size={18} />}
          {playing ? "Berhenti" : "Dengar lagi"}
        </button>
        <span className="text-sm font-bold text-[var(--dim)]">
          Sudah diputar {plays} kali · boleh diulang
        </span>
      </div>
    );
  }

  // ---------- Daftar audio (satu pintu) ----------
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
              Listening Studio
            </h2>
            <p className="font-semibold text-[var(--dim)]">
              {LISTENING_STATS.totalItems} audio bertingkat A1–C1,{" "}
              {LISTENING_STATS.totalWords.toLocaleString("id-ID")} kata yang
              didengar. Panjangnya naik pelan-pelan: A1 sekitar{" "}
              {LISTENING_STATS.perLevel[0]?.avg} kata, C1 sekitar{" "}
              {LISTENING_STATS.perLevel[4]?.avg} kata.
            </p>

            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  {allDone
                    ? "Semua audio sudah kamu selesaikan. Hebat! Ulangi yang paling kamu suka dengan kecepatan Cepat, atau naikkan levelmu di pelajaran."
                    : `Satu tombol saja: aku pilihkan audio berikutnya untuk level ${myLevel}. Dengarkan dulu tanpa teks, jawab pertanyaannya, baru transkripnya dibuka.`}
                </p>
              </SpeechRow>
            </div>

            <button
              type="button"
              onClick={() => openItem(next)}
              aria-label={`${doneIds.length > 0 ? "Lanjut mendengar" : "Mulai mendengar"}: ${next.title}, level ${next.level}, ${kindLabel(next)}, ${listeningWordCount(next)} kata`}
              className="btn3d mt-4 flex w-full items-center gap-3 rounded-3xl bg-[var(--accent)] px-5 py-4 text-left text-white"
            >
              <Play size={30} fill="currentColor" className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide">
                  {doneIds.length > 0 ? "Lanjut Mendengar" : "Mulai Mendengar"}
                </span>
                <span className="block font-semibold leading-snug">
                  {next.level} · {kindLabel(next)} · {next.title} — {next.titleId}
                </span>
                <span className="block text-sm font-semibold opacity-90">
                  {listeningWordCount(next)} kata didengar · audio ±{audioMinutesOf(next)} menit · total latihan ±{minutesOf(next)} menit ·{" "}
                  {next.gloss.length} kata sulit masuk Review Ingatan
                </span>
                {nextFocus.length > 0 && (
                  <span className="mt-1 block text-sm font-bold leading-snug">
                    Kata ulanganmu muncul lagi di sini: {nextFocus.join(", ")}
                  </span>
                )}
              </span>
            </button>

            <p className="mt-3 text-center font-display font-bold text-[var(--dim)]">
              Selesai {doneIds.length} dari {LISTENINGS.length} audio
            </p>
            <div
              className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={doneIds.length}
              aria-valuemin={0}
              aria-valuemax={LISTENINGS.length}
              aria-label={`Progres listening ${doneIds.length} dari ${LISTENINGS.length}`}
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all"
                style={{ width: `${(doneIds.length / LISTENINGS.length) * 100}%` }}
              />
            </div>

            {LISTENING_LEVELS.map((level) => (
              <section key={level} className="mt-6" aria-label={`Audio level ${level}`}>
                <h3 className="font-display text-lg font-bold">
                  Level {level}
                  <span className="ml-2 text-sm font-semibold text-[var(--dim)]">
                    ±{LISTENING_STATS.perLevel.find((x) => x.level === level)?.avg} kata per audio
                  </span>
                </h3>
                <div className="mt-2 grid gap-2.5">
                  {LISTENINGS.filter((r) => r.level === level).map((r) => {
                    const rec = state.listenings?.[r.id];
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => openItem(r)}
                        aria-label={`Dengarkan ${r.title}, level ${r.level}, ${kindLabel(r)}, ${listeningWordCount(r)} kata${rec ? `, sudah selesai, terbaik ${rec.best}` : ""}`}
                        className="eq-row flex w-full items-center gap-3 px-3 py-3 text-left"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white ${rec ? "bg-[var(--accent)]" : "bg-[#00c2a8]"}`}>
                          {rec ? <Check size={22} /> : r.kind === "percakapan" ? <MessagesSquare size={22} /> : <Headphones size={22} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-display text-base font-bold leading-tight">
                            {r.title}
                          </span>
                          <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
                            {r.titleId} · {kindLabel(r)} · {r.topic} · {listeningWordCount(r)} kata
                            {rec ? ` · terbaik ${rec.best}` : ""}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-[var(--dim)]">
                          <Clock size={15} />±{minutesOf(r)} mnt latihan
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

  // ---------- Satu audio ----------
  const totalQuestions = current.questions.length + 1;
  const dictationCorrect = dictResult !== null && dictResult.score >= 80 ? 1 : 0;
  const finalCorrect = correctCount + dictationCorrect;
  const stepLabel = step === "dengar"
    ? "Langkah 1 · Dengarkan tanpa teks"
    : step === "soal"
      ? `Langkah 2 · Pertanyaan ${qIndex + 1} dari ${current.questions.length}`
      : step === "dikte"
        ? "Langkah 3 · Dikte: tulis yang kamu dengar"
        : step === "transkrip"
          ? "Langkah 4 · Transkrip & kata sulit"
          : "Selesai";

  function questionBlock(question: ListeningQuestion, onNext: () => void, nextLabel: string) {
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
            <button
              type="button"
              onClick={onNext}
              className="btn3d mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              {nextLabel}
            </button>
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
              aria-label="Kembali ke daftar audio"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-bold leading-tight">
                {current.level} · {kindLabel(current)} · {current.title}
              </p>
              <p className="truncate text-sm font-semibold text-[var(--dim)]">
                {stepLabel} · {listeningWordCount(current)} kata
              </p>
            </div>
          </div>

          {step === "dengar" && (
            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  Dengarkan dulu <strong>tanpa teks</strong>. Putaran pertama
                  tangkap ide utamanya, putaran kedua tangkap rinciannya.
                  Boleh diulang sebanyak yang kamu perlu — transkripnya
                  baru dibuka sesudah kamu mencoba menjawab dan dikte.
                  {listeningFocusWords(current, focusWords).length > 0
                    ? ` Kata ulanganmu yang muncul lagi: ${listeningFocusWords(current, focusWords).join(", ")}.`
                    : ""}
                </p>
              </SpeechRow>

              <div className="eq-card mt-4 px-4 py-6 text-center">
                <button
                  type="button"
                  data-sound="none"
                  onClick={() => {
                    if (playing) stopAudio();
                    else playLines(current);
                  }}
                  aria-label={playing ? "Berhenti memutar audio" : `Putar audio ${current.title}`}
                  className="btn3d mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#00c2a8] text-white"
                  style={{ ["--btn-shadow" as string]: "#009e88" }}
                >
                  {playing ? <Square size={40} fill="currentColor" /> : <Play size={44} fill="currentColor" className="ml-1" />}
                </button>
                <p className="mt-3 font-display text-lg font-bold leading-tight">
                  {playing
                    ? "Sedang diputar… dengarkan baik-baik"
                    : plays === 0
                      ? "Ketuk untuk mendengar"
                      : "Ketuk untuk dengar lagi"}
                </p>
                <p className="text-sm font-semibold text-[var(--dim)]">
                  {kindLabel(current)} · {current.topic} · {listeningWordCount(current)} kata
                  {plays > 0 ? ` · sudah diputar ${plays} kali` : ""}
                </p>
                <div className="mt-4">{speedChips(current)}</div>
                <p className="mt-2 text-[13px] font-semibold text-[var(--dim)]">
                  Kecepatan Normal level {current.level} memang{" "}
                  {current.level === "A1" || current.level === "A2"
                    ? "lebih pelan dari percakapan asli, supaya telingamu terbiasa dulu"
                    : current.level === "C1"
                      ? "kecepatan wajar penuh"
                      : "mendekati kecepatan wajar"}
                  . Suara hanya dimuat saat kamu mengetuk tombol putar.
                </p>
              </div>

              {ttsFailed && (
                <div className="mt-4 rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]" role="status">
                  Suaranya belum keluar di HP ini. Ketuk tombol putar
                  untuk mencoba lagi. Transkripnya tidak dibuka
                  otomatis; bila tetap tidak bunyi, kamu sendiri yang
                  bisa memilih melihat tulisannya.
                  {!transcriptManual ? (
                    <button
                      type="button"
                      onClick={() => setTranscriptManual(true)}
                      className="mt-3 w-full rounded-2xl border-2 border-[var(--warn-text)] bg-[var(--surface)] px-4 py-3 font-display font-bold text-[var(--warn-text)]"
                    >
                      Lihat tulisannya
                    </button>
                  ) : (
                    <div className="mt-3 grid gap-2">
                      {current.lines.map((line, i) => (
                        <p key={i} className="leading-snug">
                          {line.speaker && <strong>{line.speaker}: </strong>}
                          {line.en}
                          <span className="block text-sm opacity-80">{line.id}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* r85 temuan vision r84 (Listening terkunci): suara
                  gagal/diam tidak lagi mengunci jalan ke pertanyaan.
                  Tetap jujur: belum mendengar dinyatakan apa adanya,
                  bukan dianggap sudah dengar. */}
              <button
                type="button"
                disabled={plays === 0 && !transcriptManual && !ttsFailed}
                onClick={() => { stopAudio(); setStep("soal"); }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                {plays === 0 && !transcriptManual && !ttsFailed
                  ? "Dengarkan Dulu, Baru Jawab"
                  : plays === 0
                    ? "Suara Belum Keluar — Tetap Jawab"
                    : "Sudah Dengarkan, Jawab Pertanyaan"}
              </button>
              {plays === 0 && !ttsFailed && (
                <button
                  type="button"
                  onClick={() => { stopAudio(); setStep("soal"); }}
                  aria-label="Lewati audio dulu, jawab pertanyaan tanpa mendengar"
                  className="mt-2 w-full px-4 py-2 font-display text-sm font-bold text-[var(--dim)] underline decoration-2 underline-offset-2"
                >
                  Lewati dulu — jawab tanpa audio
                </button>
              )}
            </div>
          )}

          {step === "soal" && current.questions[qIndex] && (
            <div className="mt-4">
              <p className="flex items-center gap-2 font-semibold leading-snug text-[var(--dim)]">
                <Ear size={18} className="shrink-0" />
                Transkrip masih tertutup. Kalau ragu, dengar lagi audionya —
                itu bagian dari latihan, bukan curang.
              </p>
              {replayRow(current)}
              <div className="mt-3">{speedChips(current)}</div>
              <div className="mt-4">
                {questionBlock(
                  current.questions[qIndex],
                  () => {
                    stopAudio();
                    setSelected(null);
                    if (qIndex + 1 < current.questions.length) setQIndex(qIndex + 1);
                    else setStep("dikte");
                  },
                  qIndex + 1 < current.questions.length ? "Pertanyaan Berikutnya" : "Lanjut ke Dikte",
                )}
              </div>
            </div>
          )}

          {step === "dikte" && (
            <div className="mt-4">
              <SpeechRow guide="qori" mood="encourage" size={52}>
                <p className="font-semibold leading-snug">
                  Sekarang satu kalimat kunci dari audio tadi. Dengarkan,
                  lalu <strong>tulis persis yang kamu dengar</strong> dalam
                  bahasa Inggris. Boleh diputar berkali-kali dan boleh
                  pakai kecepatan Lambat.
                </p>
              </SpeechRow>
              <div className="eq-card mt-4 px-4 py-5 text-center">
                <button
                  type="button"
                  data-sound="none"
                  onClick={() => {
                    if (playing) stopAudio();
                    else playDictation(current);
                  }}
                  aria-label={playing ? "Berhenti memutar kalimat dikte" : "Putar kalimat dikte"}
                  className="btn3d mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#00c2a8] text-white"
                  style={{ ["--btn-shadow" as string]: "#009e88" }}
                >
                  {playing ? <Square size={34} fill="currentColor" /> : <Volume2 size={38} />}
                </button>
                <div className="mt-4">{speedChips(current)}</div>
              </div>

              {ttsFailed && dictResult === null && !dictSkipped && (
                <p className="mt-4 rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]" role="status">
                  Suara diktenya belum keluar. Putar lagi, atau lewati
                  dikte ini — tidak mengunci apa pun.
                </p>
              )}
              {dictResult === null && !dictSkipped ? (
                <div className="mt-4">
                  <label className="block">
                    <span className="font-display font-bold">Tulis kalimat yang kamu dengar</span>
                    <textarea
                      value={dictInput}
                      onChange={(e) => setDictInput(e.target.value)}
                      rows={3}
                      maxLength={400}
                      aria-label="Tulis kalimat dikte yang kamu dengar"
                      autoCapitalize="sentences"
                      onFocus={(e) => {
                        const el = e.currentTarget;
                        setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 260);
                      }}
                      placeholder="Tulis dalam bahasa Inggris…"
                      className="mt-2 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-semibold leading-snug"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={dictInput.trim().length === 0}
                    onClick={() => {
                      stopAudio();
                      setDictResult(checkDictation(dictInput, current.dictation));
                    }}
                    className="btn3d mt-3 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                  >
                    Periksa Dikteku
                  </button>
                  <button
                    type="button"
                    onClick={() => { stopAudio(); setDictSkipped(true); }}
                    className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-display text-lg font-bold"
                  >
                    Lewati Dikte
                  </button>
                </div>
              ) : (
                <div className="anim-slide-up mt-4">
                  {dictSkipped ? (
                    <p className="rounded-2xl bg-[var(--warn-bg)] px-4 py-3 font-semibold leading-snug text-[var(--warn-text)]">
                      Dikte dilewati — tidak apa-apa, tidak mengunci apa pun.
                      Kalimatnya: “{current.dictation}” ({current.dictationId})
                    </p>
                  ) : dictResult && (
                    <div className={`rounded-2xl px-4 py-3 font-semibold leading-snug ${dictResult.score >= 80 ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--bad-bg)] text-[var(--bad-text)]"}`}>
                      <p>
                        {dictResult.score >= 80
                          ? `Hebat, telingamu menangkap ${dictResult.correctWords} dari ${dictResult.totalWords} kata (${dictResult.score}%).`
                          : `Kamu menangkap ${dictResult.correctWords} dari ${dictResult.totalWords} kata (${dictResult.score}%).`}
                        {dictResult.missed.length > 0
                          ? ` Yang belum tertangkap: ${dictResult.missed.join(", ")}.`
                          : " Semua kata tertangkap!"}
                      </p>
                      <p className="mt-2">
                        Kalimat aslinya: “{current.dictation}”
                        <span className="block text-sm opacity-80">{current.dictationId}</span>
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openTranscript(current)}
                    className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                  >
                    Buka Transkrip & Kata Sulit
                  </button>
                </div>
              )}
            </div>
          )}

          {step === "transkrip" && (
            <div className="mt-4">
              <p className="font-semibold leading-snug text-[var(--dim)]">
                Ini transkripnya. Baca sambil mendengar per baris, dan
                perhatikan kata yang tadi tidak tertangkap.{" "}
                {current.gloss.length} kata sulit di bawah masuk Review
                Ingatan; tandai yang belum tertangkap supaya diulang
                lebih dulu.
              </p>
              <div className="mt-3 grid gap-2.5">
                {current.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`eq-card px-4 py-3 ${playingLine === i ? "border-[#00c2a8]" : ""}`}
                  >
                    <button
                      type="button"
                      data-sound="none"
                      onClick={() => {
                        if (playing) stopAudio();
                        else playLines(current, i, true);
                      }}
                      aria-label={`Dengarkan baris ${i + 1}: ${line.en}`}
                      className="flex w-full items-start gap-2 text-left"
                    >
                      <Volume2 size={20} className="mt-0.5 shrink-0 text-[var(--blue-dark)]" />
                      <span className="text-[17px] font-bold leading-snug">
                        {line.speaker && (
                          <span className="text-[var(--blue-dark)]">
                            {line.speaker}{line.role ? ` (${line.role})` : ""}:{" "}
                          </span>
                        )}
                        {line.en}
                        <span className="block text-sm font-semibold text-[var(--dim)]">
                          {line.id}
                        </span>
                      </span>
                    </button>
                  </div>
                ))}
              </div>

              <h3 className="mt-6 font-display text-lg font-bold">
                Kata sulit dari audio ini
              </h3>
              <div className="mt-2 grid gap-2.5">
                {current.gloss.map((g) => {
                  const hard = hardWords.has(g.en);
                  return (
                    <div key={g.en} className="eq-card px-4 py-3">
                      <button
                        type="button"
                        data-sound="none"
                        onClick={() => speak(g.example, rateOf(current))}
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
                          onClick={() => speak(g.en, rateOf(current))}
                          aria-label={`Dengarkan kata ${g.en}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--info-bg)] text-[var(--blue-dark)]"
                        >
                          <Volume2 size={20} />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-pressed={hard}
                        aria-label={hard
                          ? `Kata ${g.en} ditandai belum tertangkap, masuk ulangan sekarang`
                          : `Tandai kata ${g.en} belum tertangkap`}
                        onClick={() => {
                          if (hard) return;
                          setHardWords((prev) => new Set(prev).add(g.en));
                          onHardWord(current, g);
                        }}
                        className={`mt-2 rounded-full px-3.5 py-2 text-sm font-display font-bold ${
                          hard
                            ? "bg-[var(--bad-bg)] text-[var(--bad-text)]"
                            : "border-2 border-[var(--border)] text-[var(--dim)]"
                        }`}
                      >
                        {hard ? "Belum tertangkap · masuk ulangan sekarang" : "Belum tertangkap?"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => { stopAudio(); finishItem(); }}
                className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Selesai
              </button>
            </div>
          )}

          {step === "selesai" && (
            <div className="mt-6 text-center">
              <div className="flex justify-center gap-1" aria-label={`Skor ${finalCorrect} dari ${totalQuestions}`}>
                {Array.from({ length: totalQuestions }).map((_, i) => (
                  <Star
                    key={i}
                    size={34}
                    className={i < finalCorrect ? "text-[var(--gold)]" : "text-[var(--border)]"}
                    fill={i < finalCorrect ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold leading-tight">
                Audio selesai!
              </h3>
              <p className="mt-1 font-semibold text-[var(--dim)]">
                Benar {finalCorrect} dari {totalQuestions} (termasuk dikte) ·
                +{xpGained} XP · diputar {plays} kali ·{" "}
                {current.gloss.length} kata sulit terjadwal di Review Ingatan
                {hardWords.size > 0
                  ? `, ${hardWords.size} di antaranya jatuh tempo sekarang`
                  : ""}.
              </p>
              <div className="mt-4 text-left">
                <SpeechRow guide="qori" mood="celebrate" size={52}>
                  <p className="font-semibold leading-snug">
                    {finalCorrect === totalQuestions
                      ? "Sempurna! Kamu memahami audionya tanpa membaca teks lebih dulu."
                      : "Bagus, kamu mendengarkan sampai akhir tanpa mengintip teks. Kata sulitnya akan muncul lagi di Review Ingatan supaya makin nempel di telinga."}
                  </p>
                </SpeechRow>
              </div>
              <button
                type="button"
                onClick={() => openItem(nextListening(
                  [...doneIds, current.id], current.level, focusWords,
                ))}
                className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Lanjut Audio Berikutnya
              </button>
              <button
                type="button"
                onClick={backToList}
                className="mt-3 w-full rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 font-display text-lg font-bold"
              >
                Kembali ke Daftar Audio
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
