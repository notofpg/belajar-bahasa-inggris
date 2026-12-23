import { useEffect, useMemo, useRef, useState } from "react";
import {
Check, ChevronDown, Lightbulb, Loader2, Mic, Square, Turtle, Volume2, X,
} from "lucide-react";
import { ajarTampilTerbuka, answerMatches, kunciAjar, openAnswerMatches, perkenalanSendiriMatches, ringkasAjar, speechBreakdown, typingAnswerMatches, type Exercise, type SpeechBreakdown } from "./exercises";
import { aiVoiceText, bestDeviceVoice, chunkForSpeech, claimSpeech, currentSpeechToken, listenOnce, notifySpeechEnded, notifySpeechStarted, playSound, recognitionSupported, segmentMixedText, speak, stopSpeaking, ttsSupported, type SpeechSegment } from "./speech";
import { api } from "./api";
import { GUIDE_INFO, Mascot, NamedAvatar, SpeechRow, type GuideId } from "./Mascot";
import { pronounceGuide } from "./pronounce";

export type AnswerRecord = {
  exercise: Exercise;
  correct: boolean;
  skipped?: boolean;
  retry?: boolean;
  /** Jawaban yang diberikan pengguna (untuk pembahasan ujian). */
  given?: string;
};

type Props = {
  title: string;
  exercises: Exercise[];
  sound: boolean;
  onAnswer: (rec: AnswerRecord) => void;
  onFinish: (records: AnswerRecord[]) => void;
  onQuit: () => void;
  /** Tes penempatan: soal salah tidak diulang di akhir sesi. */
  noRetry?: boolean;
  /**
   * Mode Ujian Pengulangan: jawaban langsung tercatat tanpa dibocorkan
   * benar/salah, tanpa ulangan soal di akhir, bantuan (panduan bunyi,
   * tombol dengar jawaban) disembunyikan. Hasil + pembahasan lengkap
   * muncul setelah semua soal selesai.
   */
  exam?: boolean;
  /**
   * Materi baru diajarkan di sesi ini (pelajaran pertama, cerita
   * kata): kotak ajar berjudul "Pelajari dulu" dan tombol bantuannya
   * "Lihat contoh lagi". Label "Belum ingat?" hanya untuk
   * pengulangan materi yang sudah pernah dipelajari (r51).
   */
  materiBaru?: boolean;
};

