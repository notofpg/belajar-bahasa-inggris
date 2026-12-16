// Tes logika inti Belajar Bahasa Inggris. Jalankan: npm test
// Mengimpor TypeScript langsung (Node >= 22.6 type stripping).
import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS, UNITS, VERBS } from "../src/data.ts";
import { WORD_BANK, WORD_THEMES } from "../src/wordbank.ts";
import { detectKeyFormat, errorDiagnostic, extractKey, maskKey, pickModel, timeoutDiagnostic } from "../src/gemini.ts";
import { bestTranscript, isTtsCancelError, micErrorMessage, pickEnglishVoice } from "../src/voice.ts";
import {
  achievementsOf, adjustAbility, advanceReview, bumpQuest, completedBeforeUnit,
  currentLessonIndex, dueMistakes, exerciseKey, exercisesForLesson, isCorrect,
  isNewProgress, isUnlocked, loadProgress, mistakeKey, normalizeProgress,
  offlineTutorReply, pickPracticeExercises, PLACEMENT_QUESTIONS,
  placementResult, practicePoolSize, questToday, saveProgress,
  scheduleMistakes, scheduledReviewExercises, speakingScore, streakOf,
  verbExercises,
} from "../src/lib.ts";

// RNG berbenih tetap supaya tes pengulangan soal bisa diulang persis.
function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test("kurikulum: 119 unit / 357 pelajaran, semua berisi materi nyata", () => {
  assert.equal(UNITS.length, 119);
  assert.equal(LESSONS.length, 357);
  for (const unit of UNITS) {
    assert.ok(unit.vocab.length >= 6, unit.id);
    assert.ok(unit.sentences.length >= 3, unit.id);
    assert.ok(unit.grammar.length > 30, unit.id);
  }
  const titles = new Set(UNITS.map((u) => u.title));
  assert.equal(titles.size, UNITS.length, "judul unit tidak duplikat");
});

test("setiap pelajaran menghasilkan soal dengan jawaban valid", () => {
  for (const lesson of LESSONS) {
    const exercises = exercisesForLesson(lesson);
    assert.ok(exercises.length >= 6, lesson.id);
    for (const ex of exercises) {
      assert.ok(ex.answer, `${lesson.id}: ${ex.prompt}`);
      if (ex.choices) assert.ok(ex.choices.includes(ex.answer), `${lesson.id}: ${ex.prompt}`);
      assert.ok(isCorrect(ex.answer, ex), `${lesson.id}: jawaban sendiri harus benar`);
    }
    const prompts = new Set(exercises.map((e) => e.prompt));
    assert.equal(prompts.size, exercises.length, `${lesson.id}: soal tidak duplikat dalam sesi`);
  }
});

test("Belajar Verb: 28 verb, 3 level soal valid", () => {
  assert.equal(VERBS.length, 28);
  for (const level of [1, 2, 3]) {
    const exercises = verbExercises(level);
    assert.equal(exercises.length, 8);
    for (const ex of exercises) assert.ok(ex.choices.includes(ex.answer));
  }
});

test("peta: level terkunci/terbuka dan posisi saat ini", () => {
  assert.equal(currentLessonIndex([]), 0);
  assert.ok(isUnlocked(0, []));
  assert.ok(!isUnlocked(1, []));
  assert.ok(isUnlocked(1, [LESSONS[0].id]));
  assert.equal(currentLessonIndex([LESSONS[0].id]), 1);
});

test("progres rusak dinormalisasi, tidak crash", () => {
  const p = normalizeProgress({ xp: -5, hearts: 999, completed: "bukan-array", mistakes: null });
  assert.equal(p.xp, 0);
  assert.equal(p.hearts, 5);
  assert.deepEqual(p.completed, []);
  assert.deepEqual(normalizeProgress(null).completed, []);
});

test("streak dihitung dari hari belajar", () => {
  assert.equal(streakOf(["2026-12-14", "2026-12-15", "2026-12-16"], "2026-12-16"), 3);
  assert.equal(streakOf(["2026-12-14"], "2026-12-16"), 0);
});

test("skor speaking memperhitungkan urutan kata", () => {
  assert.equal(speakingScore("I go to school", "I go to school"), 100);
  assert.ok(speakingScore("school to go I", "I go to school") < 100);
  assert.equal(speakingScore("", "I go"), 0);
});

test("format API key AQ dan AIza terdeteksi, key dimask", () => {
  assert.equal(detectKeyFormat("AIzaSyContoh"), "AIza");
  assert.equal(detectKeyFormat("AQ.AbContoh"), "AQ");
  assert.equal(detectKeyFormat("  AQ.AbContoh  "), "AQ");
  assert.equal(maskKey("AIza" + "x".repeat(10) + "5678"), "AIza••••5678");
  assert.ok(!maskKey("AIza" + "x".repeat(10) + "5678").includes("Sy1234"));
});

