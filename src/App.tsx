import { Component, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
ArrowUp, Award, BookOpen, CalendarDays, Check, ChevronDown, Clock, Cloud, Coins, Compass,
Crown, Dumbbell, Flame, Footprints, Gem, GraduationCap, Hand, Headphones, Heart,
Flag, History, Home, Library, Lock, Map as MapIcon, MapPin, MessagesSquare, Mic, Moon, Mountain,
PenLine, Play, Presentation, Repeat, Rocket, RotateCcw, Search, Send, Settings, Shield, ShoppingBag, Snowflake, Sparkles,
Star, Sun, Swords, Target, Trash2, User, Users, UtensilsCrossed, Volume2, VolumeX, Zap,
Briefcase, MonitorPlay, Music, Smartphone, Smile, X, type LucideIcon,
} from "lucide-react";
import { ALL_LESSONS, CORE_PATH, TEACHER_CHECKPOINTS, UNITS, checkpointLabel, rumusOf, type FlatLesson, type TeacherCheckpoint } from "./curriculum";
// r88 P0 HP lemah: modul soal (exercises.ts 292 KB) TIDAK lagi
// ikut bundle awal. Beranda/Belajar tampil tanpa mem-parse-nya;
// chunk soal dimuat saat idle sesudah Beranda siap atau saat
// sesi pertama dibuka (loadExercises di bawah). Tipe saja yang
// diimpor statis (terhapus saat build).
import type { Exercise, SkillId } from "./exercises";
import {
  BerandaShell, readShellSnapshot, writeShellSnapshot, type ShellTab,
} from "./Shell";
import {
ACHIEVEMENTS, APP_VERSION, EXAM_PASS_SCORE, LEVEL_SCOPE_LABEL, SHOP, TYPE_LABELS,
adjustDifficulty, cefrIndexOf, checkAchievements, dailyQuests, defaultState,
checkpointReady, courseDueSrs, coursePosition, courseReviewQueue, courseSequence, currentCourseNodeId, deferReviewItem, difficultyLabel, isUnlocked, levelOf, makeProgressExport,
addStudySeconds, applyDailyTarget, DAILY_MINUTE_CHOICES, dailyTargetReached, nextExam, nextLesson, nextReviewDue, normalizeState, parseProgressImport,
SRS_SCHEDULE_LABEL, coreProgress, markReviewBlockDone, reviewItemUsable, reviewPairKey, reviewQueueReason, pendingStageExam, srsFocusWords, nextTeacherStep, recordExamResult, recordSrsAnswer, scheduleTaughtSrs, stageExamNextStage, stageExamPassed, refreshDaily, unitExamStatuses,
todayKey, weakestType, type GameState, type TeacherStep,
} from "./game";
import type { AnswerRecord, LessonProgressSnapshot } from "./LessonRunner";
import { fokusDiAtasKeyboard, useKeyboardInset } from "./keyboard";
import {
TUTOR_MODES, adaptiveRecommendation, cefrEstimate,
firstLessonIndexOfLevel, mastery, placementExercises, planSteps, scenarioExercises,
scorePlacement, skillStats, tutorContext, type PlacementResult,
type SpeakingScenario, type TutorModeId,
} from "./learning";
import {
COSTUMES, CostumeContext, Mascot, NamedAvatar, PLAYER_CHARACTERS, PlayerAvatar,
PlayerCharacterContext, SpeechRow, type CostumeId, type PlayerCharacterId,
} from "./Mascot";
import { biboImg, sakaImg } from "./characters-data";
import { BANK_TOTAL, type BankLevel } from "./wordbank";
import { cefrRate, pronounceGuide } from "./pronounce";
import { isSpeechActive, listenOnce, playSound, polaSegments, recognitionSupported, setMusicEnabled, speak, speakMixed, stopSpeaking, type SoundKind } from "./speech";

// Layar opsional yang berat dimuat lazy (r8): bundle awal hanya berisi
// Beranda/Belajar/Latihan/pelajaran, jadi aplikasi cepat siap di HP
// kelas bawah. Di website chunk-nya ikut di-precache service worker
// sehingga offline tetap jalan; di Muse isinya sama, hanya dimuat
// saat layarnya pertama dibuka.
// Pengukuran materi kata jalur satu pintu menuju target ±3.000 kata
// diajarkan (r45, tuntas r48): dihitung dari data kurikulum sendiri (kosakata
// 81 pelajaran inti + seluruh checkpoint kata), bukan angka tempelan.
// Ini jumlah materi yang DIAJARKAN di jalur, bukan kata yang sudah
// dikuasai pengguna (itu angka "Kosakata dikuasai" di dashboard).
// r86 HP lemah (splash nge-lag): hitungan 3.000 kata ini hanya
// tampil di Profil, jadi jangan dihitung saat bundle pertama
// dimuat. Dihitung sekali saat Profil dibuka, lalu di-cache.
let taughtWordTotalCache: number | null = null;
/** null sampai chunk soal tiba (Profil menampilkan … sebentar,
 *  bukan angka salah); diisi sekali oleh loadExercises. */
function taughtWordTotal(): number | null {
  return taughtWordTotalCache;
}
function primeTaughtWordTotal(ex: ExercisesModule): void {
  if (taughtWordTotalCache !== null) return;
  taughtWordTotalCache = new Set([
    ...CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())),
    ...TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")
      .flatMap((cp) => ex.kataFrekuensiWords(cp).map((w) => w.en.toLowerCase())),
  ]).size;
}

// r88: pemuat chunk soal satu pintu. Janji yang sama dipakai
// preload idle dan ketukan sesi, jadi chunk tidak dimuat dua
// kali; kegagalan membersihkan janji supaya ketukan berikutnya
// mencoba lagi, bukan macet selamanya.
type ExercisesModule = typeof import("./exercises");
let exercisesPromise: Promise<ExercisesModule> | null = null;
let exercisesLoaded: ExercisesModule | null = null;
function loadExercises(): Promise<ExercisesModule> {
  if (exercisesLoaded) return Promise.resolve(exercisesLoaded);
  exercisesPromise ??= import("./exercises")
    .then((m) => { exercisesLoaded = m; primeTaughtWordTotal(m); return m; })
    .catch((err: unknown) => { exercisesPromise = null; throw err; });
  return exercisesPromise;
}
const TAUGHT_WORD_TARGET = 3000;
const fmtId = (n: number) => n.toLocaleString("id-ID");

const SpeakingStudio = lazy(() =>
  import("./SpeakingStudio").then((m) => ({ default: m.SpeakingStudio })));
const GeminiSettings = lazy(() =>
  import("./GeminiSettings").then((m) => ({ default: m.GeminiSettings })));
const VerbLab = lazy(() =>
  import("./VerbLab").then((m) => ({ default: m.VerbLab })));
const WordBank = lazy(() =>
  import("./BankKata").then((m) => ({ default: m.WordBank })));
const CustomMusicSettings = lazy(() =>
  import("./CustomMusicSettings").then((m) => ({ default: m.CustomMusicSettings })));
const VideoTutorial = lazy(() =>
  import("./VideoTutorial").then((m) => ({ default: m.VideoTutorial })));
// Reading Corner (r38): data 20 bacaan bertingkat hanya dimuat saat
// dibuka, bundel awal tidak bertambah.
const ReadingCorner = lazy(() =>
  import("./ReadingCorner").then((m) => ({ default: m.ReadingCorner })));

// Writing Studio (r39): data 31 tugas menulis bebas hanya dimuat
// saat dibuka, bundel awal tidak bertambah.
const WritingStudio = lazy(() =>
  import("./WritingStudio").then((m) => ({ default: m.WritingStudio })));

// Listening Studio (r41): data 20 audio bertingkat hanya dimuat saat
// dibuka, bundel awal tidak bertambah; suara hanya diminta saat
// tombol dengar diketuk.
const ListeningStudio = lazy(() =>
  import("./ListeningStudio").then((m) => ({ default: m.ListeningStudio })));

// Translator Academy (r42): data 36 tugas terjemahan bertingkat
// hanya dimuat saat dibuka, bundel awal tidak bertambah.
const TranslatorStudio = lazy(() =>
  import("./TranslatorStudio").then((m) => ({ default: m.TranslatorStudio })));

// r87 P0 HP lemah ("ga bisa di pake sama sekali jadi berat
// banget"): mesin sesi pelajaran adalah chunk besar yang dulu
// ikut bundle awal, jadi Beranda/Belajar membayar parse-nya
// sebelum bisa disentuh. Sekarang dimuat saat pelajaran/
// pengantar pertama dibuka; progres & isi sesi tidak berubah.
const LessonRunner = lazy(() =>
  import("./LessonRunner").then((m) => ({ default: m.LessonRunner })));
const MateriDibacakan = lazy(() =>
  import("./LessonRunner").then((m) => ({ default: m.MateriDibacakan })));

/**
 * r75 temuan vision r74 (P0): tab Belajar kosong dua kali reload dan
 * jalur tak terjangkau. Layar tab tidak boleh pernah kosong tanpa
 * jalan keluar: bila render satu tab gagal (reload, ganti tab, sesi
 * panjang), tampilkan kepala + tombol Lanjut yang selalu terjangkau
 * dan tombol coba lagi yang me-render ulang tab itu, bukan ruang
 * kosong. Progres tidak disentuh.
 */
class ScreenBoundary extends Component<
  { label: string; onContinue: () => void; children: ReactNode },
  { gagal: boolean; coba: number; kode: string }
> {
  override state = { gagal: false, coba: 0, kode: "" };
  static getDerivedStateFromError(error: unknown) {
    // r88 diagnostik aman: nama + pesan galat saja (tanpa data
    // progres), tampil sebagai kode kecil dan tersimpan lokal,
    // supaya screenshot pengguna berikutnya menyebut penyebab
    // sebenarnya, bukan sekadar "gagal dibuka".
    const err = error instanceof Error ? error : new Error(String(error));
    // r89: sertakan nama fungsi dari bingkai stack teratas
    // (tanpa URL/data progres) supaya screenshot berikutnya
    // menyebut fungsi penyebabnya, bukan hanya jenis galat.
    const bingkai = (err.stack ?? "").split("\n").slice(1, 4)
      .map((baris) => {
        const cocok = baris.match(/at\s+(?:async\s+)?([A-Za-z_$][\w$.]*)/)
          ?? baris.match(/^([A-Za-z_$][\w$.]*)@/);
        return cocok?.[1] ?? "";
      })
      .filter(Boolean)
      .join(" ← ");
    const kode = (`${err.name}: ${err.message}`
      + (bingkai ? ` @ ${bingkai}` : "")).slice(0, 220);
    try {
      localStorage.setItem("eq-last-error", JSON.stringify({
        kode, at: new Date().toISOString(), version: APP_VERSION,
      }));
    } catch { /* abaikan */ }
    return { gagal: true, kode };
  }
  override render() {
    if (!this.state.gagal) {
      return <div key={this.state.coba} className="flex min-h-0 flex-1 flex-col">{this.props.children}</div>;
    }
    return (
      <div className="eq-card mt-4 p-5 text-center" role="alert">
        <h2 className="font-display text-xl font-bold">{this.props.label}</h2>
        <p className="mt-1.5 font-semibold text-[var(--dim)]">
          Layar ini gagal dibuka barusan. Progresmu aman dan tidak
          hilang. Kamu tetap bisa lanjut belajar dari langkahmu.
        </p>
        {this.state.kode && (
          <p className="mt-1.5 break-words text-[12px] font-semibold text-[var(--dim)]">
            Kode galat: {this.state.kode}
          </p>
        )}
        <button
          type="button"
          onClick={this.props.onContinue}
          className="btn3d mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-[16px] font-bold text-white"
        >
          <Play size={19} fill="currentColor" aria-hidden="true" /> Lanjut belajar
        </button>
        <button
          type="button"
          onClick={() => {
            // r88 pemulihan cache lama: render ulang sekali;
            // bila masih gagal, kemungkinan chunk lama/baru
            // tercampur di cache service worker — muat ulang
            // halaman sekali (terjaga sesi) untuk mengambil
            // berkas segar. Progres di penyimpanan tidak disentuh.
            if (this.state.coba >= 1) {
              try {
                if (!sessionStorage.getItem("eq-boundary-reload")) {
                  sessionStorage.setItem("eq-boundary-reload", "1");
                  window.location.reload();
                  return;
                }
              } catch { /* lanjut render ulang */ }
            }
            this.setState((s) => ({ gagal: false, coba: s.coba + 1, kode: "" }));
          }}
          className="mt-2.5 flex h-11 w-full items-center justify-center rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 font-display font-bold text-[var(--dim)]"
        >
          Coba buka layar ini lagi
        </button>
      </div>
    );
  }
}

function ScreenLoading() {
  return (
    <div className="eq-card p-6 text-center" role="status" aria-label="Memuat layar">
      <p className="font-display text-lg font-bold">Sebentar ya, lagi dibuka…</p>
    </div>
  );
}

// Adaptasi runtime website: atribut input yang di Muse berasal dari skema
// server ditulis langsung di sini, tampilan sama persis.
const FIELDS = { tutorChat: { message: { name: "message", maxLength: 600, required: true } } };
type TutorMessage = ApiResponse<typeof api, "getState">["messages"][number];
type Tab = "home" | "learn" | "practice" | "speaking" | "profile";

type Session = {
  key?: string;
  initialProgress?: LessonProgressSnapshot | null;
  kind: "lesson" | "practice" | "placement";
  title: string;
  exercises: Exercise[];
  lesson?: FlatLesson;
  practiceId?: string;
  loseHearts: boolean;
  /** Kata checkpoint cerita yang selesai: masuk kosakata dipelajari. */
  vocabWords?: { en: string; id: string }[];
  /** Sesi Ujian Pengulangan unit ini (hasil + pembahasan di akhir). */
  examUnitId?: string;
  /** r76: total antrean review saat blok dimulai (tampil live). */
  reviewTotal?: number;
};

type FinishInfo = {
  title: string;
  xp: number;
  coins: number;
  accuracy: number;
  correct: number;
  total: number;
  /** Soal yang dilewati (mis. mikrofon): tampil jujur, tidak dihukum. */
  skipped: number;
  /** Soal dijawab salah (percobaan pertama). */
  wrong: number;
  /** Soal bicara dilewati: belum dinilai, tanpa pujian/bintang. */
  skippedSpeaking: number;
  /** Soal bicara dijawab ketik: bintang adil, bicara belum dinilai. */
  typedSpeaking: number;
  /** Penyebut skor yang sama dengan persen tampil (satu sumber). */
  scoredTotal: number;
  stars: number;
  isLesson: boolean;
  nextTitle?: string;
  nextLessonId?: string;
  reduced?: boolean;
  newVocab: number;
  boosted: boolean;
  lessonId?: string;
  /** Unit baru saja tuntas: Ujian Pengulangan terbuka. */
  unitExam?: { unitId: string; title: string };
};

type ExamResultInfo = {
  unitId: string;
  /** Ujian Tahap (gerbang ganti tahap): nama tahap yang dibuka. */
  stageExamNext?: string;
  unitTitle: string;
  cefr: string;
  score: number;
  correct: number;
  /** Penyebut skor (soal yang dinilai). */
  total: number;
  /** Semua soal ujian termasuk yang dilewati (satu sumber angka). */
  totalSemua: number;
  passed: boolean;
  best: number;
  attempts: number;
  xp: number;
  coins: number;
  records: AnswerRecord[];
};

const UNIT_ICONS: Record<string, LucideIcon> = {
  hand: Hand, home: Home, food: UtensilsCrossed, clock: Clock, history: History,
  rocket: Rocket, map: MapIcon, star: Star, chat: MessagesSquare, heart: Heart,
  cloud: Cloud, briefcase: Briefcase, sparkles: Sparkles, book: BookOpen,
  users: Users, school: GraduationCap, coins: Coins, smile: Smile,
  music: Music, phone: Smartphone,
};

const MISC_ICONS: Record<string, LucideIcon> = {
  zap: Zap, book: BookOpen, target: Target, heart: Heart, snow: Snowflake,
  footprints: Footprints, compass: Compass, mountain: Mountain, crown: Crown,
  star: Star, gem: Gem, flame: Flame, calendar: CalendarDays, sparkles: Sparkles,
  award: Award, library: Library, chat: MessagesSquare, shop: ShoppingBag,
  lock: Lock, rotate: RotateCcw,
};

function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const Cmp = MISC_ICONS[name] ?? UNIT_ICONS[name] ?? Star;
  return <Cmp size={size} />;
}

