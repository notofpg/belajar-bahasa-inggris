import { useEffect, useMemo, useRef, useState } from "react";
import { LESSONS, SPEAKING_MODES, UNITS, VERBS, type Lesson } from "./data";
import { WORD_BANK, WORD_THEMES } from "./wordbank";
import {
  detectKeyFormat, extractKey, generateWithGemini, loadActiveKeyId, loadKeys, maskKey,
  saveActiveKeyId, saveKeys, testGeminiKey, type StoredKey,
} from "./gemini";
import { Avatar, CHARACTERS, Say, type CharacterId } from "./avatars";
import { installButtonSounds, playSound, setSoundOn, soundOn } from "./sound";
import { bestTranscript, micErrorMessage, speak, speakSlow, startListening, stopSpeaking, warmUpVoices } from "./voice";
import { hardWordsIn, soundGuide, wordFeedback } from "./pronunciation";
import {
  EVALUATION_FORMAT, indonesianGuidance, looksIndonesian, pickTopic,
  tidyEvaluation, type ConversationTopic, type ConversationTurn,
} from "./conversation";
import {
  achievementsOf, adjustAbility, advanceReview, awardXp, bumpQuest,
  completedBeforeUnit, currentLessonIndex, dueMistakes, exerciseKey,
  exercisesForLesson, isCorrect, isNewProgress, isUnlocked,
  levelOf, loadProgress, mistakeKey, normalizeProgress, offlineTutorReply,
  pickPracticeExercises, PLACEMENT_QUESTIONS, placementResult, practicePoolSize,
  QUEST_GOALS, questToday, resetProgress, saveProgress, scheduleMistakes,
  scheduledReviewExercises, speakingScore, streakOf, todayKey, verbExercises,
  type Exercise, type PlacementResult, type Progress,
} from "./lib";

type Tab = "beranda" | "belajar" | "latihan" | "speaking" | "profil";

/** Batas XP harian dari chat/evaluasi supaya tidak bisa di-farming. */
function claimDailyXp(kind: string, amount: number, cap: number): number {
  try {
    const key = `english-quest-xp-${kind}-${todayKey()}`;
    const used = Number(localStorage.getItem(key) ?? 0) || 0;
    const granted = Math.max(0, Math.min(amount, cap - used));
    localStorage.setItem(key, String(used + granted));
    return granted;
  } catch {
    return amount;
  }
}

