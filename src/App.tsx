import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
Award, BookOpen, CalendarDays, Check, ChevronDown, Clock, Cloud, Coins, Compass,
Crown, Dumbbell, Flame, Footprints, Gem, GraduationCap, Hand, Headphones, Heart,
History, Home, Library, Lock, Map as MapIcon, MessagesSquare, Mic, Moon, Mountain,
Play, Presentation, Repeat, Rocket, RotateCcw, Send, Settings, Shield, ShoppingBag, Snowflake, Sparkles,
Star, Sun, Swords, Target, Trash2, Trophy, User, Users, UtensilsCrossed, Volume2, VolumeX, Zap,
Briefcase, Music, Smartphone, Smile, type LucideIcon,
} from "lucide-react";
import { ALL_LESSONS, TOTAL_VOCAB, UNITS, type FlatLesson } from "./curriculum";
import {
answerMatches, cefrRate, cefrTestSet, conversationSet, grammarSet, lessonExercises,
listeningSet, practiceExercises, practiceHistoryKeys, readingSet,
reviewExercises, sentenceSet, skillSet,
speakingSet, translationSet, unitBossSet, unitTestSet, verbExercises, vocabularySet,
writingSet, type Exercise, type SkillId,
} from "./exercises";
import { GeminiSettings } from "./GeminiSettings";
import { SpeakingStudio } from "./SpeakingStudio";
import { ACADEMY_MODULES } from "./studio";
import {
ACHIEVEMENTS, MAX_HEARTS, SHOP, SRS_INTERVAL_DAYS, TYPE_LABELS,
adjustDifficulty, cefrIndexOf, checkAchievements, dailyQuests, defaultState,
difficultyLabel, dueMistakes, isUnlocked, levelOf,
markStudied, nextLesson, nextReviewDue, normalizeState, refreshDaily,
todayKey, weakestType, wordOfDay, type GameState,
} from "./game";
import { LessonRunner, type AnswerRecord } from "./LessonRunner";
import {
SPEAKING_SCENARIOS, TUTOR_MODES, adaptiveRecommendation, cefrEstimate,
lessonsBelowLevel, mastery, placementExercises, planSteps, scenarioExercises,
scorePlacement, skillStats, tutorContext, type PlacementResult,
type SpeakingScenario, type TutorModeId,
} from "./learning";
import { Avatar, Mascot, NamedAvatar, SpeechRow, scenarioCharacter, CHARACTER_INFO } from "./Mascot";
import { VerbLab } from "./VerbLab";
import { WordBank } from "./BankKata";
import { BANK_TOTAL, wordOfDayBank, type BankLevel } from "./wordbank";
import { listenOnce, playSound, recognitionSupported, speak, stopSpeaking, type SoundKind } from "./speech";

// Adaptasi runtime website: di Muse atribut input ini dibuat makro SDK
// dari skema server; di website ditulis langsung, tampilan sama.
const FIELDS = { tutorChat: { message: { name: "message", maxLength: 600, required: true } } };
type TutorMessage = ApiResponse<typeof api, "getState">["messages"][number];
type Tab = "home" | "learn" | "practice" | "speaking" | "profile";

type Session = {
  kind: "lesson" | "practice" | "placement";
  title: string;
  exercises: Exercise[];
  lesson?: FlatLesson;
  practiceId?: string;
  loseHearts: boolean;
};