function ProgressBar({ pct, color = "var(--accent)", height = 14 }: { pct: number; color?: string; height?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full bg-[var(--border)]" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }}
      />
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 12) * 0.14,
        dur: 2.4 + (i % 5) * 0.35,
        color: ["#58cc02", "#ffc800", "#1cb0f6", "#ff86d0", "#ff9600"][i % 5],
        size: 7 + (i % 4) * 3,
        round: i % 3 === 0,
      })),
    [],
  );
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${p.left}%`,
            top: "-4vh",
            width: p.size,
            height: p.round ? p.size : p.size * 0.45,
            background: p.color,
            borderRadius: p.round ? "50%" : 2,
            animation: `confetti-fall ${p.dur}s ease-in ${p.delay}s both`,
          }}
        />
      ))}
    </div>
  );
}

export function App({
  autoLanjut = false, initialTab,
}: {
  /** Ketukan Lanjut di shell ringan sebelum aplikasi siap:
   *  dijalankan persis begitu progres selesai dimuat. */
  autoLanjut?: boolean;
  initialTab?: ShellTab;
} = {}) {
  const queryClient = useQueryClient();
  const remote = useQuery({ queryKey: ["eq-state"], queryFn: () => api.getState({}) });
  const [state, setState] = useState<GameState>(() => defaultState());
  const [ready, setReady] = useState(false);
  // r88 P0 HP lemah: tidak ada splash pengunci. Selama progres
  // dimuat, yang tampil BerandaShell yang sama dengan shell
  // awal (snapshot streak/XP/langkah terakhir), tombol Lanjut
  // mengantre, dan kegagalan/lambat punya jalan keluar yang
  // langsung belajar. Progres tidak pernah ditimpa keadaan
  // bawaan: simpan tetap terkunci sampai ready.
  const [shellSnapshot] = useState(() => readShellSnapshot());
  const [pendingLanjut, setPendingLanjut] = useState(autoLanjut);
  const [muatLambat, setMuatLambat] = useState(false);
  const [exSiap, setExSiap] = useState(() => exercisesLoaded !== null);
  // r88 P0 Beranda parah: langkah satu pintu (termasuk antrean
  // review) dihitung SEKALI per perubahan progres dan dipakai
  // Beranda/Belajar/peta/snapshot — dulu 3-4 kali per render
  // plus timer, di HP lemah terasa sebagai lag di mana-mana.
  const langkahBerikut = useMemo(() => nextTeacherStep(state), [state]);
  const autoLanjutDone = useRef(false);
  useEffect(() => {
    if (ready) return undefined;
    const t = setTimeout(() => setMuatLambat(true), 6000);
    return () => clearTimeout(t);
  }, [ready]);
  // r78 temuan vision r77: Profil sempat terpental ke Beranda.
  // Tab terakhir disimpan per sesi browser dan dipulihkan saat
  // aplikasi dimuat ulang, jadi membuka Profil tidak kembali ke
  // Beranda hanya karena halaman/state dimuat ulang.
  const [tab, setTab] = useState<Tab>(() => {
    if (initialTab) return initialTab;
    try {
      const saved = sessionStorage.getItem("eq-tab");
      return saved === "learn" || saved === "practice"
        || saved === "speaking" || saved === "profile" || saved === "home"
        ? saved : "home";
    } catch { return "home"; }
  });
  useEffect(() => {
    try { sessionStorage.setItem("eq-tab", tab); } catch { /* abaikan */ }
    // Tab baru selalu dibuka dari kepalanya, bukan sisa guliran tab
    // sebelumnya (Profil terlihat seperti layar lain di tengah).
    window.scrollTo({ top: 0 });
  }, [tab]);
  const [translatorOpen, setTranslatorOpen] = useState(false);
  const [intro, setIntro] = useState<FlatLesson | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [finish, setFinish] = useState<FinishInfo | null>(null);
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null);
  const [examIntro, setExamIntro] = useState<string | null>(null);
  const [stageExamIntro, setStageExamIntro] = useState<string | null>(null);
  const [examResult, setExamResult] = useState<ExamResultInfo | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [verbOpen, setVerbOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [readingOpen, setReadingOpen] = useState<{ level?: "A1" | "A2" | "B1" | "B2" | "C1" } | null>(null);
  const [writingOpen, setWritingOpen] = useState<{
    level?: "A1" | "A2" | "B1" | "B2" | "C1";
    taskId?: string;
    checkpointId?: string;
  } | null>(null);
  const [listeningOpen, setListeningOpen] = useState<{ level?: "A1" | "A2" | "B1" | "B2" | "C1" } | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [teacherVideo, setTeacherVideo] = useState<{ videoId: string; checkpointId: string } | null>(null);
  const [toasts, setToasts] = useState<{ id: number; title: string; desc: string; icon: string }[]>([]);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;
  // r70 temuan vision r69: sesi yang sudah selesai tidak boleh
  // dibangkitkan lagi oleh snapshot onProgress yang terlambat
  // (layar kosong + penyelesaian terasa dibuang). Kunci sesi yang
  // baru selesai diingat; onProgress untuk kunci itu diabaikan
  // sampai sesi yang sama dibuka lagi dengan sengaja.
  const finishedSessionKeys = useRef<Set<string>>(new Set());
  const progressSaveMark = useRef("");
  const progressSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevLevel = useRef(1);
  // Cermin state terbaru yang diperbarui sinkron: mencegah klik ganda
  // (klaim quest/beli item/selesai sesi) membaca state basi.
  const stateRef = useRef<GameState>(state);
  // Antrean penyimpanan berurutan + generasi: simpan lama tidak boleh
  // menimpa yang baru, dan simpan tertunda tidak boleh membangkitkan
  // progres setelah reset.
  const saveChain = useRef<Promise<void>>(Promise.resolve());
  const saveGen = useRef(0);
  const saveRetry = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Muat progres tersimpan sekali di awal.
  useEffect(() => {
    if (ready || !remote.data) return;
    let loaded = defaultState();
    if (remote.data.state) {
      try {
        loaded = normalizeState(JSON.parse(remote.data.state) as unknown);
      } catch {
        loaded = defaultState();
      }
    }
    loaded = refreshDaily(loaded);
    prevLevel.current = levelOf(loaded.xp).level;
    stateRef.current = loaded;
    setState(loaded);
    setMessages(remote.data.messages);
    if (loaded.activeIntro && !loaded.activeSession) {
      const lesson = ALL_LESSONS.find((l) => l.id === loaded.activeIntro?.lessonId);
      if (lesson) void openIntro(lesson);
    }
    setReady(true);
    // r79 temuan vision r78: muat ulang di tengah sesi kembali ke
    // Beranda dan jawaban terakhir terasa hilang. Sesi tersimpan
    // dibuka lagi persis di soal, pilihan, ketikan, dan umpan balik
    // terakhir; keluar tetap bisa lewat tombol X.
    // r80 temuan vision r79: sesi lama tidak lagi memaksa terbuka
    // selamanya. Auto-resume hanya untuk sesi yang disentuh dalam
    // 24 jam terakhir; yang lebih lama tetap tersimpan dan lanjut
    // persis bila pelajarannya dibuka lagi dengan sengaja, tapi
    // aplikasi membuka Beranda seperti biasa.
    if (loaded.activeSession
      && Date.now() - (loaded.activeSession.updatedAt || 0) <= 24 * 3600000) {
      const saved = loaded.activeSession;
      const lesson = saved.lessonId
        ? ALL_LESSONS.find((l) => l.id === saved.lessonId)
        : undefined;
      openSession({
        kind: saved.kind === "placement" ? "placement"
          : lesson ? "lesson" : "practice",
        title: saved.title,
        exercises: saved.queue as Session["exercises"],
        lesson,
        practiceId: saved.practiceId,
        examUnitId: saved.examUnitId,
        vocabWords: saved.vocabWords,
        loseHearts: false,
      });
    }
  }, [remote.data, ready]);

  // r88: snapshot kecil untuk shell pembuka berikutnya. Ditulis
  // dari progres asli (streak/XP/langkah/jalur), jadi cold start
  // berikutnya Beranda langsung jujur tanpa mem-parse progres
  // utuh dan tanpa menunggu jaringan.
  useEffect(() => {
    if (!ready) return;
    const step = langkahBerikut;
    const core = coreProgress(state);
    writeShellSnapshot({
      streak: state.streak,
      xp: state.xp,
      stepTitle: step.title,
      coreDone: core.done,
      coreTotal: core.total,
      theme: state.theme,
    });
  }, [ready, state, langkahBerikut]);

  // r88: chunk soal + mesin sesi dimuat saat idle SESUDAH
  // Beranda siap, bukan sebelum layar pertama. Ketukan Lanjut
  // yang datang lebih dulu tetap menunggu janji yang sama.
  useEffect(() => {
    if (!ready) return undefined;
    let hidup = true;
    const idle = (fn: () => void, ms: number) => {
      const ric = (window as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
        .requestIdleCallback;
      return ric ? ric(fn, { timeout: ms }) : window.setTimeout(fn, ms);
    };
    const t1 = idle(() => {
      void loadExercises()
        .then(() => { if (hidup) setExSiap(true); })
        .catch(() => { /* ketukan sesi mencoba lagi */ });
    }, 1500);
    const t2 = idle(() => {
      void import("./LessonRunner").catch(() => { /* dimuat saat sesi dibuka */ });
    }, 4000);
    return () => {
      hidup = false;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [ready]);

  // r88: ketukan Lanjut di shell (sebelum aplikasi/progres
  // siap) dijalankan sekali persis sesudah progres termuat —
  // pemulihan kesalahan membuka pelajaran langsung, bukan
  // mengembalikan pengguna ke Beranda untuk mengetuk lagi.
  // Sesi/pengantar yang dipulihkan otomatis menang (pengguna
  // memang sedang di tengahnya), antrean dianggap terpenuhi.
  useEffect(() => {
    if (!ready || !pendingLanjut || autoLanjutDone.current) return;
    autoLanjutDone.current = true;
    setPendingLanjut(false);
    if (sessionRef.current || intro) return;
    const s = stateRef.current;
    const brandNew = !s.levelChecked && s.xp === 0
      && Object.keys(s.completed).length === 0;
    if (brandNew) {
      update((st) => ({ ...st, levelChecked: true, difficulty: 0, jumpIndex: 0 }));
      setTab("home");
      const first = ALL_LESSONS[0];
      if (first) void openIntro(first);
      return;
    }
    startTeacherStep();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, pendingLanjut, intro]);

  function enqueueSave(snapshot: GameState) {
    const gen = saveGen.current;
    const payload = JSON.stringify(snapshot);
    saveChain.current = saveChain.current.then(async () => {
      if (gen !== saveGen.current) return; // sudah direset, buang simpan lama
      try {
        await api.saveState({ state: payload });
      } catch {
        if (gen !== saveGen.current) return;
        pushToast("Gagal menyimpan", "Periksa koneksimu. Progres akan dicoba simpan lagi otomatis.", "heart");
        if (saveRetry.current) clearTimeout(saveRetry.current);
        saveRetry.current = setTimeout(() => enqueueSave(stateRef.current), 6000);
      }
    });
  }

  // Simpan progres setiap berubah (debounce, berurutan).
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => enqueueSave(stateRef.current), 1500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, ready]);

  // Segarkan hearts/streak/quest berkala & saat aplikasi kembali dibuka,
  // dan simpan segera saat aplikasi disembunyikan (HP dikunci/ditutup).
  useEffect(() => {
    if (!ready) return undefined;
    const tick = () => {
      // r87 HP lemah: jangan JSON.stringify seluruh state tiap
      // 15 detik hanya untuk tahu hari berganti. refreshDaily
      // mempertahankan referensi nested yang tidak berubah,
      // jadi perbandingan bidang ini cukup dan murah.
      const sebelum = stateRef.current;
      const refreshed = refreshDaily(sebelum);
      if (refreshed.today !== sebelum.today
        || refreshed.week !== sebelum.week
        || refreshed.hearts !== sebelum.hearts
        || refreshed.streak !== sebelum.streak
        || refreshed.freeze !== sebelum.freeze
        || refreshed.lastStudy !== sebelum.lastStudy) {
        stateRef.current = refreshed;
        setState(refreshed);
      }
    };
    // r77: periksa pergantian hari (WIB) tiap 15 detik dan saat
    // aplikasi kembali difokuskan, supaya XP/menit hari ini reset
    // tepat sesudah tengah malam walau aplikasi terbuka terus.
    const interval = setInterval(tick, 15000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        enqueueSave(stateRef.current);
      } else {
        tick();
      }
    };
    const onPageHide = () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (progressSaveTimer.current) clearTimeout(progressSaveTimer.current);
      enqueueSave(stateRef.current);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", tick);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", tick);
      window.removeEventListener("pagehide", onPageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);


  // Target harian menit: waktu belajar AKTIF dihitung jujur. Hanya saat
  // layar belajar sungguhan terbuka (pelajaran/latihan/ujian, pengantar
  // pelajaran, Bicara, Belajar Verb, Bank Kata, Video Tutorial), HP
  // menyala/terlihat, dan ada ketukan dalam 3 menit terakhir (video yang
  // sedang berputar tetap dihitung tanpa ketukan). Sekadar membuka
  // aplikasi, diam di Beranda/Profil, atau layar terkunci TIDAK dihitung.
  // Satu ketukan jam tiap 5 detik: pelajaran pendek tetap terhitung,
  // tetap ringan dan tidak lag.
  const lastInteractionRef = useRef(Date.now());
  useEffect(() => {
    const touch = () => { lastInteractionRef.current = Date.now(); };
    document.addEventListener("pointerdown", touch, { passive: true });
    document.addEventListener("keydown", touch);
    return () => {
      document.removeEventListener("pointerdown", touch);
      document.removeEventListener("keydown", touch);
    };
  }, []);
  // r83 temuan vision r82 (streak): membaca Perpustakaan/peta di tab
  // Belajar dan memilih latihan di tab Latihan dulu tidak dihitung
  // sama sekali, jadi menit/streak bisa 0 padahal belajar sungguhan.
  // Sekarang tab belajar ikut dihitung, tetap hanya selama ada
  // interaksi/suara/video (diam >60 detik tetap tidak dihitung).
  const belajarAktif = Boolean(session || intro || examIntro || verbOpen || bankOpen || videoOpen || readingOpen || writingOpen || listeningOpen || translatorOpen)
    || tab === "speaking" || tab === "learn" || tab === "practice";
  // r87 P0 HP lemah: detik belajar dulu langsung setState tiap
  // 5 detik, jadi seluruh aplikasi (termasuk peta 455 simpul)
  // dirender ulang + state disimpan berulang-ulang saat pengguna
  // hanya membaca/menggeser. Sekarang detik ditampung di ref dan
  // ditulis ke state per 30 detik, saat target tercapai, saat
  // layar disembunyikan, atau saat keluar tab belajar. Menit &
  // streak tetap jujur; yang berubah hanya frekuensi render.
  const pendingStudyRef = useRef(0);
  useEffect(() => {
    if (!ready || !belajarAktif) return undefined;
    // r75 temuan vision r74: menit diklaim 30 padahal nyata ±4 dan
    // streak ikut naik. Sekarang yang ditambah adalah waktu nyata
    // yang benar-benar lewat sejak ketukan jam terakhir (maks. 6
    // detik per ketukan), bukan +5 detik buta: interval ganda,
    // tab latar, atau jam yang melompat tidak bisa menggelembungkan
    // menit. Diam tanpa ketukan >60 detik juga tidak dihitung
    // (video berputar tetap dihitung).
    let terakhir = Date.now();
    const interval = setInterval(() => {
      const kini = Date.now();
      const lewat = Math.min(6, Math.max(0, Math.round((kini - terakhir) / 1000)));
      terakhir = kini;
      if (document.visibilityState !== "visible") return;
      // r82 temuan streak: mendengarkan bacaan/audio panjang tanpa
      // menyentuh layar >60 detik dulu berhenti dihitung, jadi
      // target menit (dan api streak) tidak tercapai padahal sedang
      // belajar sungguhan. Suara yang sedang berbunyi = belajar aktif.
      if (!videoPlaying && !isSpeechActive(kini)
        && kini - lastInteractionRef.current > 60000) return;
      if (lewat === 0) return;
      pendingStudyRef.current += lewat;
      const targetDetik = stateRef.current.dailyMinutes * 60;
      const akanTercapai = stateRef.current.today.seconds < targetDetik
        && stateRef.current.today.seconds + pendingStudyRef.current >= targetDetik;
      if (pendingStudyRef.current < 30 && !akanTercapai) return;
      const detik = pendingStudyRef.current;
      pendingStudyRef.current = 0;
      const sebelum = stateRef.current;
      update((st) => addStudySeconds(st, detik), { silentAchievements: true });
      if (sebelum.lastStudy !== todayKey() && stateRef.current.lastStudy === todayKey()) {
        pushToast(
          "Target hari ini tercapai!",
          `${stateRef.current.dailyMinutes} menit belajar sungguhan. Api streak hari ini menyala — ${stateRef.current.streak} hari.`,
          "flame",
        );
      }
    }, 5000);
    const flushPending = () => {
      if (pendingStudyRef.current <= 0) return;
      const detik = pendingStudyRef.current;
      pendingStudyRef.current = 0;
      update((st) => addStudySeconds(st, detik), { silentAchievements: true });
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") flushPending();
    };
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", flushPending);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", flushPending);
      flushPending();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, belajarAktif, videoPlaying]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    // Bar status dan navigasi HP mengikuti warna latar aplikasi,
    // bukan hijau terang terpisah (keluhan pengguna 2026-12-21:
    // "ko ga full sii ada hijau hijau di atas nya"). Tema di dalam
    // aplikasi bisa beda dari sistem, jadi theme-color diperbarui
    // dari tema yang benar-benar tampil.
    const gelapSistem = window.matchMedia("(prefers-color-scheme: dark)");
    const terapkan = () => {
      const gelap = state.theme === "dark" || (state.theme === "system" && gelapSistem.matches);
      const warna = gelap ? "#131f24" : "#f2f9ec";
      let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
        // Tema pilihan di aplikasi menang atas media sistem: tanpa ini,
        // HP terang + aplikasi gelap (atau sebaliknya) bisa menyisakan
        // bar status berwarna tema yang salah.
        m.removeAttribute("media");
        m.content = warna;
      });
      document.documentElement.style.backgroundColor = warna;
      document.documentElement.style.colorScheme = gelap ? "dark" : "light";
      if (document.body) document.body.style.backgroundColor = warna;
    };
    terapkan();
    gelapSistem.addEventListener("change", terapkan);
    return () => gelapSistem.removeEventListener("change", terapkan);
  }, [state.theme]);

  // Musik latar: browser melarang audio sebelum ketukan pertama, jadi
  // lagu mulai pada interaksi pertama pengguna, lalu mengikuti saklar
  // Musik + slider volume di header/Pengaturan. Otomatis pelan saat
  // listening, pengucapan, mikrofon, dan AI bicara (ducking di sound.ts).
  const musicStarted = useRef(false);
  useEffect(() => {
    if (!ready) return undefined;
    const startOnGesture = (e: Event) => {
      // Ketukan pertama persis pada tombol Musik untuk MEMATIKAN:
      // jangan menyalakan lagu sesaat sebelum dimatikan lagi.
      const target = e.target as HTMLElement | null;
      if (stateRef.current.music && target?.closest?.("[data-music-toggle]")) return;
      musicStarted.current = true;
      // r88 P0 INP HP lemah: decode lagu tidak boleh menahan
      // ketukan pertama (sering tombol Lanjut). Musik menyusul
      // saat idle; ketukan belajar jalan duluan.
      const mulai = () => setMusicEnabled(
        stateRef.current.music, stateRef.current.musicVolume);
      const ric = (window as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(mulai, { timeout: 1500 });
      else setTimeout(mulai, 900);
    };
    document.addEventListener("pointerdown", startOnGesture, { once: true });
    document.addEventListener("keydown", startOnGesture, { once: true });
    return () => {
      document.removeEventListener("pointerdown", startOnGesture);
      document.removeEventListener("keydown", startOnGesture);
    };
  }, [ready]);
  useEffect(() => {
    if (musicStarted.current) setMusicEnabled(state.music, state.musicVolume);
  }, [state.music, state.musicVolume]);

  // Bunyi ketuk lembut untuk semua tombol (satu pendengar terpusat, jadi
  // konsisten di semua layar termasuk pelajaran & menu Bicara):
  // - data-sound="primary" tombol utama, "select" pilihan jawaban,
  //   "none" tombol yang bunyinya sendiri yang bicara (benar/salah/selesai,
  //   klaim, beli, saklar suara) agar tidak bunyi dobel.
  // - tombol pengucapan/mikrofon tidak diberi bunyi tombol sama sekali,
  //   supaya listening tidak tertutup dan pop tidak masuk ke rekaman.
  // Anti-dobel & penahan saat TTS bicara ada di sound.ts.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest?.("button, [role='button']") as HTMLElement | null;
      if (!btn || (btn as HTMLButtonElement).disabled) return;
      const marked = btn.dataset.sound;
      if (marked === "none") return;
      if (!marked) {
        const label = `${btn.getAttribute("aria-label") ?? ""} ${btn.textContent ?? ""}`;
        if (/dengar|putar suara|mikrofon|berbicara|merekam/i.test(label)) return;
      }
      const kind: SoundKind = marked === "primary" || marked === "select" ? marked : "tap";
      playSound(kind, stateRef.current.sound);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Ganti menu / tutup layar penuh selalu mulai dari atas. Di dalam
  // iframe Muse yang bergeser bisa jadi wadah induk, bukan window,
  // jadi semua leluhur <main> digeser ke atas juga.
  useEffect(() => {
    // Peta Belajar memposisikan dirinya di titik pengguna; jangan ditimpa.
    if (tab === "learn") return undefined;
    const toTop = () => {
      window.scrollTo({ top: 0 });
      document.scrollingElement?.scrollTo({ top: 0 });
      let el: HTMLElement | null = document.querySelector("main");
      while (el) {
        el.scrollTop = 0;
        el = el.parentElement;
      }
    };
    toTop();
    const raf = requestAnimationFrame(toTop);
    return () => cancelAnimationFrame(raf);
  }, [tab, finish, verbOpen, intro]);

  function pushToast(title: string, desc: string, icon = "sparkles") {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, title, desc, icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }

  /** Terapkan perubahan state + cek achievement & naik level. Sinkron lewat
   *  stateRef agar dua klik cepat tidak membaca state basi. */
  function update(fn: (s: GameState) => GameState, opts?: { silentAchievements?: boolean }) {
    // r77: bila hari (WIB) sudah berganti sejak state terakhir,
    // reset dulu sebelum perubahan apa pun ditambahkan, jadi XP/
    // menit sesudah tengah malam masuk hari baru, bukan kemarin.
    const base = stateRef.current.today.date === todayKey()
      ? stateRef.current : refreshDaily(stateRef.current);
    let next = fn(base);
    const fresh = checkAchievements(next);
    if (fresh.length > 0) {
      next = {
        ...next,
        achievements: [...next.achievements, ...fresh.map((a) => a.id)],
      };
      if (!opts?.silentAchievements) {
        setTimeout(() => {
          for (const a of fresh) pushToast(`Pencapaian: ${a.title}`, a.desc, a.icon);
        }, 50);
      }
    }
    const lvl = levelOf(next.xp).level;
    if (lvl > prevLevel.current) {
      prevLevel.current = lvl;
      setTimeout(() => pushToast(`Naik ke Level ${lvl}!`, "Kerja bagus, teruskan petualanganmu.", "crown"), 60);
    }
    stateRef.current = next;
    setState(next);
  }

  const unlockedLessons = useMemo(() => {
    // r22: latihan hanya dari pelajaran inti yang SUDAH selesai di
    // belakang posisi. Dulu "terbuka" berarti semua node peta sampai
    // indeks posisi — puluhan pelajaran yang belum pernah diajarkan
    // ikut jadi soal Latihan Cepat.
    const pos = coursePosition(state);
    const taught = CORE_PATH.slice(pos.start, pos.coreIndex)
      .filter((l) => state.completed[l.id]);
    return taught.length > 0 ? taught : [pos.lesson];
  }, [state]);
  const allDone = ALL_LESSONS.every((l) => state.completed[l.id]);
  const lvl = levelOf(state.xp);
  const quests = dailyQuests(state);
  const weak = weakestType(state);
  const doneCount = Object.keys(state.completed).length;
  // r58: SATU angka kemajuan di semua layar = pelajaran jalur kursus
  // selesai (dasar yang sama dengan Beranda & Peta Kursus), bukan
  // persen dari 357 pelajaran Perpustakaan yang opsional.
  const coreNow = coreProgress(state);
  const progressPct = coreNow.total ? Math.round((coreNow.done / coreNow.total) * 100) : 0;

  // ---------- sesi belajar ----------
  function openSession(sess: Session) {
    const key = sess.lesson
      ? `lesson:${sess.lesson.id}`
      : sess.examUnitId
        ? `exam:${sess.examUnitId}`
        : `practice:${sess.practiceId ?? sess.title}`;
    // Dibuka lagi dengan sengaja = sesi baru/ulangan, bukan
    // snapshot terlambat; tanda selesai untuk kunci ini dibersihkan.
    finishedSessionKeys.current.delete(key);
    const saved = stateRef.current.activeSession;
    if (saved && saved.key === key && saved.queue.length > 0) {
      setSession({
        ...sess,
        key,
        title: saved.title || sess.title,
        exercises: saved.queue as Session["exercises"],
        vocabWords: saved.vocabWords?.length ? saved.vocabWords : sess.vocabWords,
        initialProgress: {
          queue: saved.queue as LessonProgressSnapshot["queue"],
          index: saved.index,
          records: saved.records as LessonProgressSnapshot["records"],
          selected: saved.selected,
          typed: saved.typed,
          built: saved.built,
          feedback: saved.feedback,
          matched: saved.matched,
          matchErrors: saved.matchErrors,
          transcript: saved.transcript,
          dibantu: saved.dibantu,
        },
      });
      return;
    }
    setSession({ ...sess, key, initialProgress: null });
  }

  // r88: sesi/pengantar menunggu chunk soal (biasanya sudah
  // termuat saat idle). Gagal muat = toast jujur + bisa ketuk
  // lagi, tidak pernah macet di tombol utama.
  async function soalSiap(): Promise<ExercisesModule | null> {
    try {
      const ex = await loadExercises();
      setExSiap(true);
      return ex;
    } catch {
      pushToast("Soal belum termuat",
        "Koneksi sedang lambat. Progresmu aman — ketuk lagi sebentar lagi.", "heart");
      return null;
    }
  }

  async function openIntro(lesson: FlatLesson) {
    const ex = await soalSiap();
    if (!ex) return;
    setIntro(lesson);
    update((st) => ({
      ...st,
      activeIntro: st.activeIntro?.lessonId === lesson.id
        ? st.activeIntro : { lessonId: lesson.id, phase: 0 },
    }), { silentAchievements: true });
  }

  async function startLesson(lesson: FlatLesson) {
    const ex = await soalSiap();
    if (!ex) return;
    // Hearts unlimited: pelajaran tidak pernah terblokir nyawa.
    setIntro(null);
    update((st) => ({ ...st, activeIntro: null }), { silentAchievements: true });
    setFinish(null);
    openSession({
      kind: "lesson",
      title: lesson.title,
      // Soal bervariasi tiap percobaan agar jawaban tidak sekadar dihafal.
      exercises: ex.lessonExercises(lesson, `-${Date.now()}`),
      lesson,
      loseHearts: false,
    });
  }

  /**
   * Ujian Pengulangan satu unit: terbuka setelah semua pelajaran unit
   * selesai, soal campuran materi unit itu, hasil + pembahasan di
   * akhir. Tidak mengunci belajar berikutnya, boleh diulang kapan saja.
   */
  async function startExam(unitId: string, skipIntro = false) {
    const status = unitExamStatuses(stateRef.current).find((u) => u.unitId === unitId);
    if (!status) return;
    if (!status.ready) {
      pushToast(
        "Ujian belum terbuka",
        `Selesaikan ${status.lessonsTotal - status.lessonsDone} pelajaran lagi di unit "${status.unitTitle}" (${status.lessonsDone}/${status.lessonsTotal}), lalu ujian pengulangannya terbuka.`,
        "lock",
      );
      return;
    }
    if (!skipIntro) {
      setExamResult(null);
      setFinish(null);
      setExamIntro(unitId);
      return;
    }
    const ex = await soalSiap();
    if (!ex) return;
    setExamIntro(null);
    setExamResult(null);
    setFinish(null);
    openSession({
      kind: "practice",
      // r56: Unit 1 ujiannya tugas baru tokoh baru yang berganti
      // tiap percobaan (nomor percobaan jadi benih tokohnya).
      title: unitId === "u1"
        ? `Ujian Akhir Unit 1: ${status.unitTitle}`
        : `Ujian Pengulangan: ${status.unitTitle}`,
      exercises: ex.unitExamSet(unitId, `-${status.record?.attempts ?? 0}`),
      practiceId: `exam-unit-${unitId}`,
      examUnitId: unitId,
      loseHearts: false,
    });
  }

  async function startPractice(id: string) {
    // Studio satu pintu (Listening/Writing/Reading) chunk-nya
    // sendiri; jangan ditahan chunk soal.
    if (id === "listening" || id === "daily-listening") { setListeningOpen({}); return; }
    if (id === "writing" || id === "daily-writing") { setWritingOpen({}); return; }
    if (id === "reading" || id === "daily-reading") { setReadingOpen({}); return; }
    const ex = await soalSiap();
    if (!ex) return;
    const current = stateRef.current;
    const done = ALL_LESSONS.filter((l) => current.completed[l.id]);
    const pool = unlockedLessons;
    // Materi yang sudah dibuka: yang selesai + pelajaran berikutnya.
    // Latihan Cepat/Tantangan Campuran mengambil dari sini (dulu hanya
    // dari yang selesai, jadi pemula 1 pelajaran soalnya itu-itu saja).
    const openedPool = unlockedLessons.length > 0 ? unlockedLessons : pool;
    const focusLesson = unlockedLessons[unlockedLessons.length - 1] ?? nextLesson(current);
    const practiceOpts = {
      lessons: openedPool,
      focusLessonId: focusLesson.id,
      weakestType: weakestType(current)?.type ?? null,
      recent: current.recentQuestions,
      difficulty: current.difficulty,
    };
    const focusWords = srsFocusWords(current, 12);
    let exercises: Exercise[] = [];
    let title = "";
    if (id === "review") {
      // SRS semua materi: yang benar pun dijadwalkan ulang, bukan hanya salah.
      // r74: sesi mengerjakan BLOK antrean (maks. 8) dari total yang
      // ditampilkan apa adanya di semua layar.
      const antrean = courseReviewQueue(stateRef.current);
      const due = antrean.block;
      if ((stateRef.current.srs ?? []).length === 0) {
        pushToast("Belum ada materi terjadwal", "Selesaikan satu pelajaran dulu. Semua materinya otomatis dijadwalkan untuk diulang besok, lalu makin jarang.", "target");
        return;
      }
      if (due.length === 0) {
        const nextDue = nextReviewDue(stateRef.current);
        const when = nextDue
          ? new Date(nextDue).toLocaleString("id-ID", { weekday: "long", hour: "2-digit", minute: "2-digit" })
          : "nanti";
        pushToast("Review belum jatuh tempo", `Semua materimu sudah diulang tepat waktu. Review berikutnya ${when}. Mengulang pada waktunya membuat ingatan lebih kuat.`, "target");
        return;
      }
      exercises = ex.reviewExercises(due);
      title = "Review Ingatan";
    } else if (id === "verb" || id.startsWith("verb-")) {
      const mode = id === "verb-dasar" ? "dasar"
        : id === "verb-bentuk" ? "bentuk"
        : id === "verb-kalimat" ? "kalimat"
        : "campuran";
      exercises = ex.verbExercises(8, mode);
      title = mode === "dasar" ? "Verb Dasar"
        : mode === "bentuk" ? "Verb 1, 2, 3"
        : mode === "kalimat" ? "Verb: Benar atau Salah?"
        : "Kuis Verb";
    } else if (id === "quick") {
      // Latihan Cepat: 6 soal fokus materi terakhir/terlemah.
      exercises = ex.practiceExercises({ ...practiceOpts, mode: "quick", count: 6 });
      title = "Latihan Cepat";
    } else if (id === "challenge" || id === "daily-challenge") {
      // Tantangan Campuran: 10 soal luas dari semua materi terbuka + verb.
      exercises = ex.practiceExercises({ ...practiceOpts, mode: "challenge", count: 10 });
      title = "Tantangan Campuran";
    } else if (id === "listening" || id === "daily-listening") {
      // r41: Listening satu pintu ke audio bertingkat A1-C1 (dengar
      // tanpa teks, jawab, dikte, baru transkrip, kata sulit masuk
      // SRS), bukan lagi 8 kalimat lepas pilih arti.
      setListeningOpen({});
      return;
    } else if (id === "speaking") {
      exercises = ex.speakingSet(pool, 6, focusWords);
      title = "Latihan Bicara";
    } else if (id === "conversation") {
      exercises = ex.conversationSet(pool, focusWords);
      title = "Simulasi Percakapan";
    } else if (id === "writing" || id === "daily-writing") {
      // r39: Writing satu pintu ke tugas menulis bebas bertingkat
      // (contoh+rumus, tulis sendiri, umpan balik, revisi), bukan
      // lagi mengetik terjemahan kalimat yang sudah ditentukan.
      setWritingOpen({});
      return;
    } else if (id === "reading" || id === "daily-reading") {
      // r38: Reading satu pintu ke bacaan bertingkat A1-C1 (kata sulit
      // diajarkan dulu, baca sambil dengar, soal, simpulkan, kata baru
      // masuk SRS), bukan lagi teks pendek 31 kata dari pelajaran.
      setReadingOpen({});
      return;
    } else if (id.startsWith("quick-")) {
      const minutes = Number(id.slice(6)) || 5;
      const count = minutes <= 5 ? 6 : minutes <= 10 ? 12 : 18;
      exercises = ex.practiceExercises({
        ...practiceOpts, mode: minutes <= 5 ? "quick" : "challenge", count,
      });
      title = `Latihan ${minutes} Menit`;
    } else if (id.startsWith("intensive-")) {
      const minutes = Number(id.slice(10)) || 30;
      const count = minutes <= 30 ? 24 : 36;
      exercises = ex.practiceExercises({ ...practiceOpts, mode: "challenge", count });
      title = `Intensive Training ${minutes} Menit`;
    } else if (id === "weakness") {
      const rec = adaptiveRecommendation(stateRef.current);
      if (rec.practiceId === "review" && courseDueSrs(stateRef.current).length > 0) {
        startPractice("review");
        return;
      }
      const skillFor: Record<string, SkillId> = {
        listening: "listening", speaking: "speaking", reading: "reading",
        conversation: "conversation", quick: "vocabulary",
      };
      const skill = skillFor[rec.practiceId] ?? "vocabulary";
      if (skill === "reading") { setReadingOpen({}); return; }
      if (skill === "listening") { setListeningOpen({}); return; }
      exercises = ex.skillSet(skill, pool, 10, focusWords);
      title = "Weakness Training";
    } else if (id.startsWith("daily-")) {
      const skill = id.slice(6) as SkillId;
      if (skill === "writing") { setWritingOpen({}); return; }
      if (skill === "listening") { setListeningOpen({}); return; }
      if (skill === "reading") { setReadingOpen({}); return; }
      exercises = ex.skillSet(skill, pool, 8, focusWords);
      title = `Daily Training: ${skill}`;
    } else if (id.startsWith("skill-")) {
      // Free practice: skill-<skill>-<CEFR>, materi level pilihan pengguna.
      const parts = id.split("-");
      const cefr = (parts[parts.length - 1] ?? "A1").toUpperCase();
      const skill = parts.slice(1, -1).join("-") as SkillId;
      if (skill === "reading") {
        setReadingOpen({ level: cefr as "A1" | "A2" | "B1" | "B2" | "C1" });
        return;
      }
      if (skill === "writing") {
        setWritingOpen({ level: cefr as "A1" | "A2" | "B1" | "B2" | "C1" });
        return;
      }
      if (skill === "listening") {
        setListeningOpen({ level: cefr as "A1" | "A2" | "B1" | "B2" | "C1" });
        return;
      }
      const levelPool = ALL_LESSONS.filter((l) => l.unit.cefr === cefr);
      exercises = ex.skillSet(skill, levelPool.length > 0 ? levelPool : pool, 8, focusWords);
      title = `Free Practice ${cefr}: ${skill}`;
    } else if (id === "vocabulary") {
      exercises = ex.vocabularySet(pool, 8);
      title = "Vocabulary Training";
    } else if (id === "grammar") {
      exercises = ex.grammarSet(pool, 8);
      title = "Grammar Training";
    } else if (id === "sentence") {
      exercises = ex.sentenceSet(pool, 8);
      title = "Sentence Construction";
    } else if (id === "translation") {
      exercises = ex.translationSet(pool, 8);
      title = "Translation Practice";
    } else if (id.startsWith("teacher-test-")) {
      const cp = TEACHER_CHECKPOINTS.find((c) => c.id === id.slice(13));
      if (!cp) return;
      if (cp.kind === "evaluasi") startCheckpoint(cp, nextLesson(current));
      else startTeacherTest(cp);
      return;
    } else if (id.startsWith("boss-")) {
      // Node puncak unit di peta sekarang Ujian Pengulangan unit itu.
      startExam(id.slice(5));
      return;
    } else if (id.startsWith("exam-unit-")) {
      startExam(id.slice(10));
      return;
    } else if (id.startsWith("exam-cefr-")) {
      const cefr = id.slice(10).toUpperCase();
      exercises = ex.cefrTestSet(cefr, unlockedLessons);
      title = `Tes Level ${cefr}`;
    } else if (id === "exam-sim") {
      // Simulasi hanya dari materi yang sudah dipelajari, bukan materi
      // yang belum pernah dibuka.
      if (done.length === 0) {
        pushToast("Belum ada materi", "Selesaikan satu pelajaran dulu, lalu simulasi ujian memakai materi yang sudah kamu pelajari.", "lock");
        return;
      }
      exercises = [
        ...ex.vocabularySet(done, 5),
        ...ex.grammarSet(done, 5),
        ...ex.listeningSet(done, 4),
        ...ex.readingSet(done).slice(0, 3),
        ...ex.translationSet(done, 3),
      ];
      title = "Simulasi Ujian";
    }
    if (exercises.length === 0) {
      pushToast("Belum terbuka", "Selesaikan pelajaran berikutnya dulu, latihan ini akan terbuka mengikuti materimu.", "lock");
      return;
    }
    // Catat soal yang baru muncul agar sesi berikutnya berganti soal,
    // bukan mengulang yang sama. Dicatat saat sesi dimulai, jadi tetap
    // berlaku walau sesi ditinggal di tengah.
    if (id === "quick" || id === "challenge" || id === "daily-challenge"
      || id.startsWith("quick-") || id.startsWith("intensive-")) {
      const keys = ex.practiceHistoryKeys(exercises);
      update((st) => ({
        ...st,
        recentQuestions: [...st.recentQuestions, ...keys].slice(-160),
      }), { silentAchievements: true });
    }
    setFinish(null);
    openSession({
      kind: "practice", title, exercises, practiceId: id, loseHearts: false,
      // r76: total antrean yang sama dengan label Latihan/Beranda,
      // ditampilkan live di sesi dan turun tiap soal selesai.
      reviewTotal: id === "review"
        ? courseReviewQueue(stateRef.current).total : undefined,
    });
  }

  /**
   * Satu pintu: tombol utama selalu menjalankan langkah guru berikutnya
   * (review jatuh tempo -> video/bicara di titiknya -> pelajaran inti).
   * Pengguna tidak pernah perlu memilih menu untuk belajar hari ini.
   */
  /**
   * Ulangan Gugus langsung dibahas per soal; Ujian Tahap memakai
   * mode ujian (tidak dibocorkan, hasil + pembahasan di akhir) dan
   * adalah gerbang ganti tahap (r51): lulus 70 membuka tahap
   * berikutnya, belum lulus dapat ulasan terarah dan boleh coba
   * lagi tanpa hukuman. Yang salah masuk SRS.
   */
  async function startTeacherTest(cp: TeacherCheckpoint) {
    if (cp.kind === "evaluasi" && !checkpointReady(stateRef.current, cp)
      && !stageExamPassed(stateRef.current, cp)) {
      pushToast(
        "Ujian Tahap belum terbuka",
        "Selesaikan semua pelajaran tahap ini dulu. Ujiannya hanya menguji materi yang sudah kamu pelajari, lalu lulus 70 membuka tahap berikutnya.",
        "lock",
      );
      return;
    }
    const ex = await soalSiap();
    if (!ex) return;
    const exercises = ex.teacherTestExercises(
      cp, new Set(Object.keys(stateRef.current.completed)));
    if (exercises.length === 0) {
      pushToast("Belum ada materi untuk diuji",
        "Selesaikan pelajarannya dulu. Ulangan hanya menguji materi yang sudah kamu selesaikan.", "lock");
      return;
    }
    setFinish(null);
    setExamResult(null);
    openSession({
      kind: "practice",
      title: cp.title,
      exercises,
      practiceId: `teacher:${cp.id}`,
      examUnitId: cp.kind === "evaluasi" ? cp.id : undefined,
      loseHearts: false,
    });
  }

  function startCheckpoint(cp: TeacherCheckpoint, lesson: FlatLesson) {
    if (cp.kind === "evaluasi") {
      // Gerbang ganti tahap selalu diawali pengantar: tahu aturan
      // mainnya sebelum soal pertama, bukan langsung diuji.
      if (!checkpointReady(stateRef.current, cp)
        && !stageExamPassed(stateRef.current, cp)) {
        startTeacherTest(cp); // menampilkan alasan belum terbuka
        return;
      }
      setFinish(null);
      setExamResult(null);
      setStageExamIntro(cp.id);
      return;
    }
    if (cp.kind === "ulangan") {
      startTeacherTest(cp);
      return;
    }
    if (cp.kind === "kata") {
      setFinish(null);
      setExamResult(null);
      // Cerita kata dimuat lazy (r40): cerita Kata Paling Sering
      // (kata yang paling sering dipakai) tidak masuk bundel
      // awal. Bila chunk gagal, sesi tetap jalan dengan kalimat
      // contoh kata, tidak pernah macet di tombol utama.
      void Promise.all([
        import("./vocabstories")
          .then(({ VOCAB_STORIES }) => ({
            story: VOCAB_STORIES[cp.id], pool: VOCAB_STORIES,
          }))
          .catch(() => undefined),
        soalSiap(),
      ]).then(([hasil, ex]) => {
          if (!ex) return;
          openSession({
            kind: "practice",
            // Judul sesi menyebut cerita yang benar-benar dikerjakan,
            // bukan pelajaran sesudah sisipan (r77).
            title: hasil?.story
              ? `${cp.title}: ${hasil.story.titleId}`
              : cp.title,
            exercises: ex.kataFrekuensiExercises(cp, hasil?.story, hasil?.pool),
            practiceId: `teacher:${cp.id}`,
            loseHearts: false,
            vocabWords: ex.kataFrekuensiWords(cp).map((w) => ({ en: w.en, id: w.id })),
          });
        });
      return;
    }
    if (cp.kind === "writing" && cp.writingId) {
      setFinish(null);
      setExamResult(null);
      setWritingOpen({ taskId: cp.writingId, checkpointId: cp.id });
      return;
    }
    if (cp.kind === "video" && cp.videoId) {
      setTeacherVideo({ videoId: cp.videoId, checkpointId: cp.id });
      setVideoOpen(true);
      return;
    }
    // r55 simpul Bicara Unit 1: contoh Qori, lalu nama/kabar/asal
    // sendiri (bukan kalimat acak pelajaran selesai).
    if (cp.id === "bicara-kenalan") {
      void soalSiap().then((ex) => {
        if (!ex) return;
        setFinish(null);
        openSession({
        kind: "practice",
        title: cp.title,
          exercises: ex.unit1SpeakingExercises(),
          practiceId: `teacher:${cp.id}`,
          loseHearts: false,
        });
      });
      return;
    }
    // Bicara: hanya kalimat pelajaran inti yang sudah selesai di
    // belakang posisi, diucapkan dari ingatan.
    const pos = coursePosition(stateRef.current);
    const doneCore = CORE_PATH.slice(pos.start, Math.max(pos.coreIndex, pos.start))
      .filter((l) => stateRef.current.completed[l.id]);
    const pool = doneCore.length > 0 ? doneCore.slice(-4) : [lesson];
    void soalSiap().then((ex) => {
      if (!ex) return;
      setFinish(null);
      openSession({
      kind: "practice",
      title: cp.title,
        exercises: ex.speakingSet(pool, 4, srsFocusWords(stateRef.current, 12)),
        practiceId: `teacher:${cp.id}`,
        loseHearts: false,
      });
    });
  }

  /**
   * Gerbang Tahap 6 (r51): sesudah jalur inti tuntas, Translator
   * Academy terbuka sesudah lulus Ujian Akhir Tahap 5. Pengguna lama
   * yang sudah memakai Translator (ada progres terjemahan) atau
   * sudah melewati gerbangnya tidak ditagih mundur.
   */
  function openTranslator() {
    const current = stateRef.current;
    const akhir = TEACHER_CHECKPOINTS.find((c) => c.id === "evaluasi-5");
    const pos = coursePosition(current);
    if (akhir && pos.finished && !stageExamPassed(current, akhir)
      && checkpointReady(current, akhir)
      && Object.keys(current.translations ?? {}).length === 0) {
      pushToast(
        "Satu gerbang lagi",
        "Lulus Ujian Akhir Tahap 5 dulu (skor 70+) untuk membuka Tahap 6 Translator. Belum lulus boleh coba lagi, tanpa hukuman.",
        "lock",
      );
      setStageExamIntro(akhir.id);
      return;
    }
    setTranslatorOpen(true);
  }

  function startTeacherStep() {
    const step = nextTeacherStep(stateRef.current);
    if (step.kind === "review") { startPractice("review"); return; }
    if (step.kind === "lesson") { openIntro(step.lesson); return; }
    startCheckpoint(step.checkpoint, step.lesson);
  }

  function startPlacement(variant?: "sedikit" | "bisa") {
    setFinish(null);
    setPlacementResult(null);
    openSession({
      kind: "placement",
      title: "Cek Level",
      exercises: placementExercises(variant),
      practiceId: "placement",
      loseHearts: false,
    });
  }

  function startScenario(scenario: SpeakingScenario) {
    setFinish(null);
    openSession({
      kind: "practice",
      title: `Bicara: ${scenario.title}`,
      exercises: scenarioExercises(scenario),
      practiceId: `scenario-${scenario.id}`,
      loseHearts: false,
    });
  }

  /** Jalankan satu langkah rencana belajar harian. */
  function runPlanStep(action: string) {
    if (action === "lesson") {
      openIntro(nextLesson(stateRef.current));
    } else if (action === "tutor") {
      update((s) => ({ ...s, tutorMode: "speaking" }));
      setTab("speaking");
    } else if (action === "review" && courseDueSrs(stateRef.current).length === 0) {
      // Tidak ada yang jatuh tempo: langkah review dianggap selesai hari ini,
      // ganti dengan latihan campuran agar tetap belajar.
      markPlanStep("review");
      startPractice("quick");
    } else {
      startPractice(action);
    }
  }

  function markPlanStep(stepId: string) {
    update((s) => {
      if (!s.plan || s.plan.date !== todayKey() || s.plan.done.includes(stepId)) return s;
      return { ...s, plan: { ...s.plan, done: [...s.plan.done, stepId] } };
    }, { silentAchievements: true });
  }

  function handleAnswer(rec: AnswerRecord) {
    const sess = sessionRef.current;
    // Tes penempatan tidak mengubah hearts, statistik, atau bank kesalahan.
    if (sess?.kind === "placement") return;
    update((s) => {
      const next: GameState = {
        ...s,
        mistakes: [...s.mistakes],
        srs: [...(s.srs ?? [])],
        weakness: { ...s.weakness },
      };
      // Soal ulangan di akhir sesi tidak mengurangi heart dan tidak
      // dihitung dua kali di statistik, tapi tetap melatih ingatan.
      if (!rec.retry) {
        next.totalAnswered = s.totalAnswered + (rec.skipped ? 0 : 1);
        next.totalCorrect = s.totalCorrect + (rec.correct ? 1 : 0);
        next.today = {
          ...s.today,
          correct: s.today.correct + (rec.correct ? 1 : 0),
          speaking: s.today.speaking + (rec.correct && rec.exercise.type === "speaking" ? 1 : 0),
        };
        if (!rec.skipped) {
          const w = next.weakness[rec.exercise.type] ?? { right: 0, wrong: 0 };
          next.weakness[rec.exercise.type] = {
            right: w.right + (rec.correct ? 1 : 0),
            wrong: w.wrong + (rec.correct ? 0 : 1),
          };
        }
      }
      const mistakePair = rec.exercise.mistakeEn && rec.exercise.mistakeId
        ? reviewPairKey(rec.exercise.mistakeEn, rec.exercise.mistakeId)
        : null;
      // r30: soal ujian yang dilewati = jujur belum ingat, jadi
      // materinya masuk bank kesalahan + jadwal pengulangan seperti
      // jawaban salah. Dulu dilewati hilang begitu saja dan skor
      // ujian bisa 100 hanya dengan melewati soal yang susah.
      // Lewati di belajar biasa (mis. mikrofon tidak ada) tetap
      // tidak dihukum.
      // r56: bicara ujian akhir Unit 1 yang dilewati = belum
      // terverifikasi, bukan gagal: tidak masuk bank kesalahan /
      // antrean ulangan sebagai materi lemah.
      const bicaraBelumTerverifikasi = Boolean(rec.skipped)
        && rec.exercise.tag === "ujian-unit1"
        && rec.exercise.type === "speaking";
      const examSkip = Boolean(sess?.examUnitId) && Boolean(rec.skipped)
        && !bicaraBelumTerverifikasi;
      if (!rec.correct && (!rec.skipped || examSkip)) {
        // Hearts unlimited: jawaban salah tidak mengurangi nyawa.
        if (rec.exercise.mistakeEn && rec.exercise.mistakeId && mistakePair) {
          // r80 temuan vision r79: salah diberi jeda 1 jam di
          // semua sesi, supaya total antrean tidak naik sesudah
          // muat ulang. Ulangan seketika tetap ada di akhir sesi.
          const dueAt = Date.now() + 3600000;
          const existing = next.mistakes.find((m) =>
            reviewPairKey(m.en, m.id) === mistakePair);
          if (existing) {
            next.mistakes = next.mistakes.map((m) =>
              m === existing
                ? { ...m, count: rec.retry ? m.count : m.count + 1, box: 0, due: dueAt }
                : m,
            );
          } else {
            next.mistakes = [
              ...next.mistakes,
              {
                key: rec.exercise.mistakeEn.toLowerCase(),
                en: rec.exercise.mistakeEn,
                id: rec.exercise.mistakeId,
                type: rec.exercise.type,
                count: 1,
                lessonId: sess?.lesson?.id ?? "",
                box: 0,
                due: dueAt,
              },
            ].slice(-60);
          }
        }
      }
      // r74 + r76: soal review yang dilewati = belum ingat/belum
      // dinilai, dijadwalkan lagi ±1 jam tanpa dicatat salah. Ia
      // keluar dari total antrean sekarang dan tidak berputar jadi
      // soal pertama blok berikutnya. r76: bicara yang dilewati
      // ikut keluar total (dulu jadwalnya tidak berubah sehingga
      // total antrean terasa diam sesudah blok dikerjakan);
      // statusnya tetap belum dinilai, bukan salah, dan bintang
      // bicara tetap terpisah.
      if (!rec.retry && rec.skipped && sess?.practiceId === "review"
        && rec.exercise.mistakeEn && rec.exercise.mistakeId) {
        next.srs = deferReviewItem(next.srs, {
          en: rec.exercise.mistakeEn, id: rec.exercise.mistakeId,
        });
        if (mistakePair) {
          next.mistakes = next.mistakes.map((m) =>
            reviewPairKey(m.en, m.id) === mistakePair
              ? { ...m, box: 0, due: Date.now() + 3600000 }
              : m);
        }
      }
      // SRS SEMUA materi: benar maupun salah masuk jadwal pengulangan
      // 8 jam, 2, 4, 7, 14, 30, lalu 90 hari. Soal ulangan akhir sesi (retry)
      // tidak mengubah jadwal, agar tidak mengarang ingatan jangka panjang.
      if (!rec.retry && (!rec.skipped || examSkip) && rec.exercise.type === "match" && rec.exercise.pairs) {
        // Soal cocokkan memuat 4 kata: semuanya masuk jadwal, bukan hanya satu.
        for (const pair of rec.exercise.pairs) {
          next.srs = recordSrsAnswer(next.srs, {
            en: pair.en,
            id: pair.id,
            type: "vocab",
            lessonId: sess?.lesson?.id ?? rec.exercise.lessonId ?? "",
          }, rec.correct, { isReview: sess?.practiceId === "review" });
        }
      } else if (!rec.retry && (!rec.skipped || examSkip) && rec.exercise.mistakeEn && rec.exercise.mistakeId) {
        next.srs = recordSrsAnswer(next.srs, {
          en: rec.exercise.mistakeEn,
          id: rec.exercise.mistakeId,
          type: rec.exercise.type,
          lessonId: sess?.lesson?.id ?? rec.exercise.lessonId ?? "",
        }, rec.correct, { isReview: sess?.practiceId === "review" });
        // Bank kesalahan lama tetap disinkronkan untuk hearts & teks lama:
        // materi yang sudah diingat benar keluar dari bank.
        // r76 akar antrean tidak turun/naik lagi: dulu butir bank
        // kesalahan berjadwal masa depan dipertahankan, lalu jatuh
        // tempo sendiri dan masuk total lagi padahal SRS-nya sudah
        // dijadwalkan jauh — total terasa diam/naik sesudah benar.
        // Benar di review = materi ini keluar dari kedua antrean.
        if (rec.correct && mistakePair) {
          next.mistakes = next.mistakes.filter(
            (m) => reviewPairKey(m.en, m.id) !== mistakePair,
          );
        }
      }
      // Kata yang berhasil dipakai di kalimat/cerita/percakapan
      // tercatat sebagai kosakata dipelajari (r40), bukan hanya
      // kosakata pelajaran. Kalimat utuh tidak ikut masuk daftar.
      if (!rec.retry && rec.correct && !rec.skipped
        && rec.exercise.mistakeEn
        && rec.exercise.mistakeEn.trim().split(/\s+/).length <= 3
        && ((rec.exercise.tag ?? "").startsWith("vocab-")
          || rec.exercise.tag === "bank")) {
        const key = rec.exercise.mistakeEn.toLowerCase();
        if (!s.vocabLearned.includes(key)) {
          next.vocabLearned = [...s.vocabLearned, key];
        }
      }
      return next;
    }, { silentAchievements: true });
  }

  function handleFinish(records: AnswerRecord[]) {
    const sess = sessionRef.current;
    if (!sess) return;
    // Konsumsi sesi segera: klik ganda tombol Selesai tidak memberi hadiah dua kali.
    sessionRef.current = null;
    if (sess.key) finishedSessionKeys.current.add(sess.key);
    const current = stateRef.current;
    if (sess.kind === "placement") {
      const result = scorePlacement(records);
      update((s) => applyDailyTarget({
        ...s,
        activeSession: null,
        placement: { level: result.level, score: result.score, date: todayKey() },
        levelChecked: true,
        // Hasil cek level menentukan susahnya soal latihan berikutnya.
        // Progres yang sudah ada tidak dihapus; titik mulai peta dipilih
        // pengguna di layar hasil.
        difficulty: cefrIndexOf(result.level),
      }));
      // r70: penyelesaian disimpan SEKETIKA, tidak menunggu
      // debounce 1,5 detik yang bisa hilang bila aplikasi ditutup.
      enqueueSave(stateRef.current);
      playSound("finish", current.sound);
      setSession(null);
      setPlacementResult(result);
      return;
    }
    // Tandai langkah rencana harian yang baru saja dikerjakan.
    if (current.plan && current.plan.date === todayKey()) {
      const stepFor: Record<string, string> = {
        review: "review", listening: "listening", speaking: "speaking", quick: "mixed",
      };
      const stepId = sess.kind === "lesson" ? "lesson" : stepFor[sess.practiceId ?? ""];
      if (stepId) markPlanStep(stepId);
    }
    // Akurasi/bintang dari percobaan pertama; soal ulangan tidak dihitung.
    // r30: khusus ujian, soal yang dilewati ikut penyebut skor —
    // dilewati artinya belum bisa, jadi melewati 11 dari 12 soal
    // tidak lagi menghasilkan skor 100. Di belajar biasa lewati
    // (mis. mikrofon tidak tersedia) tetap tidak mengurangi apa-apa.
    const scored = records.filter((r) => !r.skipped && !r.retry);
    // r56: bicara ujian akhir Unit 1 yang dilewati tidak masuk
    // penyebut skor (belum terverifikasi, bukan gagal); hasil
    // tetap tidak disebut sempurna di layar hasil.
    const examScored = records.filter((r) => !r.retry
      && !(r.skipped && r.exercise.tag === "ujian-unit1"
        && r.exercise.type === "speaking"));
    const correct = scored.filter((r) => r.correct).length;
    const semua = records.filter((r) => !r.retry);
    const skippedSpeaking = records.filter(
      (r) => r.skipped && !r.retry && r.exercise.type === "speaking").length;
    // r68: soal bicara yang dijawab ketik bintang-nya adil, tetapi
    // kemampuan bicaranya belum dinilai — hasil tidak disebut
    // Sempurna dan tidak dihitung pelajaran sempurna.
    const typedSpeaking = records.filter(
      (r) => r.typedSpeaking && !r.retry && !r.skipped).length;
    // r66 keluhan pengguna di luar rumah: soal bicara yang dilewati
    // (atau dijawab dengan Ketik kali ini) tidak menghukum bintang
    // dan skor. Kemampuan bicara dinyatakan belum dinilai terpisah;
    // bintang dari soal yang benar-benar dikerjakan, termasuk ketik.
    // r85 temuan vision r84 (ringkasan skip dinilai): soal yang
    // dilewati di belajar biasa dulu tetap masuk penyebut akurasi
    // (kecuali bicara), jadi melewati soal menurunkan nilai padahal
    // layar hasil bilang "dilewati belum dinilai". Sekarang penyebut
    // belajar biasa hanya soal yang benar-benar dijawab; ujian
    // tetap menghitung lewati sebagai belum bisa (r30).
    const total = Math.max(1, sess.examUnitId
      ? examScored.length
      : scored.length);
    const accuracy = Math.round((correct / total) * 100);
    // r75 temuan vision r74: bintang 3 penuh padahal bicara
    // dilewati dan hanya dijawab ketik. Bintang ketik dan bicara
    // sekarang pisah jujur: selama ada soal bicara yang dilewati
    // atau dijawab ketik, bintang sesi maks. 2 dan bintang ketiga
    // dinyatakan bintang bicara yang belum dinilai — bukan penuh.
    const bintangMentah = correct === 0
      ? 0
      : accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const adaDilewati = records.some((r) => r.skipped && !r.retry);
    const stars = skippedSpeaking + typedSpeaking > 0 || adaDilewati
      ? Math.min(2, bintangMentah)
      : bintangMentah;
    const lesson = sess.kind === "lesson" ? sess.lesson : undefined;
    const isLesson = Boolean(lesson);
    const firstTime = lesson ? !current.completed[lesson.id] : false;
    let xp = isLesson
        ? firstTime
          ? 20 + correct * 2
          : 10 + correct
        : 8 + correct * 2;
    // Anti-farming: mengulang sesi yang sama berkali-kali di hari yang sama
    // memberi XP makin kecil. Belajar materi baru tetap penuh.
    const repeatsToday = current.history.filter(
      (h) => h.date === todayKey() && h.title === sess.title,
    ).length;
    const reduced = !firstTime && repeatsToday >= 1;
    if (reduced) xp = Math.max(5, Math.floor(xp / (repeatsToday + 1)));
    const boosted = Boolean(isLesson && current.boost);
    // Kesulitan adaptif: bergerak langkah kecil mengikuti hasil sesi
    // Latihan Cepat/Tantangan Campuran, tidak melonjak.
    const adaptiveIds = ["quick", "challenge", "daily-challenge"];
    const isAdaptive = adaptiveIds.includes(sess.practiceId ?? "")
      || (sess.practiceId ?? "").startsWith("quick-");
    const newDifficulty = isAdaptive
      ? adjustDifficulty(current.difficulty, accuracy, scored.length)
      : current.difficulty;
    if (boosted) xp *= 2;
    let coins = isLesson ? (firstTime ? 10 + stars * 5 : 5) : 5 + stars * 2;
    if (reduced) coins = Math.max(2, Math.floor(coins / (repeatsToday + 1)));
    const sessionWords = lesson
      ? lesson.vocab
      : (sess.vocabWords ?? []);
    // Kata cerita hanya dihitung "dipelajari" bila ditulis benar dari
    // ingatan pada percobaan pertama. Yang dilewati/gagal tetap
    // diajarkan dan masuk ulangan, tetapi belum terbukti diingat.
    const provenVocab = new Set(records
      .filter((r) => !r.retry && !r.skipped && r.correct
        && r.exercise.tag === "vocab-write" && r.exercise.mistakeEn)
      .map((r) => (r.exercise.mistakeEn as string).toLowerCase()));
    const newVocab = (lesson ? sessionWords : sessionWords.filter(
      (w) => provenVocab.has(w.en.toLowerCase()))).filter(
      (w) => !current.vocabLearned.includes(w.en.toLowerCase())).length;

    update((s) => {
      let next: GameState = {
        ...s,
        activeSession: null,
        difficulty: newDifficulty,
        xp: s.xp + xp,
        coins: s.coins + coins,
        boost: boosted ? false : s.boost,
        today: {
          ...s.today,
          xp: s.today.xp + xp,
          lessons: s.today.lessons + (isLesson ? 1 : 0),
        },
        week: { ...s.week, xp: s.week.xp + xp },
        history: [
          { date: todayKey(), title: sess.title, xp, accuracy, kind: sess.kind },
          ...s.history,
        ].slice(0, 50),
        // r53: "sempurna" hanya bila tidak ada soal yang dilewati.
        // Dulu melewati 3 soal bicara tetap dihitung pelajaran
        // sempurna + pencapaian "tanpa salah" (skor 8/8 = 100%).
        perfectLessons: s.perfectLessons + (isLesson && accuracy === 100 && scored.length >= 5
          && typedSpeaking === 0
          && !records.some((r) => r.skipped && !r.retry) ? 1 : 0),
      };
      if (sess.examUnitId) {
        next = recordExamResult(next, sess.examUnitId, accuracy);
      }
      // r60 A4: satu blok ulangan selesai di posisi ini; Review
      // Ingatan berikutnya menunggu pelajaran baru selesai.
      const cpSelesai = sess.practiceId?.startsWith("teacher:")
        ? TEACHER_CHECKPOINTS.find((c) => c.id === sess.practiceId?.slice(8))
        : undefined;
      if (sess.practiceId === "review" || sess.examUnitId
        || cpSelesai?.kind === "ulangan" || cpSelesai?.kind === "evaluasi") {
        next = markReviewBlockDone(next);
      }
      if (sess.practiceId?.startsWith("teacher:")) {
        const id = sess.practiceId.slice(8);
        const cpDone = TEACHER_CHECKPOINTS.find((c) => c.id === id);
        // r51: Ujian Tahap hanya tercatat selesai bila LULUS. Belum
        // lulus gerbangnya tetap tertutup dan ujiannya jadi langkah
        // berikutnya lagi — tanpa hukuman, boleh coba lagi.
        if (cpDone?.kind !== "evaluasi" || accuracy >= EXAM_PASS_SCORE) {
          next.teacherDone = [...new Set([...(s.teacherDone ?? []), id])];
        }
        // Skor ulangan tercatat juga (evaluasi sudah lewat examUnitId),
        // supaya kemajuannya terlihat di menu Latihan, bukan hilang.
        const cp = TEACHER_CHECKPOINTS.find((c) => c.id === id);
        if (cp?.range && !sess.examUnitId) next = recordExamResult(next, id, accuracy);
      }
      if (lesson) {
        const prev = s.completed[lesson.id];
        next.completed = {
          ...s.completed,
          [lesson.id]: {
            stars: Math.max(prev?.stars ?? 0, stars),
            best: Math.max(prev?.best ?? 0, accuracy),
            times: (prev?.times ?? 0) + 1,
          },
        };
        const vocabSet = new Set(s.vocabLearned);
        for (const w of lesson.vocab) vocabSet.add(w.en.toLowerCase());
        next.vocabLearned = [...vocabSet];
      }
      if (sess.vocabWords && sess.vocabWords.length > 0) {
        const vocabSet = new Set(next.vocabLearned ?? s.vocabLearned);
        let srs = [...(next.srs ?? s.srs ?? [])];
        for (const w of sess.vocabWords) {
          if (provenVocab.has(w.en.toLowerCase())) {
            vocabSet.add(w.en.toLowerCase());
          }
          // Semua kata cerita terjadwal, juga bila soal tulisnya
          // dilewati/gagal: statusnya baru diajarkan, jatuh tempo
          // sekarang, bukan dicatat benar dan bukan naik interval.
          if (!srs.some((m) => reviewPairKey(m.en, m.id) === reviewPairKey(w.en, w.id))) {
            srs = scheduleTaughtSrs(srs, {
              en: w.en, id: w.id, type: "vocab", lessonId: "",
            });
          }
        }
        next.vocabLearned = [...vocabSet];
        next.srs = srs;
      }
      next = applyDailyTarget(next);
      return next;
    });

    // r70: penyelesaian (pelajaran/ujian/latihan) disimpan
    // SEKETIKA. Dulu hanya debounce 1,5 detik: selesai lalu
    // aplikasi ditutup/dimuat ulang = penyelesaian dibuang.
    enqueueSave(stateRef.current);
    playSound("finish", current.sound);
    if (sess.examUnitId) {
      const status = unitExamStatuses(stateRef.current)
        .find((u) => u.unitId === sess.examUnitId);
      // Skor terbaik & jumlah percobaan dihitung deterministik dari
      // catatan sebelum ujian ini, bukan membaca state sesudah update.
      const prevRecord = current.exams[sess.examUnitId];
      const record = {
        best: Math.max(prevRecord?.best ?? 0, accuracy),
        attempts: (prevRecord?.attempts ?? 0) + 1,
      };
      setSession(null);
      const cpHasil = TEACHER_CHECKPOINTS.find((c) => c.id === sess.examUnitId);
      setExamResult({
        unitId: sess.examUnitId,
        stageExamNext: cpHasil?.kind === "evaluasi"
          ? stageExamNextStage(cpHasil) : undefined,
        unitTitle: cpHasil?.title ?? status?.unitTitle ?? sess.title,
        cefr: status?.cefr ?? (cpHasil?.range ? CORE_PATH[cpHasil.range[0]]?.unit.cefr ?? "A1" : "A1"),
        score: accuracy,
        correct,
        total: examScored.length,
        totalSemua: semua.length,
        passed: accuracy >= EXAM_PASS_SCORE,
        best: record.best,
        attempts: record.attempts,
        xp,
        coins,
        records: records.filter((r) => !r.retry),
      });
      return;
    }
    if (isAdaptive && difficultyLabel(newDifficulty) !== difficultyLabel(current.difficulty)) {
      const naik = newDifficulty > current.difficulty;
      setTimeout(() => pushToast(
        naik ? "Soal berikutnya sedikit lebih menantang" : "Soal berikutnya sedikit lebih ringan",
        `Tingkat soal latihanmu sekarang sekitar ${difficultyLabel(newDifficulty)}. Menyesuaikan jawabanmu pelan-pelan.`,
        "compass",
      ), 400);
    }
    setSession(null);
    const nextL = lesson ? ALL_LESSONS[lesson.index + 1] : undefined;
    // Unit baru saja tuntas oleh pelajaran ini: ujian pengulangannya
    // terbuka. Ditawarkan di layar selesai, tidak pernah diwajibkan.
    const unitJustDone = lesson && firstTime
      ? ALL_LESSONS.filter((l) => l.unit.id === lesson.unit.id)
          .every((l) => l.id === lesson.id || current.completed[l.id])
      : false;
    setFinish({
      title: sess.title,
      xp,
      coins,
      accuracy,
      correct,
      total: semua.length,
      skipped: records.filter((r) => r.skipped && !r.retry).length,
      wrong: scored.filter((r) => !r.correct).length,
      skippedSpeaking,
      typedSpeaking,
      scoredTotal: total,
      stars,
      isLesson: Boolean(isLesson),
      nextTitle: nextL?.title,
      nextLessonId: nextL?.id,
      newVocab,
      lessonId: lesson?.id,
      boosted,
      reduced,
      unitExam: unitJustDone && lesson
        ? { unitId: lesson.unit.id, title: lesson.unit.title }
        : undefined,
    });
  }

  function buyItem(id: string): boolean {
    const item = SHOP.find((i) => i.id === id);
    if (!item) return false;
    const current = stateRef.current;
    // r77: tidak ada mata uang. Bantuan belajar ini gratis dan
    // tidak pernah menghalangi belajar.
    if (id === "boost" && current.boost) {
      pushToast("Boost sudah aktif", "Selesaikan satu pelajaran untuk memakainya.", "zap");
      return false;
    }
    if (id === "freeze" && current.freeze >= 3) {
      pushToast("Freeze sudah maksimal", "Kamu sudah punya 3 streak freeze, itu sudah cukup untuk melindungi streak-mu.", "snow");
      return false;
    }
    let bought = false;
    update((s) => {
      // Periksa ulang di dalam update: klik ganda tidak bisa mengambil dua kali.
      if (id === "boost" && s.boost) return s;
      if (id === "freeze" && s.freeze >= 3) return s;
      bought = true;
      return {
        ...s,
        shopBuys: s.shopBuys + 1,
        freeze: id === "freeze" ? s.freeze + 1 : s.freeze,
        boost: id === "boost" ? true : s.boost,
      };
    });
    if (!bought) return false;
    playSound("correct", stateRef.current.sound);
    pushToast(item.title, "Berhasil diambil, gratis.", item.icon);
    return true;
  }

  // r88 P0 HP lemah (pengguna macet di splash r87): progres
  // yang lambat/gagal dimuat tidak lagi mengunci layar.
  // Beranda shell tampil seketika dari snapshot terakhir;
  // Lanjut mengantre dan membuka pelajaran langsung begitu
  // progres tiba; gagal/lambat memberi tombol coba lagi yang
  // juga langsung belajar sesudahnya. Tidak ada yang menunggu
  // musik, font, atau service worker.
  if (!ready) {
    return (
      <BerandaShell
        snapshot={shellSnapshot}
        status={remote.isError ? "gagal" : muatLambat ? "lambat" : "memuat"}
        pendingLanjut={pendingLanjut}
        pendingTab={tab}
        onLanjut={() => setPendingLanjut(true)}
        onRetry={() => {
          setPendingLanjut(true);
          setMuatLambat(false);
          void queryClient.invalidateQueries({ queryKey: ["eq-state"] });
        }}
        onTab={(t) => setTab(t)}
      />
    );
  }

  const navItems: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: "home", label: "Beranda", icon: Home },
    { id: "learn", label: "Belajar", icon: BookOpen },
    { id: "practice", label: "Latihan", icon: Dumbbell },
    { id: "speaking", label: "Bicara", icon: Presentation },
    { id: "profile", label: "Profil", icon: User },
  ];

  // Pengguna yang benar-benar baru: sambutan layar penuh tanpa header
  // dan tanpa menu bawah. Pengguna lama berprogres tidak pernah melihatnya.
  const isBrandNew = !state.levelChecked && state.xp === 0
    && Object.keys(state.completed).length === 0;
  if (isBrandNew && !session && !placementResult && !intro) {
    return (
      <WelcomeScreen
        character={state.playerCharacter}
        onChooseCharacter={(id) => update((s) => ({ ...s, playerCharacter: id }))}
        onStartFromZero={(minutes) => {
          update((s) => ({ ...s, levelChecked: true, difficulty: 0, jumpIndex: 0, dailyMinutes: minutes }));
          setTab("home");
          openIntro(ALL_LESSONS[0] as FlatLesson);
        }}
        onCheckLevel={(variant, minutes) => {
          update((s) => ({ ...s, dailyMinutes: minutes }));
          startPlacement(variant);
        }}
      />
    );
  }

  // Beranda dikunci persis satu layar yang tersedia (header + isi +
  // menu bawah dalam satu aliran flex): tidak ada scroll halaman dan
  // tidak ada kartu yang bisa terpotong di belakang menu bawah, di HP
  // pendek sekalipun. r23: tingginya eq-satu-layar, bukan 100dvh mentah
  // — di Muse viewport dikurangi bilah atas+bawah Muse, kalau tidak
  // menu bawah terdorong keluar layar dan kepotong bilah Muse (keluhan
  // pengguna). Di website luar pengurangnya 0, tetap 100dvh normal.
  // Tab lain tetap mengalir dan bisa digeser seperti semula, dengan
  // menu bawah melayang.
  // r71 akar tab Belajar kosong kambuh: peta dulu menggeser HALAMAN
  // (window) jauh ke bawah ke simpul saat ini, jadi restorasi
  // scroll browser, wadah induk Muse, dan sesi panjang bisa
  // mendaratkan pengguna di ruang kosong tanpa kepala peta.
  // Sekarang Beranda DAN Belajar satu layar terkunci: kepala +
  // menu bawah selalu terlihat, peta menggeser wadahnya sendiri.
  const berandaSatuLayar = tab === "home" || tab === "learn";
  // r88 temuan vision (overlay inert): selama layar penuh
  // (pengantar/sesi/hasil/studio/video/toko) terbuka, latar
  // Beranda/menu tidak boleh bisa diketuk, difokus keyboard,
  // atau dibaca pembaca layar di belakangnya.
  const overlayOpen = Boolean(
    session || intro || finish || examIntro || stageExamIntro
    || examResult || placementResult || verbOpen || bankOpen
    || videoOpen || readingOpen || writingOpen || listeningOpen
    || translatorOpen || shopOpen,
  );
  return (
    <div data-soal-siap={exSiap ? "true" : undefined} className={`${berandaSatuLayar ? "eq-satu-layar flex flex-col overflow-hidden" : "eq-min-satu-layar"} bg-[var(--bg)] text-[var(--text)]`}>
      {/* Adaptasi runtime website: pengganti SafeAreaTopScrim SDK Muse. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-[var(--bg)]" />

      {/* Header status: pill berwarna ringkas + tombol Musik yang jelas.
          Statistik pasif (bukan tombol), musik bisa diketuk kapan saja. */}
      <header inert={overlayOpen} className="sticky top-0 z-30 shrink-0 border-b-2 border-[var(--border)] bg-[var(--bg)]">
        <div className="pt-safe">
          <div className="mx-auto flex w-full max-w-xl items-center gap-1.5 px-3 py-1.5 md:max-w-[680px] lg:max-w-[840px]">
            <div
              className="flex min-w-0 flex-1 items-center gap-1.5"
              aria-label={`Streak ${state.streak} hari, ${state.xp} XP level ${lvl.level}`}
            >
              <span className="flex items-center gap-1 rounded-full bg-[#fff1e0] px-2 py-0.5 font-display text-[15px] font-bold text-[#e08600]">
                <Flame size={19} fill={dailyTargetReached(state) && state.lastStudy === todayKey() ? "currentColor" : "none"} />{state.streak}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-[var(--info-bg)] px-2 py-0.5 font-display text-[15px] font-bold text-[var(--blue-dark)]">
                {state.xp}<span className="text-xs font-black">XP total</span>
              </span>
            </div>
            <button
              type="button"
              data-sound="none"
              data-music-toggle="true"
              aria-pressed={state.music}
              aria-label={state.music
                ? "Musik latar menyala. Ketuk untuk mematikan musik."
                : "Musik latar mati. Ketuk untuk menyalakan musik."}
              onClick={() => {
                const next = !state.music;
                musicStarted.current = true;
                setMusicEnabled(next, state.musicVolume);
                update((st) => ({ ...st, music: next }));
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 border-b-4 px-2.5 py-1 font-display text-sm font-bold ${
                state.music
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
              }`}
            >
              {state.music ? (
                <span className="music-bars" aria-hidden="true"><span /><span /><span /></span>
              ) : (
                <Music size={17} />
              )}
              Musik
            </button>
          </div>
        </div>
      </header>

      <CostumeContext.Provider value={(state.costume as CostumeId) ?? "penjelajah"}>
      <PlayerCharacterContext.Provider value={state.playerCharacter}>
      <main inert={overlayOpen} key={tab} className={`mx-auto w-full max-w-xl px-4 md:max-w-[680px] lg:max-w-[840px] ${tab === "home" ? "eq-home-wrap min-h-0 flex-1 overflow-y-auto overscroll-contain" : tab === "learn" ? "flex min-h-0 flex-1 flex-col" : "eq-main-bottom"}`}>
        {tab === "home" && (
          <HomeScreen
            state={state}
            step={langkahBerikut}
            allDone={allDone}
            onStartNext={startTeacherStep}
            onSetMinutes={(m) => update((st) => applyDailyTarget({ ...st, dailyMinutes: m }))}
          />
        )}
        {tab === "learn" && (
          <ScreenBoundary label="Belajar" onContinue={startTeacherStep}>
          <LearnScreen
            state={state}
            step={langkahBerikut}
            onOpenVerb={() => setVerbOpen(true)}
            onOpenBank={() => setBankOpen(true)}
            onOpenVideo={() => setVideoOpen(true)}
            onOpenLesson={(l) => {
              // Satu penjaga terakhir: pelajaran terkunci tidak bisa
              // dibuka dari peta mana pun, jadi materi yang jalan
              // selalu bintang yang terbuka di posisi pengguna.
              if (!isUnlocked(stateRef.current, l.index)) {
                pushToast("Masih terkunci",
                  `"${l.title}" terbuka sesudah "${nextLesson(stateRef.current).title}" selesai. Kamu tidak dilompatkan ke materi yang belum diajarkan.`, "lock");
                return;
              }
              openIntro(l);
            }}
            onExam={(unitId) => startExam(unitId)}
            onLocked={(msg) => pushToast("Masih terkunci", msg ?? "Selesaikan pelajaran sebelumnya dulu untuk membuka level ini.", "lock")}
            onTeacherStep={startTeacherStep}
            onCheckpoint={startCheckpoint}
            onReview={() => startPractice("review")}
            onOpenTranslator={openTranslator}
          />
          </ScreenBoundary>
        )}
        {tab === "practice" && (
          <PracticeScreen
            state={state}
            weak={weak}
            onStart={startPractice}
            onOpenBank={() => setBankOpen(true)}
            onPlacement={() => startPlacement()}
          />
        )}
        {tab === "speaking" && (
          <Suspense fallback={<ScreenLoading />}>
          <SpeakingStudio
            onOpenTranslator={openTranslator}
            state={state}
            onScenario={startScenario}
            onScenarioExercises={(title, exercises, practiceId) => {
              setFinish(null);
              openSession({ kind: "practice", title, exercises, practiceId, loseHearts: false });
            }}
            onCoachDone={() => {
              markPlanStep("speaking");
              update((s) => {
                // Reward proses belajar: evaluasi speaking selesai = +10 XP,
                // maksimal 30 XP/hari dari coach agar tidak bisa farming.
                const gain = s.today.tutorXp < 30 ? 10 : 0;
                return applyDailyTarget({
                  ...s,
                  tutorChats: s.tutorChats + 1,
                  xp: s.xp + gain,
                  today: {
                    ...s.today,
                    xp: s.today.xp + gain,
                    tutorXp: s.today.tutorXp + gain,
                    speaking: s.today.speaking + 1,
                  },
                  week: { ...s.week, xp: s.week.xp + gain },
                });
              });
            }}
            freeTalk={(
          <TutorScreen
            state={state}
            messages={messages}
            setMessages={setMessages}
            onChatted={() => {
              if (stateRef.current.tutorMode === "speaking") markPlanStep("speaking");
              update((s) => {
                // Maksimal 25 XP/hari dari tutor agar ngobrol tidak bisa
                // dipakai farming XP/quest tanpa belajar.
                const gain = s.today.tutorXp < 25 ? 5 : 0;
                return applyDailyTarget({
                  ...s,
                  tutorChats: s.tutorChats + 1,
                  xp: s.xp + gain,
                  today: { ...s.today, xp: s.today.xp + gain, tutorXp: s.today.tutorXp + gain },
                  week: { ...s.week, xp: s.week.xp + gain },
                });
              });
            }}
            onModeChange={(mode) => update((s) => ({ ...s, tutorMode: mode }))}
          />
            )}
          />
          </Suspense>
        )}
        {tab === "profile" && (
          <ProfileScreen
            state={state}
            lvl={lvl}
            doneCount={doneCount}
            progressPct={progressPct}
            onUpdate={update}
            onPlacement={() => startPlacement()}
            onOpenShop={() => setShopOpen(true)}
            onToast={(title, desc) => pushToast(title, desc, "sparkles")}
            quests={quests}
            onChoosePlan={(minutes) => update((s) => ({ ...s, plan: { date: todayKey(), minutes, done: [] } }))}
            onPlanStep={runPlanStep}
            onTogglePlanStep={(stepId) => update((s) => {
              if (!s.plan || s.plan.date !== todayKey()) return s;
              const done = s.plan.done.includes(stepId)
                ? s.plan.done.filter((d) => d !== stepId)
                : [...s.plan.done, stepId];
              return { ...s, plan: { ...s.plan, done } };
            })}
            onReset={async () => {
              // Batalkan simpan tertunda dan naikkan generasi agar simpan lama
              // yang sedang berjalan tidak membangkitkan progres setelah reset.
              if (saveTimer.current) clearTimeout(saveTimer.current);
              if (saveRetry.current) clearTimeout(saveRetry.current);
              saveGen.current += 1;
              const gen = saveGen.current;
              saveChain.current = saveChain.current.then(async () => {
                await api.resetAll({});
              });
              await saveChain.current;
              if (gen !== saveGen.current) return;
              prevLevel.current = 1;
              const fresh = refreshDaily(defaultState());
              stateRef.current = fresh;
              setState(fresh);
              setMessages([]);
              setTab("home");
              pushToast("Progres direset", "Kamu mulai lagi dari nol. Semangat!", "rotate");
            }}
          />
        )}
      </main>

      {/* Navigasi bawah */}
      <nav inert={overlayOpen} className={`${berandaSatuLayar ? "shrink-0" : "fixed inset-x-0 bottom-0"} z-30 border-t-2 border-[var(--border)] bg-[var(--surface)] shadow-[0_-4px_18px_rgba(70,163,2,0.10)]`} aria-label="Menu utama">
        {/* r23: di Muse menu diangkat dari bilah bawah Muse (dalam
            aliran Beranda root Muse sudah mengangkatnya, tinggal napas
            ekstra; menu melayang tab lain diangkat penuh). Di website
            kedua kelas ini hanya safe-area perangkat, tetap normal. */}
        <div className={berandaSatuLayar ? "eq-flow-bottom-pad" : "eq-bottom-pad"}>
          <div className="mx-auto grid w-full max-w-xl grid-cols-5">
            {navItems.map((item) => {
              const active = tab === item.id;
              const NavIcon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => { stopSpeaking(); setTab(item.id); }}
                  className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 font-display text-[11px] font-bold leading-none ${
                    active ? "text-[var(--accent-dark)]" : "text-[var(--dim)]"
                  }`}
                >
                  <span className={`flex h-8 w-12 items-center justify-center rounded-2xl border-2 transition ${active ? "anim-pop border-[var(--accent)] bg-[var(--good-bg)]" : "border-transparent"}`}>
                    <NavIcon size={24} strokeWidth={active ? 2.6 : 2.2} />
                  </span>
                  <span className="max-w-full whitespace-nowrap text-[10px]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Pengantar pelajaran */}
      {intro && !session && (
        <Suspense fallback={<ScreenLoading />}>
        <LessonIntro
          ex={exercisesLoaded as ExercisesModule}
          lesson={intro}
          done={Boolean(state.completed[intro.id])}
          boost={state.boost}
          initialPhase={state.activeIntro?.lessonId === intro.id
            ? state.activeIntro.phase : 0}
          onPhase={(phase) => update((st) => ({
            ...st, activeIntro: { lessonId: intro.id, phase },
          }), { silentAchievements: true })}
          onClose={() => {
            setIntro(null);
            update((st) => ({ ...st, activeIntro: null }),
              { silentAchievements: true });
          }}
          onStart={() => startLesson(intro)}
        />
        </Suspense>
      )}

      {/* Sesi latihan */}
      {session && (
        <Suspense fallback={<ScreenLoading />}>
        <LessonRunner
          title={session.title}
          exercises={session.exercises}
          initialProgress={session.initialProgress}
          onProgress={(snap) => {
            const key = session.key;
            if (!key) return;
            // r70: snapshot terlambat dari sesi yang sudah selesai
            // tidak membangkitkan activeSession-nya lagi.
            if (finishedSessionKeys.current.has(key)) return;
            update((st) => ({
              ...st,
              activeSession: {
                key,
                title: session.title,
                kind: session.kind,
                practiceId: session.practiceId,
                lessonId: session.lesson?.id,
                examUnitId: session.examUnitId,
                vocabWords: session.vocabWords,
                queue: snap.queue,
                index: snap.index,
                records: snap.records,
                selected: snap.selected,
                typed: snap.typed,
                built: snap.built,
                feedback: snap.feedback,
                matched: snap.matched,
                matchErrors: snap.matchErrors,
                transcript: snap.transcript,
                dibantu: snap.dibantu,
                updatedAt: Date.now(),
              },
            }), { silentAchievements: true });
            // r79 temuan vision r78: jawaban yang baru dipilih/
            // diketik belum tersimpan bila muat ulang sebelum soal
            // berpindah. Pilihan, susunan, pasangan, dan umpan
            // balik disimpan seketika; ketikan/transkrip disimpan
            // dengan jeda 250 ms supaya HP tidak berat, dan
            // pagehide tetap mengosongkan antrean simpan.
            const mark = [
              key, snap.index, snap.records.length, snap.queue.length,
              snap.selected, snap.built.join(","), snap.matched.join(","),
              snap.matchErrors, snap.dibantu ? 1 : 0,
              snap.feedback ? JSON.stringify(snap.feedback) : "",
            ].join(":");
            if (mark !== progressSaveMark.current) {
              progressSaveMark.current = mark;
              if (progressSaveTimer.current) {
                clearTimeout(progressSaveTimer.current);
                progressSaveTimer.current = null;
              }
              enqueueSave(stateRef.current);
            } else if (snap.typed || snap.transcript) {
              if (progressSaveTimer.current) {
                clearTimeout(progressSaveTimer.current);
              }
              progressSaveTimer.current = setTimeout(() => {
                progressSaveTimer.current = null;
                enqueueSave(stateRef.current);
              }, 250);
            }
          }}
          sound={state.sound}
          speakingMode={state.speakingMode}
          exam={Boolean(session.examUnitId)}
          materiBaru={session.kind === "lesson"
            || (session.practiceId ?? "").startsWith("teacher:kata-")}
          noRetry={session.kind === "placement" || Boolean(session.examUnitId)}
          reviewBlock={session.practiceId === "review"}
          reviewTotal={session.reviewTotal}
          onAnswer={handleAnswer}
          onFinish={handleFinish}
          onQuit={() => {
            // r80 temuan vision r79: Keluar dulu hanya menutup
            // layar, snapshot sesi tetap tersimpan dan muat ulang
            // membuka lagi sesi lama itu selamanya. Keluar yang
            // disengaja sekarang menutup sesi sungguhan: snapshot
            // dihapus, snapshot terlambat diblokir, dan hapusnya
            // disimpan seketika. Jawaban yang sudah tercatat
            // (SRS/bank kesalahan) tetap tersimpan. Muat ulang di
            // tengah sesi TANPA Keluar tetap resume persis (r79).
            if (session.key) finishedSessionKeys.current.add(session.key);
            sessionRef.current = null;
            setSession(null);
            update((st) => ({ ...st, activeSession: null }),
              { silentAchievements: true });
            enqueueSave(stateRef.current);
          }}
          musicOn={state.music}
          onToggleMusic={() => {
            const next = !state.music;
            musicStarted.current = true;
            setMusicEnabled(next, state.musicVolume);
            update((st) => ({ ...st, music: next }));
          }}
        />
        </Suspense>
      )}

      {/* Layar selesai */}
      {finish && !session && (
        <FinishScreen
          info={finish}
          nextStepTitle={langkahBerikut.title}
          onClose={() => { setFinish(null); setTab("home"); }}
          onNext={() => {
            setFinish(null);
            startTeacherStep();
          }}
          onPractice={() => {
            setFinish(null);
            setTab("practice");
          }}
          onExam={(unitId) => {
            setFinish(null);
            startExam(unitId);
          }}
          onBackup={() => {
            const payload = JSON.stringify(makeProgressExport(stateRef.current), null, 2);
            const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `progres-belajar-bahasa-inggris-${todayKey()}.json`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            pushToast("Cadangan progres diunduh", "Simpan file-nya baik-baik. Nanti bisa dimuat lagi di Profil → Pengaturan.", "sparkles");
          }}
        />
      )}

      {/* Pengantar Ujian Pengulangan */}
      {examIntro && !session && (
        <ExamIntro
          status={unitExamStatuses(state).find((u) => u.unitId === examIntro)}
          onClose={() => setExamIntro(null)}
          onStart={() => startExam(examIntro, true)}
        />
      )}

      {/* Pengantar Ujian Tahap (gerbang ganti tahap) */}
      {stageExamIntro && !session && (
        <StageExamIntro
          cp={TEACHER_CHECKPOINTS.find((c) => c.id === stageExamIntro)}
          record={state.exams[stageExamIntro]}
          onClose={() => setStageExamIntro(null)}
          onStart={() => {
            const cp = TEACHER_CHECKPOINTS.find((c) => c.id === stageExamIntro);
            setStageExamIntro(null);
            if (cp) startTeacherTest(cp);
          }}
        />
      )}

      {/* Hasil + pembahasan ujian */}
      {examResult && !session && (
        <ExamResultScreen
          info={examResult}
          onClose={() => { setExamResult(null); setTab("home"); }}
          onNext={() => {
            setExamResult(null);
            startTeacherStep();
          }}
          onRetry={() => {
            const cp = TEACHER_CHECKPOINTS.find((c) => c.id === examResult.unitId);
            if (cp) startTeacherTest(cp);
            else startExam(examResult.unitId, true);
          }}
          onRepeatLesson={() => {
            const cp = TEACHER_CHECKPOINTS.find((c) => c.id === examResult.unitId);
            // Ulasan terarah: mulai dari pelajaran soal yang salah,
            // bukan mengulang tahap dari pelajaran pertama.
            const wrongLessonId = examResult.records
              .find((r) => !r.correct && r.exercise.lessonId)?.exercise.lessonId;
            const first = (wrongLessonId
              ? CORE_PATH.find((l) => l.id === wrongLessonId)
              : undefined) ?? (cp?.range
              ? CORE_PATH[cp.range[0]]
              : ALL_LESSONS.find((l) => l.unit.id === examResult.unitId));
            setExamResult(null);
            if (first) openIntro(first);
          }}
          onReview={() => {
            setExamResult(null);
            startPractice("review");
          }}
        />
      )}

      {/* Hasil tes penempatan */}
      {placementResult && !session && (
        <PlacementResultScreen
          result={placementResult}
          hasProgress={state.xp > 0 || Object.keys(state.completed).length > 0}
          canSkip={placementResult.level !== "A1"
            && firstLessonIndexOfLevel(placementResult.level) > state.jumpIndex}
          initialName={state.name}
          onStartFromLevel={(name) => {
            const jump = firstLessonIndexOfLevel(placementResult.level);
            update((s) => ({
              ...s,
              name: name || s.name,
              jumpIndex: Math.max(s.jumpIndex, jump),
            }));
            setPlacementResult(null);
            setTab("learn");
            pushToast(
              `Mulai dari ${placementResult.level}`,
              "Pelajaran di bawahnya terbuka untuk diulang, tidak ditandai selesai.",
              "compass",
            );
          }}
          onStartFromScratch={(name) => {
            if (name) update((s) => ({ ...s, name }));
            setPlacementResult(null);
            setTab("home");
          }}
        />
      )}

      {/* Belajar Verb */}
      {verbOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
        <VerbLab
          onClose={() => setVerbOpen(false)}
          onPlay={(mode) => {
            setVerbOpen(false);
            startPractice(mode === "campuran" ? "verb" : `verb-${mode}`);
          }}
        />
        </Suspense>
      )}

      {/* Bank Kata */}
      {bankOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <WordBank
            initialLevel={difficultyLabel(state.difficulty) as BankLevel}
            onClose={() => setBankOpen(false)}
            onWordUsed={(word) => {
              update((st) => {
                const vocab = new Set(st.vocabLearned);
                vocab.add(word.en.toLowerCase());
                return {
                  ...st,
                  vocabLearned: [...vocab],
                  srs: recordSrsAnswer([...(st.srs ?? [])], {
                    en: word.en, id: word.id, type: "vocab", lessonId: "",
                  }, true),
                };
              }, { silentAchievements: true });
            }}
          />
        </Suspense>
      )}

      {/* Video Tutorial: video kreator sungguhan, diputar di dalam
          aplikasi lewat embed resmi YouTube, sama seperti Belajar
          Psikologi. Progres tidak disentuh; latihan sesudah nonton
          membuka latihan asli yang sudah ada. */}
      {videoOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <VideoTutorial
            onClose={() => { setVideoOpen(false); setTeacherVideo(null); }}
            onPraktik={(id) => {
              setVideoOpen(false);
              startPractice(id);
            }}
            musicOn={state.music}
            musicVolume={state.musicVolume}
            onPlayingChange={setVideoPlaying}
            focusVideoId={teacherVideo?.videoId}
            initialLevel={nextLesson(state).unit.cefr}
            onTeacherDone={teacherVideo ? (mode) => {
              const id = teacherVideo.checkpointId;
              setTeacherVideo(null);
              setVideoOpen(false);
              // r63 jalan jujur: belum ditonton dicatat dilewati
              // (bukan selesai, tidak menghalangi), lewati menirukan
              // sesudah ditonton tetap selesai tanpa pura-pura meniru.
              if (mode === "belum-ditonton") {
                update((st) => ({
                  ...st,
                  teacherSkipped: [...new Set([...(st.teacherSkipped ?? []), id])],
                }));
                pushToast("Ditandai belum dinilai",
                  "Video ini belum ditonton dan belum dikuasai. Simpulnya tetap terbuka di Peta Kursus untuk ditonton kapan saja; belajar berikutnya jalan terus.", "target");
                startTeacherStep();
                return;
              }
              // r55 simpul Dengar Unit 1 membuka isi dengar: video
              // penutur asli dilanjutkan dengar perkenalan Emma dan
              // pilih nama/kabar/tempat tinggalnya. Simpul tercatat
              // selesai sesudah sesi dengar itu, bukan antrean ulangan.
              if (id === "video-bbc-kenalan") {
                void soalSiap().then((ex) => {
                  if (!ex) return;
                  setFinish(null);
                  openSession({
                    kind: "practice",
                    title: "Dengar penutur asli berkenalan",
                    exercises: ex.unit1ListeningExercises(),
                    practiceId: `teacher:${id}`,
                    loseHearts: false,
                  });
                });
                return;
              }
              update((st) => ({ ...st, teacherDone: [...new Set([...(st.teacherDone ?? []), id])] }));
              startTeacherStep();
            } : undefined}
          />
        </Suspense>
      )}

      {/* Reading Corner: bacaan bertingkat A1-C1 (r38) */}
      {readingOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <ReadingCorner
            state={state}
            initialLevel={readingOpen.level}
            onClose={() => setReadingOpen(null)}
            onWordsTaught={(reading) => {
              // Kata sulit yang baru diajarkan masuk SRS (Review
              // Ingatan) + kosakata. Yang sudah terjadwal tidak
              // diganggu jadwalnya.
              update((st) => {
                let srs = [...(st.srs ?? [])];
                const vocab = new Set(st.vocabLearned);
                for (const g of reading.gloss) {
                  vocab.add(g.en.toLowerCase());
                  if (!srs.some((m) => reviewPairKey(m.en, m.id) === reviewPairKey(g.en, g.id))) {
                    srs = recordSrsAnswer(srs, {
                      en: g.en, id: g.id, type: "vocab", lessonId: "",
                    }, true);
                  }
                }
                return { ...st, srs, vocabLearned: [...vocab] };
              }, { silentAchievements: true });
            }}
            onFinish={(reading, correct, total) => {
              const firstTime = !stateRef.current.readings?.[reading.id];
              const xp = firstTime ? 20 + correct * 4 : 8 + correct * 2;
              const coins = 5 + correct * 2;
              const score = Math.round((correct / Math.max(1, total)) * 100);
              update((st) => {
                const prev = st.readings?.[reading.id];
                const w = st.weakness.reading ?? { right: 0, wrong: 0 };
                return applyDailyTarget({
                  ...st,
                  xp: st.xp + xp,
                  coins: st.coins + coins,
                  totalAnswered: st.totalAnswered + total,
                  totalCorrect: st.totalCorrect + correct,
                  weakness: {
                    ...st.weakness,
                    reading: {
                      right: w.right + correct,
                      wrong: w.wrong + (total - correct),
                    },
                  },
                  readings: {
                    ...(st.readings ?? {}),
                    [reading.id]: {
                      best: Math.max(prev?.best ?? 0, score),
                      times: (prev?.times ?? 0) + 1,
                    },
                  },
                  today: { ...st.today, xp: st.today.xp + xp },
                  week: { ...st.week, xp: st.week.xp + xp },
                  history: [
                    { date: todayKey(), title: `Reading: ${reading.title}`, xp, accuracy: score, kind: "practice" },
                    ...st.history,
                  ].slice(0, 50),
                });
              });
              playSound("finish", stateRef.current.sound);
              return xp;
            }}
          />
        </Suspense>
      )}

      {/* Writing Studio: menulis bebas bertingkat A1-C1 (r39) */}
      {writingOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <WritingStudio
            state={state}
            initialLevel={writingOpen.level}
            initialTaskId={writingOpen.taskId}
            checkpointId={writingOpen.checkpointId}
            onClose={() => setWritingOpen(null)}
            onDraft={(task, text) => {
              update((st) => {
                const prev = st.writings?.[task.id];
                if ((prev?.draft ?? "") === text) return st;
                return {
                  ...st,
                  writings: {
                    ...(st.writings ?? {}),
                    [task.id]: {
                      best: prev?.best ?? 0,
                      last: prev?.last ?? 0,
                      times: prev?.times ?? 0,
                      draft: text.slice(0, 2600),
                      lastAt: prev?.lastAt ?? "",
                    },
                  },
                };
              }, { silentAchievements: true });
            }}
            onFinish={({ task, text, finalScore, checkpointId, reviewItems }) => {
              const firstTime = !(stateRef.current.writings?.[task.id]?.times);
              const levelIdx = ["A1", "A2", "B1", "B2", "C1"].indexOf(task.level);
              const xp = firstTime
                ? 18 + levelIdx * 4 + Math.round(finalScore / 5)
                : 8 + Math.round(finalScore / 10);
              const coins = 5 + Math.round(finalScore / 10);
              update((st) => {
                const prev = st.writings?.[task.id];
                const w = st.weakness.writing ?? { right: 0, wrong: 0 };
                let srs = [...(st.srs ?? [])];
                for (const item of reviewItems) {
                  srs = recordSrsAnswer(srs, {
                    en: item.en, id: item.id, type: "typing", lessonId: "",
                  }, item.correct);
                }
                const gateIds = TEACHER_CHECKPOINTS
                  .filter((c) => c.writingId === task.id)
                  .map((c) => c.id);
                return applyDailyTarget({
                  ...st,
                  xp: st.xp + xp,
                  coins: st.coins + coins,
                  totalAnswered: st.totalAnswered + 1,
                  totalCorrect: st.totalCorrect + (finalScore >= 70 ? 1 : 0),
                  weakness: {
                    ...st.weakness,
                    writing: {
                      right: w.right + (finalScore >= 70 ? 1 : 0),
                      wrong: w.wrong + (finalScore >= 70 ? 0 : 1),
                    },
                  },
                  writings: {
                    ...(st.writings ?? {}),
                    [task.id]: {
                      best: Math.max(prev?.best ?? 0, finalScore),
                      last: finalScore,
                      times: (prev?.times ?? 0) + 1,
                      draft: text.slice(0, 2600),
                      lastAt: todayKey(),
                    },
                  },
                  teacherDone: [...new Set([
                    ...(st.teacherDone ?? []),
                    ...(checkpointId ? [checkpointId] : []),
                    ...gateIds,
                  ])],
                  srs,
                  today: { ...st.today, xp: st.today.xp + xp },
                  week: { ...st.week, xp: st.week.xp + xp },
                  history: [
                    { date: todayKey(), title: `Writing: ${task.titleId}`, xp, accuracy: finalScore, kind: "practice" },
                    ...st.history,
                  ].slice(0, 50),
                });
              });
              // r70: penyelesaian menulis disimpan seketika.
              enqueueSave(stateRef.current);
              playSound("finish", stateRef.current.sound);
              return { xp, reviewCount: reviewItems.length };
            }}
            onNextStep={writingOpen.checkpointId ? () => {
              setWritingOpen(null);
              startTeacherStep();
            } : undefined}
          />
        </Suspense>
      )}

      {/* Listening Studio: audio bertingkat A1-C1 (r41) */}
      {listeningOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <ListeningStudio
            state={state}
            initialLevel={listeningOpen.level}
            onClose={() => setListeningOpen(null)}
            onWordsTaught={(item) => {
              // Kata sulit yang baru diajarkan di transkrip masuk SRS
              // sebagai materi diajarkan (belum terbukti diingat):
              // jatuh tempo sekarang, tanpa dicatat benar. Yang sudah
              // terjadwal tidak diganggu jadwalnya.
              update((st) => {
                let srs = [...(st.srs ?? [])];
                for (const g of item.gloss) {
                  srs = scheduleTaughtSrs(srs, {
                    en: g.en, id: g.id, type: "vocab", lessonId: "",
                  });
                }
                return { ...st, srs };
              }, { silentAchievements: true });
            }}
            onHardWord={(_item, gloss) => {
              // Kata yang ditandai belum tertangkap dicatat salah:
              // kembali kotak 0 dan jatuh tempo sekarang.
              update((st) => ({
                ...st,
                srs: recordSrsAnswer([...(st.srs ?? [])], {
                  en: gloss.en, id: gloss.id, type: "vocab", lessonId: "",
                }, false),
              }), { silentAchievements: true });
            }}
            onFinish={(item, correct, total) => {
              const firstTime = !stateRef.current.listenings?.[item.id];
              const xp = firstTime ? 20 + correct * 4 : 8 + correct * 2;
              const coins = 5 + correct * 2;
              const score = Math.round((correct / Math.max(1, total)) * 100);
              update((st) => {
                const prev = st.listenings?.[item.id];
                const w = st.weakness.listening ?? { right: 0, wrong: 0 };
                return applyDailyTarget({
                  ...st,
                  xp: st.xp + xp,
                  coins: st.coins + coins,
                  totalAnswered: st.totalAnswered + total,
                  totalCorrect: st.totalCorrect + correct,
                  weakness: {
                    ...st.weakness,
                    listening: {
                      right: w.right + correct,
                      wrong: w.wrong + (total - correct),
                    },
                  },
                  listenings: {
                    ...(st.listenings ?? {}),
                    [item.id]: {
                      best: Math.max(prev?.best ?? 0, score),
                      times: (prev?.times ?? 0) + 1,
                    },
                  },
                  today: { ...st.today, xp: st.today.xp + xp },
                  week: { ...st.week, xp: st.week.xp + xp },
                  history: [
                    { date: todayKey(), title: `Listening: ${item.title}`, xp, accuracy: score, kind: "practice" },
                    ...st.history,
                  ].slice(0, 50),
                });
              });
              playSound("finish", stateRef.current.sound);
              return xp;
            }}
          />
        </Suspense>
      )}

      {/* Translator Academy: terjemahan bertingkat 6 tahap (r42) */}
      {translatorOpen && !session && (
        <Suspense fallback={<ScreenLoading />}>
          <TranslatorStudio
            state={state}
            onClose={() => setTranslatorOpen(false)}
            onDraft={(task, text) => {
              update((st) => {
                const prev = st.translations?.[task.id];
                if ((prev?.draft ?? "") === text) return st;
                return {
                  ...st,
                  translations: {
                    ...(st.translations ?? {}),
                    [task.id]: {
                      best: prev?.best ?? 0,
                      last: prev?.last ?? 0,
                      times: prev?.times ?? 0,
                      draft: text.slice(0, 2600),
                      lastAt: prev?.lastAt ?? "",
                    },
                  },
                };
              }, { silentAchievements: true });
            }}
            onFinish={({ task, text, finalScore, reviewItems }) => {
              const firstTime = !(stateRef.current.translations?.[task.id]?.times);
              const xp = firstTime
                ? 16 + task.stage * 3 + Math.round(finalScore / 5)
                : 8 + Math.round(finalScore / 10);
              const coins = 5 + Math.round(finalScore / 10);
              update((st) => {
                const prev = st.translations?.[task.id];
                const w = st.weakness.translation ?? { right: 0, wrong: 0 };
                let srs = [...(st.srs ?? [])];
                for (const item of reviewItems) {
                  srs = recordSrsAnswer(srs, {
                    en: item.en, id: item.id, type: "typing", lessonId: "",
                  }, item.correct);
                }
                return applyDailyTarget({
                  ...st,
                  xp: st.xp + xp,
                  coins: st.coins + coins,
                  totalAnswered: st.totalAnswered + 1,
                  totalCorrect: st.totalCorrect + (finalScore >= 70 ? 1 : 0),
                  weakness: {
                    ...st.weakness,
                    translation: {
                      right: w.right + (finalScore >= 70 ? 1 : 0),
                      wrong: w.wrong + (finalScore >= 70 ? 0 : 1),
                    },
                  },
                  translations: {
                    ...(st.translations ?? {}),
                    [task.id]: {
                      best: Math.max(prev?.best ?? 0, finalScore),
                      last: finalScore,
                      times: (prev?.times ?? 0) + 1,
                      draft: text.slice(0, 2600),
                      lastAt: todayKey(),
                    },
                  },
                  srs,
                  today: { ...st.today, xp: st.today.xp + xp },
                  week: { ...st.week, xp: st.week.xp + xp },
                  history: [
                    { date: todayKey(), title: `Translator: ${task.titleId}`, xp, accuracy: finalScore, kind: "practice" },
                    ...st.history,
                  ].slice(0, 50),
                });
              });
              enqueueSave(stateRef.current);
              playSound("finish", stateRef.current.sound);
              return { xp, reviewCount: reviewItems.length };
            }}
          />
        </Suspense>
      )}

      {/* Bantuan Belajar Bu Sari */}
      {shopOpen && (
        <ShopSheet
          state={state}
          onClose={() => setShopOpen(false)}
          onBuy={buyItem}
        />
      )}

      {/* Toast pencapaian */}
      <div className="pointer-events-none fixed inset-x-0 z-[70] flex flex-col items-center gap-2 px-4" style={{ bottom: "calc(5.5rem + var(--eq-bottom-clearance))" }}>
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="anim-pop pointer-events-none flex w-full max-w-sm items-center gap-3 rounded-2xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3 shadow-lg"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-[#5c4300]">
              <Icon name={t.icon} size={22} />
            </span>
            <span className="min-w-0">
              <span className="block font-display font-bold leading-tight">{t.title}</span>
              <span className="block text-sm font-semibold text-[var(--dim)]">{t.desc}</span>
            </span>
          </div>
        ))}
      </div>
      </PlayerCharacterContext.Provider>
      </CostumeContext.Provider>
    </div>
  );
}

// ============================ PILIH KARAKTER KAMU ============================
// Dua kartu besar cowok/cewek, satu gaya gambar. Dipakai di sambutan
// pengguna baru dan di Profil/Pengaturan untuk mengganti kapan saja.
// Pilihan tersimpan bersama progres dan tampil di semua layar belajar,
// percakapan dua avatar, hasil, dan Profil.

function PlayerCharacterPicker({
  value, onChange, size = 84,
}: {
  value: PlayerCharacterId;
  onChange: (id: PlayerCharacterId) => void;
  size?: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Pilih karakter Kamu">
      {PLAYER_CHARACTERS.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Pilih karakter Kamu ${c.label}: ${c.desc}`}
            onClick={() => onChange(c.id)}
            className={`flex flex-col items-center rounded-3xl border-2 border-b-4 px-3 py-3 ${
              active
                ? "border-[var(--accent-dark)] bg-[var(--good-bg)]"
                : "border-[var(--border)] bg-[var(--surface)]"
            }`}
          >
            <PlayerAvatar character={c.id} size={size} />
            <span className="mt-1 font-display text-lg font-bold leading-tight">
              Kamu {c.label}
            </span>
            <span className="text-center text-xs font-semibold leading-tight text-[var(--dim)]">
              {c.desc}
            </span>
            <span
              className={`mt-2 flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-black ${
                active ? "bg-[var(--accent)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {active ? <><Check size={13} strokeWidth={3.5} /> Dipilih</> : "Ketuk untuk pilih"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ============================ SAMBUTAN PENGGUNA BARU ============================
// Layar penuh tanpa header dan tanpa menu bawah: pilih karakter Kamu,
// satu pertanyaan (bahasa Inggrismu sudah sampai mana?), satu tombol utama.

function WelcomeScreen({
  character, onChooseCharacter, onStartFromZero, onCheckLevel,
}: {
  character: PlayerCharacterId;
  onChooseCharacter: (id: PlayerCharacterId) => void;
  onStartFromZero: (minutes: number) => void;
  onCheckLevel: (variant: "sedikit" | "bisa", minutes: number) => void;
}) {
  const [choice, setChoice] = useState<"nol" | "sedikit" | "bisa">("nol");
  // r58: pengguna baru memilih target awal, bawaan 10 menit.
  const [minutes, setMinutes] = useState(10);
  // Dua langkah pendek, masing-masing satu layar satu tombol utama:
  // 1) pilih karakter Kamu, 2) bahasa Inggrismu sudah sampai mana.
  const [step, setStep] = useState<1 | 2>(1);
  const options = [
    { id: "nol" as const, label: "Aku mulai dari nol", desc: "Belum bisa bahasa Inggris sama sekali" },
    { id: "sedikit" as const, label: "Aku tahu sedikit", desc: "Tahu beberapa kata, belum bisa kalimat" },
    { id: "bisa" as const, label: "Aku sudah bisa", desc: "Sudah bisa ngobrol, mau naik level" },
  ];
  return (
    <div className="eq-min-satu-layar bg-[var(--bg)] text-[var(--text)]">
      {/* Adaptasi runtime website: pengganti SafeAreaTopScrim SDK Muse. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-[var(--bg)]" />
      <div className="pt-safe">
        <main className="mx-auto flex w-full max-w-md flex-col px-5 pb-8 pt-5">
          <div className="flex flex-col items-center text-center">
            <div className="eq-hero flex w-full flex-col items-center bg-[var(--accent)] px-5 pb-4 pt-4 text-white" style={{ boxShadow: "0 6px 0 var(--accent-dark)" }}>
              <Mascot size={88} mood="encourage" />
              <span className="text-sm font-black leading-tight text-white">Qori</span>
              <p className="mt-2 flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1 text-xs font-bold">
                <Music size={15} /> Musik latar pelan setelah ketukan pertama
              </p>
            </div>
            <h1 className="mt-2 font-display text-[28px] font-bold leading-tight">
              Halo! Aku Qori, gurumu.
            </h1>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              Kita belajar bahasa Inggris sambil main, langkah demi langkah
              dari nol sampai bisa bicara.
            </p>
          </div>

          {step === 1 ? (
            <>
              <section className="mt-5" aria-label="Pilih karakter Kamu">
                <h2 className="text-center font-display text-xl font-bold leading-tight">
                  Ini karakter Kamu, pilih yang kamu suka
                </h2>
                <p className="mb-2.5 mt-0.5 text-center text-sm font-semibold text-[var(--dim)]">
                  Dia menemanimu di pelajaran dan percakapan. Bisa diganti
                  kapan saja di Profil.
                </p>
                <PlayerCharacterPicker value={character} onChange={onChooseCharacter} size={88} />
              </section>
              <button
                type="button"
                data-sound="primary"
                onClick={() => setStep(2)}
                aria-label={`Lanjut dengan karakter ${character === "cewek" ? "Cewek" : "Cowok"}`}
                className="btn3d mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                <Play size={22} fill="currentColor" /> Lanjut
              </button>
            </>
          ) : (
            <>
              <div className="mt-4 flex items-end justify-center gap-3">
                <NamedAvatar guide="qori" mood="encourage" size={56} />
                <div className="flex shrink-0 flex-col items-center">
                  <PlayerAvatar character={character} size={56} />
                  <span className="mt-0.5 text-[11px] font-black leading-tight text-[var(--dim)]">Kamu</span>
                </div>
              </div>
              <h2 className="mt-3 text-center font-display text-xl font-bold leading-tight">
                Bahasa Inggrismu sudah sampai mana?
              </h2>
              <div className="mt-2.5 grid gap-2.5" role="radiogroup" aria-label="Kemampuan bahasa Inggrismu sekarang">
                {options.map((opt) => {
                  const active = choice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setChoice(opt.id)}
                      className={`rounded-2xl border-2 border-b-4 px-4 py-3 text-left ${
                        active
                          ? "border-[var(--accent-dark)] bg-[var(--good-bg)]"
                          : "border-[var(--border)] bg-[var(--surface)]"
                      }`}
                    >
                      <span className="block font-display text-lg font-bold leading-tight">{opt.label}</span>
                      <span className="block text-sm font-semibold text-[var(--dim)]">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3" role="group" aria-label="Target belajar per hari">
                <p className="text-center font-display text-[15px] font-bold">
                  Targetku per hari
                </p>
                <div className="mt-1.5 flex justify-center gap-1.5">
                  {DAILY_MINUTE_CHOICES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={minutes === m}
                      aria-label={`Target ${m} menit per hari`}
                      onClick={() => setMinutes(m)}
                      className={`rounded-full border-2 border-b-4 px-3 py-1 font-display text-sm font-bold ${
                        minutes === m
                          ? "border-[var(--accent-dark)] bg-[var(--good-bg)] text-[var(--good-text)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
                      }`}
                    >
                      {m} mnt
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-center text-[13px] font-semibold text-[var(--dim)]">
                  Sedikit tapi tiap hari. Belum tercapai tidak apa-apa, tidak ada hukuman.
                </p>
              </div>

              <button
                type="button"
                data-sound="primary"
                onClick={() => (choice === "nol" ? onStartFromZero(minutes) : onCheckLevel(choice, minutes))}
                aria-label={choice === "nol"
                  ? "Mulai dari pelajaran pertama"
                  : choice === "sedikit"
                    ? "Cek level, 8 soal ringan"
                    : "Cek level, 11 soal"}
                className="btn3d mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                <Play size={22} fill="currentColor" />
                {choice === "nol" ? "Mulai Pelajaran 1" : "Cek Level"}
              </button>
              <p className="mt-3 text-center text-sm font-semibold text-[var(--dim)]">
                {choice === "nol"
                  ? "Langsung mulai dari yang paling dasar, bareng aku."
                  : choice === "sedikit"
                    ? "8 soal ringan, sekitar 2 menit. Salah atau belum bisa tidak apa-apa — soal boleh dilewati."
                    : "11 soal, sekitar 3 menit. Salah tidak apa-apa — soal boleh dilewati."}
              </p>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="mx-auto mt-2 py-2 font-display font-bold text-[var(--blue-dark)] underline"
              >
                Ganti karakter Kamu
              </button>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Bibo: maskot Belajar Public Speaking (burung indigo, jambul koral,
// syal kuning). Saka: serigala guru Belajar Psikologi (kacamata,
// sweater ungu). Gambar orisinal yang sama dengan aplikasi asalnya,
// untuk kartu pintu masuk di Beranda: satu pintu masuk, tiga aplikasi
// terpisah, progres masing-masing tidak dicampur.
function BiboAvatar({ size = 64 }: { size?: number }) {
  return (
    <img
      src={biboImg}
      width={size}
      height={size}
      alt="Bibo, maskot Belajar Public Speaking"
      loading="lazy"
      decoding="async"
      draggable={false}
      className="char-tap shrink-0 select-none object-contain"
      style={{ width: size, height: size }}
    />
  );
}

function SakaAvatar({ size = 64 }: { size?: number }) {
  return (
    <img
      src={sakaImg}
      width={size}
      height={size}
      alt="Saka, serigala guru Belajar Psikologi"
      loading="lazy"
      decoding="async"
      draggable={false}
      className="char-tap shrink-0 select-none object-contain"
      style={{ width: size, height: size }}
    />
  );
}

// ============================ BERANDA ============================
// Satu layar, satu tujuan: sapaan Qori satu baris, pelajaran berikutnya,
// satu tombol LANJUT MAIN pas jempol, target satu baris. Sisanya
// (quest, rencana, toko) ada di Profil.

function HomeScreen({
  state, step, allDone, onStartNext, onSetMinutes,
}: {
  state: GameState;
  step: TeacherStep;
  allDone: boolean;
  onStartNext: () => void;
  onSetMinutes: (minutes: number) => void;
}) {
  // Beranda satu pintu (r17): Qori sudah menentukan langkah berikutnya,
  // pengguna cukup menekan satu tombol. Review, ujian, Verb, Bank Kata,
  // dan Video tidak lagi bersaing di sini — review/video/bicara datang
  // sendiri pada waktunya, sisanya tetap lengkap di menu bawah.
  // Wadah setinggi ruang tersisa persis, jadi tetap satu layar di HP
  // pendek 360x568 sampai laptop.
  const [aturTarget, setAturTarget] = useState(false);
  const goalReached = state.today.xp >= state.dailyGoal;
  // Angka menit hanya milik hari ini (WIB); sisa kemarin tidak tampil
  // sebagai menit hari ini sebelum reset berkala berjalan.
  const menitHariIni = state.today.date === todayKey()
    ? Math.floor(state.today.seconds / 60) : 0;
  const menitTercapai = dailyTargetReached(state);
  // r62: persen dari menit utuh yang tampil, supaya 10/30 = 33%
  // dan 20/30 = 67%, bukan persen detik yang tak terlihat.
  const menitPct = Math.min(100, Math.round((menitHariIni / state.dailyMinutes) * 100));
  const apiMenyala = menitTercapai && state.lastStudy === todayKey();
  const doneCount = Object.keys(state.completed).length;
  const core = coreProgress(state);
  // Nomor pelajaran dari POSISI, bukan jumlah selesai: pelajaran jauh
  // yang pernah selesai tidak boleh membuat Beranda bilang "ke-11"
  // padahal bintangnya di peta pelajaran ke-1.
  const kindLabel = step.kind === "review" ? "Review ingatan"
    : step.kind === "ulangan" ? "Ulangan gugus"
    : step.kind === "evaluasi" ? "Ujian tahap"
    : step.kind === "video" ? "Video langkah ini"
    : step.kind === "speaking" ? "Latihan bicara"
    : step.kind === "kata" ? "Cerita kata"
    : step.kind === "writing" ? "Menulis bebas"
    : "Pelajaran berikutnya";

  return (
    <div className="eq-home flex min-h-full flex-col [&>*:first-child]:mt-auto [&>*:last-child]:mb-auto gap-[clamp(4px,1dvh,10px)] py-1 [@media(max-height:610px)]:py-0 [@media(min-height:741px)]:gap-3 [@media(min-height:741px)]:py-3">
      <section
        className="eq-home-hero eq-hero shrink-0 p-4 text-white [@media(max-height:610px)]:p-3"
        style={{ background: "var(--accent)", boxShadow: "0 6px 0 var(--accent-dark)" }}
        aria-label="Langkah belajar berikutnya"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate rounded-full bg-white/25 px-2.5 py-0.5 text-xs font-black uppercase tracking-wide">
            {step.stage.split(" · ")[0]} · jalur {core.done}/{core.total}
          </p>
          <span className="flex shrink-0 items-end gap-1">
            <Mascot size={44} mood={goalReached || allDone ? "celebrate" : "happy"} />
            <NamedAvatar guide="you" mood="happy" size={36} />
          </span>
        </div>
        <p className="eq-home-kicker mt-1 text-[13px] font-black uppercase tracking-wide opacity-90">
          {allDone ? "Jalur guru tuntas" : `Langkah ini · ${kindLabel} · ±${step.minutes} menit`}
        </p>
        {/* r76: judul + keterangan langkah tidak dipotong clamp —
            teksnya membungkus penuh di HP dan desktop. */}
        <h2 className="eq-home-title mt-0.5 break-words font-display text-[24px] font-bold leading-tight [@media(max-height:610px)]:text-[21px]">{step.title}</h2>
        <p className="eq-home-desc break-words text-[15px] font-semibold leading-[1.25] opacity-95 [@media(max-height:610px)]:text-sm">
          {step.desc}
        </p>
        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/35" role="progressbar" aria-valuenow={core.total ? Math.round((core.done / core.total) * 100) : 0} aria-valuemin={0} aria-valuemax={100} aria-label={`Jalur kursus ${core.done} dari ${core.total} pelajaran`}>
          <div className="h-full rounded-full bg-white" style={{ width: `${core.total ? Math.max(2, (core.done / core.total) * 100) : 0}%` }} />
        </div>
        <button
          type="button"
          data-sound="primary"
          onClick={onStartNext}
          aria-label={`Lanjut belajar: ${kindLabel}, ${step.title}`}
          className="eq-home-cta btn3d mx-auto mt-3 flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-2xl font-bold uppercase tracking-wide [@media(max-height:610px)]:h-14"
          style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
        >
          <Play size={24} fill="currentColor" />{" "}
          {doneCount === 0 && step.kind === "lesson" ? "Mulai" : "Lanjut"}
        </button>
        <p className="eq-home-caption mt-2 text-center text-[13px] font-bold opacity-90">
          {step.kind === "evaluasi"
            ? "Belum lulus boleh coba lagi, tanpa hukuman"
            : "Satu langkah ini saja. Sisanya menunggu gilirannya."}
        </p>
      </section>

      {/* Streak + target menit: SATU baris yang selalu terlihat. Api
          menyala saat target tercapai; pilihan target baru terbuka
          kalau tombol Atur diketuk (juga ada di Profil > Pengaturan). */}
      <section className="eq-home-streak eq-card relative shrink-0 px-3 py-2 [@media(max-height:610px)]:py-1.5 [@media(min-height:741px)]:py-3" aria-label="Streak dan target belajar hari ini">
        <div className="flex items-center gap-2">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full [@media(min-height:741px)]:h-11 [@media(min-height:741px)]:w-11 ${apiMenyala ? "bg-[#fff1e0] text-[#ff9600]" : "bg-[var(--surface2)] text-[var(--locked-icon)]"}`}>
            <Flame size={24} fill={apiMenyala ? "currentColor" : "none"} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-2 font-display text-[13px] font-bold leading-tight tracking-tight [@media(min-height:741px)]:text-[15px] [@media(min-height:741px)]:tracking-normal">
              <span className="min-w-0">{state.streak > 0 ? `Streak ${state.streak} hari` : "Api belum menyala"}</span>
              <span className="shrink-0">· {menitTercapai ? `${menitHariIni} mnt · target ${state.dailyMinutes} tercapai` : `${menitHariIni}/${state.dailyMinutes} mnt`}</span>
            </p>
            <div
              className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={menitPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Target hari ini ${menitPct} persen`}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.max(menitPct, state.today.seconds > 0 ? 4 : 0)}%`, background: menitTercapai ? "#ff9600" : "var(--accent)" }}
              />
            </div>
            <p className="mt-0.5 text-[12px] font-semibold leading-tight text-[var(--dim)]">
              {menitTercapai
                ? "Target tercapai, api menyala"
                : state.today.date === todayKey() && state.today.seconds > 0
                  ? `Kurang ${Math.max(1, Math.ceil((state.dailyMinutes * 60 - state.today.seconds) / 60))} mnt lagi${state.streak > 0 && state.lastStudy !== todayKey() ? " supaya streak lanjut" : ""}`
                  : state.streak > 0 && state.lastStudy !== todayKey()
                    ? "Hari ini belum dihitung — capai target supaya streak lanjut"
                    : "Belum mulai"}

            </p>
          </div>
          <button
            type="button"
            aria-expanded={aturTarget}
            aria-label="Atur target menit per hari"
            onClick={() => setAturTarget((v) => !v)}
            className="shrink-0 rounded-full border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-display text-sm font-bold text-[var(--dim)]"
          >
            Atur
          </button>
        </div>
        {aturTarget && (
          <div className="anim-slide-up absolute inset-x-0 top-full z-20 mt-1.5 flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl" role="group" aria-label="Pilih target menit per hari">
            <span className="text-sm font-bold text-[var(--dim)]">Targetku:</span>
            {DAILY_MINUTE_CHOICES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={state.dailyMinutes === m}
                aria-label={`Target ${m} menit per hari`}
                onClick={() => { onSetMinutes(m); setAturTarget(false); }}
                className={`rounded-full border-2 border-b-4 px-3 py-1 font-display text-sm font-bold ${
                  state.dailyMinutes === m
                    ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
                }`}
              >
                {m} mnt
              </button>
            ))}
            <span className="text-xs font-semibold text-[var(--dim)]">5 menit sungguhan lebih baik daripada 30 yang cuma niat.</span>
          </div>
        )}
      </section>

      {/* Aplikasi lain: promosi satu baris, tidak bersaing dengan
          tombol Lanjut. r68 aksesibilitas: target sentuh minimal
          48px dan teks terbaca, bukan ubin 42px huruf 11px.
          Progresnya terpisah dan itu tertulis, bukan cuma di
          aria-label. */}
      <p className="shrink-0 text-center text-[12px] font-black uppercase tracking-wider text-[var(--dim)]">Aplikasi lain · progres terpisah</p>
      <div className="grid shrink-0 grid-cols-2 gap-2">
        <a
          href="https://belajar-public-speaking-id.vercel.app"
          target="_blank"
          rel="noreferrer"
          aria-label="Buka Belajar Public Speaking, aplikasi terpisah untuk latihan berani bicara di depan umum, bersama Bibo"
          className="eq-home-tile eq-tile flex min-h-[52px] items-center gap-2 bg-[var(--surface)] px-2.5 py-1.5 text-left"
          style={{ borderBottomColor: "#4338ca" }}
        >
          <BiboAvatar size={32} />
          <span className="min-w-0">
            <span className="block whitespace-nowrap font-display text-[14px] font-bold leading-tight text-[var(--text)]">Public Speaking</span>
            <span className="block text-[12px] font-bold leading-tight text-[#4338ca]">berani bicara bareng Bibo</span>
          </span>
        </a>
        <a
          href="https://belajar-psikologi.vercel.app"
          target="_blank"
          rel="noreferrer"
          aria-label="Buka Belajar Psikologi, aplikasi terpisah untuk kuliah psikologi dan stoik, belajar mengontrol emosi dan nafsu, bersama Saka si serigala"
          className="eq-home-tile eq-tile flex min-h-[52px] items-center gap-2 bg-[var(--surface)] px-2.5 py-1.5 text-left"
          style={{ borderBottomColor: "#6d28d9" }}
        >
          <SakaAvatar size={32} />
          <span className="min-w-0">
            <span className="block whitespace-nowrap font-display text-[14px] font-bold leading-tight text-[var(--text)]">Psikologi</span>
            <span className="block text-[12px] font-bold leading-tight text-[#6d28d9]">kuliah psikologi bareng Saka</span>
          </span>
        </a>
      </div>
    </div>
  );
}