test("pemilihan model: hanya generateContent, hindari preview/embedding", () => {
  const model = pickModel([
    { name: "models/text-embedding-004", supportedGenerationMethods: ["embedContent"] },
    { name: "models/gemini-2.5-flash-preview", supportedGenerationMethods: ["generateContent"] },
    { name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] },
  ]);
  assert.equal(model, "gemini-2.5-flash");
  assert.equal(pickModel([]), null);
});

test("diagnostik error jelas per kode", () => {
  for (const status of [401, 403, 404, 429, 500, 503, null]) {
    const d = errorDiagnostic(status);
    assert.ok(d.title.length > 5 && d.fix.length > 10, String(status));
  }
});

test("Qori offline mengoreksi pola dasar", () => {
  assert.match(offlineTutorReply("I goes to school"), /I go/);
  assert.match(offlineTutorReply("Yesterday I go to market"), /went/);
});

test("latihan: bank soal pemula jauh lebih besar dari pool lama", () => {
  // Posisi user saat melapor: pelajaran ke-2 unit pertama. Pool lama hanya
  // 11 soal unik untuk 6 + 10 soal, jadi kedua mode hampir sama semua.
  assert.ok(practicePoolSize(1, "cepat") >= 20, `cepat=${practicePoolSize(1, "cepat")}`);
  assert.ok(practicePoolSize(1, "tantangan") >= 40, `tantangan=${practicePoolSize(1, "tantangan")}`);
});

test("latihan: satu sesi tidak ada soal/target yang sama dua kali", () => {
  for (const mode of ["cepat", "tantangan"]) {
    for (let seed = 1; seed <= 20; seed++) {
      const picked = pickPracticeExercises({
        mode, count: mode === "cepat" ? 6 : 10, currentIdx: 1, rng: seededRng(seed),
      });
      assert.equal(picked.length, mode === "cepat" ? 6 : 10);
      assert.equal(new Set(picked.map(exerciseKey)).size, picked.length, `${mode} seed ${seed}: id duplikat`);
      assert.equal(new Set(picked.map((e) => e.prompt)).size, picked.length, `${mode} seed ${seed}: prompt duplikat`);
      assert.equal(new Set(picked.map((e) => e.target)).size, picked.length, `${mode} seed ${seed}: target duplikat`);
      for (const ex of picked) if (ex.choices) assert.ok(ex.choices.includes(ex.answer), ex.prompt);
    }
  }
});

test("latihan: sesi berurutan berganti soal (riwayat anti-berulang)", () => {
  let recent = [];
  let previous = new Set();
  const modes = ["cepat", "tantangan", "cepat", "tantangan", "cepat", "tantangan"];
  modes.forEach((mode, i) => {
    const picked = pickPracticeExercises({
      mode, count: mode === "cepat" ? 6 : 10, currentIdx: 1,
      recent, rng: seededRng(100 + i),
    });
    const keys = picked.map(exerciseKey);
    const overlap = keys.filter((k) => previous.has(k));
    assert.deepEqual(overlap, [], `sesi ${i + 1} (${mode}) mengulang soal sesi sebelumnya`);
    previous = new Set(keys);
    recent = [...recent.filter((k) => !keys.includes(k)), ...keys].slice(-80);
  });
});

test("latihan: Cepat fokus materi terakhir, Tantangan lebih luas + verb", () => {
  const currentIdx = 20; // unit ke-7 terbuka
  const latestUnit = LESSONS[currentIdx].unitIndex;
  const quick = pickPracticeExercises({ mode: "cepat", count: 6, currentIdx, rng: seededRng(7) });
  assert.ok(quick.filter((e) => e.unitIndex === latestUnit).length >= 3,
    `cepat harus mayoritas materi terakhir: ${quick.map((e) => e.unitIndex)}`);
  assert.ok(!quick.some((e) => e.kind === "ketik" || e.kind === "ucap"), "cepat = soal ketuk, tanpa ketik/ucap");

  const challenge = pickPracticeExercises({ mode: "tantangan", count: 10, currentIdx, rng: seededRng(7) });
  assert.ok(new Set(challenge.map((e) => e.unitIndex)).size >= 3, "tantangan menyebar antar unit");
  assert.ok(new Set(challenge.map((e) => e.kind)).size >= 4, "tantangan tipe soal beragam");
  assert.ok(challenge.some((e) => e.category === "Verb"), "tantangan menyertakan soal verb");
});