type FinishInfo = {
  title: string;
  xp: number;
  coins: number;
  accuracy: number;
  correct: number;
  total: number;
  stars: number;
  isLesson: boolean;
  nextTitle?: string;
  nextLessonId?: string;
  reduced?: boolean;
  newVocab: number;
  boosted: boolean;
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

export function App() {
  const queryClient = useQueryClient();
  const remote = useQuery({ queryKey: ["eq-state"], queryFn: () => api.getState({}) });
  const [state, setState] = useState<GameState>(() => defaultState());
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [intro, setIntro] = useState<FlatLesson | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [finish, setFinish] = useState<FinishInfo | null>(null);
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [verbOpen, setVerbOpen] = useState(false);
  const [bankOpen, setBankOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; title: string; desc: string; icon: string }[]>([]);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const sessionRef = useRef<Session | null>(null);
  sessionRef.current = session;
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
    setReady(true);
  }, [remote.data, ready]);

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
    saveTimer.current = setTimeout(() => enqueueSave(stateRef.current), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, ready]);

  // Segarkan hearts/streak/quest berkala & saat aplikasi kembali dibuka,
  // dan simpan segera saat aplikasi disembunyikan (HP dikunci/ditutup).
  useEffect(() => {
    if (!ready) return undefined;
    const tick = () => {
      const refreshed = refreshDaily(stateRef.current);
      if (JSON.stringify(refreshed) !== JSON.stringify(stateRef.current)) {
        stateRef.current = refreshed;
        setState(refreshed);
      }
    };
    const interval = setInterval(tick, 60000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        enqueueSave(stateRef.current);
      } else {
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  // Bunyi ketuk lembut untuk semua tombol (satu pendengar terpusat, jadi
  // konsisten di semua layar termasuk pelajaran & Speaking Studio):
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
    let next = fn(stateRef.current);
    const fresh = checkAchievements(next);
    if (fresh.length > 0) {
      next = {
        ...next,
        achievements: [...next.achievements, ...fresh.map((a) => a.id)],
        coins: next.coins + fresh.length * 20,
      };
      if (!opts?.silentAchievements) {
        setTimeout(() => {
          for (const a of fresh) pushToast(`Pencapaian: ${a.title}`, `${a.desc} · +20 koin`, a.icon);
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

  const unlockedLessons = useMemo(
    () => ALL_LESSONS.filter((l) => isUnlocked(state, l.index) || state.completed[l.id]),
    [state],
  );
  const upcoming = nextLesson(state);
  const allDone = ALL_LESSONS.every((l) => state.completed[l.id]);
  const lvl = levelOf(state.xp);
  const quests = dailyQuests(state);
  const weak = weakestType(state);
  const doneCount = Object.keys(state.completed).length;
  const progressPct = Math.round((doneCount / ALL_LESSONS.length) * 100);

  // ---------- sesi belajar ----------
  function startLesson(lesson: FlatLesson) {
    if (stateRef.current.hearts <= 0) {
      pushToast("Hearts habis", "Isi ulang hearts di toko — koinmu unlimited (∞), jadi belajar tidak pernah berhenti!", "heart");
      setShopOpen(true);
      return;
    }
    setIntro(null);
    setFinish(null);
    setSession({
      kind: "lesson",
      title: lesson.title,
      // Soal bervariasi tiap percobaan agar jawaban tidak sekadar dihafal.
      exercises: lessonExercises(lesson, `-${Date.now()}`),
      lesson,
      loseHearts: true,
    });
  }

  function startPractice(id: string) {
    const current = stateRef.current;
    const done = ALL_LESSONS.filter((l) => current.completed[l.id]);
    const pool = done.length > 0 ? done : unlockedLessons;
    // Materi yang sudah dibuka: yang selesai + pelajaran berikutnya.
    // Latihan Cepat/Tantangan Campuran mengambil dari sini (dulu hanya
    // dari yang selesai, jadi pemula 1 pelajaran soalnya itu-itu saja).
    const openedPool = unlockedLessons.length > 0 ? unlockedLessons : pool;
    const focusLesson = done.length > 0
      ? done.reduce((a, b) => (b.index > a.index ? b : a))
      : nextLesson(current);
    const practiceOpts = {
      lessons: openedPool,
      focusLessonId: focusLesson.id,
      weakestType: weakestType(current)?.type ?? null,
      recent: current.recentQuestions,
      difficulty: current.difficulty,
    };
    let exercises: Exercise[] = [];
    let title = "";
    if (id === "review") {
      const due = dueMistakes(stateRef.current);
      if (stateRef.current.mistakes.length === 0) {
        pushToast("Belum ada kesalahan", "Selesaikan pelajaran dulu, kesalahanmu akan muncul di sini untuk diulang.", "target");
        return;
      }
      if (due.length === 0) {
        const nextDue = nextReviewDue(stateRef.current);
        const when = nextDue
          ? new Date(nextDue).toLocaleString("id-ID", { weekday: "long", hour: "2-digit", minute: "2-digit" })
          : "nanti";
        pushToast("Review belum jatuh tempo", `Semua kesalahanmu sudah diulang. Review berikutnya ${when}. Mengulang pada waktunya membuat ingatan lebih kuat.`, "target");
        return;
      }
      exercises = reviewExercises(due);
      title = "Review Kesalahan";
    } else if (id === "verb" || id.startsWith("verb-")) {
      const mode = id === "verb-dasar" ? "dasar"
        : id === "verb-bentuk" ? "bentuk"
        : id === "verb-kalimat" ? "kalimat"
        : "campuran";
      exercises = verbExercises(8, mode);
      title = mode === "dasar" ? "Verb Dasar"
        : mode === "bentuk" ? "Verb 1, 2, 3"
        : mode === "kalimat" ? "Verb: Benar atau Salah?"
        : "Kuis Verb";
    } else if (id === "quick") {
      // Latihan Cepat: 6 soal fokus materi terakhir/terlemah.
      exercises = practiceExercises({ ...practiceOpts, mode: "quick", count: 6 });
      title = "Latihan Cepat";
    } else if (id === "challenge" || id === "daily-challenge") {
      // Tantangan Campuran: 10 soal luas dari semua materi terbuka + verb.
      exercises = practiceExercises({ ...practiceOpts, mode: "challenge", count: 10 });
      title = "Tantangan Campuran";
    } else if (id === "listening") {
      exercises = listeningSet(pool, 8);
      title = "Listening Lab";
    } else if (id === "speaking") {
      exercises = speakingSet(pool, 6);
      title = "Speaking Studio";
    } else if (id === "conversation") {
      exercises = conversationSet(pool);
      title = "Simulasi Percakapan";
    } else if (id === "reading") {
      exercises = readingSet(pool);
      title = "Reading Corner";
    } else if (id.startsWith("quick-")) {
      const minutes = Number(id.slice(6)) || 5;
      const count = minutes <= 5 ? 6 : minutes <= 10 ? 12 : 18;
      exercises = practiceExercises({
        ...practiceOpts, mode: minutes <= 5 ? "quick" : "challenge", count,
      });
      title = `Latihan ${minutes} Menit`;
    } else if (id.startsWith("intensive-")) {
      const minutes = Number(id.slice(10)) || 30;
      const count = minutes <= 30 ? 24 : 36;
      exercises = practiceExercises({ ...practiceOpts, mode: "challenge", count });
      title = `Intensive Training ${minutes} Menit`;
    } else if (id === "weakness") {
      const rec = adaptiveRecommendation(stateRef.current);
      if (rec.practiceId === "review" && dueMistakes(stateRef.current).length > 0) {
        startPractice("review");
        return;
      }
      const skillFor: Record<string, SkillId> = {
        listening: "listening", speaking: "speaking", reading: "reading",
        conversation: "conversation", quick: "vocabulary",
      };
      const skill = skillFor[rec.practiceId] ?? "vocabulary";
      exercises = skillSet(skill, pool, 10);
      title = "Weakness Training";
    } else if (id.startsWith("daily-")) {
      const skill = id.slice(6) as SkillId;
      exercises = skillSet(skill, pool, 8);
      title = `Daily Training: ${skill}`;
    } else if (id.startsWith("skill-")) {
      // Free practice: skill-<skill>-<CEFR>, materi level pilihan pengguna.
      const parts = id.split("-");
      const cefr = (parts[parts.length - 1] ?? "A1").toUpperCase();
      const skill = parts.slice(1, -1).join("-") as SkillId;
      const levelPool = ALL_LESSONS.filter((l) => l.unit.cefr === cefr);
      exercises = skillSet(skill, levelPool.length > 0 ? levelPool : pool, 8);
      title = `Free Practice ${cefr}: ${skill}`;
    } else if (id === "vocabulary") {
      exercises = vocabularySet(pool, 8);
      title = "Vocabulary Training";
    } else if (id === "grammar") {
      exercises = grammarSet(pool, 8);
      title = "Grammar Training";
    } else if (id === "sentence") {
      exercises = sentenceSet(pool, 8);
      title = "Sentence Construction";
    } else if (id === "writing") {
      exercises = writingSet(pool, 6);
      title = "Writing Practice";
    } else if (id === "translation") {
      exercises = translationSet(pool, 8);
      title = "Translation Practice";
    } else if (id.startsWith("boss-")) {
      const unitId = id.slice(5);
      const unit = UNITS.find((u) => u.id === unitId);
      exercises = unitBossSet(unitId, 10);
      title = `Mini Boss: ${unit?.title ?? "Unit"}`;
    } else if (id.startsWith("exam-unit-")) {
      const unitId = id.slice(10);
      const unit = UNITS.find((u) => u.id === unitId);
      exercises = unitTestSet(unitId);
      title = `Tes Unit: ${unit?.title ?? ""}`;
    } else if (id.startsWith("exam-cefr-")) {
      const cefr = id.slice(10).toUpperCase();
      exercises = cefrTestSet(cefr, unlockedLessons);
      title = `Tes Level ${cefr}`;
    } else if (id === "exam-sim") {
      exercises = [
        ...vocabularySet(pool, 5),
        ...grammarSet(pool, 5),
        ...listeningSet(pool, 4),
        ...readingSet(pool).slice(0, 3),
        ...translationSet(pool, 3),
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
      const keys = practiceHistoryKeys(exercises);
      update((st) => ({
        ...st,
        recentQuestions: [...st.recentQuestions, ...keys].slice(-160),
      }), { silentAchievements: true });
    }
    setFinish(null);
    setSession({ kind: "practice", title, exercises, practiceId: id, loseHearts: false });
  }

  function startPlacement() {
    setFinish(null);
    setPlacementResult(null);
    setSession({
      kind: "placement",
      title: "Cek Level",
      exercises: placementExercises(),
      practiceId: "placement",
      loseHearts: false,
    });
  }

  function startScenario(scenario: SpeakingScenario) {
    setFinish(null);
    setSession({
      kind: "practice",
      title: `Speaking: ${scenario.title}`,
      exercises: scenarioExercises(scenario),
      practiceId: `scenario-${scenario.id}`,
      loseHearts: false,
    });
  }

  /** Jalankan satu langkah rencana belajar harian. */
  function runPlanStep(action: string) {
    if (action === "lesson") {
      setIntro(nextLesson(stateRef.current));
    } else if (action === "tutor") {
      update((s) => ({ ...s, tutorMode: "speaking" }));
      setTab("speaking");
    } else if (action === "review" && dueMistakes(stateRef.current).length === 0) {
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
      const mistakeKey = rec.exercise.mistakeEn?.toLowerCase();
      if (!rec.correct && !rec.skipped) {
        if (!rec.retry && sess?.loseHearts && next.hearts > 0) {
          if (next.hearts === MAX_HEARTS) next.heartsAt = Date.now();
          next.hearts -= 1;
        }
        if (rec.exercise.mistakeEn && rec.exercise.mistakeId && mistakeKey) {
          // Salah di review: jeda 1 jam sebelum boleh diulang (anti farming hearts).
          // Kesalahan baru dari pelajaran: langsung bisa di-review setelah sesi.
          const dueAt = sess?.practiceId === "review" ? Date.now() + 3600000 : Date.now();
          const existing = next.mistakes.find((m) => m.key === mistakeKey);
          if (existing) {
            next.mistakes = next.mistakes.map((m) =>
              m.key === mistakeKey
                ? { ...m, count: rec.retry ? m.count : m.count + 1, box: 0, due: dueAt }
                : m,
            );
          } else {
            next.mistakes = [
              ...next.mistakes,
              {
                key: mistakeKey,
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
      if (rec.correct && mistakeKey) {
        // Spaced repetition: kotak naik hanya bila materi sudah jatuh tempo
        // (mengingat setelah jeda), bukan karena baru saja melihat jawabannya.
        // Tiga kali ingat berjeda = materi dianggap dikuasai dan keluar bank.
        next.mistakes = next.mistakes.flatMap((m) => {
          if (m.key !== mistakeKey) return [m];
          if (rec.retry || (m.due ?? 0) > Date.now()) return [m];
          const box = (m.box ?? 0) + 1;
          if (box >= 3) return [];
          const interval = SRS_INTERVAL_DAYS[box] ?? 7;
          return [{ ...m, box, due: Date.now() + interval * 86400000 }];
        });
      }
      return next;
    }, { silentAchievements: true });
  }

  function handleFinish(records: AnswerRecord[]) {
    const sess = sessionRef.current;
    if (!sess) return;
    // Konsumsi sesi segera: klik ganda tombol Selesai tidak memberi hadiah dua kali.
    sessionRef.current = null;
    const current = stateRef.current;
    if (sess.kind === "placement") {
      const result = scorePlacement(records);
      update((s) => markStudied({
        ...s,
        placement: { level: result.level, score: result.score, date: todayKey() },
        levelChecked: true,
        // Hasil cek level menentukan susahnya soal latihan berikutnya.
        // Progres yang sudah ada tidak dihapus; titik mulai peta dipilih
        // pengguna di layar hasil.
        difficulty: cefrIndexOf(result.level),
      }));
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
    const scored = records.filter((r) => !r.skipped && !r.retry);
    const correct = scored.filter((r) => r.correct).length;
    const total = Math.max(1, scored.length);
    const accuracy = Math.round((correct / total) * 100);
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const lesson = sess.kind === "lesson" ? sess.lesson : undefined;
    const isLesson = Boolean(lesson);
    const firstTime = lesson ? !current.completed[lesson.id] : false;
    let xp = isLesson
      ? firstTime
        ? 20 + correct * 2
        : 10 + correct
      : 8 + correct * 2;
    // Anti-farming: mengulang sesi yang sama berkali-kali di hari yang sama
    // memberi XP/koin makin kecil. Belajar materi baru tetap penuh.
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
    const newVocab = lesson
      ? lesson.vocab.filter((w) => !current.vocabLearned.includes(w.en.toLowerCase())).length
      : 0;

    update((s) => {
      let next: GameState = {
        ...s,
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
        perfectLessons: s.perfectLessons + (isLesson && accuracy === 100 && scored.length >= 5 ? 1 : 0),
      };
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
      if (sess.practiceId === "review" && next.hearts < MAX_HEARTS) {
        next.hearts += 1;
        if (next.hearts >= MAX_HEARTS) next.heartsAt = Date.now();
      }
      next = markStudied(next);
      return next;
    });

    playSound("finish", current.sound);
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
    setFinish({
      title: sess.title,
      xp,
      coins,
      accuracy,
      correct,
      total: scored.length,
      stars,
      isLesson: Boolean(isLesson),
      nextTitle: nextL?.title,
      nextLessonId: nextL?.id,
      newVocab,
      boosted,
      reduced,
    });
  }

  function buyItem(id: string): boolean {
    const item = SHOP.find((i) => i.id === id);
    if (!item) return false;
    const current = stateRef.current;
    // Koin unlimited (∞): mengambil item tidak pernah gagal karena koin
    // dan tidak mengurangi koin, supaya belajar sambil main tidak terhalang.
    if (id === "hearts" && current.hearts >= MAX_HEARTS) {
      pushToast("Hearts sudah penuh", "Kamu sudah punya 5 hearts.", "heart");
      return false;
    }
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
      if (id === "hearts" && s.hearts >= MAX_HEARTS) return s;
      if (id === "boost" && s.boost) return s;
      if (id === "freeze" && s.freeze >= 3) return s;
      bought = true;
      return {
        ...s,
        shopBuys: s.shopBuys + 1,
        hearts: id === "hearts" ? MAX_HEARTS : s.hearts,
        heartsAt: id === "hearts" ? Date.now() : s.heartsAt,
        freeze: id === "freeze" ? s.freeze + 1 : s.freeze,
        boost: id === "boost" ? true : s.boost,
      };
    });
    if (!bought) return false;
    playSound("correct", stateRef.current.sound);
    pushToast(item.title, "Berhasil diambil! Koinmu tetap ∞.", item.icon);
    return true;
  }

  function claimQuest(qid: string) {
    let reward = 0;
    update((s) => {
      // Validasi dari state terbaru: quest harus benar-benar selesai dan
      // belum diklaim. Hadiah diambil dari definisi quest, bukan dari UI.
      const quest = dailyQuests(s).find((q) => q.id === qid);
      if (!quest || quest.progress < quest.target || s.today.claimed.includes(qid)) return s;
      reward = quest.reward;
      return {
        ...s,
        coins: s.coins + quest.reward,
        today: { ...s.today, claimed: [...s.today.claimed, qid] },
      };
    });
    if (reward > 0) {
      playSound("finish", stateRef.current.sound);
      pushToast("Quest selesai!", `Kamu dapat ${reward} koin.`, "target");
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--bg)] px-6 text-center">
        <Mascot size={110} className="anim-bob" />
        <p className="font-display text-xl font-bold">Belajar Bahasa Inggris</p>
        <p className="font-semibold text-[var(--dim)]">
          {remote.isError ? "Gagal memuat progres. Periksa koneksimu lalu muat ulang." : "Menyiapkan petualanganmu…"}
        </p>
        {remote.isError && (
          <button
            type="button"
            onClick={() => void queryClient.invalidateQueries({ queryKey: ["eq-state"] })}
            className="btn3d rounded-2xl bg-[var(--accent)] px-5 py-3 font-display font-bold text-white"
          >
            Coba lagi
          </button>
        )}
      </div>
    );
  }

  const navItems: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: "home", label: "Beranda", icon: Home },
    { id: "learn", label: "Belajar", icon: BookOpen },
    { id: "practice", label: "Latihan", icon: Dumbbell },
    { id: "speaking", label: "Bicara", icon: Presentation },
    { id: "profile", label: "Profil", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Adaptasi runtime website: pengganti SafeAreaTopScrim SDK Muse. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-[var(--bg)]" />

      {/* Header status game */}
      <header className="sticky top-0 z-30 border-b-2 border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
        <div className="pt-safe">
          <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-2 px-4 py-2.5">
            <button
              type="button"
              aria-label={`Streak ${state.streak} hari. Streak artinya hari belajar berturut-turut.`}
              onClick={() => pushToast("Streak", "Streak adalah hari belajar berturut-turut. Belajar tiap hari agar apinya tidak padam!", "flame")}
              className="flex items-center gap-1 font-display text-lg font-bold text-[#ff9600]"
            >
              <Flame size={24} fill={state.streak > 0 ? "currentColor" : "none"} />
              {state.streak}
            </button>
            <button
              type="button"
              aria-label={`${state.xp} XP, level ${lvl.level}`}
              onClick={() => setTab("profile")}
              className="flex items-center gap-1 font-display text-lg font-bold text-[var(--blue)]"
            >
              <Gem size={22} fill="currentColor" />
              {state.xp} XP
            </button>
            <button
              type="button"
              aria-label="Koin unlimited, tidak akan habis. Ketuk untuk membuka toko."
              onClick={() => setShopOpen(true)}
              className="flex items-center gap-1 font-display text-lg font-bold text-[var(--gold-dark)]"
            >
              <Coins size={22} />
              ∞
            </button>
            <button
              type="button"
              aria-label={`${state.hearts} hearts. Ketuk untuk membuka toko.`}
              onClick={() => setShopOpen(true)}
              className="flex items-center gap-1 font-display text-lg font-bold text-[var(--red)]"
            >
              <Heart size={22} fill="currentColor" />
              {state.hearts}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pb-28">
        {tab === "home" && (
          <HomeScreen
            state={state}
            upcoming={upcoming}
            allDone={allDone}
            onStartNext={() => setIntro(upcoming)}
            onOpenVerb={() => setVerbOpen(true)}
            onOpenBank={() => setBankOpen(true)}
            onQuick={() => startPractice("quick")}
            onReview={() => startPractice("review")}
            onCheckLevel={(name) => {
              if (name) update((s) => ({ ...s, name }));
              startPlacement();
            }}
            onStartFromZero={(name) => {
              update((s) => ({ ...s, name: name || s.name, levelChecked: true, difficulty: 0 }));
              setIntro(upcoming);
            }}
          />
        )}
        {tab === "learn" && (
          <LearnScreen
            state={state}
            onOpenVerb={() => setVerbOpen(true)}
            onOpenBank={() => setBankOpen(true)}
            onOpenLesson={(l) => setIntro(l)}
            onBoss={(unitId) => startPractice(`boss-${unitId}`)}
            onLocked={(msg) => pushToast("Masih terkunci", msg ?? "Selesaikan pelajaran sebelumnya dulu untuk membuka level ini.", "lock")}
          />
        )}
        {tab === "practice" && (
          <PracticeScreen
            state={state}
            weak={weak}
            onStart={startPractice}
            onOpenBank={() => setBankOpen(true)}
            onScenario={startScenario}
            onPlacement={startPlacement}
            onOpenSpeaking={() => setTab("speaking")}
          />
        )}
        {tab === "speaking" && (
          <SpeakingStudio
            state={state}
            onScenario={startScenario}
            onCoachDone={() => {
              markPlanStep("speaking");
              update((s) => {
                // Reward proses belajar: evaluasi speaking selesai = +10 XP,
                // maksimal 30 XP/hari dari coach agar tidak bisa farming.
                const gain = s.today.tutorXp < 30 ? 10 : 0;
                return markStudied({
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
                // dipakai farming XP/quest/liga tanpa belajar.
                const gain = s.today.tutorXp < 25 ? 5 : 0;
                return markStudied({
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
        )}
        {tab === "profile" && (
          <ProfileScreen
            state={state}
            lvl={lvl}
            doneCount={doneCount}
            progressPct={progressPct}
            onUpdate={update}
            onPlacement={startPlacement}
            onOpenShop={() => setShopOpen(true)}
            onToast={(title, desc) => pushToast(title, desc, "sparkles")}
            onExam={(id) => startPractice(id)}
            upcoming={upcoming}
            quests={quests}
            onClaim={claimQuest}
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
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[var(--border)] bg-[var(--surface)]" aria-label="Menu utama">
        <div className="pb-safe">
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
                  className={`flex flex-col items-center gap-0.5 py-2.5 font-display text-xs font-bold ${
                    active ? "text-[var(--accent-dark)]" : "text-[var(--dim)]"
                  }`}
                >
                  <span className={`flex h-9 w-14 items-center justify-center rounded-xl border-2 ${active ? "border-[#84d8ff] bg-[var(--info-bg)]" : "border-transparent"}`}>
                    <NavIcon size={24} />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Pengantar pelajaran */}
      {intro && !session && (
        <LessonIntro
          lesson={intro}
          done={Boolean(state.completed[intro.id])}
          hearts={state.hearts}
          boost={state.boost}
          onClose={() => setIntro(null)}
          onStart={() => startLesson(intro)}
        />
      )}

      {/* Sesi latihan */}
      {session && (
        <LessonRunner
          title={session.title}
          exercises={session.exercises}
          hearts={state.hearts}
          sound={state.sound}
          loseHearts={session.loseHearts}
          noRetry={session.kind === "placement"}
          onAnswer={handleAnswer}
          onBuyHearts={() => buyItem("hearts")}
          onFinish={handleFinish}
          onQuit={() => setSession(null)}
        />
      )}

      {/* Layar selesai */}
      {finish && !session && (
        <FinishScreen
          info={finish}
          onClose={() => setFinish(null)}
          onNext={() => {
            setFinish(null);
            const target = finish.nextLessonId
              ? ALL_LESSONS.find((l) => l.id === finish.nextLessonId)
              : undefined;
            setIntro(target ?? nextLesson(stateRef.current));
          }}
          onPractice={() => {
            setFinish(null);
            setTab("practice");
          }}
        />
      )}

      {/* Hasil tes penempatan */}
      {placementResult && !session && (
        <PlacementResultScreen
          result={placementResult}
          hasProgress={state.xp > 0 || Object.keys(state.completed).length > 0}
          canSkip={lessonsBelowLevel(placementResult.level).some((l) => !state.completed[l.id])}
          onStartFromLevel={() => {
            const below = lessonsBelowLevel(placementResult.level);
            update((s) => {
              const completed = { ...s.completed };
              const vocab = new Set(s.vocabLearned);
              for (const l of below) {
                if (!completed[l.id]) completed[l.id] = { stars: 1, best: placementResult.score, times: 1 };
                for (const w of l.vocab) vocab.add(w.en.toLowerCase());
              }
              return { ...s, completed, vocabLearned: [...vocab] };
            });
            setPlacementResult(null);
            setTab("home");
            pushToast(`Mulai dari ${placementResult.level}`, "Pelajaran di bawah levelmu ditandai selesai dan tetap bisa diulang kapan saja.", "compass");
          }}
          onStartFromScratch={() => {
            setPlacementResult(null);
            setTab("home");
          }}
        />
      )}

      {/* Belajar Verb */}
      {verbOpen && !session && (
        <VerbLab
          onClose={() => setVerbOpen(false)}
          onPlay={(mode) => {
            setVerbOpen(false);
            startPractice(mode === "campuran" ? "verb" : `verb-${mode}`);
          }}
        />
      )}

      {/* Bank Kata */}
      {bankOpen && !session && (
        <WordBank
          initialLevel={(difficultyLabel(state.difficulty) === "C1"
            ? "B2"
            : difficultyLabel(state.difficulty)) as BankLevel}
          onClose={() => setBankOpen(false)}
        />
      )}

      {/* Toko */}
      {shopOpen && (
        <ShopSheet
          state={state}
          onClose={() => setShopOpen(false)}
          onBuy={buyItem}
        />
      )}

      {/* Toast pencapaian */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-[70] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="anim-pop pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3 shadow-lg"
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
    </div>
  );
}

// ============================ BERANDA ============================
// Satu layar, satu tujuan: tombol LANJUT MAIN yang paling besar dan
// paling jelas. Dalam 3 detik pengguna tahu tombol mana yang dipencet.
// Quest, rencana, tantangan mingguan, dan toko pindah ke Profil
// ("Hari Ini & Lainnya") agar beranda tidak menumpuk fitur.

function HomeScreen({
  state, upcoming, allDone, onStartNext, onOpenVerb, onOpenBank,
  onQuick, onReview, onCheckLevel, onStartFromZero,
}: {
  state: GameState;
  upcoming: FlatLesson;
  allDone: boolean;
  onStartNext: () => void;
  onOpenVerb: () => void;
  onOpenBank: () => void;
  onQuick: () => void;
  onReview: () => void;
  onCheckLevel: (name: string) => void;
  onStartFromZero: (name: string) => void;
}) {
  const [nameInput, setNameInput] = useState(state.name);
  const goalPct = Math.min(100, Math.round((state.today.xp / state.dailyGoal) * 100));
  // Pengguna baru yang belum cek level. Pengguna lama berprogres sudah
  // dianggap melewatinya (lihat normalizeState), jadi tidak diganggu.
  const isNew = !state.levelChecked && state.xp === 0
    && Object.keys(state.completed).length === 0;
  const wod = wordOfDayBank(todayKey(), difficultyLabel(state.difficulty));
  const doneCount = Object.keys(state.completed).length;
  const goalReached = state.today.xp >= state.dailyGoal;
  const unitIndex = UNITS.findIndex((u) => u.id === upcoming.unit.id);
  const unitLessons = ALL_LESSONS.filter((l) => l.unit.id === upcoming.unit.id);
  const hasMistakes = state.mistakes.length > 0;

  if (isNew) {
    return (
      <div className="pb-2 pt-6">
        <div className="flex flex-col items-center text-center">
          <Mascot size={120} className="anim-bob" />
          <span className="text-xs font-black text-[var(--dim)]">Qori</span>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight">Halo! Aku Qori.</h2>
          <p className="mt-1 max-w-sm font-semibold text-[var(--dim)]">
            Sebelum mulai, aku mau tahu dulu: bahasa Inggrismu sudah sampai mana?
            Biar titik mulai dan susahnya soal pas untukmu, tidak terlalu gampang,
            tidak terlalu susah.
          </p>
        </div>
        <label className="mt-6 block">
          <span className="font-display font-bold">
            Nama panggilanmu <span className="text-sm font-semibold text-[var(--dim)]">(boleh kosong)</span>
          </span>
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Contoh: Andi"
            maxLength={30}
            className="mt-1 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-base font-semibold outline-none focus:border-[var(--blue)]"
          />
        </label>
        <button
          type="button"
          data-sound="primary"
          onClick={() => onCheckLevel(nameInput.trim())}
          aria-label="Mulai cek level, 11 soal singkat"
          className="btn3d mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-xl font-bold uppercase tracking-wide text-white"
        >
          <Compass size={22} /> Cek Level Dulu
        </button>
        <p className="mt-2 text-center text-sm font-semibold text-[var(--dim)]">
          11 soal singkat, sekitar 3 menit. Tidak apa-apa kalau salah atau
          belum bisa — justru itu yang mau aku tahu. Soal yang belum bisa
          boleh dilewati.
        </p>
        <button
          type="button"
          onClick={() => onStartFromZero(nameInput.trim())}
          className="eq-card mt-4 w-full px-4 py-3.5 font-display text-lg font-bold"
        >
          Aku mulai dari nol saja
        </button>
        <p className="mt-2 text-center text-sm font-semibold text-[var(--dim)]">
          Mulai dari pelajaran paling dasar. Cek level tetap bisa diikuti
          kapan saja di menu Profil.
        </p>
      </div>
    );
  }

  return (
    <div className="pb-2">
      {/* Sapaan Qori kontekstual: satu kalimat, langsung ke aksi */}
      <div className="mt-4 flex items-end gap-2">
        <div className="shrink-0 text-center">
          <Mascot size={76} className="anim-bob" mood={goalReached || allDone ? "celebrate" : "happy"} />
          <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
        </div>
        <div className="relative mb-3 flex-1 rounded-2xl rounded-bl-md border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <p className="font-display text-lg font-bold leading-snug">
            {allDone
              ? `Semua ${ALL_LESSONS.length} level selesai${state.name ? `, ${state.name}` : ""}. Kamu luar biasa!`
              : goalReached
                ? `Selamat${state.name ? `, ${state.name}` : ""}! Target hari ini tercapai. Mau lanjut satu level lagi?`
                : `Halo${state.name ? `, ${state.name}` : ""}! Satu ketukan, kita mulai.`}
          </p>
        </div>
      </div>

      {/* SATU kartu hero: pelajaran berikutnya + tombol utama */}
      <section
        className="mt-2 rounded-3xl p-5 text-white"
        style={{ background: upcoming.unit.color, boxShadow: `0 5px 0 ${upcoming.unit.dark}` }}
        aria-label="Pelajaran berikutnya"
      >
        <p className="text-xs font-black uppercase tracking-wider opacity-90">
          {upcoming.unit.cefr} · Unit {unitIndex + 1} dari {UNITS.length}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold leading-tight">{upcoming.unit.title}</h2>
        <p className="font-semibold opacity-95">
          {allDone ? "Ulangi level terakhir untuk menjaga ingatanmu." : upcoming.goal}
        </p>
        <div className="mt-3 flex items-center gap-2" aria-label={`Progres unit ini: ${unitLessons.filter((l) => state.completed[l.id]).length} dari ${unitLessons.length} level selesai`}>
          {unitLessons.map((l) => {
            const done = Boolean(state.completed[l.id]);
            const isNext = !allDone && l.id === upcoming.id;
            return (
              <span
                key={l.id}
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border-2"
                style={{
                  background: done ? "var(--gold)" : isNext ? "#b6f09c" : "rgba(255,255,255,0.35)",
                  borderColor: isNext ? "#ffffff" : "rgba(255,255,255,0.8)",
                  boxShadow: isNext ? "0 0 0 2px rgba(255,255,255,0.65)" : undefined,
                }}
              />
            );
          })}
          <span className="ml-1 text-sm font-bold opacity-95">
            {allDone ? "Unit selesai" : `Level berikutnya: ${upcoming.title}`}
          </span>
        </div>
        {state.boost && (
          <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#fff3c4] px-2.5 py-0.5 font-display text-xs font-bold text-[#7a5b00]">
            <Zap size={13} /> Boost XP 2x aktif
          </p>
        )}
        <button
          type="button"
          data-sound="primary"
          onClick={onStartNext}
          aria-label={allDone ? "Ulangi level terakhir" : `Lanjut belajar: ${upcoming.title}`}
          className="btn3d mx-auto mt-4 flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide"
          style={{ color: upcoming.unit.dark, "--btn-shadow": "rgba(0,0,0,0.18)" } as React.CSSProperties}
        >
          <Play size={22} fill="currentColor" />{" "}
          {allDone ? "Ulangi" : doneCount === 0 ? "Mulai Main" : "Lanjut Main"}
        </button>
      </section>

      {/* Target harian: jelas tercapai atau kurang berapa */}
      <div className="mt-4 px-1" aria-label="Target belajar hari ini">
        <div className="flex items-center justify-between gap-2 font-display text-sm font-bold">
          <span className="flex items-center gap-1.5">
            <Target size={16} className="text-[var(--red)]" />
            {goalReached
              ? `🎉 Target hari ini tercapai! · ${state.today.xp} XP hari ini`
              : `Target hari ini · ${state.today.xp}/${state.dailyGoal} XP`}
          </span>
          {!goalReached && (
            <span className="shrink-0 text-[var(--dim)]">
              kurang {state.dailyGoal - state.today.xp} XP lagi
            </span>
          )}
        </div>
        <div className="mt-1.5">
          <ProgressBar pct={goalPct} color={goalReached ? "var(--gold)" : "var(--accent)"} height={14} />
        </div>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          {goalReached
            ? `Melewati target ${state.dailyGoal} XP. Streak ${state.streak} harimu aman.`
            : "Satu level saja cukup untuk mencapainya."}
        </p>
      </div>

      {/* Kata Hari Ini dari Bank Kata */}
      <div className="eq-card mt-4 p-4" aria-label="Kata hari ini dari bank kata">
        <div className="flex items-start gap-3">
          <NamedAvatar guide="friend" mood="happy" size={48} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">
              Kata Hari Ini · {wod.level} · {wod.themeTitle}
            </p>
            <p className="font-display text-xl font-bold leading-tight">
              {wod.en} <span className="text-base font-semibold text-[var(--dim)]">= {wod.id}</span>
            </p>
            {wod.v2 && (
              <p className="mt-0.5 text-sm font-bold text-[var(--info-text)]">
                verb 1 {wod.en} · verb 2 {wod.v2} · verb 3 {wod.v3}
              </p>
            )}
            <p className="mt-1 font-semibold">{wod.example}</p>
            <p className="text-sm font-semibold text-[var(--dim)]">{wod.exampleId}</p>
            <button
              type="button"
              onClick={onOpenBank}
              aria-label={`Buka Bank Kata, ${BANK_TOTAL} kata per tema dan level`}
              className="mt-1.5 font-display font-bold text-[var(--blue-dark)] underline"
            >
              Lihat Bank Kata ({BANK_TOTAL} kata)
            </button>
          </div>
          <button
            type="button"
            aria-label={`Dengarkan pengucapan ${wod.en}`}
            onClick={() => speak(wod.en, cefrRate(wod.level))}
            className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
            style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
          >
            <Volume2 size={20} />
          </button>
        </div>
      </div>

      {/* Dua jalan pintas sejajar, tenang */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={hasMistakes ? onReview : onQuick}
          aria-label={hasMistakes
            ? `Review Kesalahan, ${state.mistakes.length} materi yang pernah salah`
            : "Latihan Cepat, 6 soal fokus materi terakhirmu"}
          className="eq-card flex flex-col items-start gap-1 p-4 text-left"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fff3c4] text-[#7a5b00]">
            {hasMistakes ? <RotateCcw size={22} /> : <Zap size={22} />}
          </span>
          <span className="font-display text-lg font-bold leading-tight">
            {hasMistakes ? "Review Kesalahan" : "Latihan Cepat"}
          </span>
          <span className="text-sm font-semibold text-[var(--dim)]">
            {hasMistakes
              ? `${state.mistakes.length} materi pernah salah`
              : "6 soal, ±3 menit"}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenVerb}
          aria-label="Buka Belajar Verb, kata kerja verb 1 verb 2 verb 3"
          className="eq-card flex flex-col items-start gap-1 p-4 text-left"
        >
          <NamedAvatar guide="teacher" mood="encourage" size={44} />
          <span className="font-display text-lg font-bold leading-tight">Belajar Verb</span>
          <span className="text-sm font-semibold text-[var(--dim)]">
            go → went → gone, bareng Bu Ratna
          </span>
        </button>
      </div>

      <p className="mt-4 text-center text-sm font-semibold text-[var(--dim)]">
        {doneCount} dari {ALL_LESSONS.length} level selesai · koin ∞ tidak akan habis
      </p>
    </div>
  );
}

// Panel "Hari Ini & Lainnya": quest, kata hari ini, rencana belajar,
// tes level, tantangan mingguan, dan toko. Dulu menumpuk di Beranda,
// sekarang di Profil agar Beranda bersih. Semua fitur tetap sama.
function TodayPanel({
  state, upcoming, quests, onClaim, onOpenShop, onPlacement, onChoosePlan, onPlanStep, onTogglePlanStep,
}: {
  state: GameState;
  upcoming: FlatLesson;
  quests: ReturnType<typeof dailyQuests>;
  onClaim: (id: string) => void;
  onOpenShop: () => void;
  onPlacement: () => void;
  onChoosePlan: (minutes: number) => void;
  onPlanStep: (action: string) => void;
  onTogglePlanStep: (stepId: string) => void;
}) {
  const goalPct = Math.min(100, Math.round((state.today.xp / state.dailyGoal) * 100));
  const isNew = !state.name && state.xp === 0;
  const wod = wordOfDay(state);
  const planToday = state.plan && state.plan.date === todayKey() ? state.plan : null;
  const steps = planToday ? planSteps(planToday.minutes) : [];
  return (
<section className="eq-card mt-4 overflow-hidden" aria-label="Hari ini dan lainnya">
  <div className="flex items-center justify-between px-4 pt-4">
    <h2 className="font-display text-xl font-bold">Hari Ini &amp; Lainnya</h2>
    <span className="rounded-full bg-[var(--surface2)] px-3 py-1 font-display text-sm font-bold text-[var(--dim)]">
      {state.today.xp}/{state.dailyGoal} XP
    </span>
  </div>

  {/* Target harian */}
  <div className="px-4 pb-4 pt-2">
    <div className="flex items-center gap-2">
      <Target size={18} className="shrink-0 text-[var(--red)]" />
      <div className="flex-1">
        <ProgressBar pct={goalPct} color={goalPct >= 100 ? "var(--gold)" : "var(--accent)"} height={14} />
      </div>
    </div>
    <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">
      {goalPct >= 100
        ? "Target hari ini tercapai. Kamu hebat!"
        : `${state.dailyGoal - state.today.xp} XP lagi menuju target. Satu pelajaran memberi sekitar 30 XP.`}
    </p>
  </div>

  {/* Quest harian */}
  <div className="border-t-2 border-[var(--border)] px-4 py-4" aria-label="Quest harian">
    <h3 className="flex items-center gap-2 font-display text-lg font-bold">
      <Swords size={19} className="text-[var(--blue)]" /> Quest Harian
    </h3>
    <div className="mt-3 grid gap-3">
      {quests.map((q) => {
        const claimed = state.today.claimed.includes(q.id);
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
            {claimed ? (
              <span className="flex shrink-0 items-center gap-1 font-display font-bold text-[var(--accent-dark)]">
                <Check size={17} strokeWidth={3} /> Klaim
              </span>
            ) : done ? (
              <button
                type="button"
                data-sound="none"
                onClick={() => onClaim(q.id)}
                aria-label={`Klaim hadiah quest ${q.title}, ${q.reward} koin`}
                className="btn3d shrink-0 rounded-xl bg-[var(--gold)] px-3 py-2 font-display font-bold text-[#5c4300]"
                style={{ "--btn-shadow": "var(--gold-dark)" } as React.CSSProperties}
              >
                +{q.reward} koin
              </button>
            ) : (
              <span className="shrink-0 font-display font-bold text-[var(--dim)]">
                {q.progress}/{q.target}
              </span>
            )}
          </div>
        );
      })}
    </div>
  </div>

  {/* Kata hari ini */}
  <div className="flex items-center gap-3 border-t-2 border-[var(--border)] px-4 py-4" aria-label="Kata hari ini">
    <NamedAvatar guide="friend" mood="happy" size={48} />
    <div className="min-w-0 flex-1">
      <p className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">Kata Hari Ini · dari Nara</p>
      <p className="font-display text-lg font-bold leading-tight">
        {wod.en} <span className="text-sm font-semibold text-[var(--dim)]">= {wod.id}</span>
      </p>
    </div>
    <button
      type="button"
      aria-label={`Dengarkan pengucapan ${wod.en}`}
      onClick={() => speak(wod.en, cefrRate(upcoming.unit.cefr))}
      className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
    >
      <Volume2 size={20} />
    </button>
  </div>

  {/* Rencana, tes level, dan toko disimpan di balik satu baris agar
      panel Hari Ini tetap ringkas; ketuk untuk membuka. */}
  <details className="border-t-2 border-[var(--border)]">
    <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 font-display font-bold [&::-webkit-details-marker]:hidden">
      Rencana, tes level &amp; toko
      <ChevronDown size={20} className="text-[var(--dim)]" />
    </summary>
  <div className="border-t-2 border-[var(--border)] px-4 py-4" aria-label="Rencana belajar hari ini">
    <h3 className="flex items-center gap-2 font-display text-lg font-bold">
      <CalendarDays size={19} className="text-[var(--accent-dark)]" /> Rencana Belajar
    </h3>
    {planToday ? (
      <>
        <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
          Sesi {planToday.minutes} menit · {planToday.done.length}/{steps.length} langkah selesai.
          Boleh berhenti di tengah, lanjut lagi nanti.
        </p>
        <div className="mt-3 grid gap-2">
          {steps.map((step) => {
            const done = planToday.done.includes(step.id);
            return (
              <div key={step.id} className="flex items-center gap-3 rounded-2xl bg-[var(--surface2)] px-3 py-2">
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
        <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
          Pilih lama sesi hari ini: review, materi baru, listening, speaking, dan campuran.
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

  {/* Tes level + toko sebagai baris ringkas */}
  {!state.placement && !isNew && (
    <button
      type="button"
      onClick={onPlacement}
      className="flex w-full items-center gap-3 border-t-2 border-[var(--border)] px-4 py-3.5 text-left"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--info-text)]">
        <Compass size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display font-bold leading-tight">Cek Level Saya</span>
        <span className="block text-sm font-semibold text-[var(--dim)]">11 soal singkat untuk tahu levelmu, A1–C1. Progresmu tidak dihapus.</span>
      </span>
      <Play size={18} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
    </button>
  )}
  <button
    type="button"
    onClick={onOpenShop}
    className="flex w-full items-center gap-3 border-t-2 border-[var(--border)] px-4 py-3.5 text-left"
  >
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff3c4] text-[#7a5b00]">
      <ShoppingBag size={20} />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-display font-bold leading-tight">Toko</span>
      <span className="block text-sm font-semibold text-[var(--dim)]">Hearts, streak freeze, dan boost XP 2x.</span>
    </span>
    <span className="flex shrink-0 items-center gap-1 font-display font-bold text-[var(--gold-dark)]">
      <Coins size={17} /> ∞
    </span>
  </button>
  </details>
</section>
  );
}

// ============================ BELAJAR: PETA PETUALANGAN ============================
// Peta perjalanan BAWAH KE ATAS seperti game petualangan: titik awal di
// bawah, materi berikutnya bergerak naik, jalur berkelok kiri-kanan.
// Setiap unit punya checkpoint (banner) dan mini-boss di puncaknya;
// gerbang CEFR terbuka setelah level sebelumnya selesai. Layar otomatis
// bergeser ke posisi pengguna saat ini.

function LearnScreen({
  state, onOpenVerb, onOpenBank, onOpenLesson, onBoss, onLocked,
}: {
  state: GameState;
  onOpenVerb: () => void;
  onOpenBank: () => void;
  onOpenLesson: (l: FlatLesson) => void;
  onBoss: (unitId: string) => void;
  onLocked: (message?: string) => void;
}) {
  const current = nextLesson(state);
  const allDone = ALL_LESSONS.every((l) => state.completed[l.id]);
  const currentRef = useRef<HTMLDivElement>(null);

  // Geser ke posisi saat ini sekali saat peta dibuka.
  useEffect(() => {
    const t = setTimeout(() => {
      currentRef.current?.scrollIntoView({ block: "center", behavior: "auto" });
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const offsets = [0, 52, 74, 52, 0, -52, -74, -52];
  // Render dari atas (C1) ke bawah (A1) di DOM, sehingga perjalanan
  // pengguna bergerak naik: mulai di bawah, tujuan di puncak.
  const unitsTopDown = [...UNITS].reverse();
  const cefrOrder = ["A1", "A2", "B1", "B2", "C1"];

  function jumpToCefr(cefr: string) {
    document
      .getElementById(`gate-${cefr}`)
      ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  return (
    <div className="py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">Peta Petualangan</h2>
        <button
          type="button"
          onClick={onOpenVerb}
          aria-label="Buka Belajar Verb, kata kerja verb 1 verb 2 verb 3"
          className="btn3d flex shrink-0 items-center gap-1.5 rounded-full bg-[#ce82ff] px-3.5 py-2 font-display text-sm font-bold text-white"
          style={{ "--btn-shadow": "#a560d8" } as React.CSSProperties}
        >
          <Repeat size={16} /> Belajar Verb
        </button>
      </div>
      <div className="mt-3">
        <SpeechRow guide="qori" mood="encourage" size={52}>
          <p className="font-semibold">
            {UNITS.length} unit, {ALL_LESSONS.length} level. Naik dari bawah
            ke atas bersamaku — ketuk lingkaran <strong>Kamu di sini</strong> untuk lanjut.
          </p>
        </SpeechRow>
      </div>

      <button
        type="button"
        onClick={onOpenBank}
        aria-label={`Buka Bank Kata, ${BANK_TOTAL} kata per tema dan level A1 sampai B2`}
        className="eq-card mt-4 flex w-full items-center gap-3 p-4 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--info-bg)] text-[var(--info-text)]">
          <BookOpen size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">Bank Kata</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">
            {BANK_TOTAL} kata · 12 tema · A1–B2, lengkap dengan contoh kalimat
          </span>
        </span>
        <Play size={20} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>

      <div className="chip-row mt-4" role="group" aria-label="Lompat ke level CEFR">
        {cefrOrder.map((lv) => {
          const lvLessons = ALL_LESSONS.filter((l) => l.unit.cefr === lv);
          const lvDone = lvLessons.filter((l) => state.completed[l.id]).length;
          return (
            <button
              key={lv}
              type="button"
              aria-label={`Lompat ke gerbang level ${lv}, ${lvDone} dari ${lvLessons.length} selesai`}
              onClick={() => jumpToCefr(lv)}
              className={`rounded-full border-2 border-b-4 px-4 py-2 font-display font-bold ${
                current.unit.cefr === lv
                  ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {lv} · {lvDone}/{lvLessons.length}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => currentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })}
          className="rounded-full border-2 border-b-4 border-[var(--blue)] bg-[var(--info-bg)] px-4 py-2 font-display font-bold text-[var(--info-text)]"
        >
          Posisi saya
        </button>
      </div>

      {/* Puncak perjalanan */}
      <div className="mt-6 flex flex-col items-center text-center">
        <span
          className={`node3d flex h-[76px] w-[76px] items-center justify-center rounded-full ${
            allDone ? "text-[#5c4300]" : "text-[var(--locked-icon)]"
          }`}
          style={{
            background: allDone ? "var(--gold)" : "var(--locked)",
            "--node-shadow": allDone ? "var(--gold-dark)" : "var(--locked-shadow)",
          } as React.CSSProperties}
          aria-hidden="true"
        >
          <Crown size={38} />
        </span>
        <p className="mt-2 font-display text-lg font-bold">
          {allDone ? "Puncak tercapai! Kamu menyelesaikan semua level." : "Puncak: Mahir Berbahasa Inggris"}
        </p>
        <p className="max-w-sm text-sm font-semibold text-[var(--dim)]">
          Menyelesaikan peta adalah fondasi kuat, bukan sertifikat C1 resmi.
          Kemampuan nyata tumbuh dari latihan bicara dan review setiap hari.
        </p>
      </div>

      {unitsTopDown.map((unit, unitIdx) => {
        const unitLessons = ALL_LESSONS.filter((l) => l.unit.id === unit.id);
        const unitDone = unitLessons.filter((l) => state.completed[l.id]).length;
        const unitComplete = unitDone === unitLessons.length;
        const UnitIcon = UNIT_ICONS[unit.icon] ?? Star;
        const nextUnit = unitsTopDown[unitIdx + 1];
        const showGate = !nextUnit || nextUnit.cefr !== unit.cefr;
        const gateLessons = ALL_LESSONS.filter((l) => l.unit.cefr === unit.cefr);
        const gateDone = gateLessons.filter((l) => state.completed[l.id]).length;
        const gateOpen = gateDone > 0 || unit.cefr === "A1";
        // Di dalam unit pun perjalanan naik: pelajaran pertama di bawah.
        const lessonsTopDown = [...unitLessons].reverse();
        return (
          <div key={unit.id}>
            {/* Mini boss di puncak unit */}
            <div className="relative grid justify-items-center py-3">
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 top-0 -translate-x-1/2 border-l-[3px] border-dashed border-[var(--border)]"
              />
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  aria-label={
                    unitComplete
                      ? `Mini Boss ${unit.title}: tantangan akhir unit, 10 soal campuran. Ketuk untuk melawan.`
                      : `Mini Boss ${unit.title} terkunci. Selesaikan ${unitLessons.length - unitDone} pelajaran lagi di unit ini.`
                  }
                  onClick={() =>
                    unitComplete
                      ? onBoss(unit.id)
                      : onLocked(
                          `Mini boss terbuka setelah semua pelajaran unit "${unit.title}" selesai (${unitDone}/${unitLessons.length}).`,
                        )
                  }
                  className="node3d relative flex h-[74px] w-[74px] items-center justify-center rounded-full"
                  style={{
                    background: unitComplete ? "var(--gold)" : "var(--locked)",
                    color: unitComplete ? "#5c4300" : "var(--locked-icon)",
                    "--node-shadow": unitComplete ? "var(--gold-dark)" : "var(--locked-shadow)",
                  } as React.CSSProperties}
                >
                  {unitComplete ? <Crown size={34} /> : <Lock size={30} />}
                </button>
                <span className="mt-1.5 max-w-[170px] text-center font-display text-[15px] font-bold leading-tight">
                  Mini Boss
                  <span className="block text-xs font-semibold text-[var(--dim)]">
                    {unitComplete ? "10 soal campuran unit ini" : `Selesaikan unit ini dulu (${unitDone}/${unitLessons.length})`}
                  </span>
                </span>
              </div>
            </div>

            {/* Node pelajaran, berkelok kiri-kanan, naik ke atas */}
            <section aria-label={`Unit ${unit.title}, level ${unit.cefr}`} className="relative">
              <div className="relative grid justify-items-center gap-1 py-2">
                <span
                  aria-hidden="true"
                  className="absolute bottom-6 left-1/2 top-6 -translate-x-1/2 border-l-[3px] border-dashed border-[var(--border)]"
                />
                {lessonsTopDown.map((lesson) => {
                  const done = state.completed[lesson.id];
                  const unlocked = isUnlocked(state, lesson.index);
                  const isCurrent = !allDone && current.id === lesson.id;
                  const offset = offsets[lesson.index % offsets.length] ?? 0;
                  const LessonIcon = done ? Check : unlocked ? Star : Lock;
                  return (
                    <div
                      key={lesson.id}
                      ref={isCurrent ? currentRef : undefined}
                      className="relative flex flex-col items-center py-1"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      {isCurrent && (
                        <span className="anim-bob relative z-10 mb-1 rounded-xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-display text-sm font-bold uppercase tracking-wide text-[var(--accent-dark)]">
                          Kamu di sini · Mulai
                        </span>
                      )}
                      <div className="relative">
                        {isCurrent && (
                          <Mascot
                            size={62}
                            className="anim-bob pointer-events-none absolute top-1/2 z-10 -translate-y-1/2"
                            style={offset >= 0 ? { right: "calc(100% + 12px)" } : { left: "calc(100% + 12px)" }}
                          />
                        )}
                        <button
                          type="button"
                          aria-label={
                            done
                              ? `${lesson.title}, selesai, ${done.stars} bintang. Ketuk untuk mengulang.`
                              : unlocked
                                ? `${lesson.title}. Ketuk untuk mulai.`
                                : `${lesson.title}, masih terkunci. Selesaikan pelajaran sebelumnya.`
                          }
                          onClick={() => (unlocked || done ? onOpenLesson(lesson) : onLocked())}
                          className={`node3d relative flex h-[68px] w-[68px] items-center justify-center rounded-full ${isCurrent ? "anim-pulse-ring" : ""}`}
                          style={{
                            background: done || unlocked ? unit.color : "var(--locked)",
                            color: done || unlocked ? "#fff" : "var(--locked-icon)",
                            "--node-shadow": done || unlocked ? unit.dark : "var(--locked-shadow)",
                          } as React.CSSProperties}
                        >
                          <LessonIcon size={30} strokeWidth={2.6} />
                        </button>
                      </div>
                      <span
                        className={`mt-1.5 max-w-[150px] text-center text-[15px] font-bold leading-tight ${
                          done || unlocked ? "" : "text-[var(--dim)]"
                        }`}
                      >
                        {lesson.title}
                      </span>
                      {done && (
                        <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              size={14}
                              className={n <= done.stars ? "text-[var(--gold)]" : "text-[var(--border)]"}
                              fill="currentColor"
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Checkpoint unit di kaki unit (awal unit saat naik) */}
              <div
                className="mt-1 flex items-center gap-3 rounded-2xl p-4 text-white"
                style={{ background: unit.color, boxShadow: `0 4px 0 ${unit.dark}` }}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/25">
                  <UnitIcon size={24} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black uppercase tracking-wider opacity-90">
                    Checkpoint · {unit.cefr} · {unitDone}/{unitLessons.length} selesai
                  </p>
                  <h3 className="font-display text-xl font-bold leading-tight">{unit.title}</h3>
                  <p className="text-sm font-semibold opacity-90">{unit.desc}</p>
                </div>
                {unitComplete && <Trophy size={26} className="shrink-0" />}
              </div>
            </section>

            {/* Gerbang CEFR di kaki level */}
            {showGate && (
              <div id={`gate-${unit.cefr}`} className="flex flex-col items-center py-5 text-center">
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-2xl text-white"
                  style={{ background: gateOpen ? "#2f7d00" : "var(--locked)", color: gateOpen ? "#fff" : "var(--locked-icon)" }}
                  aria-hidden="true"
                >
                  {gateOpen ? <Compass size={28} /> : <Lock size={26} />}
                </span>
                <p className="mt-2 font-display text-lg font-bold">
                  Gerbang {unit.cefr}
                  {unit.cefr === "A1" ? " · Titik Awal" : ""}
                </p>
                <p className="text-sm font-semibold text-[var(--dim)]">
                  {unit.cefr === "A1"
                    ? "Petualanganmu dimulai di sini. Naik terus ke atas!"
                    : gateOpen
                      ? `${gateDone}/${gateLessons.length} pelajaran level ${unit.cefr} selesai. Terus naik!`
                      : `Terbuka setelah level sebelumnya selesai. ${gateDone}/${gateLessons.length} pelajaran ${unit.cefr} selesai.`}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ============================ LATIHAN ============================
// Kategori sesi: Quick, Daily Training, Intensive, Weakness, Exam, Free,
// plus Translator & Interpreter Academy. Setiap sesi menampilkan tujuan,
// durasi, tingkat, dan jumlah soal sebelum dimulai; hasil + rekomendasi
// tampil di layar selesai. Tidak mengurangi hearts, koin unlimited.

function PracticeScreen({
  state, weak, onStart, onOpenBank, onScenario, onPlacement, onOpenSpeaking,
}: {
  state: GameState;
  weak: { type: string; label: string; wrong: number } | null;
  onStart: (id: string) => void;
  onOpenBank: () => void;
  onScenario: (scenario: SpeakingScenario) => void;
  onPlacement: () => void;
  onOpenSpeaking: () => void;
}) {
  const recommendation = adaptiveRecommendation(state);
  const level = cefrEstimate(state);
  const [freeSkill, setFreeSkill] = useState<SkillId>("vocabulary");
  const [freeLevel, setFreeLevel] = useState<string>(level);
  const [examUnit, setExamUnit] = useState<string>(nextLesson(state).unit.id);
  const [openAcademy, setOpenAcademy] = useState<string>("");
  const [drillAnswers, setDrillAnswers] = useState<Record<string, string>>({});
  const [drillChecked, setDrillChecked] = useState<Record<string, boolean>>({});

  const SKILLS: { id: SkillId; label: string; desc: string }[] = [
    { id: "vocabulary", label: "Vocabulary", desc: "Kata dan artinya" },
    { id: "grammar", label: "Grammar", desc: "Pola kalimat yang benar" },
    { id: "listening", label: "Listening", desc: "Dengar lalu pilih arti" },
    { id: "speaking", label: "Speaking", desc: "Ucapkan dengan mikrofon" },
    { id: "reading", label: "Reading", desc: "Baca teks, jawab soal" },
    { id: "writing", label: "Writing", desc: "Tulis terjemahan Inggris" },
    { id: "translation", label: "Translation", desc: "Indonesia ⇄ Inggris" },
    { id: "sentence", label: "Sentence Construction", desc: "Susun kata jadi kalimat" },
  ];

  function sessionCard(args: {
    id: string; title: string; goal: string; minutes: number; count: number;
    color: string; dark: string; icon: LucideIcon; badge?: string; levelLabel?: string;
  }) {
    const CardIcon = args.icon;
    return (
      <button
        key={args.id}
        type="button"
        aria-label={`Mulai ${args.title}. Tujuan: ${args.goal}. Sekitar ${args.minutes} menit, ${args.count} soal, tingkat ${args.levelLabel ?? level}.`}
        onClick={() => onStart(args.id)}
        className="flex w-full items-center gap-3 eq-card p-3.5 text-left"
      >
        <span
          className="node3d flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
          style={{ background: args.color, "--node-shadow": args.dark } as React.CSSProperties}
        >
          <CardIcon size={26} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 font-display text-lg font-bold leading-tight">
            {args.title}
            {args.badge && (
              <span className="rounded-full bg-[var(--red)] px-2 py-0.5 text-xs font-black text-white">{args.badge}</span>
            )}
          </span>
          <span className="block text-sm font-semibold text-[var(--dim)]">{args.goal}</span>
          <span className="mt-0.5 block text-xs font-black uppercase tracking-wide text-[var(--dim)]">
            ±{args.minutes} menit · {args.count} soal · tingkat {args.levelLabel ?? level}
          </span>
        </span>
        <Play size={22} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>
    );
  }

  function sectionTitle(title: string, desc: string) {
    return (
      <div className="mt-7">
        <h3 className="font-display text-xl font-bold">{title}</h3>
        <p className="text-sm font-semibold text-[var(--dim)]">{desc}</p>
      </div>
    );
  }

  return (
    <div className="py-5">
      <h2 className="font-display text-2xl font-bold">Latihan</h2>
      <p className="font-semibold text-[var(--dim)]">
        Main sebentar, dapat XP. Tidak mengurangi hearts, koin ∞ tidak pernah habis.
      </p>

      <section className="mt-4 rounded-2xl border-2 border-[#b8e6ff] bg-[var(--info-bg)] p-4" aria-label="Rekomendasi Qori">
        <div className="flex items-start gap-3">
          <NamedAvatar guide="qori" mood="encourage" size={56} />
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 font-display font-bold text-[var(--info-text)]">
              <Sparkles size={19} /> Saran Qori untukmu
            </h3>
            <p className="mt-1 font-semibold text-[var(--info-text)]">
              {recommendation.reason}
              {weak && ` Kamu paling sering salah di latihan ${weak.label} (${weak.wrong} kali).`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onStart(recommendation.practiceId)}
          className="btn3d mt-3 w-full rounded-2xl bg-[var(--blue)] px-4 py-3 font-display font-bold uppercase tracking-wide text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          Latih sekarang
        </button>
      </section>

      {sectionTitle("Pilihan Cepat", "Tiga pilihan saja. Ketuk satu, langsung main. Soal berganti tiap sesi, tidak itu-itu saja.")}
      <div className="mt-3 grid gap-3">
        {sessionCard({
          id: "quick", title: "Latihan Cepat",
          goal: "6 soal fokus materi terakhirmu, plus pengulangan kata lama dari Bank Kata. Bentuknya berganti-ganti.",
          minutes: 3, count: 6, color: "#ffc800", dark: "#e0a800", icon: Zap,
          levelLabel: difficultyLabel(state.difficulty),
        })}
        {sessionCard({
          id: "challenge", title: "Tantangan Campuran",
          goal: "10 soal campuran materi terbuka, Bank Kata sesuai levelmu, dan verb. XP lebih besar.",
          minutes: 6, count: 10, color: "#58cc02", dark: "#46a302", icon: Trophy,
          levelLabel: difficultyLabel(state.difficulty),
        })}
        {sessionCard({ id: "verb", title: "Kuis Verb", goal: "Kata kerja verb 1, 2, 3: go → went → gone. Belajar Verb juga ada di Beranda.", minutes: 5, count: 8, color: "#ce82ff", dark: "#a560d8", icon: Repeat })}
      </div>

      <button
        type="button"
        onClick={onOpenBank}
        aria-label={`Buka Bank Kata, ${BANK_TOTAL} kata per tema dan level A1 sampai B2`}
        className="eq-card mt-3 flex w-full items-center gap-3 p-4 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--info-bg)] text-[var(--info-text)]">
          <BookOpen size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold leading-tight">Bank Kata</span>
          <span className="block text-sm font-semibold text-[var(--dim)]">
            Lihat {BANK_TOTAL} kata yang jadi bahan latihanmu, per tema &amp; level
          </span>
        </span>
        <Play size={20} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
      </button>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="friend" mood="happy" size={44} />
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold leading-tight">Latihan per Kemampuan</span><span className="block text-sm font-semibold text-[var(--dim)]">Kosakata, grammar, listening, speaking, susun kalimat, review kesalahan.</span></span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
      <div className="mt-3 grid gap-3">
        {sessionCard({ id: "daily-vocabulary", title: "Vocabulary", goal: "Ingat kata dan artinya, dua arah.", minutes: 5, count: 8, color: "#ce82ff", dark: "#a560d8", icon: BookOpen })}
        {sessionCard({ id: "daily-grammar", title: "Grammar", goal: "Pola kalimat yang benar, dengan penjelasan.", minutes: 5, count: 8, color: "#1cb0f6", dark: "#1899d6", icon: Library })}
        {sessionCard({ id: "listening", title: "Listening", goal: "Dengarkan kata/kalimat, pilih artinya.", minutes: 5, count: 8, color: "#00c2a8", dark: "#009e88", icon: Headphones })}
        {sessionCard({ id: "speaking", title: "Speaking", goal: "Ucapkan kalimat dengan mikrofon (atau ketik).", minutes: 5, count: 6, color: "#58cc02", dark: "#46a302", icon: Mic })}
        {sessionCard({ id: "daily-sentence", title: "Sentence Construction", goal: "Susun kata acak menjadi kalimat yang benar.", minutes: 5, count: 8, color: "#ff86d0", dark: "#d95fb2", icon: MessagesSquare })}
        {sessionCard({
          id: "review", title: "Review Kesalahan (Smart Review)",
          goal: dueMistakes(state).length > 0
            ? `${dueMistakes(state).length} materi jatuh tempo hari ini. Selesai review memulihkan 1 heart.`
            : state.mistakes.length > 0
              ? `${state.mistakes.length} materi menunggu jadwal review berikutnya (spaced repetition).`
              : "Mengulang materi yang sering salah, dijadwalkan agar ingatan kuat. +1 heart.",
          minutes: 5, count: Math.max(1, Math.min(8, dueMistakes(state).length || state.mistakes.length)),
          color: "#ff4b4b", dark: "#d33131", icon: RotateCcw,
          badge: dueMistakes(state).length > 0 ? `${dueMistakes(state).length}` : undefined,
        })}
      </div>

              </div>
      </details>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="qori" mood="happy" size={44} />
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold leading-tight">Sesi Lebih Panjang &amp; Latih Kelemahan</span><span className="block text-sm font-semibold text-[var(--dim)]">10–45 menit, plus latihan otomatis untuk materi terlemahmu.</span></span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
      <div className="grid gap-3">
        {sessionCard({ id: "quick-10", title: "Latihan 10 Menit", goal: "Campuran seimbang dari pelajaran yang sudah terbuka.", minutes: 10, count: 12, color: "#ff9600", dark: "#e08600", icon: Zap })}
        {sessionCard({ id: "quick-15", title: "Latihan 15 Menit", goal: "Sesi campuran lebih dalam, tetap ringan.", minutes: 15, count: 18, color: "#ff4b4b", dark: "#d33131", icon: Flame })}

        {sessionCard({ id: "intensive-30", title: "Intensive 30 Menit", goal: "Campuran, listening, dan translation dalam satu sesi.", minutes: 30, count: 24, color: "#2f7d00", dark: "#1f5600", icon: Dumbbell })}
        {sessionCard({ id: "intensive-45", title: "Intensive 45 Menit", goal: "Sesi terdalam: semua kemampuan bergantian.", minutes: 45, count: 36, color: "#0b4a6b", dark: "#07344d", icon: Mountain })}
      </div>

            <div className="mt-3 grid gap-3">
        {sessionCard({
          id: "weakness", title: "Latih Kelemahanku",
          goal: weak
            ? `Fokus: ${weak.label} (salah ${weak.wrong} kali). Qori memilihkan soalnya.`
            : "Qori membaca riwayatmu dan memilih latihan yang paling kamu butuhkan.",
          minutes: 8, count: 10, color: "#ff9600", dark: "#e08600", icon: Target,
        })}
      </div>

              </div>
      </details>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="teacher" mood="happy" size={44} />
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold leading-tight">Ujian &amp; Tes Level</span><span className="block text-sm font-semibold text-[var(--dim)]">Tes per unit, tes level CEFR, simulasi ujian, cek level.</span></span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
      <div className="mt-3 grid gap-3">
        <div className="eq-card p-3.5">
          <p className="font-display text-lg font-bold leading-tight">Tes per Unit</p>
          <p className="text-sm font-semibold text-[var(--dim)]">
            Grammar, kosakata, listening, susun kalimat dari satu unit. ±10 menit, 14 soal.
          </p>
          <label className="mt-2 block">
            <span className="sr-only">Pilih unit untuk tes</span>
            <select
              value={examUnit}
              onChange={(e) => setExamUnit(e.target.value)}
              aria-label="Pilih unit untuk tes"
              className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 font-display font-bold"
            >
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>{u.cefr} · {u.title}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => onStart(`exam-unit-${examUnit}`)}
            className="btn3d mt-2 w-full rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold uppercase tracking-wide text-white"
          >
            Mulai Tes Unit
          </button>
        </div>
        <div className="eq-card p-3.5">
          <p className="font-display text-lg font-bold leading-tight">Tes per Level CEFR</p>
          <p className="text-sm font-semibold text-[var(--dim)]">
            Campuran materi satu level dari pelajaran yang sudah terbuka. ±12 menit.
          </p>
          <div className="chip-row mt-2" role="group" aria-label="Pilih level CEFR untuk tes">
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
        {sessionCard({ id: "exam-sim", title: "Simulasi Ujian", goal: "Vocabulary, grammar, listening, reading, translation seperti ujian sungguhan.", minutes: 20, count: 20, color: "#0b4a6b", dark: "#07344d", icon: GraduationCap })}
        <button
          type="button"
          onClick={onPlacement}
          className="flex w-full items-center gap-3 eq-card p-3.5 text-left"
        >
          <span className="node3d flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--blue)] text-white" style={{ "--node-shadow": "var(--blue-dark)" } as React.CSSProperties}>
            <Compass size={26} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-tight">Cek Level Saya</span>
            <span className="block text-sm font-semibold text-[var(--dim)]">
              11 soal singkat untuk estimasi CEFR A1–C1. Hasilnya mengatur susahnya soal latihan. Ulangi sebulan sekali.
            </span>
          </span>
          <Play size={22} className="shrink-0 text-[var(--dim)]" fill="currentColor" />
        </button>
      </div>

              </div>
      </details>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="you" mood="happy" size={44} />
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold leading-tight">Latihan Bebas</span><span className="block text-sm font-semibold text-[var(--dim)]">Bebas memilih kemampuan dan tingkat kesulitan.</span></span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
      <div className="mt-3 eq-card p-4">
        <p className="font-display font-bold">Kemampuan</p>
        <div className="chip-row mt-2" role="group" aria-label="Pilih kemampuan free practice">
          {SKILLS.map((skill) => (
            <button
              key={skill.id}
              type="button"
              aria-pressed={freeSkill === skill.id}
              aria-label={`${skill.label}: ${skill.desc}`}
              onClick={() => setFreeSkill(skill.id)}
              className={`rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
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
        <div className="chip-row mt-2" role="group" aria-label="Pilih tingkat kesulitan free practice">
          {["A1", "A2", "B1", "B2", "C1"].map((lv) => (
            <button
              key={lv}
              type="button"
              aria-pressed={freeLevel === lv}
              aria-label={`Tingkat ${lv}`}
              onClick={() => setFreeLevel(lv)}
              className={`rounded-full border-2 border-b-4 px-4 py-2 font-display font-bold ${
                freeLevel === lv
                  ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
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
          aria-label={`Mulai free practice ${freeSkill} tingkat ${freeLevel}`}
          className="btn3d mt-4 w-full rounded-2xl bg-[var(--accent)] px-4 py-3.5 font-display text-lg font-bold uppercase tracking-wide text-white"
        >
          Mulai Free Practice
        </button>
      </div>

              </div>
      </details>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="tourist" mood="happy" size={44} />
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold leading-tight">Translator &amp; Interpreter Academy</span><span className="block text-sm font-semibold text-[var(--dim)]">Jalur khusus penerjemah: makna dan konteks, bukan kata per kata.</span></span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
      <div className="mt-3 grid gap-3">
        {ACADEMY_MODULES.map((mod) => {
          const open = openAcademy === mod.id;
          return (
            <section key={mod.id} className="overflow-hidden eq-card">
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${mod.title}, level ${mod.cefr}`}
                onClick={() => setOpenAcademy(open ? "" : mod.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-bold leading-tight">{mod.title}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{mod.goal}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[var(--info-bg)] px-2 py-0.5 text-xs font-black text-[var(--info-text)]">
                  {mod.cefr}
                </span>
                <ChevronDown size={20} className={`shrink-0 transition ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div className="border-t-2 border-[var(--border)] px-4 pb-4 pt-3">
                  <SpeechRow guide="teacher" mood="encourage" size={48}>
                    <p className="font-semibold leading-relaxed">{mod.explain}</p>
                  </SpeechRow>
                  <div className="mt-3 grid gap-2">
                    {mod.examples.map((e) => (
                      <div key={e.en} className="flex items-start gap-2.5 rounded-2xl bg-[var(--surface2)] p-3">
                        <NamedAvatar guide="friend" mood="happy" size={40} />
                        <div className="min-w-0 flex-1">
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
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 font-display font-bold">Latihan terjemahan</p>
                  <div className="mt-2 grid gap-3">
                    {mod.drills.map((drill, i) => {
                      const key = `${mod.id}-${i}`;
                      const value = drillAnswers[key] ?? "";
                      const checked = drillChecked[key];
                      const ok = checked
                        ? drill.keywords.every((k) => value.toLowerCase().includes(k.toLowerCase())) ||
                          answerMatches(value, drill.reference)
                        : false;
                      return (
                        <div key={key} className="rounded-2xl border-2 border-[var(--border)] p-3.5">
                          <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">
                            {drill.direction === "id-en" ? "Indonesia → Inggris" : "Inggris → Indonesia"}
                          </p>
                          <p className="mt-1 font-display text-lg font-bold leading-snug">“{drill.source}”</p>
                          <label className="mt-2 block">
                            <span className="sr-only">Terjemahanmu untuk: {drill.source}</span>
                            <input
                              value={value}
                              onChange={(e) => {
                                setDrillAnswers((prev) => ({ ...prev, [key]: e.target.value }));
                                setDrillChecked((prev) => ({ ...prev, [key]: false }));
                              }}
                              placeholder="Tulis terjemahanmu…"
                              autoComplete="off"
                              className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-semibold outline-none focus:border-[var(--blue)]"
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!value.trim()}
                            onClick={() => setDrillChecked((prev) => ({ ...prev, [key]: true }))}
                            className="btn3d mt-2 w-full rounded-2xl bg-[var(--blue)] px-4 py-2.5 font-display font-bold text-white disabled:opacity-50"
                            style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                          >
                            Periksa
                          </button>
                          {checked && (
                            <div
                              className={`mt-2 flex items-start gap-2.5 rounded-2xl p-3 ${ok ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--warn-bg)] text-[var(--warn-text)]"}`}
                              role="status"
                            >
                              <NamedAvatar guide="qori" mood={ok ? "proud" : "encourage"} size={44} />
                              <div className="min-w-0 flex-1">
                              <p className="font-display font-bold">
                                {ok ? "Maknanya tepat!" : "Belum tepat, bandingkan dengan acuan."}
                              </p>
                              <p className="mt-0.5 font-semibold">Acuan: “{drill.reference}”</p>
                              <p className="text-sm font-semibold">{drill.note}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSpeaking}
                    className="mt-4 w-full eq-card px-4 py-3 font-display font-bold text-[var(--accent-dark)]"
                  >
                    Lanjut latihan lisan di Speaking Studio
                  </button>
                </div>
              )}
            </section>
          );
        })}
      </div>

              </div>
      </details>

      <details className="mt-4 eq-card overflow-hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <NamedAvatar guide="friend" mood="encourage" size={44} />
          <span className="flex-1">Speaking Situasi Nyata ({SPEAKING_SCENARIOS.length} tema)</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <p className="px-4 font-semibold text-[var(--dim)]">
          Ucapkan kalimat kehidupan nyata. Studio lengkapnya ada di menu Speaking.
        </p>
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          {SPEAKING_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              aria-label={`Mulai latihan speaking ${scenario.title}, level ${scenario.cefr}`}
              onClick={() => onScenario(scenario)}
              className="eq-card p-4 text-left"
            >
              <span className="flex items-center gap-2.5">
                <Avatar character={scenarioCharacter(scenario.id)} mood="happy" size={44} className="shrink-0" />
                <span className="min-w-0 flex-1 font-display text-lg font-bold leading-tight">{scenario.title}</span>
                <span className="shrink-0 rounded-full bg-[var(--good-bg)] px-2 py-0.5 text-xs font-black text-[var(--good-text)]">
                  {scenario.cefr}
                </span>
              </span>
              <span className="mt-1 block text-sm font-semibold text-[var(--dim)]">{scenario.desc}</span>
              <span className="mt-2 block text-sm font-bold text-[var(--accent-dark)]">
                Ngobrol bareng {CHARACTER_INFO[scenarioCharacter(scenario.id)].name} · {scenario.lines.length} kalimat
              </span>
            </button>
          ))}
        </div>
      </details>

      {Object.keys(state.weakness).length > 0 && (
        <details className="mt-4 eq-card overflow-hidden" aria-label="Kekuatan dan kelemahan">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
            <NamedAvatar guide="qori" mood="think" size={44} />
            <span className="flex-1 font-display text-lg font-bold">Peta Kemampuanmu</span>
            <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
          </summary>
          <div className="px-4 pb-4">
          <div className="mt-3 grid gap-3">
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
          </div>
        </details>
      )}
    </div>
  );
}

// ============================ AI TUTOR ============================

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
  const [confirmClear, setConfirmClear] = useState(false);
  const [failedText, setFailedText] = useState("");
  const [via, setVia] = useState<"gemini" | "builtin" | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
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
        history: messages.slice(-10).map((m) => ({ role: m.role, text: m.text })),
      }),
    onSuccess: (data, message) => {
      setVia(data.via);
      setMessages((prev) => [...prev, data.message]);
      if (data.ok) {
        setFailedText("");
        onChatted();
      } else {
        // AI gagal di server: pesan tersimpan, tapi tidak ada XP.
        setFailedText(message);
      }
    },
    onError: (_error, message) => {
      setFailedText(message);
      setMessages((prev) => [
        ...prev,
        {
          id: -Date.now(),
          role: "tutor",
          text: "Maaf, aku sedang tidak bisa terhubung. Periksa koneksimu, lalu ketuk Coba kirim lagi di bawah.",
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
    "I goes to school yesterday.",
    "How do I say 'saya lapar' in English?",
    "Teach me 3 new words today.",
  ];

  return (
    <div className="py-5">
      <div className="flex items-center gap-3">
        <Mascot size={64} className="shrink-0" />
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold leading-tight">Qori, AI Tutor-mu</h2>
          <p className="font-semibold text-[var(--dim)]">
            Ngobrol bahasa Inggris, dikoreksi dengan ramah. Levelmu: <strong>{level}</strong> · +5 XP per chat (maks. 25/hari) · butuh internet.
            {via === "gemini" && " · Memakai Gemini milikmu."}
            {via === "builtin" && " · Memakai AI bawaan (atur Gemini di Profil bila mau)."}
          </p>
        </div>
        {messages.length > 0 && !confirmClear && (
          <button
            type="button"
            aria-label="Hapus riwayat chat"
            onClick={() => setConfirmClear(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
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

      <div className="mt-4" role="group" aria-label="Mode AI Tutor">
        <p className="font-display font-bold">Mode Qori</p>
        <div className="chip-row mt-2">
          {TUTOR_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              aria-label={`Mode ${m.label}: ${m.desc}`}
              onClick={() => onModeChange(m.id)}
              className={`rounded-full border-2 border-b-4 px-3.5 py-2 font-display text-sm font-bold ${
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

      <div className="chip-row mt-3">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => submit(q)}
            disabled={send.isPending}
            className="rounded-full border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3" aria-live="polite">
        {messages.length === 0 && !send.isPending && (
          <div className="rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-5 text-center">
            <div className="flex items-end justify-center gap-3">
              <NamedAvatar guide="friend" mood="happy" size={52} />
              <NamedAvatar guide="qori" mood="encourage" size={64} />
              <NamedAvatar guide="you" mood="think" size={52} />
            </div>
            <p className="mt-2 font-display text-lg font-bold">Mulai ngobrol dengan Qori</p>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              Tulis dalam bahasa Inggris sebisamu, atau bahasa Indonesia juga boleh.
              Salah itu wajar, Qori akan membantu memperbaikinya dengan ramah.
            </p>
          </div>
        )}
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex items-start justify-end gap-2">
              <div className="max-w-[78%] rounded-2xl rounded-tr-md bg-[var(--accent)] px-4 py-3 font-semibold text-white">
                {m.text}
              </div>
              <NamedAvatar guide="you" mood="happy" size={40} />
            </div>
          ) : (
            <div key={m.id} className="flex items-start gap-2">
              <NamedAvatar guide="qori" mood="happy" size={44} className="mt-0.5" />
              <div className="max-w-[85%] rounded-2xl rounded-bl-md border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <p className="font-semibold leading-relaxed">{m.text}</p>
                <button
                  type="button"
                  aria-label="Dengarkan balasan Qori"
                  onClick={() => speak(m.text, 0.92)}
                  className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[var(--blue)]"
                >
                  <Volume2 size={15} /> Dengarkan
                </button>
                {m.correction && (
                  <div className="mt-2 rounded-2xl bg-[var(--good-bg)] p-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[var(--good-text)]">Kalimat yang benar</p>
                    <p className="font-display font-bold text-[var(--good-text)]">{m.correction}</p>
                    <button
                      type="button"
                      aria-label="Dengarkan kalimat yang benar"
                      onClick={() => speak(m.correction as string)}
                      className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-[var(--good-text)]"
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
        {send.isPending && (
          <div className="flex items-start gap-2" aria-label="Qori sedang mengetik">
            <NamedAvatar guide="qori" mood="think" size={44} className="mt-0.5" />
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-full bg-[var(--dim)]"
                  style={{ animation: `typing-dot 1s ease-in-out ${i * 0.18}s infinite` }}
                />
              ))}
            </div>
          </div>
        )}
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
        className="sticky bottom-24 mt-5 flex items-end gap-2 eq-card p-2 shadow-sm"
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
            autoComplete="off"
            onFocus={(e) => e.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" })}
            className="w-full rounded-2xl bg-transparent px-3 py-2.5 font-semibold outline-none"
          />
        </label>
        {canMic && (
          <button
            type="button"
            aria-label={micOn ? "Berhenti mendengarkan" : "Bicara dengan mikrofon"}
            onClick={() => {
              if (micOn) return;
              setMicNote("");
              setMicOn(true);
              const stop = listenOnce(
                (t) => setInput(t),
                (msg) => setMicNote(msg),
                () => setMicOn(false),
              );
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
  state, lvl, doneCount, progressPct, onUpdate, onPlacement, onOpenShop, onToast, onExam, onReset,
  upcoming, quests, onClaim, onChoosePlan, onPlanStep, onTogglePlanStep,
}: {
  state: GameState;
  lvl: ReturnType<typeof levelOf>;
  doneCount: number;
  progressPct: number;
  onUpdate: (fn: (s: GameState) => GameState) => void;
  onPlacement: () => void;
  onOpenShop: () => void;
  onToast: (title: string, desc: string) => void;
  onExam: (id: string) => void;
  onReset: () => Promise<void>;
  upcoming: FlatLesson;
  quests: ReturnType<typeof dailyQuests>;
  onClaim: (id: string) => void;
  onChoosePlan: (minutes: number) => void;
  onPlanStep: (action: string) => void;
  onTogglePlanStep: (stepId: string) => void;
}) {
  const m = mastery(state);
  const skills = skillStats(state);
  const [nameInput, setNameInput] = useState(state.name);
  const [nameSaved, setNameSaved] = useState(false);
  const [view, setView] = useState<"ringkasan" | "pengaturan">("ringkasan");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const accuracy = state.totalAnswered > 0
    ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
    : 0;

  const stats = [
    { label: "Total XP", value: state.xp.toLocaleString("id-ID"), icon: Gem, color: "var(--blue)" },
    { label: "Streak hari", value: `${state.streak}`, icon: Flame, color: "#ff9600" },
    { label: "Kosakata", value: `${state.vocabLearned.length}/${TOTAL_VOCAB}`, icon: BookOpen, color: "#ce82ff" },
    { label: "Kemajuan", value: `${progressPct}%`, icon: Target, color: "var(--accent-dark)" },
    { label: "Pelajaran selesai", value: `${doneCount}/${ALL_LESSONS.length}`, icon: GraduationCap, color: "#00c2a8" },
    { label: "Ketepatan jawaban", value: `${accuracy}%`, icon: Award, color: "var(--gold-dark)" },
  ];

  return (
    <div className="py-5">
      {/* Dua tab jelas: Ringkasan untuk progres, Pengaturan untuk semua
          pengaturan. Pengaturan tidak lagi terkubur di bawah belasan kartu. */}
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface2)] p-1" role="tablist" aria-label="Bagian Profil">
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
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-display font-bold ${
                active
                  ? "bg-[var(--surface)] text-[var(--accent-dark)] shadow-sm"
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
      {/* Kartu profil */}
      <section className="eq-card p-4 text-center" aria-label="Profil kamu">
        <div className="flex items-end justify-center gap-2">
          <div className="text-center">
            <Mascot size={64} className="anim-bob" mood={doneCount > 0 ? "celebrate" : "happy"} />
            <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
          </div>
          <NamedAvatar guide="you" mood="happy" size={52} />
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold">{state.name || "Petualang Bahasa Inggris"}</h2>
        <p className="font-semibold text-[var(--dim)]">
          Level {lvl.level} · Estimasi CEFR {cefrEstimate(state)} · {state.freeze > 0 ? `${state.freeze} streak freeze` : "Belum ada streak freeze"}
        </p>
        <div className="mx-auto mt-3 max-w-sm">
          <div className="flex justify-between font-display text-sm font-bold">
            <span>Level {lvl.level}</span>
            <span className="text-[var(--dim)]">{lvl.into}/{lvl.need} XP ke level {lvl.level + 1}</span>
          </div>
          <ProgressBar pct={lvl.pct} height={16} color="var(--blue)" />
        </div>
      </section>

      {/* Statistik */}
      <section className="eq-card mt-4 grid grid-cols-3" aria-label="Statistik belajar">
        {stats.map((s, i) => {
          const StatIcon = s.icon;
          return (
            <div
              key={s.label}
              className={`px-2 py-3 text-center ${i % 3 !== 0 ? "border-l-2 border-[var(--border)]" : ""} ${i >= 3 ? "border-t-2 border-[var(--border)]" : ""}`}
            >
              <p className="flex items-center justify-center gap-1 font-display text-lg font-bold leading-none">
                <StatIcon size={16} style={{ color: s.color }} /> {s.value}
              </p>
              <p className="mt-1 text-xs font-bold leading-tight text-[var(--dim)]">{s.label}</p>
            </div>
          );
        })}
      </section>

      {/* Quest, rencana, tantangan mingguan, toko: fitur lanjutan di sini,
          bukan menumpuk di Beranda */}
      <TodayPanel
        state={state}
        upcoming={upcoming}
        quests={quests}
        onClaim={onClaim}
        onOpenShop={onOpenShop}
        onPlacement={onPlacement}
        onChoosePlan={onChoosePlan}
        onPlanStep={onPlanStep}
        onTogglePlanStep={onTogglePlanStep}
      />

      {/* Dashboard kemampuan */}
      <details className="mt-4 eq-card overflow-hidden" aria-label="Dashboard kemampuan">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Target size={20} className="text-[var(--accent-dark)]" />
          <span className="flex-1">Kemampuan Nyatamu</span>
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-sm text-[var(--dim)]">{cefrEstimate(state)}</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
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
              Perlu diulang{m.vocabDue > 0 ? ` (${m.vocabDue} jatuh tempo)` : ""}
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

      {/* Perkembangan CEFR visual + evaluasi berkala */}
      <details className="mt-4 eq-card overflow-hidden" aria-label="Perkembangan level CEFR dan evaluasi">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Mountain size={20} className="text-[var(--accent-dark)]" />
          <span className="flex-1">Perjalanan CEFR-mu</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="px-4 pb-4">
        <p className="text-sm font-semibold text-[var(--dim)]">
          Sudah dipelajari, sedang dipelajari, dikuasai (skor 80%+), dan perlu
          pengulangan dibedakan dari data latihanmu — bukan dari XP atau streak.
        </p>
        <div className="mt-3 grid gap-3">
          {["A1", "A2", "B1", "B2", "C1"].map((lv) => {
            const lvLessons = ALL_LESSONS.filter((l) => l.unit.cefr === lv);
            const learned = lvLessons.filter((l) => state.completed[l.id]).length;
            const masteredLv = lvLessons.filter(
              (l) => (state.completed[l.id]?.best ?? 0) >= 80,
            ).length;
            const isCurrent = cefrEstimate(state) === lv;
            return (
              <div key={lv}>
                <div className="flex justify-between font-display text-sm font-bold">
                  <span>
                    {lv}
                    {isCurrent && (
                      <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-white">
                        SEDANG DIPELAJARI
                      </span>
                    )}
                  </span>
                  <span className="text-[var(--dim)]">
                    {learned}/{lvLessons.length} dipelajari · {masteredLv} dikuasai
                  </span>
                </div>
                <ProgressBar
                  pct={(learned / Math.max(1, lvLessons.length)) * 100}
                  height={12}
                  color={learned === lvLessons.length ? "var(--gold)" : "var(--accent)"}
                />
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
          Perlu pengulangan: {m.vocabToReview} materi di bank review
          {m.vocabDue > 0 ? `, ${m.vocabDue} jatuh tempo hari ini` : ""}.
          Evaluasi mingguan: tantang dirimu dengan Tes Level {cefrEstimate(state)}.
          Evaluasi bulanan: ulangi Cek Level Saya dan bandingkan estimasinya.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onExam(`exam-cefr-${cefrEstimate(state)}`)}
            className="btn3d rounded-2xl bg-[var(--blue)] px-3 py-3 font-display font-bold text-white"
            style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
          >
            Tes Level {cefrEstimate(state)}
          </button>
          <button
            type="button"
            onClick={() => onExam("exam-sim")}
            className="eq-card px-3 py-3 font-display font-bold"
          >
            Simulasi Ujian
          </button>
        </div>
        <div className="mt-4 border-t-2 border-[var(--border)] pt-3">
          <div className="flex items-center justify-between font-display text-sm font-bold">
            <span className="flex items-center gap-1.5">
              <Trophy size={16} className="text-[var(--gold-dark)]" /> Tantangan Mingguan
            </span>
            <span className="text-[var(--dim)]">{state.week.xp}/{state.dailyGoal * 5} XP</span>
          </div>
          <div className="mt-1.5">
            <ProgressBar pct={(state.week.xp / (state.dailyGoal * 5)) * 100} height={12} color="var(--gold)" />
          </div>
        </div>
        </div>
      </details>

      {/* Jajaran karakter Belajar Bahasa Inggris */}
      <details className="mt-4 eq-card overflow-hidden" aria-label="Karakter Belajar Bahasa Inggris">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
          <span className="flex-1 font-display text-lg font-bold">Kenalan dengan Karakter</span>
          <ChevronDown size={20} className="shrink-0 text-[var(--dim)]" />
        </summary>
        <div className="grid grid-cols-3 gap-3 px-4 pb-4">
          <div className="text-center">
            <Mascot size={56} mood="encourage" className="mx-auto" />
            <p className="font-display font-bold leading-tight">Qori</p>
            <p className="text-xs font-semibold text-[var(--dim)]">Guru &amp; tutormu</p>
          </div>
          {(["friend", "seller", "teacher", "tourist", "you"] as const).map((c) => (
            <div key={c} className="text-center">
              <Avatar character={c} mood="happy" size={56} className="mx-auto" />
              <p className="font-display font-bold leading-tight">{CHARACTER_INFO[c].name}</p>
              <p className="text-xs font-semibold text-[var(--dim)]">{CHARACTER_INFO[c].role}</p>
            </div>
          ))}
        </div>
      </details>

      {/* Pencapaian */}
      <details className="mt-4 eq-card overflow-hidden" aria-label="Pencapaian">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
          <Award size={20} className="text-[var(--gold-dark)]" />
          <span className="flex-1">Pencapaian</span>
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-sm text-[var(--dim)]">{state.achievements.length}/{ACHIEVEMENTS.length}</span>
          <ChevronDown size={20} className="text-[var(--dim)]" />
        </summary>
        <div className="grid grid-cols-2 gap-3 px-4 pb-4 sm:grid-cols-3">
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
        <details className="mt-4 eq-card overflow-hidden" aria-label="Riwayat pelajaran">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-display text-lg font-bold [&::-webkit-details-marker]:hidden">
            <History size={20} className="text-[var(--blue)]" />
            <span className="flex-1">Riwayat Terakhir</span>
            <ChevronDown size={20} className="text-[var(--dim)]" />
          </summary>
          <div className="grid gap-2 px-4 pb-4">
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
      {/* Pengaturan umum */}
      <section className="eq-card p-4" aria-label="Pengaturan">
        <h3 className="text-xs font-black uppercase tracking-wider text-[var(--dim)]">Umum</h3>

        <label className="mt-3 block">
          <span className="font-display font-bold">Nama panggilan</span>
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

        <p className="mt-4 font-display font-bold">Target harian</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[15, 30, 50].map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={state.dailyGoal === g}
              onClick={() => onUpdate((s) => ({ ...s, dailyGoal: g }))}
              className={`rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display font-bold ${
                state.dailyGoal === g
                  ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              {g} XP
            </button>
          ))}
        </div>

        <h3 className="mt-6 border-t-2 border-[var(--border)] pt-4 text-xs font-black uppercase tracking-wider text-[var(--dim)]">
          Tampilan &amp; Suara
        </h3>
        <p className="mt-3 font-display font-bold">Tema</p>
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
                className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display font-bold ${
                  state.theme === t.id
                    ? "border-[var(--blue)] bg-[var(--info-bg)] text-[var(--info-text)]"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                <ThemeIcon size={18} /> {t.label}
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
          <span className={`rounded-full px-3 py-1 text-sm ${state.sound ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
            {state.sound ? "Nyala" : "Mati"}
          </span>
        </button>
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
          Pop lembut saat ketuk tombol dan menjawab. Suara listening tetap bisa
          diputar lewat tombol suaranya.
        </p>

      </section>

      {/* Gemini AI Connection */}
      <GeminiSettings onToast={onToast} />

      {/* Zona bahaya: terpisah jelas dari pengaturan biasa */}
      <section className="mt-4 eq-card border-[#ffc9c9] p-4" aria-label="Zona bahaya">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold text-[var(--red)]">
          <RotateCcw size={20} /> Zona Bahaya
        </h3>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
          Menghapus XP, streak, bintang, pencapaian, dan riwayat. Tidak bisa
          dibatalkan. Gemini API key tidak ikut terhapus.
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
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Konfirmasi reset progres">
          <div className="anim-pop w-full max-w-sm rounded-2xl bg-[var(--surface)] p-5 text-center">
            <Mascot size={80} mood="sad" className="mx-auto" />
            <h3 className="mt-2 font-display text-xl font-bold">Reset semua progres?</h3>
            <p className="mt-1 font-semibold text-[var(--dim)]">
              XP, streak, koin, bintang, pencapaian, riwayat chat, dan riwayat speaking akan hilang dan kamu mulai dari nol. Gemini API key tersimpan tidak ikut dihapus (hapus terpisah di Gemini AI Connection bila mau).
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

function LessonIntro({
  lesson, done, hearts, boost, onClose, onStart,
}: {
  lesson: FlatLesson;
  done: boolean;
  hearts: number;
  boost: boolean;
  onClose: () => void;
  onStart: () => void;
}) {
  const UnitIcon = UNIT_ICONS[lesson.unit.icon] ?? Star;
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <div
            className="mt-2 rounded-2xl p-5 text-white"
            style={{ background: lesson.unit.color, boxShadow: `0 4px 0 ${lesson.unit.dark}` }}
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider opacity-90">
                  <UnitIcon size={16} /> {lesson.unit.cefr} · {lesson.unit.title}
                  {done && " · Sudah selesai"}
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold leading-tight">{lesson.title}</h2>
                <p className="font-semibold opacity-95">Tujuan: {lesson.goal}</p>
              </div>
              <div className="shrink-0 text-center">
                <Mascot size={84} mood="encourage" className="anim-bob" />
                <span className="block text-xs font-black">Qori</span>
              </div>
            </div>
          </div>

          <section className="mt-4 eq-card p-4" aria-label="Penjelasan materi">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <GraduationCap size={20} className="text-[var(--accent-dark)]" /> Penjelasan
            </h3>
            <div className="mt-3">
              <SpeechRow guide="teacher" mood="encourage" size={52}>
                <p className="leading-relaxed font-semibold">{lesson.explain}</p>
              </SpeechRow>
            </div>
          </section>

          <section className="mt-4 eq-card p-4" aria-label="Contoh kalimat">
            <h3 className="font-display text-lg font-bold">Contoh Kalimat</h3>
            <div className="mt-3 grid gap-3">
              {lesson.examples.map((e, i) => (
                <SpeechRow
                  key={e.en}
                  guide={i % 2 === 0 ? "friend" : "you"}
                  mood="happy"
                  size={48}
                  side={i % 2 === 0 ? "left" : "right"}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-lg font-bold leading-snug">{e.en}</p>
                    <button
                      type="button"
                      aria-label={`Dengarkan: ${e.en}`}
                      onClick={() => speak(e.en, cefrRate(lesson.unit.cefr))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                    >
                      <Volume2 size={17} />
                    </button>
                  </div>
                  <p className="font-semibold text-[var(--dim)]">{e.id}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--accent-dark)]">{e.note}</p>
                </SpeechRow>
              ))}
            </div>
          </section>

          <section className="mt-4 eq-card p-4" aria-label="Kosakata baru">
            <div className="flex items-center gap-3">
              <NamedAvatar guide="friend" mood="happy" size={48} />
              <div>
                <h3 className="font-display text-lg font-bold leading-tight">Kosakata Baru</h3>
                <p className="text-sm font-semibold text-[var(--dim)]">Nara menemanimu. Ketuk kata untuk mendengar pengucapannya.</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {lesson.vocab.map((w) => (
                <button
                  key={w.en}
                  type="button"
                  aria-label={`${w.en} artinya ${w.id}. Ketuk untuk dengar.`}
                  onClick={() => speak(w.en, cefrRate(lesson.unit.cefr))}
                  className="rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] p-3 text-left"
                >
                  <span className="flex items-center justify-between gap-1 font-display font-bold leading-tight">
                    {w.en}
                    <Volume2 size={15} className="shrink-0 text-[var(--blue)]" />
                  </span>
                  <span className="text-sm font-semibold text-[var(--dim)]">{w.id}</span>
                </button>
              ))}
            </div>
          </section>

          <p className="mt-4 flex items-center justify-center gap-2 text-center font-semibold text-[var(--dim)]">
            <Heart size={17} className="text-[var(--red)]" fill="currentColor" />
            {hearts > 0
              ? `Hearts kamu: ${hearts}. Jawaban salah mengurangi 1 heart.`
              : "Hearts kamu habis. Isi ulang di toko — koinmu unlimited (∞)!"}
            {boost && <span className="font-display font-bold text-[#7a5b00]">Boost XP 2x aktif!</span>}
          </p>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="pb-safe">
          <div className="mx-auto w-full max-w-xl px-4 py-3">
            <button
              type="button"
              data-sound="primary"
              onClick={onStart}
              className="btn3d flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Play size={22} fill="currentColor" />
              {done ? "Ulangi Latihan" : "Mulai Latihan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================ SELESAI ============================

function FinishScreen({
  info, onClose, onNext, onPractice,
}: {
  info: FinishInfo;
  onClose: () => void;
  onNext: () => void;
  onPractice: () => void;
}) {
  const praise =
    info.accuracy === 100
      ? "Sempurna! Tanpa satu pun kesalahan."
      : info.accuracy >= 80
        ? "Hebat! Kamu menguasai materi ini."
        : info.accuracy >= 60
          ? "Bagus! Sedikit lagi menuju sempurna."
          : "Kamu sudah berusaha, itu yang terpenting. Review kesalahannya di menu Latihan ya.";
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <Confetti />
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 pt-10 text-center">
          <div className="flex items-end justify-center gap-2">
            <NamedAvatar guide="friend" mood="proud" size={64} />
            <div className="text-center">
              <Mascot size={118} mood="celebrate" className="anim-bob" />
              <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
            </div>
            <NamedAvatar guide="you" mood="proud" size={64} />
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold">Pelajaran Selesai!</h2>
          <p className="mt-1 font-semibold text-[var(--dim)]">{info.title}</p>

          <div className="mt-4 flex gap-2" aria-label={`${info.stars} dari 3 bintang`}>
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
          <p className="mt-3 font-display text-lg font-bold">{praise}</p>

          <div className="mt-6 grid w-full grid-cols-3 gap-3">
            <div className="rounded-2xl border-2 border-[#ffd9a8] bg-[var(--warn-bg)] p-3">
              <Zap size={24} className="mx-auto text-[#ff9600]" fill="currentColor" />
              <p className="mt-1 font-display text-2xl font-bold leading-none text-[var(--warn-text)]">+{info.xp}</p>
              <p className="text-xs font-black uppercase tracking-wide text-[var(--warn-text)]">
                XP{info.boosted ? " (2x boost)" : ""}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#b8e6ff] bg-[var(--info-bg)] p-3">
              <Target size={24} className="mx-auto text-[var(--blue)]" />
              <p className="mt-1 font-display text-2xl font-bold leading-none text-[var(--info-text)]">{info.accuracy}%</p>
              <p className="text-xs font-black uppercase tracking-wide text-[var(--info-text)]">
                {info.correct}/{info.total} benar
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#ffe58a] bg-[var(--warn-bg)] p-3">
              <Coins size={24} className="mx-auto text-[var(--gold-dark)]" />
              <p className="mt-1 font-display text-2xl font-bold leading-none text-[var(--warn-text)]">+{info.coins}</p>
              <p className="text-xs font-black uppercase tracking-wide text-[var(--warn-text)]">Koin</p>
            </div>
          </div>

          {info.reduced && (
            <p className="mt-4 rounded-full bg-[var(--surface2)] px-4 py-2 font-display font-bold text-[var(--dim)]">
              Pengulangan hari ini: XP dan koin lebih kecil. Materi baru memberi hadiah penuh.
            </p>
          )}
          {info.newVocab > 0 && (
            <p className="mt-4 rounded-full bg-[var(--good-bg)] px-4 py-2 font-display font-bold text-[var(--good-text)]">
              +{info.newVocab} kosakata baru masuk koleksimu
            </p>
          )}
          <p className="mt-4 eq-card p-4 font-semibold text-[var(--dim)]">
            {info.accuracy < 70
              ? "Evaluasi Qori: materi ini masih perlu diulang. Buka menu Latihan lalu Review Kesalahan supaya kata yang tadi salah jadi nempel di ingatan."
              : info.accuracy < 90
                ? "Evaluasi Qori: hampir dikuasai. Rekomendasi berikutnya: Review Kesalahan sebentar, lalu lanjut level berikutnya."
                : "Evaluasi Qori: materi ini kamu kuasai. Rekomendasi berikutnya: naik ke level selanjutnya atau coba Speaking Studio untuk memakai materinya bicara."}
          </p>

          <div className="mt-8 grid w-full gap-3">
            {info.isLesson && info.nextTitle && (
              <button
                type="button"
                data-sound="primary"
                onClick={onNext}
                className="btn3d w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
              >
                Lanjut: {info.nextTitle}
              </button>
            )}
            <button
              type="button"
              onClick={onPractice}
              className="w-full eq-card px-4 py-3.5 font-display font-bold"
            >
              Latihan tambahan
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl px-4 py-3 font-display font-bold text-[var(--dim)]"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================ HASIL TES LEVEL ============================

function PlacementResultScreen({
  result, canSkip, hasProgress, onStartFromLevel, onStartFromScratch,
}: {
  result: PlacementResult;
  canSkip: boolean;
  hasProgress: boolean;
  onStartFromLevel: () => void;
  onStartFromScratch: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <Confetti />
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 pt-10 text-center">
          <div className="flex items-end justify-center gap-2">
            <div className="text-center">
              <Mascot size={110} mood="celebrate" className="anim-bob" />
              <span className="block text-xs font-black text-[var(--dim)]">Qori</span>
            </div>
            <NamedAvatar guide="you" mood="proud" size={64} />
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold">Estimasi Levelmu: {result.level}</h2>
          <p className="mt-1 font-semibold text-[var(--dim)]">
            Skor cek level {result.score}%. Kamu hanya naik level bila menguasai
            level di bawahnya, jadi hasilnya hati-hati. Soal Latihan Cepat dan
            Tantangan Campuran sekarang menyesuaikan level ini, lalu bergerak
            pelan-pelan mengikuti jawabanmu.
            {hasProgress ? " Progres belajarmu tidak dihapus." : ""}
          </p>
          <div className="mt-5 grid w-full gap-2">
            {result.perLevel.map((row) => (
              <div key={row.level} className="flex items-center gap-3 eq-card px-4 py-2.5">
                <span className="w-10 font-display text-lg font-bold">{row.level}</span>
                <span className="flex-1">
                  <ProgressBar pct={row.total > 0 ? (row.correct / row.total) * 100 : 0} height={12} color={row.correct >= 2 ? "var(--accent)" : "var(--gold)"} />
                </span>
                <span className="font-display font-bold text-[var(--dim)]">{row.correct}/{row.total} benar</span>
              </div>
            ))}
          </div>
          <div className="mt-7 grid w-full gap-3">
            {canSkip ? (
              <>
                <button
                  type="button"
                  onClick={onStartFromLevel}
                  className="btn3d w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
                >
                  Mulai dari level {result.level}
                </button>
                <p className="text-sm font-semibold text-[var(--dim)]">
                  Pelajaran di bawah {result.level} ditandai selesai (tetap bisa diulang kapan saja).
                </p>
                <button
                  type="button"
                  onClick={onStartFromScratch}
                  className="w-full eq-card px-4 py-3.5 font-display font-bold"
                >
                  {hasProgress ? "Tetap di titik belajarku sekarang" : "Tetap mulai dari awal (A1)"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartFromScratch}
                className="btn3d w-full rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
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

// ============================ TOKO ============================

function ShopSheet({
  state, onClose, onBuy,
}: {
  state: GameState;
  onClose: () => void;
  onBuy: (id: string) => boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Toko Belajar Bahasa Inggris"
      onClick={onClose}
    >
      <div
        className="anim-slide-up max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
            <NamedAvatar guide="seller" mood="happy" size={48} />
            Toko Bu Sari
          </h2>
          <span className="flex items-center gap-1 rounded-full bg-[var(--warn-bg)] px-3 py-1.5 font-display font-bold text-[var(--warn-text)]">
            <Coins size={18} /> ∞ koin
          </span>
        </div>
        <p className="mt-1 font-semibold text-[var(--dim)]">
          Koinmu unlimited (∞), tidak akan pernah habis — ambil hearts, freeze,
          atau boost kapan saja biar belajar sambil main terus jalan.
          Hearts kamu sekarang: {state.hearts}/{MAX_HEARTS}
          {state.freeze > 0 ? ` · Streak freeze: ${state.freeze}` : ""}
          {state.boost ? " · Boost XP aktif" : ""}
        </p>

        <div className="mt-4 grid gap-3">
          {SHOP.map((item) => {
            const disabled =
              (item.id === "hearts" && state.hearts >= MAX_HEARTS) ||
              (item.id === "boost" && state.boost) ||
              (item.id === "freeze" && state.freeze >= 3);
            return (
              <div key={item.id} className="flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] p-4">
                <span
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white ${
                    item.id === "hearts" ? "bg-[var(--red)]" : item.id === "freeze" ? "bg-[var(--blue)]" : "bg-[#ff9600]"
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
                  aria-label={`Ambil ${item.title}, koin unlimited`}
                  onClick={() => onBuy(item.id)}
                  className="btn3d shrink-0 rounded-2xl bg-[var(--gold)] px-3 py-2.5 font-display font-bold text-[#5c4300] disabled:opacity-50"
                  style={{ "--btn-shadow": "var(--gold-dark)" } as React.CSSProperties}
                >
                  ∞ Ambil
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[var(--surface2)] p-4">
          <Shield size={22} className="mt-0.5 shrink-0 text-[var(--accent-dark)]" />
          <p className="text-sm font-semibold">
            Cara gratis memulihkan hearts: tunggu 30 menit per heart, atau selesaikan
            Review Kesalahan di menu Latihan untuk +1 heart.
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
