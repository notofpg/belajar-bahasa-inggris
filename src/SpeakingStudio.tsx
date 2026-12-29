// Menu Bicara: satu layar sederhana — pilih jenis latihan, pilih tingkat
// kesulitan, mulai berbicara. Enam mode: percakapan sehari-hari, public
// speaking, pronunciation, free talk (Qori), debat, interpreter training.
// Mikrofon nyata dengan transkrip langsung, contoh pengucapan (TTS),
// evaluasi Qori (grammar/kosakata/struktur/kejelasan dari teks), versi
// natural, latihan perbaikan, dan riwayat tersimpan. Skor pengucapan tidak
// diklaim: speech-to-text bukan penilaian fonetik.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftRight, ChevronDown, History, Languages, Loader2,
  MessagesSquare, Mic, Presentation, Repeat, Scale, Sparkles, Square,
  Trash2, Volume2,
} from "lucide-react";
import type { Exercise } from "./exercises";
import { api, type ApiResponse } from "./api";
import { SOUND_DRILLS, answerMatches, cefrRate, speechBreakdown } from "./exercises";
import type { GameState } from "./game";
import {
  SPEAKING_SCENARIOS, cefrEstimate, tutorContext, type SpeakingScenario,
} from "./learning";
import { NamedAvatar, SpeechRow, scenarioCharacter, CHARACTER_INFO, type GuideId } from "./Mascot";
import { listenStream, recognitionSupported, speak, stopSpeaking } from "./speech";
import {
  DEBATE_MODULES, INTERPRETER_ITEMS, PRONUNCIATION_MODULES,
  PUBLIC_SPEAKING_MODULES, type SpeakingModule, type StudioLevel,
} from "./studio";

type CoachSession = ApiResponse<typeof api, "coachEvaluate">["session"];
type ModeId = "conversation" | "public" | "pronunciation" | "free" | "debate" | "interpreter" | "academy";

const MODES: { id: ModeId; label: string; desc: string; icon: typeof Mic; color: string; dark: string }[] = [
  { id: "conversation", label: "Percakapan Sehari-hari", desc: "Perkenalan, pesan makanan, belanja, tanya arah, pekerjaan.", icon: MessagesSquare, color: "#58cc02", dark: "#46a302" },
  { id: "public", label: "Public Speaking", desc: "Berani bicara di depan umum: struktur, pembuka, tempo, cerita, persuasi.", icon: Presentation, color: "#ff9600", dark: "#e08600" },
  { id: "pronunciation", label: "Pronunciation", desc: "Bunyi vokal/konsonan, tekanan kata & kalimat, intonasi, connected speech.", icon: Volume2, color: "#1cb0f6", dark: "#1899d6" },
  { id: "free", label: "Free Talk dengan Qori", desc: "Ngobrol bebas tanpa skrip, dikoreksi ramah dalam bahasa Indonesia.", icon: Sparkles, color: "#ce82ff", dark: "#a560d8" },
  { id: "debate", label: "Debate & Discussion", desc: "Pendapat, setuju/tidak setuju sopan, dan argumen yang kuat.", icon: Scale, color: "#ff4b4b", dark: "#d33131" },
  { id: "interpreter", label: "Interpreter Training", desc: "Terjemahkan ucapan Indonesia ⇄ Inggris, makin lama makin sulit.", icon: Languages, color: "#00c2a8", dark: "#009e88" },
  { id: "academy", label: "Translator & Interpreter Academy", desc: "Jalur penerjemah: makna dan konteks, bukan kata per kata.", icon: Languages, color: "#0b4a6b", dark: "#07344d" },
];

const LEVELS: StudioLevel[] = ["A1", "A2", "B1", "B2", "C1"];
const LEVEL_RANK: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };

function labelChip(label: string) {
  const cls = label === "Bagus"
    ? "bg-[var(--good-bg)] text-[var(--good-text)]"
    : label === "Cukup"
      ? "bg-[var(--warn-bg)] text-[var(--warn-text)]"
      : "bg-[var(--bad-bg)] text-[var(--bad-text)]";
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-black ${cls}`}>{label}</span>;
}

export function EvaluationCard({ session }: { session: CoachSession }) {
  const ev = session.evaluation;
  if (!ev) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border-2 border-[#ffd9a8] bg-[var(--warn-bg)] p-4" role="alert">
        <NamedAvatar guide="qori" mood="confused" size={52} />
        <div className="min-w-0 flex-1">
        <p className="font-display font-bold text-[var(--warn-text)]">Evaluasi belum berhasil</p>
        <p className="mt-1 font-semibold text-[var(--warn-text)]">
          Ucapanmu tersimpan di riwayat, tapi AI sedang tidak bisa dihubungi.
          Periksa koneksi lalu coba minta evaluasi lagi.
        </p>
        </div>
      </div>
    );
  }
  const aspects = [
    { label: "Grammar", value: ev.grammar_label, note: ev.grammar_note },
    { label: "Kosakata", value: ev.vocab_label, note: ev.vocab_note },
    { label: "Struktur kalimat", value: ev.structure_label, note: ev.structure_note },
    { label: "Kejelasan teks", value: ev.clarity_label, note: ev.clarity_note },
  ];
  return (
    <section className="border-t-2 border-[var(--border)] pt-4" aria-label="Evaluasi Qori">
      <div className="flex items-start gap-3">
        <NamedAvatar guide="qori" mood="celebrate" size={56} />
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-lg font-bold leading-tight">Evaluasi Qori</h4>
          <p className="font-semibold text-[var(--dim)]">{ev.summary_id}</p>
          <p className="mt-0.5 text-xs font-bold text-[var(--dim)]">
            Dinilai dari teksnya saja. Bila kamu mengetik, ini latihan ketik: kelancaran dan kejelasan bicara tidak dinilai.
            Pengucapan per bunyi (fonetik) dan aksen tidak dinilai dari teks.
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-2.5">
        {aspects.map((a) => (
          <div key={a.label} className="rounded-2xl bg-[var(--surface2)] p-3">
            <p className="flex items-center justify-between gap-2 font-display font-bold">
              {a.label} {labelChip(a.value)}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{a.note}</p>
          </div>
        ))}
        <div className="rounded-2xl bg-[var(--surface2)] p-3">
          <p className="font-display font-bold">Kelancaran teks</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{ev.fluency_note}</p>
        </div>
      </div>

      {ev.mistakes.length > 0 && (
        <div className="mt-3">
          <p className="font-display font-bold">Kesalahan yang ditemukan</p>
          <div className="mt-2 grid gap-2">
            {ev.mistakes.map((m, i) => (
              <div key={i} className="rounded-2xl border-2 border-[var(--border)] p-3">
                <p className="font-semibold">
                  <span className="text-[var(--red)] line-through decoration-2">{m.wrong}</span>
                  {" → "}
                  <span className="font-display font-bold text-[var(--accent-dark)]">{m.correct}</span>
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">{m.why_id}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 rounded-2xl bg-[var(--good-bg)] p-3">
        <p className="text-xs font-black uppercase tracking-wide text-[var(--good-text)]">Versi lebih natural</p>
        <p className="font-display font-bold text-[var(--good-text)]">{ev.natural_version}</p>
        <button
          type="button"
          aria-label="Dengarkan versi lebih natural"
          onClick={() => speak(ev.natural_version, 0.9)}
          className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[var(--good-text)]"
        >
          <Volume2 size={15} /> Dengarkan, lalu tirukan
        </button>
      </div>

      <div className="mt-3 rounded-2xl bg-[var(--info-bg)] p-3">
        <p className="text-xs font-black uppercase tracking-wide text-[var(--info-text)]">Latihan perbaikan</p>
        <p className="font-semibold text-[var(--info-text)]">{ev.drill_id}</p>
        <p className="mt-2 text-xs font-black uppercase tracking-wide text-[var(--info-text)]">Berikutnya</p>
        <p className="font-semibold text-[var(--info-text)]">{ev.next_topic}</p>
        <p className="mt-2 text-sm font-semibold text-[var(--info-text)]">
          Refleksi kepercayaan diri: seberapa berani kamu tadi, 1–10? Tidak ada nilai
          benar/salah — yang penting kamu berani bicara lagi besok.
        </p>
      </div>
    </section>
  );
}

/** Kotak bicara: tombol mikrofon besar, indikator merekam, transkrip langsung. */
function SpeakBox({
  value, onChange, lang, target, placeholder,
}: {
  value: string;
  onChange: (text: string) => void;
  lang: "en-US" | "id-ID";
  target?: string;
  placeholder: string;
}) {
  const [recording, setRecording] = useState(false);
  const [diketikManual, setDiketikManual] = useState(false);
  const [note, setNote] = useState("");
  const [ownAudio, setOwnAudio] = useState<string>("");
  const stopRef = useRef<(() => void) | null>(null);
  const recorderRef = useRef<{ stop: () => void } | null>(null);
  const canMic = useMemo(() => recognitionSupported(), []);
  const breakdown = target && value.trim() && !diketikManual ? speechBreakdown(value, target) : null;

  useEffect(() => () => { if (ownAudio) URL.revokeObjectURL(ownAudio); }, [ownAudio]);

  // Keluar layar saat masih merekam (ganti menu/mode): hentikan
  // pengenal suara + perekam suara sendiri. Dulu mikrofon bisa
  // tertinggal menyala dan musik tertinggal pelan (ducking bocor).
  useEffect(() => () => {
    stopRef.current?.();
    recorderRef.current?.stop();
  }, []);

  // Rekam suara sendiri (hanya di HP ini, tidak diunggah) agar bisa
  // dibandingkan dengan contoh. Gagal merekam tidak menghalangi latihan.
  async function startOwnRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (chunks.length) setOwnAudio(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })));
      };
      rec.start();
      recorderRef.current = { stop: () => { try { rec.stop(); } catch { /* abaikan */ } } };
    } catch {
      recorderRef.current = null;
    }
  }

  function toggleMic() {
    if (recording) {
      stopRef.current?.();
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    setNote("");
    stopSpeaking();
    const stop = listenStream(
      (text) => { setDiketikManual(false); onChange(text); },
      (text) => { setDiketikManual(false); onChange(text); },
      (msg) => {
        setNote(msg);
        setRecording(false);
      },
      () => { setRecording(false); recorderRef.current?.stop(); },
      lang,
    );
    if (stop) {
      stopRef.current = stop;
      setRecording(true);
      void startOwnRecording();
    } else {
      setNote("Mikrofon tidak didukung di sini. Ini jadi latihan ketik: Qori menilai kalimatnya, bukan kelancaran/kejelasan bicaramu.");
    }
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="flex items-center gap-4">
          <NamedAvatar guide="you" mood={recording ? "encourage" : "think"} size={60} />
        <button
          type="button"
          onClick={toggleMic}
          aria-label={recording ? "Berhenti merekam" : "Mulai berbicara dengan mikrofon"}
          aria-pressed={recording}
          className={`btn3d flex h-20 w-20 items-center justify-center rounded-full text-white ${
            recording ? "anim-pulse-ring bg-[var(--red)]" : "bg-[var(--accent)]"
          }`}
          style={recording ? ({ "--btn-shadow": "var(--red-dark)" } as React.CSSProperties) : undefined}
        >
          {recording ? <Square size={32} fill="currentColor" /> : <Mic size={36} />}
        </button>
        </div>
        <p className="text-center font-display font-bold" role="status">
          {recording
            ? "Merekam… bicara sekarang, ketuk lagi untuk berhenti"
            : canMic
              ? "Ketuk mikrofon, lalu mulai berbicara"
              : "Mikrofon tidak didukung di sini — ketik jawabanmu"}
        </p>
        {diketikManual && value.trim() && (
          <p className="w-full rounded-2xl bg-[var(--info-bg)] px-3.5 py-2.5 text-sm font-semibold text-[var(--info-text)]">
            Latihan ketik: kalimatmu bisa dievaluasi, tetapi kelancaran dan kejelasan bicara tidak dinilai dari ketikan.
          </p>
        )}
        {breakdown !== null && (
          <div className="w-full rounded-2xl bg-[var(--surface2)] px-3.5 py-2.5 text-sm font-semibold text-[var(--dim)]" aria-label="Rincian speaking jujur">
            <p><strong className="text-[var(--text)]">Kata dikenali {breakdown.recognized}%</strong> · Kelengkapan {breakdown.completeness}% ({breakdown.matched}/{breakdown.total} kata)</p>
            <p>Kelancaran: {breakdown.fluencyLabel}. Kejelasan: {breakdown.clarityLabel}.</p>
            {breakdown.missing.length > 0 && <p>Belum terdengar: {breakdown.missing.join(", ")}.</p>}
            <p className="text-xs">Dari kata yang dikenali mikrofon, bukan nilai pengucapan per bunyi (fonetik) atau aksen.</p>
          </div>
        )}
        {ownAudio && (
          <div className="w-full rounded-2xl border-2 border-[var(--border)] px-3.5 py-2.5">
            <p className="font-display font-bold">Dengar suaramu sendiri, lalu contohnya</p>
            <audio controls src={ownAudio} className="mt-1.5 w-full" aria-label="Rekaman suaramu sendiri" />
            {target && (
              <button
                type="button"
                onClick={() => speak(target, 0.88)}
                className="mt-1.5 inline-flex items-center gap-1 font-display text-sm font-bold text-[var(--blue)]"
              >
                <Volume2 size={15} /> Dengarkan contoh, bandingkan
              </button>
            )}
            <p className="text-xs font-semibold text-[var(--dim)]">Rekaman hanya di HP ini, tidak diunggah dan hilang saat layar ditutup.</p>
          </div>
        )}
      </div>
      <label className="block">
        <span className="font-display font-bold">Transkrip ucapanmu</span>
        <span className="block text-sm font-semibold text-[var(--dim)]">
          Hasil pengenalan suara muncul di sini. Boleh kamu perbaiki dulu sebelum dievaluasi.
        </span>
        <textarea
          value={value}
          onChange={(e) => { setDiketikManual(true); onChange(e.target.value); }}
          placeholder={placeholder}
          rows={3}
          maxLength={2000}
          aria-label="Transkrip ucapanmu"
          className="mt-1.5 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-semibold outline-none focus:border-[var(--blue)]"
        />
      </label>
      {note && <p className="mt-2 font-semibold text-[var(--red)]" role="alert">{note}</p>}
    </div>
  );
}

export function SpeakingStudio({
  state, onScenario, onScenarioExercises, onCoachDone, freeTalk, onOpenTranslator,
}: {
  state: GameState;
  /** Satu pintu Translator Academy bertingkat (r42). */
  onOpenTranslator: () => void;
  onScenario: (scenario: SpeakingScenario) => void;
  onScenarioExercises: (title: string, exercises: Exercise[], practiceId: string) => void;
  onCoachDone: (transkrip: string) => void;
  freeTalk: ReactNode;
}) {
  void onScenarioExercises;
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<ModeId>("conversation");
  const [level, setLevel] = useState<StudioLevel>(() => cefrEstimate(state));
  const [openModule, setOpenModule] = useState<string>("");
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<CoachSession | null>(null);
  const [interpIndex, setInterpIndex] = useState(0);
  const [interpAnswer, setInterpAnswer] = useState("");
  const [interpChecked, setInterpChecked] = useState<null | { ok: boolean; missing: string[] }>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const history = useQuery({
    queryKey: ["speaking-history"],
    queryFn: () => api.speakingHistory({}),
  });

  // r100 P0 farm XP: transkrip yang sudah dievaluasi tidak bisa
  // dievaluasi ulang untuk XP/kredit baru — ubah dulu ucapannya.
  const [sudahDievaluasi, setSudahDievaluasi] = useState("");
  const evaluate = useMutation({
    // r100: transkrip dikirim eksplisit sebagai argumen. Dulu
    // mutationFn membaca state `transcript` dari closure, jadi
    // evaluasi interpreter mengirim transkrip lama/kosong karena
    // setTranscript(interpAnswer) belum berlaku saat mutate jalan.
    mutationFn: (args: { mode: string; topic: string; target: string; transcript: string }) =>
      api.coachEvaluate({
        mode: args.mode,
        topic: args.topic,
        level,
        transcript: args.transcript.trim(),
        target: args.target,
        context: tutorContext(state),
      }),
    onSuccess: (data, args) => {
      setResult(data.session);
      void queryClient.invalidateQueries({ queryKey: ["speaking-history"] });
      if (data.ok) {
        setSudahDievaluasi(args.transcript.trim());
        onCoachDone(args.transcript);
      }
    },
  });

  const clearHistory = useMutation({
    mutationFn: () => api.clearSpeaking({}),
    onSuccess: () => {
      setConfirmClear(false);
      void queryClient.invalidateQueries({ queryKey: ["speaking-history"] });
    },
  });

  const modules: SpeakingModule[] =
    mode === "public" ? PUBLIC_SPEAKING_MODULES
    : mode === "pronunciation" ? PRONUNCIATION_MODULES
    : mode === "debate" ? DEBATE_MODULES
    : [];
  const visibleModules = modules.filter(
    (m) => (LEVEL_RANK[m.cefr] ?? 0) <= (LEVEL_RANK[level] ?? 0),
  );
  const scenarios = SPEAKING_SCENARIOS.filter(
    (s) => (LEVEL_RANK[s.cefr] ?? 0) <= (LEVEL_RANK[level] ?? 0),
  );
  const interpItems = INTERPRETER_ITEMS.filter(
    (i) => (LEVEL_RANK[i.cefr] ?? 0) <= (LEVEL_RANK[level] ?? 0),
  );
  const interp = interpItems[interpIndex % Math.max(1, interpItems.length)];

  function pickMode(next: ModeId) {
    stopSpeaking();
    setMode(next);
    setOpenModule("");
    setResult(null);
    setTranscript("");
    setInterpChecked(null);
    setInterpAnswer("");
  }

  function moduleCard(m: SpeakingModule) {
    const open = openModule === m.id;
    return (
      <section key={m.id} className="border-b-2 border-[var(--border)]">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${m.title}, level ${m.cefr}`}
          onClick={() => {
            setOpenModule(open ? "" : m.id);
            setResult(null);
            setTranscript("");
          }}
          className="flex w-full items-center gap-3 py-3.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-tight">{m.title}</span>
            <span className="block text-sm font-semibold text-[var(--dim)]">{m.goal}</span>
          </span>
          <span className="shrink-0 rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs font-black text-[var(--good-text)]">
            {m.cefr}
          </span>
          <ChevronDown size={20} className={`shrink-0 transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="pb-5">
            <SpeechRow
              guide={(mode === "pronunciation" ? "qori" : "teacher") as GuideId}
              mood="encourage"
              size={52}
            >
              <p className="font-semibold leading-relaxed">{m.explain}</p>
            </SpeechRow>
            <div className="mt-3 grid gap-2">
              {m.examples.map((e) => (
                <div key={e.en} className="rounded-2xl bg-[var(--surface2)] p-3">
                  <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display font-bold leading-snug">{e.en}</p>
                    <button
                      type="button"
                      aria-label={`Dengarkan contoh: ${e.en}`}
                      onClick={() => speak(e.en, cefrRate(m.cefr))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                    >
                      <Volume2 size={17} />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[var(--dim)]">{e.id} · {e.note}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border-2 border-[var(--accent)] bg-[var(--good-bg)]/50 p-3.5">
              <div className="flex items-start gap-2.5">
                <NamedAvatar guide="you" mood="think" size={48} />
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold">Tugas bicaramu</p>
                  <p className="font-semibold">{m.prompt}</p>
                </div>
              </div>
              <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                Contoh jawaban: “{m.model}” ({m.modelId})
              </p>
              <button
                type="button"
                aria-label="Dengarkan contoh jawaban"
                onClick={() => speak(m.model, cefrRate(m.cefr))}
                className="mt-1 inline-flex items-center gap-1 font-display text-sm font-bold text-[var(--blue)]"
              >
                <Volume2 size={15} /> Dengarkan contoh pengucapan
              </button>
            </div>

            <div className="mt-3">
              <SpeakBox
                value={transcript}
                onChange={setTranscript}
                lang="en-US"
                target={mode === "pronunciation" ? m.model : undefined}
                placeholder="Transkrip ucapanmu muncul di sini, atau ketik jawabanmu…"
              />
            </div>

            <button
              type="button"
              disabled={!transcript.trim() || evaluate.isPending
                || transcript.trim() === sudahDievaluasi}
              onClick={() => evaluate.mutate({ mode, topic: m.title, target: m.model, transcript })}
              className="btn3d mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white disabled:opacity-50"
            >
              {evaluate.isPending ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
              {evaluate.isPending ? "Qori mengevaluasi…"
                : transcript.trim() !== "" && transcript.trim() === sudahDievaluasi
                  ? "Sudah dievaluasi — ubah ucapanmu dulu"
                  : "Minta evaluasi Qori"}
            </button>
            {!transcript.trim() && (
              <p className="mt-1.5 text-center text-sm font-semibold text-[var(--dim)]">
                Bicara lewat mikrofon atau ketik dulu, baru minta evaluasi.
              </p>
            )}
            {result && (
              <div className="mt-4">
                <EvaluationCard session={result} />
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  const advancedModes = MODES.filter((m) => m.id !== "conversation" && m.id !== "free");
  const firstScenario = scenarios[0];

  return (
    <div className="py-4">
      <h2 className="font-display text-[26px] font-bold leading-tight">Bicara</h2>
      <div className="mt-2">
        <SpeechRow guide="qori" mood="encourage" size={48}>
          <p className="font-semibold leading-snug">
            Berani bicara saja, aku yang mengoreksi dengan ramah. Tingkat bicaramu mengikuti jalur kursus: {level}.
          </p>
        </SpeechRow>
      </div>

      {mode === "conversation" && (
        <>
          {firstScenario && (
            <button
              type="button"
              data-sound="primary"
              onClick={() => onScenario(firstScenario)}
              aria-label={`Mulai percakapan ${firstScenario.title} dengan mikrofon`}
              className="btn3d mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Mic size={22} /> Mulai Percakapan
            </button>
          )}
          <p className="mt-2 text-center text-sm font-semibold text-[var(--dim)]">
            {firstScenario
              ? `Mulai dari “${firstScenario.title}” bareng ${CHARACTER_INFO[scenarioCharacter(firstScenario.id)].name}. Ada contoh suara tiap kalimat; tanpa mikrofon bisa mengetik.`
              : "Pilih situasi di bawah untuk mulai."}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <span className="font-display text-sm font-bold text-[var(--dim)]">Sampai tingkat</span>
            <div className="chip-row" role="group" aria-label="Tingkat kesulitan bicara">
              {LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  aria-pressed={level === lv}
                  aria-label={`Tingkat ${lv}`}
                  onClick={() => {
                    setLevel(lv);
                    setInterpIndex(0);
                    setInterpChecked(null);
                  }}
                  className={`rounded-full border-2 border-b-4 px-3.5 py-1.5 font-display text-sm font-bold ${
                    level === lv
                      ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          <h3 className="mt-5 font-display text-xl font-bold">Situasi Sehari-hari</h3>
          <div className="mt-2 grid gap-2.5">
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                aria-label={`Mulai percakapan ${scenario.title}, level ${scenario.cefr}, bareng ${CHARACTER_INFO[scenarioCharacter(scenario.id)].name}`}
                onClick={() => onScenario(scenario)}
                className="eq-row flex w-full items-center gap-3 px-3 py-2.5 text-left"
              >
                <NamedAvatar guide={scenarioCharacter(scenario.id)} mood="encourage" size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-bold leading-tight">{scenario.title}</span>
                  <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
                    {scenario.desc} · {scenario.lines.length} kalimat
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs font-black text-[var(--good-text)]">
                  {scenario.cefr}
                </span>
                <Mic size={20} className="shrink-0 text-[var(--accent-dark)]" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => pickMode("free")}
            aria-label="Ngobrol bebas dengan Qori, dikoreksi ramah"
            className="eq-row mt-2.5 flex w-full items-center gap-3 px-3 py-2.5 text-left"
          >
            <NamedAvatar guide="qori" mood="happy" size={44} />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg font-bold leading-tight">Ngobrol Bebas dengan Qori</span>
              <span className="block text-sm font-semibold text-[var(--dim)]">
                Tanpa skrip, pakai mikrofon atau ketik. Koreksi spesifik bahasa Indonesia.
              </span>
            </span>
            <Mic size={20} className="shrink-0 text-[var(--accent-dark)]" />
          </button>

          <details className="border-t-2 border-[var(--border)]">
            <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
              Mode lanjutan
              <ChevronDown size={20} className="text-[var(--dim)]" />
            </summary>
            <div className="divide-y-2 divide-[var(--border)] pb-2">
              {advancedModes.map((m) => {
                const ModeIcon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`Mode ${m.label}: ${m.desc}`}
                    onClick={() => pickMode(m.id)}
                    className="flex w-full items-center gap-3 py-3 text-left"
                  >
                    <span
                      className="node3d flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                      style={{ background: m.color, "--node-shadow": m.dark } as React.CSSProperties}
                    >
                      <ModeIcon size={24} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-bold leading-tight">{m.label}</span>
                      <span className="block text-sm font-semibold text-[var(--dim)]">{m.desc}</span>
                    </span>
                    <Mic size={20} className="shrink-0 text-[var(--dim)]" />
                  </button>
                );
              })}
            </div>
          </details>
        </>
      )}

      {mode !== "conversation" && (
        <>
          <button
            type="button"
            onClick={() => pickMode("conversation")}
            className="mt-3 py-1 font-display font-bold text-[var(--blue-dark)] underline"
          >
            ← Semua latihan bicara
          </button>
          <h3 className="mt-1 font-display text-xl font-bold">
            {MODES.find((m) => m.id === mode)?.label}
          </h3>
          <p className="text-sm font-semibold text-[var(--dim)]">
            {MODES.find((m) => m.id === mode)?.desc}
          </p>

          {mode !== "free" && mode !== "academy" && (
            <div className="mt-3 flex items-center gap-2">
              <span className="font-display text-sm font-bold text-[var(--dim)]">Sampai tingkat</span>
              <div className="chip-row" role="group" aria-label="Tingkat kesulitan bicara">
                {LEVELS.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    aria-pressed={level === lv}
                    aria-label={`Tingkat ${lv}`}
                    onClick={() => {
                      setLevel(lv);
                      setInterpIndex(0);
                      setInterpChecked(null);
                    }}
                    className={`rounded-full border-2 border-b-4 px-3.5 py-1.5 font-display text-sm font-bold ${
                      level === lv
                        ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                        : "border-[var(--border)] bg-[var(--surface)]"
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3">
            {mode === "free" && freeTalk}
            {mode === "academy" && (
              <div className="eq-card px-4 py-4">
                <SpeechRow guide="teacher" mood="encourage" size={52}>
                  <p className="font-semibold leading-snug">
                    Jalur penerjemah sekarang bertingkat: 36 tugas kalimat,
                    pesan, paragraf, email, idiom, dan artikel, bolak-balik
                    Indonesia ⇄ Inggris. Contoh dan alasan pilihan kata
                    dulu, lalu terjemahkan, perbaiki, tulis ulang.
                  </p>
                </SpeechRow>
                <button
                  type="button"
                  onClick={onOpenTranslator}
                  aria-label="Buka Translator Academy bertingkat"
                  className="btn3d mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0b4a6b] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                  style={{ "--btn-shadow": "#07344d" } as React.CSSProperties}
                >
                  <Languages size={22} /> Buka Translator Academy
                </button>
              </div>
            )}

            {mode === "pronunciation" && (
              <section className="mb-2 border-b-2 border-[var(--border)] pb-4" aria-label="Latihan bunyi sulit">
                <h4 className="font-display text-lg font-bold">Bunyi Sulit untuk Kita</h4>
                <p className="text-sm font-semibold text-[var(--dim)]">
                  Dengarkan contohnya, tirukan pelan-pelan, lalu rekam di modul di bawah dan dengar suaramu sendiri.
                </p>
                <div className="mt-2 grid gap-2">
                  {SOUND_DRILLS.map((d) => (
                    <div key={d.id} className="rounded-2xl bg-[var(--surface2)] p-3">
                      <p className="font-display font-bold">{d.title}</p>
                      <p className="text-sm font-semibold text-[var(--dim)]">{d.tip}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {d.examples.map((e) => (
                          <button
                            key={e}
                            type="button"
                            aria-label={`Dengarkan contoh ${e}`}
                            onClick={() => speak(e, 0.82)}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-2.5 py-1 text-sm font-bold text-[var(--blue)]"
                          >
                            <Volume2 size={14} /> {e}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(mode === "public" || mode === "pronunciation" || mode === "debate") && (
              <div>
                {visibleModules.length > 0
                  ? visibleModules.map(moduleCard)
                  : (
                    <p className="py-3 font-semibold text-[var(--dim)]">
                      Materi mode ini mulai dari tingkat yang lebih tinggi. Naikkan tingkat di atas.
                    </p>
                  )}
              </div>
            )}

            {mode === "interpreter" && interp && (
              <section aria-label="Latihan interpreter">
                <p className="flex flex-wrap items-center gap-2 text-sm font-black uppercase tracking-wide text-[var(--dim)]">
                  <ArrowLeftRight size={16} />
                  {interp.direction === "id-en" ? "Indonesia → Inggris" : "Inggris → Indonesia"}
                  <span className="rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs text-[var(--good-text)]">{interp.cefr}</span>
                  <span className="normal-case tracking-normal">
                    Soal {(interpIndex % interpItems.length) + 1}/{interpItems.length}
                  </span>
                </p>
                <div className="mt-3">
                  <SpeechRow guide="tourist" mood="happy" size={52}>
                    <p className="font-display text-xl font-bold leading-snug">“{interp.source}”</p>
                  </SpeechRow>
                </div>
                {interp.direction === "en-id" && (
                  <button
                    type="button"
                    aria-label="Dengarkan kalimat sumber"
                    onClick={() => speak(interp.source, cefrRate(interp.cefr))}
                    className="mt-1 inline-flex items-center gap-1 font-display text-sm font-bold text-[var(--blue)]"
                  >
                    <Volume2 size={15} /> Dengarkan kalimatnya
                  </button>
                )}
                <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                  Ingat maknanya, lalu ucapkan terjemahannya. Sampaikan makna, bukan kata per kata.
                </p>

                <div className="mt-3">
                  <SpeakBox
                    value={interpAnswer}
                    onChange={(text) => {
                      setInterpAnswer(text);
                      setInterpChecked(null);
                    }}
                    lang={interp.direction === "id-en" ? "en-US" : "id-ID"}
                    placeholder={
                      interp.direction === "id-en"
                        ? "Ucapkan/ketik terjemahan bahasa Inggrisnya…"
                        : "Ucapkan/ketik terjemahan bahasa Indonesianya…"
                    }
                  />
                </div>

                <button
                  type="button"
                  disabled={!interpAnswer.trim()}
                  onClick={() => {
                    const normalized = interpAnswer.toLowerCase();
                    const missing = interp.keywords.filter(
                      (k) => !normalized.includes(k.toLowerCase()),
                    );
                    setInterpChecked({
                      ok: missing.length === 0 || answerMatches(interpAnswer, interp.reference),
                      missing,
                    });
                  }}
                  className="btn3d mt-2 flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white disabled:opacity-50"
                >
                  Periksa terjemahanku
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInterpIndex((i) => i + 1);
                    setInterpAnswer("");
                    setInterpChecked(null);
                    setResult(null);
                    setTranscript("");
                  }}
                  className="mt-1 flex w-full items-center justify-center gap-2 py-2.5 font-display font-bold text-[var(--blue-dark)] underline"
                >
                  <Repeat size={17} /> Soal berikutnya
                </button>

                {interpChecked && (
                  <div
                    className={`mt-3 flex items-start gap-2.5 rounded-2xl p-3.5 ${
                      interpChecked.ok
                        ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                        : "bg-[var(--warn-bg)] text-[var(--warn-text)]"
                    }`}
                    role="status"
                  >
                    <NamedAvatar guide="qori" mood={interpChecked.ok ? "proud" : "encourage"} size={48} />
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-bold">
                        {interpChecked.ok ? "Maknanya utuh. Kerja bagus!" : "Maknanya belum utuh, coba periksa lagi."}
                      </p>
                      {!interpChecked.ok && interpChecked.missing.length > 0 && (
                        <p className="mt-0.5 text-sm font-semibold">
                          Bagian makna yang belum terdengar: {interpChecked.missing.join(", ")}.
                        </p>
                      )}
                      <p className="mt-1.5 font-semibold">Terjemahan acuan: “{interp.reference}”</p>
                      <p className="mt-0.5 text-sm font-semibold">{interp.note}</p>
                      {interp.direction === "id-en" && (
                        <button
                          type="button"
                          aria-label="Dengarkan terjemahan acuan"
                          onClick={() => speak(interp.reference, cefrRate(interp.cefr))}
                          className="mt-1 inline-flex items-center gap-1 text-sm font-bold"
                        >
                          <Volume2 size={15} /> Dengarkan acuannya
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {interpChecked && interp.direction === "id-en" && (
                  <>
                    <button
                      type="button"
                      disabled={!interpAnswer.trim() || evaluate.isPending
                        || interpAnswer.trim() === sudahDievaluasi}
                      onClick={() => {
                        setTranscript(interpAnswer);
                        evaluate.mutate({
                          mode: "interpreter",
                          topic: `Interpreter: "${interp.source}"`,
                          target: interp.reference,
                          transcript: interpAnswer,
                        });
                      }}
                      className="btn3d mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--blue)] px-4 py-3 font-display font-bold text-white disabled:opacity-50"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                    >
                      {evaluate.isPending ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                      Minta evaluasi Qori
                    </button>
                    {result && (
                      <div className="mt-4">
                        <EvaluationCard session={result} />
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
          </div>
        </>
      )}

      {/* Riwayat bicara */}
      <details className="mt-6 border-t-2 border-[var(--border)]" aria-label="Riwayat latihan bicara">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 [&::-webkit-details-marker]:hidden">
          <History size={20} className="shrink-0 text-[var(--blue)]" />
          <span className="flex-1 font-display text-lg font-bold">Riwayat Bicara</span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="pb-4">
          <div className="flex items-center justify-end gap-2">
            {(history.data?.sessions.length ?? 0) > 0 && !confirmClear && (
              <button
                type="button"
                aria-label="Hapus riwayat bicara"
                onClick={() => setConfirmClear(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--dim)]"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
          {confirmClear && (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--bad-bg)] p-3" role="alert">
              <p className="flex-1 font-semibold text-[var(--bad-text)]">Hapus seluruh riwayat bicara?</p>
              <button
                type="button"
                disabled={clearHistory.isPending}
                onClick={() => clearHistory.mutate()}
                className="rounded-2xl bg-[var(--red)] px-3 py-2 font-display font-bold text-white disabled:opacity-60"
              >
                Ya, hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-2xl border-2 border-[var(--border)] px-3 py-2 font-display font-bold"
              >
                Batal
              </button>
            </div>
          )}
          {history.isPending ? (
            <p className="mt-2 font-semibold text-[var(--dim)]">Memuat riwayat…</p>
          ) : (history.data?.sessions.length ?? 0) === 0 ? (
            <p className="mt-2 font-semibold text-[var(--dim)]">
              Belum ada riwayat. Selesaikan satu latihan bicara dengan evaluasi Qori,
              hasilnya tersimpan di sini agar kamu bisa melihat kemajuanmu.
            </p>
          ) : (
            <div className="mt-2 divide-y-2 divide-[var(--border)]">
              {history.data?.sessions.slice(0, 8).map((s) => (
                <details key={s.id} className="py-3">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 font-display font-bold leading-tight">{s.topic}</span>
                      <span className="shrink-0 text-xs font-black uppercase text-[var(--dim)]">
                        {s.level} · {new Date(s.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm font-semibold text-[var(--dim)]">
                      “{s.transcript}”
                    </span>
                    {s.evaluation && (
                      <span className="mt-1 block text-sm font-semibold">
                        Grammar {s.evaluation.grammar_label} · Kosakata {s.evaluation.vocab_label} ·
                        Struktur {s.evaluation.structure_label} · Kejelasan teks {s.evaluation.clarity_label}
                      </span>
                    )}
                  </summary>
                  <div className="mt-3">
                    <EvaluationCard session={s} />
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