test("progres lama tetap utuh, riwayat latihan ternormalisasi", () => {
  const old = normalizeProgress({ xp: 139, completed: ["a1-sapa-1"], studyDays: ["2026-12-16"] });
  assert.equal(old.xp, 139);
  assert.deepEqual(old.completed, ["a1-sapa-1"]);
  assert.deepEqual(old.recentPractice, []);
  const withRecent = normalizeProgress({ recentPractice: ["a", 5, "b"] });
  assert.deepEqual(withRecent.recentPractice, ["a", "b"]);
});

test("cek level: 10 soal bertingkat, hasil menentukan titik mulai", () => {
  assert.equal(PLACEMENT_QUESTIONS.length, 10);
  for (const q of PLACEMENT_QUESTIONS) assert.ok(q.choices.includes(q.answer), q.prompt);
  const none = placementResult(Array(10).fill(false));
  assert.equal(none.startUnitIndex, 0, "semua salah = mulai dari paling dasar");
  const basics = placementResult([true, true, true, true, false, false, false, false, false, false]);
  assert.ok(basics.startUnitIndex >= 1 && basics.startUnitIndex <= 4, `dasar A1: ${basics.startUnitIndex}`);
  const all = placementResult(Array(10).fill(true));
  assert.ok(all.startUnitIndex >= 30, `semua benar mulai jauh: ${all.startUnitIndex}`);
  assert.equal(all.ability, all.startUnitIndex);
  // Menebak satu soal sulit saja tidak melompatkan titik mulai.
  const lucky = placementResult([false, false, false, false, false, false, false, false, false, true]);
  assert.ok(lucky.startUnitIndex <= 1, `satu tebakan benar: ${lucky.startUnitIndex}`);
  // Titik mulai membuka pelajaran sebelumnya untuk diulang, tanpa XP gratis.
  assert.equal(completedBeforeUnit(0).length, 0);
  assert.equal(completedBeforeUnit(5).length, 15);
  assert.equal(currentLessonIndex(completedBeforeUnit(5)), 15);
});

test("cek level: pengguna baru disambut, pengguna lama tidak dipaksa", () => {
  assert.ok(isNewProgress(normalizeProgress(null)), "progres kosong = pengguna baru");
  const oldUser = normalizeProgress({ xp: 139, completed: ["a1-sapa-1"], studyDays: ["2026-12-16"] });
  assert.ok(!isNewProgress(oldUser), "sudah ada XP/pelajaran = pengguna lama");
  assert.equal(oldUser.xp, 139);
  assert.deepEqual(oldUser.completed, ["a1-sapa-1"]);
  assert.equal(oldUser.placementDone, false, "lama belum cek level: ditawari di Profil, bukan dipaksa");
  const placed = normalizeProgress({ placementDone: true, placementLevel: "A2", ability: 5 });
  assert.ok(!isNewProgress(placed));
  assert.equal(placed.ability, 5);
});

test("adaptif: kemampuan bergerak pelan, tidak melonjak", () => {
  assert.equal(adjustAbility(0, 10, 10), 0.3);
  assert.equal(adjustAbility(5, 0, 10), 4.7);
  assert.equal(adjustAbility(5, 6, 10), 5.05);
  assert.equal(adjustAbility(0, 0, 10), 0, "tidak turun di bawah nol");
  assert.ok(adjustAbility(UNITS.length - 1, 10, 10) <= UNITS.length - 1, "tidak melewati unit terakhir");
});

test("latihan menyesuaikan kemampuan hasil cek level", () => {
  // Pengguna pintar yang ditempatkan di unit lanjut mendapat soal unit lanjut,
  // bukan soal A1 terus.
  const smart = pickPracticeExercises({
    mode: "tantangan", count: 10, currentIdx: 45, ability: 15, rng: seededRng(3),
  });
  const avgUnit = smart.reduce((sum, e) => sum + (e.unitIndex ?? 0), 0) / smart.length;
  assert.ok(avgUnit >= 10, `rata-rata unit soal pengguna pintar: ${avgUnit}`);
});

test("progres hanya di browser sendiri: bersih mulai 0, lama tetap utuh", () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  try {
    // Browser/HP baru: tidak ada progres siapa pun, mulai 0 + cek level.
    const fresh = loadProgress();
    assert.equal(fresh.xp, 0);
    assert.deepEqual(fresh.completed, []);
    assert.ok(isNewProgress(fresh), "pengguna baru melihat cek level awal");

    // Browser yang sudah punya progres: progresnya sendiri, tidak tertimpa.
    saveProgress(normalizeProgress({
      xp: 139, completed: ["a1-sapa-1"], studyDays: ["2026-12-16"],
      placementDone: true, placementLevel: "Pemula — mulai dari nol", ability: 0.3,
      recentPractice: ["a1-sapa|arti|hello"],
    }));
    const mine = loadProgress();
    assert.equal(mine.xp, 139);
    assert.deepEqual(mine.completed, ["a1-sapa-1"]);
    assert.ok(!isNewProgress(mine));
    assert.deepEqual(mine.recentPractice, ["a1-sapa|arti|hello"]);

    // Profil browser lain (penyimpanan kosong lagi) tetap mulai dari 0,
    // tidak ikut membawa progres browser sebelumnya.
    store.clear();
    assert.equal(loadProgress().xp, 0);
    assert.ok(isNewProgress(loadProgress()));
  } finally {
    delete globalThis.localStorage;
  }
});