export default function App() {
  const [tab, setTab] = useState<Tab>("beranda");
  const [progress, setProgressState] = useState<Progress>(() => loadProgress());
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [verbLevel, setVerbLevel] = useState<number | null>(null);
  const [practice, setPractice] = useState<{ title: string; exercises: Exercise[]; reviewKeys?: string[] } | null>(null);
  const [belajarFocus, setBelajarFocus] = useState<"peta" | "verb">("peta");
  // Cek level hanya menyambut pengguna yang benar-benar baru. Pengguna lama
  // yang sudah punya progres tidak dipaksa; mereka bisa cek dari Profil.
  const [placementOpen, setPlacementOpen] = useState(() => isNewProgress(loadProgress()));
  const [bankOpen, setBankOpen] = useState(false);

  const setProgress = (updater: (p: Progress) => Progress) => {
    setProgressState((prev) => {
      const next = normalizeProgress(updater(prev));
      saveProgress(next);
      return next;
    });
  };

  useEffect(() => { warmUpVoices(); return installButtonSounds(); }, []);
  // Bacaan tidak boleh lanjut berbunyi setelah pindah layar.
  useEffect(() => { stopSpeaking(); }, [tab, lesson, verbLevel, practice, bankOpen]);
  useEffect(() => {
    // Tab Belajar mengatur scroll-nya sendiri (ke node saat ini / seksi verb);
    // scroll-to-top di sini akan membatalkannya dan mendaratkan pemula di C1.
    if (tab !== "belajar" || lesson || verbLevel !== null || practice) window.scrollTo({ top: 0 });
  }, [tab, lesson, verbLevel, practice]);

  const streak = streakOf(progress.studyDays);
  const currentIdx = currentLessonIndex(progress.completed);
  const current = LESSONS[currentIdx];
  const xpToday = progress.xpDate === todayKey() ? progress.xpToday : 0;

  // Pengingat belajar (Fase 5): jam diatur sendiri di Profil, bisa dimatikan
  // kapan saja. Tanpa server, pengingat hanya bisa berbunyi saat aplikasi
  // terbuka (banner di Beranda + notifikasi browser bila pengguna mengizinkan
  // saat menyalakannya) — tidak diklaim sebagai push saat aplikasi tertutup.
  const [reminderDismissed, setReminderDismissed] = useState(() => {
    try { return localStorage.getItem(`english-quest-reminder-dismissed-${todayKey()}`) === "1"; }
    catch { return false; }
  });
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const reminderDue = (() => {
    if (!progress.reminderTime || reminderDismissed) return false;
    if (xpToday >= progress.dailyTarget) return false;
    const now = new Date(nowTick);
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return hhmm >= progress.reminderTime;
  })();
  useEffect(() => {
    if (!reminderDue) return;
    try {
      const flag = `english-quest-reminder-notified-${todayKey()}`;
      if (localStorage.getItem(flag) === "1") return;
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Waktunya belajar sebentar 📚", {
          body: "Satu level saja sudah cukup. Qori menunggumu di Belajar Bahasa Inggris.",
        });
        localStorage.setItem(flag, "1");
      }
    } catch { /* notifikasi tidak tersedia: banner di Beranda tetap tampil */ }
  }, [reminderDue]);

  const finishSession = (_title: string, correct: number, total: number, mistakes: { prompt: string; answer: string; category: string }[], lessonId?: string, verbId?: string, isRetry = false, reviewKeys?: string[]) => {
    // Percobaan ulang setelah gagal: kelulusan tetap dicatat, tapi XP dan
    // kesalahan tidak digandakan.
    const xp = isRetry ? 0 : Math.max(5, Math.round((correct / Math.max(1, total)) * 20) + correct * 2);
    const passed = correct >= Math.ceil(total * 0.6);
    setProgress((p) => {
      let next = awardXp(p, xp);
      // Misi harian: soal terjawab + level lulus hari ini.
      if (!isRetry) {
        next = bumpQuest(next, {
          questions: total,
          lessons: lessonId && passed ? 1 : 0,
        });
      }
      // Review terjadwal: kesalahan baru dijadwalkan berjarak; sesi review
      // memajukan kotak yang benar dan mengulang yang masih salah.
      let scheduled = isRetry ? next.mistakes : scheduleMistakes(next.mistakes, mistakes);
      if (reviewKeys?.length && !isRetry) {
        scheduled = advanceReview(scheduled, reviewKeys, mistakes.map(mistakeKey));
      }
      next = {
        ...next,
        hearts: 5,
        // Kesulitan menyesuaikan pelan-pelan mengikuti jawaban benar/salah.
        ability: isRetry ? next.ability : adjustAbility(
          p.placementDone ? p.ability : LESSONS[currentLessonIndex(p.completed)].unitIndex,
          correct, total,
        ),
        mistakes: scheduled,
      };
      if (lessonId && passed) {
        const stars = correct === total ? 3 : correct >= total * 0.8 ? 2 : 1;
        next = {
          ...next,
          completed: next.completed.includes(lessonId) ? next.completed : [...next.completed, lessonId],
          stars: { ...next.stars, [lessonId]: Math.max(next.stars[lessonId] ?? 0, stars) },
        };
      }
      if (verbId) next = { ...next, verbDone: next.verbDone.includes(verbId) ? next.verbDone : [...next.verbDone, verbId] };
      return next;
    });
    return xp;
  };

  // Mulai sesi latihan: catat soal yang muncul ke riwayat progres supaya
  // sesi berikutnya (mode apa pun) berganti soal, tidak mengulang yang sama.
  const startPractice = (title: string, exercises: Exercise[], record = true, reviewKeys?: string[]) => {
    if (record) {
      const keys = exercises.map(exerciseKey);
      setProgress((p) => ({
        ...p,
        recentPractice: [...p.recentPractice.filter((k) => !keys.includes(k)), ...keys].slice(-80),
      }));
    }
    setPractice({ title, exercises, reviewKeys });
  };

  // Pintu latihan dari Beranda langsung memulai sesi (satu ketukan),
  // bukan mampir ke tab Latihan untuk memilih lagi.
  const startQuickFromHome = () => {
    const review = scheduledReviewExercises(progress, currentIdx);
    if (review.exercises.length) {
      startPractice("Review Terjadwal", review.exercises, false, review.reviewKeys);
      return;
    }
    const count = Math.min(6, practicePoolSize(currentIdx, "cepat", progress.verbDone));
    startPractice("Latihan Cepat", pickPracticeExercises({
      mode: "cepat", count, currentIdx,
      mistakes: progress.mistakes, recent: progress.recentPractice,
      verbDone: progress.verbDone,
      ability: progress.placementDone ? progress.ability : undefined,
    }));
  };

  const applyPlacement = (result: PlacementResult | null) => {
    // result null = pengguna memilih "mulai dari nol".
    // Progres lama tidak pernah dihapus: completed hanya digabung (union),
    // XP/streak/bintang tetap utuh.
    setProgress((p) => ({
      ...p,
      placementDone: true,
      placementLevel: result ? result.label : "Pemula — mulai dari nol",
      ability: result ? result.ability : 0,
      completed: result
        ? [...new Set([...p.completed, ...completedBeforeUnit(result.startUnitIndex)])]
        : p.completed,
    }));
  };

  if (placementOpen) {
    return (
      <Shell progress={progress} streak={streak} tab={tab} hideNav setTab={setTab}>
        <PlacementCheck
          isNewUser={isNewProgress(progress)}
          onDone={(result) => { applyPlacement(result); }}
          onClose={() => { setPlacementOpen(false); setTab("beranda"); }}
        />
      </Shell>
    );
  }
  if (bankOpen) {
    return (
      <Shell progress={progress} streak={streak} tab={tab} hideNav setTab={(t) => { setBankOpen(false); setTab(t); }}>
        <WordBank onBack={() => setBankOpen(false)} />
      </Shell>
    );
  }
  if (lesson) {
    const lessonIdx = LESSONS.findIndex((l) => l.id === lesson.id);
    const nextLesson = lessonIdx >= 0 && lessonIdx + 1 < LESSONS.length ? LESSONS[lessonIdx + 1] : null;
    return (
      <Shell progress={progress} streak={streak} tab={tab} hideNav setTab={(t) => { setLesson(null); setTab(t); }}>
        <LessonSession key={lesson.id} lesson={lesson} onExit={() => setLesson(null)}
          onNext={nextLesson ? () => setLesson(nextLesson) : undefined}
          onFinish={(c, t, m, retry) => finishSession(lesson.title, c, t, m, lesson.id, undefined, retry)} />
      </Shell>
    );
  }
  if (verbLevel !== null) {
    return (
      <Shell progress={progress} streak={streak} tab={tab} hideNav setTab={(t) => { setVerbLevel(null); setTab(t); }}>
        <Runner
          title={`Belajar Verb — Level ${verbLevel}`}
          exercises={verbExercises(verbLevel)}
          onExit={() => setVerbLevel(null)}
          onFinish={(c, t, m, retry) => finishSession("Verb", c, t, m, undefined, `verb-${verbLevel}`, retry)}
        />
      </Shell>
    );
  }
  if (practice) {
    return (
      <Shell progress={progress} streak={streak} tab={tab} hideNav setTab={(t) => { setPractice(null); setTab(t); }}>
        <Runner title={practice.title} exercises={practice.exercises} onExit={() => setPractice(null)}
          onFinish={(c, t, m, retry) => finishSession(practice.title, c, t, m, undefined, undefined, retry, practice.reviewKeys)} />
      </Shell>
    );
  }

  return (
    <Shell progress={progress} streak={streak} tab={tab} setTab={setTab}>
      {tab === "beranda" && (() => {
        const targetDone = xpToday >= progress.dailyTarget;
        const unitDone = LESSONS.filter((l) => l.unitIndex === current.unitIndex && progress.completed.includes(l.id)).length;
        const daySeed = [...todayKey()].reduce((a, c) => a + c.charCodeAt(0), 0);
        const levelWords = WORD_BANK.filter((w) => w.cefr === current.unit.cefr);
        const wordOfDay = (levelWords.length ? levelWords : WORD_BANK)[daySeed % (levelWords.length || WORD_BANK.length)];
        const verbNext = [1, 2, 3].find((n) => !progress.verbDone.includes(`verb-${n}`));
        const xpLeft = progress.dailyTarget - xpToday;
        const quest = questToday(progress);
        const reviewDue = dueMistakes(progress.mistakes).length;
        return (
        <main className="page beranda">
          {reminderDue && (
            <section className="reminder-banner" role="status" aria-label="Pengingat belajar">
              <span>⏰ Sudah lewat jam pengingatmu ({progress.reminderTime.replace(":", ".")}). Belajar satu level saja, yuk!</span>
              <button className="link-btn" onClick={() => {
                setReminderDismissed(true);
                try { localStorage.setItem(`english-quest-reminder-dismissed-${todayKey()}`, "1"); } catch { /* abaikan */ }
              }}>Nanti saja</button>
            </section>
          )}
          <Say who="qori" expression="semangat">
            {targetDone
              ? `Hebat${progress.name ? `, ${progress.name}` : ""}! Target hari ini sudah tercapai. Mau lanjut satu level lagi?`
              : `Halo${progress.name ? `, ${progress.name}` : ""}! Aku Qori. Satu ketukan, kita mulai.`}
          </Say>

          <section className="hero-card" aria-label="Pelajaran berikutnya">
            <p className="hero-eyebrow">Unit {current.unitIndex + 1} · Pelajaran berikutnya</p>
            <h1>{current.unit.title}</h1>
            <p className="hero-goal">{current.unit.goal}</p>
            <p className="hero-dots" aria-label={`${unitDone} dari 3 level unit ini selesai`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < unitDone ? "dot done" : i === unitDone ? "dot now" : "dot"} aria-hidden />
              ))}
              <small>Level berikutnya: {current.title}</small>
            </p>
            {progress.completed.length >= LESSONS.length ? (
              <button className="big-btn hero-btn" onClick={() => { setBelajarFocus("peta"); setTab("belajar"); }}>
                🏆 Semua Selesai — Lihat Peta
              </button>
            ) : (
              <button className="big-btn hero-btn" onClick={() => setLesson(current)}>
                ▶ {progress.completed.length ? "Lanjut Main" : "Mulai Main"}
              </button>
            )}
          </section>

          <button className="row-btn verb-home" onClick={() => { setBelajarFocus("verb"); setTab("belajar"); }}>
            <span className="node small" aria-hidden>🏃</span>
            <span>
              <strong>Belajar Verb 1 / 2 / 3</strong>
              <small>go → went → gone · {verbNext ? `lanjut Level ${verbNext} dari 3` : "3 level selesai, boleh diulang kapan saja"}</small>
            </span>
            <span aria-hidden>▶</span>
          </button>

          <section className={`target-card ${targetDone ? "done" : ""}`} aria-label="Target hari ini">
            <div className="target-row">
              <strong>{targetDone ? "🎉 Target hari ini tercapai!" : "🎯 Target hari ini"}</strong>
              <span>{targetDone ? `${xpToday} XP hari ini` : `${xpToday} dari ${progress.dailyTarget} XP`}</span>
            </div>
            <div className="bar" role="progressbar" aria-label="Target XP hari ini"
              aria-valuenow={Math.min(xpToday, progress.dailyTarget)} aria-valuemin={0} aria-valuemax={progress.dailyTarget}>
              <span style={{ width: `${Math.min(100, (xpToday / progress.dailyTarget) * 100)}%` }} />
            </div>
            <small>{targetDone
              ? `Besok ada target baru lagi. Jaga apimu tetap menyala 🔥 ${streak} hari beruntun!`
              : xpLeft <= 25
                ? `Kurang ${xpLeft} XP lagi. Satu level saja sudah cukup. XP = poin yang kamu dapat setiap selesai belajar.`
                : `Kurang ${xpLeft} XP lagi. Main beberapa level lagi ya. XP = poin yang kamu dapat setiap selesai belajar.`}</small>
          </section>

          <section className="card quest-card" aria-label="Misi hari ini">
            <div className="target-row">
              <strong>{quest.done ? "🎉 Misi hari ini tuntas!" : "🎯 Misi hari ini"}</strong>
              <span>{[quest.lessons >= QUEST_GOALS.lessons, quest.questions >= QUEST_GOALS.questions, quest.speaking >= QUEST_GOALS.speaking].filter(Boolean).length} dari 3</span>
            </div>
            <ul className="quest-list">
              <li className={quest.lessons >= QUEST_GOALS.lessons ? "done" : ""}>
                <span>{quest.lessons >= QUEST_GOALS.lessons ? "✅" : "⬜"} Selesaikan 1 level</span>
                <span>{Math.min(quest.lessons, QUEST_GOALS.lessons)}/{QUEST_GOALS.lessons}</span>
              </li>
              <li className={quest.questions >= QUEST_GOALS.questions ? "done" : ""}>
                <span>{quest.questions >= QUEST_GOALS.questions ? "✅" : "⬜"} Jawab 10 soal</span>
                <span>{Math.min(quest.questions, QUEST_GOALS.questions)}/{QUEST_GOALS.questions}</span>
              </li>
              <li className={quest.speaking >= QUEST_GOALS.speaking ? "done" : ""}>
                <span>{quest.speaking >= QUEST_GOALS.speaking ? "✅" : "⬜"} Bicara 3 kalimat di menu Bicara</span>
                <span>{Math.min(quest.speaking, QUEST_GOALS.speaking)}/{QUEST_GOALS.speaking}</span>
              </li>
            </ul>
            <small className="note">Misi hanya penyemangat — tidak wajib, tidak ada hukuman, besok mulai lagi.</small>
          </section>

          <div className="quick-grid">
            <button className="quick-card" onClick={startQuickFromHome}>
              <span aria-hidden>{reviewDue ? "🔁" : "⚡"}</span>
              <strong>{reviewDue ? "Review Terjadwal" : "Latihan Cepat"}</strong>
              <small>{reviewDue ? `${reviewDue} soal jatuh tempo untuk diulang · langsung mulai` : "6 soal, berganti tiap main · langsung mulai"}</small>
            </button>
            <button className="quick-card" onClick={() => setBankOpen(true)}>
              <span aria-hidden>📚</span>
              <strong>Bank Kata</strong>
              <small>Lihat & dengar kata-kata per tema</small>
            </button>
          </div>

          <section className="card word-day" aria-label="Kata hari ini">
            <p className="hero-eyebrow">📚 Kata hari ini · {wordOfDay.theme}</p>
            <p className="word-day-main">
              <strong>{wordOfDay.en}</strong> — {wordOfDay.id}
              <button className="icon-btn" aria-label={`Dengarkan ${wordOfDay.en}`} onClick={() => speak(wordOfDay.en)}>🔊</button>
              <button className="icon-btn" aria-label={`Dengarkan ${wordOfDay.en} pelan-pelan`} onClick={() => speakSlow(wordOfDay.en)}>🐢</button>
            </p>
            <p className="sub">Dibaca kira-kira: “{soundGuide(wordOfDay.en)}”</p>
            <p className="sub">“{wordOfDay.example}” = {wordOfDay.exampleId}</p>
          </section>

          <p className="note center">Sudah {progress.completed.length} level selesai 🎉 · koinmu ∞, tidak akan habis.</p>
        </main>
        );
      })()}

      {tab === "belajar" && (
        <main className="page">
          <h1>Belajar</h1>
          <p className="sub">Ikuti petanya level demi level, atau belajar verb 1/2/3. Pilih satu:</p>
          <div className="segmented belajar-toggle" role="group" aria-label="Pilih peta level atau belajar verb">
            <button className={belajarFocus === "peta" ? "active" : ""} aria-pressed={belajarFocus === "peta"}
              onClick={() => setBelajarFocus("peta")}>🗺️ Peta Level</button>
            <button className={belajarFocus === "verb" ? "active" : ""} aria-pressed={belajarFocus === "verb"}
              onClick={() => setBelajarFocus("verb")}>🏃 Belajar Verb</button>
          </div>
          {belajarFocus === "verb" ? (
            <VerbPath done={progress.verbDone} onPlay={setVerbLevel} />
          ) : (
            <AdventureMap completed={progress.completed} stars={progress.stars} currentIdx={currentIdx} onOpen={setLesson} />
          )}
        </main>
      )}

      {tab === "latihan" && (
        <Practice progress={progress} currentIdx={currentIdx} startPractice={startPractice} setVerbLevel={setVerbLevel} onOpenBank={() => setBankOpen(true)} />
      )}

      {tab === "speaking" && <Speaking progress={progress} setProgress={setProgress} />}

      {tab === "profil" && <Profile progress={progress} streak={streak} setProgress={setProgress} onCheckLevel={() => setPlacementOpen(true)} />}
    </Shell>
  );
}

