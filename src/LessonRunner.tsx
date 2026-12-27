import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
Check, ChevronDown, ChevronUp, Lightbulb, Loader2, Mic, Music, Square, Turtle, Volume2, VolumeX, X,
} from "lucide-react";
import { ajarTampilTerbuka, answerMatches, kunciAjar, petunjukTanpaJawaban, openAnswerMatches, perkenalanSendiriMatches, ringkasUmpanBalik, speechBreakdown, typingAnswerVerdict, type Exercise, type SpeechBreakdown } from "./exercises";
import { SPEECH_STOPPED_EVENT, aiVoiceText, bestDeviceVoice, chunkForSpeech, claimSpeech, currentSpeechToken, listenOnce, notifySpeechEnded, notifySpeechStarted, pcmBase64ToBuffer, playSound, recognitionSupported, segmentMixedText, speak, stopSpeaking, trackAiAudioSource, ttsSupported, unlockAudioContext, type SpeechSegment } from "./speech";
import { api } from "./api";

// Adaptasi runtime website: batas input dari skema server Muse, ditulis langsung.
const FIELDS = {
  answerCheck: { given: { name: "given", maxLength: 400, required: true } },
};
import { GUIDE_INFO, GuideAvatar, Mascot, NamedAvatar, SpeechRow, type GuideId } from "./Mascot";
import { pronounceGuide } from "./pronounce";

export type AnswerRecord = {
  exercise: Exercise;
  correct: boolean;
  skipped?: boolean;
  retry?: boolean;
  /** Jawaban yang diberikan pengguna (untuk pembahasan ujian). */
  given?: string;
  /**
   * r68: soal bicara dijawab dengan ketik (Ketik kali ini / mode
   * ketik). Bintang tetap adil dari ketikannya, tetapi kemampuan
   * bicara belum dinilai — hasil sesi tidak boleh disebut Sempurna
   * seolah bicara sudah terbukti.
   */
  typedSpeaking?: boolean;
};

export type LessonProgressSnapshot = {
  queue: Exercise[];
  index: number;
  records: AnswerRecord[];
  selected: string;
  typed: string;
  built: number[];
  feedback: { correct: boolean; skipped?: boolean; helped?: boolean; note?: string } | null;
  matched: string[];
  matchErrors: number;
  transcript: string;
  dibantu: boolean;
};

type Props = {
  title: string;
  exercises: Exercise[];
  initialProgress?: LessonProgressSnapshot | null;
  onProgress?: (snapshot: LessonProgressSnapshot) => void;
  sound: boolean;
  onAnswer: (rec: AnswerRecord) => void;
  onFinish: (records: AnswerRecord[]) => void;
  onQuit: () => void;
  /** Tes penempatan: soal salah tidak diulang di akhir sesi. */
  noRetry?: boolean;
  /**
   * Blok Review Ingatan (r74): soal salah/lewat TIDAK berputar lagi
   * di blok yang sama; materinya dijadwalkan ulang (±1 jam) dan
   * keluar dari total antrean, jadi blok tepat sejumlah soal awal
   * dan progress tidak mundur.
   */
  reviewBlock?: boolean;
  /**
   * r76: total antrean review saat blok dimulai. Ditampilkan live
   * di kepala sesi dan turun nyata tiap soal blok ini selesai
   * (benar/salah/lewat), supaya angka Latihan tidak terasa diam
   * di tempat sesudah menjawab benar.
   */
  reviewTotal?: number;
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
  /** r57: bisu musik kecil di kepala pelajaran (spec desain layar soal). */
  musicOn?: boolean;
  onToggleMusic?: () => void;
  speakingMode?: "bicara" | "ketik" | "mati";
};

/**
 * r60 A3: tinggi keyboard yang menutupi layout viewport.
 * Di sebagian HP keyboard mengecilkan visualViewport tetapi tidak
 * mengecilkan layout viewport, jadi kotak ketik/tombol yang menempel
 * di bawah tertutup keyboard. Selisihnya dihitung murni di sini
 * (teruji), lalu dipakai LessonRunner dan kotak ketik tutor.
 */
export function keyboardInset(
  innerHeight: number,
  viewportHeight: number,
  viewportOffsetTop = 0,
): number {
  if (!Number.isFinite(innerHeight) || !Number.isFinite(viewportHeight)) return 0;
  return Math.max(0, Math.round(innerHeight - viewportHeight - viewportOffsetTop));
}

export function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const update = () => setInset(
      keyboardInset(window.innerHeight, vv.height, vv.offsetTop));
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return inset;
}

