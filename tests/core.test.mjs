// Tes logika inti Belajar Bahasa Inggris (satu sumber file dengan Space Muse).
// Jalankan: npm test — mengimpor TypeScript langsung (Node >= 22.6 type stripping).
import test from "node:test";
import assert from "node:assert/strict";
import { ALL_LESSONS, TOTAL_VOCAB, UNITS } from "../src/curriculum.ts";
import { BANK_TOTAL } from "../src/wordbank.ts";
import { lessonExercises, answerMatches } from "../src/exercises.ts";
import { defaultState, normalizeState } from "../src/game.ts";
import { detectKeyFormat, extractKey, maskKey } from "../src/gemini.ts";

test("kurikulum sama dengan Space: 115 unit / 345 pelajaran berisi materi nyata", () => {
  assert.equal(UNITS.length, 115);
  assert.equal(ALL_LESSONS.length, 345);
  for (const unit of UNITS) {
    assert.ok(unit.lessons.length >= 1, unit.id);
    for (const lesson of unit.lessons) {
      assert.ok(lesson.vocab.length >= 3, lesson.id);
      assert.ok(lesson.explain.length > 20, lesson.id);
    }
  }
  assert.ok(TOTAL_VOCAB > 500);
  assert.ok(BANK_TOTAL > 500);
});

test("setiap pelajaran menghasilkan soal dengan jawaban valid", () => {
  for (const lesson of ALL_LESSONS) {
    const exercises = lessonExercises(lesson);
    assert.ok(exercises.length >= 4, lesson.id);
    for (const ex of exercises) {
      assert.ok(ex.answer, `${lesson.id}: ${ex.prompt}`);
      if (ex.options?.length) assert.ok(ex.options.includes(ex.answer), `${lesson.id}: ${ex.prompt}`);
      assert.ok(answerMatches(ex.answer, ex.answer), `${lesson.id}: jawaban sendiri harus benar`);
    }
  }
});

test("state: default valid dan normalize tahan data rusak", () => {
  const s = defaultState();
  assert.equal(s.hearts, 5);
  assert.equal(s.levelChecked, false);
  const n = normalizeState({ xp: "rusak", completed: null, name: 42 });
  assert.equal(typeof n.xp, "number");
  assert.deepEqual(n.completed, {});
});

test("gemini key: format AIza/AQ terdeteksi, ekstrak & mask aman", () => {
  assert.equal(detectKeyFormat("AIzaSyContohKeyPanjang123"), "AIza");
  assert.equal(detectKeyFormat("AQ.AbContohKeyPanjang123"), "AQ");
  assert.equal(extractKey("key saya: AIzaSyContohKeyPanjang12345 tolong"), "AIzaSyContohKeyPanjang12345");
  const masked = maskKey("AIzaSyContohKeyPanjang12345");
  assert.ok(!masked.includes("ContohKeyPanjang"));
});