function Shell({ children, progress, streak, tab, setTab, hideNav = false }: {
  children: React.ReactNode; progress: Progress; streak: number; tab: Tab; setTab: (t: Tab) => void; hideNav?: boolean;
}) {
  const [ttsMsg, setTtsMsg] = useState(false);
  useEffect(() => {
    const onTts = () => setTtsMsg(true);
    window.addEventListener("eq-tts-unavailable", onTts);
    return () => window.removeEventListener("eq-tts-unavailable", onTts);
  }, []);
  const tabs: [Tab, string, string][] = [
    ["beranda", "🏠", "Beranda"], ["belajar", "🗺️", "Belajar"], ["latihan", "✏️", "Latihan"],
    ["speaking", "🎤", "Bicara"], ["profil", "👤", "Profil"],
  ];
  return (
    <div className="app">
      {!hideNav && (
      <header className="hud">
        <span aria-label={`Sudah belajar ${streak} hari beruntun`}>🔥 {streak} hari</span>
        <span aria-label={`${progress.xp} XP, poin belajar`}>⭐ {progress.xp} XP</span>
        <span className="hud-level" aria-label="Koin unlimited, tidak akan habis">🪙 ∞</span>
      </header>
      )}
      {ttsMsg && (
        <p className="note tts-note" role="status">
          🔊 Suara tidak tersedia di perangkat/browser ini, jadi tombol dengarkan tidak berbunyi. Latihan tetap bisa dikerjakan dengan membaca.
          <button className="link-btn" onClick={() => setTtsMsg(false)}>Tutup</button>
        </p>
      )}
      {children}
      {!hideNav && (
      <nav className="bottom-nav" aria-label="Menu utama">
        {tabs.map(([id, icon, label]) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)} aria-current={tab === id}>
            <span aria-hidden>{icon}</span>{label}
          </button>
        ))}
      </nav>
      )}
    </div>
  );
}