/** Gulir kotak ketik ke area yang benar-benar terlihat sesudah keyboard naik. */
export function fokusDiAtasKeyboard(el: HTMLElement) {
  window.setTimeout(() => {
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 260);
}

/**
 * r59 satu baris percakapan ringkas: avatar di kolomnya sendiri
 * (tidak menutupi teks), nama pembicara tertulis kecil di dalam
 * gelembung, Kamu di kanan dengan gelembung hijau putus-putus.
 * `kecil` untuk baris contoh supaya contoh + soal + 4 pilihan +
 * Periksa pas satu layar HP tanpa scroll.
 */
function BarisBicara({
  guide, side = "left", kecil = false, peran, children,
}: {
  guide: GuideId;
  side?: "left" | "right";
  kecil?: boolean;
  // r84 temuan vision r83 (peran Kamu/pelayan dialog): baris dialog
  // dulu hanya menulis nama, peran tidak tampil sama sekali di
  // percakapan. Peran konteks bisa menimpa peran tetap karakter
  // (Kamu = Pembeli saat lawan bicara penjual/pelayan).
  peran?: string;
  children: React.ReactNode;
}) {
  const kanan = side === "right";
  return (
    <div className={`flex items-center gap-2 ${kanan ? "flex-row-reverse" : ""}`}>
      <GuideAvatar guide={guide} mood={kanan ? "think" : "happy"} size={kecil ? 30 : 38} />
      <div
        className={`min-w-0 flex-1 px-3 ${kecil ? "py-1.5" : "py-2"} ${
          kanan
            ? "rounded-2xl rounded-tr-md border-2 border-dashed border-[var(--accent)] bg-[var(--good-bg)]"
            : "rounded-2xl rounded-tl-md border-2 border-[var(--border)] bg-[var(--surface)]"
        }`}
      >
        <p className={`font-display text-[11px] font-black uppercase leading-tight tracking-wide ${kanan ? "text-[var(--good-text)]" : "text-[var(--blue-dark)]"}`}>
          {GUIDE_INFO[guide].name}
          <span className="font-bold normal-case tracking-normal opacity-80">
            {" "}· {peran ?? GUIDE_INFO[guide].role}
          </span>
        </p>
        {children}
      </div>
    </div>
  );
}

export function LessonRunner({
  title, exercises, initialProgress, onProgress, sound, onAnswer, onFinish, onQuit, noRetry, reviewBlock, reviewTotal, exam, materiBaru, musicOn, onToggleMusic, speakingMode = "bicara",
}: Props) {
  // Antrean soal lokal: soal yang salah diulang sekali di akhir sesi.
  // r61: bila ada progres tersimpan, sesi dibuka persis di soal dan
  // jawaban terakhir, bukan dari awal.
  const awal = initialProgress && initialProgress.queue.length > 0
    ? initialProgress : null;
  const [queue, setQueue] = useState<Exercise[]>(() => {
    const base = awal?.queue ?? exercises;
    if (speakingMode !== "ketik") return base;
    return base.map((e) => e.type === "speaking"
      ? { ...e, type: "typing" as const,
          instruction: `Latihan ketik: ${e.instruction}` }
      : e);
  });
  // r70 temuan vision r69: Verb 2 selesai tapi layar kosong dan
  // penyelesaiannya dibuang. Indeks pulihan dijepit ke antrean
  // yang ada; indeks di luar antrean tidak lagi merender null.
  const [index, setIndex] = useState(() => {
    const antrean = awal?.queue ?? exercises;
    const i = awal?.index ?? 0;
    return antrean.length === 0 ? 0
      : Math.min(Math.max(0, i), antrean.length - 1);
  });
  const [selected, setSelected] = useState<string>(awal?.selected ?? "");
  const [typed, setTyped] = useState(awal?.typed ?? "");
  const [built, setBuilt] = useState<number[]>(awal?.built ?? []);
  const [feedback, setFeedback] = useState<null | {
    correct: boolean; skipped?: boolean; helped?: boolean; note?: string;
  }>(awal?.feedback ?? null);
  const [records, setRecords] = useState<AnswerRecord[]>(awal?.records ?? []);
  // r70: cermin sinkron records. Tombol selesai membaca ref ini,
  // bukan closure render, jadi jawaban terakhir (termasuk soal
  // match yang tercatat lewat setTimeout) tidak pernah tertinggal
  // dari penyelesaian yang diserahkan ke onFinish.
  const recordsRef = useRef<AnswerRecord[]>(awal?.records ?? []);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [shake, setShake] = useState(false);
  // match
  const [matchLeft, setMatchLeft] = useState<string>("");
  const [matched, setMatched] = useState<string[]>(awal?.matched ?? []);
  const [matchErrors, setMatchErrors] = useState(awal?.matchErrors ?? 0);
  const [wrongPair, setWrongPair] = useState<string>("");
  // speaking
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState(awal?.transcript ?? "");
  const [micError, setMicError] = useState("");
  // r65: pilihan ketik per soal bicara, bukan hanya mode sejak awal
  // di Pengaturan. Reset di tiap soal; tidak mengubah pengaturan.
  const [ketikKaliIni, setKetikKaliIni] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);
  const recordedRef = useRef<Set<number>>(new Set(
    awal ? awal.records.map((_, i) => i) : []));
  const finishedRef = useRef(false);
  const [lastScore, setLastScore] = useState<SpeechBreakdown | null>(null);
  const [speaking, setSpeaking] = useState(false);
  // Suara benar-benar sudah mulai berbunyi (onstart TTS). Di antara
  // ketukan dan onstart tampil status "Menyiapkan suara…" seketika,
  // agar pengguna tahu ketukannya diterima walau TTS perangkat telat.
  const [speechStarted, setSpeechStarted] = useState(false);
  // r19: bantuan terbuka, dan tulisan soal suara bila TTS tidak bunyi.
  const [dibantu, setDibantu] = useState(awal?.dibantu ?? false);
  // r52: ajaran hanya terbuka ringkas saat materinya benar-benar
  // baru di sesi ini; soal berikutnya cukup bar petunjuk satu baris.
  // State ini = petunjuk/detail sedang dibuka pengguna (diketuk).
  const [ajarTerbuka, setAjarTerbuka] = useState(false);
  // r77: di Latihan/ulangan terjemahan tidak tampil otomatis
  // (bocor jawaban); di materi baru tetap terbuka sebagai ajaran.
  const [lihatArti, setLihatArti] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [teksSuara, setTeksSuara] = useState(false);
  const [peringatanTeks, setPeringatanTeks] = useState(false);
  const [suaraGagal, setSuaraGagal] = useState(false);
  // r74: tombol dengar yang suaranya tidak berbunyi tidak lagi
  // senyap tanpa penjelasan; catatan ini tampil di bawah kepala sesi.
  const [catatanAudio, setCatatanAudio] = useState("");
  // r60 A1: suara perangkat diam -> suara AI disiapkan sebagai
  // cadangan. Transkrip tetap tertutup sampai pengguna sendiri
  // mengetuk tombol tulisannya (dan itu dicatat dibantu).
  const [suaraAiMenyiapkan, setSuaraAiMenyiapkan] = useState(false);
  // r73: pendapat kedua AI sedang memeriksa jawaban ketik yang
  // ditolak pemeriksa lokal (tombol Periksa menunggu, bukan diam).
  const [memeriksaAi, setMemeriksaAi] = useState(false);
  const suaraTokenRef = useRef(0);
  const stopAiRef = useRef<(() => void) | null>(null);
  const keyboard = useKeyboardInset();

  const ex = queue[index];
  // r68 progres angka satu sumber: penyebut "Soal X dari Y" dibekukan
  // sejak sesi dibuka. Soal ulangan yang ditambah di akhir tidak
  // lagi menggeser Y di tengah sesi (dulu 8 bisa jadi 9, 10, ...);
  // ulangan berlabel sendiri.
  const [totalAwal] = useState(() => (awal?.queue ?? exercises).length);
  const total = totalAwal;
  const jumlahUlangan = Math.max(0, queue.length - totalAwal);
  const diUlangan = index >= totalAwal;
  const isRetry = Boolean(ex?.id.endsWith("-retry"));
  useEffect(() => {
    onProgress?.({
      queue, index, records, selected, typed, built, feedback,
      matched, matchErrors, transcript, dibantu,
    });
    // onProgress identitasnya berubah tiap render App; snapshot
    // dikirim saat isi sesi berubah saja.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, index, records, selected, typed, built, feedback,
    matched, matchErrors, transcript, dibantu]);
  const canSpeak = useMemo(() => recognitionSupported(), []);
  const hasTts = useMemo(() => ttsSupported(), []);

  // r59: reset soal baru SEBELUM layar tergambar (useLayoutEffect),
  // bukan sesudahnya. Dulu useEffect biasa: soal baru sempat
  // tergambar satu frame di posisi scroll soal sebelumnya — keluhan
  // pengguna "pas baru masuk soal malah dari bawah padahal mulai
  // dari atas" — dan umpan balik soal lama ikut berkedip. Sekarang
  // frame pertama soal baru sudah bersih dan mulai dari atas.
  const restoredFirstRef = useRef(Boolean(awal));
  useLayoutEffect(() => {
    if (restoredFirstRef.current) {
      restoredFirstRef.current = false;
      return undefined;
    }
    setSelected("");
    setTyped("");
    setBuilt([]);
    setFeedback(null);
    setMatchLeft("");
    setMatched([]);
    setMatchErrors(0);
    setTranscript("");
    setMicError("");
    setKetikKaliIni(false);
    setLastScore(null);
    setSpeaking(false);
    setSpeechStarted(false);
    setDibantu(false);
    setAjarTerbuka(false);
    setLihatArti(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setTeksSuara(false);
    setPeringatanTeks(false);
    setSuaraGagal(false);
    setSuaraAiMenyiapkan(false);
    suaraTokenRef.current += 1;
    stopAiRef.current?.();
    stopAiRef.current = null;
    // r19: TIDAK lagi memutar suara sendiri. Di Chrome Android suara
    // tanpa ketukan sering diam-diam tidak bunyi, dan pengguna melihat
    // layar kosong lalu disuruh menjawab. Sekarang tombol biru besar
    // yang diketuk pengguna sendiri, dan kegagalan suara terdeteksi.
    return undefined;
  }, [index, ex?.type, ex?.speakText, ex?.speakRate]);

  // Hentikan suara & mikrofon saat keluar dari sesi.
  useEffect(() => () => {
    suaraTokenRef.current += 1;
    stopAiRef.current?.();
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

  // r85: tombol Berhenti melayang global — status suara di sesi ini
  // ikut berhenti, tidak menggantung "Sedang berbunyi".
  useEffect(() => {
    const berhenti = () => {
      suaraTokenRef.current += 1;
      stopAiRef.current?.();
      stopAiRef.current = null;
      setCatatanAudio("");
      setSpeaking(false);
      setSpeechStarted(false);
      setSuaraAiMenyiapkan(false);
    };
    window.addEventListener(SPEECH_STOPPED_EVENT, berhenti);
    return () => window.removeEventListener(SPEECH_STOPPED_EVENT, berhenti);
  }, []);

  // r70: antrean kosong/indeks habis BUKAN layar kosong. Jalan
  // selesai selalu ada dan catatan yang sudah terkumpul tetap
  // diserahkan ke onFinish, tidak dibuang.
  if (!ex) {
    return (
      <div className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
        <div className="pt-safe">
          <div className="mx-auto w-full max-w-xl px-4 pb-32 md:max-w-[680px] lg:max-w-[840px] pt-10 text-center">
            <h2 className="font-display text-2xl font-bold leading-tight">
              {records.length > 0
                ? "Sesi ini sudah selesai dikerjakan"
                : "Soal sesi ini belum siap"}
            </h2>
            <p className="mt-2 font-semibold text-[var(--dim)]">
              {records.length > 0
                ? `${records.length} jawabanmu tersimpan. Ketuk tombol di bawah untuk menyimpan hasilnya.`
                : "Tidak ada soal yang bisa ditampilkan. Kembali dulu, lalu buka lagi pelajarannya."}
            </p>
            {records.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  if (finishedRef.current) return;
                  finishedRef.current = true;
                  onFinish(records);
                }}
                className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Selesai &amp; Simpan Hasil
              </button>
            ) : (
              <button
                type="button"
                onClick={onQuit}
                className="btn3d mt-5 w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Kembali
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const builtSentence = built.map((i) => ex.words?.[i] ?? "").join(" ");

  const canCheck =
    ex.type === "builder" ? built.length === (ex.words?.length ?? 0) && built.length > 0
    : ex.type === "typing" ? typed.trim().length > 0
    : ex.type === "speaking" ? (speakingMode === "mati" || transcript.trim().length > 0 || typed.trim().length > 0)
    : ex.type === "match" ? false
    : selected.length > 0;

  // r74: semua tombol dengar lewat sini. Bila suara perangkat tidak
  // berbunyi (mis. desktop tanpa suara Inggris), pengguna melihat
  // penjelasannya, bukan tombol senyap tanpa sebab.
  function dengarkan(text: string, rate = 0.88) {
    if (!text.trim()) return;
    unlockAudioContext();
    // r76: ketukan Dengarkan selalu terlihat akibatnya — status
    // memutar, lalu berbunyi, atau penjelasan gagalnya. Tidak
    // pernah senyap tanpa tanda apa pun di layar.
    setCatatanAudio("Memutar suara… dengarkan baik-baik ya.");
    // r77 temuan vision r76: Dengarkan "neighbour" senyap, hanya
    // peringatan. Tanpa onError sendiri, kegagalan suara perangkat
    // beralih ke suara AI di speech.ts (status berbunyi di bawah
    // ikut menyala saat suara AI mulai); peringatan hanya bila
    // suara AI pun tidak tersedia.
    const jalan = speak(
      text,
      rate,
      () => setCatatanAudio(""),
      () => setCatatanAudio("Sedang berbunyi — dengarkan baik-baik ya."),
      1,
    );
    if (!jalan) {
      setCatatanAudio(
        "Suara belum bisa diputar. Teks soalnya tetap bisa kamu baca dan soal tetap bisa dikerjakan.");
    }
  }

  function record(
    correct: boolean, skipped = false, given?: string, note?: string,
    exerciseOverride?: Exercise, typedSpeaking = false,
  ) {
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
    const rec: AnswerRecord = {
      exercise: exerciseOverride ?? ex, correct: finalCorrect, skipped,
      retry: isRetry, given, typedSpeaking: typedSpeaking || undefined,
    };
    recordsRef.current = [...recordsRef.current, rec];
    setRecords(recordsRef.current);
    // r63: total soal tidak menyusut diam-diam di tengah sesi
    // (dulu 13 bisa jadi 10 karena soal sejenis dibuang sesudah
    // 3 benar beruntun). Volume sudah dipersingkat di awal sesi;
    // angka "Soal X dari Y" tetap sama dari awal sampai akhir.
    onAnswer(rec);
    setFeedback({ correct: finalCorrect, skipped, helped, note });
    correct = finalCorrect;
    if (exam) {
      // Ujian: bunyi netral saja, benar/salah tidak dibocorkan.
      if (!skipped) playSound("select", sound);
      return;
    }
    // Dibantu bukan kesalahan: bunyi netral, tanpa guncangan.
    if (!skipped) playSound(helped ? "select" : correct ? "correct" : "wrong", sound);
    // Soal yang salah atau dibantu muncul sekali lagi di akhir sesi.
    // r60 temuan vision: melewati bicara TIDAK diulang di sesi yang
    // sama, tidak dipuji, dan tidak memberi bintang — statusnya
    // jujur belum dinilai, tanpa hukuman dan tanpa mengunci.
    if (!correct || helped || skipped) {
      if (!helped && !skipped) {
        setShake(true);
        setTimeout(() => setShake(false), 450);
      }
      // r83: yang dilewati jujur tidak dipaksa muncul lagi di sesi
      // yang sama; ia dijadwalkan ulangan lewat SRS, bukan jebakan.
      if (!exam && !noRetry && !reviewBlock && !isRetry && ex.type !== "match"
        && !skipped) {
        // r85: ulangan tidak mengulang urutan pilihan yang sama —
        // pengecoh diacak ulang supaya yang diingat isinya, bukan
        // posisi jawabannya.
        const opsiAcak = ex.options && ex.options.length > 1
          ? [...ex.options].sort(() => Math.random() - 0.5)
          : ex.options;
        setQueue((q) => [...q, {
          ...ex, id: `${ex.id}-retry`,
          instruction: `Coba lagi: ${ex.instruction}`,
          options: opsiAcak,
        }]);
      }
    }
  }

  /**
   * r73 hibrida koreksi, tanpa membuat menunggu: pemeriksa lokal
   * memutuskan seketika bila yakin — benar langsung benar, dan
   * salah yang jelas tidak nyambung langsung salah tanpa AI. AI
   * server hanya pendapat kedua untuk kasus RAGU (jawaban ditolak
   * lokal tetapi masih berbagi kata isi/bentuk kata dengan kunci,
   * jadi mungkin parafrase wajar), dengan batas keras 2 detik dan
   * jawaban singkat benar/salah. AI lambat/tidak yakin/kuota habis
   * -> aplikasi memutuskan sendiri menurut kunci (verdict lokal),
   * pengguna tidak pernah digantung.
   */
  function pendapatKeduaAi(
    soal: Exercise, jawaban: string,
    selesai: (benar: boolean, catatan?: string) => void,
  ) {
    const fungsi = new Set(["a", "an", "the", "i", "you", "he", "she",
      "it", "we", "they", "is", "are", "am", "was", "were", "to", "of",
      "in", "on", "at", "for", "with", "and", "or", "my", "your"]);
    const isi = (s: string) => s.toLowerCase()
      .replace(/[^a-z0-9 ]/g, " ").split(" ")
      .filter((w) => w && !fungsi.has(w));
    const kataKunci = new Set([
      ...isi(soal.answer),
      ...(soal.answerAlternatives ?? []).flatMap(isi),
      ...isi(soal.prompt),
    ]);
    const kataJawaban = isi(jawaban);
    const berbagiKata = kataJawaban.some((w) => kataKunci.has(w)
      || [...kataKunci].some((k) => k.length >= 4 && w.length >= 4
        && (k.startsWith(w.slice(0, 4)) || w.startsWith(k.slice(0, 4)))));
    // Parafrase sinonim penuh ("The celebration made them joyful"
    // untuk kunci party) tidak berbagi kata isi, tetapi bentuknya
    // kalimat utuh sebanding kunci: itu ragu, bukan jelas salah.
    // Yang jelas salah seketika hanya jawaban pendek/tidak
    // berbentuk kalimat yang tidak nyambung sama sekali.
    const panjangKunci = Math.max(1, isi(soal.answer).length);
    const bentukKalimat = kataJawaban.length >= 3
      && kataJawaban.length >= Math.ceil(panjangKunci / 2)
      && kataJawaban.length <= panjangKunci * 2 + 2;
    const ragu = berbagiKata || bentukKalimat;
    if (!ragu) {
      // Lokal yakin salah: putuskan seketika, tanpa AI, tanpa jeda.
      selesai(false);
      return;
    }
    setMemeriksaAi(true);
    const batas = new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), 2_000);
    });
    const tanya = api.answerCheck({
      instruction: soal.instruction,
      prompt: soal.prompt || soal.instruction,
      answer: soal.answer,
      alternatives: (soal.answerAlternatives ?? []).slice(0, 8),
      given: jawaban,
      level: (["A1", "A2", "B1", "B2", "C1"].includes(soal.cefr ?? "")
        ? soal.cefr : "A1") as "A1" | "A2" | "B1" | "B2" | "C1",
    }).catch(() => null);
    void Promise.race([tanya, batas]).then((hasil) => {
      setMemeriksaAi(false);
      if (!hasil || hasil.verdict === "tidak_tersedia") {
        // r77: AI timeout tidak boleh menghukum jawaban yang memuat
        // semua kata inti kunci (mis. win untuk win a game dulu
        // ditolak, timeout, lalu diulang). Aplikasi memutuskan
        // sendiri: inti lengkap = benar, selain itu verdict lokal.
        const intiKunci = isi(soal.answer);
        const intiLengkap = intiKunci.length > 0
          && intiKunci.every((w) => kataJawaban.includes(w)
            || kataJawaban.some((g) => g.length >= 4 && w.length >= 4
              && (g.startsWith(w.slice(0, 4)) || w.startsWith(g.slice(0, 4)))));
        const kataIntiTunggal = kataJawaban.length === 1
          && intiKunci.includes(kataJawaban[0] as string);
        if (intiLengkap || kataIntiTunggal) {
          selesai(true,
            `Kata intinya tepat. Contoh lengkapnya: “${soal.answer}.”`);
          return;
        }
        selesai(false, hasil
          ? hasil.reason_id
          : "AI pemeriksa tidak menjawab dalam 2 detik, jadi jawaban ini diputuskan pemeriksa lokal menurut kunci.");
        return;
      }
      if (hasil.verdict === "benar") {
        selesai(true,
          `Diperiksa AI: ${hasil.reason_id} Contoh lain: “${soal.answer}.”`);
        return;
      }
      selesai(false, `Diperiksa AI: ${hasil.reason_id}`);
    });
  }

  function check() {
    if (!ex || feedback || memeriksaAi) return;
    if (ex.type === "speaking" && speakingMode === "mati") {
      record(false, true, "", "Soal bicara dimatikan di Pengaturan, jadi dilewati dan belum dinilai.");
      return;
    }
    // r68 kunci benar tidak ditolak berulang: susun kata dinilai
    // dengan varian wajar yang sama seperti ketik (another = one
    // more, just = only, keterangan waktu di awal/akhir), bukan
    // urutan persis kunci saja.
    if (ex.type === "builder") {
      const verdict = typingAnswerVerdict(ex, builtSentence);
      record(verdict.correct || answerMatches(builtSentence, ex.answer),
        false, builtSentence, verdict.note);
    }
    // r54: isian satu kata menerima kalimat penuh yang benar juga.
    // r60 A3: jawaban lain yang wajar secara makna diterima juga
    // ("i am good today" untuk baik-baik saja), dengan catatan
    // pendek di umpan balik, bukan ditolak mentah-mentah.
    else if (ex.type === "typing") {
      const verdict = typingAnswerVerdict(ex, typed);
      const ketikSaja = ex.instruction.startsWith("Latihan ketik:");
      if (verdict.correct || typed.trim().length < 2
        || ex.perkenalanSendiri || ex.openAnswerPrefixes) {
        // Soal bicara yang diubah jadi ketik sejak awal (mode Ketik
        // saja di Pengaturan) tetap bicara yang belum dinilai.
        record(verdict.correct, false, typed.trim(), verdict.note,
          undefined, ketikSaja);
      } else {
        // r73: lokal menolak -> AI server pendapat kedua.
        const soal = ex;
        const jawaban = typed.trim();
        pendapatKeduaAi(soal, jawaban, (benar, catatan) => {
          record(benar, false, jawaban, catatan, undefined, ketikSaja);
        });
      }
    }
    else if (ex.type === "speaking") {
      const spoken = transcript.trim() || typed.trim();
      const diketik = !transcript.trim() && Boolean(typed.trim());
      if (diketik) {
        // r61: ketik bukan bicara. Dinilai sebagai latihan ketik,
        // tanpa persen kelancaran/kejelasan palsu.
        setLastScore(null);
        const benar = ex.perkenalanSendiri === "bicara"
          ? perkenalanSendiriMatches(spoken, "bicara")
          : ex.openAnswerPrefixes
            ? openAnswerMatches(spoken, ex.openAnswerPrefixes)
            : typingAnswerVerdict(ex, spoken).correct;
        const catatanKetik =
          "Latihan ketik: kalimatmu diperiksa, tetapi kelancaran dan kejelasan bicara tidak dinilai dari ketikan.";
        if (benar || ex.perkenalanSendiri || ex.openAnswerPrefixes
          || spoken.length < 2) {
          record(benar, false, spoken, catatanKetik,
            { ...ex, type: "typing" as const,
              instruction: `Latihan ketik: ${ex.instruction}` },
            true);
        } else {
          // r73: ketikan soal bicara yang ditolak lokal juga naik
          // ke pendapat kedua AI; bicara tetap belum dinilai.
          const soal = ex;
          pendapatKeduaAi(soal, spoken, (benarAi, catatan) => {
            record(benarAi, false, spoken,
              catatan ? `${catatan} ${catatanKetik}` : catatanKetik,
              { ...soal, type: "typing" as const,
                instruction: `Latihan ketik: ${soal.instruction}` },
              true);
          });
        }
        return;
      }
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

  function hentikanSuaraSoal() {
    suaraTokenRef.current += 1;
    stopAiRef.current?.();
    stopAiRef.current = null;
    stopSpeaking();
    setSpeaking(false);
    setSpeechStarted(false);
    setSuaraAiMenyiapkan(false);
  }

  function next() {
    hentikanSuaraSoal();
    setCatatanAudio("");
    // Hearts unlimited: sesi tidak pernah berhenti karena nyawa.
    // Selesai hanya sesudah soal ulangan terakhir juga dikerjakan;
    // penyebut tampil (total) tetap angka awal sesi.
    if (index >= queue.length - 1) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(recordsRef.current);
    } else setIndex(index + 1);
  }

  /**
   * r60 A1: putar suara soal dengar tanpa pernah membocorkan teks.
   * Urutannya: suara perangkat terbaik -> suara lokal/bawaan (di
   * dalam speak) -> suara AI natural yang di-cache per teks (tiga
   * soal Emma memakai audio yang sama) -> status gagal yang jujur
   * dengan tombol putar lagi dan tombol tulisan MANUAL. Di ujian
   * tombol tulisan tidak ditawarkan sebelum menjawab; jalan keluar
   * jujurnya putar lagi atau Lewati.
   */
  function putarSuaraSoal(rate: number) {
    if (!ex?.speakText) return;
    unlockAudioContext();
    const text = ex.speakText;
    const token = ++suaraTokenRef.current;
    stopAiRef.current?.();
    stopAiRef.current = null;
    setSpeaking(true);
    setSpeechStarted(false);
    setSuaraGagal(false);
    setSuaraAiMenyiapkan(false);
    let mulai = false;
    const selesai = () => {
      if (token !== suaraTokenRef.current) return;
      setSpeaking(false);
      setSpeechStarted(false);
      setSuaraAiMenyiapkan(false);
    };
    const gagalTotal = () => {
      if (token !== suaraTokenRef.current) return;
      setSpeaking(false);
      setSpeechStarted(false);
      setSuaraAiMenyiapkan(false);
      setSuaraGagal(true);
      // Transkrip TIDAK dibuka otomatis. Pengguna sendiri yang
      // memilih tombol tulisannya, dan itu dicatat dibantu.
    };
    const cobaSuaraAi = async () => {
      if (token !== suaraTokenRef.current || mulai) return;
      setSuaraAiMenyiapkan(true);
      const aiText = aiVoiceText([{ text, lang: "en" }]);
      const cacheKey = `en:${aiText}`;
      try {
        let cached = aiVoiceCache.get(cacheKey);
        if (!cached) {
          let promise = aiVoicePromiseCache.get(cacheKey);
          if (!promise) {
            promise = Promise.race([
              api.aiVoice({ text: aiText.slice(0, 1200), lang: "en" }),
              new Promise<never>((_, reject) =>
                setTimeout(() => reject(new Error("suara-ai-lama")), 9000)),
            ]).finally(() => aiVoicePromiseCache.delete(cacheKey));
            aiVoicePromiseCache.set(cacheKey, promise);
          }
          const result = await promise;
          if (token !== suaraTokenRef.current) return;
          if (!result.audio_base64) { gagalTotal(); return; }
          cached = {
            audio: result.audio_base64,
            rate: result.sample_rate,
            model: result.model ?? "Gemini",
          };
          aiVoiceCache.set(cacheKey, cached);
        }
        if (token !== suaraTokenRef.current) return;
        const played = await playAiVoiceAudio(
          cached.audio, cached.rate,
          Math.max(0.62, Math.min(1.05, rate / 0.88)),
          text,
          (stop) => { stopAiRef.current = stop; },
          () => {
            if (token !== suaraTokenRef.current) return;
            mulai = true;
            setSuaraAiMenyiapkan(false);
            setSpeechStarted(true);
          },
          selesai,
        );
        if (!played) gagalTotal();
      } catch {
        gagalTotal();
      }
    };
    if (!hasTts) {
      void cobaSuaraAi();
      return;
    }
    const jalan = speak(
      text,
      rate,
      selesai,
      () => {
        if (token !== suaraTokenRef.current) return;
        mulai = true;
        setSpeechStarted(true);
      },
      1,
      () => { void cobaSuaraAi(); },
    );
    if (!jalan) void cobaSuaraAi();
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
      : ex.type === "listening" && ex.speaker
        ? ex.speaker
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
  // Arti tampil otomatis hanya di materi baru / sesudah menjawab;
  // di Latihan dan ulangan dilipat di balik tombol (r77).
  const artiTampil = materiBaru || lihatArti || feedback !== null;
  const tombolArti = (kelas = "") => !artiTampil ? (
    <button
      type="button"
      onClick={() => setLihatArti(true)}
      aria-label="Lihat artinya"
      className={`mt-1 font-display text-[13px] font-bold text-[var(--blue-dark)] underline decoration-2 underline-offset-2 ${kelas}`}
    >
      Lihat artinya
    </button>
  ) : null;
  const buatTombolBantuan = (bukaPetunjuk: boolean) =>
    feedback === null && !dibantu && !ex.tanpaBantuan && !exam ? (
      <button
        type="button"
        aria-label={materiBaru ? "Lihat contoh lagi" : "Belum ingat? Lihat bantuan"}
        onClick={() => {
          setDibantu(true);
          if (bukaPetunjuk) setAjarTerbuka(true);
        }}
        className="flex h-9 shrink-0 items-center whitespace-nowrap px-1 font-display text-[13px] font-bold text-[var(--blue-dark)] underline decoration-2 underline-offset-2"
      >
        {materiBaru ? "Contoh lagi" : "Bantuan"}
      </button>
    ) : null;
  // r76 temuan vision r75: "Lihat contoh" dulu menampilkan
  // penjelasan yang berisi jawaban soal itu sendiri, jadi contoh
  // membocorkan jawaban dan tinggal disalin. Bantuan sekarang
  // hanya petunjuk cara/arti (ajar soal ini), bukan kuncinya;
  // jawaban lengkap baru muncul di umpan balik sesudah menjawab.
  // r85 temuan vision r84 (Bantuan generik, boyfriend tak dibantu):
  // petunjuk sesudah jawaban dikosongkan sering tinggal kalimat
  // umum. Bantuan sekarang menyebut arti kata yang dicari secara
  // spesifik (mis. boyfriend: "pacar laki-laki") tanpa menulis kata
  // Inggrisnya, jadi benar-benar membantu mengingat.
  const artiSpesifik = ex.mistakeId && ex.mistakeEn
    && ex.mistakeEn.trim().split(/\s+/).length <= 3
    && ex.answer.trim().toLowerCase() !== ex.mistakeId.trim().toLowerCase()
    ? `Kata yang dicari artinya "${ex.mistakeId}". `
    : "";
  const bantuanTerbuka = dibantu && feedback === null ? (
    <p className="mt-2 rounded-xl bg-[var(--surface2)] px-3 py-2 text-[14px] font-semibold leading-snug" role="status">
      {ex.ajar
        ? `Petunjuknya: ${artiSpesifik}${petunjukTanpaJawaban(ex.ajar, ex.answer, ex.answerAlternatives ?? [])}`
        : `${artiSpesifik}Baca soalnya pelan-pelan, lalu coba jawab dengan kata yang sudah kamu pelajari. Kalau tetap lupa, ketuk Lewati — materinya diulang lagi, bukan dihukum.`}
      <span className="text-[var(--dim)]"> Belum dihitung bisa sendiri.</span>
    </p>
  ) : null;

  return (
    <div
      className="eq-fixed-top eq-dots fixed inset-0 z-40 flex flex-col"
      // r60 A3: footer PERIKSA dan kotak ketik terangkat persis
      // setinggi keyboard yang menutupi layout viewport.
      style={keyboard > 0 ? { paddingBottom: keyboard } : undefined}
    >
      {/* Header sesi */}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-1.5">
          <button
            type="button"
            aria-label="Keluar dari pelajaran"
            onClick={() => setConfirmQuit(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <X size={24} />
          </button>
          <div
            className="h-4 flex-1 overflow-hidden rounded-full bg-[var(--border)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuenow={Math.min(index + (feedback ? 1 : 0), total)}
            aria-valuemax={total}
            aria-label={diUlangan
              ? `Soal utama selesai, ulangan soal yang tadi belum bisa ${index - total + 1} dari ${jumlahUlangan}`
              : `Kemajuan pelajaran soal ${index + 1} dari ${total}`}
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
              style={{ width: `${Math.min(100, ((index + (feedback ? 1 : 0)) / total) * 100)}%` }}
            />
          </div>
          {onToggleMusic && (
            <button
              type="button"
              data-sound="none"
              data-music-toggle="true"
              aria-pressed={Boolean(musicOn)}
              aria-label={musicOn
                ? "Musik latar menyala. Ketuk untuk mematikan musik."
                : "Musik latar mati. Ketuk untuk menyalakan musik."}
              onClick={onToggleMusic}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${musicOn ? "text-[#7c3aed]" : "text-[var(--dim)]"}`}
            >
              {musicOn ? <Music size={22} /> : <VolumeX size={22} />}
            </button>
          )}
        </div>
        <p className="mx-auto w-full max-w-xl break-words px-4 text-[11px] font-bold uppercase leading-tight tracking-wide text-[var(--dim)]">
          {title} · {diUlangan
            ? `Ulangan soal tadi ${index - total + 1} dari ${jumlahUlangan}`
            : `Soal ${index + 1} dari ${total}`}
        </p>
        {catatanAudio && (
          <p className="mx-auto mt-1 w-[calc(100%-2rem)] max-w-xl break-words rounded-xl bg-[var(--warn-bg)] px-3 py-1.5 text-[13px] font-bold leading-snug text-[var(--warn-text)]" role="status">
            {catatanAudio}
          </p>
        )}
        {reviewBlock && reviewTotal !== undefined && (
          <p className="mx-auto w-full max-w-xl break-words px-4 pt-1 text-[12.5px] font-bold leading-snug text-[var(--blue-dark)]" role="status">
            Total antrean review: {Math.max(0, reviewTotal - records.filter((r) => !r.retry).length)} materi
            {" "}· blok ini {total} soal — total turun tiap soal selesai, benar, salah, atau dilewati.
          </p>
        )}
      </div>

      {/* Isi soal */}
      {/* overflow-anchor none: browser tidak menggeser isi sendiri
          saat bar umpan balik membesar/mengecil (penyebab lain soal
          baru terlihat mulai dari bawah). */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none]">
        <div className={`mx-auto w-full max-w-xl px-4 py-2 md:max-w-[680px] lg:max-w-[840px] ${shake ? "anim-shake" : ""}`} key={ex.id + index}>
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

          {/* r57 spec desain layar soal: Pelajari dulu / petunjuk /
              konteks ujian = strip bantuan satu baris 36px. Ketuk
              membuka lembar bawah; menutup kembali ke soal yang sama
              dan pilihan tidak pernah terdorong. Bantuan teks saja. */}
          {/* r59: dialog Unit 1 contohnya terbuka di layar (di
              bawah), jadi strip Pelajari dulu tidak ditampilkan
              lagi — satu maksud, tidak ada dua pintu bantuan. */}
          {((!exam && ex.ajar && !ex.contohDialog) || exam) && (
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                aria-expanded={ajarTerbuka}
                aria-haspopup="dialog"
                aria-label={exam
                  ? "Ujian, jawab dari ingatanmu, ketuk untuk membuka keterangan ujian"
                  : ajarBaru
                    ? `${materiBaru ? "Pelajari dulu" : "Dulu, ingat ini"}, ketuk untuk membuka ajaran`
                    : `${labelPetunjuk}, ketuk untuk membuka`}
                onClick={() => setAjarTerbuka(true)}
                className={`flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full px-3 text-left ${
                  !exam && ajarBaru
                    ? "bg-[var(--warn-bg)] text-[var(--warn-text)]"
                    : "bg-[var(--info-bg)] text-[var(--info-text)]"
                }`}
              >
                <Lightbulb size={16} className="shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-display text-[13px] font-black uppercase tracking-wide">
                  {exam
                    ? "Ujian · jawab dari ingatanmu"
                    : ajarBaru
                      ? (materiBaru ? "Pelajari dulu" : "Dulu, ingat ini")
                      : labelPetunjuk}
                </span>
                <ChevronUp size={16} className="shrink-0" aria-hidden="true" />
              </button>
              {buatTombolBantuan(true)}
            </div>
          )}
          {/* Soal tanpa strip petunjuk tetap punya pintu Bantuan. */}
          {(exam || !ex.ajar || ex.contohDialog) && buatTombolBantuan(false)}
          {/* r85 temuan vision r84 (menutup lembar menghilangkan
              hint): sesudah Bantuan dibuka dan lembar ditutup,
              petunjuknya tetap tampil di layar soal. */}
          {!ajarTerbuka && bantuanTerbuka}
          {ajarTerbuka && ((exam) || ex.ajar) && (
            <div className="fixed inset-0 z-50 flex items-end" role="dialog" aria-modal="true"
              aria-label={exam ? "Keterangan ujian" : ajarBaru ? "Pelajari dulu" : labelPetunjuk}>
              <button
                type="button"
                aria-label="Tutup lembar bantuan"
                onClick={() => setAjarTerbuka(false)}
                className="absolute inset-0 bg-black/40"
              />
              <div className="eq-dialog-pad anim-slide-up relative max-h-[72dvh] w-full overflow-y-auto rounded-t-3xl bg-[var(--surface)] px-4 pt-3">
                <div className="mx-auto w-full max-w-xl">
                  <div className="flex items-center gap-2">
                    <p className="flex min-w-0 flex-1 items-center gap-1.5 font-display text-[13px] font-black uppercase tracking-wide text-[var(--dim)]">
                      <Lightbulb size={16} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {exam
                          ? "Ujian · jawab dari ingatanmu"
                          : ajarBaru
                            ? (materiBaru ? "Pelajari dulu" : "Dulu, ingat ini")
                            : labelPetunjuk}
                      </span>
                    </p>
                    <button
                      type="button"
                      aria-label="Tutup"
                      onClick={() => setAjarTerbuka(false)}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
                    >
                      <ChevronDown size={24} />
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-[15px] font-semibold leading-relaxed">
                    {exam
                      ? `Ini materi yang sudah kamu pelajari. Hasil + pembahasan lengkap muncul setelah semua soal selesai.${ex.type === "listening"
                        ? " Ketuk tombol biru besar untuk mendengarnya; tulisannya tidak ditampilkan di ujian. Kalau suaranya tidak keluar, putar lagi atau ketuk Lewati."
                        : ex.perkenalanSendiri === "bicara"
                          ? " Dengarkan contoh suaranya dulu, lalu ucapkan perkenalanmu sendiri. Boleh dilewati: bicara yang dilewati hasilnya belum terverifikasi, bukan gagal dan bukan sempurna."
                          : " Belum ingat? Ketuk Lewati — jujur lebih baik daripada menebak. Soal yang dilewati dihitung belum bisa untuk skor dan materinya diulang lagi, bukan hukuman."}`
                      : `${dibantu ? artiSpesifik : ""}${petunjukTanpaJawaban(ex.ajar ?? "", ex.answer, ex.answerAlternatives ?? [])}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAjarTerbuka(false)}
                    className="btn3d mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--accent)] font-display text-base font-bold uppercase tracking-wide text-white"
                  >
                    Kembali ke soal
                  </button>
                </div>
              </div>
            </div>
          )}

          {ex.type === "reading" && ex.sub && (
            <div className="mt-2.5 eq-card p-3">
              {ex.cerita && (
                <div className="mb-2">
                  <p className="font-display text-lg font-bold leading-tight">
                    {ex.cerita.title}
                    <span className="font-semibold text-[var(--dim)]"> · {ex.cerita.titleId}</span>
                  </p>
                  <p className="mt-1 text-sm font-bold leading-snug text-[var(--blue-dark)]">
                    Tokoh / fokus cerita: {ex.cerita.tokoh}
                  </p>
                  <p className="text-sm font-semibold leading-snug text-[var(--dim)]">
                    Kejadian: {ex.cerita.kejadian}
                  </p>
                </div>
              )}
              <p className="text-base leading-relaxed">{ex.sub}</p>
              {!exam && (
              <button
                type="button"
                onClick={() => dengarkan(ex.speakText ?? ex.sub ?? "", ex.speakRate ?? 0.88)}
                className="btn3d mt-3 inline-flex items-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                <Volume2 size={18} /> Dengarkan teks
              </button>
              )}
            </div>
          )}

          {/* r76 ajar dulu sungguhan: kata/frasa baru sesi ini tampil
              terbuka di layar soal pertama, lengkap dengan artinya
              dan tombol Dengarkan per kata — tidak tersembunyi di
              balik strip yang harus diketuk, dan tidak terpotong. */}
          {!exam && ex.ajarKata && ex.ajarKata.length > 0 && (
            <section
              className="mt-2.5 rounded-2xl border-2 border-[var(--gold)] bg-[var(--warn-bg)] p-3"
              aria-label="Pelajari dulu kata baru sesi ini"
            >
              <p className="font-display text-[13px] font-black uppercase tracking-wide text-[var(--warn-text)]">
                Pelajari dulu · kata baru sesi ini
              </p>
              {/* r77: panel ringkas dua kolom — dulu 15 baris penuh
                  mendorong cerita dan pilihan jauh ke bawah layar.
                  Seluruh sel adalah tombol Dengarkan kata itu. */}
              <ul className="mt-2 grid grid-cols-2 gap-1.5">
                {ex.ajarKata.map((k) => (
                  <li key={`${k.en}=${k.id}`} className="min-w-0">
                    <button
                      type="button"
                      aria-label={`Dengarkan bunyi ${k.en}`}
                      onClick={() => dengarkan(k.en, ex.speakRate ?? 0.88)}
                      className="flex min-h-[52px] w-full min-w-0 items-center gap-1.5 rounded-xl bg-[var(--surface)] px-2.5 py-1.5 text-left"
                    >
                      <span className="min-w-0 flex-1 break-words text-[13.5px] font-bold leading-tight">
                        {k.en}{" "}
                        <span className="font-semibold text-[var(--dim)]">= {k.id}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-0.5 font-display text-[12px] font-bold text-[var(--blue-dark)]">
                        <Volume2 size={15} aria-hidden="true" /> Dengarkan
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 break-words text-[13px] font-semibold leading-snug text-[var(--warn-text)]">
                Kata-kata ini baru saja hidup di cerita di atas. Baca artinya, dengarkan bunyinya, lalu jawab pertanyaannya. Kata yang sama sesudah ini kamu tulis dan ucapkan.
              </p>
            </section>
          )}

          {ex.type === "conversation" && (
            <div className="mt-2 grid gap-1.5">
              {/* r59 percakapan berurutan dari atas, satu maksud:
                  1 contoh dulu (tanya-jawab utuh, dua avatar, ada
                  arti), 2 giliranmu (pertanyaan + arti, lalu pilih
                  jawaban di bawah). Nama pembicara tertulis di
                  gelembungnya, avatar di kolomnya sendiri tidak
                  menutupi teks. Pilihan ganda tanpa tombol suara. */}
              {ex.contohDialog && (
                <>
                  <p className="font-display text-[12px] font-black uppercase tracking-wide text-[var(--dim)]">
                    1 · Contoh dulu
                  </p>
                  <BarisBicara guide={speaker} kecil
                    peran={speaker === "seller" ? "Pelayan / penjual" : undefined}>
                    <p className="text-[14px] font-bold leading-snug">
                      {ex.contohDialog.tanya}{" "}
                      <span className="font-semibold text-[var(--dim)]">({ex.contohDialog.tanyaId})</span>
                    </p>
                  </BarisBicara>
                  <BarisBicara guide="you" side="right" kecil
                    peran={speaker === "seller" ? "Pembeli" : "Pemain"}>
                    <p className="text-[14px] font-bold leading-snug">
                      {ex.contohDialog.jawab}{" "}
                      <span className="font-semibold text-[var(--dim)]">({ex.contohDialog.jawabId})</span>
                    </p>
                  </BarisBicara>
                  <p className="mt-0.5 font-display text-[12px] font-black uppercase tracking-wide text-[var(--dim)]">
                    2 · Sekarang giliranmu
                  </p>
                </>
              )}
              <BarisBicara guide={speaker}
                peran={speaker === "seller" ? "Pelayan / penjual" : undefined}>
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold leading-snug">{ex.prompt}</p>
                    {ex.sub && artiTampil && (
                      <p className="text-[13px] font-semibold leading-snug text-[var(--dim)]">
                        Artinya: {ex.sub}
                      </p>
                    )}
                    {ex.sub && tombolArti()}
                  </div>
                  {!exam && (
                    <button
                      type="button"
                      aria-label={`Dengarkan kalimat ${GUIDE_INFO[speaker].name}`}
                      onClick={() => dengarkan(ex.speakText ?? ex.prompt, ex.speakRate ?? 0.88)}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[var(--blue)] px-2.5 font-display text-[13px] font-bold text-white"
                    >
                      <Volume2 size={16} /> Dengarkan
                    </button>
                  )}
                </div>
              </BarisBicara>
              <BarisBicara guide="you" side="right"
                peran={speaker === "seller" ? "Pembeli" : "Pemain"}>
                <p className="font-display text-[15px] font-bold leading-snug text-[var(--good-text)]">
                  Pilih jawabanmu di bawah ini
                </p>
              </BarisBicara>
            </div>
          )}

          {ex.type === "listening" && (
            <div className="mt-2 flex flex-col items-center gap-1.5">
              {/* r57 spec: avatar hanya di judul, tidak dobel di
                  soal dengar; satu lingkaran suara dekat materi.
                  r60 A1: tombol sedikit lebih ringkas dan transkrip
                  tidak pernah tampil otomatis, jadi 4 pilihan +
                  PERIKSA pas satu layar HP tanpa scroll. */}
              <button
                type="button"
                data-sound="none"
                aria-label="Putar suara"
                onClick={() => putarSuaraSoal(ex.speakRate ?? 0.88)}
                className="btn3d flex h-14 w-14 items-center justify-center rounded-[20px] bg-[var(--blue)] text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                {suaraAiMenyiapkan
                  ? <Loader2 size={30} className="animate-spin" />
                  : <Volume2 size={34} />}
              </button>
              {!teksSuara && (
                <p className="flex min-h-5 items-center gap-2 text-center text-sm font-semibold leading-snug text-[var(--dim)]" role="status">
                  {speaking && speechStarted && (
                    <span className="music-bars text-[var(--blue)]" aria-hidden="true"><span /><span /><span /></span>
                  )}
                  {suaraGagal
                    ? exam
                      ? "Suaranya belum keluar. Ketuk tombol biru untuk putar lagi, atau Lewati."
                      : "Suaranya belum keluar. Putar lagi, atau lihat tulisannya bila perlu."
                    : speaking
                      ? speechStarted
                        ? "Sedang berbunyi — dengarkan baik-baik ya."
                        : suaraAiMenyiapkan
                          ? "Suara perangkat diam, menyiapkan suara AI…"
                          : "Menyiapkan suara…"
                      : ex.tag === "ujian-unit1"
                        ? "Ketuk tombol biru, dengarkan perkenalan teman barumu, lalu jawab."
                        : `Ketuk tombol biru, dengarkan ${GUIDE_INFO[guide].name}, ${ex.langkah === 8 ? "pilih kalimat yang kamu dengar" : "pilih artinya"}.`}
                </p>
              )}
              {teksSuara && ex.speakText ? (
                <p className="rounded-2xl bg-[var(--surface2)] px-3 py-2 text-center text-sm font-bold" role="status">
                  Tulisannya: <span className="font-display text-base">“{ex.speakText}”</span>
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
                    onClick={hentikanSuaraSoal}
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--red)]"
                  >
                    <Square size={14} fill="currentColor" /> Berhenti
                  </button>
                ) : !exam && !teksSuara && feedback === null ? (
                  <button
                    type="button"
                    aria-label="Suara tidak bunyi? Lihat tulisannya"
                    onClick={() => {
                      if (!peringatanTeks) { setPeringatanTeks(true); return; }
                      // Membuka tulisan sebelum menjawab = dibantu,
                      // jujur dicatat belum bisa sendiri (r60 A1).
                      setDibantu(true);
                      setTeksSuara(true);
                    }}
                    className="rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-display text-sm font-bold text-[var(--dim)]"
                  >
                    {peringatanTeks
                      ? "Yakin? Ini dicatat dibantu, belum bisa sendiri. Ketuk lagi untuk lihat."
                      : "Lihat tulisannya"}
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
                    onClick={() => dengarkan(ex.speakText as string, ex.speakRate ?? 0.88)}
                    className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[var(--blue)] px-3.5 font-display text-sm font-bold text-white"
                  >
                    <Volume2 size={19} /> Dengarkan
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
                  onClick={() => dengarkan(soalDibaca, ex.speakRate ?? 0.88)}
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
                  onClick={() => dengarkan(ex.speakText as string, ex.speakRate ?? 0.88)}
                  className="mt-2 inline-flex items-center gap-2 rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--blue)]"
                >
                  <Volume2 size={17} /> Dengarkan kalimatnya
                </button>
              )}
            </div>
          )}
          {ex.type === "fill" && ex.sub && (artiTampil
            ? <p className="mt-1 font-semibold text-[var(--dim)]">Artinya: {ex.sub}</p>
            : tombolArti())}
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
                else if (showState && isSel && !isAnswer) cls = "border-[var(--red)] bg-[var(--bad-bg)] text-[var(--bad-text)]";
                else if (isSel) cls = "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]";
                return (
                  <button
                    key={opt}
                    type="button"
                    data-sound="none"
                    disabled={feedback !== null}
                    aria-pressed={isSel}
                    onClick={() => setSelected(opt)}
                    className={`flex min-w-0 w-full items-center gap-2.5 rounded-2xl border-2 border-b-4 px-3 text-left text-[15px] font-bold leading-snug transition ${ex.type === "conversation" && ex.contohDialog ? "min-h-[48px] py-1.5" : ex.type === "listening" ? "min-h-[52px] py-1.5" : "min-h-[56px] py-2"} ${cls}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-display text-[13px] font-black ${
                        showState && isAnswer
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : showState && isSel
                            ? "border-[var(--red)] bg-[var(--red)] text-white"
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
                  onClick={() => dengarkan(ex.speakText as string, ex.speakRate ?? 0.88)}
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
                    {...FIELDS.answerCheck.given}
                    value={typed}
                    disabled={feedback !== null}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder={"My name is …\nI am from …"}
                    rows={3}
                    onFocus={(e) => fokusDiAtasKeyboard(e.currentTarget)}
                    autoCapitalize="sentences"
                    autoComplete="off"
                    aria-label="Ketik perkenalan dua baris dengan datamu sendiri"
                    className="w-full min-w-0 scroll-mx-4 eq-card px-4 py-3 text-left text-base font-semibold outline-none focus:border-[var(--blue)]"
                  />
                ) : (
                  <input
                    {...FIELDS.answerCheck.given}
                    value={typed}
                    disabled={feedback !== null}
                    onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && canCheck && !feedback) check(); }}
                    placeholder="Tulis dalam bahasa Inggris…"
                    onFocus={(e) => fokusDiAtasKeyboard(e.currentTarget)}
                    autoCapitalize="sentences"
                    autoComplete="off"
                    className="w-full min-w-0 scroll-mx-4 eq-card px-4 py-3 text-left text-base font-semibold outline-none focus:border-[var(--blue)]"
                  />
                )}
              </label>
            </div>
          )}

          {/* Speaking / pronunciation */}
          {ex.type === "speaking" && (
            <>
            <div className="mt-3 grid gap-2">
              {/* r57 spec: perintah bicara tidak dobel — judul soal
                  sudah memerintah, gelembung hijau isinya. */}
              {ex.perkenalanSendiri !== "bicara" && (
              <SpeechRow guide={ex.speaker ?? "qori"} mood="encourage" size={40}>
                <p className="font-display text-lg font-bold leading-snug">
                  {ex.openAnswerPrefixes || ex.answerAlternatives
                    ? "Jawab pertanyaan ini dengan datamu sendiri:"
                    : ex.recall
                      ? "Ingat-ingat dulu, lalu ucapkan jawabannya dari ingatan:"
                      : ex.speaker
                        ? `Ayo ngobrol bareng ${GUIDE_INFO[ex.speaker].name}. Ucapkan kalimat ini:`
                        : "Ayo ucapkan kalimat ini dengan lantang:"}
                </p>
              </SpeechRow>
              )}
              <SpeechRow guide="you" mood="think" size={40} side="right">
                <p className="break-words font-display text-xl font-bold leading-snug text-[var(--good-text)]">{ex.prompt}</p>
                {ex.sub && artiTampil && <p className="mt-1 font-semibold text-[var(--good-text)]">{ex.sub}</p>}
                {ex.sub && tombolArti()}
                {/* r56: ujian akhir Unit 1 tetap memberi contoh suara
                    sebelum mulai (tanpa teks jadi yang dibaca). */}
                {((!exam && !ex.recall) || ex.contohSuara) && (
                  <button
                    type="button"
                    onClick={() => dengarkan(ex.speakText ?? ex.prompt, ex.speakRate ?? 0.88)}
                    className="mt-2 inline-flex items-center gap-2 rounded-full bg-[var(--blue)] px-4 py-2 font-display font-bold text-white"
                  >
                    <Volume2 size={18} /> Dengarkan contoh
                  </button>
                )}
              </SpeechRow>
            </div>
            <div className="mt-2">
              {speakingMode === "mati" ? (
                <p className="mt-4 rounded-2xl bg-[var(--surface2)] px-4 py-3 text-center font-semibold" role="status">
                  Soal bicara dimatikan di Pengaturan. Ketuk Periksa untuk
                  melewatinya — kemampuan bicara dinyatakan belum dinilai,
                  terpisah dari bintang pelajaranmu.
                </p>
              ) : canSpeak && ketikKaliIni ? (
                <div className="mt-3 flex flex-col items-center gap-2">
                  <p className="text-center font-semibold text-[var(--dim)]" role="status">
                    Ketik kali ini: dinilai sebagai latihan ketik, bukan
                    kelancaran bicara. Soal berikutnya kembali seperti biasa.
                  </p>
                  <button
                    type="button"
                    disabled={feedback !== null}
                    aria-label="Bicara lagi untuk soal ini"
                    onClick={() => setKetikKaliIni(false)}
                    className="rounded-full border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold text-[var(--dim)]"
                  >
                    Bicara lagi
                  </button>
                </div>
              ) : canSpeak ? (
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
                  <button
                    type="button"
                    disabled={feedback !== null}
                    aria-label="Ketik kali ini untuk soal bicara ini"
                    onClick={() => {
                      stopRef.current?.();
                      setListening(false);
                      setKetikKaliIni(true);
                    }}
                    className="rounded-full border-2 border-b-4 border-[var(--blue)] bg-[var(--info-bg)] px-6 py-3 font-display text-base font-bold text-[var(--info-text)]"
                  >
                    Ketik kali ini — tanpa mikrofon
                  </button>
                  <p className="text-center text-sm font-semibold text-[var(--dim)]">
                    Di luar atau tidak bisa bicara? Ketik saja —
                    bintang sesi maksimal 2, karena bintang bicara
                    belum dinilai.
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-2xl bg-[var(--surface2)] px-4 py-3 text-center font-semibold">
                  Mikrofon tidak tersedia di browser ini. Ini jadi latihan ketik: ucapkan lantang untuk dirimu, lalu ketik untuk memeriksa kalimatnya. Kelancaran bicara tidak dinilai dari ketikan.
                </p>
              )}
              {speakingMode !== "mati" && (!canSpeak || micError || ketikKaliIni) && (
              <label className="mt-3 block">
                <span className="sr-only">Ketik kalimat yang kamu ucapkan</span>
                <input
                  {...FIELDS.answerCheck.given}
                  value={typed}
                  disabled={feedback !== null}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="Latihan ketik: tulis kalimatnya di sini…"
                  onFocus={(e) => fokusDiAtasKeyboard(e.currentTarget)}
                  autoCapitalize="sentences"
                  autoComplete="off"
                  className="w-full min-w-0 scroll-mx-4 eq-card px-4 py-3 text-left text-base font-semibold outline-none focus:border-[var(--blue)]"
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
          <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 py-3 md:max-w-[680px] lg:max-w-[840px]">
            {/* r83 temuan vision r82 (Lewati): jalan jujur bila belum
                ingat ada di SEMUA tipe soal, bukan hanya ujian/bicara.
                Dilewati = belum bisa, materinya diulang lagi, bukan
                hukuman dan bukan pura-pura bisa. */}
            {(
              <button
                type="button"
                aria-label={exam ? "Lewati soal ujian ini, belum ingat" : "Lewati soal ini, belum ingat"}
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
                disabled={!canCheck || memeriksaAi}
                onClick={check}
                className={`btn3d flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl px-4 font-display text-lg font-bold uppercase tracking-wide disabled:opacity-100 disabled:[filter:none] ${canCheck ? "bg-[var(--accent)] text-white" : "bg-[var(--locked)] text-[var(--dim)]"}`}
                style={canCheck ? undefined : ({ "--btn-shadow": "var(--locked-shadow)" } as React.CSSProperties)}
              >
                {memeriksaAi && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
                {memeriksaAi ? "Memeriksa…" : exam ? "Catat Jawaban" : "Periksa"}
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
            <div className="mx-auto flex w-full max-w-xl items-start gap-3 px-4 py-3 md:max-w-[680px] lg:max-w-[840px]">
              <div className="relative w-[58px] shrink-0 text-center">
                <Mascot size={46} mood={exam || feedback.skipped ? "think" : feedback.correct ? "proud" : "encourage"} />
                <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
                <span
                  className={`absolute -top-1 right-0 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ${
                    exam || feedback.helped ? "text-[var(--blue-dark)]" : feedback.correct ? "text-[var(--accent-dark)]" : "text-[var(--warn-text)]"
                  }`}
                  aria-hidden="true"
                >
                  {feedback.helped ? <Lightbulb size={16} strokeWidth={3} /> : exam || feedback.correct ? <Check size={16} strokeWidth={3.5} /> : <X size={16} strokeWidth={3.5} />}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                {/* r60 A3: umpan balik dua baris saja — judul
                    verdict + satu baris isi. Jadwal SRS panjang dan
                    rincian skor berparagraf tidak lagi memenuhi
                    separuh layar seperti keluhan pengguna. */}
                <p className={`font-display text-xl font-bold leading-tight ${exam || feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}>
                  {exam
                    ? feedback.skipped ? "Dilewati, tidak apa-apa." : "Jawaban tercatat."
                    : feedback.skipped ? "Dilewati — belum dinilai." : feedback.helped ? "Dibantu — belum sendiri." : feedback.correct ? "Benar! Kerja bagus!" : "Belum tepat, tidak apa-apa."}
                </p>
                <p className={`font-semibold leading-snug ${exam || feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}>
                  {exam
                    ? index >= queue.length - 1
                      ? "Ketuk Selesai untuk hasil dan pembahasannya."
                      : "Hasil dan pembahasan muncul setelah semua soal selesai."
                    : ringkasUmpanBalik(ex, {
                        correct: feedback.correct,
                        skipped: feedback.skipped,
                        helped: feedback.helped,
                        note: feedback.note,
                        score: ex.type === "speaking" ? lastScore : null,
                        retry: !feedback.correct && !noRetry && !reviewBlock && !isRetry && ex.type !== "match"
                          && !feedback.skipped,
                        reviewDeferred: Boolean(reviewBlock) && !feedback.correct
                          && ex.type !== "speaking",
                      })}
                </p>
                {!exam && ex.speakText && (
                  <button
                    type="button"
                    onClick={() => dengarkan(ex.speakText as string, ex.speakRate ?? 0.88)}
                    className={`mt-1 inline-flex items-center gap-1 font-bold ${feedback.helped ? "text-[var(--info-text)]" : feedback.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}`}
                  >
                    <Volume2 size={16} /> Dengarkan jawaban
                  </button>
                )}
              </div>
            </div>
            <div className="mx-auto w-full max-w-xl px-4 pb-3 md:max-w-[680px] lg:max-w-[840px]">
              <button
                type="button"
                data-sound={index >= queue.length - 1 ? "none" : "primary"}
                onClick={next}
                className="btn3d w-full rounded-2xl px-4 py-3 font-display text-lg font-bold uppercase tracking-wide text-white"
                style={{
                  background: "var(--accent)",
                  "--btn-shadow": "var(--accent-dark)",
                } as React.CSSProperties}
              >
                {index >= queue.length - 1 ? "Selesai" : "Lanjut"}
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
                ? "Keluar menutup ujian ini dan sesi tidak dibuka lagi otomatis. Jawaban yang sudah tercatat tetap tersimpan untuk review; nilai dan XP baru diberikan sesudah ujian selesai, dan belajar berikutnya tetap terbuka."
                : "Keluar menutup sesi ini dan sesi tidak dibuka lagi otomatis. Jawaban yang sudah tercatat tetap tersimpan untuk review; XP sesi baru diberikan sesudah sesi selesai. Kalau aplikasi tertutup tanpa Keluar, sesi ini lanjut persis dari soal ini."}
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
// Permintaan suara AI yang sedang berjalan, per teks: tiga soal
// dengar Emma berturut-turut berbagi satu permintaan dan satu audio.
const aiVoicePromiseCache = new Map<string, Promise<{
  audio_base64: string | null;
  sample_rate: number;
  model?: string | null;
  note?: string | null;
}>>();

/**
 * Putar audio suara AI (PCM base64) untuk soal dengar r60.
 * Mengembalikan false bila audio tidak bisa bunyi sungguhan di
 * browser ini, supaya pemanggil menampilkan status gagal yang
 * jujur — bukan status "sedang berbunyi" dalam diam.
 */
async function playAiVoiceAudio(
  audio: string,
  sampleRate: number,
  playbackRate: number,
  label: string,
  onStopReady: (stop: () => void) => void,
  onStart: () => void,
  onEnd: () => void,
): Promise<boolean> {
  try {
    const ctx = unlockAudioContext();
    if (!ctx) return false;
    // r82: fade tepi + bantalan ekor 200 ms (kresek/terpotong di akhir).
    const buffer = pcmBase64ToBuffer(ctx, audio, sampleRate);
    if (!buffer) return false;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = playbackRate;
    trackAiAudioSource(src);
    src.connect(ctx.destination);
    await ctx.resume();
    if (ctx.state !== "running") {
      /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */
      return false;
    }
    stopSpeaking();
    claimSpeech();
    notifySpeechStarted(label, playbackRate, (buffer.duration / playbackRate) * 1000);
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      notifySpeechEnded();
      /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */
      onEnd();
    };
    src.onended = end;
    onStopReady(() => {
      try { src.stop(); } catch { /* sudah berhenti */ }
      end();
    });
    src.start();
    onStart();
    return true;
  } catch {
    return false;
  }
}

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
      const ctx = unlockAudioContext();
      if (!ctx) return false;
      // r82: fade tepi + bantalan ekor 200 ms (kresek/terpotong di akhir).
      const buffer = pcmBase64ToBuffer(ctx, audio, rate);
      if (!buffer) return false;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      trackAiAudioSource(src);
      src.connect(ctx.destination);
      await ctx.resume();
      if (token !== tokenRef.current) return true;
      // Tombol dengar lain diketuk saat suara AI disiapkan/didecode:
      // hasil lama ini tidak boleh menimpa suara yang baru.
      if (expectedClaim !== undefined && expectedClaim !== currentSpeechToken()) {
        /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */
        setPhase("diam"); setProgress(0); setSource("");
        return true;
      }
      // Konteks audio masih tertahan browser = tidak akan ada bunyi.
      // Jujur gagal supaya suara perangkat yang bicara, bukan sorotan
      // berjalan dalam diam seolah-olah sedang dibacakan.
      if (ctx.state !== "running") { /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */ return false; }
      stopSpeaking();
      const claim = claimSpeech();
      notifySpeechStarted(clean, 1, buffer.duration * 1000);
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
        /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */
      };
      stopRef.current = () => {
        untrack();
        try { src.stop(); } catch { /* sudah berhenti */ }
        notifySpeechEnded();
        /* konteks audio bersama tetap dibuka untuk ketukan berikutnya */
      };
      src.start();
      return true;
    } catch {
      return false;
    }
  }

  // r78 temuan vision r77: audio Qori "Lebih Besar, Paling Besar"
  // masih senyap — sorotan berjalan, suara tidak keluar. Akarnya:
  // potongan yang tidak pernah onstart (atau onend tanpa onstart)
  // tetap di-advance seolah sudah dibacakan. Sekarang potongan
  // senyap terdeteksi pengawas 1,5 detik, dicoba sekali lagi tanpa
  // suara pilihan (suara bawaan perangkat), dan bila tetap senyap
  // bacaan berhenti jujur; onSilent (dari tombol suara perangkat)
  // beralih ke suara AI, bukan diam.
  function playDevice(token: number, onSilent?: () => void) {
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
      let silentWatch: ReturnType<typeof setTimeout> | null = null;
      const clearTimers = () => {
        if (timer) clearInterval(timer);
        if (safety) clearTimeout(safety);
        if (silentWatch) clearTimeout(silentWatch);
        timer = null;
        safety = null;
        silentWatch = null;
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
            : "Suara perangkat tidak keluar di HP ini (senyap di browser ini), jadi bacaan dihentikan — bukan sorotan berjalan tanpa bunyi. Periksa volume media, lalu ketuk lagi; teksnya tetap bisa kamu baca.");
        }
      };
      stopRef.current = () => {
        stopped = true;
        clearTimers();
        synth.cancel();
        notifySpeechEnded();
      };
      let startedAny = false;
      const speakChunk = (index: number, retried = false) => {
        if (stopped || token !== tokenRef.current) return;
        if (claim !== currentSpeechToken()) { finishExternal(); return; }
        const chunk = queue[index];
        if (!chunk) { finishAll(); return; }
        const utter = new SpeechSynthesisUtterance(chunk.text);
        utter.lang = chunk.lang === "id" ? "id-ID" : "en-US";
        utter.rate = chunk.lang === "id" ? 0.98 : 0.88;
        // Percobaan ulang potongan senyap: tanpa suara pilihan,
        // biarkan perangkat memakai suara bawaannya sendiri.
        const voice = retried ? null : voices[chunk.lang];
        if (voice) utter.voice = voice;
        // Sorotan di dalam potongan: tanda per kata dari perangkat
        // bila ada; bila tidak, perkiraan tempo baca bahasa itu.
        const charsPerSecond = chunk.lang === "id" ? 14.5 : 11.5;
        const estimatedMs = Math.max(700, (chunk.text.length / charsPerSecond) * 1000);
        const startedAt = Date.now();
        let boundaryChars = -1;
        let chunkStarted = false;
        utter.onstart = () => {
          chunkStarted = true;
          startedAny = true;
          if (silentWatch) { clearTimeout(silentWatch); silentWatch = null; }
          // r82: ducking diperpanjang per potongan; musik tidak
          // kembali keras di tengah bacaan panjang.
          notifySpeechStarted(chunk.text, utter.rate);
        };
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
        // Potongan senyap: tidak ada onstart sama sekali. Coba
        // sekali lagi dengan suara bawaan; tetap senyap = gagal
        // jujur (+ beralih suara AI bila pemanggil menyediakannya),
        // tidak pernah lanjut seolah sudah dibacakan.
        const silentChunk = () => {
          if (advanced || stopped || token !== tokenRef.current) return;
          advanced = true;
          clearTimers();
          if (claim !== currentSpeechToken()) { finishExternal(); return; }
          try { synth.cancel(); } catch { /* abaikan */ }
          if (!retried && !startedAny) {
            setTimeout(() => speakChunk(index, true), 80);
            return;
          }
          failAll(startedAny);
          if (!startedAny) onSilent?.();
        };
        utter.onend = () => {
          // onend tanpa onstart = tidak pernah bunyi, bukan selesai.
          if (!chunkStarted) { silentChunk(); return; }
          advance();
        };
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
        safety = setTimeout(() => {
          if (!chunkStarted) { silentChunk(); return; }
          advance();
        }, estimatedMs * 2 + 2500);
        // Pengawas senyap: suara yang sehat mulai < 1,5 detik.
        silentWatch = setTimeout(() => {
          if (!chunkStarted) silentChunk();
        }, 1500);
        try { synth.resume(); } catch { /* abaikan */ }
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
    unlockAudioContext();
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
    unlockAudioContext();
    const token = ++tokenRef.current;
    setNote("");
    setSource("");
    // r78: suara perangkat senyap -> suara AI yang bicara, bukan diam.
    playDevice(token, () => { void start(); });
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