test("bank kata: 1.000 kata, 100 tema, per level A1-C1, verb ada bentuk 1/2/3", () => {
  assert.equal(WORD_THEMES.length, 100);
  assert.equal(WORD_BANK.length, 1000);
  const byCefr = {};
  WORD_BANK.forEach((w) => { byCefr[w.cefr] = (byCefr[w.cefr] ?? 0) + 1; });
  assert.deepEqual(byCefr, { A1: 220, A2: 260, B1: 230, B2: 150, C1: 140 });
  for (const w of WORD_BANK) {
    assert.ok(w.en && w.id && w.example && w.exampleId && w.theme, w.en);
    if (w.verb) assert.equal(w.verb.length, 3, w.en);
  }
  assert.ok(WORD_BANK.filter((w) => w.verb).length >= 100, "banyak verb dengan bentuk 1/2/3");
  // Tidak ada kata Inggris yang sama persis di seluruh peta (anti-ambigu).
  const allVocab = UNITS.flatMap((u) => u.vocab.map((v) => v[0]));
  assert.equal(new Set(allVocab).size, allVocab.length, "kosakata peta tidak duplikat");
  assert.ok(allVocab.length >= 1000, `total kosakata peta: ${allVocab.length}`);
});

test("peta baru menyambung progres lama, unit tema jadi pelajaran nyata", () => {
  // Progres lama (pelajaran unit pertama selesai) tetap di titik yang sama.
  assert.equal(currentLessonIndex(["a1-sapa-1"]), 1);
  assert.equal(LESSONS[1].id, "a1-sapa-2");
  // Unit tema bank kata ada di peta per level dan menghasilkan soal valid.
  const themeLesson = LESSONS.find((l) => l.id === "a1-keluarga-1");
  assert.ok(themeLesson, "unit Keluarga ada di peta");
  assert.ok(themeLesson.unitIndex > 4 && themeLesson.unitIndex < 13, "tema A1 setelah inti A1, sebelum A2");
  for (const ex of exercisesForLesson(themeLesson)) {
    if (ex.choices) assert.ok(ex.choices.includes(ex.answer), ex.prompt);
  }
});

test("latihan menarik soal dari bank kata sesuai level, tidak berulang", () => {
  // Pengguna di akhir A1 (semua unit A1 terbuka): pool jauh lebih besar.
  const lastA1Unit = UNITS.map((u, i) => [u, i]).filter(([u]) => u.cefr === "A1").at(-1)[1];
  const idxAkhirA1 = LESSONS.findIndex((l) => l.unitIndex === lastA1Unit);
  assert.ok(practicePoolSize(idxAkhirA1, "tantangan") >= 300,
    `pool akhir A1: ${practicePoolSize(idxAkhirA1, "tantangan")}`);
  let recent = [];
  let previous = new Set();
  for (let i = 0; i < 6; i++) {
    const mode = i % 2 ? "tantangan" : "cepat";
    const picked = pickPracticeExercises({
      mode, count: mode === "cepat" ? 6 : 10, currentIdx: idxAkhirA1,
      recent, ability: lastA1Unit, rng: seededRng(300 + i),
    });
    const keys = picked.map(exerciseKey);
    assert.deepEqual(keys.filter((k) => previous.has(k)), [], `sesi ${i + 1} berulang`);
    previous = new Set(keys);
    recent = [...recent.filter((k) => !keys.includes(k)), ...keys].slice(-80);
  }
});

test("pengulangan berjarak: pelajaran lanjutan me-review kata unit sebelumnya", () => {
  const lesson = LESSONS.find((l) => l.id === "a1-keluarga-2");
  const exercises = exercisesForLesson(lesson);
  assert.ok(exercises.some((e) => e.category === "Review"), "ada soal review unit sebelumnya");
  assert.equal(new Set(exercises.map((e) => e.prompt)).size, exercises.length, "tetap tidak duplikat persis");
});