// Panel Profil: target harian + lipatan rencana/cek level/bantuan.
// Tanpa duplikasi target dan tanpa Kata Hari Ini.
function TodayPanel({
  state, quests, onOpenShop, onPlacement, onChoosePlan, onPlanStep, onTogglePlanStep,
}: {
  state: GameState;
  quests: ReturnType<typeof dailyQuests>;
  onOpenShop: () => void;
  onPlacement: () => void;
  onChoosePlan: (minutes: number) => void;
  onPlanStep: (action: string) => void;
  onTogglePlanStep: (stepId: string) => void;
}) {
  const planToday = state.plan && state.plan.date === todayKey() ? state.plan : null;
  const steps = planToday ? planSteps(planToday.minutes) : [];
  return (
    <section className="mt-6" aria-label="Target hari ini, rencana, dan bantuan belajar">
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <Swords size={20} className="text-[var(--blue)]" /> Target hari ini (WIB)
      </h3>
      <div className="mt-2 grid gap-3">
        {quests.map((q) => {
          const done = q.progress >= q.target;
          return (
            <div key={q.id} className="flex items-center gap-3">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${done ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                <Icon name={q.icon} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold leading-tight">{q.title}</p>
                <div className="mt-1">
                  <ProgressBar pct={(q.progress / q.target) * 100} height={9} color="var(--gold)" />
                </div>
              </div>
              {done ? (
                <span className="flex shrink-0 items-center gap-1 font-display font-bold text-[var(--accent-dark)]">
                  <Check size={17} strokeWidth={3} /> Selesai
                </span>
              ) : (
                <span className="shrink-0 font-display font-bold text-[var(--dim)]">
                  {q.progress}/{q.target}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <details className="mt-5 border-t-2 border-[var(--border)]">
        <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          Rencana belajar hari ini
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="pb-4">
          {planToday ? (
            <>
              <p className="text-sm font-semibold text-[var(--dim)]">
                Sesi {planToday.minutes} menit · {planToday.done.length}/{steps.length} langkah selesai.
                Boleh berhenti di tengah, lanjut lagi nanti.
              </p>
              <div className="mt-3 grid gap-2">
                {steps.map((step) => {
                  const done = planToday.done.includes(step.id);
                  return (
                    <div key={step.id} className="flex items-center gap-3 py-1">
                      <button
                        type="button"
                        aria-label={done ? `Tandai ${step.label} belum selesai` : `Tandai ${step.label} selesai`}
                        aria-pressed={done}
                        onClick={() => onTogglePlanStep(step.id)}
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                          done ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] bg-[var(--surface)] text-transparent"
                        }`}
                      >
                        <Check size={16} strokeWidth={3} />
                      </button>
                      <span className={`min-w-0 flex-1 font-display font-bold leading-tight ${done ? "text-[var(--dim)] line-through" : ""}`}>
                        {step.label}
                        <span className="block text-xs font-semibold text-[var(--dim)]">{step.minutes} menit</span>
                      </span>
                      {!done && (
                        <button
                          type="button"
                          aria-label={`Mulai langkah ${step.label}`}
                          onClick={() => onPlanStep(step.action)}
                          className="btn3d shrink-0 rounded-xl bg-[var(--accent)] px-3 py-1.5 font-display font-bold text-white"
                        >
                          Mulai
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {planToday.done.length >= steps.length && (
                <p className="mt-3 rounded-2xl bg-[var(--good-bg)] p-3 text-center font-display font-bold text-[var(--good-text)]">
                  Rencana hari ini selesai. Kerja bagus!
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-[var(--dim)]">
                Pilih lama sesi hari ini: review, materi baru, listening, bicara, dan campuran.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { minutes: 10, label: "Singkat" },
                  { minutes: 30, label: "Standar" },
                  { minutes: 45, label: "Panjang" },
                ].map((opt) => (
                  <button
                    key={opt.minutes}
                    type="button"
                    aria-label={`Pilih sesi belajar ${opt.minutes} menit`}
                    onClick={() => onChoosePlan(opt.minutes)}
                    className="rounded-2xl border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-2 py-2 font-display font-bold"
                  >
                    {opt.minutes} menit
                    <span className="block text-xs font-semibold text-[var(--dim)]">{opt.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </details>

      <button
        type="button"
        onClick={onPlacement}
        className="flex w-full items-center gap-3 border-t-2 border-[var(--border)] py-3.5 text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--info-text)]">
          <Compass size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold leading-tight">Cek Level Saya</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">
            11 soal singkat. Aplikasi ini fondasi A1–A2 menuju B1; B2/C1 pengenalan. Progresmu tidak dihapus.
          </span>
        </span>
        <Play size={18} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>
      <button
        type="button"
        onClick={onOpenShop}
        className="flex w-full items-center gap-3 border-t-2 border-[var(--border)] py-3.5 text-left"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff3c4] text-[#7a5b00]">
          <ShoppingBag size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display font-bold leading-tight">Bantuan Belajar Bu Sari</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">Pelindung streak dan XP 2x. Gratis, tidak wajib dibuka.</span>
        </span>
        <span className="shrink-0 rounded-full bg-[var(--good-bg)] px-2.5 py-0.5 text-sm font-black text-[var(--good-text)]">
          Gratis
        </span>
      </button>
    </section>
  );
}

// ============================ PETA KURSUS (r49, dirapikan r50) ============================
// Kursus profesional satu urutan, dari tahu satu-dua kata sampai
// translator. Daftar ini courseSequence() — urutan yang sama persis
// dengan tombol Lanjut di Beranda, jadi posisinya tidak bisa beda:
// node "Kamu di sini" adalah langkah Beranda sekarang, sebelumnya
// selesai/terbuka, sesudahnya terkunci sampai gilirannya. Peta 357
// pelajaran lama tetap ada sebagai Perpustakaan opsional.
//
// r49 (pilihan eksplisit pengguna 23 Des 2026): peta DARI BAWAH KE
// ATAS naik tingkatan, seperti naik gunung — Titik mulai dan Tahap 1
// di paling bawah, Tahap 2-5 makin ke atas, Puncak Tahap 6 Translator
// di paling atas. Yang sudah selesai ada di bawah pengguna, tujuan di
// atasnya. Semua node tetap dirender (tidak ada placeholder garis
// kosong seperti bug r46). r65: content-visibility dilepas dari
// simpul peta dan kartu Perpustakaan — uji ulang r64 dua kali
// melihat peta Belajar kosong sesudah scroll otomatis ke posisi
// pengguna, menghalangi simpul Sekolah dan video. Simpul sekarang
// selalu tergambar dan bisa diketuk; layar mendarat di node
// "Kamu di sini" dengan tombol Lanjut melayang berlabel langkahnya.

const COURSE_STAGES: { stage: string; desc: string; color: string; dark: string }[] = [
  { stage: "Tahap 1 · Berani bicara", desc: "Nama, kabar, makan, keluarga — kalimat pendek yang dipakai tiap hari.", color: "#58cc02", dark: "#46a302" },
  { stage: "Tahap 2 · Cerita & rencana", desc: "Kemarin (verb 2), besok, bisa dan harus, kota dan perjalanan.", color: "#1cb0f6", dark: "#1899d6" },
  { stage: "Tahap 3 · Ngobrol sungguhan", desc: "Pernah dan sudah (have + verb 3), pendapat dengan alasan, cerita utuh.", color: "#a560d8", dark: "#8b46c7" },
  { stage: "Tahap 4 · Lancar & tepat", desc: "Pengandaian, bahasa kerja, presentasi dan rapat.", color: "#ff9600", dark: "#e08600" },
  { stage: "Tahap 5 · Master", desc: "Diskusi bernuansa, idiom, bahasa halus, argumen.", color: "#ff4b8a", dark: "#d63a6e" },
];

function CourseScreen({
  state, step, onOpenLesson, onLocked, onTeacherStep, onCheckpoint, onReview,
  onOpenTranslator, onOpenLibrary,
}: {
  state: GameState;
  step: TeacherStep;
  onOpenLesson: (l: FlatLesson) => void;
  onLocked: (message?: string) => void;
  onTeacherStep: () => void;
  onCheckpoint: (cp: TeacherCheckpoint, lesson: FlatLesson) => void;
  /** r55: Ingat lagi dulu simpul/tombol tersendiri berlabel jujur. */
  onReview: () => void;
  onOpenTranslator: () => void;
  onOpenLibrary: () => void;
}) {
  // r89 HP lemah: geser peta me-render ulang layar ini tiap
  // jendela berpindah; posisi/simpul saat ini/progres tidak
  // boleh dihitung ulang dari nol tiap render geser.
  const pos = useMemo(() => coursePosition(state), [state]);
  const sequence = useMemo(() => courseSequence(), []);
  const currentId = useMemo(
    () => currentCourseNodeId(state, step), [state, step]);
  const currentAt = useMemo(
    () => sequence.findIndex((n) => n.id === currentId),
    [sequence, currentId]);
  const currentRef = useRef<HTMLDivElement>(null);
  const mapScrollRef = useRef<HTMLDivElement>(null);
  // r86 P0 HP lemah (pengguna: "ngeleg banget, halaman Belajar
  // ga bisa di buka"): 455 simpul dulu dirender utuh sekaligus
  // (tombol+ikon+label, ribuan DOM, ±47 ribu px) sehingga tab
  // Belajar membeku di HP kelas bawah. Sekarang hanya jendela
  // simpul di sekitar posisi gulir yang dirender utuh; simpul
  // jauh diruntuhkan jadi SATU spacer per rentang setinggi
  // persis sama (r88: jendela diperkecil ±24 -> ±10 dan 455
  // placeholder jadi belasan spacer, DOM peta turun drastis),
  // jadi urutan bawah-ke-atas, tinggi total, gerbang tahap,
  // Puncak, Titik mulai, dan posisi "Kamu di sini" tidak
  // berubah. Menggeser memindahkan jendelanya (throttle rAF).
  const JENDELA_PETA = 10;
  const [pusatPeta, setPusatPeta] = useState(currentAt >= 0 ? currentAt : 0);
  const pusatPetaRef = useRef(pusatPeta);
  const geserRafRef = useRef(0);
  const onMapScroll = () => {
    if (geserRafRef.current) return;
    geserRafRef.current = requestAnimationFrame(() => {
      geserRafRef.current = 0;
      const wadah = mapScrollRef.current;
      if (!wadah || sequence.length === 0) return;
      const frac = Math.min(1, Math.max(0,
        (wadah.scrollTop + wadah.clientHeight / 2) / Math.max(1, wadah.scrollHeight)));
      // Visual terbalik: atas = akhir urutan, bawah = awal.
      const at = Math.round((1 - frac) * (sequence.length - 1));
      if (Math.abs(at - pusatPetaRef.current) > 5) {
        pusatPetaRef.current = at;
        setPusatPeta(at);
      }
    });
  };
  const progress = useMemo(() => coreProgress(state), [state]);
  const pendingExam = useMemo(() => pendingStageExam(state), [state]);
  const scrollToCurrent = (smooth: boolean) => {
    if (currentAt >= 0 && Math.abs(currentAt - pusatPetaRef.current) > 5) {
      pusatPetaRef.current = currentAt;
      setPusatPeta(currentAt);
    }
    const wadah = mapScrollRef.current;
    const el = currentRef.current;
    if (!wadah) return;
    if (!el) {
      // Simpul saat ini tidak ketemu: kepala peta tetap terlihat
      // (di luar wadah scroll) dan wadah kembali ke atasnya yang
      // berisi Puncak — tidak pernah ruang kosong.
      wadah.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      return;
    }
    // Geser WADAH peta sendiri, bukan halaman: posisi dihitung dari
    // geometri wadah yang sama, jadi restorasi scroll browser /
    // wadah induk Muse / sesi panjang tidak bisa membuang
    // pengguna ke area kosong.
    const rectEl = el.getBoundingClientRect();
    const rectWadah = wadah.getBoundingClientRect();
    // r85 temuan vision r84 (overlay peta): simpul saat ini
    // ditengahkan sedikit ke atas, jadi bar melayang Posisi/Lanjut
    // di bawah tidak menutupinya di HP pendek maupun desktop.
    const tujuan = wadah.scrollTop
      + (rectEl.top - rectWadah.top)
      - Math.max(0, (wadah.clientHeight - rectEl.height) / 2 - 56);
    wadah.scrollTo({
      top: Math.max(0, tujuan),
      behavior: smooth ? "smooth" : "auto",
    });
  };
  useLayoutEffect(() => {
    scrollToCurrent(false);
    const raf = requestAnimationFrame(() => {
      // Verifikasi sekali sesudah font/ikon menetap: simpul saat
      // ini wajib terlihat DI DALAM wadah; bila belum, tengahkan
      // sekali lagi. Tidak ada timer berulang yang menyeret
      // pengguna yang sudah menggeser sendiri di sesi panjang.
      const wadah = mapScrollRef.current;
      const el = currentRef.current;
      if (!wadah || !el) return;
      const r = el.getBoundingClientRect();
      const w = wadah.getBoundingClientRect();
      if (r.bottom < w.top || r.top > w.bottom) scrollToCurrent(false);
    });
    // r75: reload/ganti tab/sesi panjang bisa membuat wadah belum
    // berukuran saat layout pertama; verifikasi sekali lagi sesudah
    // layout menetap. Hanya menggeser bila simpul saat ini benar-
    // benar di luar wadah, jadi pengguna yang sudah menggeser
    // sendiri tidak diseret.
    const tunda = setTimeout(() => {
      const wadah = mapScrollRef.current;
      const el = currentRef.current;
      if (!wadah || !el || wadah.clientHeight === 0) return;
      const r = el.getBoundingClientRect();
      const w = wadah.getBoundingClientRect();
      if (r.bottom < w.top || r.top > w.bottom) scrollToCurrent(false);
    }, 350);
    return () => { cancelAnimationFrame(raf); clearTimeout(tunda); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Tahap tak dikenal tidak boleh membuat simpul hilang dari peta.
  // r89: pengelompokan simpul per tahap dihitung SEKALI (urutan
  // statis); dulu tiap render geser memindai 455 simpul untuk
  // tiap tahap (5x) plus membangun ulang daftar tahapnya.
  const stages = useMemo(() => [
    ...COURSE_STAGES,
    ...[...new Set(sequence.map((n) => n.stage))]
      .filter((stage) => !COURSE_STAGES.some((s) => s.stage === stage))
      .map((stage) => ({
        stage, desc: "Langkah kursus berikutnya.",
        color: "#58cc02", dark: "#46a302",
      })),
  ], [sequence]);
  const nodesByStage = useMemo(() => {
    const grup = new Map<string, { node: (typeof sequence)[number]; at: number }[]>();
    sequence.forEach((node, at) => {
      const daftar = grup.get(node.stage);
      if (daftar) daftar.push({ node, at });
      else grup.set(node.stage, [{ node, at }]);
    });
    return grup;
  }, [sequence]);

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-x-clip py-3">
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[20px] font-bold leading-tight">Peta Kursus</h2>
          <p className="text-[13px] font-semibold leading-snug text-[var(--dim)]">
            Naik dari bawah ke atas · jalur kursus {progress.done}/{progress.total} pelajaran selesai
          </p>
        </div>
      </div>
      <div className="mt-2.5 grid shrink-0 grid-cols-2 gap-2" role="group" aria-label="Pilih peta">
        <span className="flex h-10 items-center justify-center rounded-xl bg-[var(--accent)] px-3 font-display text-[15px] font-bold text-white" aria-current="page">
          Jalur Kursus
        </span>
        <button
          type="button"
          onClick={onOpenLibrary}
          aria-label="Buka Perpustakaan, 357 pelajaran opsional per tema dan level"
          className="flex h-10 items-center justify-center rounded-xl border-2 border-b-[3px] border-[var(--border)] bg-[var(--surface)] px-3 font-display text-[15px] font-bold text-[var(--dim)]"
        >
          Perpustakaan
        </button>
      </div>
      <div className="mt-2.5 shrink-0">
        <SpeechRow guide="qori" mood="encourage" size={38}>
          <p className="font-semibold leading-snug">
            {pos.finished
              ? "Kamu sudah naik sampai atas! Sekarang Tahap 6: translator, plus perpustakaan untuk memperdalam."
              : `Jalur kursus ${progress.done}/${progress.total} pelajaran selesai. Langkah berikutnya: ${step.title}. Yang selesai di bawahmu, tujuan di atas.`}
          </p>
        </SpeechRow>
      </div>

      {/* Legenda warna simpul (r67 keluhan pengguna): setiap warna
          punya arti yang sama di seluruh peta. */}
      {/* r76: legenda membungkus penuh di HP/desktop, tidak digeser
          menyamping sampai terpotong. */}
      <div className="mt-2.5 flex shrink-0 flex-wrap gap-1.5" role="list" aria-label="Arti warna simpul peta">
        {[
          { bg: "var(--accent)", fg: "#fff", icon: <Check size={13} strokeWidth={3.5} />, label: "Hijau = pelajaran selesai" },
          { bg: "#ff9600", fg: "#fff", icon: <Star size={13} fill="currentColor" />, label: "Oranye = kamu di sini" },
          { bg: "var(--gold)", fg: "#5c4300", icon: <Sparkles size={13} />, label: "Kuning = bonus" },
          { bg: "var(--locked)", fg: "var(--locked-icon)", icon: <Lock size={12} />, label: "Abu = terkunci" },
          { bg: "#7c3aed", fg: "#fff", icon: <GraduationCap size={13} />, label: "Ungu = ujian tahap" },
          { bg: "var(--surface)", fg: "var(--accent-dark)", icon: <Star size={13} fill="currentColor" />, label: "Putih = terbuka" },
        ].map((l) => (
          <span key={l.label} role="listitem" className="flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[var(--border)] bg-[var(--surface)] py-1.5 pl-1.5 pr-3 text-[13px] font-bold">
            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full" style={{ background: l.bg, color: l.fg }}>{l.icon}</span>
            {l.label}
          </span>
        ))}
      </div>

      {(sequence.length === 0 || currentAt < 0) && (
        <button
          type="button"
          onClick={onTeacherStep}
          aria-label={`Buka langkah ini: ${step.title}`}
          className="btn3d mt-2.5 flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 font-display text-[16px] font-bold text-white"
        >
          <Play size={19} fill="currentColor" aria-hidden="true" />
          <span className="truncate">Buka langkah ini: {step.title}</span>
        </button>
      )}

      {/* r55: Ingat lagi dulu tombol tersendiri berlabel jujur, bukan
          menumpang simpul berikutnya. Mengetuk simpul Dengar/Bicara/
          pelajaran membuka isi simpul itu sendiri, bukan antrean
          ulangan ini. */}
      {step.kind === "review" && (
        <button
          type="button"
          onClick={onReview}
          aria-label={`Ingat lagi dulu: total antrean ${step.count} materi, blok ini ${step.blockCount} soal materi yang sudah kamu selesaikan waktunya diulang`}
          className="btn3d mt-2.5 flex w-full shrink-0 items-center gap-2.5 rounded-2xl bg-[var(--blue)] px-3.5 py-3 text-left text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          <RotateCcw size={22} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[15px] font-bold leading-tight">
              Ingat lagi dulu · total {step.count} materi
            </span>
            <span className="block text-[12.5px] font-semibold leading-snug opacity-95">
              Blok ini {step.blockCount} soal ulangan materi yang sudah kamu selesaikan, tanpa pilihan jawaban.
            </span>
          </span>
          <Play size={18} fill="currentColor" className="shrink-0" aria-hidden="true" />
        </button>
      )}

      <div
        ref={mapScrollRef}
        onScroll={onMapScroll}
        data-course-scroll="true"
        data-map-window-center={pusatPeta}
        data-map-window-size={JENDELA_PETA * 2 + 1}
        className="mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-40"
        aria-label="Peta Kursus, geser untuk melihat tahap lain"
      >
      {/* Puncak di paling atas: tujuan pendakian terlihat jelas */}
      <section
        aria-label="Puncak · Tahap 6 Translator"
        className="eq-hero mt-3 p-3 text-white"
        style={{ background: "var(--blue-dark)", boxShadow: "0 5px 0 #1273a3" }}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="node3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5c4300]"
            style={{ background: "var(--gold)", "--node-shadow": "var(--gold-dark)" } as React.CSSProperties}
          >
            <Crown size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-black uppercase tracking-wide opacity-90">
              Puncak · di atas Tahap 5
            </p>
            <h3 className="font-display text-[16px] font-bold leading-tight">
              Tahap 6 · Translator &amp; Interpreter
            </h3>
            <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug opacity-95">
              36 tugas menerjemahkan Indonesia ⇄ Inggris, dari kalimat sampai artikel.
            </p>
          </div>
          <span className="flex shrink-0 items-end gap-1" aria-hidden="true">
            <Mascot size={36} mood={pos.finished ? "celebrate" : "happy"} />
            <NamedAvatar guide="you" mood="happy" size={28} />
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenTranslator}
          aria-label="Buka Translator and Interpreter Academy"
          className="btn3d mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-display text-[15px] font-bold text-[#0b5a80]"
          style={{ "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
        >
          <GraduationCap size={20} /> Buka Translator Academy
        </button>
      </section>

      {[...stages].reverse().map(({ stage, desc }) => {
        const stageNumber = stages.findIndex((s) => s.stage === stage) + 1;
        const nodes = nodesByStage.get(stage) ?? [];
        if (nodes.length === 0) return null;
        // r63 penyebut tahap stabil: hanya pelajaran tahap ini,
        // bukan simpul sisipan yang jumlahnya bisa berubah.
        const stageLessons = nodes.filter(({ node }) => node.kind === "lesson");
        const stageDone = stageLessons.filter(
          ({ node }) => Boolean(state.completed[node.id])).length;
        const stageTotal = stageLessons.length;
        const stageComplete = stageDone === stageTotal && stageTotal > 0;
        const stageCurrent = nodes.some(({ at }) => at === currentAt);
        const stageStatus = stageComplete
          ? "Tahap ini tuntas — lanjut naik ke tahap di atasnya"
          : stageCurrent
            ? "Kamu sedang mendaki tahap ini"
            : stageDone > 0
              ? "Masih ada yang terbuka di tahap ini, boleh dikerjakan kapan saja"
              : "Di atas sana — terbuka sesudah tahap di bawahnya";
        // r88: rentang simpul jauh dari jendela diruntuhkan jadi
        // satu spacer (tinggi persis: simpul 104px, ujian tahap
        // 132px + margin 12px), bukan satu div per simpul.
        type BarisPeta =
          | { jenis: "spacer"; kunci: string; jumlah: number; tinggi: number }
          | { jenis: "simpul"; node: (typeof nodes)[number]["node"]; at: number };
        const barisPeta: BarisPeta[] = [];
        for (const { node, at } of [...nodes].reverse()) {
          const jauh = at !== currentAt && Math.abs(at - pusatPeta) > JENDELA_PETA;
          if (!jauh) {
            barisPeta.push({ jenis: "simpul", node, at });
            continue;
          }
          const tinggi = node.kind === "checkpoint"
            && node.checkpoint.kind === "evaluasi" ? 144 : 104;
          const terakhir = barisPeta[barisPeta.length - 1];
          if (terakhir?.jenis === "spacer") {
            terakhir.jumlah += 1;
            terakhir.tinggi += tinggi;
          } else {
            barisPeta.push({
              jenis: "spacer", kunci: `spacer-${node.id}`, jumlah: 1, tinggi,
            });
          }
        }
        return (
          <section key={stage} aria-label={stage} className="mt-3">
            {/* Jalur berkelok r50 (referensi pengguna): node bulat
                kecil bergeser kiri-kanan seperti peta level game,
                banyak ruang kosong, label mungil di bawah node.
                Bawah-ke-atas: node pertama tahap ini di bawah,
                berikutnya makin ke atas. Qori + Kamu berdiri di
                samping node saat ini. */}
            <div className="relative">
              {barisPeta.map((baris) => {
                if (baris.jenis === "spacer") {
                  return (
                    <div
                      key={baris.kunci}
                      data-map-placeholder="true"
                      data-map-placeholder-count={baris.jumlah}
                      aria-hidden="true"
                      style={{ height: baris.tinggi }}
                    />
                  );
                }
                const { node, at } = baris;
                const isCurrent = at === currentAt;
                const ujianTahap = node.kind === "checkpoint"
                  && node.checkpoint.kind === "evaluasi";
                const done = node.kind === "lesson"
                  ? Boolean(state.completed[node.id])
                  : node.checkpoint.kind === "evaluasi"
                    ? stageExamPassed(state, node.checkpoint)
                    : (state.teacherDone ?? []).includes(node.id);
                // Kunci sama persis isCourseNodeLocked, tetapi
                // posisi + ujian tertunda dihitung sekali di atas,
                // bukan 455 kali (coursePosition per simpul).
                const locked = done || pos.finished ? false
                  : pendingExam && node.coreIndex >= pos.coreIndex
                    && node.id !== pendingExam.id ? true
                  : node.coreIndex > pos.coreIndex;
                // r76: SATU sinyal posisi saja ("Kamu di sini").
                // Dulu pelajaran berikutnya (mis. Lebih Besar,
                // Paling Besar) ikut berlabel bintang kedua
                // di samping sisipan yang sedang dikerjakan, jadi
                // ada dua sinyal bintang yang membingungkan.
                const title = node.kind === "lesson" ? node.lesson.title : checkpointLabel(node.checkpoint);
                // r77: pelajaran tepat sesudah sisipan yang sedang
                // dikerjakan (mis. Lebih Besar sesudah Cerita Kata)
                // bukan sinyal posisi kedua: labelnya urutan, warnanya
                // redup, satu-satunya "Kamu di sini" tetap oranye.
                const sesudahSisipan = !isCurrent && !done && !locked
                  && node.kind === "lesson"
                  && sequence[currentAt]?.kind === "checkpoint"
                  && node.coreIndex === sequence[currentAt]?.coreIndex;
                const bonus = node.kind === "checkpoint" && !ujianTahap;
                // r67: warna = status, bukan warna unit. Hijau selesai,
                // oranye kamu di sini, kuning bonus, abu terkunci,
                // ungu ujian tahap, putih terbuka berikutnya.
                // Prioritas tunggal: terkunci abu, posisi sekarang
                // oranye (walau sudah pernah selesai), ujian ungu,
                // bonus kuning (centang bila selesai), pelajaran
                // selesai hijau, terbuka berikutnya putih.
                const nodeBg = locked ? "var(--locked)"
                  : sesudahSisipan ? "var(--surface2)"
                  : isCurrent ? "#ff9600"
                  : ujianTahap ? "#7c3aed"
                  : bonus ? "var(--gold)"
                  : done ? "var(--accent)"
                  : "var(--surface)";
                const nodeFg = locked ? "var(--locked-icon)"
                  : bonus && !isCurrent ? "#5c4300"
                  : !done && !isCurrent && !ujianTahap && !bonus ? "var(--accent-dark)"
                  : "#fff";
                const nodeShadow = locked ? "var(--locked-shadow)"
                  : isCurrent ? "#e08600"
                  : ujianTahap ? "#5b21b6"
                  : bonus ? "var(--gold-dark)"
                  : done ? "var(--accent-dark)"
                  : "var(--border)";
                const statusLabel = locked ? "Terkunci"
                  : sesudahSisipan ? "Sesudah sisipan ini"
                  : isCurrent ? "Kamu di sini"
                  : done ? (bonus ? "Bonus · selesai" : "Selesai")
                  : ujianTahap ? "Ujian tahap"
                  : bonus ? "Bonus"
                  : "Terbuka";
                const Icon = done ? Check : locked ? Lock
                  : node.kind === "checkpoint"
                    ? node.checkpoint.kind === "video" ? MonitorPlay
                      : node.checkpoint.kind === "speaking" ? Mic
                        : node.checkpoint.kind === "writing" ? PenLine
                          // r76: ikon simpul sama isi — cerita kata
                          // buku, ulangan putar ulang, topi wisuda
                          // hanya ujian tahap.
                          : node.checkpoint.kind === "kata" ? BookOpen
                            : node.checkpoint.kind === "ulangan" ? RotateCcw
                              : GraduationCap
                    : Star;
                const geser = [0, 26, 42, 26, 0, -26, -42, -26][at % 8] ?? 0;
                return (
                  <div
                    key={node.id}
                    ref={isCurrent ? currentRef : undefined}
                    data-course-node={node.id}
                    data-current={isCurrent ? "true" : undefined}
                    className={`relative flex items-start justify-center ${isCurrent ? "h-[122px]" : ujianTahap ? "mt-3 h-[132px]" : "h-[104px]"}`}
                  >
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute top-6 z-10 flex items-end gap-0.5"
                        style={{ [geser >= 0 ? "left" : "right"]: "6%" } as React.CSSProperties}
                      >
                        <Mascot size={52} mood="encourage" />
                        <NamedAvatar guide="you" mood="happy" size={38} />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={isCurrent
                        ? `Kamu di sini: ${title}. Ketuk untuk membuka ${title}.`
                        : locked
                          ? `${title}, masih terkunci di atas. Selesaikan langkah di bawahnya dulu.`
                          : done
                            ? `${title}, sudah selesai. Ketuk untuk mengulang.`
                            : sesudahSisipan
                              ? `${title}, pelajaran berikutnya sesudah sisipan yang sedang kamu kerjakan. Ketuk untuk membuka.`
                              : `${title}, sudah terbuka. Ketuk untuk membuka.`}
                      onClick={() => {
                        // r55: simpul membuka isinya sendiri (simpul
                        // Dengar membuka dengar), bukan antrean
                        // ulangan yang kebetulan jatuh tempo.
                        if (locked) {
                          const pending = pendingStageExam(state);
                          onLocked(pending && node.coreIndex >= pos.coreIndex
                            ? `"${title}" masih terkunci: lulus ${pending.title} dulu (skor 70+) untuk membuka tahap berikutnya. Belum lulus boleh coba lagi, tanpa hukuman.`
                            : `"${title}" terbuka sesudah langkah di bawahnya selesai. Posisi kamu sekarang: ${step.title}.`);
                          return;
                        }
                        if (node.kind === "lesson") onOpenLesson(node.lesson);
                        else onCheckpoint(node.checkpoint, node.lesson);
                      }}
                      className={`relative flex w-[132px] flex-col items-center gap-1 ${isCurrent || ujianTahap ? "pt-7" : "pt-1"}`}
                      style={{ transform: `translateX(${geser}px)` }}
                    >
                      {isCurrent ? (
                        <span className="absolute top-0 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] px-2.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-wide text-[var(--accent-dark)] shadow">
                          Kamu di sini
                        </span>
                      ) : ujianTahap ? (
                        <span className="absolute top-0 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wide text-white shadow" style={{ background: locked ? "var(--locked-icon)" : "#7c3aed" }}>
                          Ujian tahap
                        </span>
                      ) : null}
                      <span
                        className={`node3d relative z-[5] flex shrink-0 items-center justify-center rounded-full ${
                          isCurrent ? "anim-pulse-ring h-[62px] w-[62px]" : ujianTahap ? "h-[60px] w-[60px]" : "h-[54px] w-[54px]"}`}
                        style={{
                          background: nodeBg,
                          color: nodeFg,
                          border: sesudahSisipan
                            ? "3px solid var(--border)"
                            : !locked && !done && !isCurrent && !ujianTahap && !bonus
                              ? "3px solid var(--accent)" : undefined,
                          "--node-shadow": nodeShadow,
                        } as React.CSSProperties}
                      >
                        <Icon
                          size={isCurrent ? 28 : 24}
                          strokeWidth={2.6}
                          fill={Icon === Star ? "currentColor" : "none"}
                        />
                      </span>
                      <span className={`w-full line-clamp-2 text-center text-[11px] font-bold leading-tight ${
                        isCurrent ? "text-[#e08600]" : "text-[var(--dim)]"}`}>
                        {title}
                      </span>
                      {!isCurrent && (<span className={`rounded-full px-2 py-px text-[10px] font-black uppercase tracking-wide ${
                        isCurrent ? "bg-[#ff9600] text-white"
                        : done ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                        : bonus && !locked ? "bg-[#fff3c4] text-[#7a5b00]"
                        : ujianTahap && !locked ? "bg-[#f3e8ff] text-[#7c3aed]"
                        : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                        {statusLabel}
                      </span>)}
                    </button>
                  </div>
                );
              })}
            </div>
            {/* Gerbang tahap di kaki tahapnya: mendaki ke atas, kamu
                melewati gerbang ini dulu, baru node-node tahap ini. */}
            <div
              className="mt-1.5 rounded-2xl px-3 py-2.5 text-white"
              style={{ background: "var(--accent-dark)", boxShadow: "0 4px 0 var(--accent)" }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/25 font-display text-[17px] font-bold"
                >
                  {stageComplete ? <Check size={19} strokeWidth={3} /> : stageNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-[15px] font-bold leading-tight">{stage}</h3>
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] font-semibold leading-snug opacity-95">{desc}</p>
                </div>
                <span className="shrink-0 rounded-full bg-white/25 px-2 py-0.5 text-[12px] font-black">
                  {stageDone}/{stageTotal} pelajaran inti tahap ini
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/30"
                role="progressbar"
                aria-valuenow={stageTotal ? Math.round((stageDone / stageTotal) * 100) : 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${stage}: ${stageDone} dari ${stageTotal} pelajaran inti tahap ini selesai`}
              >
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${stageDone > 0 && stageTotal ? Math.max(3, (stageDone / stageTotal) * 100) : 0}%` }}
                />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[12px] font-bold">
                <ArrowUp size={14} aria-hidden="true" /> {stageStatus}
                {stageNumber > 1 ? ` · Masuk tahap ini lewat Ujian Tahap ${stageNumber - 1} dulu` : ""}
                {(() => {
                  const ujian = nodes.find(({ node }) => node.kind === "checkpoint"
                    && node.checkpoint.kind === "evaluasi");
                  if (!ujian) return "";
                  const sisa = nodes.filter(({ node }) => node.kind === "lesson"
                    && !state.completed[node.id]).length;
                  return stageExamPassed(state, ujian.node.kind === "checkpoint" ? ujian.node.checkpoint : ujian.node.lesson as never)
                    ? ` · ${ujian.node.kind === "checkpoint" ? ujian.node.checkpoint.title : ""} sudah lulus`
                    : ` · ${ujian.node.kind === "checkpoint" ? ujian.node.checkpoint.title : ""}: ${sisa} pelajaran lagi, lulus skor 70`;
                })()}
              </p>
            </div>
          </section>
        );
      })}

      {/* Titik mulai di paling bawah: awal pendakian */}
      <div className="eq-card mt-3 flex items-center gap-2.5 p-3">
        <span
          aria-hidden="true"
          className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
          style={{ background: "var(--accent)", "--node-shadow": "var(--accent-dark)" } as React.CSSProperties}
        >
          <Flag size={19} fill="currentColor" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold leading-tight">Titik mulai</p>
          <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--dim)]">
            Satu-dua kata dulu, naik tahap demi tahap.
          </p>
        </div>
        <span className="flex shrink-0 items-end gap-1" aria-hidden="true">
          <Mascot size={38} mood="encourage" />
          <NamedAvatar guide="you" mood="happy" size={30} />
        </span>
      </div>

      </div>

      {/* Satu pintu melayang r50: hanya Posisi saya + Lanjut, ramping
          dan di dalam margin layar; Perpustakaan cukup dari tab di
          atas peta. Isi peta diberi ruang bawah secukupnya (pb-28)
          supaya kartu/node terakhir tidak tertutup bar ini, tanpa
          menyisakan area kosong besar di bawah Titik mulai. */}
      <div
        className="pointer-events-none fixed inset-x-0 z-40"
        style={{ bottom: "calc(4.9rem + var(--eq-bottom-clearance))" }}
      >
        <div className="mx-auto flex w-full max-w-xl items-stretch gap-2 px-4 md:max-w-[680px] lg:max-w-[840px]">
          <button
            type="button"
            onClick={() => scrollToCurrent(true)}
            aria-label="Ke posisi saya di Peta Kursus"
            className="pointer-events-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 border-[var(--accent)] bg-[var(--surface)] text-[var(--good-text)] shadow-lg"
          >
            <MapPin size={21} aria-hidden="true" />
          </button>
          <button
            type="button"
            data-sound="primary"
            onClick={onTeacherStep}
            aria-label={`Lanjut belajar: ${step.title}, langkah yang sama dengan tombol Lanjut Beranda`}
            className="btn3d pointer-events-auto flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-3 font-display text-[16px] font-bold text-white shadow-lg"
          >
            <Play size={20} fill="currentColor" aria-hidden="true" />
            <span className="truncate">
              {pos.done === 0 && step.kind === "lesson" ? "Mulai" : "Lanjut"}: {step.title}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================ BELAJAR: PERPUSTAKAAN (r47) ============================
// Perpustakaan ATAS KE BAWAH per tingkatan, seperti membaca daftar
// tingkatan: Tingkatan A1 di paling atas, lalu A2, B1, B2, C1, dan
// Puncak di paling bawah. Semua 119 unit selalu ada di halaman dan
// terlihat saat digeser — tidak ada lagi peta bawah-ke-atas dengan
// placeholder garis putus-putus kosong (bug r46: dari atas hanya
// Puncak + garis yang terlihat, unitnya puluhan ribu piksel di bawah
// jendela render). Ringan di HP: kartu unit memakai content-visibility
// (browser melewati render kartu di luar layar) dan pelajaran hanya
// dirender saat unit dibuka. Kunci/progres persis aturan lama
// (isUnlocked), posisi pengguna ditandai dan unitnya terbuka duluan.

const LIBRARY_LEVELS: { cefr: string; label: string }[] = [
  { cefr: "A1", label: "Pemula" },
  { cefr: "A2", label: "Dasar" },
  { cefr: "B1", label: "Menengah" },
  { cefr: "B2", label: "Menengah atas" },
  { cefr: "C1", label: "Mahir" },
];

function LearnScreen({
  state, step, onOpenVerb, onOpenBank, onOpenVideo, onOpenLesson, onExam, onLocked, onTeacherStep,
  onCheckpoint, onReview, onOpenTranslator,
}: {
  state: GameState;
  step: TeacherStep;
  onOpenVerb: () => void;
  onOpenBank: () => void;
  onOpenVideo: () => void;
  onOpenLesson: (l: FlatLesson) => void;
  onExam: (unitId: string) => void;
  onLocked: (message?: string) => void;
  /** Langkah satu pintu yang sama persis dengan tombol Lanjut Beranda. */
  onTeacherStep: () => void;
  onCheckpoint: (cp: TeacherCheckpoint, lesson: FlatLesson) => void;
  onReview: () => void;
  onOpenTranslator: () => void;
}) {
  const [mode, setMode] = useState<"kursus" | "perpustakaan">("kursus");
  const current = nextLesson(state);
  // Langkah satu pintu yang sama dengan tombol Lanjut di Beranda: bila
  // yang menunggu review/ulangan/video/bicara, peta mengatakannya,
  // bukan pura-pura pelajaran ini langkah sekarang.
  const teacherStep = step;
  const allDone = ALL_LESSONS.every((l) => state.completed[l.id]);
  const [levelFilter, setLevelFilter] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [openUnits, setOpenUnits] = useState<ReadonlySet<string>>(
    () => new Set([current.unit.id]),
  );
  const currentUnitRef = useRef<HTMLDivElement>(null);
  // r88 P0 HP lemah: Perpustakaan 119 unit dulu dirender utuh
  // sekaligus. Sekarang jendela ±12 unit di sekitar posisi
  // gulir yang dirender utuh; unit tertutup yang jauh
  // diruntuhkan jadi spacer setinggi persis sama (kartu 68px
  // + jarak 8px). Unit terbuka dan unit posisi pengguna
  // selalu utuh. Cari/saring tetap melintasi semua 119 unit.
  const JENDELA_UNIT = 12;
  const [pusatUnit, setPusatUnit] = useState(0);
  const pusatUnitRef = useRef(0);
  const unitRafRef = useRef(0);
  const libraryScrollRef = useRef<HTMLDivElement>(null);
  const posisiSayaRef = useRef(false);
  const geserPusatUnit = (at: number) => {
    pusatUnitRef.current = at;
    setPusatUnit(at);
  };

  const lessonsByUnit = useMemo(() => {
    const map = new Map<string, FlatLesson[]>();
    for (const lesson of ALL_LESSONS) {
      const list = map.get(lesson.unit.id);
      if (list) list.push(lesson);
      else map.set(lesson.unit.id, [lesson]);
    }
    return map;
  }, []);
  const gateTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of ALL_LESSONS) {
      map.set(lesson.unit.cefr, (map.get(lesson.unit.cefr) ?? 0) + 1);
    }
    return map;
  }, []);
  const gateDone = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of ALL_LESSONS) {
      if (state.completed[lesson.id]) {
        map.set(lesson.unit.cefr, (map.get(lesson.unit.cefr) ?? 0) + 1);
      }
    }
    return map;
  }, [state.completed]);
  // Kunci persis aturan game.ts (r21): posisi jalur inti dan semua di
  // bawahnya terbuka, perpustakaan terbuka sampai level yang dipelajari.
  const lessonUnlocked = (lesson: FlatLesson): boolean =>
    isUnlocked(state, lesson.index);

  const q = query.trim().toLowerCase();
  const visibleUnits = UNITS
    .map((unit, at) => ({ unit, nomor: at + 1 }))
    .filter(({ unit, nomor }) =>
      (levelFilter === "Semua" || unit.cefr === levelFilter)
      && (!q
        || unit.title.toLowerCase().includes(q)
        || unit.desc.toLowerCase().includes(q)
        || `unit ${nomor}`.includes(q)))
    .map((entry, at) => ({ ...entry, at }));
  const onLibraryScroll = () => {
    if (unitRafRef.current) return;
    unitRafRef.current = requestAnimationFrame(() => {
      unitRafRef.current = 0;
      const wadah = libraryScrollRef.current;
      if (!wadah || visibleUnits.length === 0) return;
      const frac = Math.min(1, Math.max(0,
        (wadah.scrollTop + wadah.clientHeight / 2) / Math.max(1, wadah.scrollHeight)));
      const at = Math.round(frac * (visibleUnits.length - 1));
      if (Math.abs(at - pusatUnitRef.current) > 6) geserPusatUnit(at);
    });
  };

  useEffect(() => {
    // Posisi saya mengosongkan cari/saring DAN memusatkan
    // jendela ke unit pengguna; reset ini tidak boleh menimpanya.
    if (posisiSayaRef.current) { posisiSayaRef.current = false; return; }
    geserPusatUnit(0);
    if (libraryScrollRef.current) libraryScrollRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, levelFilter]);

  const toggleUnit = (unitId: string, at?: number) => {
    if (at !== undefined) geserPusatUnit(at);
    setOpenUnits((prev) => {
      const next = new Set(prev);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

  if (mode === "kursus") {
    return (
      <CourseScreen
        state={state}
        step={step}
        onOpenLesson={onOpenLesson}
        onLocked={onLocked}
        onTeacherStep={onTeacherStep}
        onCheckpoint={onCheckpoint}
        onReview={onReview}
        onOpenTranslator={onOpenTranslator}
        onOpenLibrary={() => setMode("perpustakaan")}
      />
    );
  }

  return (
    <div
      ref={libraryScrollRef}
      onScroll={onLibraryScroll}
      className="h-full min-h-0 overflow-y-auto overscroll-contain py-4 pb-28"
      data-library-scroll="true"
      data-library-window-size={JENDELA_UNIT * 2 + 1}
      data-library-total={visibleUnits.length}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-bold leading-tight">Perpustakaan</h2>
          <p className="text-sm font-semibold text-[var(--dim)]">
            Jalur kursusmu: {coreProgress(state).done}/{coreProgress(state).total} pelajaran
            selesai (angka yang sama dengan Beranda &amp; Peta Kursus).
            Perpustakaan ini {UNITS.length} unit · {ALL_LESSONS.length} pelajaran
            opsional tambahan, dari atas (A1) turun ke bawah (C1).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            posisiSayaRef.current = true;
            setLevelFilter("Semua");
            setQuery("");
            geserPusatUnit(Math.max(0, UNITS.findIndex((u) => u.id === current.unit.id)));
            setOpenUnits((prev) => new Set(prev).add(current.unit.id));
            setTimeout(() => {
              currentUnitRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 80);
          }}
          className="shrink-0 rounded-full border-2 border-b-4 border-[var(--blue)] bg-[var(--info-bg)] px-3.5 py-2 font-display text-sm font-bold text-[var(--info-text)]"
        >
          Posisi saya
        </button>
      </div>
      <button
        type="button"
        onClick={() => setMode("kursus")}
        aria-label="Kembali ke Jalur Kursus, urutan yang sama dengan tombol Lanjut Beranda"
        className="mt-3 w-full rounded-2xl bg-[var(--accent)] px-3 py-2.5 font-display font-bold text-white"
      >
        ← Jalur Kursus
      </button>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenVerb}
          aria-label="Buka Belajar Verb, kata kerja verb 1 verb 2 verb 3"
          className="eq-tile flex items-center gap-2 bg-[#f3e8ff] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[#5b21b6]"
          style={{ borderBottomColor: "#a560d8" }}
        >
          <Repeat size={20} className="shrink-0" /> Belajar Verb
        </button>
        <button
          type="button"
          onClick={onOpenBank}
          aria-label={`Buka Kamus Bank Kata, ${BANK_TOTAL} entri rujukan per tema dan level A1 sampai C1, bukan target jalur kursus`}
          className="eq-tile flex items-center gap-2 bg-[var(--info-bg)] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[var(--info-text)]"
          style={{ borderBottomColor: "var(--blue-dark)" }}
        >
          <BookOpen size={20} className="shrink-0" /> Kamus Bank Kata · {BANK_TOTAL} entri
        </button>
      </div>
      <button
        type="button"
        onClick={onOpenVideo}
        aria-label="Buka Video Tutorial, video guru sungguhan level A1 sampai C1 yang diputar langsung di dalam aplikasi"
        className="eq-tile mt-2.5 flex w-full items-center gap-2 bg-[#ffe9e9] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[#8c1d1d]"
        style={{ borderBottomColor: "#d33131" }}
      >
        <MonitorPlay size={20} className="shrink-0" /> Video Tutorial · guru sungguhan, diputar di sini
      </button>

      {/* Cari + saring tingkatan: 119 unit tetap gampang ditemukan di HP */}
      <label className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <Search size={18} className="shrink-0 text-[var(--dim)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari unit, mis. keluarga, kerja, unit 12"
          aria-label="Cari unit Perpustakaan"
          className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:text-[var(--dim)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian unit"
            className="shrink-0 rounded-full p-1 text-[var(--dim)]"
          >
            <X size={18} />
          </button>
        )}
      </label>
      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Saring tingkatan Perpustakaan">
        {["Semua", ...LIBRARY_LEVELS.map((l) => l.cefr)].map((cefr) => {
          const levelLabel = LIBRARY_LEVELS.find((l) => l.cefr === cefr)?.label;
          const count = cefr === "Semua"
            ? UNITS.length
            : UNITS.filter((u) => u.cefr === cefr).length;
          const active = levelFilter === cefr;
          return (
            <button
              key={cefr}
              type="button"
              onClick={() => setLevelFilter(cefr)}
              aria-pressed={active}
              aria-label={cefr === "Semua" ? `Tampilkan semua tingkatan, ${count} unit` : `Tampilkan tingkatan ${cefr} ${levelLabel}, ${count} unit`}
              className={`rounded-full border-2 px-3 py-1.5 font-display text-sm font-bold ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}
            >
              {cefr === "Semua" ? "Semua" : `${cefr} ${levelLabel}`} · {count}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[13px] font-semibold text-[var(--dim)]" aria-live="polite">
        Menampilkan {visibleUnits.length} dari {UNITS.length} unit
        {levelFilter !== "Semua" ? ` tingkatan ${levelFilter}` : ""}
        {q ? ` untuk "${query.trim()}"` : ""}. Ketuk unit untuk membuka pelajarannya.
      </p>

      {visibleUnits.length === 0 && (
        <div className="eq-card mt-4 p-4 text-center">
          <p className="font-display font-bold">Tidak ada unit yang cocok.</p>
          <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
            Coba kata lain, atau tampilkan semua tingkatan lagi.
          </p>
          <button
            type="button"
            onClick={() => { setQuery(""); setLevelFilter("Semua"); }}
            className="btn3d mt-3 rounded-2xl bg-[var(--accent)] px-4 py-2.5 font-display font-bold text-white"
          >
            Tampilkan semua unit
          </button>
        </div>
      )}

      {LIBRARY_LEVELS.map(({ cefr, label }) => {
        const levelUnits = visibleUnits.filter(({ unit }) => unit.cefr === cefr);
        if (levelUnits.length === 0) return null;
        const total = gateTotals.get(cefr) ?? 0;
        const doneCount = gateDone.get(cefr) ?? 0;
        // r88 jendela unit: unit tertutup jauh dari posisi gulir
        // diruntuhkan jadi spacer (kartu 68px + jarak 8px).
        type BarisUnit =
          | { jenis: "spacer"; kunci: string; jumlah: number; tinggi: number }
          | { jenis: "unit"; unit: (typeof levelUnits)[number]["unit"]; nomor: number; at: number };
        const barisUnit: BarisUnit[] = [];
        for (const entry of levelUnits) {
          const jauh = !openUnits.has(entry.unit.id)
            && entry.unit.id !== current.unit.id
            && Math.abs(entry.at - pusatUnit) > JENDELA_UNIT;
          if (!jauh) {
            barisUnit.push({ jenis: "unit", ...entry });
            continue;
          }
          const terakhir = barisUnit[barisUnit.length - 1];
          if (terakhir?.jenis === "spacer") {
            terakhir.jumlah += 1;
            terakhir.tinggi += 68 + 8;
          } else {
            barisUnit.push({
              jenis: "spacer", kunci: `unit-spacer-${entry.unit.id}`,
              jumlah: 1, tinggi: 68,
            });
          }
        }
        return (
          <section key={cefr} aria-label={`Tingkatan ${cefr} ${label}`} className="mt-5">
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface2)] px-3.5 py-2.5">
              <h3 className="min-w-0 font-display text-[17px] font-bold leading-tight">
                Tingkatan {cefr} · {label}
              </h3>
              <span className="shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[13px] font-black text-[var(--dim)]">
                Perpustakaan opsional {doneCount}/{total}
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              {barisUnit.map((baris) => {
                if (baris.jenis === "spacer") {
                  return (
                    <div
                      key={baris.kunci}
                      data-library-placeholder="true"
                      data-library-placeholder-count={baris.jumlah}
                      aria-hidden="true"
                      style={{ height: baris.tinggi }}
                    />
                  );
                }
                const { unit, nomor, at } = baris;
                const unitLessons = lessonsByUnit.get(unit.id) ?? [];
                const unitDone = unitLessons.filter((l) => state.completed[l.id]).length;
                const unitComplete = unitLessons.length > 0 && unitDone === unitLessons.length;
                const anyOpen = unitLessons.some(
                  (l) => state.completed[l.id] || lessonUnlocked(l),
                );
                const isCurrentUnit = !allDone && current.unit.id === unit.id;
                const open = openUnits.has(unit.id);
                return (
                  <div
                    key={unit.id}
                    ref={isCurrentUnit ? currentUnitRef : undefined}
                    className={`eq-card overflow-hidden ${
                      isCurrentUnit ? "border-[var(--accent)]" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleUnit(unit.id, at)}
                      aria-expanded={open}
                      aria-label={`Unit ${nomor}: ${unit.title}, tingkatan ${unit.cefr}, ${unitDone} dari ${unitLessons.length} pelajaran selesai${isCurrentUnit ? ", posisi kamu di unit ini" : ""}${anyOpen ? "" : ", masih terkunci"}. Ketuk untuk ${open ? "menutup" : "membuka"} pelajarannya.`}
                      className="flex h-[63px] w-full items-center gap-3 px-3 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold"
                        style={{
                          background: unitComplete ? "var(--accent)" : isCurrentUnit ? "#ff9600" : anyOpen ? "var(--surface)" : "var(--locked)",
                          color: unitComplete || isCurrentUnit ? "#fff" : anyOpen ? "var(--accent-dark)" : "var(--locked-icon)",
                          border: anyOpen && !unitComplete && !isCurrentUnit ? "2px solid var(--accent)" : undefined,
                          boxShadow: `0 3px 0 ${unitComplete ? "var(--accent-dark)" : isCurrentUnit ? "#e08600" : anyOpen ? "var(--border)" : "var(--locked-shadow)"}`,
                        }}
                      >
                        {nomor}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[16px] font-bold leading-tight">
                          {unit.title}
                        </span>
                        <span className="block truncate text-[13px] font-semibold text-[var(--dim)]">
                          {isCurrentUnit
                            ? `Kamu di sini · ${current.title}`
                            : `Unit ${nomor} · ${unit.cefr} · ${unitDone}/${unitLessons.length} selesai · ${unit.desc}`}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-black ${
                          unitComplete
                            ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                            : anyOpen
                              ? "bg-[var(--surface2)] text-[var(--dim)]"
                              : "bg-[var(--locked)] text-[var(--locked-icon)]"}`}
                      >
                        {unitComplete ? "Tuntas" : anyOpen ? `${unitDone}/${unitLessons.length}` : "Terkunci"}
                      </span>
                      <ChevronDown
                        size={20}
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--dim)] transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && (
                      <div className="border-t-2 border-[var(--border)] px-2 py-2">
                        <div className="grid gap-1.5">
                          {unitLessons.map((lesson, at) => {
                            const done = state.completed[lesson.id];
                            const unlocked = lessonUnlocked(lesson);
                            const isCurrent = !allDone && current.id === lesson.id;
                            const LessonIcon = done ? Check : unlocked ? Star : Lock;
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                aria-label={
                                  isCurrent
                                    ? `Kamu di sini: ${lesson.title}, bintang yang terbuka di posisimu. Ketuk untuk langkah yang sama dengan tombol Beranda.`
                                    : done
                                      ? `${lesson.title}, selesai, ${done.stars} bintang. Ketuk untuk mengulang.`
                                      : unlocked
                                        ? `${lesson.title}. Ketuk untuk mulai.`
                                        : `${lesson.title}, masih terkunci. Selesaikan pelajaran sebelumnya dulu.`
                                }
                                onClick={() => (isCurrent
                                  ? onTeacherStep()
                                  : unlocked || done
                                    ? onOpenLesson(lesson)
                                    : onLocked(`"${lesson.title}" masih terkunci. Perpustakaan terbuka sampai tingkatan yang sedang kamu pelajari; lanjutkan Jalur Kursus dulu, nanti unit ini terbuka sendiri.`))}
                                className={`flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left ${
                                  isCurrent
                                    ? "border-2 border-[var(--accent)] bg-[var(--good-bg)]"
                                    : "bg-[var(--surface2)]"}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                  style={{
                                    background: done ? "var(--accent)" : isCurrent ? "#ff9600" : unlocked ? "var(--surface)" : "var(--locked)",
                                    color: done || isCurrent ? "#fff" : unlocked ? "var(--accent-dark)" : "var(--locked-icon)",
                                    border: unlocked && !done && !isCurrent ? "2px solid var(--accent)" : undefined,
                                    "--node-shadow": done ? "var(--accent-dark)" : isCurrent ? "#e08600" : unlocked ? "var(--border)" : "var(--locked-shadow)",
                                  } as React.CSSProperties}
                                >
                                  <LessonIcon size={19} strokeWidth={2.6} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  {isCurrent && (
                                    <span className="block font-display text-[12px] font-bold uppercase tracking-wide text-[var(--accent-dark)]">
                                      Kamu di sini · {teacherStep.kind === "lesson" ? "mulai" : teacherStep.title}
                                    </span>
                                  )}
                                  <span className={`block font-display text-[15px] font-bold leading-tight ${done || unlocked ? "" : "text-[var(--dim)]"}`}>
                                    {at + 1}. {lesson.title}
                                  </span>
                                  <span className="block text-[12px] font-bold leading-tight text-[var(--dim)]">
                                    {isCurrent ? "Langkahmu sekarang" : done ? "Selesai · boleh diulang" : unlocked ? "Terbuka" : "Terkunci · selesaikan jalur dulu"}
                                  </span>
                                  {done && (
                                    <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
                                      {[1, 2, 3].map((n) => (
                                        <Star
                                          key={n}
                                          size={13}
                                          className={n <= done.stars ? "text-[var(--gold)]" : "text-[var(--border)]"}
                                          fill="currentColor"
                                        />
                                      ))}
                                    </span>
                                  )}
                                </span>
                                {isCurrent && <Mascot size={36} mood="happy" />}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-label={
                              unitComplete
                                ? state.exams[unit.id]?.passed
                                  ? `Ujian Pengulangan ${unit.title}, sudah lulus skor terbaik ${state.exams[unit.id]?.best}. Ketuk untuk mengulang ujian.`
                                  : unit.id === "u1"
                                    ? `Ujian Akhir Unit 1 ${unit.title} siap: 8 tugas dengan teman baru. Ketuk untuk mulai.`
                                    : `Ujian Pengulangan ${unit.title} siap: 12 soal campuran materi unit ini. Ketuk untuk mulai.`
                                : `Ujian Pengulangan ${unit.title} belum terbuka. Selesaikan ${unitLessons.length - unitDone} pelajaran lagi di unit ini.`
                            }
                            onClick={() =>
                              unitComplete
                                ? onExam(unit.id)
                                : onLocked(
                                    `Ujian Pengulangan terbuka setelah semua pelajaran unit "${unit.title}" selesai (${unitDone}/${unitLessons.length}). Belajar berikutnya tidak terkunci oleh ujian.`,
                                  )
                            }
                            className="flex w-full items-center gap-2.5 rounded-2xl bg-[var(--surface2)] px-2.5 py-2 text-left"
                          >
                            <span
                              aria-hidden="true"
                              className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                              style={{
                                background: unitComplete ? "var(--gold)" : "var(--locked)",
                                color: unitComplete ? "#5c4300" : "var(--locked-icon)",
                                "--node-shadow": unitComplete ? "var(--gold-dark)" : "var(--locked-shadow)",
                              } as React.CSSProperties}
                            >
                              {unitComplete ? <GraduationCap size={20} /> : <Lock size={17} />}
                            </span>
                            <span className="min-w-0 flex-1 font-display text-[15px] font-bold leading-tight">
                              {unitComplete
                                ? state.exams[unit.id]?.passed
                                  ? `Ujian lulus · ${state.exams[unit.id]?.best} · ulangi?`
                                  : state.exams[unit.id]
                                    ? `Ujian Pengulangan · terakhir ${state.exams[unit.id]?.last}`
                                    : "Ujian Pengulangan · siap!"
                                : `Ujian Pengulangan · ${unitDone}/${unitLessons.length} pelajaran`}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Puncak di paling bawah: akhir tingkatan, bukan di atas */}
      <div className="mt-6 flex flex-col items-center rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-center">
        <span
          className={`node3d flex h-[52px] w-[52px] items-center justify-center rounded-full ${
            allDone ? "text-[#5c4300]" : "text-[var(--locked-icon)]"
          }`}
          style={{
            background: allDone ? "var(--gold)" : "var(--locked)",
            "--node-shadow": allDone ? "var(--gold-dark)" : "var(--locked-shadow)",
          } as React.CSSProperties}
          aria-hidden="true"
        >
          <Crown size={26} />
        </span>
        <p className="mt-2 font-display text-[17px] font-bold leading-tight">
          {allDone ? "Puncak tercapai! Semua tingkatan selesai." : "Puncak: Mahir Berbahasa Inggris"}
        </p>
        <p className="mt-1 max-w-sm text-sm font-semibold text-[var(--dim)]">
          Sesudah Tingkatan C1 di atas. Menyelesaikan perpustakaan adalah fondasi
          kuat, bukan sertifikat C1 resmi.
        </p>
      </div>
    </div>
  );
}

// ============================ LATIHAN ============================
// Satu saran Qori satu baris + 3 Pilihan Cepat sebagai baris ramping.
// Latihan lain dilipat tanpa kartu di dalam kartu. Academy dan situasi
// bicara ada di menu Bicara. Hearts unlimited, tanpa mata uang.

function PracticeScreen({
  state, weak, onStart, onOpenBank, onPlacement,
}: {
  state: GameState;
  weak: { type: string; label: string; wrong: number } | null;
  onStart: (id: string) => void;
  onOpenBank: () => void;
  onPlacement: () => void;
}) {
  const recommendation = adaptiveRecommendation(state);
  const level = cefrEstimate(state);
  const [freeSkill, setFreeSkill] = useState<SkillId>("vocabulary");
  const [freeLevel, setFreeLevel] = useState<string>(level);
  const examStatuses = unitExamStatuses(state);
  const readyExams = examStatuses.filter((u) => u.ready);
  const nextExamInfo = nextExam(state);
  const [examUnit, setExamUnit] = useState<string>(
    () => nextExam(state).ready?.unitId ?? readyExams[readyExams.length - 1]?.unitId ?? "",
  );

  const SKILLS: { id: SkillId; label: string }[] = [
    { id: "vocabulary", label: "Kosakata" },
    { id: "grammar", label: "Grammar" },
    { id: "listening", label: "Listening" },
    { id: "speaking", label: "Bicara" },
    { id: "reading", label: "Reading" },
    { id: "writing", label: "Writing" },
    { id: "translation", label: "Terjemahan" },
    { id: "sentence", label: "Susun Kalimat" },
  ];

  function row(args: {
    id: string; title: string; desc: string; meta: string;
    color: string; dark: string; icon: LucideIcon; badge?: string;
  }) {
    const RowIcon = args.icon;
    return (
      <button
        key={args.id}
        type="button"
        aria-label={`Mulai ${args.title}. ${args.desc}. ${args.meta}.`}
        onClick={() => onStart(args.id)}
        className="eq-row flex w-full items-center gap-3 px-3 py-3 text-left"
      >
        <span
          className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white"
          style={{ background: args.color, "--node-shadow": args.dark } as React.CSSProperties}
        >
          <RowIcon size={24} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 font-display text-base font-bold leading-tight">
            {args.title}
            {args.badge && (
              <span className="rounded-full bg-[var(--red)] px-2 py-0.5 text-xs font-black text-white">{args.badge}</span>
            )}
          </span>
          <span className="block text-[13px] font-semibold leading-snug text-[var(--dim)]">
            {args.desc} · {args.meta}
          </span>
        </span>
        <Play size={20} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>
    );
  }

  function fold(title: string, desc: string, children: React.ReactNode) {
    return (
      <details className="border-t-2 border-[var(--border)]">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-tight">{title}</span>
            <span className="block text-sm font-semibold text-[var(--dim)]">{desc}</span>
          </span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="grid min-w-0 gap-2.5 pb-4 [&>*]:min-w-0">{children}</div>
      </details>
    );
  }

  const dueItems = courseDueSrs(state);
  const due = dueItems.length;

  return (
    <div className="py-4">
      <h2 className="font-display text-[26px] font-bold leading-tight">Latihan</h2>
      <div className="mt-2">
        <SpeechRow guide="qori" mood="encourage" size={48}>
          <p className="font-semibold leading-snug">
            {recommendation.reason}
            {weak ? ` Kamu paling sering salah di ${weak.label}.` : ""}
          </p>
        </SpeechRow>
      </div>

      <h3 className="mt-4 font-display text-xl font-bold">Pilihan Cepat</h3>
      <div className="mt-2 grid gap-2.5">
        {row({
          id: "quick", title: "Latihan Cepat",
          desc: "Fokus materi terakhirmu, soal berganti tiap sesi",
          meta: `6 soal · ±3 menit · tingkat ${difficultyLabel(state.difficulty)}`,
          color: "#ffc800", dark: "#e0a800", icon: Zap,
        })}
        {row({
          id: "challenge", title: "Tantangan Campuran",
          desc: "Campuran materi terbuka, Bank Kata, dan verb",
          meta: `10 soal · ±6 menit · tingkat ${difficultyLabel(state.difficulty)}`,
          color: "#58cc02", dark: "#46a302", icon: Dumbbell,
        })}
        {row({
          id: "reading", title: "Reading Corner",
          desc: "20 bacaan bertingkat A1–C1, kata sulit dalam kalimat dulu, kata ulanganmu muncul lagi",
          meta: "satu tombol Lanjut · kata baru masuk Review Ingatan",
          color: "#1cb0f6", dark: "#1899d6", icon: Library,
        })}
        {row({
          id: "writing", title: "Writing Studio",
          desc: "31 tugas menulis bebas A1–C1, contoh dan rumus dulu, kata ulanganmu bisa dipakai lagi",
          meta: "satu tombol Lanjut · perbaiki lalu tulis ulang · masuk Review Ingatan",
          color: "#ff86d0", dark: "#d95fb2", icon: PenLine,
        })}
        {row({
          id: "verb", title: "Kuis Verb",
          desc: "Kata kerja verb 1, 2, 3: go → went → gone",
          meta: "8 soal · ±5 menit",
          color: "#ce82ff", dark: "#a560d8", icon: Repeat,
        })}
      </div>

      <button
        type="button"
        onClick={onOpenBank}
        aria-label={`Buka Kamus Bank Kata, ${BANK_TOTAL} entri rujukan per tema dan level A1 sampai C1, bukan target jalur kursus`}
        className="eq-row mt-2.5 flex w-full items-center gap-3 px-3 py-3 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--info-bg)] text-[var(--info-text)]">
          <BookOpen size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-base font-bold leading-tight">Bank Kata</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">
            Kamus rujukan {BANK_TOTAL} entri per tema untuk mencari kata, bukan target jalur; belajar utamanya lewat tombol Lanjut
          </span>
        </span>
        <Play size={20} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>

      {fold("Latihan per Kemampuan", "Kosakata, grammar, listening, bicara, menulis bebas, susun kalimat, review.", (
        <>
          {row({ id: "daily-vocabulary", title: "Kosakata", desc: "Kata dipakai dalam kalimat: dengar, lengkapi, tulis, ucapkan", meta: "8 soal · ±5 menit", color: "#ce82ff", dark: "#a560d8", icon: BookOpen })}
          {row({ id: "daily-grammar", title: "Grammar", desc: "Pola kalimat yang benar, dengan penjelasan", meta: "8 soal · ±5 menit", color: "#1cb0f6", dark: "#1899d6", icon: Library })}
          {row({ id: "listening", title: "Listening", desc: "Dengar tanpa teks dulu: kalimat & percakapan A1–C1, jawab, dikte, baru transkrip", meta: "satu audio · ±5 menit", color: "#00c2a8", dark: "#009e88", icon: Headphones })}
          {row({ id: "speaking", title: "Bicara", desc: "Ucapkan kalimat dengan mikrofon (atau ketik)", meta: "6 soal · ±5 menit", color: "#58cc02", dark: "#46a302", icon: Mic })}
          {row({ id: "daily-sentence", title: "Susun Kalimat", desc: "Susun kata acak menjadi kalimat yang benar", meta: "8 soal · ±5 menit", color: "#ff86d0", dark: "#d95fb2", icon: MessagesSquare })}
          {row({ id: "writing", title: "Menulis Bebas", desc: "Kalimat, pesan, email, cerita, pendapat, esai — dengan contoh dan rumus", meta: "satu tugas · ±5–20 menit", color: "#ff86d0", dark: "#d95fb2", icon: PenLine })}
          {row({
            id: "review", title: "Review Ingatan",
            desc: due > 0
              ? `Total antrean ${due} materi jatuh tempo, dikerjakan satu blok ${Math.min(8, due)} soal: kata muncul lagi dalam kalimat, cerita, dan percakapan.`
              : (state.srs ?? []).filter((m) => reviewItemUsable(m)).length > 0
                ? `${(state.srs ?? []).filter((m) => reviewItemUsable(m)).length} materi terjadwal (${SRS_SCHEDULE_LABEL}), belum ada yang jatuh tempo`
                : `Semua materi yang kamu jawab dijadwalkan diulang ${SRS_SCHEDULE_LABEL}`,
            meta: "±5 menit",
            color: "#ff4b4b", dark: "#d33131", icon: RotateCcw,
            badge: due > 0 ? `${due}` : undefined,
          })}
          {due > 0 && (
            <div className="rounded-2xl bg-[var(--surface2)] px-3.5 py-3" aria-label="Daftar antrean Review Ingatan dan alasannya">
              <p className="font-display text-sm font-bold">
                Total antrean review: {due} materi · blok ini {Math.min(8, due)} soal di bawah, lalu pelajaran baru jalan lagi.
              </p>
              <ul className="mt-1.5 grid gap-1">
                {dueItems.slice(0, 8).map((m) => (
                  <li key={m.key} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 text-[13px] font-semibold">
                    <span className="min-w-0 break-words">{m.en} = {m.id}</span>
                    <span className="break-words text-[var(--dim)]">{reviewQueueReason(m)}</span>
                  </li>
                ))}
              </ul>
              {due > 8 && (
                <p className="mt-1 text-[13px] font-semibold text-[var(--dim)]">
                  {due - 8} materi lain menunggu blok berikutnya, tidak menghalangi pelajaran baru. Total turun tiap materi blok ini selesai.
                </p>
              )}
            </div>
          )}
        </>
      ))}

      {fold("Sesi Lebih Panjang & Kelemahan", "10–45 menit, plus latihan untuk materi terlemahmu.", (
        <>
          {row({ id: "quick-10", title: "Latihan 10 Menit", desc: "Campuran seimbang materi terbuka", meta: "12 soal", color: "#ff9600", dark: "#e08600", icon: Zap })}
          {row({ id: "quick-15", title: "Latihan 15 Menit", desc: "Sesi campuran lebih dalam, tetap ringan", meta: "18 soal", color: "#ff4b4b", dark: "#d33131", icon: Flame })}
          {row({ id: "intensive-30", title: "Intensive 30 Menit", desc: "Campuran, listening, dan terjemahan", meta: "24 soal", color: "#2f7d00", dark: "#1f5600", icon: Dumbbell })}
          {row({ id: "intensive-45", title: "Intensive 45 Menit", desc: "Semua kemampuan bergantian", meta: "36 soal", color: "#0b4a6b", dark: "#07344d", icon: Mountain })}
          {row({
            id: "weakness", title: "Latih Kelemahanku",
            desc: weak
              ? `Fokus: ${weak.label} (salah ${weak.wrong} kali)`
              : "Qori memilihkan latihan yang paling kamu butuhkan",
            meta: "10 soal · ±8 menit",
            color: "#ff9600", dark: "#e08600", icon: Target,
          })}
        </>
      ))}

      {fold("Ujian Pengulangan & Tes", "Ujian setelah belajar satu unit, tes CEFR, simulasi, cek level.", (
        <>
          <div className="py-3">
            <p className="font-display text-lg font-bold leading-tight">Ujian Pengulangan Unit</p>
            <p className="text-sm font-semibold text-[var(--dim)]">
              Setelah satu unit selesai, uji ingatanmu: 12 soal campuran materi unit itu
              (Unit 1: 8 tugas ujian akhir dengan teman baru),
              hasil + pembahasan di akhir, yang salah masuk Review Ingatan.
              Lulus {EXAM_PASS_SCORE}+. Tidak mengunci belajar, boleh diulang kapan saja.
            </p>
            {readyExams.length > 0 ? (
              <>
                <label className="mt-2 block">
                  <span className="sr-only">Pilih unit yang sudah selesai untuk ujian pengulangan</span>
                  <select
                    value={examUnit}
                    onChange={(e) => setExamUnit(e.target.value)}
                    aria-label="Pilih unit yang sudah selesai untuk ujian pengulangan"
                    className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 font-display font-bold"
                  >
                    {readyExams.map((u) => (
                      <option key={u.unitId} value={u.unitId}>
                        {u.cefr} · {u.unitTitle}
                        {u.record?.passed
                          ? ` · lulus ${u.record.best}`
                          : u.record
                            ? ` · terakhir ${u.record.last}`
                            : " · belum ujian"}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => examUnit && onStart(`exam-unit-${examUnit}`)}
                  aria-label={examUnit === "u1"
                    ? "Mulai Ujian Akhir Unit 1, 8 tugas dengan teman baru"
                    : "Mulai Ujian Pengulangan unit terpilih, 12 soal"}
                  className="btn3d mt-2 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold uppercase tracking-wide text-white"
                >
                  Mulai Ujian Pengulangan
                </button>
              </>
            ) : (
              <p className="mt-2 rounded-2xl bg-[var(--surface2)] px-3.5 py-3 font-semibold text-[var(--dim)]">
                {nextExamInfo.next
                  ? `Ujian pertamamu terbuka setelah unit "${nextExamInfo.next.unitTitle}" selesai (${nextExamInfo.next.lessonsDone}/${nextExamInfo.next.lessonsTotal} pelajaran). Selesaikan pelajarannya di menu Belajar ya.`
                  : "Selesaikan satu unit dulu, lalu ujian pengulangannya terbuka di sini dan di peta."}
              </p>
            )}
          </div>
          <div className="py-3">
            <p className="font-display text-lg font-bold leading-tight">Ulangan &amp; Ujian Tahap</p>
            <p className="text-sm font-semibold text-[var(--dim)]">
              Datang sendiri di tombol Lanjut: ulangan tiap 4–5 pelajaran, dan setiap mau
              ganti tahap ada Ujian Tahap dulu — 14 soal kata, pola, dengar, baca, tulis,
              ucap; lulus 70 membuka tahap berikutnya, belum lulus boleh coba lagi tanpa
              hukuman. Materi yang kamu jawab diulang {SRS_SCHEDULE_LABEL};
              yang salah kembali ke awal dan muncul lagi hari itu juga.
            </p>
            <div className="mt-2 grid gap-1.5">
              {TEACHER_CHECKPOINTS.filter((c) => c.range).map((c) => {
                const rec = state.exams[c.id];
                const rentang = CORE_PATH.slice(c.range?.[0], c.range?.[1]);
                const selesaiRentang = rentang.filter((l) => state.completed[l.id]).length;
                const siap = c.kind === "evaluasi"
                  ? selesaiRentang >= rentang.length || Boolean(rec)
                  : selesaiRentang >= Math.ceil(rentang.length / 2);
                return (
                  <div key={c.id} className="flex items-center gap-2 rounded-2xl bg-[var(--surface2)] px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[15px] font-bold leading-tight">{c.title}</p>
                      <p className="text-[13px] font-semibold text-[var(--dim)]">
                        {rec ? `Terbaik ${rec.best} · terakhir ${rec.last} · ${rec.attempts} kali${c.kind === "evaluasi" ? (rec.passed ? " · lulus" : " · belum lulus") : ""}` : siap ? "Siap dikerjakan" : c.kind === "evaluasi" ? `Selesaikan tahapnya dulu (${selesaiRentang}/${rentang.length} pelajaran)` : "Belum sampai sini"}
                      </p>
                    </div>
                    {siap && (
                      <button
                        type="button"
                        onClick={() => onStart(`teacher-test-${c.id}`)}
                        aria-label={`${rec ? "Ulangi" : "Kerjakan"} ${c.title}`}
                        className="shrink-0 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-display text-sm font-bold text-white"
                      >
                        {rec ? "Ulangi" : "Mulai"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="py-3">
            <p className="font-display text-lg font-bold leading-tight">Tes per Level CEFR</p>
            <p className="text-sm font-semibold text-[var(--dim)]">Campuran materi satu level yang sudah terbuka · ±12 menit</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih level CEFR untuk tes">
              {["A1", "A2", "B1", "B2", "C1"].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  aria-label={`Mulai tes level ${lv}`}
                  onClick={() => onStart(`exam-cefr-${lv}`)}
                  className="rounded-full border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-4 py-2 font-display font-bold"
                >
                  Tes {lv}
                </button>
              ))}
            </div>
          </div>
          {row({ id: "exam-sim", title: "Simulasi Ujian", desc: "Campuran materi yang sudah kamu pelajari", meta: "20 soal · ±20 menit", color: "#0b4a6b", dark: "#07344d", icon: GraduationCap })}
          <button
            type="button"
            onClick={onPlacement}
            className="flex w-full items-center gap-3 py-3 text-left"
          >
            <span className="node3d flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--blue)] text-white" style={{ "--node-shadow": "var(--blue-dark)" } as React.CSSProperties}>
              <Compass size={24} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lg font-bold leading-tight">Cek Level Saya</span>
              <span className="block text-sm font-semibold text-[var(--dim)]">11 soal, mengatur susahnya soal latihan (fondasi A1–A2 menuju B1)</span>
            </span>
            <Play size={20} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
          </button>
        </>
      ))}

      {fold("Latihan Bebas", "Bebas memilih kemampuan dan tingkat kesulitan.", (
        <div className="py-3">
          <p className="font-display font-bold">Kemampuan</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih kemampuan latihan bebas">
            {SKILLS.map((skill) => (
              <button
                key={skill.id}
                type="button"
                aria-pressed={freeSkill === skill.id}
                onClick={() => setFreeSkill(skill.id)}
                className={`min-h-[44px] rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
                  freeSkill === skill.id
                    ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {skill.label}
              </button>
            ))}
          </div>
          <p className="mt-3 font-display font-bold">Tingkat kesulitan</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pilih tingkat kesulitan latihan bebas">
            {["A1", "A2", "B1", "B2", "C1"].map((lv) => (
              <button
                key={lv}
                type="button"
                aria-pressed={freeLevel === lv}
                aria-label={`Tingkat ${lv}`}
                onClick={() => setFreeLevel(lv)}
                className={`rounded-full border-2 border-b-4 px-4 py-2 font-display font-bold ${
                  freeLevel === lv
                    ? "border-[var(--accent-dark)] bg-[var(--good-bg)] text-[var(--good-text)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onStart(`skill-${freeSkill}-${freeLevel}`)}
            aria-label={`Mulai latihan bebas ${freeSkill} tingkat ${freeLevel}`}
            className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
          >
            Mulai Latihan Bebas
          </button>
        </div>
      ))}

      {Object.keys(state.weakness).length > 0 && fold("Peta Kemampuanmu", "Ketepatan jawabanmu per jenis latihan.", (
        <div className="grid gap-3 py-3">
          {Object.entries(state.weakness)
            .map(([type, w]) => ({ type, ...w, total: w.right + w.wrong }))
            .filter((w) => w.total > 0)
            .sort((a, b) => b.total - a.total)
            .map((w) => {
              const pct = Math.round((w.right / w.total) * 100);
              return (
                <div key={w.type}>
                  <div className="flex justify-between font-display text-sm font-bold">
                    <span>{TYPE_LABELS[w.type] ?? w.type}</span>
                    <span className="text-[var(--dim)]">{w.right}/{w.total} benar · {pct}%</span>
                  </div>
                  <ProgressBar pct={pct} height={10} color={pct >= 80 ? "var(--accent)" : pct >= 55 ? "var(--gold)" : "var(--red)"} />
                </div>
              );
            })}
        </div>
      ))}
    </div>
  );
}

// ============================ AI TUTOR ============================

/**
 * Indikator Qori menjawab yang jujur (r21): titik mengetik + detik yang
 * benar-benar berjalan + keterangan apa adanya. Tidak pura-pura streaming
 * (jawaban Qori berbentuk JSON utuh: balasan + koreksi + penjelasan,
 * jadi ditampilkan sekali saat lengkap), dan pengguna tahu aplikasi
 * berhenti menunggu paling lama sekitar 20 detik, bukan menggantung.
 */
function QoriTyping() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(
      () => setSeconds(Math.floor((Date.now() - started) / 1000)), 500);
    return () => clearInterval(timer);
  }, []);
  const note = seconds < 5
    ? "Qori sedang menjawab…"
    : seconds < 12
      ? "AI agak lambat kali ini, masih ditunggu…"
      : "Lama sekali — aplikasi berhenti menunggu di sekitar 20 detik, lalu kamu bisa coba lagi tanpa mengetik ulang.";
  return (
    <div className="flex items-start gap-2" role="status" aria-label="Qori sedang mengetik">
      <NamedAvatar guide="qori" mood="think" size={44} className="mt-0.5" />
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full bg-[var(--dim)]"
              style={{ animation: `typing-dot 1s ease-in-out ${i * 0.18}s infinite` }}
            />
          ))}
          <span className="ml-2 text-sm font-black tabular-nums text-[var(--dim)]">
            {seconds} dtk
          </span>
        </div>
        <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">{note}</p>
      </div>
    </div>
  );
}

function TutorScreen({
  state, messages, setMessages, onChatted, onModeChange,
}: {
  state: GameState;
  messages: TutorMessage[];
  setMessages: React.Dispatch<React.SetStateAction<TutorMessage[]>>;
  onChatted: () => void;
  onModeChange: (mode: TutorModeId) => void;
}) {
  const mode = (TUTOR_MODES.some((m) => m.id === state.tutorMode)
    ? state.tutorMode
    : "beginner") as TutorModeId;
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const updateOnline = () => setOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, []);
  const [input, setInput] = useState("");
  const [micOn, setMicOn] = useState(false);
  const [micNote, setMicNote] = useState("");
  const micStopRef = useRef<(() => void) | null>(null);
  // Keluar layar saat mikrofon tutor menyala: hentikan, jangan
  // tertinggal merekam/membuat musik pelan terus.
  useEffect(() => () => micStopRef.current?.(), []);
  const [confirmClear, setConfirmClear] = useState(false);
  const [failedText, setFailedText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const keyboard = useKeyboardInset();
  const level = cefrEstimate(state);
  const canMic = useMemo(() => recognitionSupported(), []);

  const send = useMutation({
    mutationFn: (message: string) =>
      api.tutorChat({
        message,
        level,
        name: state.name,
        mode,
        context: tutorContext(state),
        history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text.slice(0, 300) })),
      }),
    onSuccess: (data, message) => {
      setMessages((prev) => [...prev, data.message]);
      if (data.ok) {
        setFailedText("");
        onChatted();
      } else {
        // AI gagal di server: pesan tersimpan, tapi tidak ada XP.
        setFailedText(message);
      }
    },
    onError: (error, message) => {
      setFailedText(message);
      setMessages((prev) => [
        ...prev,
        {
          id: -Date.now(),
          role: "tutor",
          text: error instanceof Error && error.message
            ? `Maaf, AI belum bisa menjawab. ${error.message}`
            : "Maaf, aku sedang tidak bisa terhubung. Periksa koneksimu, lalu ketuk Coba kirim lagi di bawah.",
          correction: null,
          explanation: null,
          natural: null,
          created_at: new Date().toISOString(),
        },
      ]);
    },
  });

  const clear = useMutation({
    mutationFn: () => api.clearTutor({}),
    onSuccess: () => setMessages([]),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, send.isPending]);

  function submit(text: string, skipBubble = false) {
    const message = text.trim();
    if (!message || send.isPending) return;
    if (!skipBubble) {
      setMessages((prev) => [
        ...prev,
        {
          id: -Date.now(),
          role: "user",
          text: message,
          correction: null,
          explanation: null,
          natural: null,
          created_at: new Date().toISOString(),
        },
      ]);
    }
    setInput("");
    setFailedText("");
    send.mutate(message);
  }

  const quickPrompts = [
    "Hello! I want to practice English.",
    "How do I say 'saya lapar' in English?",
  ];

  return (
    <div className="py-4">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 text-sm font-semibold text-[var(--dim)]">
          Levelmu <strong>{level}</strong> · +5 XP per chat (maks. 25/hari) · butuh internet.
        </p>
        {messages.length > 0 && !confirmClear && (
          <button
            type="button"
            aria-label="Hapus riwayat chat"
            onClick={() => setConfirmClear(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <Trash2 size={20} />
          </button>
        )}
      </div>

      {confirmClear && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] p-3" role="alert">
          <p className="flex-1 font-semibold text-[var(--bad-text)]">Hapus seluruh riwayat chat dengan Qori?</p>
          <button
            type="button"
            onClick={() => { clear.mutate(); setConfirmClear(false); }}
            className="rounded-2xl bg-[var(--red)] px-3 py-2 font-display font-bold text-white"
          >
            Ya, hapus
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(false)}
            className="eq-card px-3 py-2 font-display font-bold"
          >
            Batal
          </button>
        </div>
      )}

      {!online && (
        <p className="mt-4 rounded-2xl border-2 border-[#ffd9a8] bg-[var(--warn-bg)] p-3 font-semibold text-[var(--warn-text)]" role="status">
          Kamu sedang offline. Qori butuh internet, tapi kamu tetap bisa belajar dari menu Belajar dan Latihan.
        </p>
      )}

      <details className="mt-2 border-b-2 border-[var(--border)]">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between py-2.5 font-display font-bold [&::-webkit-details-marker]:hidden">
          Ganti mode Qori
          <span className="flex items-center gap-1 text-sm font-semibold text-[var(--dim)]">
            {TUTOR_MODES.find((m) => m.id === mode)?.label}
            <ChevronDown size={18} />
          </span>
        </summary>
        <div className="pb-3" role="group" aria-label="Mode AI Tutor">
          <div className="chip-row">
            {TUTOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                aria-label={`Mode ${m.label}: ${m.desc}`}
                onClick={() => onModeChange(m.id)}
                className={`min-h-[44px] rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
                  mode === m.id
                    ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">
            {TUTOR_MODES.find((m) => m.id === mode)?.desc}
          </p>
        </div>
      </details>

      <div className="chip-row mt-3">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => submit(q)}
            disabled={send.isPending}
            className="min-h-[44px] rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm font-bold"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 pb-4" role="log" aria-live="polite" aria-label="Riwayat chat dengan Qori">
        {messages.length === 0 && !send.isPending && (
          <div className="py-2 text-center">
            <div className="flex items-end justify-center gap-3">
              <NamedAvatar guide="qori" mood="encourage" size={64} />
              <NamedAvatar guide="you" mood="think" size={52} />
            </div>
            <p className="mt-2 font-display text-lg font-bold">Mulai ngobrol dengan Qori</p>
            <p className="mx-auto mt-1 max-w-sm font-semibold text-[var(--dim)]">
              Tulis bahasa Inggris sebisamu, atau bahasa Indonesia juga boleh.
              Salah itu wajar, Qori membantu memperbaikinya dengan ramah.
            </p>
          </div>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex items-start justify-end gap-2">
              <div className="max-w-[78%] rounded-2xl rounded-tr-md bg-[var(--accent)] px-3.5 py-2.5 font-semibold text-white">
                {m.text}
              </div>
              <NamedAvatar guide="you" mood="happy" size={40} />
            </div>
          ) : (
            <div key={m.id} className="flex items-start gap-2">
              <NamedAvatar guide="qori" mood="happy" size={44} className="mt-0.5" />
              <div className="max-w-[85%] rounded-2xl rounded-bl-md border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                <p className="font-semibold leading-relaxed">{m.text}</p>
                <span className="mt-1 inline-flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Dengarkan balasan Qori"
                    onClick={() => speakMixed(m.text, 0.95)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-bold text-[var(--blue)]"
                  >
                    <Volume2 size={15} /> Dengarkan
                  </button>
                  <button
                    type="button"
                    aria-label="Berhenti mendengarkan balasan Qori"
                    onClick={() => stopSpeaking()}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-bold text-[var(--red)]"
                  >
                    Berhenti
                  </button>
                </span>
                {m.correction && (
                  <div className="mt-2 rounded-2xl bg-[var(--good-bg)] p-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[var(--good-text)]">Kalimat yang benar</p>
                    <p className="font-display font-bold text-[var(--good-text)]">{m.correction}</p>
                    <button
                      type="button"
                      aria-label="Dengarkan kalimat yang benar"
                      onClick={() => speak(m.correction as string)}
                      className="mt-0.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-bold text-[var(--good-text)]"
                    >
                      <Volume2 size={15} /> Dengarkan
                    </button>
                  </div>
                )}
                {m.explanation && (
                  <p className="mt-2 rounded-2xl bg-[var(--surface2)] p-3 text-sm font-semibold">
                    <span className="font-display font-bold">Penjelasan: </span>
                    {m.explanation}
                  </p>
                )}
                {m.natural && m.natural !== m.correction && (
                  <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                    <span className="font-display font-bold">Lebih natural: </span>“{m.natural}”
                  </p>
                )}
              </div>
            </div>
          ),
        )}
        {send.isPending && <QoriTyping />}
        <div ref={bottomRef} />
      </div>

      {failedText && !send.isPending && (
        <button
          type="button"
          onClick={() => submit(failedText, true)}
          className="btn3d mt-4 w-full rounded-2xl bg-[var(--blue)] px-4 py-3 font-display font-bold text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          Coba kirim lagi pesan terakhir
        </button>
      )}
      {micNote && <p className="mt-3 text-center font-semibold text-[var(--red)]">{micNote}</p>}

      <form
        className="eq-sticky-above-nav sticky z-20 mt-4 flex items-end gap-2 eq-card bg-[var(--surface)] p-2 shadow-lg"
        // r60 A3: saat keyboard HP terbuka kotak ketik tutor
        // menempel tepat di atas keyboard, bukan di baliknya.
        style={keyboard > 0 ? { bottom: keyboard + 8 } : undefined}
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Tulis pesan untuk AI Tutor</span>
          <input
            {...FIELDS.tutorChat.message}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis pesanmu…"
            aria-label="Tulis pesan untuk AI Tutor"
            autoComplete="off"
            autoCapitalize="sentences"
            onFocus={(e) => fokusDiAtasKeyboard(e.currentTarget)}
            className="w-full rounded-2xl bg-transparent px-3 py-2.5 font-semibold outline-none"
          />
        </label>
        {canMic && (
          <button
            type="button"
            aria-label={micOn ? "Berhenti mendengarkan" : "Bicara dengan mikrofon"}
            onClick={() => {
              if (micOn) {
                micStopRef.current?.();
                micStopRef.current = null;
                setMicOn(false);
                return;
              }
              setMicNote("");
              setMicOn(true);
              const stop = listenOnce(
                (t) => setInput(t),
                (msg) => setMicNote(msg),
                () => setMicOn(false),
              );
              micStopRef.current = stop;
              if (!stop) setMicOn(false);
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              micOn ? "bg-[var(--red)] text-white anim-pulse-ring" : "bg-[var(--surface2)] text-[var(--dim)]"
            }`}
          >
            <Mic size={20} />
          </button>
        )}
        <button
          type="submit"
          aria-label="Kirim pesan"
          disabled={!input.trim() || send.isPending}
          className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}

// ============================ PROFIL ============================

function ProfileScreen({
  state, lvl, doneCount, progressPct, onUpdate, onPlacement, onOpenShop, onToast, onReset,
  quests, onChoosePlan, onPlanStep, onTogglePlanStep,
}: {
  state: GameState;
  lvl: ReturnType<typeof levelOf>;
  doneCount: number;
  progressPct: number;
  onUpdate: (fn: (s: GameState) => GameState) => void;
  onPlacement: () => void;
  onOpenShop: () => void;
  onToast: (title: string, desc: string) => void;
  onReset: () => Promise<void>;
  quests: ReturnType<typeof dailyQuests>;
  onChoosePlan: (minutes: number) => void;
  onPlanStep: (action: string) => void;
  onTogglePlanStep: (stepId: string) => void;
}) {
  const m = mastery(state);
  const skills = skillStats(state);
  const [nameInput, setNameInput] = useState(state.name);
  // r63: nama satu sumber — bila nama berubah di tempat lain
  // (cek level/import), kolom Pengaturan ikut berubah.
  useEffect(() => { setNameInput(state.name); }, [state.name]);
  const [nameSaved, setNameSaved] = useState(false);
  const [view, setView] = useState<"ringkasan" | "pengaturan">("ringkasan");
  const [confirmReset, setConfirmReset] = useState(false);
  // Volume musik lokal selama slider digeser: gain berubah seketika,
  // tapi state aplikasi (render ulang semua layar + simpan progres)
  // hanya diperbarui saat geseran selesai.
  const [volumeDraft, setVolumeDraft] = useState<number | null>(null);
  const [resetting, setResetting] = useState(false);
  const [pendingImport, setPendingImport] = useState<GameState | null>(null);

  function exportProgress() {
    const payload = JSON.stringify(makeProgressExport(state), null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `progres-belajar-bahasa-inggris-${todayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    onToast("Progres diexport", "Simpan file-nya baik-baik. File ini tidak berisi kunci rahasia AI atau Musik Sendiri.");
  }

  async function readImportFile(file: File) {
    const imported = parseProgressImport(await file.text());
    if (!imported) {
      onToast("File tidak dikenal", "Itu bukan file progres Belajar Bahasa Inggris. Progresmu tidak berubah.");
      return;
    }
    setPendingImport(imported);
  }

  const core = coreProgress(state);

  return (
    <div className="py-4 pb-10">
      {/* Kepala Profil (r63 susunan vision): avatar + nama selalu di
          atas, sama di Ringkasan dan Pengaturan. */}
      <section className="eq-card mb-3 flex items-center gap-3 p-3.5" aria-label="Profil kamu">
        <NamedAvatar guide="you" mood="happy" size={60} />
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-display text-[20px] font-bold leading-tight">{state.name || "Petualang Bahasa Inggris"}</h2>
          <p className="text-sm font-bold text-[var(--dim)]">
            Level {lvl.level} · kemampuan sekitar {cefrEstimate(state)}
          </p>
          <div className="mt-1.5">
            <ProgressBar pct={lvl.pct} height={10} color="var(--accent)" />
            <p className="mt-1 text-xs font-bold text-[var(--dim)]">
              {lvl.into}/{lvl.need} XP menuju level berikutnya
              {state.freeze > 0 ? ` · ${state.freeze} pelindung streak` : ""}
            </p>
          </div>
        </div>
      </section>
      {/* Dua tab jelas: Ringkasan untuk progres, Pengaturan untuk semua
          pengaturan. Pengaturan tidak lagi terkubur di bawah belasan kartu. */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface2)] p-1" role="tablist" aria-label="Bagian Profil">
        {(
          [
            { id: "ringkasan", label: "Ringkasan", icon: User },
            { id: "pengaturan", label: "Pengaturan", icon: Settings },
          ] as const
        ).map((t) => {
          const TabIcon = t.icon;
          const active = view === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setView(t.id)}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-display font-bold ${
                active
                  ? "bg-[var(--accent)] text-white shadow-sm"
                  : "text-[var(--dim)]"
              }`}
            >
              <TabIcon size={18} /> {t.label}
            </button>
          );
        })}
      </div>

      {view === "ringkasan" && (
        <>
      <section className="eq-card p-4" aria-label="Hari ini waktu Indonesia Barat">
        <h3 className="font-display text-xl font-bold">Hari ini <span className="text-sm text-[var(--dim)]">(WIB, reset tengah malam)</span></h3>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-[var(--surface2)] px-1 py-3">
            <p className="font-display text-xl font-bold leading-none">{Math.floor(state.today.seconds / 60)}<span className="text-sm text-[var(--dim)]">/{state.dailyMinutes}</span></p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--dim)]">Menit</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface2)] px-1 py-3">
            <p className="flex items-center justify-center gap-1 font-display text-xl font-bold leading-none"><Flame size={18} className="text-[#ff9600]" fill={dailyTargetReached(state) && state.lastStudy === todayKey() ? "currentColor" : "none"} />{state.streak}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--dim)]">Hari beruntun</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface2)] px-1 py-3">
            <p className="font-display text-xl font-bold leading-none">{state.today.xp}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--dim)]">XP hari ini (WIB)</p>
          </div>
        </div>
        <p className="mt-2.5 text-center text-sm font-semibold text-[var(--dim)]">
          {dailyTargetReached(state) && state.lastStudy === todayKey()
            ? "Target menit tercapai, api menyala."
            : "Belum tercapai tidak apa-apa. Sedikit saja sudah dihitung."}
        </p>
      </section>

      <section className="eq-card mt-3 p-4" aria-label="Kemajuan">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-xl font-bold">Kemajuan</h3>
          <p className="font-display font-bold text-[var(--accent-dark)]">{core.done}/{core.total} pelajaran</p>
        </div>
        <div className="mt-2">
          <ProgressBar pct={progressPct} height={12} color="var(--accent)" />
        </div>
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
          {progressPct}% jalur kursus selesai · total {state.xp.toLocaleString("id-ID")} XP.
          Angka yang sama di Beranda, Peta Kursus, dan Perpustakaan.
        </p>
      </section>

      {/* Karakter & Kostum terlipat (r63): seru-seruan tidak
          menenggelamkan kemajuan. Kostum gratis,
          tidak ada yang harus dikejar. */}
      <details className="mt-4 border-y-2 border-[var(--border)]" aria-label="Karakter dan kostum">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Smile size={20} className="text-[var(--accent-dark)]" />
          <span className="flex-1">Karakter &amp; Kostum Qori</span>
          <span className="rounded-full bg-[var(--good-bg)] px-2.5 py-0.5 text-sm font-black text-[var(--good-text)]">Gratis</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="pb-4">
      {/* Karakter Kamu: cowok/cewek, ganti kapan saja, gratis */}
      <section aria-label="Karakter Kamu">
        <p className="font-display font-bold">Karakter Kamu</p>
        <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
          Avatar Kamu di semua layar. Ganti kapan saja, gratis.
        </p>
        <div className="mt-3">
          <PlayerCharacterPicker
            value={state.playerCharacter}
            size={76}
            onChange={(id) => {
              onUpdate((st) => ({ ...st, playerCharacter: id }));
              const label = PLAYER_CHARACTERS.find((c) => c.id === id)?.label ?? id;
              onToast(`Karakter ${label} dipakai`, "Kamu tampil seperti ini di semua layar belajar.");
            }}
          />
        </div>
      </section>

      {/* Kostum Qori: gratis, tanpa mata uang */}
      <section className="mt-5" aria-label="Kostum Qori">
        <p className="font-display font-bold">Kostum Qori</p>
        <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
          Gratis sepuasnya, tidak ada yang harus dikejar.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Pilih kostum Qori">
          {COSTUMES.map((c) => {
            const active = state.costume === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                aria-label={`Pakai kostum Qori ${c.label}: ${c.desc}. Gratis.`}
                onClick={() => {
                  onUpdate((st) => ({ ...st, costume: c.id }));
                  onToast(`Kostum ${c.label} dipakai`, "Qori tampil dengan kostum ini di semua layar.");
                }}
                className={`flex flex-col items-center rounded-2xl border-2 border-b-4 px-2 py-2.5 ${
                  active
                    ? "border-[var(--accent-dark)] bg-[var(--good-bg)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <Mascot size={54} costume={c.id} mood="happy" />
                <span className="mt-1 font-display font-bold leading-tight">{c.label}</span>
                <span className={`mt-1 rounded-full px-2.5 py-0.5 text-xs font-black ${active ? "bg-[var(--accent)] text-white" : "bg-[#fff3c4] text-[#a97b00]"}`}>
                  {active ? "Dipakai" : "Pakai gratis"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

        </div>
      </details>

      {/* Target & Bantuan terlipat: target hanya penanda usaha
          hari ini dan bantuan belajar gratis; tidak ada mata uang
          atau hadiah yang harus dikejar (r77). */}
      <details className="border-b-2 border-[var(--border)]" aria-label="Target dan bantuan belajar">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Swords size={20} className="text-[var(--blue)]" />
          <span className="flex-1">Target &amp; Bantuan Belajar</span>
          <span className="rounded-full bg-[var(--good-bg)] px-2.5 py-0.5 text-sm font-black text-[var(--good-text)]">Gratis</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="pb-2">
          <p className="pt-1 text-sm font-semibold text-[var(--dim)]">
            Target hanya penanda usaha hari ini, selesai otomatis tanpa klaim.
            Bantuan belajar Bu Sari gratis, tanpa mata uang.
          </p>
      {/* Target, rencana, bantuan: fitur lanjutan di sini,
          bukan menumpuk di Beranda */}
      <TodayPanel
        state={state}
        quests={quests}
        onOpenShop={onOpenShop}
        onPlacement={onPlacement}
        onChoosePlan={onChoosePlan}
        onPlanStep={onPlanStep}
        onTogglePlanStep={onTogglePlanStep}
      />

        </div>
      </details>

      {/* Dashboard kemampuan */}
      <details className="mt-2 border-b-2 border-[var(--border)]" aria-label="Dashboard kemampuan">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Target size={20} className="text-[var(--accent-dark)]" />
          <span className="flex-1">Kemampuan Nyatamu</span>
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-sm text-[var(--dim)]">{cefrEstimate(state)}</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="pb-4">
        <p className="text-sm font-semibold text-[var(--dim)]">
          Estimasi level CEFR: <strong>{cefrEstimate(state)}</strong>
          {state.placement
            ? ` (cek level ${state.placement.date}: ${state.placement.level}, skor ${state.placement.score}%)`
            : " (berdasarkan pelajaran yang selesai; belum ikut cek level)"}
          . Ini estimasi dari latihanmu, bukan sertifikat resmi.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--good-bg)] p-3 text-center">
            <p className="font-display text-2xl font-bold leading-none text-[var(--good-text)]">{m.vocabMastered}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--good-text)]">Kosakata dikuasai</p>
          </div>
          <div className="rounded-2xl bg-[var(--warn-bg)] p-3 text-center">
            <p className="font-display text-2xl font-bold leading-none text-[var(--warn-text)]">{m.vocabToReview}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--warn-text)]">
              Terjadwal diulang{m.vocabDue > 0 ? ` (total antrean ${m.vocabDue})` : ""}
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--info-bg)] p-3 text-center">
            <p className="font-display text-2xl font-bold leading-none text-[var(--info-text)]">{m.lessonsMastered}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--info-text)]">Pelajaran dikuasai (80%+)</p>
          </div>
          <div className="rounded-2xl bg-[var(--surface2)] p-3 text-center">
            <p className="font-display text-2xl font-bold leading-none">{m.lessonsInProgress}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wide text-[var(--dim)]">Sudah dikerjakan, belum dikuasai</p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-3">
          <div className="flex flex-wrap justify-between gap-1 font-display text-sm font-bold">
            <span>Materi kata di jalur kursus</span>
            <span className="text-[var(--dim)]">
              {taughtWordTotal() === null ? "…" : fmtId(taughtWordTotal() as number)} kata diajarkan di jalur
            </span>
          </div>
          <div className="mt-2">
            <ProgressBar pct={Math.min(100, ((taughtWordTotal() ?? 0) / TAUGHT_WORD_TARGET) * 100)} height={10} color="var(--accent)" />
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
            Kata diajarkan lewat cerita, dengar-tirukan, tulis dan ucapkan
            dari ingatan, percakapan, dan ulangan berjeda. Ini materi yang
            diajarkan di jalur, bukan kata yang sudah kamu kuasai. Kamus
            Bank Kata ({fmtId(BANK_TOTAL)} entri) hanya rujukan mencari kata,
            bukan angka kemajuan jalur.
          </p>
        </div>
        <div className="mt-4 grid gap-3">
          {skills.map((skill) => (
            <div key={skill.id}>
              <div className="flex justify-between font-display text-sm font-bold">
                <span>{skill.label}</span>
                <span className="text-[var(--dim)]">
                  {skill.pct === null ? "Belum cukup data" : `${skill.right}/${skill.total} benar · ${skill.pct}%`}
                </span>
              </div>
              <ProgressBar
                pct={skill.pct ?? 0}
                height={10}
                color={skill.pct === null ? "var(--border)" : skill.pct >= 80 ? "var(--accent)" : skill.pct >= 55 ? "var(--gold)" : "var(--red)"}
              />
            </div>
          ))}
        </div>
        {m.weakestSkill && m.strongestSkill && m.weakestSkill.id !== m.strongestSkill.id && (
          <p className="mt-3 font-semibold text-[var(--dim)]">
            Terkuat: <strong>{m.strongestSkill.label}</strong> ({m.strongestSkill.pct}%).
            Perlu diperbaiki: <strong>{m.weakestSkill.label}</strong> ({m.weakestSkill.pct}%).
            Rekomendasi latihan ada di menu Latihan.
          </p>
        )}
        <p className="mt-3 font-semibold text-[var(--dim)]">
          Tingkat soal Latihan Cepat &amp; Tantangan Campuran: sekitar{" "}
          <strong>{difficultyLabel(state.difficulty)}</strong>. Sering benar naik
          pelan-pelan, sering salah turun pelan-pelan.
          {state.placement
            ? ` Cek level terakhir ${state.placement.date}: ${state.placement.level} (skor ${state.placement.score}%).`
            : " Belum pernah cek level."}
        </p>
        <button
          type="button"
          onClick={onPlacement}
          aria-label="Cek Level Saya, 11 soal singkat, progres tidak dihapus"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-display font-bold text-[var(--blue)]"
        >
          <Compass size={18} /> Cek Level Saya
        </button>
        </div>
      </details>

      {/* Pencapaian */}
      <details className="border-b-2 border-[var(--border)]" aria-label="Pencapaian">
        <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Award size={20} className="text-[var(--gold-dark)]" />
          <span className="flex-1">Pencapaian</span>
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-sm text-[var(--dim)]">{state.achievements.length}/{ACHIEVEMENTS.length}</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="grid grid-cols-2 gap-3 pb-4 sm:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = state.achievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`rounded-2xl border-2 p-3 text-center ${
                  unlocked
                    ? "border-[var(--gold)] bg-[var(--warn-bg)]"
                    : "border-[var(--border)] bg-[var(--bg)] opacity-55"
                }`}
              >
                <span
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                    unlocked ? "bg-[var(--gold)] text-[#5c4300]" : "bg-[var(--border)] text-[var(--dim)]"
                  }`}
                >
                  {unlocked ? <Icon name={a.icon} size={24} /> : <Lock size={20} />}
                </span>
                <p className="mt-2 font-display font-bold leading-tight">{a.title}</p>
                <p className="text-xs font-semibold text-[var(--dim)]">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </details>

      {/* Riwayat */}
      {state.history.length > 0 && (
        <details className="border-b-2 border-[var(--border)]" aria-label="Riwayat pelajaran">
          <summary className="flex cursor-pointer list-none items-center gap-2 py-3.5 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
            <History size={20} className="text-[var(--blue)]" />
            <span className="flex-1">Riwayat Terakhir</span>
            <ChevronDown size={20} className="text-[var(--dim)]" />
          </summary>
          <div className="grid gap-2 pb-4">
            {state.history.slice(0, 8).map((h, i) => (
              <div key={i} className="flex items-center gap-3 rounded-2xl bg-[var(--bg)] px-3 py-2.5">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${h.kind === "lesson" ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--info-bg)] text-[var(--info-text)]"}`}>
                  {h.kind === "lesson" ? <BookOpen size={18} /> : <Dumbbell size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display font-bold leading-tight">{h.title}</span>
                  <span className="block text-xs font-semibold text-[var(--dim)]">
                    {h.date} · ketepatan {h.accuracy}%
                  </span>
                </span>
                <span className="font-display font-bold text-[var(--blue)]">+{h.xp} XP</span>
              </div>
            ))}
          </div>
        </details>
      )}

        </>
      )}

      {view === "pengaturan" && (
        <>
      <p className="mb-3 text-sm font-semibold text-[var(--dim)]">
        Yang paling penting cuma target menit. Sisanya boleh dibiarkan.
        Pilihan yang sedang dipakai berwarna hijau.
      </p>
      {/* Kelompok 1: Belajar */}
      <section className="eq-card p-4" aria-label="Pengaturan Belajar">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold">
          <BookOpen size={22} className="text-[var(--accent-dark)]" /> Belajar
        </h3>

        <p className="mt-4 font-display font-bold">Target menit per hari</p>
        <p className="text-sm font-semibold text-[var(--dim)]">
          Api menyala kalau target tercapai. Belum tercapai tidak dihukum.
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {DAILY_MINUTE_CHOICES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={state.dailyMinutes === m}
              aria-label={`Target ${m} menit per hari`}
              onClick={() => onUpdate((st) => applyDailyTarget({ ...st, dailyMinutes: m }))}
              className={`whitespace-nowrap rounded-2xl border-2 border-b-4 px-1 py-2.5 font-display text-[15px] font-bold ${
                state.dailyMinutes === m
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {m} mnt
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
          Hari ini (WIB) sudah {Math.floor(state.today.seconds / 60)} menit. Hari belajar berganti tengah malam WIB.
          Yang dihitung waktu belajar sungguhan, bukan aplikasi dibuka saja.
        </p>

        <p className="mt-5 font-display font-bold">Target XP harian <span className="text-sm font-semibold text-[var(--dim)]">(boleh diabaikan)</span></p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[15, 30, 50].map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={state.dailyGoal === g}
              onClick={() => onUpdate((s) => ({ ...s, dailyGoal: g }))}
              className={`rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display font-bold ${
                state.dailyGoal === g
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {g} XP
            </button>
          ))}
        </div>

        <p className="mt-5 font-display font-bold">Soal bicara</p>
        <p className="text-sm font-semibold text-[var(--dim)]">
          Lagi di luar dan tidak bisa ngomong? Pilih Ketik saja —
          bintang sesi maksimal 2 karena bintang bicara belum dinilai.
          Di tiap soal juga ada tombol Ketik kali ini.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Pilihan soal bicara">
          {([
            { id: "bicara", label: "Bicara" },
            { id: "ketik", label: "Ketik saja" },
            { id: "mati", label: "Matikan" },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={state.speakingMode === m.id}
              onClick={() => onUpdate((s) => ({ ...s, speakingMode: m.id }))}
              className={`rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display font-bold ${
                state.speakingMode === m.id
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

      </section>

      {/* Kelompok 2: Tampilan & Suara */}
      <section className="eq-card mt-3 p-4" aria-label="Pengaturan Tampilan dan Suara">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold">
          <Volume2 size={22} className="text-[var(--accent-dark)]" /> Tampilan &amp; Suara
        </h3>
        <p className="mt-4 font-display font-bold">Tema layar</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(
            [
              { id: "system", label: "Sistem", icon: Settings },
              { id: "light", label: "Terang", icon: Sun },
              { id: "dark", label: "Gelap", icon: Moon },
            ] as const
          ).map((t) => {
            const ThemeIcon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={state.theme === t.id}
                onClick={() => onUpdate((s) => ({ ...s, theme: t.id }))}
                aria-label={`Tema ${t.label}${state.theme === t.id ? ", sedang dipakai" : ""}`}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display font-bold ${
                  state.theme === t.id
                    ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {state.theme === t.id
                  ? <Check size={18} strokeWidth={3} aria-hidden="true" />
                  : <ThemeIcon size={18} aria-hidden="true" />}
                {t.label}
              </button>
            );
          })}
        </div>

        <p className="mt-4 font-display font-bold">Suara</p>
        <button
          type="button"
          data-sound="none"
          aria-pressed={state.sound}
          aria-label={`Suara tombol dan efek ${state.sound ? "nyala" : "mati"}. Ketuk untuk ${state.sound ? "mematikan" : "menyalakan"}.`}
          onClick={() => {
            const next = !state.sound;
            onUpdate((s) => ({ ...s, sound: next }));
            // Contoh bunyinya langsung saat dinyalakan; saat dimatikan diam.
            if (next) playSound("primary", true);
          }}
          className="mt-2 flex w-full items-center justify-between rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-display font-bold"
        >
          <span className="flex items-center gap-2">
            {state.sound ? <Volume2 size={20} /> : <VolumeX size={20} />} Suara tombol &amp; efek
          </span>
          <span className={`rounded-full px-3 py-1 text-sm ${state.sound ? "bg-[var(--accent)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
            {state.sound ? "Nyala" : "Mati"}
          </span>
        </button>
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
          Bunyi lembut saat ketuk tombol dan menjawab.
        </p>

        <button
          type="button"
          data-sound="none"
          data-music-toggle="true"
          aria-pressed={state.music}
          aria-label={`Musik latar ${state.music ? "nyala" : "mati"}. Ketuk untuk ${state.music ? "mematikan" : "menyalakan"}.`}
          onClick={() => {
            const next = !state.music;
            setMusicEnabled(next, state.musicVolume);
            onUpdate((st) => ({ ...st, music: next }));
          }}
          className="mt-3 flex w-full items-center justify-between rounded-2xl border-2 border-[var(--border)] px-4 py-3 font-display font-bold"
        >
          <span className="flex items-center gap-2">
            {state.music
              ? <span className="music-bars text-[var(--accent-dark)]" aria-hidden="true"><span /><span /><span /></span>
              : <Music size={20} className="text-[var(--dim)]" />}
            Musik latar
          </span>
          <span className={`rounded-full px-3 py-1 text-sm ${state.music ? "bg-[var(--accent)] text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
            {state.music ? "Nyala" : "Mati"}
          </span>
        </button>
        <label className="mt-3 block">
          <span className="flex items-center justify-between font-display font-bold">
            Volume musik
            <span className="text-sm text-[var(--dim)]">{volumeDraft ?? state.musicVolume}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={volumeDraft ?? state.musicVolume}
            disabled={!state.music}
            aria-label="Volume musik latar"
            onChange={(e) => {
              const volume = Number(e.target.value);
              setVolumeDraft(volume);
              setMusicEnabled(state.music, volume);
            }}
            onPointerUp={() => {
              if (volumeDraft !== null) {
                const volume = volumeDraft;
                setVolumeDraft(null);
                onUpdate((st) => ({ ...st, musicVolume: volume }));
              }
            }}
            onKeyUp={() => {
              if (volumeDraft !== null) {
                const volume = volumeDraft;
                setVolumeDraft(null);
                onUpdate((st) => ({ ...st, musicVolume: volume }));
              }
            }}
            onBlur={() => {
              if (volumeDraft !== null) {
                const volume = volumeDraft;
                setVolumeDraft(null);
                onUpdate((st) => ({ ...st, musicVolume: volume }));
              }
            }}
            className="eq-volume mt-2 w-full disabled:opacity-40"
          />
        </label>
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
          Musik otomatis pelan saat kamu mendengar atau bicara.
        </p>

        <Suspense
          fallback={
            <p className="mt-4 border-t-2 border-[var(--border)] pt-4 font-display font-bold" role="status">
              Membuka Musik Sendiri…
            </p>
          }
        >
          <CustomMusicSettings
            musicEnabled={state.music}
            musicVolume={volumeDraft ?? state.musicVolume}
            onToast={onToast}
          />
        </Suspense>

      </section>

      {/* Cadangan progres + versi: progres tidak boleh hilang diam-diam */}
      <section className="mt-3 eq-card p-4" aria-label="Akun dan data">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold">
          <User size={22} className="text-[var(--accent-dark)]" /> Akun &amp; Data
        </h3>
        <p className="mt-4 font-display font-bold">Karakter Kamu</p>
        <p className="mb-2 text-sm font-semibold text-[var(--dim)]">
          Tampil di semua layar belajar. Tersimpan otomatis.
        </p>
        <PlayerCharacterPicker
          value={state.playerCharacter}
          size={64}
          onChange={(id) => {
            onUpdate((st) => ({ ...st, playerCharacter: id }));
            const label = PLAYER_CHARACTERS.find((c) => c.id === id)?.label ?? id;
            onToast(`Karakter ${label} dipakai`, "Kamu tampil seperti ini di semua layar belajar.");
          }}
        />

        <label className="mt-5 block">
          <span className="font-display font-bold">Nama panggilan</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">Nama ini yang tampil di kepala Profil di atas.</span>
          <span className="mt-1 flex gap-2">
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nama kamu"
              maxLength={30}
              className="min-w-0 flex-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 font-semibold outline-none focus:border-[var(--blue)]"
            />
            <button
              type="button"
              onClick={() => {
                onUpdate((s) => ({ ...s, name: nameInput.trim() }));
                setNameSaved(true);
                setTimeout(() => setNameSaved(false), 2500);
              }}
              className="btn3d shrink-0 rounded-2xl bg-[var(--accent)] px-4 py-2.5 font-display font-bold text-white"
            >
              {nameSaved ? "Tersimpan ✓" : "Simpan"}
            </button>
          </span>
        </label>

        <p className="mt-5 font-display font-bold">Cadangan progres</p>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          Simpan file cadangan supaya progres tidak hilang kalau ganti HP.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={exportProgress}
            className="btn3d rounded-2xl bg-[var(--accent)] px-3 py-3 font-display font-bold text-white"
          >
            Simpan cadangan
          </button>
          <label className="btn3d flex cursor-pointer items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-center font-display font-bold">
            Muat cadangan
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Pilih file cadangan progres untuk dimuat"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void readImportFile(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {pendingImport && (
          <div className="mt-3 rounded-2xl bg-[var(--warn-bg)] p-3" role="alert">
            <p className="font-display font-bold text-[var(--warn-text)]">
              Ganti progres sekarang dengan file ini?
            </p>
            <p className="text-sm font-semibold text-[var(--warn-text)]">
              File berisi {Object.keys(pendingImport.completed).length} pelajaran selesai
              dan {pendingImport.xp.toLocaleString("id-ID")} XP. Progres yang sekarang
              ({doneCount} pelajaran, {state.xp.toLocaleString("id-ID")} XP) akan diganti.
              Kunci rahasia AI tidak ikut berubah.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="btn3d rounded-2xl bg-[var(--accent)] px-3 py-2.5 font-display font-bold text-white"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdate(() => pendingImport);
                  setPendingImport(null);
                  onToast("Cadangan dimuat", "Progres dari file cadangan sudah dipakai.");
                }}
                className="btn3d rounded-2xl bg-[var(--red)] px-3 py-2.5 font-display font-bold text-white"
              >
                Ya, ganti
              </button>
            </div>
          </div>
        )}
        <p className="mt-3 border-t-2 border-[var(--border)] pt-3 text-sm font-semibold text-[var(--dim)]">
          {LEVEL_SCOPE_LABEL}
        </p>
        <p className="mt-1 text-sm font-bold text-[var(--dim)]" aria-label={`Versi aplikasi ${APP_VERSION}`}>
          Belajar Bahasa Inggris · Versi {APP_VERSION}
        </p>
        <p className="mt-3 rounded-2xl bg-[var(--info-bg)] p-3 text-sm font-semibold text-[var(--info-text)]">
          Tampilan masih versi lama? Tutup aplikasi, lalu buka lagi
          sambil HP tersambung internet.
        </p>
      </section>

      {/* Pengaturan lanjutan: kunci rahasia AI tidak tampil terbuka
          dan tidak mengganggu pelajar pemula. */}
      <details className="mt-3 eq-card p-4" aria-label="Pengaturan lanjutan AI">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-xl font-bold [&::-webkit-details-marker]:hidden">
          <Sparkles size={22} className="text-[var(--accent-dark)]" />
          <span className="flex-1">AI lanjutan <span className="text-sm font-semibold text-[var(--dim)]">(opsional)</span></span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          Pemula boleh melewati bagian ini. Qori tetap bisa dipakai
          tanpa kunci sendiri.
        </p>
        <Suspense fallback={<ScreenLoading />}><GeminiSettings onToast={onToast} /></Suspense>
      </details>

      {/* Zona bahaya: terpisah jelas dari pengaturan biasa */}
      <section className="mt-3 eq-card border-[#ffc9c9] p-4" aria-label="Zona bahaya">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-[var(--red)]">
          <RotateCcw size={20} /> Zona Bahaya
        </h3>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          Menghapus semua progres dan mulai dari nol. Tidak bisa dibatalkan.
        </p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] px-4 py-3 font-display font-bold text-[var(--red)]"
        >
          <RotateCcw size={18} /> Reset Semua Progres
        </button>
      </section>
        </>
      )}

      {confirmReset && (
        <div className="eq-dialog-pad fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Konfirmasi reset progres">
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-[var(--surface)] p-5 text-center">
            <Mascot size={80} mood="sad" className="mx-auto" />
            <h3 className="mt-2 font-display text-xl font-bold">Reset semua progres?</h3>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              XP, streak, bintang, pencapaian, riwayat chat, dan riwayat speaking akan hilang dan kamu mulai dari nol. Kunci rahasia AI tersimpan tidak ikut dihapus (hapus terpisah di Pengaturan lanjutan AI bila mau).
              Tindakan ini tidak bisa dibatalkan.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn3d rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white"
              >
                Batal, simpan progresku
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={async () => {
                  setResetting(true);
                  try {
                    await onReset();
                    setConfirmReset(false);
                  } finally {
                    setResetting(false);
                  }
                }}
                className="btn3d rounded-2xl bg-[var(--red)] px-4 py-3 font-display font-bold text-white"
                style={{ "--btn-shadow": "var(--red-dark)" } as React.CSSProperties}
              >
                {resetting ? "Mereset…" : "Ya, reset semuanya"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================ PENGANTAR PELAJARAN ============================
// Seperti les singkat satu layar: judul, contoh dengar-tirukan, kata
// baru (maksimal 6, dengan bunyinya), penjelasan ringkas, satu tombol.

function LessonIntro({
  lesson, done, boost, initialPhase, onPhase, onClose, onStart, ex,
}: {
  lesson: FlatLesson;
  /** Modul soal yang sudah dimuat (chunk lazy r88). */
  ex: ExercisesModule;
  done: boolean;
  boost: boolean;
  initialPhase: number;
  onPhase: (phase: number) => void;
  onClose: () => void;
  onStart: () => void;
}) {
  // Alur jelas untuk pemula absolut, SATU langkah per layar:
  // Penjelasan -> (Rumus) -> Cerita & kata -> latihan. Kata baru
  // tidak lagi grid daftar hafalan (r40): kata tampil sebagai
  // penopang di bawah kalimat/dialog/bacaan tempat kata itu dipakai,
  // didengar dan ditirukan di dalam kalimatnya.
  const [langkah, setLangkahState] = useState(
    Math.min(2, Math.max(0, initialPhase)));
  const setLangkah = (phase: number) => {
    setLangkahState(phase);
    onPhase(phase);
  };
  const vocab = lesson.vocab;
  const examples = lesson.examples;
  // r18: pelajaran yang membuka pola baru punya langkah Rumus sendiri —
  // pola kalimatnya ditulis jelas seperti rumus, bukan tersirat di
  // penjelasan. Sesudah itu rumus dipakai dua kali di latihan tanpa
  // pilihan, masuk jadwal pengulangan, dan diuji di ulangan/evaluasi.
  const rumus = rumusOf(lesson.id);
  const namaLangkah = rumus
    ? ["Penjelasan", "Rumus", "Cerita & kata"]
    : ["Penjelasan", "Cerita & kata"];
  // r53: kartu konteks tidak mengulang kalimat yang sama. Dulu
  // Pelajaran 1 menampilkan "Nice to meet you" dua kali (contoh +
  // kalimat, beda tanda titik saja) dan "My name is Andi" lagi
  // sesudah "Hello! My name is Andi." — 10 kartu untuk 7 kata,
  // pemula nol menggeser jauh sebelum latihan mulai.
  const normalKonteks = (t: string) =>
    t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const konteksMentah = [
    ...examples.map((e) => ({ en: e.en, id: e.id, note: e.note as string | undefined })),
    ...(lesson.dialogue
      ? [{
          en: lesson.dialogue.line,
          // Arti kalimatnya dulu (konteks Indonesia), balasannya di
          // catatan. Dulu yang tampil hanya "Balasan yang tepat: …"
          // sehingga pertanyaan Emma tidak pernah diterjemahkan.
          id: lesson.dialogue.lineId
            ?? `Balasan yang tepat: ${lesson.dialogue.answer}`,
          note: lesson.dialogue.lineId
            ? `${lesson.dialogue.why} Balasan yang tepat: ${lesson.dialogue.answer}`
            : lesson.dialogue.why,
        }]
      : []),
    ...(lesson.reading
      ? [{ en: lesson.reading.text, id: lesson.reading.q, note: undefined }]
      : []),
    ...lesson.sentences.map((c) => ({ en: c.en, id: c.id, note: undefined })),
  ];
  const konteksKalimat = konteksMentah.filter((c, i) => {
    const kunci = normalKonteks(c.en);
    return !konteksMentah.slice(0, i).some((prev) => {
      const prevKunci = normalKonteks(prev.en);
      return prevKunci === kunci || prevKunci.includes(kunci);
    });
  });
  const kataDiKonteks = new Set(
    vocab
      .filter((w) => konteksKalimat.some((c) => ex.textContainsWord(c.en, w.en)))
      .map((w) => w.en.toLowerCase()),
  );
  const kataPendukung = vocab.filter(
    (w) => !kataDiKonteks.has(w.en.toLowerCase()));
  // Kata pendukung yang berbagi kalimat konteks yang sama tampil
  // satu kartu (r53: friend + goodbye dalam "Goodbye, my friend."),
  // bukan dua kartu kalimat yang sama persis.
  const pendukungGroups = [...kataPendukung.reduce((map, w) => {
    const ctx = ex.vocabContextFor(lesson, w);
    const example = ctx?.example ?? w.en;
    const group = map.get(example) ?? {
      example, exampleId: ctx?.exampleId ?? "", words: [] as typeof kataPendukung,
    };
    group.words.push(w);
    map.set(example, group);
    return map;
  }, new Map<string, { example: string; exampleId: string; words: typeof kataPendukung }>()).values()];
  const terakhir = namaLangkah.length - 1;
  const namaIni = namaLangkah[langkah];
  return (
    <div className="eq-fixed-top eq-dots fixed inset-0 z-40 flex flex-col">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pt-2 md:max-w-[680px] lg:max-w-[840px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (langkah > 0 ? setLangkah(langkah - 1) : onClose())}
              aria-label={langkah > 0 ? "Langkah sebelumnya" : "Kembali"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="flex flex-1 items-center gap-1.5" aria-label={`Langkah ${langkah + 1} dari ${namaLangkah.length}: ${namaIni}`}>
              {namaLangkah.map((n, i) => (
                <span key={n} className={`h-2.5 flex-1 rounded-full ${i <= langkah ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />
              ))}
            </div>
            <span className="shrink-0 font-display text-sm font-bold text-[var(--dim)]">{langkah + 1}/{namaLangkah.length}</span>
          </div>
          <p className="mt-1 text-xs font-black uppercase tracking-wider" style={{ color: lesson.unit.dark }}>
            {lesson.unit.cefr} · {lesson.unit.title}{done ? " · Sudah selesai" : ""}
          </p>
          <h2 className="font-display text-[24px] font-bold leading-tight">{lesson.title}</h2>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-xl px-4 py-3 md:max-w-[680px] lg:max-w-[840px]" key={langkah}>
          {namaIni === "Penjelasan" && (
            <>
              <h3 className="font-display text-lg font-bold">Langkah 1 · Penjelasan guru</h3>
              <p className="mt-1 text-[17px] font-bold leading-snug">{lesson.goal}</p>
              <div className="mt-3">
                <SpeechRow guide="teacher" mood="encourage" size={52}>
                  <div className="grid gap-1.5">
                    {lesson.explain.split(/(?<=[.!?])\s+/).filter(Boolean).map((sentence) => (
                      <p key={sentence} className="font-semibold leading-snug">{sentence}</p>
                    ))}
                  </div>
                </SpeechRow>
              </div>
              <MateriDibacakan
                text={`Tujuan pelajaran ini: ${lesson.goal}. ${lesson.explain}`}
                lang="id"
                label="Qori bacakan penjelasannya"
              />
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                Sesudah ini: baca cerita dan kalimatnya, kata baru hidup di dalamnya, baru latihan satu soal per layar.
                Salah tidak apa-apa — belajar tidak pernah berhenti.
                Bintang: 3 bila skor 90+ dan soal bicara benar-benar
                diucapkan, 2 bila 70+, 1 bila selesai di bawah 70.
                Di luar dan tidak bisa bicara? Ketik saja per soal —
                bintang sesi maksimal 2, karena bintang ketiga adalah
                bintang bicara yang belum dinilai. Soal bicara yang
                dilewati juga belum dinilai, bukan gagal.
                {boost && <span className="font-display font-bold text-[#7a5b00]"> Boost XP 2x aktif!</span>}
              </p>
            </>
          )}

          {namaIni === "Rumus" && rumus && (
            <>
              <h3 className="font-display text-lg font-bold">Langkah {langkah + 1} · Rumus: {rumus.judul}</h3>
              <div className="mt-3 rounded-3xl border-2 border-[var(--blue)] bg-[var(--info-bg)] p-4">
                <p className="font-display text-[19px] font-bold leading-snug text-[var(--info-text)]">{rumus.pola}</p>
                <p className="mt-1.5 font-semibold leading-snug text-[var(--info-text)]">{rumus.arti}</p>
              </div>
              <div className="mt-3 grid gap-2">
                {rumus.contoh.map((c) => (
                  <div key={c.en} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="font-display text-[17px] font-bold leading-tight">{c.en}</p>
                      <p className="text-sm font-semibold text-[var(--dim)]">{c.id}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Dengarkan: ${c.en}`}
                      onClick={() => speak(c.en, cefrRate(lesson.unit.cefr))}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                    >
                      <Volume2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <SpeechRow guide="teacher" mood="encourage" size={48}>
                  <p className="font-semibold leading-snug">
                    Jebakannya: {rumus.jebakan} Nanti rumus ini kamu pakai sendiri di latihan, tanpa pilihan jawaban, lalu diulang lagi {SRS_SCHEDULE_LABEL} sampai nempel.
                  </p>
                </SpeechRow>
              </div>
            </>
          )}

          {namaIni === "Rumus" && rumus && (
            <MateriDibacakan
              text={`Rumus ${rumus.judul}. ${rumus.pola}. ${rumus.arti}`}
              lang="id"
              label="Qori bacakan rumusnya"
              segments={[
                { text: `Rumus ${rumus.judul}. Polanya begini.`, lang: "id" },
                ...polaSegments(rumus.pola),
                { text: rumus.arti, lang: "id" },
                { text: "Contohnya.", lang: "id" },
                ...rumus.contoh.flatMap((c) => [
                  { text: c.en, lang: "en" as const },
                  { text: `Artinya ${c.id}`, lang: "id" as const },
                ]),
                { text: `Jebakannya: ${rumus.jebakan}`, lang: "id" },
              ]}
            />
          )}

          {namaIni === "Cerita & kata" && (
            <>
              <h3 className="font-display text-lg font-bold">
                Langkah {langkah + 1} · Cerita &amp; kata
              </h3>
              <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
                Kata baru tidak dihafalkan sendirian. Baca kalimatnya,
                dengarkan, tirukan keras-keras; arti kata ada di bawah
                kalimat tempat kata itu dipakai.
              </p>
              <MateriDibacakan
                text={examples.map((e) => e.en).join(" ")}
                lang="en"
                label="Dengarkan semua kalimat cerita"
                segments={examples.flatMap((e) => [
                  { text: e.en, lang: "en" as const },
                  { text: `Artinya: ${e.id}`, lang: "id" as const },
                ])}
              />
              <div className="mt-3 grid gap-3">
                {konteksKalimat.map((c, i) => {
                  const chips = vocab.filter(
                    (w) => ex.textContainsWord(c.en, w.en));
                  return (
                    <SpeechRow
                      key={`${c.en}-${i}`}
                      guide={i % 2 === 0 ? "friend" : "you"}
                      mood="happy"
                      size={44}
                      side={i % 2 === 0 ? "left" : "right"}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-lg font-bold leading-snug">{c.en}</p>
                        <button
                          type="button"
                          aria-label={`Dengarkan kalimat: ${c.en}`}
                          onClick={() => speak(c.en, cefrRate(lesson.unit.cefr))}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                        >
                          <Volume2 size={20} />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[var(--dim)]">{c.id}</p>
                      {c.note && (
                        <p className="mt-0.5 text-xs font-bold text-[var(--blue-dark)]">
                          {c.note}
                        </p>
                      )}
                      {chips.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {chips.map((w) => (
                            <button
                              key={w.en}
                              type="button"
                              aria-label={`${w.en}, dibaca ${pronounceGuide(w.en)}, artinya ${w.id}. Ketuk untuk dengar kata ini.`}
                              onClick={() => speak(w.en, cefrRate(lesson.unit.cefr))}
                              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1 text-left text-[13px] font-bold leading-tight"
                            >
                              {["red","blue","green","yellow","black","white","orange","pink","purple","brown","grey","gray"].includes(w.en.toLowerCase()) && (
                                <span aria-hidden="true" className="mr-1 inline-block h-3.5 w-3.5 rounded-full border border-black/25 align-[-2px]" style={{ background: w.en.toLowerCase() }} />
                              )}
                              {w.en}
                              <span className="font-semibold text-[var(--dim)]">
                                {" "}{pronounceGuide(w.en)} = {w.id}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </SpeechRow>
                  );
                })}
              </div>
              {kataPendukung.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-display font-bold">Kata pendukung di kalimatnya</h4>
                  <div className="mt-2 grid gap-2">
                    {pendukungGroups.map((group) => (
                      <div
                        key={group.example}
                        className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
                      >
                        <p className="font-semibold leading-snug">
                          {group.example}
                        </p>
                        {group.exampleId && (
                          <p className="text-sm font-semibold text-[var(--dim)]">
                            {group.exampleId}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {group.words.map((w) => (
                            <button
                              key={w.en}
                              type="button"
                              aria-label={`${w.en}, dibaca ${pronounceGuide(w.en)}, artinya ${w.id}. Ketuk untuk dengar.`}
                              onClick={() => speak(
                                group.example, cefrRate(lesson.unit.cefr))}
                              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1 text-left text-[13px] font-bold leading-tight"
                            >
                              {["red","blue","green","yellow","black","white","orange","pink","purple","brown","grey","gray"].includes(w.en.toLowerCase()) && (
                                <span aria-hidden="true" className="mr-1 inline-block h-3.5 w-3.5 rounded-full border border-black/25 align-[-2px]" style={{ background: w.en.toLowerCase() }} />
                              )}
                              {w.en}
                              <span className="font-semibold text-[var(--dim)]">
                                {" "}{pronounceGuide(w.en)} = {w.id}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                Latihannya memakai kalimat dan kata di halaman ini,
                berurutan: dengar-tirukan, dengar dan pilih artinya,
                susun dan lengkapi, ngobrol, baru tulis dan ucapkan
                sendiri. Tidak ada materi yang ditanyakan sebelum
                diajarkan.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="border-t-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="eq-bottom-pad">
          <div className="mx-auto w-full max-w-xl px-4 py-3 md:max-w-[680px] lg:max-w-[840px]">
            <button
              type="button"
              data-sound="primary"
              onClick={() => (langkah < terakhir ? setLangkah(langkah + 1) : onStart())}
              aria-label={langkah < terakhir ? `Lanjut ke langkah ${langkah + 2}: ${namaLangkah[langkah + 1]}` : done ? "Ulangi latihan" : "Mulai latihan"}
              className="btn3d flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Play size={22} fill="currentColor" />
              {langkah < terakhir ? `Lanjut · ${namaLangkah[langkah + 1]}` : done ? "Ulangi Latihan" : "Mulai Latihan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


// ============================ SELESAI ============================
// Satu avatar, bintang, satu baris hasil, satu tombol Lanjut.

function FinishScreen({
  info, nextStepTitle, onClose, onNext, onPractice, onExam, onBackup,
}: {
  info: FinishInfo;
  /** Langkah satu pintu berikutnya — sama persis dengan Beranda. */
  nextStepTitle: string;
  onClose: () => void;
  onNext: () => void;
  onPractice: () => void;
  onExam: (unitId: string) => void;
  onBackup: () => void;
}) {
  const unitExam = info.unitExam;
  // r58: pujian hanya untuk usaha nyata dan sesuai buktinya — satu
  // sesi belum berarti menguasai, dan yang dilewati tidak dipuji
  // seolah dikerjakan.
  // r68: angka yang tampil satu sumber — penyebutnya scoredTotal,
  // penyebut yang sama dengan persen skor. Hasil ketik tidak
  // disebut Sempurna bila bicara belum dinilai (dilewati atau
  // dijawab dengan Ketik kali ini).
  const bicaraBelumDinilai = info.skippedSpeaking + info.typedSpeaking;
  const praise =
    info.skipped > info.skippedSpeaking
      ? `${info.correct} dari ${info.scoredTotal} soal yang dinilai benar (${info.accuracy}%). Yang dilewati belum dinilai, bukan dikuasai.`
      : info.total === 0
      ? "Sesi ini selesai. Materinya tetap dijadwalkan untuk diulang nanti."
      : info.accuracy === 100 && bicaraBelumDinilai > 0
        ? `Semua ${info.correct} soal yang kamu kerjakan benar.`
        : info.accuracy === 100 && info.skipped > 0
          ? `Semua ${info.correct} soal yang kamu jawab benar. Yang dilewati bisa dicoba lagi nanti.`
          : info.accuracy === 100
            ? "Sempurna! Semua soal benar, tanpa dilewati."
            : info.accuracy >= 80
              ? `Kerja bagus — ${info.correct} dari ${info.scoredTotal} soal yang dinilai benar.`
              : info.accuracy >= 60
                ? `${info.correct} dari ${info.scoredTotal} soal yang dinilai benar. Yang masih salah akan muncul lagi di ulangan.`
                : `Kamu menyelesaikan sesi ini (${info.correct} dari ${info.scoredTotal} soal yang dinilai benar). Materinya dijadwalkan di Review Ingatan, menu Latihan, supaya nempel pelan-pelan.`;
  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      {info.skipped - info.skippedSpeaking === 0 && info.correct > 0 && <Confetti />}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 pt-10 text-center">
          <div className="flex items-end justify-center gap-3">
            <NamedAvatar guide="qori" mood={info.skipped > info.skippedSpeaking ? "think" : "celebrate"} size={92} />
            <NamedAvatar guide="you" mood={info.skipped > info.skippedSpeaking ? "think" : "proud"} size={92} />
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold">Selesai!</h2>
          <p className="mt-1 font-semibold text-[var(--dim)]">{info.title}</p>

          <div className="mt-4 flex gap-2" aria-label={`Bintang sesi ini ${info.stars} dari 3`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={52}
                className={n <= info.stars ? "anim-pop text-[var(--gold)]" : "text-[var(--border)]"}
                fill="currentColor"
                style={{ animationDelay: `${n * 0.15}s` }}
              />
            ))}
          </div>
          <p className="mt-1 text-sm font-black uppercase tracking-wide text-[var(--dim)]">
            Bintang sesi ini {info.stars} dari 3
            {info.typedSpeaking > 0
              ? " · maksimal 2 karena dijawab ketik, bintang bicara belum dinilai"
              : info.skippedSpeaking > 0
                ? " · maksimal 2 karena bicara dilewati, bintang bicara belum dinilai"
                : info.skipped > 0
                  ? " · maksimal 2 karena ada soal dilewati, belum dinilai"
                  : ""}
          </p>
          <p className="mt-3 font-display text-lg font-bold">{praise}</p>
          {bicaraBelumDinilai > 0 && (
            <p className="mt-1.5 font-semibold text-[var(--dim)]">
              Kemampuan bicara belum dinilai, jadi bintang sesi ini
              maksimal 2 dari 3. Bintang ketiga adalah bintang bicara;
              bisa dibuktikan kapan saja saat keadaanmu memungkinkan.
            </p>
          )}
          {info.skipped > 0 && (
            <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">
              Dilewati atau terlewat artinya belum dinilai — bukan
              salah dan bukan dikuasai. Materinya dijadwalkan muncul
              lagi di Review Ingatan.
            </p>
          )}
          <p className="mt-2 font-display font-bold text-[var(--dim)]">
            +{info.xp} XP{info.boosted ? " (bonus 2×)" : ""}
            {info.newVocab > 0 ? ` · +${info.newVocab} kata baru` : ""}
          </p>
          {info.reduced && (
            <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
              Pengulangan hari ini: XP lebih kecil. Materi baru memberi XP penuh.
            </p>
          )}
          <p className="mt-3 max-w-sm font-semibold text-[var(--dim)]">
            {info.accuracy < 70
              ? "Saran Qori: besok materi ini muncul lagi di Review Ingatan supaya nempel lama."
              : info.accuracy < 90
                ? "Saran Qori: review sebentar, lalu lanjut level berikutnya."
                : "Saran Qori: naik ke level selanjutnya, atau pakai materinya di menu Bicara."}
          </p>

          {unitExam && (
            <div className="mt-5 w-full rounded-3xl border-2 border-[var(--accent)] bg-[var(--good-bg)] p-4">
              <p className="flex items-center justify-center gap-2 font-display text-lg font-bold text-[var(--good-text)]">
                <GraduationCap size={24} /> Unit selesai! {unitExam.unitId === "u1" ? "Ujian Akhir Unit 1" : "Ujian Pengulangan"} terbuka
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--good-text)]">
                {unitExam.unitId === "u1"
                  ? `8 tugas dengan teman baru yang belum pernah kamu temui, hasil + pembahasan di akhir.`
                  : `12 soal campuran unit ${unitExam.title}, hasil + pembahasan di akhir.`}
                {" "}Tidak wajib dan tidak mengunci belajar — tapi bikin ingatanmu nempel lama.
              </p>
              <button
                type="button"
                data-sound="primary"
                onClick={() => onExam(unitExam.unitId)}
                aria-label={`Ikut Ujian Pengulangan unit ${unitExam.title} sekarang`}
                className="btn3d mt-3 flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display font-bold uppercase tracking-wide text-white"
              >
                Ikut Ujian Sekarang
              </button>
            </div>
          )}

          {info.lessonId === "u1l1" && (
            <div className="mt-5 w-full rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-left">
              <p className="font-display text-[16px] font-bold leading-snug">
                Kemajuanmu tersimpan di browser/HP ini
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--dim)]">
                Kalau ganti HP atau browser dibersihkan, kemajuan bisa hilang.
                Simpan file cadangannya sekarang, atau kapan saja di
                Profil → Pengaturan → Cadangan Progres.
              </p>
              <button
                type="button"
                onClick={onBackup}
                aria-label="Cadangkan progres, unduh file cadangan sekarang"
                className="btn3d mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-[var(--blue)] px-4 font-display font-bold text-white"
                style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
              >
                Cadangkan Progres
              </button>
            </div>
          )}

          <button
            type="button"
            data-sound="primary"
            onClick={onNext}
            className={`btn3d ${unitExam || info.lessonId === "u1l1" ? "mt-3" : "mt-8"} flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white`}
          >
            {`Lanjut: ${nextStepTitle}`}
          </button>
          <div className="mt-2 flex gap-6">
            <button type="button" onClick={onPractice} className="py-2 font-display font-bold text-[var(--blue-dark)] underline">
              Latihan tambahan
            </button>
            <button type="button" onClick={onClose} className="py-2 font-display font-bold text-[var(--dim)] underline">
              Beranda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================ UJIAN PENGULANGAN ============================
// Pengantar singkat sebelum ujian + hasil dan pembahasan lengkap
// sesudahnya, seperti les: tahu aturan mainnya, tahu salahnya di mana,
// tahu harus mengulang apa. Avatar selalu menemani.

function ExamIntro({
  status, onClose, onStart,
}: {
  status: ReturnType<typeof unitExamStatuses>[number] | undefined;
  onClose: () => void;
  onStart: () => void;
}) {
  if (!status) return null;
  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-8 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali, belum ikut ujian"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <div className="mt-2 flex flex-col items-center text-center">
            <span className="node3d flex h-14 w-14 items-center justify-center rounded-full bg-[var(--gold)] text-[#5c4300]" style={{ "--node-shadow": "var(--gold-dark)" } as React.CSSProperties}>
              <GraduationCap size={32} />
            </span>
            <p className="mt-2 text-xs font-black uppercase tracking-wider text-[var(--dim)]">
              {status.cefr} · Unit selesai
            </p>
            <h2 className="font-display text-[26px] font-bold leading-tight">
              {status.unitId === "u1" ? "Ujian Akhir Unit 1" : "Ujian Pengulangan"}
            </h2>
            <p className="font-display text-lg font-bold text-[var(--dim)]">{status.unitTitle}</p>
          </div>

          <div className="mt-4">
            <SpeechRow guide="teacher" mood="encourage" size={44}>
              <p className="font-semibold leading-snug">
                {status.unitId === "u1"
                  ? "Teman baru menunggumu! Sapa dia, perkenalkan dirimu dengan namamu sendiri, jawab kabar, dan bilang asal atau tempat tinggalmu — tanpa teks jadi."
                  : "Ini ujian kecil seperti di les, untuk membuktikan materi unit ini sudah nempel. Jawab dari ingatanmu ya — hasil dan pembahasannya muncul setelah semua soal selesai."}
              </p>
            </SpeechRow>
          </div>

          <ul className="mt-4 grid gap-2 text-[15px] font-semibold leading-snug">
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              {status.unitId === "u1"
                ? "8 tugas: dengar nama & asal, baca tempat tinggal, jawab kabar (pilihan + ketik), susun pertanyaan, lalu ketik & bicara perkenalan datamu sendiri."
                : "12 soal campuran dari materi unit ini saja: kosakata, listening, grammar, susun kalimat, ketik, dan bicara."}
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              {status.unitId === "u1"
                ? "Tokoh berganti tiap percobaan. Bicara dari petunjuk nama/kabar/asal, contoh suara boleh didengar dulu, boleh dilewati: belum terverifikasi, bukan gagal."
                : "Tanpa panduan bunyi dan tanpa bocoran jawaban di tengah ujian. Soal bicara boleh dilewati."}
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              Lulus skor {EXAM_PASS_SCORE}+. Materi yang salah otomatis masuk
              Review Ingatan, dan ujian boleh diulang kapan saja.
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              Tidak mengunci belajar berikutnya — lanjut belajar selalu terbuka.
            </li>
          </ul>

          {status.record && (
            <p className="mt-4 text-center font-display font-bold text-[var(--dim)]">
              {status.record.passed
                ? `Sudah pernah lulus · skor terbaik ${status.record.best} · percobaan ke-${status.record.attempts + 1}`
                : `Skor terakhir ${status.record.last} · percobaan ke-${status.record.attempts + 1}, kamu pasti bisa`}
            </p>
          )}

          <button
            type="button"
            data-sound="primary"
            onClick={onStart}
            aria-label={status.unitId === "u1"
              ? "Mulai Ujian Akhir Unit 1, 8 tugas dengan teman baru"
              : `Mulai Ujian Pengulangan unit ${status.unitTitle}, 12 soal`}
            className="btn3d mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
          >
            <Play size={22} fill="currentColor" /> Mulai Ujian
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 py-2 font-display font-bold text-[var(--dim)] underline"
          >
            Nanti saja, lanjut belajar dulu
          </button>
        </div>
      </div>
    </div>
  );
}

function StageExamIntro({
  cp, record, onClose, onStart,
}: {
  cp: TeacherCheckpoint | undefined;
  record: GameState["exams"][string] | undefined;
  onClose: () => void;
  onStart: () => void;
}) {
  if (!cp) return null;
  const nextStage = stageExamNextStage(cp);
  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-16 pt-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali, belum ikut ujian tahap"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>
          <div className="mt-2 flex flex-col items-center text-center">
            <span className="node3d flex h-[72px] w-[72px] items-center justify-center rounded-full text-white" style={{ background: "#7c3aed", "--node-shadow": "#5b21b6" } as React.CSSProperties}>
              <GraduationCap size={40} />
            </span>
            <p className="mt-3 text-xs font-black uppercase tracking-wider text-[var(--dim)]">
              Gerbang ganti tahap
            </p>
            <h2 className="font-display text-[28px] font-bold leading-tight">{cp.title}</h2>
            <p className="font-display text-lg font-bold text-[var(--dim)]">
              Lulus membuka {nextStage}
            </p>
          </div>
          <div className="mt-5">
            <SpeechRow guide="teacher" mood="encourage" size={56}>
              <p className="font-semibold leading-snug">
                Setiap mau ganti tahap ada ujian dulu, seperti naik kelas.
                Ini membuktikan materi tahap ini sudah nempel sebelum
                lanjut ke materi yang lebih susah.
              </p>
            </SpeechRow>
          </div>
          <ul className="mt-5 grid gap-2.5 font-semibold">
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              14 soal campuran tahap ini saja: kata, pola kalimat, dengar,
              baca, tulis, dan ucap. ±{cp.minutes} menit.
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              Jawab dari ingatanmu; hasil dan pembahasan lengkap muncul
              setelah semua soal selesai. Soal ucap boleh dilewati.
            </li>
            <li className="flex items-start gap-2.5">
              <Check size={20} strokeWidth={3} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
              Lulus skor {EXAM_PASS_SCORE}+ membuka {nextStage}. Belum lulus
              bukan hukuman: kamu dapat ulasan terarah, materi yang salah
              masuk Review Ingatan, dan boleh coba lagi kapan saja.
            </li>
          </ul>
          {record && (
            <p className="mt-4 text-center font-display font-bold text-[var(--dim)]">
              {record.passed
                ? `Sudah pernah lulus · skor terbaik ${record.best} · percobaan ke-${record.attempts + 1}`
                : `Skor terakhir ${record.last} · percobaan ke-${record.attempts + 1}, kamu pasti bisa`}
            </p>
          )}
          <button
            type="button"
            data-sound="primary"
            onClick={onStart}
            aria-label={`Mulai ${cp.title}, 14 soal`}
            className="btn3d mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
          >
            <Play size={22} fill="currentColor" /> Mulai Ujian Tahap
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 py-2 font-display font-bold text-[var(--dim)] underline"
          >
            Nanti saja, ulas materinya dulu
          </button>
        </div>
      </div>
    </div>
  );
}

function ExamResultScreen({
  info, onClose, onNext, onRetry, onRepeatLesson, onReview,
}: {
  info: ExamResultInfo;
  onClose: () => void;
  onNext: () => void;
  onRetry: () => void;
  onRepeatLesson: () => void;
  onReview: () => void;
}) {
  const wrong = info.records.filter((r) => !r.correct && !r.skipped);
  // r56: bicara ujian akhir Unit 1 yang dilewati = belum
  // terverifikasi, bukan gagal dan bukan sempurna.
  const bicaraBelumTerverifikasi = info.records.some((r) => r.skipped
    && r.exercise.tag === "ujian-unit1" && r.exercise.type === "speaking");
  const stars = Math.min(
    info.score >= 90 ? 3 : info.score >= EXAM_PASS_SCORE ? 2 : 1,
    bicaraBelumTerverifikasi ? 2 : 3,
  );
  const stageExam = Boolean(info.stageExamNext);
  // Ulasan terarah (r51): kemampuan dan pelajaran mana yang perlu
  // diulang, bukan sekadar skor. Dihitung dari soal yang salah/
  // dilewati di ujian ini (bicara belum terverifikasi tidak ikut).
  const belumBisa = info.records.filter((r) => !r.correct
    && !(r.skipped && r.exercise.tag === "ujian-unit1"
      && r.exercise.type === "speaking"));
  const skipped = belumBisa.filter((r) => r.skipped);
  const arahUlangan = [...new Set(belumBisa
    .map((r) => r.exercise.simpulLemah)
    .filter((t): t is string => Boolean(t)))];
  const perKemampuan = [...belumBisa.reduce((m, r) => {
    const label = TYPE_LABELS[r.exercise.type] ?? r.exercise.type;
    m.set(label, (m.get(label) ?? 0) + 1);
    return m;
  }, new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const pelajaranUlang = [...new Set(belumBisa
    .map((r) => CORE_PATH.find((l) => l.id === r.exercise.lessonId)?.title)
    .filter((t): t is string => Boolean(t)))].slice(0, 3);
  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      {info.passed && <Confetti />}
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 pb-16 pt-8 text-center">
          <div className="flex items-end justify-center gap-3">
            <NamedAvatar guide="qori" mood={info.passed ? "celebrate" : "encourage"} size={88} />
            <NamedAvatar guide="you" mood={info.passed ? "proud" : "encourage"} size={88} />
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight">
            {stageExam
              ? info.passed ? "Lulus Ujian Tahap!" : "Belum Lulus, Tidak Apa-apa"
              : info.passed ? "Lulus Ujian!" : "Ujian Selesai"}
          </h2>
          <p className="mt-1 font-semibold text-[var(--dim)]">
            {stageExam
              ? `${info.unitTitle} · gerbang ke ${info.stageExamNext}`
              : info.unitId === "u1"
                ? `Ujian Akhir Unit 1 · ${info.cefr} · ${info.unitTitle}`
                : `Ujian Pengulangan · ${info.cefr} · ${info.unitTitle}`}
          </p>

          <div className="mt-4 flex gap-2" aria-label={`${stars} dari 3 bintang`}>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={46}
                className={n <= stars ? "anim-pop text-[var(--gold)]" : "text-[var(--border)]"}
                fill="currentColor"
                style={{ animationDelay: `${n * 0.15}s` }}
              />
            ))}
          </div>

          <p className="mt-3 font-display text-5xl font-bold leading-none">
            {info.score}
            <span className="text-2xl text-[var(--dim)]">/100</span>
          </p>
          <p className="mt-2 font-display font-bold text-[var(--dim)]">
            {info.correct} benar · {wrong.length} salah · {skipped.length} dilewati · dari {info.totalSemua} soal · +{info.xp} XP
            {" "}· skor terbaik {info.best} · percobaan ke-{info.attempts}
          </p>
          {skipped.length > 0 && (
            <p className="mt-1 max-w-md text-sm font-semibold text-[var(--dim)]">
              Dilewati atau terlewat artinya belum dinilai — bukan
              salah dan bukan dikuasai.
              {info.total !== info.totalSemua
                ? ` Skor dihitung dari ${info.total} soal yang dinilai.`
                : ""}
            </p>
          )}
          <p className="mt-3 max-w-md font-semibold text-[var(--dim)]">
            {stageExam
              ? info.passed
                ? `${info.stageExamNext} sekarang terbuka. ${skipped.length > 0 ? "Materi yang dilewati/salah tetap dijadwalkan di Review Ingatan biar makin nempel." : info.score >= 90 ? "Luar biasa, materi tahap ini benar-benar nempel!" : "Bagus! Materi yang masih salah tetap dijadwalkan di Review Ingatan biar makin nempel."}`
                : `Butuh ${EXAM_PASS_SCORE}+ untuk membuka ${info.stageExamNext}, jadi tahap berikutnya belum terbuka dulu. Ini bukan hukuman: ${wrong.length + skipped.length} materi yang belum bisa sudah masuk Review Ingatan. Ulas sebentar, lalu coba lagi kapan saja — soalnya berganti.`
              : info.passed
                ? bicaraBelumTerverifikasi
                  ? "Kamu lulus tugas yang kamu kerjakan. Bicara perkenalannya belum terverifikasi karena dilewati — bukan gagal, tapi juga belum sempurna. Coba lagi kapan saja untuk membuktikannya, tokohnya akan berganti."
                  : skipped.length > 0
                    ? "Kamu lulus dari soal yang dikerjakan. Materi yang dilewati/salah tetap dijadwalkan di Review Ingatan biar makin nempel."
                    : info.score >= 90
                      ? "Luar biasa, materi unit ini benar-benar nempel. Lanjut ke unit berikutnya!"
                      : "Bagus, kamu lulus! Materi yang masih salah tetap dijadwalkan di Review Ingatan biar makin nempel."
                : `Belum lulus (butuh ${EXAM_PASS_SCORE}+), tidak apa-apa — ini bukan hukuman. ${wrong.length + skipped.length} materi yang belum bisa sudah masuk Review Ingatan. Ulangi materinya sebentar, lalu coba ujian lagi. Belajar berikutnya tetap terbuka.`}
          </p>
          {belumBisa.length > 0 && (
            <div className="mt-4 w-full rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-4 py-3 text-left">
              <p className="font-display font-bold text-[var(--info-text)]">Ulasan terarah dari Qori</p>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--info-text)]">
                Yang perlu diulang: {perKemampuan.map(([label, n]) => `${label} (${n} soal)`).join(", ")}.
                {arahUlangan.length > 0
                  ? ` Arah ulangannya: ${arahUlangan.join("; ")}.`
                  : pelajaranUlang.length > 0
                    ? ` Pelajarannya: ${pelajaranUlang.join(", ")}.`
                    : ""}
                {" "}Materi itu sudah masuk Review Ingatan; tombol Ulangi Materi membuka pelajaran yang salah duluan.
              </p>
            </div>
          )}
          {bicaraBelumTerverifikasi && !info.passed && (
            <div className="mt-4 w-full rounded-2xl border-2 border-[var(--blue)] bg-[var(--info-bg)] px-4 py-3 text-left">
              <p className="font-display font-bold text-[var(--info-text)]">Bicara belum terverifikasi</p>
              <p className="mt-1 text-sm font-semibold leading-snug text-[var(--info-text)]">
                Tugas bicara perkenalan dilewati, jadi belum terbukti — itu bukan
                gagal dan tidak mengurangi apa-apa. Ulangi Simpul Bicara sebentar,
                lalu coba ujian lagi kapan saja; tokohnya akan berganti.
              </p>
            </div>
          )}

          <div className="mt-6 grid w-full gap-2">
            <button
              type="button"
              data-sound="primary"
              onClick={stageExam && !info.passed ? onRetry : onNext}
              className="btn3d flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              {stageExam && !info.passed ? "Coba Ujian Lagi" : "Lanjut Belajar"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onRetry}
                aria-label={stageExam ? "Ulangi Ujian Tahap ini" : "Ulangi Ujian Pengulangan unit ini"}
                className="eq-card flex items-center justify-center gap-2 px-3 py-3 font-display font-bold"
              >
                <RotateCcw size={19} /> Ulangi Ujian
              </button>
              <button
                type="button"
                onClick={onRepeatLesson}
                aria-label="Ulangi materi dari pelajaran soal yang salah"
                className="eq-card flex items-center justify-center gap-2 px-3 py-3 font-display font-bold"
              >
                <BookOpen size={19} /> Ulangi Materi
              </button>
            </div>
            <div className="flex items-center justify-center gap-6">
              {wrong.length > 0 && (
                <button type="button" onClick={onReview} className="py-2 font-display font-bold text-[var(--blue-dark)] underline">
                  Review Ingatan ({wrong.length} materi)
                </button>
              )}
              <button type="button" onClick={onClose} className="py-2 font-display font-bold text-[var(--dim)] underline">
                Beranda
              </button>
            </div>
          </div>

          {/* Pembahasan per soal */}
          <section className="mt-8 w-full text-left" aria-label="Pembahasan ujian">
            <SpeechRow guide="teacher" mood="happy" size={52}>
              <h3 className="font-display text-xl font-bold leading-snug">
                Pembahasan — lihat salahmu di mana, biar tidak terulang.
              </h3>
            </SpeechRow>
            <ol className="mt-4 grid gap-3">
              {info.records.map((rec, i) => {
                const ex = rec.exercise;
                const question = ex.type === "listening"
                  ? `Yang kamu dengar: “${ex.speakText ?? ""}”`
                  : ex.type === "builder"
                    ? `Susun kalimat: ${ex.prompt}`
                    : ex.prompt || ex.instruction;
                return (
                  <li key={`${ex.id}-${i}`} className="eq-card p-4">
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display font-black text-white ${
                          rec.correct ? "bg-[var(--accent)]" : rec.skipped ? "bg-[var(--locked-icon)]" : "bg-[var(--gold)]"
                        }`}
                        aria-hidden="true"
                      >
                        {rec.correct ? <Check size={19} strokeWidth={3.5} /> : rec.skipped ? "–" : <X size={19} strokeWidth={3.5} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">
                          Soal {i + 1} · {TYPE_LABELS[ex.type] ?? ex.type}
                          {rec.correct ? " · Benar" : rec.skipped && ex.tag === "ujian-unit1" && ex.type === "speaking" ? " · Belum terverifikasi" : rec.skipped ? " · Dilewati" : " · Belum tepat"}
                        </p>
                        <p className="mt-1 font-display text-lg font-bold leading-snug">{question}</p>
                        {ex.sub && ex.type !== "listening" && (
                          <p className="mt-0.5 font-semibold text-[var(--dim)]">{ex.sub}</p>
                        )}
                        <p className="mt-2 font-semibold">
                          Jawabanmu:{" "}
                          <span className={rec.correct ? "text-[var(--good-text)]" : "text-[var(--warn-text)]"}>
                            {rec.skipped ? "(dilewati)" : rec.given?.trim() ? `“${rec.given.trim()}”` : "(kosong)"}
                          </span>
                        </p>
                        {!rec.correct && !(rec.skipped && ex.tag === "ujian-unit1" && ex.type === "speaking") && (
                          <p className="font-semibold">
                            {ex.perkenalanSendiri ? "Contoh jawaban: " : "Jawaban benar: "}
                            <span className="text-[var(--good-text)]">“{ex.answer}”</span>
                          </p>
                        )}
                        <p className="mt-1 font-semibold text-[var(--dim)]">{ex.explain}</p>
                        {ex.speakText && (
                          <button
                            type="button"
                            aria-label={`Dengarkan jawaban soal ${i + 1}: ${ex.speakText}`}
                            onClick={() => speak(ex.speakText as string, ex.speakRate ?? 0.88)}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--info-bg)] px-3.5 py-1.5 font-display text-sm font-bold text-[var(--info-text)]"
                          >
                            <Volume2 size={16} /> Dengarkan
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            {skipped.length > 0 && (
              <p className="mt-3 text-center text-sm font-semibold text-[var(--dim)]">
                {skipped.length} soal dilewati dihitung belum bisa untuk skor dan materinya sudah masuk Review Ingatan — jujur itu bagus, bukan hukuman. Berani mencoba lagi di ujian berikutnya ya.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

// ============================ HASIL TES LEVEL ============================
// Nama panggilan ditanyakan di sini, sesudah cek — bukan di sambutan.
// Lompat level tidak menandai pelajaran bawah selesai.

function PlacementResultScreen({
  result, canSkip, hasProgress, initialName, onStartFromLevel, onStartFromScratch,
}: {
  result: PlacementResult;
  canSkip: boolean;
  hasProgress: boolean;
  initialName: string;
  onStartFromLevel: (name: string) => void;
  onStartFromScratch: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      <Confetti />
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 pt-10 text-center">
          <div className="flex items-end justify-center gap-3">
            <NamedAvatar guide="qori" mood="celebrate" size={88} />
            <NamedAvatar guide="you" mood="proud" size={88} />
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold">Estimasi Levelmu: {result.level}</h2>
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Skor {result.score}%. Kamu hanya naik level bila menguasai level di
            bawahnya, jadi hasilnya hati-hati. Soal latihan sekarang menyesuaikan
            level ini.{hasProgress ? " Progres belajarmu tidak dihapus." : ""}
          </p>
          <div className="mt-5 w-full divide-y-2 divide-[var(--border)]">
            {result.perLevel.map((row) => (
              <div key={row.level} className="flex items-center gap-3 py-2.5">
                <span className="w-10 text-left font-display text-lg font-bold">{row.level}</span>
                <span className="flex-1">
                  <ProgressBar pct={row.total > 0 ? (row.correct / row.total) * 100 : 0} height={12} color={row.correct >= 2 ? "var(--accent)" : "var(--gold)"} />
                </span>
                <span className="font-display font-bold text-[var(--dim)]">{row.correct}/{row.total} benar</span>
              </div>
            ))}
          </div>

          {!initialName && (
            <label className="mt-5 block w-full text-left">
              <span className="font-display font-bold">
                Nama panggilanmu <span className="text-sm font-semibold text-[var(--dim)]">(boleh kosong)</span>
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Andi"
                maxLength={30}
                className="mt-1 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-base font-semibold outline-none focus:border-[var(--blue)]"
              />
            </label>
          )}

          <div className="mt-6 grid w-full gap-2">
            {canSkip ? (
              <>
                <button
                  type="button"
                  data-sound="primary"
                  onClick={() => onStartFromLevel(name.trim())}
                  className="btn3d flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                >
                  Mulai dari level {result.level}
                </button>
                <p className="text-sm font-semibold text-[var(--dim)]">
                  Pelajaran di bawah {result.level} terbuka untuk diulang — tidak ditandai selesai.
                </p>
                <button
                  type="button"
                  onClick={() => onStartFromScratch(name.trim())}
                  className="py-2 font-display font-bold text-[var(--blue-dark)] underline"
                >
                  {hasProgress ? "Tetap di titik belajarku sekarang" : "Tetap mulai dari awal (A1)"}
                </button>
              </>
            ) : (
              <button
                type="button"
                data-sound="primary"
                onClick={() => onStartFromScratch(name.trim())}
                className="btn3d flex h-14 w-full items-center justify-center rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                {hasProgress ? "Kembali belajar" : `Mulai belajar dari ${result.level}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================ BANTUAN BELAJAR ============================

function ShopSheet({
  state, onClose, onBuy,
}: {
  state: GameState;
  onClose: () => void;
  onBuy: (id: string) => boolean;
}) {
  return (
    <div
      className="eq-bottom-pad fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bantuan Belajar Bu Sari"
      onClick={onClose}
    >
      <div
        className="anim-slide-up max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
            <NamedAvatar guide="seller" mood="happy" size={48} />
            Bantuan Belajar Bu Sari
          </h2>
          <span className="rounded-full bg-[var(--good-bg)] px-3 py-1.5 font-display font-bold text-[var(--good-text)]">
            Gratis
          </span>
        </div>
        <p className="mt-1 font-semibold text-[var(--dim)]">
          Pelindung streak dan boost XP, gratis tanpa mata uang.
          Kostum Qori juga gratis di Profil.
          Hearts unlimited, jadi salah tidak pernah menghentikan belajar.
          {state.freeze > 0 ? ` Streak freeze: ${state.freeze}.` : ""}
          {state.boost ? " · Boost XP aktif" : ""}
        </p>

        <div className="mt-4 grid gap-3">
          {SHOP.map((item) => {
            const disabled =
              (item.id === "boost" && state.boost) ||
              (item.id === "freeze" && state.freeze >= 3);
            return (
              <div key={item.id} className="flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] p-4">
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white ${
                    item.id === "freeze" ? "bg-[var(--blue)]" : "bg-[#ff9600]"
                  }`}
                >
                  <Icon name={item.icon} size={28} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold leading-tight">{item.title}</p>
                  <p className="text-sm font-semibold text-[var(--dim)]">
                    {item.id === "freeze" && state.freeze >= 3 ? "Sudah maksimal (3 freeze)." : item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  data-sound="none"
                  disabled={disabled}
                  aria-label={`Ambil ${item.title}, gratis`}
                  onClick={() => onBuy(item.id)}
                  className="btn3d shrink-0 rounded-2xl bg-[var(--gold)] px-3 py-2.5 font-display font-bold text-[#5c4300] disabled:opacity-50"
                  style={{ "--btn-shadow": "var(--gold-dark)" } as React.CSSProperties}
                >
                  Ambil gratis
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[var(--surface2)] p-4">
          <Shield size={22} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
          <p className="text-sm font-semibold">
            XP hanya penanda progres belajarmu, bukan mata uang.
            Tidak ada yang perlu dibeli untuk terus belajar.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display font-bold uppercase tracking-wide text-white"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