export function LessonRunner({
  title, exercises, sound, onAnswer, onFinish, onQuit, noRetry, exam, materiBaru,
}: Props) {
  // Antrean soal lokal: soal yang salah diulang sekali di akhir sesi.
  const [queue, setQueue] = useState<Exercise[]>(exercises);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string>("");
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<null | { correct: boolean; skipped?: boolean; helped?: boolean }>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [confirmQuit, setConfirmQuit] = useState(false);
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
  const [lastScore, setLastScore] = useState<SpeechBreakdown | null>(null);
  const [speaking, setSpeaking] = useState(false);
  // Suara benar-benar sudah mulai berbunyi (onstart TTS). Di antara
  // ketukan dan onstart tampil status "Menyiapkan suara…" seketika,
  // agar pengguna tahu ketukannya diterima walau TTS perangkat telat.
  const [speechStarted, setSpeechStarted] = useState(false);
  // r19: bantuan terbuka, dan tulisan soal suara bila TTS tidak bunyi.
  const [dibantu, setDibantu] = useState(false);
  // r52: ajaran hanya terbuka ringkas saat materinya benar-benar
  // baru di sesi ini; soal berikutnya cukup bar petunjuk satu baris.
  // State ini = petunjuk/detail sedang dibuka pengguna (diketuk).
  const [ajarTerbuka, setAjarTerbuka] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [teksSuara, setTeksSuara] = useState(false);
  const [suaraGagal, setSuaraGagal] = useState(false);
  const suaraTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    setSpeechStarted(false);
    setDibantu(false);
    setAjarTerbuka(false);
    // r51: soal baru selalu mulai dari atas. Dulu posisi scroll soal
    // sebelumnya terbawa, jadi judul soal berikutnya kepotong di
    // atas layar ("diri: lengkapi kata yang hilang").
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setTeksSuara(false);
    setSuaraGagal(false);
    if (suaraTimer.current) clearTimeout(suaraTimer.current);
    // r19: TIDAK lagi memutar suara sendiri. Di Chrome Android suara
    // tanpa ketukan sering diam-diam tidak bunyi, dan pengguna melihat
    // layar kosong lalu disuruh menjawab. Sekarang tombol biru besar
    // yang diketuk pengguna sendiri, dan kegagalan suara terdeteksi.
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

  function record(correct: boolean, skipped = false, given?: string) {
    if (!ex) return;
    // Penjaga klik ganda: satu soal hanya tercatat sekali.
    if (recordedRef.current.has(index)) return;
    recordedRef.current.add(index);
    // r25: bantuan dibuka = jujur dicatat belum bisa sendiri, untuk
    // SEMUA tipe soal. Dulu hanya soal ingatan yang begitu; soal lain
    // yang jawabannya disalin dari bantuan tetap dihitung benar,
    // dapat XP, dan jadwal ulangnya seolah sudah ingat.
    const helped = dibantu && !skipped;
    const finalCorrect = helped ? false : correct;
    const rec: AnswerRecord = { exercise: ex, correct: finalCorrect, skipped, retry: isRetry, given };
    setRecords((r) => [...r, rec]);
    onAnswer(rec);
    setFeedback({ correct: finalCorrect, skipped, helped });
    correct = finalCorrect;
    if (exam) {
      // Ujian: bunyi netral saja, benar/salah tidak dibocorkan.
      if (!skipped) playSound("select", sound);
      return;
    }
    // Dibantu bukan kesalahan: bunyi netral, tanpa guncangan.
    if (!skipped) playSound(helped ? "select" : correct ? "correct" : "wrong", sound);
    // Soal yang salah, dibantu, ATAU dilewati muncul sekali lagi di
    // akhir sesi dengan soal yang sama persis (r54 spesifikasi Unit
    // 1): sesudah melihat penjelasannya, coba ingat sendiri. Melewati
    // bicara tetap boleh dan tidak dihukum — ulangan itu pun boleh
    // dilewati lagi, hasilnya jujur tidak disebut sempurna. Ujian
    // tidak mengulang soal di dalam ujian yang sama.
    if (!correct || helped || skipped) {
      if (!helped && !skipped) {
        setShake(true);
        setTimeout(() => setShake(false), 450);
      }
      if (!exam && !noRetry && !isRetry && ex.type !== "match") {
        setQueue((q) => [...q, { ...ex, id: `${ex.id}-retry`, instruction: `Coba lagi: ${ex.instruction}` }]);
      }
    }
  }

  function check() {
    if (!ex || feedback) return;
    if (ex.type === "builder") record(answerMatches(builtSentence, ex.answer), false, builtSentence);
    // r54: isian satu kata menerima kalimat penuh yang benar juga.
    else if (ex.type === "typing") record(typingAnswerMatches(ex, typed), false, typed.trim());
    else if (ex.type === "speaking") {
      const spoken = transcript.trim() || typed.trim();
      if (ex.perkenalanSendiri === "bicara") {
        // r56 ujian akhir Unit 1: bicara perkenalan tanpa teks
        // jadi — nama + kabar + asal/tempat tinggal sendiri.
        setLastScore(null);
        record(perkenalanSendiriMatches(spoken, "bicara"), false, spoken);
      } else if (ex.openAnswerPrefixes) {
        // Bicara dengan data sendiri (nama/kabar/tempat pengguna):
        // yang dinilai pola jawabannya, bukan data contohnya, jadi
        // tidak ada persen kata-dikenali yang menyesatkan di sini.
        setLastScore(null);
        record(openAnswerMatches(spoken, ex.openAnswerPrefixes), false, spoken);
      } else if (ex.answerAlternatives) {
        const breakdown = [ex.answer, ...ex.answerAlternatives]
          .map((a) => speechBreakdown(spoken, a))
          .sort((a, b) => b.recognized - a.recognized)[0] as SpeechBreakdown;
        setLastScore(breakdown);
        record(breakdown.recognized >= 60, false, spoken);
      } else {
        const breakdown = speechBreakdown(spoken, ex.answer);
        setLastScore(breakdown);
        record(breakdown.recognized >= 60, false, spoken);
      }
    } else record(selected === ex.answer, false, selected);
  }

  function next() {
    stopSpeaking();
    // Hearts unlimited: sesi tidak pernah berhenti karena nyawa.
    if (index >= total - 1) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(records);
    } else setIndex(index + 1);
  }

  function putarSuaraSoal(rate: number) {
    if (!ex?.speakText) return;
    setSpeaking(true);
    setSpeechStarted(false);
    setSuaraGagal(false);
    if (suaraTimer.current) clearTimeout(suaraTimer.current);
    let mulai = false;
    const jalan = speak(
      ex.speakText,
      rate,
      () => { setSpeaking(false); setSpeechStarted(false); },
      () => { mulai = true; setSpeechStarted(true); },
    );
    // Suara yang tidak mulai dalam 1,6 detik dianggap gagal di HP ini:
    // tulisannya langsung ditampilkan, tidak ada layar kosong.
    suaraTimer.current = setTimeout(() => {
      if (!mulai) {
        setSpeaking(false);
        setSuaraGagal(true);
        setTeksSuara(true);
      }
    }, jalan ? 1600 : 0);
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
        setTimeout(() => record(
          matchErrors <= 1, false,
          ex.pairs?.map((p) => `${p.en} = ${p.id}`).join(" · "),
        ), 350);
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
  // r25: "Dengarkan soal" hanya membaca bagian bahasa Inggrisnya.
  // Dulu prompt campuran Indonesia-Inggris ("Kalimat yang salah: …",
  // "Verb 2 (kemarin) dari …") dibacakan suara Inggris apa adanya,
  // jadi bunyinya kacau dan tidak membantu pemula. Prompt yang
  // isinya penjelasan Indonesia tidak diberi tombol suara soal.
  const soalDibaca = (() => {
    if (ex.type !== "grammar" && ex.type !== "fill") return "";
    const quoted = ex.prompt.match(/"([^"]+)"/);
    if (quoted?.[1]) return quoted[1];
    if (/kemarin|sudah\/pernah|adalah|dari |menjadi|verb \d/i.test(ex.prompt)) return "";
    return ex.prompt.replace(/_+/g, "blank");
  })();
  // r56 keluhan HP pengguna: pilihan ganda TANPA tombol suara di
  // tiap pilihan (berantakan dan memakan lebar). Satu tombol suara
  // untuk soal/materi saja; pilihan bersih, judul dan pilihan
  // tidak tertutup apa pun, semua pas satu layar.

  // r52 pola sesi umum: ajaran terbuka ringkas hanya untuk materi
  // yang benar-benar baru di sesi ini; selain itu bar petunjuk satu
  // baris yang bisa diketuk. Membuka petunjuk gratis; tombol
  // Bantuan (jawaban/contoh) tetap dicatat jujur belum bisa sendiri.
  const ajarBaru = !exam && Boolean(ex.ajar)
    && ajarTampilTerbuka(ex, queue.slice(0, index));
  const ringkasanAjar = ex.ajar ? ringkasAjar(ex.ajar, 115) : "";
  const ajarAdaDetail = Boolean(ex.ajar && ringkasanAjar.length < ex.ajar.length);
  const kunci = kunciAjar(ex);
  const labelPetunjuk =
    kunci.startsWith("rumus:") ? "Petunjuk rumusnya"
    : kunci.startsWith("aturan:") ? "Petunjuk aturannya"
    : kunci.startsWith("kata:") ? "Petunjuk kata ini"
    : kunci === "cara:speaking" ? "Petunjuk cara ucap"
    : kunci === "cara:listening" ? "Petunjuk cara dengar"
    : kunci === "cara:builder" ? "Petunjuk cara susun"
    : kunci === "cara:reading" ? "Petunjuk bacaan"
    : "Petunjuk soal ini";
  const buatTombolBantuan = (bukaPetunjuk: boolean) =>
    feedback === null && !dibantu && !ex.tanpaBantuan && !exam ? (
      <button
        type="button"
        aria-label={materiBaru ? "Lihat contoh lagi" : "Belum ingat? Lihat bantuan"}
        onClick={() => {
          setDibantu(true);
          if (bukaPetunjuk) setAjarTerbuka(true);
        }}
        className="shrink-0 whitespace-nowrap rounded-full border-2 border-[var(--blue)] bg-[var(--surface)] px-2 py-1 font-display text-[12px] font-bold leading-tight text-[var(--blue-dark)]"
      >
        {materiBaru ? "Contoh lagi" : "Bantuan"}
      </button>
    ) : null;
  const bantuanTerbuka = dibantu && feedback === null ? (
    <p className="mt-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-[14px] font-semibold leading-snug" role="status">
      {ex.explain}
      <span className="text-[var(--dim)]"> Ini belum dihitung bisa sendiri — diulang lagi nanti supaya nempel.</span>
    </p>
  ) : null;

  return (
    <div className="eq-fixed-top eq-dots fixed inset-0 z-40 flex flex-col">
      {/* Header sesi */}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-1.5">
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
        </div>
        <p className="mx-auto w-full max-w-xl break-words px-4 text-[11px] font-bold uppercase leading-tight tracking-wide text-[var(--dim)]">
          {title} · Soal {index + 1} dari {total}
        </p>
      </div>

      {/* Isi soal */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className={`mx-auto w-full max-w-xl px-4 py-2 lg:max-w-[720px] ${shake ? "anim-shake" : ""}`} key={ex.id + index}>
          {showGuideHeader ? (
            <div className="flex items-start gap-2.5">
              <NamedAvatar guide={guide} mood="encourage" size={36} />
              <div className="relative min-w-0 flex-1 rounded-2xl rounded-tl-md border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
                <h2 className="break-words font-display text-[16px] font-bold leading-snug">{ex.instruction}</h2>
              </div>
            </div>
          ) : (
            <h2 className="break-words font-display text-[17px] font-bold leading-snug">{ex.instruction}</h2>
          )}

          {!exam && ex.ajar && ajarBaru && (
            // r56 keluhan HP pengguna: kotak Pelajari dulu ringkas
            // dan rapi — judul + tombol Selengkapnya/Contoh lagi
            // sebaris di atas, ringkasan maks 2 baris, tidak makan
            // layar, petunjuknya tidak memberi jawaban langsung.
            <div className="mt-2 rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-3 py-2">
              <div className="flex items-center gap-1.5">
                <p className="flex shrink-0 items-center gap-1 font-display text-[11px] font-black uppercase tracking-wide text-[var(--blue-dark)]">
                  <Lightbulb size={14} className="shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{materiBaru ? "Pelajari dulu" : "Dulu, ingat ini"}</span>
                </p>
                {ajarAdaDetail && (
                  <button
                    type="button"
                    aria-expanded={ajarTerbuka}
                    aria-label={ajarTerbuka ? "Lipat ajaran" : "Baca selengkapnya"}
                    onClick={() => setAjarTerbuka(!ajarTerbuka)}
                    className="shrink-0 whitespace-nowrap rounded-full border-2 border-[var(--blue)] bg-[var(--surface)] px-2 py-1 font-display text-[12px] font-bold leading-tight text-[var(--blue-dark)]"
                  >
                    {ajarTerbuka ? "Lipat" : "Selengkapnya"}
                  </button>
                )}
                {buatTombolBantuan(false)}
              </div>
              <p className={`mt-1 text-[13.5px] font-semibold leading-snug text-[var(--info-text)] ${ajarTerbuka ? "max-h-20 overflow-y-auto" : "line-clamp-2"}`}>
                {ajarTerbuka ? ex.ajar : ringkasanAjar}
              </p>
              {bantuanTerbuka}
            </div>
          )}

          {!exam && ex.ajar && !ajarBaru && (
            // Soal berikutnya: cukup bar petunjuk satu baris. Ketuk
            // untuk membuka ajaran lengkapnya; Bantuan tetap satu
            // ketuk di bar yang sama.
            <div className="mt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-expanded={ajarTerbuka}
                  aria-label={`${labelPetunjuk}, ketuk untuk ${ajarTerbuka ? "melipat" : "membuka"}`}
                  onClick={() => setAjarTerbuka(!ajarTerbuka)}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left"
                >
                  <Lightbulb size={17} className="shrink-0 text-[var(--blue)]" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-display text-[13.5px] font-bold text-[var(--dim)]">
                    {labelPetunjuk}
                  </span>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className={`shrink-0 text-[var(--dim)] transition-transform ${ajarTerbuka ? "rotate-180" : ""}`}
                  />
                </button>
                {buatTombolBantuan(true)}
              </div>
              {ajarTerbuka && (
                <div className="mt-2 rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-3 py-2">
                  <p className="max-h-20 overflow-y-auto text-[13.5px] font-semibold leading-snug text-[var(--info-text)]">{ex.ajar}</p>
                  {bantuanTerbuka}
                </div>
              )}
            </div>
          )}

          {exam && (
            // Ujian tanpa kartu ajaran (membocorkan jawaban), tapi
            // konteksnya tetap ada: soal pertama ringkas terbuka,
            // soal berikutnya bar satu baris yang sama polanya.
            index === 0 && !ajarTerbuka ? (
              <div className="mt-2.5 rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-3 py-2.5">
                <p className="flex items-center gap-1.5 font-display text-[12px] font-black uppercase tracking-wide text-[var(--blue-dark)]">
                  <Lightbulb size={14} aria-hidden="true" />
                  Ujian · jawab dari ingatanmu
                </p>
                <p className="mt-0.5 text-[14px] font-semibold leading-snug text-[var(--info-text)]">
                  Hasil + pembahasan muncul setelah semua soal selesai.
                  {ex.type === "listening"
                    ? " Ketuk tombol biru untuk dengar."
                    : " Belum ingat? Ketuk Lewati saja."}
                </p>
                <button
                  type="button"
                  aria-expanded={false}
                  aria-label="Baca selengkapnya tentang ujian ini"
                  onClick={() => setAjarTerbuka(true)}
                  className="mt-1.5 rounded-full border-2 border-[var(--blue)] bg-[var(--surface)] px-3 py-1.5 font-display text-[13px] font-bold text-[var(--blue-dark)]"
                >
                  Selengkapnya
                </button>
              </div>
            ) : (
              <div className="mt-2.5">
                <button
                  type="button"
                  aria-expanded={ajarTerbuka}
                  aria-label={`Ujian, jawab dari ingatanmu, ketuk untuk ${ajarTerbuka ? "melipat" : "membuka"}`}
                  onClick={() => setAjarTerbuka(!ajarTerbuka)}
                  className="flex w-full min-w-0 items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left"
                >
                  <Lightbulb size={17} className="shrink-0 text-[var(--blue)]" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-display text-[13.5px] font-bold text-[var(--dim)]">
                    Ujian · jawab dari ingatanmu
                  </span>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className={`shrink-0 text-[var(--dim)] transition-transform ${ajarTerbuka ? "rotate-180" : ""}`}
                  />
                </button>
                {ajarTerbuka && (
                  <div className="mt-2 rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-3 py-2.5">
                    <p className="text-[14px] font-semibold leading-snug text-[var(--info-text)]">
                      Ini materi yang sudah kamu pelajari. Hasil + pembahasan lengkap muncul setelah semua soal selesai.
                      {ex.type === "listening"
                        ? " Ketuk tombol biru besar untuk mendengarnya; kalau suaranya tidak keluar, tulisannya bisa ditampilkan."
                        : ex.perkenalanSendiri === "bicara"
                          ? " Dengarkan contoh suaranya dulu, lalu ucapkan perkenalanmu sendiri. Boleh dilewati: bicara yang dilewati hasilnya belum terverifikasi, bukan gagal dan bukan sempurna."
                          : " Belum ingat? Ketuk Lewati — jujur lebih baik daripada menebak. Soal yang dilewati dihitung belum bisa untuk skor dan materinya diulang lagi, bukan hukuman."}
                    </p>
                  </div>
                )}
              </div>
            )
          )}

          {ex.type === "reading" && ex.sub && (
            <div className="mt-2.5 eq-card p-3">
              <p className="text-base leading-relaxed">{ex.sub}</p>
              {!exam && (
              <button
                type="button"
                onClick={() => speak(ex.speakText ?? ex.sub ?? "", ex.speakRate ?? 0.88)}
                className="btn3d mt-3 inline-flex items-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                <Volume2 size={18} /> Dengarkan teks
              </button>
              )}
            </div>
          )}

          {ex.type === "conversation" && (
            <div className="mt-2.5 grid gap-1.5">
              {/* Pembicara sesuai isi dialog di kiri, Kamu di kanan:
                  dua avatar bergantian, jelas siapa bicara apa. */}
              <SpeechRow guide={speaker} mood="happy" size={40}>
                <p className="text-base font-bold leading-snug">{ex.prompt}</p>
                {!exam && (
                <button
                  type="button"
                  aria-label={`Dengarkan kalimat ${GUIDE_INFO[speaker].name}`}
                  onClick={() => speak(ex.speakText ?? ex.prompt, ex.speakRate ?? 0.88)}
                  className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[var(--blue)]"
                >
                  <Volume2 size={16} /> Dengarkan
                </button>
                )}
              </SpeechRow>
              <SpeechRow guide="you" mood="think" size={40} side="right">
                <p className="font-display font-bold text-[var(--good-text)]">
                  Giliranmu — pilih balasan di bawah
                </p>
              </SpeechRow>
            </div>
          )}

          {ex.type === "listening" && (
            <div className="mt-2.5 flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-4">
                {/* r56: di ujian akhir Unit 1 yang berkenalan tokoh
                    baru, bukan Nara — avatar pendampingnya Qori. */}
                <NamedAvatar guide={ex.tag === "ujian-unit1" ? "qori" : "friend"} mood="encourage" size={44} />
                <button
                type="button"
                data-sound="none"
                aria-label="Putar suara"
                onClick={() => putarSuaraSoal(ex.speakRate ?? 0.88)}
                className="btn3d flex h-16 w-16 items-center justify-center rounded-[22px] bg-[var(--blue)] text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                <Volume2 size={38} />
                </button>
              </div>
              {/* r51 ringkas: status satu baris + tombol pelan/tulisan
                  sebaris, supaya 4 pilihan + Periksa pas satu layar. */}
              {!(teksSuara || !hasTts) && (
              <p className="flex items-center gap-2 text-center text-sm font-semibold text-[var(--dim)]" role="status">
                {speaking && (
                  <span className="music-bars text-[var(--blue)]" aria-hidden="true"><span /><span /><span /></span>
                )}
                {speaking
                  ? speechStarted
                    ? "Sedang berbunyi — dengarkan baik-baik ya."
                    : "Menyiapkan suara…"
                  : ex.tag === "ujian-unit1"
                    ? "Ketuk tombol biru, dengarkan perkenalan teman barumu, lalu jawab pertanyaannya."
                    : `Ketuk tombol biru, dengarkan ${GUIDE_INFO.friend.name}, ${ex.langkah === 8 ? "pilih kalimat yang kamu dengar" : "pilih artinya"}.`}
              </p>
              )}
              {(teksSuara || !hasTts) && ex.speakText ? (
                <p className="rounded-2xl bg-[var(--surface2)] px-3 py-2 text-center text-sm font-bold" role="status">
                  {suaraGagal || !hasTts
                    ? "Suaranya tidak keluar di HP ini, jadi ini tulisannya: "
                    : "Tulisannya: "}
                  <span className="font-display text-base">“{ex.speakText}”</span>
                </p>
              ) : null}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => putarSuaraSoal(Math.max(0.5, (ex.speakRate ?? 0.88) - 0.3))}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--blue)]"
                >
                  <Turtle size={16} /> Putar pelan-pelan
                </button>
                {speaking ? (
                  <button
                    type="button"
                    aria-label="Hentikan suara"
                    onClick={() => { stopSpeaking(); setSpeaking(false); setSpeechStarted(false); }}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--red)]"
                  >
                    <Square size={14} fill="currentColor" /> Berhenti
                  </button>
                ) : !(teksSuara || !hasTts) ? (
                  <button
                    type="button"
                    aria-label="Suara tidak bunyi? Lihat tulisannya"
                    onClick={() => setTeksSuara(true)}
                    className="rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--dim)]"
                  >
                    Lihat tulisannya
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {(ex.type === "vocab" || ex.type === "translate" || ex.type === "grammar" || ex.type === "fill") && (
            <div className="mt-2.5">
              <div className="flex items-center gap-3">
                <p className="min-w-0 break-words font-display text-[20px] font-bold leading-tight">{ex.prompt}</p>
                {/* Tombol suara hanya untuk soal kosakata (prompt bahasa Inggris).
                    Di soal translate, suara akan membocorkan jawaban. */}
                {!exam && ex.speakText && ex.type === "vocab" && (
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
              {!exam && ex.type === "vocab" && (
                <p className="mt-1 font-display font-bold text-[var(--blue-dark)]">
                  dibaca: {pronounceGuide(ex.prompt)}
                </p>
              )}
              {!exam && soalDibaca && (
                <button
                  type="button"
                  aria-label="Dengarkan soal, bagian kosong dibaca blank"
                  onClick={() => speak(soalDibaca, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex w-fit max-w-full items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-left font-display text-[14px] font-bold leading-tight text-[var(--blue)]"
                >
                  <Volume2 size={17} className="shrink-0" /> Dengarkan soal{ex.prompt.includes("___") ? " (kosong dibaca blank)" : ""}
                </button>
              )}
              {/* r25: kalimat Inggris yang ditanyakan artinya boleh
                  didengar juga, bukan cuma dibaca. */}
              {!exam && ex.type === "translate" && ex.speakText && ex.prompt === ex.speakText && (
                <button
                  type="button"
                  aria-label="Dengarkan kalimat bahasa Inggrisnya"
                  onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--blue)]"
                >
                  <Volume2 size={17} /> Dengarkan kalimatnya
                </button>
              )}
            </div>
          )}
          {ex.type === "fill" && ex.sub && <p className="mt-1 font-semibold text-[var(--dim)]">Artinya: {ex.sub}</p>}
          {ex.type === "reading" && <p className="mt-2.5 font-display text-base font-bold leading-snug">{ex.prompt}</p>}

          {/* Pilihan jawaban */}
          {ex.options && (
            <div className="mt-2.5 grid gap-1.5">
              {ex.options.map((opt, optIndex) => {
                const isSel = selected === opt;
                // Ujian: pilihan tidak diwarnai benar/salah sebelum selesai.
                const showState = feedback !== null && !exam;
                const isAnswer = opt === ex.answer;
                let cls = "border-[var(--border)] bg-[var(--surface)]";
                if (showState && isAnswer) cls = "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)]";
                else if (showState && isSel && !isAnswer) cls = "border-[var(--gold)] bg-[var(--warn-bg)] text-[var(--warn-text)]";
                else if (isSel) cls = "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]";
                return (
                  <button
                    key={opt}
                    type="button"
                    data-sound="none"
                    disabled={feedback !== null}
                    aria-pressed={isSel}
                    onClick={() => setSelected(opt)}
                    className={`flex min-w-0 w-full items-center gap-2.5 rounded-2xl border-2 border-b-4 px-3 py-2 text-left text-[15px] font-bold leading-snug transition ${cls}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-display text-[13px] font-black ${
                        showState && isAnswer
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : showState && isSel
                            ? "border-[var(--gold)] bg-[var(--gold)] text-white"
                            : isSel
                              ? "border-[var(--blue)] bg-[var(--blue)] text-white"
                              : "border-[var(--border)] text-[var(--dim)]"
                      }`}
                    >
                      {showState && isAnswer ? <Check size={16} strokeWidth={3.5} /> : showState && isSel ? <X size={16} strokeWidth={3.5} /> : "ABCD"[optIndex]}
                    </span>
                    <span className="min-w-0 flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Sentence builder */}
          {ex.type === "builder" && ex.words && (
            <div className="mt-3">
              <p className="font-semibold text-[var(--dim)]">Artinya: {ex.prompt}</p>
              <div className="mt-2 flex min-h-14 flex-wrap items-start gap-2 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-3" aria-label="Kalimat yang kamu susun">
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
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                Ketuk kata untuk menyusun kalimatnya.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ex.words.map((w, wi) => {
                  const used = built.includes(wi);
                  return (
                    <span key={wi} className="inline-flex items-stretch">
                      <button
                        type="button"
                        data-sound="select"
                        disabled={used || feedback !== null}
                        aria-label={exam ? `Pilih kata ${w}` : `Pilih kata ${w}, dibaca ${pronounceGuide(w)}`}
                        onClick={() => setBuilt([...built, wi])}
                        className={`rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-bold ${
                          used
                            ? "border-transparent bg-[var(--border)] text-transparent"
                            : "border-[var(--border)] bg-[var(--surface)]"
                        }`}
                      >
                        {w}
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mengetik terjemahan */}
          {ex.type === "typing" && (
            <div className="mt-3">
              <p className="whitespace-pre-line break-words font-display text-xl font-bold leading-snug">{ex.prompt}</p>
              {/* r25: soal ketik satu kata (bukan dari ingatan) boleh
                  mendengar bunyi katanya dulu — pemula absolut belum
                  tentu tahu ejaan dari arti saja. Soal ingatan tidak:
                  itu memang menguji ingatan, bantuannya tombol Bantuan. */}
              {!exam && !ex.recall && ex.speakText && !ex.answer.includes(" ") && (
                <button
                  type="button"
                  aria-label="Dengarkan bunyi kata bahasa Inggrisnya"
                  onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--blue)]"
                >
                  <Volume2 size={17} /> Dengarkan katanya
                </button>
              )}
              <label className="mt-3 block">
                <span className="sr-only">Tulis terjemahan bahasa Inggris</span>
                {ex.perkenalanSendiri === "ketik" ? (
                  // r56: perkenalan dua baris benar-benar dua baris.
                  <textarea
                    value={typed}
                    disabled={feedback !== null}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder={"My name is …\nI am from …"}
                    rows={3}
                    autoCapitalize="off"
                    autoComplete="off"
                    aria-label="Ketik perkenalan dua baris dengan datamu sendiri"
                    className="w-full eq-card px-4 py-3 text-base font-semibold outline-none focus:border-[var(--blue)]"
                  />
                ) : (
                  <input
                    value={typed}
                    disabled={feedback !== null}
                    onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && canCheck && !feedback) check(); }}
                    placeholder="Tulis dalam bahasa Inggris…"
                    autoCapitalize="off"
                    autoComplete="off"
                    className="w-full eq-card px-4 py-3 text-base font-semibold outline-none focus:border-[var(--blue)]"
                  />
                )}
              </label>
            </div>
          )}

          {/* Speaking / pronunciation */}
          {ex.type === "speaking" && (
            <>
            <div className="mt-3 grid gap-2">
              <SpeechRow guide={ex.speaker ?? "qori"} mood="encourage" size={40}>
                <p className="font-display text-lg font-bold leading-snug">
                  {ex.perkenalanSendiri === "bicara"
                    ? "Perkenalkan dirimu dengan datamu sendiri, tanpa membaca teks jadi:"
                    : ex.openAnswerPrefixes || ex.answerAlternatives
                    ? "Jawab pertanyaan ini dengan datamu sendiri:"
                    : ex.recall
                      ? "Ingat-ingat dulu, lalu ucapkan jawabannya dari ingatan:"
                      : ex.speaker
                        ? `Ayo ngobrol bareng ${GUIDE_INFO[ex.speaker].name}. Ucapkan kalimat ini:`
                        : "Ayo ucapkan kalimat ini dengan lantang:"}
                </p>
              </SpeechRow>
              <SpeechRow guide="you" mood="think" size={40} side="right">
                <p className="break-words font-display text-xl font-bold leading-snug text-[var(--good-text)]">{ex.prompt}</p>
                {ex.sub && <p className="mt-1 font-semibold text-[var(--good-text)]">{ex.sub}</p>}
                {/* r56: ujian akhir Unit 1 tetap memberi contoh suara
                    sebelum mulai (tanpa teks jadi yang dibaca). */}
                {((!exam && !ex.recall) || ex.contohSuara) && (
                  <button
                    type="button"
                    onClick={() => speak(ex.speakText ?? ex.prompt, ex.speakRate ?? 0.88)}
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                  >
                    <Volume2 size={18} /> Dengarkan contoh
                  </button>
                )}
              </SpeechRow>
            </div>
            <div className="mt-2">
              {canSpeak ? (
                <div className="mt-3 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    data-sound="none"
                    aria-label={listening ? "Berhenti mendengarkan" : "Mulai berbicara"}
                    disabled={feedback !== null}
                    onClick={() => {
                      if (listening) { stopRef.current?.(); setListening(false); }
                      else startMic();
                    }}
                    className={`btn3d flex h-[72px] w-[72px] items-center justify-center rounded-full text-white ${
                      listening ? "bg-[var(--red)] anim-pulse-ring" : "bg-[var(--accent)]"
                    }`}
                    style={{ "--btn-shadow": listening ? "var(--red-dark)" : "var(--accent-dark)" } as React.CSSProperties}
                  >
                    <Mic size={36} />
                  </button>
                  <p className="text-center font-semibold text-[var(--dim)]">
                    {listening ? "Mendengarkan… ucapkan jawabannya" : ex.perkenalanSendiri === "bicara" || ex.openAnswerPrefixes || ex.answerAlternatives ? "Ketuk mikrofon lalu jawab dengan datamu sendiri" : ex.recall ? "Ketuk mikrofon lalu ucapkan dari ingatanmu" : "Ketuk mikrofon lalu ucapkan kalimat di atas"}
                  </p>
                  {transcript && (
                    <p className="rounded-2xl bg-[var(--surface2)] px-4 py-2 text-center font-bold">
                      Kamu mengucapkan: “{transcript}”
                    </p>
                  )}
                  {micError && <p className="text-center font-semibold text-[var(--red)]">{micError}</p>}
                  {ex.perkenalanSendiri !== "bicara" && (
                    <p className="text-center text-sm font-semibold text-[var(--dim)]">
                      Dinilai dari kata yang dikenali mic. Boleh coba lagi sebelum Periksa.
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-4 rounded-2xl bg-[var(--surface2)] px-4 py-3 text-center font-semibold">
                  Mikrofon tidak tersedia di browser ini. Ucapkan kalimatnya dengan lantang, lalu ketik kalimatnya di bawah untuk memeriksa.
                </p>
              )}
              {(!canSpeak || micError) && (
              <label className="mt-3 block">
                <span className="sr-only">Ketik kalimat yang kamu ucapkan</span>
                <input
                  value={typed}
                  disabled={feedback !== null}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="Ketik kalimatnya di sini sebagai ganti mikrofon…"
                  autoCapitalize="off"
                  autoComplete="off"
                  className="w-full eq-card px-4 py-3 text-base font-semibold outline-none focus:border-[var(--blue)]"
                />
              </label>
              )}
            </div>
            </>
          )}

          {/* Mencocokkan kata */}
          {ex.type === "match" && ex.pairs && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="grid content-start gap-2">
                {ex.pairs.map((p) => {
                  const done = matched.includes(p.en);
                  return (
                    <span key={p.en} className="flex items-stretch">
                      <button
                        type="button"
                        data-sound="select"
                        disabled={done || feedback !== null}
                        aria-pressed={matchLeft === p.en}
                        aria-label={exam ? `Kata ${p.en}` : `Kata ${p.en}, dibaca ${pronounceGuide(p.en)}`}
                        onClick={() => setMatchLeft(p.en)}
                        className={`min-w-0 flex-1 rounded-2xl border-2 border-b-4 px-3 py-2.5 font-display font-bold ${
                          done
                            ? "border-[var(--accent)] bg-[var(--good-bg)] text-[var(--good-text)] opacity-60"
                            : matchLeft === p.en
                              ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                              : "border-[var(--border)] bg-[var(--surface)]"
                        }`}
                      >
                        {p.en}
                      </button>
                    </span>
                  );
                })}
              </div>
              <div className="grid content-start gap-2">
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
                            ? "anim-shake border-[var(--gold)] bg-[var(--warn-bg)] text-[var(--warn-text)]"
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

      {/* Bar bawah: periksa / umpan balik. r23: di Muse tombolnya
          diangkat penuh dari bilah bawah Muse, di website normal. */}
      <div className="eq-bottom-pad">
        {feedback === null ? (
          <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-3">
            {/* r25: jalan jujur bila belum ingat. Di ujian semua tipe
                soal boleh dilewati (dulu hanya speaking, sisanya
                memaksa menebak); di belajar biasa speaking boleh
                dilewati, tipe lain memakai tombol Bantuan. */}
            {(exam || ex.type === "speaking") && (
              <button
                type="button"
                aria-label={exam ? "Lewati soal ujian ini, belum ingat" : "Lewati soal bicara ini"}
                onClick={() => record(false, true, "")}
                className="eq-card shrink-0 px-4 py-3 font-display font-bold text-[var(--dim)]"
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
                className="btn3d flex-1 rounded-2xl bg-[var(--accent)] px-4 py-3 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                {exam ? "Catat Jawaban" : "Periksa"}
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
            className={`anim-slide-up ${exam || feedback.helped ? "bg-[var(--info-bg)]" : feedback.correct ? "bg-[var(--good-bg)]" : "bg-[var(--warn-bg)]"}`}
            role="status"
          >
            <div className="mx-auto flex w-full max-w-xl items-start gap-3 px-4 py-3">
              <div className="relative shrink-0 text-center">
                <Mascot size={46} mood={exam ? "think" : feedback.correct ? "proud" : "encourage"} />
                <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
                <span
                  className={`absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ${
                    exam || feedback.helped ? "text-[var(--blue-dark)]" : feedback.correct ? "text-[var(--accent-dark)]" : "text-[var(--warn-text)]"
                  }`}
                  aria-hidden="true"
                >
                  {exam || feedback.correct || feedback.helped ? <Check size={16} strokeWidth={3.5} /> : <X size={16} strokeWidth={3.5} />}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-display text-xl font-bold ${exam || feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}>
                  {exam
                    ? feedback.skipped ? "Dilewati, tidak apa-apa." : "Jawaban tercatat."
                    : feedback.skipped ? "Tidak apa-apa, lanjut!" : feedback.helped ? "Bagus, jujur itu hebat. Nanti diulang lagi supaya nempel." : feedback.correct ? "Benar! Kerja bagus!" : "Belum tepat — tidak apa-apa, kita belajar dari sini."}
                </p>
                {exam ? (
                  <p className="font-semibold text-[var(--info-text)]">
                    {index >= total - 1
                      ? "Soal terakhir. Ketuk Selesai untuk melihat hasil dan pembahasannya."
                      : "Hasil dan pembahasan muncul setelah semua soal selesai. Semangat!"}
                  </p>
                ) : (
                  <p className={`font-semibold ${feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}>{ex.explain}</p>
                )}
                {!exam && ex.type === "speaking" && lastScore !== null && (
                  <div className={`font-semibold ${feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}>
                    <p>Kata dikenali: {lastScore.recognized}% · Kelengkapan: {lastScore.completeness}% ({lastScore.matched}/{lastScore.total} kata)</p>
                    <p>Kelancaran: {lastScore.fluencyLabel}. Kejelasan: {lastScore.clarityLabel}.</p>
                    {lastScore.missing.length > 0 && <p>Kata yang belum terdengar: {lastScore.missing.join(", ")}.</p>}
                    <p className="text-sm">Ini dari kata yang dikenali mikrofon, bukan nilai pengucapan per bunyi.</p>
                  </div>
                )}
                {!exam && !feedback.correct && !noRetry && !isRetry && ex.type !== "match" && (
                  <p className="font-semibold text-[var(--warn-text)]">Soal ini akan muncul sekali lagi di akhir sesi{feedback.skipped ? " — boleh dilewati lagi, tidak apa-apa" : ""}.</p>
                )}
                {!exam && ex.speakText && (
                  <button
                    type="button"
                    onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                    className={`mt-1 inline-flex items-center gap-1 font-bold ${feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}
                  >
                    <Volume2 size={16} /> Dengarkan jawaban
                  </button>
                )}
              </div>
            </div>
            <div className="mx-auto w-full max-w-xl px-4 pb-3">
              <button
                type="button"
                data-sound={index >= total - 1 ? "none" : "primary"}
                onClick={next}
                className="btn3d w-full rounded-2xl px-4 py-3 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{
                  background: "var(--accent)",
                  "--btn-shadow": "var(--accent-dark)",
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
        <div className="eq-dialog-pad fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Konfirmasi keluar">
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-[var(--surface)] p-5 text-center">
            <Mascot size={80} mood="sad" className="mx-auto" />
            <h3 className="mt-2 font-display text-xl font-bold">{exam ? "Keluar dari ujian?" : "Keluar dari pelajaran?"}</h3>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              {exam
                ? "Ujian ini tidak akan dinilai dan tidak ada XP. Kamu bisa mengulang ujian kapan saja, belajar berikutnya tetap terbuka."
                : "Kemajuan sesi ini tidak akan disimpan dan XP sesi ini tidak diberikan. Catatan kesalahan tetap tersimpan untuk review."}
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => setConfirmQuit(false)}
                className="btn3d rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white"
              >
                {exam ? "Lanjut ujian" : "Lanjut belajar"}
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

    </div>
  );
}

/**
 * Materi dibacakan (r21, diperbaiki r28): dengar sambil baca, kata
 * yang sedang dibaca disorot. Batas jujurnya: suara AI natural hanya
 * ada bila API key Gemini pengguna aktif (atau AI bawaan env / rekaman
 * tertanam, yang belum ada di aplikasi ini) — tanpa itu yang bicara
 * suara perangkat, dan itu ditulis apa adanya di layar, tidak
 * pura-pura AI. r28 memperbaiki yang bisa sekarang: suara perangkat
 * terbaik yang tersedia dipilih (bukan asal pertama), kutipan Inggris
 * dalam penjelasan Indonesia dibaca suara Inggris dan sebaliknya,
 * teks panjang diantre per potongan kalimat supaya tidak berhenti di
 * tengah, dan sorotan mengikuti potongan yang sedang dibaca (tanda
 * per kata dari perangkat dipakai bila HP memberikannya).
 * r31: segmen Inggris dikutip untuk suara AI supaya pengucapannya
 * Inggris, label sumber menyebut kedua suara perangkat yang dipakai
 * (Indonesia + Inggris), kegagalan suara perangkat dikatakan jujur
 * (tidak pura-pura membaca), dan mengetuk tombol dengar lain
 * menghentikan bacaan ini — tidak tumpang tindih, tidak lanjut
 * sendiri sesudah dibatalkan.
 * Suara HANYA bunyi karena tombol ini diketuk; soal pilihan jawaban
 * tidak pernah bersuara sendiri.
 */
const aiVoiceCache = new Map<string, { audio: string; rate: number; model: string }>();

export function MateriDibacakan({ text, lang, label, segments: givenSegments }: {
  text: string;
  lang: "id" | "en";
  label: string;
  /** Segmen bahasa eksplisit (kata baru, rumus, contoh+arti). */
  segments?: SpeechSegment[];
}) {
  const [phase, setPhase] = useState<"diam" | "menyiapkan" | "membaca">("diam");
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState("");
  const [source, setSource] = useState("");
  const stopRef = useRef<(() => void) | null>(null);
  const tokenRef = useRef(0);
  // Segmen akhir: kutipan Inggris di dalam segmen Indonesia tetap
  // dipisah supaya dibaca suara Inggris.
  const segments = useMemo<SpeechSegment[]>(() => {
    const base = givenSegments && givenSegments.length > 0
      ? givenSegments
      : [{ text, lang }];
    return base.flatMap((segment) =>
      segmentMixedText(
        segment.text.replace(/[→←↑↓*#>_]/g, " "),
        segment.lang,
      ),
    );
  }, [givenSegments, text, lang]);
  const clean = useMemo(
    () => segments.map((segment) => segment.text).join(" ").replace(/\s+/g, " ").trim(),
    [segments],
  );
  // Untuk suara AI segmen Inggrisnya dikutip (pengucapan Inggris);
  // sorotan tetap teks bersih tanpa tanda kutip.
  const aiText = useMemo(() => aiVoiceText(segments), [segments]);
  const words = useMemo(() => clean.split(" ").filter(Boolean), [clean]);
  // Batas tiap kata dalam proporsi karakter: sorotan mengikuti panjang
  // kata, bukan menganggap semua kata sama lama.
  const bounds = useMemo(() => {
    const total = words.reduce((n, w) => n + w.length + 1, 0) || 1;
    let at = 0;
    return words.map((w) => { at += w.length + 1; return at / total; });
  }, [words]);
  const activeWord = phase === "membaca"
    ? Math.min(words.length - 1, bounds.findIndex((b) => progress <= b))
    : -1;

  useEffect(() => () => { tokenRef.current += 1; stopRef.current?.(); }, []);

  function stop() {
    tokenRef.current += 1;
    stopRef.current?.();
    stopRef.current = null;
    setPhase("diam");
    setProgress(0);
  }

  function track(
    durationMs: number, token: number, claim: number,
    done: () => void, onClaimLost: () => void,
  ) {
    const started = Date.now();
    const timer = setInterval(() => {
      if (token !== tokenRef.current) { clearInterval(timer); return; }
      // Tombol dengar lain diketuk: bacaan ini berhenti, tidak
      // tumpang tindih dengan suara yang baru.
      if (claim !== currentSpeechToken()) {
        clearInterval(timer);
        onClaimLost();
        return;
      }
      const p = Math.min(1, (Date.now() - started) / durationMs);
      setProgress(p);
      if (p >= 1) { clearInterval(timer); done(); }
    }, 100);
    return () => clearInterval(timer);
  }

  async function playAi(
    audio: string, rate: number, token: number, expectedClaim?: number,
  ): Promise<boolean> {
    try {
      const binary = atob(audio);
      const samples = Math.floor(binary.length / 2);
      if (samples < rate / 4) return false;
      const ctx = new AudioContext();
      const buffer = ctx.createBuffer(1, samples, rate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < samples; i += 1) {
        const lo = binary.charCodeAt(i * 2);
        const hi = binary.charCodeAt(i * 2 + 1);
        channel[i] = (((hi << 8) | lo) << 16 >> 16) / 32768;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      await ctx.resume();
      if (token !== tokenRef.current) { void ctx.close(); return true; }
      // Tombol dengar lain diketuk saat suara AI disiapkan/didecode:
      // hasil lama ini tidak boleh menimpa suara yang baru.
      if (expectedClaim !== undefined && expectedClaim !== currentSpeechToken()) {
        void ctx.close().catch(() => undefined);
        setPhase("diam"); setProgress(0); setSource("");
        return true;
      }
      // Konteks audio masih tertahan browser = tidak akan ada bunyi.
      // Jujur gagal supaya suara perangkat yang bicara, bukan sorotan
      // berjalan dalam diam seolah-olah sedang dibacakan.
      if (ctx.state !== "running") { void ctx.close().catch(() => undefined); return false; }
      stopSpeaking();
      const claim = claimSpeech();
      notifySpeechStarted(clean, 1);
      setPhase("membaca");
      const untrack = track(
        buffer.duration * 1000, token, claim,
        () => {
          if (token === tokenRef.current) { setPhase("diam"); setProgress(0); }
        },
        () => {
          stopRef.current?.();
          if (token === tokenRef.current) { setPhase("diam"); setProgress(0); }
        },
      );
      src.onended = () => {
        notifySpeechEnded();
        if (token === tokenRef.current && claim === currentSpeechToken()) {
          setPhase("diam"); setProgress(0);
        }
        void ctx.close().catch(() => undefined);
      };
      stopRef.current = () => {
        untrack();
        try { src.stop(); } catch { /* sudah berhenti */ }
        notifySpeechEnded();
        void ctx.close().catch(() => undefined);
      };
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  function playDevice(token: number) {
    try {
      const synth = window.speechSynthesis;
      if (!synth) {
        setPhase("diam"); setSource("");
        setNote("HP ini tidak punya suara baca perangkat, jadi materi tidak bisa dibacakan di sini. Teksnya tetap bisa kamu baca sendiri.");
        return;
      }
      // Antrean potongan pendek per bahasa: penjelasan Indonesia
      // suara Indonesia terbaik, kutipan/kata Inggris suara Inggris
      // terbaik. Satu ucapan sangat panjang di sebagian Chrome
      // berhenti di tengah; potongan pendek tidak.
      const queue: { text: string; lang: "id" | "en"; start: number }[] = [];
      let charAt = 0;
      for (const segment of segments) {
        for (const chunk of chunkForSpeech(segment.text)) {
          queue.push({ text: chunk, lang: segment.lang, start: charAt });
          charAt += chunk.length + 1;
        }
      }
      const totalChars = Math.max(1, charAt);
      if (queue.length === 0) { setPhase("diam"); return; }
      const voices = {
        id: bestDeviceVoice(synth, "id"),
        en: bestDeviceVoice(synth, "en"),
      };
      // Label jujur: sebut SEMUA suara yang benar-benar dipakai
      // (materi campuran memakai suara Indonesia + Inggris), dan
      // bahasa yang suaranya tidak ada di HP ini dikatakan apa adanya.
      const usedLangs = [...new Set(queue.map((chunk) => chunk.lang))];
      const voiceNames = [...new Set(
        usedLangs.map((l) => voices[l]?.name).filter(Boolean),
      )];
      setSource(voiceNames.length > 0
        ? `Suara perangkat: ${voiceNames.join(" + ")}`
        : "Suara perangkat bawaan HP ini");
      const missing = usedLangs.filter((l) => !voices[l]);
      if (missing.length > 0) {
        const names = missing.map((l) => (l === "id" ? "Indonesia" : "Inggris")).join(" dan ");
        setNote(`HP ini tidak punya suara bahasa ${names}, jadi bagian itu dibacakan suara bawaan perangkat — bunyinya bisa kurang pas. Teksnya tetap bisa kamu baca sambil mendengar.`);
      }
      const claim = claimSpeech();
      synth.cancel();
      notifySpeechStarted(clean, lang === "id" ? 0.98 : 0.88);
      setPhase("membaca");
      setProgress(0);
      let stopped = false;
      let timer: ReturnType<typeof setInterval> | null = null;
      let safety: ReturnType<typeof setTimeout> | null = null;
      const clearTimers = () => {
        if (timer) clearInterval(timer);
        if (safety) clearTimeout(safety);
        timer = null;
        safety = null;
      };
      const finishAll = () => {
        clearTimers();
        notifySpeechEnded();
        if (token === tokenRef.current) { setPhase("diam"); setProgress(0); }
      };
      // Tombol dengar lain mengambil alih suara: bacaan ini selesai
      // di sini, tidak lanjut sendiri dan tidak membatalkan suara baru.
      const finishExternal = () => {
        stopped = true;
        clearTimers();
        if (token === tokenRef.current) { setPhase("diam"); setProgress(0); }
      };
      // Suara perangkat benar-benar gagal: berhenti dan katakan
      // jujur, bukan sorotan berjalan dalam diam seolah membaca.
      const failAll = (startedAny: boolean) => {
        stopped = true;
        clearTimers();
        synth.cancel();
        notifySpeechEnded();
        if (token === tokenRef.current) {
          setPhase("diam"); setProgress(0);
          setNote(startedAny
            ? "Suara perangkat berhenti di tengah di HP ini. Ketuk tombolnya lagi untuk mengulang, atau baca teksnya sambil menunggu suara AI tersedia."
            : "Suara perangkat tidak keluar di HP ini. Coba ketuk lagi, periksa volume media, atau baca teksnya sendiri dulu.");
        }
      };
      stopRef.current = () => {
        stopped = true;
        clearTimers();
        synth.cancel();
        notifySpeechEnded();
      };
      let startedAny = false;
      const speakChunk = (index: number) => {
        if (stopped || token !== tokenRef.current) return;
        if (claim !== currentSpeechToken()) { finishExternal(); return; }
        const chunk = queue[index];
        if (!chunk) { finishAll(); return; }
        const utter = new SpeechSynthesisUtterance(chunk.text);
        utter.lang = chunk.lang === "id" ? "id-ID" : "en-US";
        utter.rate = chunk.lang === "id" ? 0.98 : 0.88;
        const voice = voices[chunk.lang];
        if (voice) utter.voice = voice;
        // Sorotan di dalam potongan: tanda per kata dari perangkat
        // bila ada; bila tidak, perkiraan tempo baca bahasa itu.
        const charsPerSecond = chunk.lang === "id" ? 14.5 : 11.5;
        const estimatedMs = Math.max(700, (chunk.text.length / charsPerSecond) * 1000);
        const startedAt = Date.now();
        let boundaryChars = -1;
        utter.onstart = () => { startedAny = true; };
        utter.onboundary = (event) => {
          if (typeof event.charIndex === "number") boundaryChars = event.charIndex;
        };
        clearTimers();
        timer = setInterval(() => {
          if (stopped || token !== tokenRef.current) { clearTimers(); return; }
          if (claim !== currentSpeechToken()) { finishExternal(); return; }
          const within = boundaryChars >= 0
            ? Math.min(chunk.text.length, boundaryChars)
            : Math.min(chunk.text.length, ((Date.now() - startedAt) / estimatedMs) * chunk.text.length);
          setProgress(Math.min(1, (chunk.start + within) / totalChars));
        }, 100);
        let advanced = false;
        const advance = () => {
          if (advanced) return;
          advanced = true;
          clearTimers();
          if (claim !== currentSpeechToken()) { finishExternal(); return; }
          setProgress(Math.min(1, (chunk.start + chunk.text.length) / totalChars));
          speakChunk(index + 1);
        };
        utter.onend = advance;
        utter.onerror = (event) => {
          // Dibatalkan pengguna/tombol dengar lain bukan kegagalan.
          if (event.error === "canceled" || event.error === "interrupted") {
            if (claim !== currentSpeechToken()) finishExternal();
            return;
          }
          // Kegagalan nyata (suara/bahasa tidak tersedia, sintesis
          // gagal): berhenti jujur, jangan lewati potongan diam-diam.
          if (!advanced) { advanced = true; failAll(startedAny); }
        };
        // Pengaman: sebagian HP tidak pernah mengirim onend.
        // Lewat jauh dari perkiraan, lanjut potongan berikutnya
        // daripada sorotan dan suara macet selamanya.
        safety = setTimeout(advance, estimatedMs * 2 + 2500);
        synth.speak(utter);
      };
      speakChunk(0);
    } catch {
      setPhase("diam");
      setSource("");
      setNote("Suara perangkat tidak bisa dimulai di HP ini. Teksnya tetap bisa kamu baca sendiri.");
    }
  }

  async function start() {
    const token = ++tokenRef.current;
    stopSpeaking();
    // Klaim giliran suara sejak tombol diketuk, bukan saat audio
    // tiba: tombol dengar lain yang diketuk selama menunggu AI
    // membatalkan hasil lama ini.
    const startClaim = claimSpeech();
    const superseded = () => startClaim !== currentSpeechToken();
    setNote("");
    setSource("");
    setProgress(0);
    const cached = aiVoiceCache.get(`${lang}:${aiText}`);
    if (cached) {
      setSource(`Suara AI natural (${cached.model})`);
      if (await playAi(cached.audio, cached.rate, token, startClaim)) return;
      if (token !== tokenRef.current || superseded()) return;
      setNote("Audio AI tidak bisa diputar di browser ini, jadi suara perangkat yang bicara.");
      playDevice(token);
      return;
    }
    setPhase("menyiapkan");
    try {
      // r22: batas tegas 12 detik. Dulu suara AI bisa digantung
      // 25 detik x 2 model x 2 key sebelum suara perangkat bicara,
      // jadi di HP terasa "tidak ada suara". Lewat 12 detik, suara
      // perangkat langsung bicara dan sebabnya ditulis jujur.
      const result = await Promise.race([
        api.aiVoice({ text: aiText.slice(0, 1200), lang }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("suara-ai-lama")), 12000)),
      ]);
      if (token !== tokenRef.current) return;
      if (result.audio_base64) {
        aiVoiceCache.set(`${lang}:${aiText}`, {
          audio: result.audio_base64, rate: result.sample_rate,
          model: result.model ?? "Gemini",
        });
        if (superseded()) { setPhase("diam"); setSource(""); return; }
        setSource(`Suara AI natural (${result.model ?? "Gemini"})`);
        if (await playAi(result.audio_base64, result.sample_rate, token, startClaim)) return;
        if (superseded()) return;
        setNote("Audio AI tidak bisa diputar di browser ini, jadi suara perangkat yang bicara.");
      } else if (result.note) {
        if (superseded()) { setPhase("diam"); setSource(""); return; }
        setNote(result.note);
      }
    } catch {
      if (token !== tokenRef.current) return;
      if (superseded()) { setPhase("diam"); setSource(""); return; }
      setNote("Suara AI lama atau tidak terhubung (batas 12 detik), jadi suara perangkat yang bicara sekarang. Periksa API key Gemini di Profil bila sering begini.");
    }
    if (token !== tokenRef.current || superseded()) {
      if (token === tokenRef.current) { setPhase("diam"); setSource(""); }
      return;
    }
    playDevice(token);
  }

  // Tidak mau menunggu suara AI dibuat: suara perangkat langsung
  // bicara sekarang, hasil AI yang datang belakangan diabaikan.
  function deviceNow() {
    const token = ++tokenRef.current;
    setNote("");
    setSource("");
    playDevice(token);
  }

  return (
    <div className="mt-3 rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-sound="none"
          onClick={() => (phase === "diam" ? void start() : stop())}
          aria-label={phase === "diam" ? label : "Berhenti membacakan"}
          className="btn3d flex h-11 shrink-0 items-center gap-2 rounded-2xl bg-[var(--blue)] px-4 font-display font-bold text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          {phase === "menyiapkan"
            ? <Loader2 size={19} className="animate-spin" />
            : phase === "membaca" ? <Square size={17} /> : <Volume2 size={19} />}
          {phase === "menyiapkan" ? "Menyiapkan suara AI…" : phase === "membaca" ? "Berhenti" : label}
        </button>
        {source && (
          <span className="min-w-[150px] flex-1 text-xs font-black text-[var(--dim)]">{source}</span>
        )}
      </div>
      {phase === "menyiapkan" ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-[var(--dim)]">
            Suara AI sedang dibuat, bisa sampai sekitar 12 detik.
          </p>
          <button
            type="button"
            onClick={deviceNow}
            className="rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-display text-sm font-bold text-[var(--blue-dark)]"
          >
            Pakai suara perangkat saja
          </button>
        </div>
      ) : (
        <p className="mt-2 text-xs font-semibold text-[var(--dim)]">
          Ketuk untuk dengar sambil membaca. Suaranya memakai suara terbaik yang tersedia di HP ini.
        </p>
      )}
      {phase === "membaca" && (
        <p className="mt-2.5 text-[16px] font-semibold leading-relaxed" aria-live="off">
          {words.map((word, i) => (
            <span
              key={`${i}-${word}`}
              className={i === activeWord
                ? "rounded-md bg-[var(--gold)] px-0.5 font-black text-[#4a3500]"
                : i < activeWord ? "text-[var(--dim)]" : ""}
            >
              {word}{i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
      )}
      {note && <p className="mt-2 text-sm font-semibold text-[var(--dim)]">{note}</p>}
    </div>
  );
}