test("fase 2: peta panjang, progres lama tetap nyambung, pool ujung besar", () => {
  const byCefr = {};
  UNITS.forEach((u) => { byCefr[u.cefr] = (byCefr[u.cefr] ?? 0) + 1; });
  assert.deepEqual(byCefr, { A1: 27, A2: 31, B1: 27, B2: 18, C1: 16 });
  // Id pelajaran lama tidak berubah: progres pengguna lama tetap valid.
  for (const id of ["a1-sapa-1", "a1-keluarga-3", "a2-kemarin-1", "b1-perfect-2", "c1-akademik-3"]) {
    assert.ok(LESSONS.some((l) => l.id === id), id);
  }
  const old = normalizeProgress({ xp: 139, completed: ["a1-sapa-1", "a1-sapa-2", "a1-sapa-3"] });
  assert.equal(LESSONS[currentLessonIndex(old.completed)].id, "a1-benda-1");
  // Di ujung peta pool Tantangan sangat besar dan sesi tetap tidak berulang.
  const lastIdx = LESSONS.length - 1;
  assert.ok(practicePoolSize(lastIdx, "tantangan") >= 3000,
    `pool ujung: ${practicePoolSize(lastIdx, "tantangan")}`);
  let recent = [];
  let previous = new Set();
  for (let i = 0; i < 6; i++) {
    const mode = i % 2 ? "tantangan" : "cepat";
    const picked = pickPracticeExercises({
      mode, count: mode === "cepat" ? 6 : 10, currentIdx: lastIdx,
      recent, ability: UNITS.length - 1, rng: seededRng(700 + i),
    });
    const keys = picked.map(exerciseKey);
    assert.deepEqual(keys.filter((k) => previous.has(k)), [], `sesi ujung ${i + 1} berulang`);
    previous = new Set(keys);
    recent = [...recent.filter((k) => !keys.includes(k)), ...keys].slice(-80);
  }
  // Cek level semua benar mulai di B2 (bukan melompat ke C1), semua salah di awal.
  assert.equal(UNITS[placementResult(Array(10).fill(true)).startUnitIndex].cefr, "B2");
});

test("fase 4: mikrofon — pesan error sederhana + jalan keluar ketik", () => {
  for (const code of ["not-allowed", "service-not-allowed", "audio-capture", "network", "no-speech", "language-not-supported", "aborted", "aneh"]) {
    const msg = micErrorMessage(code);
    assert.ok(msg.length > 20, code);
    assert.match(msg, /ketik/i, `${code} harus menawarkan ketik sendiri`);
  }
  assert.match(micErrorMessage("not-allowed"), /[Ii]zinkan/);
  assert.match(micErrorMessage("network"), /internet/);
});

test("fase 4: TTS — suara Inggris dipilih, batal-sendiri bukan error", () => {
  const voices = [
    { lang: "id-ID", localService: true, default: true },
    { lang: "en-GB", localService: false },
    { lang: "en-US", localService: true },
    { lang: "en_US", localService: false },
  ];
  assert.equal(pickEnglishVoice(voices).lang, "en-US");
  assert.equal(pickEnglishVoice([{ lang: "id-ID" }]), null);
  assert.equal(pickEnglishVoice([]), null);
  assert.ok(isTtsCancelError("canceled") && isTtsCancelError("interrupted"));
  assert.ok(!isTtsCancelError("synthesis-failed"));
});

test("fase 4: transkrip mikrofon — tebakan terdekat jawaban yang dipakai", () => {
  assert.equal(bestTranscript(["I eat rise", "I eat rice", "I it rice"], "I eat rice"), "I eat rice");
  assert.equal(bestTranscript(["hello world"]), "hello world");
  assert.equal(bestTranscript([], "I eat rice"), "");
  assert.equal(bestTranscript(["  ", "good morning"]), "good morning");
});

test("fase 4: key Gemini — tempelan sebaris teks tetap dikenali", () => {
  const fake = "AIza" + "x".repeat(30);
  assert.equal(extractKey(fake), fake);
  assert.equal(extractKey(`API key: ${fake} (jangan dibagikan)`), fake);
  assert.equal(extractKey("  AQ." + "y".repeat(30) + "  "), "AQ." + "y".repeat(30));
  assert.equal(extractKey(""), null);
  assert.equal(extractKey("halo apa kabar"), null);
  assert.match(errorDiagnostic(404).fix, /Profil/);
  assert.match(timeoutDiagnostic().title, /30 detik/);
});

// --- Fase 4 lanjutan: percakapan Bicara ---
import {
  CONVERSATION_TOPICS, indonesianGuidance, looksIndonesian, pickTopic, tidyEvaluation,
} from "../src/conversation.ts";

test("bank topik percakapan: banyak, bervariasi, 3 pertanyaan nyambung per topik", () => {
  assert.ok(CONVERSATION_TOPICS.length >= 18, `topik: ${CONVERSATION_TOPICS.length}`);
  for (const level of [0, 1, 2]) {
    assert.ok(CONVERSATION_TOPICS.filter((t) => t.level === level).length >= 6, `level ${level}`);
  }
  const ids = new Set(CONVERSATION_TOPICS.map((t) => t.id));
  assert.equal(ids.size, CONVERSATION_TOPICS.length, "id topik unik");
  for (const topic of CONVERSATION_TOPICS) {
    assert.equal(topic.turns.length, 3, topic.id);
    for (const turn of topic.turns) {
      assert.ok(turn.prompt.length > 5 && turn.promptId.length > 5 && turn.example.length > 5, topic.id);
    }
  }
});

