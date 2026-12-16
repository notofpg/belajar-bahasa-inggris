// Tes logika inti Belajar Bahasa Inggris. Jalankan: npm test
// Mengimpor TypeScript langsung (Node >= 22.6 type stripping).
import test from "node:test";
import assert from "node:assert/strict";
import { LESSONS, UNITS, VERBS } from "../src/data.ts";
import { detectKeyFormat, errorDiagnostic, maskKey, pickModel } from "../src/gemini.ts";
import {
  currentLessonIndex, exercisesForLesson, isCorrect, isUnlocked,
  normalizeProgress, offlineTutorReply, speakingScore, streakOf, verbExercises,
} from "../src/lib.ts";

test("kurikulum: 19 unit / 57 pelajaran, semua berisi materi nyata", () => {
  assert.equal(UNITS.length, 19);
  assert.equal(LESSONS.length, 57);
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