function VerbPath({ done, onPlay }: { done: string[]; onPlay: (level: number) => void }) {
  const levels = [
    [1, "Verb Dasar", "eat, drink, go… artinya apa?"],
    [2, "Verb 1 / 2 / 3", "go → went → gone, kapan dipakai"],
    [3, "Benar vs Salah", "Yesterday I went ✓ bukan I go ✗"],
  ] as const;
  const [showList, setShowList] = useState(false);
  return (
    <section className="card verb-path">
      <Say who="nara">Verb itu kata kerja, seperti eat (makan) dan go (pergi). Tiga level ini mengajarkan bentuk 1, 2, dan 3-nya.</Say>
      <h2>Belajar Verb 1 / 2 / 3</h2>
      <p className="sub">Verb 1 = sekarang · Verb 2 = kemarin · Verb 3 = setelah have/has. Mulai dari Level 1 ya.</p>
      {levels.map(([level, title, desc]) => {
        const isNext = level === ([1, 2, 3].find((n) => !done.includes(`verb-${n}`)) ?? -1);
        return (
        <button key={level} className={`row-btn ${isNext ? "verb-next" : ""}`} onClick={() => onPlay(level)}>
          <span className="node small">{done.includes(`verb-${level}`) ? "✓" : level}</span>
          <span><strong>Level {level}: {title}</strong>{isNext && <span className="start-tag">MULAI DI SINI</span>}<small>{desc}</small></span>
          <span aria-hidden>▶</span>
        </button>
        );
      })}
      <button className="link-btn" onClick={() => setShowList(!showList)}>
        {showList ? "Tutup daftar 28 verb" : "Lihat daftar 28 verb + suara"}
      </button>
      {showList && (
        <ul className="verb-list">
          {VERBS.map(([v1, v2, v3, arti]) => (
            <li key={v1}>
              <span><strong>{v1}</strong> → {v2} → {v3}<small>{arti} · dibaca: “{soundGuide(v1)}”</small></span>
              <span className="bank-btns">
                <button className="icon-btn" aria-label={`Dengarkan ${v1}`} onClick={() => speak(`${v1}, ${v2}, ${v3}`)}>🔊</button>
                <button className="icon-btn" aria-label={`Dengarkan ${v1} pelan-pelan`} onClick={() => speakSlow(`${v1}, ${v2}, ${v3}`)}>🐢</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AdventureMap({ completed, stars, currentIdx, onOpen }: {
  completed: string[]; stars: Record<string, number>; currentIdx: number; onOpen: (l: Lesson) => void;
}) {
  const currentRef = useRef<HTMLButtonElement>(null);
  const [lockMsg, setLockMsg] = useState("");
  const jumpToCurrent = () => currentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "center" });
  }, []);
  // Bawah ke atas: render terbalik, level 1 di paling bawah.
  const doneSet = new Set(completed);
  const donePerUnit = new Map<number, number>();
  for (const l of LESSONS) if (doneSet.has(l.id)) donePerUnit.set(l.unitIndex, (donePerUnit.get(l.unitIndex) ?? 0) + 1);
  const reversed = LESSONS.map((lesson, idx) => ({ lesson, idx })).reverse();
  let lastUnit = -1;
  return (
    <section className="adventure-map" aria-label="Peta petualangan">
      <p className="sub center">Ketuk level yang menyala untuk mulai. Selesai satu, naik ke atasnya!</p>
      <button className="map-jump" onClick={jumpToCurrent}>📍 Lompat ke levelku</button>
      {lockMsg && <p className="note center lock-msg" role="status">{lockMsg}</p>}
      {reversed.map(({ lesson, idx }) => {
        const done = doneSet.has(lesson.id);
        const isCurrent = idx === currentIdx && !done;
        const unlocked = isUnlocked(idx, completed);
        const showBanner = lesson.unitIndex !== lastUnit;
        lastUnit = lesson.unitIndex;
        const offset = [0, 16, 26, 16, 0, -16, -26, -16][idx % 8];
        const isCurrentUnit = lesson.unitIndex === LESSONS[currentIdx]?.unitIndex;
        return (
          <div key={lesson.id}>
            {showBanner && (
              <div className={`unit-banner cefr-${lesson.unit.cefr.toLowerCase()}`}>
                <strong>Unit {lesson.unitIndex + 1} · {lesson.unit.title}</strong>
                <small>{isCurrentUnit ? `${lesson.unit.goal} · ` : ""}{donePerUnit.get(lesson.unitIndex) ?? 0} dari 3 level selesai</small>
              </div>
            )}
            <div className="map-row" style={{ transform: `translateX(${offset}px)` }}>
              <button
                ref={isCurrent ? currentRef : undefined}
                className={`node ${done ? "done" : isCurrent ? "current" : unlocked ? "open" : "locked"} ${lesson.checkpoint ? "boss" : ""}`}
                aria-disabled={!unlocked}
                onClick={() => unlocked ? onOpen(lesson) : setLockMsg("🔒 Level ini masih terkunci. Selesaikan level yang menyala dulu ya!")}
                aria-label={`${lesson.unit.title} ${lesson.title}${done ? ", selesai" : unlocked ? "" : ", terkunci"}`}
              >
                {done ? "✓" : lesson.checkpoint ? "👑" : unlocked ? "★" : "🔒"}
              </button>
              {isCurrent && (
                <div className="map-label">
                  <span className="start-tag"><Avatar who="qori" expression="semangat" size={30} /> MULAI DI SINI</span>
                  <strong>{lesson.unit.title} — {lesson.title}</strong>
                </div>
              )}
              {done && <span className="map-stars" aria-hidden>{"⭐".repeat(stars[lesson.id] ?? 1)}</span>}
            </div>
          </div>
        );
      })}
      <p className="note center">🏁 Titik awal petualanganmu ada di sini, di bawah. Naik terus!</p>
    </section>
  );
}

function partnerOf(unitIndex: number): CharacterId {
  return (["nara", "sari", "ratna", "emma"] as CharacterId[])[unitIndex % 4];
}
function speakerFor(ex: Exercise): CharacterId {
  if (ex.category === "Verb") return "nara";
  if (ex.kind === "dengar") return "emma";
  if (ex.kind === "ucap") return "qori";
  if (ex.category === "Grammar") return "ratna";
  if (ex.category === "Kosakata") return "sari";
  return "qori";
}

function LessonSession({ lesson, onExit, onFinish, onNext }: {
  lesson: Lesson; onExit: () => void; onNext?: () => void;
  onFinish: (correct: number, total: number, mistakes: { prompt: string; answer: string; category: string }[], retry: boolean) => number;
}) {
  const [started, setStarted] = useState(false);
  if (!started) return <LessonIntro lesson={lesson} onBack={onExit} onStart={() => setStarted(true)} />;
  return (
    <Runner
      title={`${lesson.unit.title} — ${lesson.title}`}
      exercises={exercisesForLesson(lesson)}
      onExit={onExit}
      onFinish={onFinish}
      onContinue={onNext}
    />
  );
}

function LessonIntro({ lesson, onBack, onStart }: { lesson: Lesson; onBack: () => void; onStart: () => void }) {
  return (
    <main className="page intro">
      <button className="link-btn" onClick={onBack}>← Kembali</button>
      <p className="chip">Unit {lesson.unitIndex + 1} · {lesson.unit.title}</p>
      <h1>{lesson.title}</h1>
      <Say who="qori">Halo! Kita belajar bareng {CHARACTERS[partnerOf(lesson.unitIndex)].name}. Lihat contoh percakapannya, lalu ketuk tombol hijau di bawah. Salah tidak apa-apa, bisa coba lagi gratis.</Say>
      <div className="dialogue" aria-label="Contoh percakapan">
        {lesson.unit.sentences.slice(0, 3).map(([en, id], i) => (
          <Say key={en} who={i % 2 === 0 ? partnerOf(lesson.unitIndex) : "kamu"} right={i % 2 === 1} size={44}>
            <strong>{en}</strong><small className="say-id">{id}</small>{" "}
            <button className="icon-btn" aria-label="Dengarkan kalimat" onClick={() => speak(en)}>🔊</button>
          </Say>
        ))}
      </div>
      
      <section className="card">
        <h2>Kata penting</h2>
        <ul className="verb-list">
          {lesson.unit.vocab.map(([en, id]) => (
            <li key={en}><span><strong>{en}</strong><small>{id}</small></span>
              <button className="icon-btn" aria-label={`Dengarkan ${en}`} onClick={() => speak(en)}>🔊</button></li>
          ))}
        </ul>
      </section>
      <details className="card fold-card">
        <summary>📖 Aturan singkat: {lesson.unit.grammarTitle} <small>(boleh dilewati)</small></summary>
        <p>{lesson.unit.grammar}</p>
      </details>
      <p className="note center">Ada {exercisesForLesson(lesson).length} soal. Lulus kalau minimal {Math.ceil(exercisesForLesson(lesson).length * 0.6)} benar. Belum lulus? Coba lagi gratis, XP tetap dapat.</p>
      <button className="big-btn sticky-cta" onClick={onStart}>▶ Mulai Latihan</button>
    </main>
  );
}

function Runner({ title, exercises, onExit, onFinish, onContinue }: {
  title: string; exercises: Exercise[]; onExit: () => void; onContinue?: () => void;
  onFinish: (correct: number, total: number, mistakes: { prompt: string; answer: string; category: string }[], retry: boolean) => number;
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<{ prompt: string; answer: string; category: string }[]>([]);
  const [doneXp, setDoneXp] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const [micMsg, setMicMsg] = useState("");
  const [isRetry, setIsRetry] = useState(false);
  const answeredRef = useRef(0);
  const stopMicRef = useRef<(() => void) | null>(null);
  // Keluar sesi di tengah mendengarkan: mikrofon dan bacaan harus berhenti.
  useEffect(() => () => { stopMicRef.current?.(); stopSpeaking(); }, []);
  const ex = exercises[i];

  const tryExit = () => {
    if (answeredRef.current > 0 && doneXp === null &&
        !window.confirm("Keluar sekarang? Jawaban sesi ini belum tersimpan.")) return;
    onExit();
  };

  // Tombol Back Android menutup sesi (dengan konfirmasi), bukan keluar aplikasi.
  useEffect(() => {
    window.history.pushState({ eqRunner: true }, "");
    const onPop = () => {
      if (answeredRef.current > 0 && doneXp === null &&
          !window.confirm("Keluar sekarang? Jawaban sesi ini belum tersimpan.")) {
        window.history.pushState({ eqRunner: true }, "");
        return;
      }
      onExit();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneXp]);

  useEffect(() => { if (doneXp !== null && correctCount >= Math.ceil(exercises.length * 0.6)) playSound("finish"); }, [doneXp]); // eslint-disable-line
  if (doneXp !== null) {
    const passed = correctCount >= Math.ceil(exercises.length * 0.6);
    const retry = () => {
      setI(0); setPicked(null); setTyped(""); setBuilt([]); setChecked(null);
      setCorrectCount(0); setMistakes([]); setDoneXp(null);
      setMicMsg(""); setIsRetry(true); answeredRef.current = 0;
    };
    return (
      <main className="page center-page">
        <div className="done-cast">
          <Avatar who="nara" expression={passed ? "bangga" : "semangat"} size={64} />
          <Avatar who="kamu" expression={passed ? "bangga" : "berpikir"} size={76} />
          <Avatar who="qori" expression={passed ? "bangga" : "semangat"} size={64} />
        </div>
        <Say who="qori" expression={passed ? "bangga" : "semangat"}>{passed ? "Hebat! Kamu naik satu langkah lagi." : "Tidak apa-apa, semua yang mahir mulai dari mencoba. Coba lagi ya!"}</Say>
        <h1>{passed ? "Selesai! Kerja bagus!" : "Belum lulus, tidak apa-apa."}</h1>
        <p className="sub">
          {correctCount} dari {exercises.length} benar
          {doneXp > 0 ? ` · +${doneXp} XP` : ""} · 🪙 ∞
          {!passed && ` Syarat lulus: minimal ${Math.ceil(exercises.length * 0.6)} benar. XP tetap kamu dapat.`}
        </p>
        {!passed && <button className="big-btn" onClick={retry}>↻ Coba Lagi Sekarang</button>}
        {passed && onContinue && <button className="big-btn" onClick={onContinue}>▶ Level Berikutnya</button>}
        <button className={passed && !onContinue ? "big-btn" : "secondary-btn"} onClick={onExit}>
          {passed ? (onContinue ? "Kembali ke Peta" : "Selesai, Kembali") : "Kembali Dulu"}
        </button>
      </main>
    );
  }
  if (!ex) return null;

  const given = ex.kind === "susun" ? built.join(" ") : ex.kind === "ketik" || ex.kind === "ucap" ? typed : picked ?? "";
  const canCheck = given.trim().length > 0 && checked === null;

  const check = () => {
    answeredRef.current += 1;
    const ok = ex.kind === "ucap" ? speakingScore(given, ex.answer) >= 60 : isCorrect(given, ex);
    setChecked(ok);
    playSound(ok ? "correct" : "wrong");
    if (ok) setCorrectCount((c) => c + 1);
    else {
      setMistakes((m) => [...m, { prompt: ex.prompt, answer: ex.answer, category: ex.category }]);
    }
  };

  const next = () => {
    if (i + 1 >= exercises.length) {
      setDoneXp(onFinish(correctCount, exercises.length, mistakes, isRetry));
    } else {
      setI(i + 1); setPicked(null); setTyped(""); setBuilt([]); setChecked(null); setMicMsg("");
    }
  };

  const listen = () => {
    stopSpeaking();
    setListening(true); setMicMsg("Mendengarkan… ucapkan sekarang 🎤");
    stopMicRef.current = startListening({ lang: "en-US", timeoutMs: 12_000 }, {
      onInterim: (text) => setTyped(text),
      onFinal: (text, alternatives) => {
        setTyped(bestTranscript(alternatives.length ? alternatives : [text], ex.answer));
        setMicMsg("");
      },
      onError: (error) => setMicMsg(error === "not-supported"
        ? "Mikrofon tidak didukung browser ini. Ketik jawabanmu saja, tetap dihitung."
        : error === "start-failed"
          ? "Mikrofon gagal dimulai. Ketik jawabanmu saja, tetap dihitung."
          : micErrorMessage(error)),
      onEnd: () => { setListening(false); stopMicRef.current = null; },
    });
  };

  return (
    <main className="page runner" aria-label={title}>
      <div className="runner-top">
        <button className="icon-btn" aria-label="Keluar latihan" onClick={tryExit}>✕</button>
        <div className="bar grow" role="progressbar" aria-label="Kemajuan soal" aria-valuenow={i} aria-valuemin={0} aria-valuemax={exercises.length}><span style={{ width: `${(i / exercises.length) * 100}%` }} /></div>
        <span title="Nyawa tidak terbatas — salah tidak apa-apa, belajar tidak berhenti">❤️ ∞</span>
      </div>
      <div className="runner-scroll">
      <p className="chip">Soal {i + 1} dari {exercises.length}</p>
      {(i === 0 || ex.kind === "ucap") && (
        <Say who={speakerFor(ex)} expression={ex.kind === "ucap" ? "semangat" : "senang"} size={40}>
          {ex.kind === "ucap" ? "Giliranmu bicara. Aku dengarkan!" : ex.category === "Verb" ? "Verb lagi, kamu pasti bisa!" : "Pelan-pelan saja, pikirkan dulu."}
        </Say>
      )}
      <h1 className="question">{ex.prompt}</h1>
      {ex.hint && <p className="sub">Artinya: {ex.hint}</p>}
      {ex.speakText && ex.kind !== "ucap" && (
        <div className="pronounce-btns">
          <button className="sound-btn" onClick={() => speak(ex.speakText!)}>🔊 Dengarkan</button>
          <button className="sound-btn alt" onClick={() => speakSlow(ex.speakText!)}>🐢 Pelan</button>
        </div>
      )}
      {ex.kind === "ucap" && ex.speakText && (
        <>
          <p className="note pronounce-steps">1️⃣ Dengarkan contoh → 2️⃣ Dengarkan pelan → 3️⃣ Ketuk 🎤 dan tirukan</p>
          <Pronounce text={ex.speakText} />
        </>
      )}

      {ex.choices && (
        <div className="choices">
          {ex.choices.map((choice) => (
            <button key={choice} disabled={checked !== null} aria-pressed={picked === choice}
              className={`choice ${picked === choice ? "picked" : ""} ${checked !== null && choice === ex.answer ? "right" : ""} ${checked === false && picked === choice ? "wrong" : ""}`}
              onClick={() => setPicked(choice)}>{choice}</button>
          ))}
        </div>
      )}

      {ex.kind === "susun" && ex.words && (
        <>
          <div className="built" aria-live="polite">{built.join(" ") || "Ketuk kata di bawah…"}</div>
          <div className="word-bank">
            {ex.words.map((word, wi) => {
              const used = built.filter((b) => b === word).length > ex.words!.slice(0, wi).filter((w) => w === word).length;
              return (
                <button key={wi} className="word-chip" disabled={used || checked !== null}
                  onClick={() => setBuilt([...built, word])}>{word}</button>
              );
            })}
          </div>
          {built.length > 0 && checked === null && (
            <button className="link-btn" onClick={() => setBuilt(built.slice(0, -1))}>⌫ Hapus kata terakhir</button>
          )}
        </>
      )}

      {(ex.kind === "ketik" || ex.kind === "ucap") && (
        <div className="type-box">
          {ex.kind === "ucap" && (
            <button className="mic-btn" onClick={listen} disabled={listening || checked !== null}>
              {listening ? "🎤 Mendengarkan…" : "🎤 Ucapkan"}
            </button>
          )}
          <input value={typed} disabled={checked !== null} onChange={(e) => setTyped(e.target.value)}
            placeholder={ex.kind === "ucap" ? "Hasil ucapan / ketik di sini" : "Tulis jawabanmu"}
            aria-label="Jawaban" autoComplete="off" />
          {micMsg && <p className="note">{micMsg}</p>}
          {ex.kind === "ucap" && <p className="note">Skor dari kata yang dikenali mikrofon, bukan nilai fonetik.</p>}
        </div>
      )}

      </div>
      <div className="runner-actions">
      {checked === null ? (
        <>
          {!canCheck && <p className="note center">Pilih atau tulis jawabanmu dulu ya, baru ketuk Periksa.</p>}
          <button className="big-btn" data-sound="none" disabled={!canCheck} onClick={check}>Periksa</button>
        </>
      ) : (
        <div className={`feedback ${checked ? "good" : "bad"}`} role="status">
          <Say who={checked ? "nara" : "qori"} expression={checked ? "bangga" : "semangat"} size={46}>
            <strong>{checked ? "Benar! Kerja bagus!" : "Belum tepat, tidak apa-apa."}</strong>
          </Say>
          <RichText text={tidyEvaluation(ex.explain)} />
          {ex.kind === "ucap" && ex.speakText && <MissedWords transcript={given} target={ex.speakText} />}
          {!checked && <p>Nyawamu ∞ dan koinmu ∞ — salah tidak apa-apa, belajar tidak berhenti.</p>}
          <button className="big-btn" onClick={next}>{i + 1 >= exercises.length ? "Selesai" : "Lanjut"}</button>
        </div>
      )}
      </div>
    </main>
  );
}

function PlacementCheck({ isNewUser, onDone, onClose }: {
  isNewUser: boolean;
  onDone: (result: PlacementResult | null) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<"sambut" | "soal" | "hasil">("sambut");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const question = PLACEMENT_QUESTIONS[index];

  const answer = (choice: string | null) => {
    const next = [...answers, choice !== null && choice === question.answer];
    setAnswers(next);
    if (index + 1 >= PLACEMENT_QUESTIONS.length) {
      const r = placementResult(next);
      setResult(r);
      onDone(r);
      setStage("hasil");
    } else {
      setIndex(index + 1);
    }
  };

  if (stage === "sambut") {
    return (
      <main className="page">
        <Say who="qori" expression="semangat">
          Halo! Aku Qori, gurumu. Biar belajarnya pas, aku mau tahu dulu: kamu sudah belajar bahasa Inggris sampai mana?
        </Say>
        <h1>Cek Level Singkat</h1>
        <p className="sub">
          {isNewUser
            ? "Pilih yang paling cocok denganmu. Tidak ada pilihan yang salah."
            : "10 soal pendek untuk menyesuaikan titik mulai dan kesulitan soalmu. Progres, XP, dan harimu tidak akan dihapus."}
        </p>
        <button className="choice-card" onClick={() => { onDone(null); onClose(); }}>
          <span aria-hidden>🌱</span>
          <span><strong>Aku baru mulai dari nol</strong><small>Belum pernah belajar bahasa Inggris — mulai dari yang paling dasar, pelan-pelan.</small></span>
          <span aria-hidden>▶</span>
        </button>
        <button className="choice-card" onClick={() => setStage("soal")}>
          <span aria-hidden>🎯</span>
          <span><strong>Aku sudah pernah belajar</strong><small>Cek levelku dengan 10 soal singkat, biar mulai dari yang pas.</small></span>
          <span aria-hidden>▶</span>
        </button>
        {!isNewUser && (
          <button className="link-btn" onClick={onClose}>Nanti saja, kembali ke Profil</button>
        )}
      </main>
    );
  }

  if (stage === "hasil" && result) {
    const unit = UNITS[result.startUnitIndex];
    return (
      <main className="page">
        <Say who="qori" expression="bangga">
          Selesai! Kamu menjawab benar {result.correct} dari {result.total} soal.
        </Say>
        <h1>Levelmu: {result.label}</h1>
        <section className="card">
          <p className="sub">
            Kamu mulai dari unit <strong>{unit.title}</strong> — {unit.goal}
            {" "}Soal latihan akan menyesuaikan: makin sering benar, makin menantang.
            Materi sebelumnya tetap terbuka di peta kalau mau mengulang.
          </p>
        </section>
        <button className="big-btn" onClick={onClose}>▶ Mulai Belajar</button>
      </main>
    );
  }

  return (
    <main className="page">
      <button className="link-btn" onClick={onClose}>✕ Berhenti cek level</button>
      <Say who="qori">Santai saja. Kalau tidak tahu, pilih “Aku tidak tahu” — itu jawaban yang jujur dan membantu.</Say>
      <div className="bar" role="progressbar" aria-label={`Soal ${index + 1} dari ${PLACEMENT_QUESTIONS.length}`}
        aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={PLACEMENT_QUESTIONS.length}>
        <span style={{ width: `${((index + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }} />
      </div>
      <h1>{question.prompt}</h1>
      <div className="choices">
        {question.choices.map((choice) => (
          <button key={choice} className="choice" onClick={() => answer(choice)}>{choice}</button>
        ))}
      </div>
      <button className="link-btn" onClick={() => answer(null)}>Aku tidak tahu</button>
    </main>
  );
}

function WordBank({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const themes = WORD_THEMES.filter((t) => level === "Semua" || t.cefr === level);
  const q = query.trim().toLowerCase();
  return (
    <main className="page">
      <button className="link-btn" onClick={onBack}>← Kembali</button>
      <h1>Bank Kata</h1>
      <p className="sub">Kata-kata per tema. 🔊 dengar bunyinya, 🐢 dengar pelan-pelan. “Dibaca” = panduan bunyi ala ejaan Indonesia.</p>
      <div className="segmented bank-levels" role="group" aria-label="Saring level">
        {([["Semua", "Semua"], ["A1", "Pemula"], ["A2", "Dasar"], ["B1", "Menengah"], ["B2", "Lanjut"], ["C1", "Mahir"]] as const).map(([l, label]) => (
          <button key={l} className={level === l ? "active" : ""} aria-pressed={level === l} onClick={() => setLevel(l)}>
            {label}{l !== "Semua" && <small className="chip-sub">{l}</small>}
          </button>
        ))}
      </div>
      <label className="field">Cari kata
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="mis. mother / ibu" aria-label="Cari kata di bank kata" />
      </label>
      {q && !themes.some((theme) => theme.words.some(([en, id]) =>
        en.toLowerCase().includes(q) || id.toLowerCase().includes(q))) && (
        <p className="note center">Kata “{query.trim()}” tidak ketemu. Coba kata lain ya.</p>
      )}
      {themes.map((theme) => {
        const words = theme.words.filter(([en, id]) =>
          !q || en.toLowerCase().includes(q) || id.toLowerCase().includes(q));
        if (!words.length) return null;
        return (
          <details key={theme.id} className="card fold-card" open={q.length > 0}>
            <summary>{theme.title} <small>({words.length} kata)</small></summary>
            <ul className="verb-list">
              {words.map(([en, id, example, exampleId, verb]) => (
                <li key={en}>
                  <span>
                    <strong>{en}</strong> — {id}
                    <small>dibaca kira-kira: “{soundGuide(en)}”</small>
                    {verb && <small>Verb: {verb.replaceAll("→", " → ")}</small>}
                    <small>“{example}” = {exampleId}{" "}
                      <button className="link-btn bank-example-btn" aria-label={`Dengarkan contoh ${example}`} onClick={() => speak(example)}>🔊 contoh</button>
                      <button className="link-btn bank-example-btn" aria-label={`Dengarkan contoh ${example} pelan-pelan`} onClick={() => speakSlow(example)}>🐢 pelan</button>
                    </small>
                  </span>
                  <span className="bank-btns">
                    <button className="icon-btn" aria-label={`Dengarkan ${en}`} onClick={() => speak(en)}>🔊</button>
                    <button className="icon-btn" aria-label={`Dengarkan ${en} pelan-pelan`} onClick={() => speakSlow(en)}>🐢</button>
                  </span>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </main>
  );
}

function Practice({ progress, currentIdx, startPractice, setVerbLevel, onOpenBank }: {
  progress: Progress; currentIdx: number;
  startPractice: (title: string, exercises: Exercise[], record?: boolean, reviewKeys?: string[]) => void;
  setVerbLevel: (n: number) => void;
  onOpenBank: () => void;
}) {
  const quickCount = Math.min(6, practicePoolSize(currentIdx, "cepat", progress.verbDone));
  const challengeCount = Math.min(10, practicePoolSize(currentIdx, "tantangan", progress.verbDone));
  const pick = (mode: "cepat" | "tantangan", count: number) => pickPracticeExercises({
    mode, count, currentIdx,
    mistakes: progress.mistakes,
    recent: progress.recentPractice,
    verbDone: progress.verbDone,
    ability: progress.placementDone ? progress.ability : undefined,
  });
  // Review terjadwal: kesalahan jatuh tempo dalam bentuk soal berbeda +
  // kata materi lama yang sudah jauh tertinggal.
  const review = scheduledReviewExercises(progress, currentIdx);
  const nextDue = progress.mistakes
    .map((m) => m.due)
    .filter((d): d is string => Boolean(d))
    .sort()[0];
  const weakCategory = useMemo(() => {
    const counts = new Map<string, number>();
    progress.mistakes.forEach((m) => counts.set(m.category, (counts.get(m.category) ?? 0) + 1));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return top === "Verb" ? "Kata Kerja" : top === "Grammar" ? "Tata Bahasa" : top;
  }, [progress.mistakes]);
  const verbNext = [1, 2, 3].find((n) => !progress.verbDone.includes(`verb-${n}`)) ?? 2;

  return (
    <main className="page">
      <h1>Latihan</h1>
      <p className="sub">Kuis cepat untuk mengulang. Mulai dari yang paling atas saja.</p>
      <button className="practice-hero" onClick={() => startPractice("Latihan Cepat", pick("cepat", quickCount))}>
        <span className="practice-hero-eyebrow">⚡ Mulai dari sini</span>
        <strong>Latihan Cepat</strong>
        <small>{quickCount} soal dari materi terakhirmu · soalnya berganti tiap main</small>
        <span className="practice-hero-btn">▶ Mulai</span>
      </button>
      {review.exercises.length > 0 ? (
        <button className="row-btn card" onClick={() => startPractice("Review Terjadwal", review.exercises, false, review.reviewKeys)}>
          <span className="node small">🔁</span>
          <span><strong>Review Terjadwal</strong><small>
            {review.dueCount > 0
              ? `${review.dueCount} soal jatuh tempo diulang bentuk lain${weakCategory ? ` · paling sering salah: ${weakCategory}` : ""}`
              : "Kata materi lama supaya tidak lupa"}
          </small></span>
          <span>▶</span>
        </button>
      ) : progress.mistakes.length > 0 && nextDue ? (
        <div className="row-btn card static-row">
          <span className="node small">🔁</span>
          <span><strong>Review Terjadwal</strong><small>Belum ada yang jatuh tempo. Review berikutnya {nextDue} — istirahat dulu, ingatan bekerja saat jeda.</small></span>
        </div>
      ) : null}
      <button className="row-btn card" onClick={() => setVerbLevel(verbNext)}>
        <span className="node small">🏃</span>
        <span><strong>Belajar Verb 1/2/3</strong><small>go → went → gone · lanjut Level {verbNext}</small></span>
        <span>▶</span>
      </button>
      <button className="row-btn card" onClick={() => startPractice("Tantangan Campuran", pick("tantangan", challengeCount))}>
        <span className="node small">🏆</span>
        <span><strong>Tantangan Campuran</strong><small>{challengeCount} soal campuran semua materimu · lebih menantang</small></span>
        <span>▶</span>
      </button>
      <button className="row-btn card" onClick={onOpenBank}>
        <span className="node small">📚</span>
        <span><strong>Bank Kata</strong><small>Lihat & dengar kata-kata per tema</small></span>
        <span>▶</span>
      </button>
      <p className="note center">Semua latihan memberi XP. Koin dan nyawamu ∞, tidak akan habis.</p>
    </main>
  );
}

function activeGemini(): { key: string; model: string } | null {
  const keys = loadKeys();
  const active = keys.find((k) => k.id === loadActiveKeyId()) ?? keys.find((k) => k.status === "terhubung");
  return active?.model ? { key: active.key, model: active.model } : null;
}

/** Render teks Qori dengan tebal/miring sungguhan. Penanda markdown yang
 *  tidak seimbang dibuang — user tidak pernah melihat ** atau * mentah. */
function RichText({ text }: { text: string }) {
  const inline = (line: string, key: number) => {
    const parts: React.ReactNode[] = [];
    const pattern = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    let last = 0;
    let match: RegExpExecArray | null;
    let n = 0;
    while ((match = pattern.exec(line)) !== null) {
      const before = line.slice(last, match.index).replace(/\*/g, "");
      if (before) parts.push(before);
      parts.push(match[1]
        ? <strong key={`${key}-${n++}`}>{match[1]}</strong>
        : <em key={`${key}-${n++}`}>{match[2]}</em>);
      last = match.index + match[0].length;
    }
    const rest = line.slice(last).replace(/\*/g, "");
    if (rest) parts.push(rest);
    return parts;
  };
  return (
    <div className="rich-text">
      {text.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line, i) => (
        <p key={i} className="rich-line">{inline(line.replace(/^[-•]\s+/, "• "), i)}</p>
      ))}
    </div>
  );
}

/**
 * Contoh pengucapan: dengarkan normal, dengarkan pelan, ketuk per kata,
 * dan panduan bunyi kata sulit. Pemula tahu BAGAIMANA mengucapkan,
 * bukan cuma disuruh bicara.
 */
function Pronounce({ text }: { text: string }) {
  const hard = hardWordsIn(text);
  return (
    <div className="pronounce">
      <p className="pronounce-words" aria-label="Ketuk kata untuk mendengar bunyinya">
        {text.split(/\s+/).filter(Boolean).map((w, i) => (
          <button key={i} className="tap-word"
            aria-label={`Dengarkan kata ${w.replace(/[^A-Za-z'-]/g, "")}`}
            onClick={() => speak(w.replace(/[^A-Za-z'-]/g, ""), 0.7)}>{w}</button>
        ))}
      </p>
      <div className="pronounce-btns">
        <button className="sound-btn" onClick={() => speak(text)}>🔊 Dengarkan contoh</button>
        <button className="sound-btn alt" onClick={() => speakSlow(text)}>🐢 Pelan</button>
      </div>
      <p className="note">Ketuk kata mana saja untuk dengar bunyinya sendiri.</p>
      {hard.length > 0 && (
        <p className="note pronounce-guide">
          Bunyi sulit: {hard.map((h) => `${h.word} = “${h.guide}”`).join(" · ")}
          {hard.some((h) => h.guide.includes("th")) && " · th = ujung lidah di antara gigi"}
        </p>
      )}
    </div>
  );
}

/** Kata target yang belum terdengar dari transkrip + bunyi benarnya. */
function MissedWords({ transcript, target }: { transcript: string; target: string }) {
  const fb = wordFeedback(transcript, target);
  if (!fb.missed.length || !fb.matched.length) return null;
  return (
    <div className="missed-words">
      <p><strong>Kata yang belum terdengar:</strong> ketuk untuk dengar bunyi benarnya, lalu coba ucapkan lagi.</p>
      <div className="word-bank">
        {fb.missed.map((m, i) => (
          <button key={i} className="word-chip" onClick={() => speak(m.word, 0.7)}>
            🔊 {m.word} <small>= “{m.guide}”</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function Speaking({ progress, setProgress }: { progress: Progress; setProgress: (u: (p: Progress) => Progress) => void }) {
  const [mode, setMode] = useState<(typeof SPEAKING_MODES)[number]>(SPEAKING_MODES[0]);
  const [difficulty, setDifficulty] = useState(0);
  // Percakapan: topik berganti-ganti (anti-berulang via riwayat topik di
  // progres/localStorage) dan berlanjut 3 pertanyaan yang nyambung.
  const [topic, setTopic] = useState<ConversationTopic>(() => pickTopic(0, progress.recentTopics));
  const [turn, setTurn] = useState(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [indoMode, setIndoMode] = useState(false);
  const [msg, setMsg] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "eval" | "indo" | "error"; text: string; score?: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [chat, setChat] = useState<{ role: "kamu" | "qori"; text: string }[]>([
    { role: "qori", text: "Halo! Aku Qori, guru bahasa Inggrismu. Tulis atau ucapkan kalimat Inggris, nanti kukoreksi dengan penjelasan bahasa Indonesia." },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [showExample, setShowExample] = useState(false);
  const stopMicRef = useRef<(() => void) | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => { stopMicRef.current?.(); stopSpeaking(); }, []);

  const isConversation = mode.id === "daily" || mode.id === "freetalk";
  const currentTurn: ConversationTurn = isConversation
    ? topic.turns[Math.min(turn, topic.turns.length - 1)]
    : {
        prompt: mode.prompts[promptIndex % mode.prompts.length],
        promptId: mode.promptsId[promptIndex % mode.promptsId.length],
        example: mode.examples[promptIndex % mode.examples.length],
      };
  const prompt = currentTurn.prompt;

  // Catat topik yang sedang dipakai supaya sesi berikutnya berganti topik.
  useEffect(() => {
    if (!isConversation) return;
    setProgress((p) => (p.recentTopics[p.recentTopics.length - 1] === topic.id
      ? p
      : { ...p, recentTopics: [...p.recentTopics.filter((id) => id !== topic.id), topic.id].slice(-8) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id, isConversation]);

  useEffect(() => {
    if (feedback) feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [feedback]);

  const resetAnswer = () => { setTranscript(""); setFeedback(null); setMsg(""); setShowExample(false); };

  const changeTopic = (level = difficulty) => {
    stopSpeaking();
    setTopic(pickTopic(level, [topic.id, ...progress.recentTopics]));
    setTurn(0);
    resetAnswer();
  };

  const nextQuestion = () => {
    stopSpeaking();
    if (isConversation) {
      if (turn + 1 < topic.turns.length) { setTurn(turn + 1); resetAnswer(); }
      else changeTopic();
    } else {
      setPromptIndex((i) => i + 1);
      resetAnswer();
    }
  };

  const changeDifficulty = (i: number) => {
    setDifficulty(i);
    if (isConversation) changeTopic(i);
    else { setPromptIndex(0); resetAnswer(); }
  };

  const changeMode = (m: (typeof SPEAKING_MODES)[number]) => {
    stopSpeaking();
    setMode(m);
    setPromptIndex(0);
    resetAnswer();
    if (m.id === "daily" || m.id === "freetalk") {
      setTopic(pickTopic(difficulty, [topic.id, ...progress.recentTopics]));
      setTurn(0);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const listen = () => {
    stopSpeaking();
    setListening(true);
    setMsg(indoMode ? "Mendengarkan bahasa Indonesia… bicara sekarang 🎤" : "Mendengarkan… bicara sekarang 🎤");
    // Mode menerjemahkan tingkat Sedang jawabannya bahasa Indonesia;
    // selain itu jawaban Inggris. Mode Indonesia untuk pemula yang belum bisa.
    const lang = indoMode || (mode.id === "interpreter" && difficulty === 1) ? "id-ID" : "en-US";
    stopMicRef.current = startListening(
      { lang, timeoutMs: 20_000 },
      {
        onInterim: (text) => setTranscript(text),
        onFinal: (text) => { setTranscript(text); setMsg(""); },
        onError: (error) => setMsg(error === "not-supported"
          ? "Mikrofon tidak didukung browser ini. Ketik kalimatmu di kotak bawah — tetap bisa dievaluasi."
          : error === "start-failed"
            ? "Mikrofon gagal dimulai. Ketik kalimatmu saja — tetap bisa dievaluasi."
            : micErrorMessage(error)),
        onEnd: () => { setListening(false); stopMicRef.current = null; },
      },
    );
  };

  const evaluate = async () => {
    if (!transcript.trim()) return;
    // Pemula bicara Indonesia: dituntun Qori dalam bahasa Indonesia +
    // contoh Inggris untuk ditiru, bukan dinilai gagal tanpa penjelasan.
    const answerShouldBeIndonesian = mode.id === "interpreter" && difficulty === 1;
    if (!answerShouldBeIndonesian && looksIndonesian(transcript)) {
      setFeedback({ kind: "indo", text: indonesianGuidance(currentTurn) });
      return;
    }
    setBusy(true); setFeedback(null);
    const score = mode.id === "pronunciation" ? speakingScore(transcript, prompt) : Math.min(85, 30 + transcript.trim().split(/\s+/).length * 5);
    const gemini = activeGemini();
    try {
      const text = gemini
        ? await generateWithGemini(gemini.key, gemini.model,
            `Kamu Qori, guru bahasa Inggris yang sabar untuk pemula Indonesia. Mode latihan: ${mode.title}. Topik: "${prompt}". Siswa berkata: "${transcript}". Beri evaluasi. ${EVALUATION_FORMAT} Jangan memberi skor fonetik.`)
        : offlineTutorReply(transcript);
      setFeedback({ kind: "eval", text: tidyEvaluation(text), score });
      setProgress((p) => awardXp(bumpQuest({
        ...p,
        speaking: [...p.speaking, { mode: mode.title, prompt, transcript, score, at: new Date().toISOString() }].slice(-50),
      }, { speaking: 1 }), claimDailyXp("speaking", 10, 50)));
    } catch (err) {
      setFeedback({ kind: "error", text: err instanceof Error ? err.message : "Evaluasi gagal. Coba lagi." });
    } finally { setBusy(false); }
  };

  const sendChat = async () => {
    const text = chatInput.trim();
    if (!text || busy) return;
    setChatInput("");
    setChat((c) => [...c, { role: "kamu", text }]);
    setBusy(true);
    const gemini = activeGemini();
    try {
      const reply = gemini
        ? await generateWithGemini(gemini.key, gemini.model,
            `Kamu Qori, guru bahasa Inggris sabar untuk pemula Indonesia (level sekitar A1-A2, XP siswa ${progress.xp}). Jelaskan terutama dalam bahasa Indonesia sederhana, beri contoh Inggris + terjemahan, koreksi kesalahan dengan lembut. ${EVALUATION_FORMAT} Siswa: "${text}"`)
        : offlineTutorReply(text);
      setChat((c) => [...c, { role: "qori", text: tidyEvaluation(reply) }]);
      setProgress((p) => awardXp(p, claimDailyXp("chat", 5, 25)));
    } catch (err) {
      setChat((c) => [...c, { role: "qori", text: err instanceof Error ? err.message : "Qori gagal menjawab. Coba lagi." }]);
    } finally { setBusy(false); }
  };

  return (
    <main className="page speaking-page">
      <h1>Bicara 🎤</h1>
      <Say who={mode.id === "public" ? "ratna" : mode.id === "interpreter" ? "emma" : mode.id === "pronunciation" ? "qori" : "nara"}>
        Baca soalnya, lalu ketuk tombol biru dan bicara denganku. Itu saja.
      </Say>
      <section className="card">
        <div className="topic-row">
          <p className="chip">
            {isConversation ? `💬 Topik: ${topic.title}` : mode.title} · {["Mudah", "Sedang", "Sulit"][difficulty]}
            {isConversation ? ` · Pertanyaan ${turn + 1} dari ${topic.turns.length}` : ""}
          </p>
          <button className="link-btn topic-change" onClick={() => (isConversation ? changeTopic() : nextQuestion())}>
            🎲 {isConversation ? "Ganti topik" : "Ganti soal"}
          </button>
        </div>
        <h2>{prompt}</h2>
        <p className="sub">Artinya: {currentTurn.promptId}</p>
        {(difficulty === 0 || showExample) && (
          <div className="example-box">
            <p className="note pronounce-steps">Contoh jawaban — 1️⃣ dengarkan, 2️⃣ dengarkan pelan, 3️⃣ tirukan dengan 🎤:</p>
            <Pronounce text={currentTurn.example} />
          </div>
        )}
        <button className="mic-btn big" onClick={listen} disabled={listening}>
          {listening ? "🎤 Mendengarkan…" : "🎤 Mulai Berbicara"}
        </button>
        <button className="link-btn" aria-pressed={indoMode} onClick={() => setIndoMode(!indoMode)}>
          {indoMode ? "🇬🇧 Kembali bicara Inggris" : "🇮🇩 Belum bisa Inggris? Bicara Indonesia dulu"}
        </button>
        {indoMode && (
          <p className="note">Bicara bahasa Indonesia saja, Qori akan menuntunmu ke kalimat Inggrisnya. 😊</p>
        )}
        <div className="pronounce-btns">
          <button className="link-btn" onClick={() => speak(prompt)}>🔊 Dengarkan soal</button>
          <button className="link-btn" onClick={() => speakSlow(prompt)}>🐢 Soal pelan</button>
        </div>
        {difficulty > 0 && (
          <button className="link-btn" aria-expanded={showExample} onClick={() => setShowExample(!showExample)}>
            {showExample ? "Tutup contoh" : "Butuh contoh jawaban?"}
          </button>
        )}
        <details className="fold">
          <summary>Ganti tingkat kesulitan</summary>
          <div className="segmented" role="group" aria-label="Tingkat kesulitan">
            {["Mudah", "Sedang", "Sulit"].map((label, i) => (
              <button key={label} className={difficulty === i ? "active" : ""} aria-pressed={difficulty === i} onClick={() => changeDifficulty(i)}>{label}</button>
            ))}
          </div>
        </details>
        {msg && <p className="note" role="status">{msg}</p>}
        <label className="field">Kalimatmu (hasil suara / ketik sendiri)
          <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} rows={3}
            placeholder="Kalimatmu muncul di sini…" />
        </label>
        <div className="speaking-actions">
          <button className="big-btn" disabled={!transcript.trim() || busy} onClick={evaluate}>
            {busy ? "Qori menilai…" : "Minta Koreksi Qori"}
          </button>
        </div>
        {feedback && (
          <div ref={feedbackRef} className="feedback good evaluation" role="status">
            <Say who="qori" expression="bangga" size={46}>
              <strong>{feedback.kind === "indo" ? "Qori menuntunmu" : "Evaluasi Qori"}</strong>
              {feedback.score !== undefined && <span className="eval-score"> · skor kelancaran {feedback.score}/100</span>}
            </Say>
            <RichText text={feedback.text} />
            {feedback.kind === "indo" && <Pronounce text={currentTurn.example} />}
            {feedback.kind === "eval" && (mode.id === "pronunciation"
              ? <MissedWords transcript={transcript} target={prompt} />
              : speakingScore(transcript, currentTurn.example) >= 40
                ? <MissedWords transcript={transcript} target={currentTurn.example} />
                : null)}
            {feedback.kind === "eval" && (
              <button className="big-btn" onClick={nextQuestion}>
                {isConversation
                  ? (turn + 1 < topic.turns.length ? "▶ Pertanyaan Berikutnya" : "🎲 Topik Baru")
                  : "🎲 Soal Lain"}
              </button>
            )}
          </div>
        )}
        <p className="note">Suara diproses browser-mu; teks kalimatmu dikirim ke Google Gemini untuk dikoreksi Qori.</p>
        <details className="fold">
          <summary>Detail skor & privasi</summary>
          <p className="note">Skor dari kata yang dikenali mikrofon — bukan penilaian aksen/fonetik. Teks/transkrip yang kamu kirim ke Qori diteruskan ke Google Gemini; suara dapat diproses layanan pengenalan suara browser.</p>
        </details>
      </section>

      <details className="card fold-card">
        <summary>💬 Ngobrol dengan Qori</summary>
        <p className="sub">{activeGemini() ? "Terhubung ke Gemini-mu." : "Mode offline (koreksi dasar). Tempel API key Gemini di Profil untuk AI penuh."}</p>
        <div className="chat">
          {chat.map((m, i) => (
            <Say key={i} who={m.role === "qori" ? "qori" : "kamu"} right={m.role === "kamu"} size={42}>
              {m.role === "qori" ? <RichText text={m.text} /> : m.text}
            </Say>
          ))}
        </div>
        <div className="chat-row">
          <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendChat()}
            placeholder="Tulis kalimat Inggris…" aria-label="Pesan untuk Qori" />
          <button className="send-btn" disabled={busy || !chatInput.trim()} onClick={sendChat}>Kirim</button>
        </div>
      </details>

      <h2 className="section-title">Latihan lain</h2>
      <div className="mode-grid">
        {SPEAKING_MODES.filter((m) => ["daily", "pronunciation", "freetalk"].includes(m.id)).map((m) => (
          <button key={m.id} className={`mode-card ${mode.id === m.id ? "picked" : ""}`} aria-pressed={mode.id === m.id}
            onClick={() => changeMode(m)}>
            <span aria-hidden>{m.icon}</span><strong>{m.title}</strong><small>{m.desc}</small>
          </button>
        ))}
      </div>
      <details className="card fold-card">
        <summary>🌱 Nanti kalau sudah lebih berani</summary>
        <p className="sub">Latihan yang lebih menantang. Tidak wajib sekarang.</p>
        <div className="mode-grid">
          {SPEAKING_MODES.filter((m) => ["public", "debate", "interpreter"].includes(m.id)).map((m) => (
            <button key={m.id} className={`mode-card ${mode.id === m.id ? "picked" : ""}`} aria-pressed={mode.id === m.id}
              onClick={() => changeMode(m)}>
              <span aria-hidden>{m.icon}</span><strong>{m.title}</strong><small>{m.desc}</small>
            </button>
          ))}
        </div>
      </details>

      {progress.speaking.length > 0 && (
        <section className="card">
          <h2>Riwayat Bicara</h2>
          <ul className="history">
            {[...progress.speaking].reverse().slice(0, 5).map((s, i) => (
              <li key={i}><strong>{s.mode}</strong> · skor {s.score}/100<small>“{s.transcript}”</small></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function Profile({ progress, streak, setProgress, onCheckLevel }: {
  progress: Progress; streak: number; setProgress: (u: (p: Progress) => Progress) => void;
  onCheckLevel: () => void;
}) {
  const [keys, setKeys] = useState<StoredKey[]>(() => loadKeys());
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveKeyId());
  const [newKey, setNewKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keyMsg, setKeyMsg] = useState("");
  const [testing, setTesting] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [installMsg, setInstallMsg] = useState("");
  const [sound, setSound] = useState(() => soundOn());
  const [view, setView] = useState<"ringkasan" | "pengaturan">("ringkasan");

  const persistKeys = (next: StoredKey[], active: string | null) => {
    setKeys(next); saveKeys(next); setActiveId(active); saveActiveKeyId(active);
  };

  const addAndTest = async () => {
    // Pemula sering menempel sebaris teks utuh dari AI Studio; ambil key-nya saja.
    const raw = extractKey(newKey) ?? "";
    if (!raw) {
      setKeyMsg("Itu belum terlihat seperti API key Gemini. Salin key dari Google AI Studio (mulai AIza… atau AQ.…), lalu tempel di sini.");
      return;
    }
    if (keys.some((k) => k.key === raw)) {
      setKeyMsg("Key itu sudah tersimpan. Tidak perlu ditambah lagi.");
      setNewKey(""); setShowKey(false);
      return;
    }
    if (detectKeyFormat(raw) === "lain" &&
        !window.confirm("Format key ini tidak dikenali (bukan AIza… atau AQ.…). Pastikan ini benar API key Gemini, bukan password/token lain. Tetap simpan dan tes?")) {
      return;
    }
    const entry: StoredKey = {
      id: `${Date.now()}`, key: raw, status: "belum-dites",
      note: `Format ${detectKeyFormat(raw)}`,
    };
    const withNew = [...keys, entry];
    persistKeys(withNew, activeId);
    setNewKey(""); setShowKey(false);
    await testKey(entry, withNew);
  };

  const testKey = async (entry: StoredKey, list = keys) => {
    setTesting(entry.id); setKeyMsg("Menguji koneksi ke Google…");
    const result = await testGeminiKey(entry.key);
    const updated = list.map((k) => k.id === entry.id
      ? { ...k, status: result.ok ? "terhubung" as const : "gagal" as const, model: result.model, lastTest: result.testedAt, note: result.title }
      : k);
    persistKeys(updated, result.ok ? entry.id : activeId);
    setKeyMsg(result.ok ? `✅ ${result.title}. Qori sekarang memakai key ini.` : `❌ ${result.title}. ${result.fix ?? ""}`);
    setTesting(null);
  };

  const install = async () => {
    const w = window as unknown as { __eqInstallPrompt?: { prompt: () => void; userChoice: Promise<{ outcome: string }> } };
    if (w.__eqInstallPrompt) {
      w.__eqInstallPrompt.prompt();
      const choice = await w.__eqInstallPrompt.userChoice;
      setInstallMsg(choice.outcome === "accepted" ? "Terpasang! Buka Belajar Bahasa Inggris dari layar utama HP-mu." : "Instal dibatalkan. Kamu tetap bisa belajar di browser.");
    } else {
      setInstallMsg("Di Chrome HP: ketuk menu ⋮ lalu “Install aplikasi” / “Tambahkan ke layar utama”. Harus dibuka dari alamat HTTPS.");
    }
  };

  const achievements = achievementsOf(progress, streak);
  const achievementsGot = achievements.filter((a) => a.got);
  const achievementsNext = achievements.filter((a) => !a.got).slice(0, 2);
  const [reminderMsg, setReminderMsg] = useState("");

  const setReminder = async (time: string) => {
    setProgress((p) => ({ ...p, reminderTime: time }));
    if (!time) { setReminderMsg("Pengingat dimatikan."); return; }
    // Izin notifikasi hanya diminta saat pengguna sendiri menyalakan
    // pengingat — tidak pernah dipaksa. Tanpa izin pun banner di Beranda
    // tetap mengingatkan saat aplikasi dibuka.
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission().catch(() => "denied" as const);
      setReminderMsg(permission === "granted"
        ? `Pengingat nyala jam ${time.replace(":", ".")}. Notifikasi berbunyi saat aplikasi terbuka.`
        : `Pengingat nyala jam ${time.replace(":", ".")}. Tanpa izin notifikasi, pengingat tampil sebagai banner di Beranda.`);
    } else {
      setReminderMsg(`Pengingat nyala jam ${time.replace(":", ".")}. Berbunyi saat aplikasi terbuka; tanpa server, HP tidak bisa diingatkan saat aplikasi tertutup total.`);
    }
  };

  const geminiConnected = keys.some((k) => k.status === "terhubung");
  return (
    <main className="page profile-page">
      <h1>Profil</h1>
      <div className="segmented profile-tabs" role="tablist" aria-label="Bagian Profil">
        <button role="tab" aria-selected={view === "ringkasan"} className={view === "ringkasan" ? "active" : ""}
          onClick={() => setView("ringkasan")}>👤 Ringkasan</button>
        <button role="tab" aria-selected={view === "pengaturan"} className={view === "pengaturan" ? "active" : ""}
          onClick={() => setView("pengaturan")}>⚙️ Pengaturan</button>
      </div>

      {view === "ringkasan" && (<>

      <h2 className="section-title">👤 Profilku</h2>
      <section className="card stats">
        <div><strong>{progress.xp} XP</strong><small>Poin belajar · Level {levelOf(progress.xp)}</small></div>
        <div><strong>🔥 {streak} hari</strong><small>Belajar beruntun</small></div>
        <div><strong>{progress.completed.length}</strong><small>Level selesai</small></div>
        <div><strong>🏃 {progress.verbDone.length} dari 3</strong><small>Level Belajar Verb</small></div>
      </section>

      <h2 className="section-title">🎯 Levelku</h2>
      <section className="card">
        <p className="sub">{progress.placementDone
          ? `Levelmu: ${progress.placementLevel}. Soal latihan menyesuaikan level ini.`
          : "Belum dicek. Cek singkat 10 soal supaya soal pas dengan kemampuanmu."}</p>
        <button className="row-btn" onClick={onCheckLevel}>
          <span>🎯</span><span><strong>Cek Level Saya</strong><small>10 soal singkat · progres tidak dihapus</small></span><span>▶</span>
        </button>
      </section>

      <details className="card fold-card">
        <summary>👥 Karakter</summary>
        <div className="cast-grid">
          {(Object.keys(CHARACTERS) as CharacterId[]).map((id) => (
            <div key={id} className="cast-item"><Avatar who={id} size={58} /><strong>{CHARACTERS[id].name}</strong><small>{CHARACTERS[id].role}</small></div>
          ))}
        </div>
      </details>
      <details className="card fold-card">
        <summary>🏆 Pencapaian · {achievementsGot.length} dari {achievements.length}</summary>
        <ul className="history">
          {achievementsGot.map((a) => <li key={a.label}>✅ {a.label}</li>)}
          {achievementsNext.map((a) => (
            <li key={a.label} className="dim">🎯 Berikutnya: {a.label}<br /><small>{a.hint}</small></li>
          ))}
          {achievementsNext.length === 0 && <li>🎉 Semua pencapaian sudah dapat. Hebat!</li>}
        </ul>
        <p className="note">Pencapaian hanya untuk penyemangat dirimu sendiri — tidak ada liga, tidak ada lomba dengan pengguna lain.</p>
      </details>

      </>)}

      {view === "pengaturan" && (<>
      <h2 className="section-title">⚙️ Pengaturan</h2>
      <section className="card settings-card">
        <label className="field">Namamu
          <input value={progress.name} placeholder="Nama panggilan"
            onChange={(e) => setProgress((p) => ({ ...p, name: e.target.value }))} />
        </label>
        <div className="field">Target belajar per hari
          <div className="segmented" role="group" aria-label="Target XP per hari">
            {([["Ringan", 10], ["Sedang", 30], ["Serius", 50]] as const).map(([label, n]) => (
              <button key={label} className={progress.dailyTarget === n ? "active" : ""} aria-pressed={progress.dailyTarget === n}
                onClick={() => setProgress((p) => ({ ...p, dailyTarget: n }))}>
                {label}<small className="chip-sub">{n} XP</small>
              </button>
            ))}
          </div>
          <small className="note">Sedang ≈ 1–2 level per hari.</small>
        </div>
        <button className="row-btn" data-sound="none" aria-pressed={sound} onClick={() => { const next = !sound; setSound(next); setSoundOn(next); }}>
          <span>{sound ? "🔊" : "🔇"}</span>
          <span><strong>Suara tombol & efek</strong><small>Pop lembut saat mengetuk tombol</small></span>
          <span className={`status-chip ${sound ? "on" : ""}`}>{sound ? "Nyala" : "Mati"}</span>
        </button>
        <div className="row-btn static-row">
          <span>🗣️</span>
          <span><strong>Suara bacaan</strong><small>Contoh bunyi bahasa Inggris</small></span>
          <span className="bank-btns">
            <button className="icon-btn" aria-label="Tes suara bacaan" onClick={() => speak("Hello! My name is Qori.")}>🔊</button>
            <button className="icon-btn" aria-label="Tes suara bacaan pelan" onClick={() => speakSlow("Hello! My name is Qori.")}>🐢</button>
          </span>
        </div>
        <button className="row-btn" onClick={install}>
          <span>📲</span><span><strong>Install aplikasi</strong><small>Pasang di layar utama HP</small></span><span>▶</span>
        </button>
        {installMsg && <p className="note" role="status">{installMsg}</p>}
        <div className="field">⏰ Pengingat belajar
          <div className="segmented" role="group" aria-label="Pengingat belajar">
            <button className={!progress.reminderTime ? "active" : ""} aria-pressed={!progress.reminderTime}
              onClick={() => setReminder("")}>Mati</button>
            <button className={progress.reminderTime ? "active" : ""} aria-pressed={Boolean(progress.reminderTime)}
              onClick={() => setReminder(progress.reminderTime || "19:00")}>Nyala</button>
          </div>
          {progress.reminderTime && (
            <label className="field">Jam pengingat
              <input type="time" value={progress.reminderTime} aria-label="Jam pengingat belajar"
                onChange={(e) => { if (e.target.value) setReminder(e.target.value); }} />
            </label>
          )}
          <small className="note">
            Kamu yang mengatur jamnya, bisa dimatikan kapan saja. Pengingat tampil
            di Beranda (dan notifikasi bila kamu izinkan) saat aplikasi terbuka —
            tanpa server, HP tidak bisa diingatkan saat aplikasi tertutup total.
          </small>
          {reminderMsg && <p className="note" role="status">{reminderMsg}</p>}
        </div>
      </section>

      <h2 className="section-title">🔑 Qori AI (Gemini)</h2>
      <section className="card settings-card">
        <p className="sub">
          Status: <strong>{geminiConnected ? "Terhubung ✅" : "Belum terhubung"}</strong>.
          Cukup tempel API key Gemini-mu — tanpa nama, tanpa memilih model.
          Key tersimpan hanya di browser HP ini.
        </p>
        <label className="field">Tempel API key Gemini
          <span className="key-row">
            <input type={showKey ? "text" : "password"} value={newKey} autoComplete="off"
              autoCapitalize="off" autoCorrect="off" spellCheck={false}
              onChange={(e) => setNewKey(e.target.value)} placeholder="AIza… atau AQ.…" aria-label="API key Gemini" />
            <button className="icon-btn" onClick={() => setShowKey(!showKey)} aria-label={showKey ? "Sembunyikan key" : "Tampilkan key"}>
              {showKey ? "🙈" : "👁️"}
            </button>
          </span>
        </label>
        <button className="big-btn" disabled={!newKey.trim() || testing !== null} onClick={addAndTest}>
          {testing ? "Menguji…" : "Sambungkan & Tes"}
        </button>
        {keyMsg && <p className="note" role="status">{keyMsg}</p>}
        {keys.length > 0 && (
          <ul className="history">
            {keys.map((k) => (
              <li key={k.id}>
                <strong>{maskKey(k.key)}</strong> {activeId === k.id ? "· aktif" : ""}<br />
                <small>{k.status === "terhubung" ? `✅ Terhubung${k.model ? ` · ${k.model}` : ""}` : k.status === "gagal" ? `❌ ${k.note ?? "Gagal"}` : "Belum dites"}
                  {k.lastTest ? ` · dites ${new Date(k.lastTest).toLocaleString("id-ID")}` : ""}</small>
                <span className="key-actions">
                  <button onClick={() => testKey(k)} disabled={testing !== null}>Tes</button>
                  {activeId !== k.id && k.status === "terhubung" && (
                    <button onClick={() => persistKeys(keys, k.id)}>Aktifkan</button>
                  )}
                  <button onClick={() => persistKeys(keys.filter((x) => x.id !== k.id), activeId === k.id ? null : activeId)}>Hapus</button>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="note">Boleh simpan banyak key. Key dari proyek Google yang sama berbagi kuota yang sama.</p>
        {keys.length > 0 && (
          <button className="danger-btn" onClick={() => {
            if (window.confirm("Hapus semua API key dari perangkat ini?")) {
              persistKeys([], null);
              setKeyMsg("Semua API key terhapus dari perangkat ini.");
            }
          }}>Hapus Semua API Key</button>
        )}
      </section>

      <h2 className="section-title">⚠️ Zona hati-hati</h2>
      <section className="card danger">
        <p className="sub">Reset menghapus XP, streak, dan level selesai dari HP ini. API key Gemini tidak ikut terhapus.</p>
        {!confirmReset ? (
          <button className="danger-btn" onClick={() => setConfirmReset(true)}>Reset Semua Progres</button>
        ) : (
          <>
            <p><strong>Yakin reset?</strong> Progres yang hilang tidak bisa kembali.</p>
            <button className="danger-btn" onClick={() => { resetProgress(); location.reload(); }}>Ya, Reset Sekarang</button>
            <button className="link-btn" onClick={() => setConfirmReset(false)}>Batal, jangan reset</button>
          </>
        )}
      </section>
      </>)}
      <p className="note center">Belajar Bahasa Inggris · Progresmu tersimpan di browser HP ini saja.</p>
    </main>
  );
}