test("pilih topik menghindari topik yang baru muncul (tidak itu-itu saja)", () => {
  const rng = seededRng(42);
  const recent = [];
  const seen = [];
  for (let i = 0; i < 8; i++) {
    const topic = pickTopic(0, recent, rng);
    assert.ok(!recent.includes(topic.id), `topik ${topic.id} berulang terlalu cepat`);
    seen.push(topic.id);
    recent.push(topic.id);
    if (recent.length > 6) recent.shift();
  }
  assert.ok(new Set(seen).size >= 6, "topik benar-benar berganti");
});

test("ucapan bahasa Indonesia terdeteksi, kalimat Inggris tidak", () => {
  assert.equal(looksIndonesian("Nama saya Tita, saya tinggal di desa"), true);
  assert.equal(looksIndonesian("Aku suka makan nasi goreng"), true);
  assert.equal(looksIndonesian("Halo, aku mau belajar bahasa Inggris"), true);
  assert.equal(looksIndonesian("Hello, my name is Tita. I live in a village."), false);
  assert.equal(looksIndonesian("I would like fried rice and water, please"), false);
  assert.equal(looksIndonesian(""), false);
});

test("tuntunan Qori untuk ucapan Indonesia: pendek + contoh Inggris", () => {
  const turn = CONVERSATION_TOPICS[0].turns[0];
  const reply = indonesianGuidance(turn);
  assert.ok(reply.split("\n").length <= 5);
  assert.match(reply, /ngerti kok/);
  assert.ok(reply.includes(turn.example), "contoh kalimat Inggris disertakan");
  assert.ok(reply.includes(turn.promptId), "arti soal dijelaskan");
});

test("evaluasi dirapikan: maksimal 6 baris, dinding teks dipotong aman", () => {
  const wall = [
    "Halo Tita, kerja bagus sekali hari ini, kamu sudah berani bicara dan itu langkah besar.",
    "**Yang sudah bagus:** pengucapanmu jelas dan kalimatmu lengkap.",
    "*Kalimat benar:* *\"Hi, I'm Tita.\"*",
    "Penjelasan panjang tentang grammar yang berputar-putar dan tidak perlu untuk pemula sama sekali.",
    "Baris tambahan satu.", "Baris tambahan dua.", "Baris tambahan tiga.",
    "Baris tambahan empat.", "Baris tambahan lima.", "Baris tambahan enam.",
  ].join("\n");
  const tidy = tidyEvaluation(wall);
  assert.ok(tidy.split("\n").length <= 6, tidy);
  for (const line of tidy.split("\n")) assert.ok(line.length <= 181, line);
  assert.equal(tidyEvaluation("Satu baris saja."), "Satu baris saja.");
});

test("koreksi offline pendek terstruktur, termasuk untuk bahasa Indonesia", () => {
  for (const input of ["I goes to school", "Nama saya Tita saya dari desa", "hello"]) {
    const reply = offlineTutorReply(input);
    assert.ok(reply.split("\n").length <= 5, reply);
    assert.ok(!reply.includes("**"), "tanpa markdown mentah");
  }
  assert.match(offlineTutorReply("Nama saya Tita saya dari desa"), /ngerti kok/);
});

test("progres lama tanpa recentTopics tetap terbaca (tidak reset)", () => {
  const old = normalizeProgress({ xp: 139, completed: ["a1-1"], recentPractice: ["x"] });
  assert.equal(old.xp, 139);
  assert.deepEqual(old.recentTopics, []);
  const withTopics = normalizeProgress({ recentTopics: ["perkenalan", 42, "keluarga"] });
  assert.deepEqual(withTopics.recentTopics, ["perkenalan", "keluarga"]);
});

// --- Contoh pengucapan: panduan bunyi, kata sulit, umpan balik per kata ---
import { curatedGuide, hardWordsIn, soundGuide, wordFeedback, SOUND_GUIDE } from "../src/pronunciation.ts";

test("panduan bunyi kurasi akurat untuk kata sulit umum", () => {
  assert.equal(soundGuide("name"), "neim");
  assert.equal(soundGuide("mother"), "mader");
  assert.equal(soundGuide("thank"), "thengk");
  assert.equal(soundGuide("hello"), "helo");
  assert.equal(soundGuide("beautiful"), "byutiful");
  assert.equal(soundGuide("island"), "ailend");
  assert.equal(soundGuide("Wednesday"), "wenzdei");
  assert.ok(Object.keys(SOUND_GUIDE).length >= 500, "panduan kurasi besar");
});

test("panduan bunyi menjangkau bank kata: kurasi + perkiraan aturan", () => {
  const curated = WORD_BANK.filter((w) => curatedGuide(w.en)).length;
  assert.ok(curated >= 350, `kata bank terkurasi: ${curated}`);
  for (const w of WORD_BANK) {
    const guide = soundGuide(w.en);
    assert.ok(guide.length > 0, w.en);
    assert.ok(!/[*#]/.test(guide), `${w.en} -> ${guide}`);
  }
  // Perkiraan aturan untuk kata beraturan di luar kurasi tetap masuk akal.
  assert.equal(soundGuide("search"), "serc");
  assert.equal(soundGuide("church"), "cerc");
});

test("kata sulit dalam kalimat contoh terdeteksi dengan panduannya", () => {
  const hard = hardWordsIn("Hello, my name is Ani. Thank you very much.");
  const byWord = Object.fromEntries(hard.map((h) => [h.word, h.guide]));
  assert.equal(byWord.name, "neim");
  assert.equal(byWord.thank, "thengk");
  assert.equal(byWord.hello, "helo");
});

test("umpan balik per kata: kata belum terdengar + bunyi benarnya", () => {
  const fb = wordFeedback("hello my name ani", "Hello, my name is Ani");
  assert.deepEqual(fb.matched, ["hello", "my", "name", "ani"]);
  assert.deepEqual(fb.missed, [{ word: "is", guide: "is" }]);
  assert.equal(fb.score, 80);
  const full = wordFeedback("Thank you very much", "Thank you very much.");
  assert.equal(full.missed.length, 0);
  assert.equal(full.score, 100);
});

test("fase 5: C1 diperdalam, id pelajaran lama dan progres lama utuh", () => {
  const c1Units = UNITS.filter((u) => u.cefr === "C1");
  assert.equal(c1Units.length, 16);
  for (const id of ["c1-nuansa-1", "c1-akademik-3", "c1-formal-1", "c1-analisis-3",
    "c1-bisnis-lanjut-1", "c1-sains-lanjut-2", "c1-hukum-kebijakan-3",
    "c1-media-jurnalistik-1", "c1-lingkungan-lanjut-2", "c1-teknologi-lanjut-3",
    "c1-sastra-budaya-1", "c1-psikologi-3"]) {
    assert.ok(LESSONS.some((l) => l.id === id), id);
  }
  // Unit C1 baru menyambung di ujung peta, tidak menggeser posisi pemula.
  const old = normalizeProgress({ xp: 139, completed: ["a1-sapa-1", "a1-sapa-2", "a1-sapa-3"] });
  assert.equal(LESSONS[currentLessonIndex(old.completed)].id, "a1-benda-1");
  assert.equal(UNITS.at(-1).id, "c1-psikologi");
  // Pelajaran C1 baru menghasilkan soal valid.
  for (const lesson of LESSONS.filter((l) => l.unit.cefr === "C1")) {
    for (const ex of exercisesForLesson(lesson)) {
      if (ex.choices) assert.ok(ex.choices.includes(ex.answer), `${lesson.id}: ${ex.prompt}`);
    }
  }
});

test("fase 5: misi harian terhitung, reset hari baru, hari tuntas dicatat", () => {
  let p = normalizeProgress({ xp: 50, completed: ["a1-sapa-1"] });
  assert.deepEqual(questToday(p, "2026-12-16"),
    { lessons: 0, questions: 0, speaking: 0, done: false });
  p = bumpQuest(p, { lessons: 1, questions: 8 }, "2026-12-16");
  assert.equal(questToday(p, "2026-12-16").done, false);
  p = bumpQuest(p, { questions: 2, speaking: 3 }, "2026-12-16");
  assert.equal(questToday(p, "2026-12-16").done, true);
  assert.deepEqual(p.questDays, ["2026-12-16"]);
  // Hari berikutnya penghitung mulai 0, catatan hari tuntas tetap ada.
  assert.deepEqual(questToday(p, "2026-12-17"),
    { lessons: 0, questions: 0, speaking: 0, done: false });
  p = bumpQuest(p, { questions: 3 }, "2026-12-17");
  assert.equal(questToday(p, "2026-12-17").questions, 3);
  assert.deepEqual(p.questDays, ["2026-12-16"]);
  // Progres lama tanpa field misi tetap terbaca (tidak reset).
  const old = normalizeProgress({ xp: 139, completed: ["a1-sapa-1"] });
  assert.equal(old.xp, 139);
  assert.equal(old.reminderTime, "");
});

test("fase 5: pengingat hanya jam valid pilihan pengguna", () => {
  assert.equal(normalizeProgress({ reminderTime: "19:00" }).reminderTime, "19:00");
  assert.equal(normalizeProgress({ reminderTime: "07:30" }).reminderTime, "07:30");
  assert.equal(normalizeProgress({ reminderTime: "25:99" }).reminderTime, "");
  assert.equal(normalizeProgress({ reminderTime: "nanti" }).reminderTime, "");
});

test("fase 5: review terjadwal berjarak 1/3/7/16 hari sampai tuntas", () => {
  const fresh = [{ prompt: "Apa arti “name”?", answer: "nama", category: "Kosakata" }];
  let mistakes = scheduleMistakes([], fresh, "2026-12-16");
  assert.equal(mistakes.length, 1);
  assert.equal(mistakes[0].due, "2026-12-17");
  assert.equal(dueMistakes(mistakes, "2026-12-16").length, 0, "belum jatuh tempo hari yang sama");
  assert.equal(dueMistakes(mistakes, "2026-12-17").length, 1);
  const key = mistakeKey(fresh[0]);
  // Benar → kotak naik, jeda makin panjang.
  mistakes = advanceReview(mistakes, [key], [], "2026-12-17");
  assert.equal(mistakes[0].box, 1);
  assert.equal(mistakes[0].due, "2026-12-20");
  // Salah lagi → kembali kotak 0, jatuh tempo besok.
  mistakes = advanceReview(mistakes, [key], [key], "2026-12-20");
  assert.equal(mistakes[0].box, 0);
  assert.equal(mistakes[0].due, "2026-12-21");
  // Benar terus sampai lulus kotak terakhir → tuntas, hilang dari daftar.
  for (const day of ["2026-12-21", "2026-12-24", "2026-12-31", "2027-01-16"]) {
    mistakes = advanceReview(mistakes, [key], [], day);
  }
  assert.equal(mistakes.length, 0);
  // Soal sama tidak digandakan; progres lama tanpa jadwal langsung jatuh tempo.
  const old = [{ prompt: "Apa arti “name”?", answer: "nama", category: "Kosakata", at: "2026-12-10" }];
  assert.equal(dueMistakes(old, "2026-12-16").length, 1);
  assert.equal(scheduleMistakes(old, fresh, "2026-12-16").length, 1);
});

test("fase 5: soal review bentuknya berbeda + materi lama ikut diulang", () => {
  const p = normalizeProgress({
    xp: 300,
    completed: LESSONS.slice(0, 15).map((l) => l.id),
    mistakes: [{ prompt: "Apa arti “name”?", answer: "nama", category: "Kosakata", at: "2026-12-10" }],
  });
  const { exercises, reviewKeys, dueCount } = scheduledReviewExercises(p, 15, 8, "2026-12-16");
  assert.equal(dueCount, 1);
  assert.equal(reviewKeys.length, 1);
  assert.ok(exercises.length >= 4, `soal review: ${exercises.length}`);
  // Kesalahan lama tidak diulang persis sebagai ketik prompt yang sama.
  assert.ok(!exercises.some((e) => e.prompt === "Apa arti “name”?"),
    "bentuk soal review berbeda dari aslinya");
  assert.ok(exercises.some((e) => e.prompt.includes("Review materi lama")),
    "kata materi lama ikut muncul lagi");
  for (const ex of exercises) {
    if (ex.choices) assert.ok(ex.choices.includes(ex.answer), ex.prompt);
  }
  // Belum jatuh tempo dan belum ada materi lama → tidak ada sesi review.
  const p2 = normalizeProgress({
    mistakes: [{ prompt: "x", answer: "y", category: "Kosakata", at: "2026-12-16", box: 0, due: "2026-12-17" }],
  });
  assert.equal(scheduledReviewExercises(p2, 0, 8, "2026-12-16").exercises.length, 0);
});

test("fase 5: pencapaian diperluas, tanpa liga/kompetisi", () => {
  const p = normalizeProgress({
    xp: 1200,
    completed: LESSONS.slice(0, 55).map((l) => l.id),
    verbDone: ["verb-1", "verb-2", "verb-3"],
    speaking: Array.from({ length: 10 }, () => ({ mode: "x", prompt: "x", transcript: "x", score: 80, at: "2026-12-16" })),
    questDays: ["2026-12-16"],
  });
  const list = achievementsOf(p, 7);
  assert.ok(list.length >= 16, `pencapaian: ${list.length}`);
  assert.ok(list.filter((a) => a.got).length >= 10, "banyak yang sudah dapat");
  assert.ok(list.some((a) => !a.got), "masih ada berikutnya untuk dikejar");
  for (const a of list) {
    assert.ok(!/liga|leaderboard|peringkat|kompetisi|lomba/i.test(`${a.label} ${a.hint}`),
      `tidak ada liga: ${a.label}`);
  }
});
