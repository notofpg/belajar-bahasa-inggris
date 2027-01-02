// Tes logika inti Belajar Bahasa Inggris (satu sumber file dengan Space Muse).
// Jalankan: npm test — mengimpor TypeScript langsung (Node >= 22.6 type stripping).
import test from "node:test";
import assert from "node:assert/strict";
import { ALL_LESSONS, TOTAL_VOCAB, UNITS } from "../src/curriculum.ts";
import { BANK_TOTAL } from "../src/wordbank.ts";
import { ALL_BANK_WORDS as BANK_WORDS } from "../src/freqwords.ts";
import { lessonExercises, answerMatches } from "../src/exercises.ts";
import { defaultState, normalizeState } from "../src/game.ts";
import { detectKeyFormat, extractKey, maskKey } from "../src/gemini.ts";

test("kurikulum sama dengan Space: 119 unit / 357 pelajaran berisi materi nyata", () => {
  assert.equal(UNITS.length, 119);
  assert.equal(ALL_LESSONS.length, 357);
  for (const unit of UNITS) {
    assert.ok(unit.lessons.length >= 1, unit.id);
    for (const lesson of unit.lessons) {
      assert.ok(lesson.vocab.length >= 3, lesson.id);
      assert.ok(lesson.explain.length > 20, lesson.id);
    }
  }
  assert.ok(TOTAL_VOCAB > 500);
  assert.equal(BANK_TOTAL, 2824);
  assert.equal(new Set(BANK_WORDS.map((w) => w.en.toLowerCase())).size, 2804);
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
  assert.equal(detectKeyFormat("AIzaContoh123456"), "AIza");
  assert.equal(detectKeyFormat("AQ.Contoh123456"), "AQ");
  assert.equal(extractKey("key saya: AIzaContoh123456 tolong"), "AIzaContoh123456");
  const masked = maskKey("AIzaContoh123456");
  assert.ok(!masked.includes("Contoh1234"));
});

test("koreksi pola offline jujur: bukan AI, pola umum diperbaiki", async () => {
  const { offlinePatternCorrection } = await import("../src/api.ts");
  const a = offlinePatternCorrection("i is very happy");
  assert.equal(a.correction, "I am very happy.");
  assert.match(a.reply, /bukan AI/);
  assert.match(a.explanation, /am/);
  const b = offlinePatternCorrection("He go to school");
  assert.equal(b.correction, "He goes to school.");
  const c = offlinePatternCorrection("Did you went home?");
  assert.equal(c.correction, "Did you go home?");
});

test("gemini fallback model: model 404 turun ke model berikutnya", async () => {
  const { generateWithFallback, rankModels } = await import("../src/gemini.ts");
  assert.deepEqual(
    rankModels([
      { name: "models/gemini-embedding-001", supportedGenerationMethods: ["embedContent"] },
      { name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] },
    ]),
    ["gemini-2.5-flash"],
  );
  const realFetch = globalThis.fetch;
  const tried = [];
  globalThis.fetch = async (url) => {
    tried.push(String(url));
    if (String(url).includes("flash-lite")) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    return {
      ok: true, status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "OK" }] } }] }),
    };
  };
  try {
    const out = await generateWithFallback(
      "kunci-uji", "gemini-3.1-pro",
      ["gemini-3.1-pro", "gemini-3.5-flash-lite", "gemini-3.8-flash"], "halo");
    assert.equal(out.text, "OK");
    // r21: model lambat tersimpan (Pro) tidak dicoba pertama; Flash-Lite
    // 404 turun ke Flash.
    assert.equal(out.model, "gemini-3.8-flash");
    assert.match(tried[0], /flash-lite/);
    assert.equal(tried.length, 2);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("SRS semua materi: 8 jam/2/4/7/14/30/90 hari, salah kembali kotak 0", async () => {
  const { SRS_INTERVAL_HOURS, recordSrsAnswer, dueSrs, defaultState } = await import("../src/game.ts");
  assert.deepEqual(SRS_INTERVAL_HOURS, [8, 48, 96, 168, 336, 720, 2160]);
  const now = 1_700_000_000_000;
  let srs = recordSrsAnswer([], { en: "hello", id: "halo", type: "vocab" }, true, { now });
  // r75: interval dasar + sebaran tetap per materi (kotak 0: 8 jam-3 hari),
  // supaya ratusan materi tidak jatuh tempo serentak.
  assert.ok(srs[0].due >= now + 8 * 3600000 && srs[0].due < now + 72 * 3600000);
  const dueAwal = srs[0].due;
  srs = recordSrsAnswer(srs, { en: "hello", id: "halo", type: "vocab" }, true, { now: now + 1000 });
  assert.equal(srs[0].due, dueAwal);
  let at = dueAwal;
  for (const hours of [48, 96, 168, 336, 720, 2160]) {
    srs = recordSrsAnswer(srs, { en: "hello", id: "halo", type: "vocab" }, true, { now: at });
    assert.ok(srs[0].due >= at + hours * 3600000
      && srs[0].due < at + (hours + 168) * 3600000);
    at = srs[0].due;
  }
  srs = recordSrsAnswer(srs, { en: "hello", id: "halo", type: "vocab" }, false, { now: at });
  assert.equal(srs[0].box, 0);
  assert.equal(dueSrs({ ...defaultState(), srs }, at).length, 0); // r80 jeda 1 jam
  assert.equal(dueSrs({ ...defaultState(), srs }, at + 3600000).length, 1);
});

test("review mengingat aktif tanpa pilihan; migrasi kesalahan lama ke SRS", async () => {
  const { reviewExercises } = await import("../src/exercises.ts");
  const exs = reviewExercises([
    { key: "hello", en: "hello", id: "halo", type: "vocab", count: 1, lessonId: "", box: 0, due: 0, seen: 1, correct: 1, wrong: 0 },
    { key: "go", en: "go", id: "pergi", type: "vocab", count: 1, lessonId: "", box: 0, due: 0, seen: 1, correct: 0, wrong: 1 },
  ]);
  assert.equal(exs.length, 2);
  for (const ex of exs) assert.equal(ex.options, undefined);
  assert.deepEqual(exs.map((e) => e.type).sort(), ["speaking", "typing"]);
  const migrated = normalizeState({ mistakes: [{ key: "hello", en: "hello", id: "halo", type: "vocab", count: 2, lessonId: "", box: 1, due: 123 }] });
  assert.equal(migrated.srs.length, 1);
  assert.equal(migrated.srs[0].wrong, 2);
});

test("export/import progres: roundtrip, tanpa API key, file asing ditolak", async () => {
  const { makeProgressExport, parseProgressImport, APP_VERSION } = await import("../src/game.ts");
  const s = { ...defaultState(), xp: 123, name: "x" };
  const text = JSON.stringify(makeProgressExport(s));
  assert.ok(!/AIza|AQ\./.test(text));
  const back = parseProgressImport(text);
  assert.equal(back.xp, 123);
  assert.equal(JSON.parse(text).version, APP_VERSION);
  assert.equal(parseProgressImport("{}"), null);
  assert.equal(parseProgressImport("bukan json"), null);
});

test("speaking jujur: kata dikenali/kelengkapan/kelancaran/kejelasan terpisah", async () => {
  const { speechBreakdown, SOUND_DRILLS } = await import("../src/exercises.ts");
  const full = speechBreakdown("thank you very much", "thank you very much");
  assert.equal(full.recognized, 100);
  assert.equal(full.completeness, 100);
  const partial = speechBreakdown("thank you", "thank you very much");
  assert.equal(partial.completeness, 50);
  assert.deepEqual(partial.missing, ["very", "much"]);
  assert.ok(partial.fluencyLabel && partial.clarityLabel);
  assert.deepEqual(SOUND_DRILLS.map((d) => d.id), ["th", "vf", "ed", "s"]);
});

test("API key semua provider: deteksi pola, ekstrak, format asing ditolak", async () => {
  const { detectProvider, extractProviderKey } = await import("../src/provider.ts");
  assert.equal(detectProvider("AIzaContoh1234567890"), "gemini");
  assert.equal(detectProvider("AQ.Contoh1234567890"), "gemini");
  assert.equal(detectProvider("sk-proj-contoh1234567890"), "openai");
  assert.equal(detectProvider("sk-ant-contoh1234567890"), "anthropic");
  assert.equal(detectProvider("sk-or-contoh1234567890"), "openrouter");
  assert.equal(detectProvider("gsk_contoh1234567890"), "groq");
  assert.equal(detectProvider("kunci-asing-1234567890"), null);
  assert.equal(extractProviderKey("key saya: gsk_contoh1234567890 tolong"), "gsk_contoh1234567890");
  assert.equal(extractProviderKey("halo apa kabar"), null);
});

test("tes koneksi nyata per provider: daftar model lalu panggilan kecil", async () => {
  const { testProviderKey } = await import("../src/provider.ts");
  const realFetch = globalThis.fetch;
  const cases = [
    ["sk-contohopenai123456", "openai", "api.openai.com", ["gpt-4o-mini", "text-embedding-3-small"]],
    ["sk-ant-contohclaude123", "anthropic", "api.anthropic.com", ["claude-haiku-4-5"]],
    ["sk-or-contohrouter123", "openrouter", "openrouter.ai", ["openai/gpt-4o-mini"]],
    ["gsk_contohgroq1234567", "groq", "api.groq.com", ["llama-3.1-8b-instant", "whisper-large-v3"]],
  ];
  try {
    for (const [key, provider, host, models] of cases) {
      const urls = [];
      globalThis.fetch = async (url, init) => {
        urls.push(String(url));
        assert.ok(String(url).includes(host), `${provider} harus ke endpoint resminya`);
        // Key lewat header, tidak pernah di URL.
        assert.ok(!String(url).includes(key));
        if (String(url).includes("/models")) {
          return { ok: true, status: 200, json: async () => ({ data: models.map((id) => ({ id })) }) };
        }
        assert.equal(init.method, "POST");
        return provider === "anthropic"
          ? { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: "OK" }] }) }
          : { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "OK" } }] }) };
      };
      const result = await testProviderKey(key);
      assert.equal(result.ok, true, provider);
      assert.equal(result.provider, provider);
      assert.ok(result.model && !/embedding|whisper/.test(result.model));
      assert.equal(urls.length, 2, `${provider}: daftar model + tes panggilan`);
    }
    // Key salah: diagnosis bahasa Indonesia, bukan error mentah.
    globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({}) });
    const bad = await testProviderKey("sk-ant-salah123456789");
    assert.equal(bad.ok, false);
    assert.match(bad.title, /Anthropic Claude/);
    assert.match(bad.fix, /key baru|Periksa/);
    // Format asing: tidak ditebak providernya.
    const foreign = await testProviderKey("kunci-asing-1234567890");
    assert.equal(foreign.ok, false);
    assert.match(foreign.fix, /Gemini.*OpenAI.*Claude.*OpenRouter.*Groq/);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("musik latar + kostum + hearts unlimited di state bersama", async () => {
  const { musicGainFor, MUSIC_LOOP_SECONDS, pickMusicFormat } = await import("../src/sound.ts");
  // Lagu orisinal "Belajar Santai" loop ~50 detik sebagai file kecil
  // yang dimuat lazy (r8), bukan sintesis/render di HP pengguna.
  assert.ok(MUSIC_LOOP_SECONDS >= 40 && MUSIC_LOOP_SECONDS <= 60);
  assert.equal(pickMusicFormat("probably", "probably"), "opus");
  assert.equal(pickMusicFormat("", "probably"), "aac");
  assert.ok(musicGainFor(35, false) > 0.06 && musicGainFor(35, false) < 0.16);
  assert.ok(musicGainFor(35, true) < musicGainFor(35, false) * 0.2);
  const s = normalizeState({ hearts: 0, costume: "astronot", music: false });
  assert.equal(s.hearts, 5);
  assert.equal(s.costume, "astronot");
  assert.equal(s.music, false);
  // r10: karakter Kamu cowok/cewek; progres lama tetap cowok + utuh.
  assert.equal(s.playerCharacter, "cowok");
  assert.equal(normalizeState({ playerCharacter: "cewek" }).playerCharacter, "cewek");
  assert.equal(normalizeState({ playerCharacter: "aneh", xp: 50 }).playerCharacter, "cowok");
  assert.equal(normalizeState({ playerCharacter: "aneh", xp: 50 }).xp, 50);
});

test("r8: musik file lazy tanpa sintesis di HP + ujian pengulangan per unit", async () => {
  const { shouldResumeMusic } = await import("../src/sound.ts");
  const { readFileSync, statSync } = await import("node:fs");
  const sound = readFileSync(new URL("../src/sound.ts", import.meta.url), "utf8");
  // Akar lag lama (render selalu gagal -> scheduler live + convolver)
  // sudah dihapus total; musik kini satu file dimuat saat menyala.
  assert.ok(!sound.includes("OfflineAudioContext("));
  assert.ok(!sound.includes("createConvolver"));
  assert.ok(sound.includes('import("./music-data-opus")'));
  // Data lagu teks cukup kecil untuk chunk lazy sekali muat.
  assert.ok(statSync(new URL("../public/music-opus.txt", import.meta.url)).size < 500 * 1024);
  assert.equal(shouldResumeMusic("interrupted", true, false), true);
  assert.equal(shouldResumeMusic("suspended", true, true), false);

  const { unitExamSet } = await import("../src/exercises.ts");
  const { nextExam, recordExamResult, unitExamStatuses } = await import("../src/game.ts");
  const unit = UNITS[0];
  // r56: Unit 1 ujian akhir 8 tugas tokoh baru; unit lain 12 soal.
  assert.equal(unitExamSet(unit.id).length, 8);
  const exercises = unitExamSet(UNITS[1].id);
  assert.equal(exercises.length, 12);
  assert.ok(exercises.every((e) => e.tag === "exam"));
  assert.ok(exercises.every((e) => !e.options || e.options.includes(e.answer)));

  const fresh = defaultState();
  assert.equal(nextExam(fresh).ready, null);
  const unitLessons = ALL_LESSONS.filter((l) => l.unit.id === unit.id);
  const done = {
    ...fresh,
    completed: Object.fromEntries(unitLessons.map((l) => [l.id, { stars: 2, best: 80, times: 1 }])),
  };
  assert.equal(unitExamStatuses(done)[0].ready, true);
  assert.equal(nextExam(done).ready.unitId, unit.id);
  const passed = recordExamResult(done, unit.id, 85, "2026-12-17");
  assert.equal(passed.exams[unit.id].passed, true);
  assert.equal(normalizeState({ xp: 10 }).exams && Object.keys(normalizeState({ xp: 10 }).exams).length, 0);
});

test("r9: Musik Sendiri lokal — format, peringatan besar, tanpa export", async () => {
  const {
    CUSTOM_MUSIC_WARN_BYTES, customMusicFormat, formatCustomMusicSize,
    isLargeCustomMusic, validateCustomMusicFile,
  } = await import("../src/customMusic.ts");
  const { readFileSync } = await import("node:fs");
  assert.equal(customMusicFormat("lagu.mp3", ""), "mp3");
  assert.equal(customMusicFormat("lagu.opus", "audio/ogg"), "opus");
  assert.equal(customMusicFormat("lagu.m4a", ""), "m4a");
  assert.equal(customMusicFormat("lagu.flac", "audio/flac"), null);
  assert.equal(isLargeCustomMusic(CUSTOM_MUSIC_WARN_BYTES + 1), true);
  assert.equal(formatCustomMusicSize(1536 * 1024), "1,5 MB");
  const foreign = validateCustomMusicFile(
    { name: "lagu.flac", size: 1000, type: "audio/flac" }, () => "probably",
  );
  assert.equal(foreign.ok, false);
  assert.match(foreign.message, /belum didukung/);
  const storage = readFileSync(new URL("../src/customMusic.ts", import.meta.url), "utf8");
  assert.ok(storage.includes("indexedDB.open"));
  assert.ok(!storage.includes("fetch("));
  const sound = readFileSync(new URL("../src/sound.ts", import.meta.url), "utf8");
  assert.ok(sound.includes("createMediaElementSource"));
  assert.ok(sound.includes("File Musik Sendiri tidak bisa diputar"));
  const { makeProgressExport } = await import("../src/game.ts");
  assert.ok(!JSON.stringify(makeProgressExport(defaultState())).includes(".mp3"));
});

test("r21 kecepatan Qori: thinking mati, batas token, tenggat total", async () => {
  const { fastThinkingConfig, generateWithFallback, rankGeminiModelNames } =
    await import("../src/gemini.ts");
  assert.deepEqual(fastThinkingConfig("gemini-2.5-flash"), { thinkingBudget: 0 });
  assert.deepEqual(fastThinkingConfig("gemini-3.5-flash-lite"), { thinkingLevel: "minimal" });
  assert.deepEqual(fastThinkingConfig("gemini-3.8-flash"), { thinkingLevel: "low" });
  assert.equal(rankGeminiModelNames(["gemini-3.1-pro", "gemini-3.5-flash-lite"])[0],
    "gemini-3.5-flash-lite");
  const realFetch = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = async (_url, init) => {
    bodies.push(JSON.parse(init.body));
    await new Promise((_res, rej) =>
      init.signal.addEventListener("abort", () => rej(new Error("aborted"))));
  };
  try {
    const started = Date.now();
    await assert.rejects(
      generateWithFallback("kunci-uji", "gemini-3.5-flash-lite",
        ["gemini-3.5-flash-lite", "gemini-3.8-flash"], "halo",
        { json: true, maxOutputTokens: 512, deadline: Date.now() + 1_200 }),
      /lama menjawab/,
    );
    assert.ok(Date.now() - started < 2_500, "berhenti di tenggat, bukan menggantung");
    assert.deepEqual(bodies[0].generationConfig.thinkingConfig, { thinkingLevel: "minimal" });
    assert.equal(bodies[0].generationConfig.maxOutputTokens, 512);
    assert.equal(bodies[0].generationConfig.responseMimeType, "application/json");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("r26 kecepatan Qori: hedge model kedua, urutan pengukuran, tenggat", async () => {
  const {
    AI_TOTAL_BUDGET_MS, AI_USER_KEY_BUDGET_MS, generateWithFallback, orderGeminiModels,
  } = await import("../src/gemini.ts");
  assert.equal(AI_TOTAL_BUDGET_MS, 20_000);
  assert.ok(AI_USER_KEY_BUDGET_MS < AI_TOTAL_BUDGET_MS);
  // Pemenang pengukuran tetap di depan; Pro lama turun ke belakang.
  assert.deepEqual(
    orderGeminiModels("gemini-2.5-flash-lite",
      ["gemini-2.5-flash-lite", "gemini-3.5-flash-lite"]),
    ["gemini-2.5-flash-lite", "gemini-3.5-flash-lite"]);
  assert.deepEqual(
    orderGeminiModels("gemini-3.1-pro",
      ["gemini-3.1-pro", "gemini-3.8-flash", "gemini-3.5-flash-lite"]),
    ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.1-pro"]);
  const realFetch = globalThis.fetch;
  const aborted = [];
  globalThis.fetch = async (url, init) => {
    const u = String(url);
    const delay = u.includes("2.5-flash-lite") ? 2_000 : 120;
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, delay);
      init.signal.addEventListener("abort", () => {
        clearTimeout(timer);
        aborted.push(u);
        reject(new Error("aborted"));
      });
    });
    return {
      ok: true, status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: "OK" }] } }] }),
    };
  };
  try {
    const started = Date.now();
    const out = await generateWithFallback(
      "kunci-uji", "gemini-2.5-flash-lite",
      ["gemini-2.5-flash-lite", "gemini-3.5-flash-lite"], "halo",
      { hedgeDelayMs: 200 });
    assert.equal(out.model, "gemini-3.5-flash-lite");
    assert.ok(Date.now() - started < 1_000, "hedge menang, tidak menunggu model lambat");
    assert.ok(aborted.some((u) => u.includes("2.5-flash-lite")), "yang kalah dibatalkan");
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("r24: bintang belum dilewati tidak tergembok, Beranda = Peta Kursus", async () => {
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const g = await import("../src/game.ts");
  const seq = g.courseSequence();
  const periksa = (s) => {
    const pos = g.coursePosition(s);
    const step = g.nextTeacherStep(s);
    if (pos.finished) return;
    // Bintang belum selesai paling awal selalu terbuka, kecuali
    // ditahan gerbang Ujian Tahap (r51): ujian jadi langkahnya.
    const pending = g.pendingStageExam(s);
    const bintang = seq.find((n) => n.id === pos.lesson.id);
    assert.equal(g.isCourseNodeLocked(s, bintang), Boolean(pending));
    assert.equal(g.isUnlocked(s, pos.lesson.index), !pending);
    if (pending) assert.ok(["evaluasi", "review"].includes(step.kind));
    // Langkah tombol Beranda tidak pernah pelajaran terkunci/lebih jauh.
    if (step.kind !== "review") assert.equal(step.lesson.id, pos.lesson.id);
    const nodeNow = seq.find((n) => n.id === g.currentCourseNodeId(s, step));
    assert.equal(g.isCourseNodeLocked(s, nodeNow), false);
    for (const n of seq) {
      const done = n.kind === "lesson"
        ? Boolean(s.completed[n.id]) : (s.teacherDone ?? []).includes(n.id);
      if (done) assert.equal(g.isCourseNodeLocked(s, n), false);
      else if (pending && n.id === pending.id) assert.equal(g.isCourseNodeLocked(s, n), false);
      else if (n.coreIndex > pos.coreIndex) assert.equal(g.isCourseNodeLocked(s, n), true);
      else if (pending && n.coreIndex >= pos.coreIndex) assert.equal(g.isCourseNodeLocked(s, n), true);
      else assert.equal(g.isCourseNodeLocked(s, n), false);
    }
  };
  // Keadaan persis keluhan: 10 selesai, ulangan menunggu, bintang
  // Sekolah A1-2 sesudah gerbang harus terbuka, bukan abu-abu.
  const keluhan = defaultState();
  keluhan.levelChecked = true;
  for (const l of CORE_PATH.slice(0, 10)) keluhan.completed[l.id] = { stars: 3, best: 100, times: 1 };
  assert.equal(g.nextTeacherStep(keluhan).kind, "ulangan");
  assert.equal(g.coursePosition(keluhan).lesson.id, "b-sekolah-a1-2l1");
  periksa(keluhan);
  // Semua 81 posisi x gerbang kosong/selesai + review jatuh tempo.
  for (let n = 0; n < 81; n += 1) {
    for (const gerbang of [[], TEACHER_CHECKPOINTS.map((c) => c.id)]) {
      const s = defaultState();
      s.levelChecked = true;
      s.teacherDone = gerbang;
      for (const l of CORE_PATH.slice(0, n)) s.completed[l.id] = { stars: 3, best: 100, times: 1 };
      periksa(s);
      if (n > 0) {
        s.srs = [{ key: "hello", en: "hello", id: "halo", type: "vocab",
          lessonId: CORE_PATH[0].id, box: 0, due: 0, seen: 1, correct: 1, wrong: 0 }];
        periksa(s);
      }
    }
  }
  // Progres berlubang: pelajaran jauh selesai tidak melompati posisi,
  // tidak tergembok, dan progresnya tidak hilang/mundur.
  const lubang = defaultState();
  lubang.levelChecked = true;
  for (const l of [CORE_PATH[30], CORE_PATH[60], CORE_PATH[80]]) {
    lubang.completed[l.id] = { stars: 2, best: 80, times: 1 };
  }
  periksa(lubang);
  assert.equal(g.coursePosition(lubang).coreIndex, 0);
  assert.equal(Object.keys(lubang.completed).length, 3);
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
});

test("r25: tidak ada soal kosong, bantuan jujur, ujian berkonteks", async () => {
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const ex = await import("../src/exercises.ts");
  const { placementExercises } = await import("../src/learning.ts");
  const { readFileSync } = await import("node:fs");
  const semua = [
    ...CORE_PATH.flatMap((l) => ex.lessonExercises(l, "-r25")),
    ...ex.verbExercises(8, "bentuk"),
    ...placementExercises(),
  ];
  for (const e of semua) {
    assert.ok((e.ajar?.length ?? 0) > 30, e.instruction);
    if (e.type !== "listening") assert.ok(e.prompt.trim().length > 0, e.instruction);
    if (e.options) {
      const kunci = e.options.map((o) => o.toLowerCase());
      assert.equal(new Set(kunci).size, kunci.length, e.prompt);
    }
  }
  for (const cp of TEACHER_CHECKPOINTS.filter((c) => c.range)) {
    for (const e of ex.teacherTestExercises(cp, new Set(CORE_PATH.map((l) => l.id)))) {
      if (e.type === "typing" && e.instruction.startsWith("Tulis satu kata")) {
        assert.ok(!e.ajar.toLowerCase().includes(`"${e.answer.toLowerCase()}"`));
      }
    }
  }
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("const helped = dibantu && !skipped;"));
  assert.ok(runner.includes("Ujian · jawab dari ingatanmu"));
  assert.ok(!runner.includes("Dengarkan pilihan")); // r56: pilihan tanpa tombol suara
});

test("r32 PWA: bar/splash gelap menyatu, ikon Qori semua ukuran URL baru", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
  const index = read("../index.html");
  const manifest = JSON.parse(read("../public/manifest.webmanifest"));
  const sw = read("../public/sw.js");
  const themeInit = read("../public/theme-init.js");
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  const main = read("../src/main.tsx");
  const generateIcons = read("../scripts/generate-icons.mjs");
  const vercel = JSON.parse(read("../vercel.json"));
  const { ICONS } = await import("../scripts/icon-data.mjs");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  // Bar status mengikuti tema terang/gelap; splash + bar navigasi PWA
  // terpasang membaca SATU warna manifest, dipilih gelap mengikuti
  // tampilan HP pengguna supaya tidak ada strip terang/hijau di bawah.
  assert.ok(index.includes('name="theme-color" media="(prefers-color-scheme: light)" content="#f2f9ec"'));
  assert.ok(index.includes('name="theme-color" media="(prefers-color-scheme: dark)" content="#131f24"'));
  assert.ok(index.includes("viewport-fit=cover"));
  assert.equal(manifest.theme_color, "#131f24");
  assert.equal(manifest.background_color, "#131f24");
  assert.deepEqual(manifest.color_scheme_dark, {
    background_color: "#131f24",
    theme_color: "#131f24",
  });
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.id, ".");
  assert.equal(manifest.scope, ".");
  assert.equal(manifest.start_url, ".");
  for (const teks of [index, JSON.stringify(manifest), themeInit]) {
    assert.ok(!teks.toLowerCase().includes("#58cc02"), "hijau terang lama tidak boleh balik");
    assert.ok(!teks.includes("qori-r27"), "URL ikon lama tidak boleh dirujuk lagi");
  }
  // Tema pilihan pengguna dibaca sebelum aplikasi tampil dan menang
  // atas media sistem sesudah aplikasi jalan.
  assert.ok(index.includes('<script src="theme-init.js"></script>'));
  assert.ok(themeInit.includes("belajar-bahasa-inggris-state-v1"));
  assert.ok(themeInit.includes('meta.removeAttribute("media")'));
  assert.ok(app.includes('m.removeAttribute("media")'));
  assert.ok(app.includes("Tampilan masih versi lama?"));
  assert.ok(app.includes("Simpan cadangan"));
  // Ikon Qori r32: URL berversi baru semua ukuran (URL lama
  // diperlakukan immutable oleh Chrome), dimensi nyata sesuai
  // deklarasi, maskable terpisah, favicon + Apple lengkap.
  const anySizes = [72, 96, 128, 144, 152, 192, 256, 384, 512];
  const maskableSizes = [192, 384, 512];
  assert.deepEqual(manifest.icons.map((i) => i.src), [
    ...anySizes.map((s) => `icons/qori-r32-${s}.png`),
    ...maskableSizes.map((s) => `icons/qori-r32-maskable-${s}.png`),
  ]);
  assert.deepEqual(
    manifest.icons.map((i) => i.purpose),
    [...anySizes.map(() => "any"), ...maskableSizes.map(() => "maskable")],
  );
  for (const href of [
    'href="favicon.ico"',
    'href="icons/qori-r32-16.png"',
    'href="icons/qori-r32-32.png"',
    'href="icons/qori-r32-48.png"',
    'href="icons/qori-r32-apple-120.png"',
    'href="icons/qori-r32-apple-152.png"',
    'href="icons/qori-r32-apple-167.png"',
    'href="icons/qori-r32-apple-180.png"',
  ]) assert.ok(index.includes(href), href);
  const dims = {};
  for (const s of [16, 32, 48, ...anySizes]) dims[`qori-r32-${s}`] = s;
  for (const s of maskableSizes) dims[`qori-r32-maskable-${s}`] = s;
  for (const s of [120, 152, 167, 180]) dims[`qori-r32-apple-${s}`] = s;
  assert.deepEqual(Object.keys(ICONS).sort(), Object.keys(dims).sort());
  for (const [name, size] of Object.entries(dims)) {
    const png = Buffer.from(ICONS[name], "base64");
    assert.equal(png.subarray(1, 4).toString(), "PNG", name);
    assert.equal(png.readUInt32BE(16), size, `${name} lebar`);
    assert.equal(png.readUInt32BE(20), size, `${name} tinggi`);
  }
  // Service worker: cache r32, shell ikon inti, tidak meng-cache HTML
  // fallback sebagai ikon, registrasi selalu cek jaringan.
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
  for (const shell of [
    "./manifest.webmanifest", "./theme-init.js", "./favicon.ico",
    "./apple-touch-icon.png", "./icons/qori-r32-192.png",
    "./icons/qori-r32-512.png", "./icons/qori-r32-maskable-512.png",
    "./icons/qori-r32-apple-180.png",
  ]) assert.ok(sw.includes(shell), `sw precache ${shell}`);
  assert.ok(sw.includes('!type.includes("text/html")'));
  assert.ok(main.includes('updateViaCache: "none"'));
  assert.ok(generateIcons.includes('"qori-r27-512.png"'), "ikon lama dibersihkan saat build");
  assert.ok(generateIcons.includes('"favicon.ico"'));
  // Routing: file PWA yang hilang harus 404 jujur, bukan index.html
  // 200 yang ikut ter-cache immutable sebagai ikon.
  const rewrite = vercel.rewrites[0].source;
  for (const excluded of ["icons/", "manifest", "sw", "favicon", "apple-touch-icon"]) {
    assert.ok(rewrite.includes(excluded), `rewrite mengecualikan ${excluded}`);
  }
  const iconHeader = vercel.headers.find((h) => h.source === "/icons/qori-r32-(.*)");
  assert.match(iconHeader.headers[0].value, /immutable/);
  const manifestHeader = vercel.headers.find((h) => h.source === "/manifest.webmanifest");
  assert.ok(manifestHeader.headers.some((h) => h.value === "no-cache"));
});

test("r28 materi dibacakan: suara terbaik, segmen campuran, batas jujur", async () => {
  const { pickBestVoice, segmentMixedText, polaSegments, chunkForSpeech } =
    await import("../src/speech.ts");
  const voices = [
    { name: "Microsoft David - English (United States)", lang: "en-US", localService: true, default: true },
    { name: "Google US English", lang: "en-US", localService: false, default: false },
    { name: "Google Bahasa Indonesia", lang: "id-ID", localService: true, default: false },
  ];
  assert.equal(pickBestVoice(voices, "en").name, "Google US English");
  assert.equal(pickBestVoice(voices, "id").name, "Google Bahasa Indonesia");
  const segments = segmentMixedText('"My name is Andi" artinya "Nama saya Andi".', "id");
  assert.deepEqual(segments[0], { text: "My name is Andi", lang: "en" });
  assert.ok(segments.some((s) => s.text === "Nama saya Andi" && s.lang === "id"));
  assert.ok(polaSegments("I am + nama").some((s) => s.text === "ditambah"));
  assert.ok(chunkForSpeech("Satu. ".repeat(60)).every((c) => c.length <= 175));
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  for (const label of ["Qori bacakan penjelasannya", "Qori bacakan rumusnya",
    "Dengarkan semua kalimat cerita"]) {
    assert.ok(app.includes(label), label);
  }
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("Suaranya memakai suara terbaik yang tersedia di HP ini"));
  assert.ok(runner.includes("Pakai suara perangkat saja"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r29 AI bawaan: rotasi key, pindah saat 429, tanpa ListModels di depan", async () => {
  const { readFileSync } = await import("node:fs");
  const api = readFileSync(new URL("../src/api.ts", import.meta.url), "utf8");
  // Key pengguna didahulukan, AI bawaan cadangan di tutor/coach/suara.
  assert.ok(api.includes("mengambil alih seperti pada tutor"));
  assert.ok(api.includes("suara AI bawaan website cadangan"));
  assert.ok(!api.includes("Website ini TIDAK punya AI bawaan"));

  process.env.GEMINI_API_KEY_1 = "fake-key-one-111111";
  process.env.GEMINI_API_KEY_2 = "fake-key-two-222222";
  delete process.env.GEMINI_API_KEY_3;
  delete process.env.GEMINI_API_KEY;
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts = {}) => {
    const key = opts.headers["x-goog-api-key"];
    calls.push({ url: String(url), key });
    const json = (status, obj) => ({ status, json: async () => obj });
    if (String(url).includes("/models?")) {
      return json(200, { models: [{
        name: "models/gemini-9-flash-lite",
        supportedGenerationMethods: ["generateContent"],
      }] });
    }
    if (key.endsWith("111111")) return json(429, {});
    return json(200, { candidates: [{ content: { parts: [{
      text: JSON.stringify({ reply: "Halo!", correction: "", explanation_id: "", natural: "" }),
    }] } }] });
  };
  try {
    const handler = (await import("../api/ai.js")).default;
    const mockRes = () => ({
      statusCode: 0, body: null,
      status(c) { this.statusCode = c; return this; },
      json(b) { this.body = b; return this; },
    });
    // GET hanya jumlah + nama slot; nilai key tidak pernah keluar.
    let res = mockRes();
    await handler({ method: "GET", headers: {} }, res);
    assert.deepEqual(res.body, {
      configured: true, keys: 2,
      slots: ["GEMINI_API_KEY_1", "GEMINI_API_KEY_2"],
      missing: ["GEMINI_API_KEY_3"],
    });
    // Key pertama 429 -> pindah key kedua, model cepat langsung,
    // ListModels tidak dipanggil di depan.
    res = mockRes();
    await handler({
      method: "POST", headers: { "x-forwarded-for": "10.0.0.1" },
      body: { kind: "tutor", message: "Hello" },
    }, res);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.model, "gemini-3.5-flash-lite");
    assert.deepEqual(calls.map((c) => c.key.slice(-6)), ["111111", "222222"]);
    assert.ok(calls.every((c) => !c.url.includes("/models?")));
    // Permintaan berikut mulai dari key berikutnya (round-robin).
    calls.length = 0;
    res = mockRes();
    await handler({
      method: "POST", headers: { "x-forwarded-for": "10.0.0.2" },
      body: { kind: "tutor", message: "Hello again" },
    }, res);
    assert.equal(res.body.ok, true);
    assert.equal(calls[0].key.slice(-6), "222222");
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GEMINI_API_KEY_1;
    delete process.env.GEMINI_API_KEY_2;
  }
});

test("r30 verifikasi r25: ujian jujur, suara cocokkan disembunyikan", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  const academy = readFileSync(new URL("../src/TranslatorStudio.tsx", import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  // Skor ujian memuat soal yang dilewati di penyebutnya.
  assert.ok(app.includes(": scored.length);"));
  assert.ok(app.includes("total: examScored.length"));
  // Soal ujian yang dilewati masuk bank kesalahan + SRS.
  assert.ok(app.includes("const examSkip = Boolean(sess?.examUnitId) && Boolean(rec.skipped)"));
  assert.ok(app.includes("!bicaraBelumTerverifikasi"));;
  assert.ok(app.includes("(!rec.skipped || examSkip)"));
  assert.ok(!app.includes("dilewati tidak dihitung salah"));
  assert.ok(runner.includes("dihitung belum bisa untuk skor"));
  // r56: tombol suara per pilihan/pasangan dihapus semua.
  assert.ok(!runner.includes("Dengarkan pilihan"));
  assert.ok(!runner.includes("Dengarkan kata ${"));
  const efekSoal = runner.slice(runner.indexOf("useEffect(() => {"), runner.indexOf("Hentikan suara"));
  assert.ok(!efekSoal.includes("speak("));
  assert.ok(academy.includes("Dengarkan teks sumber"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r31 suara materi: rumus campuran, AI dikutip, fallback jujur", async () => {
  const { readFileSync } = await import("node:fs");
  const { polaSegments, aiVoiceText } = await import("../src/speech.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(polaSegments("I think + pendapat + because + alasan")
    .some((s) => s.text === "pendapat" && s.lang === "id"));
  assert.ok(polaSegments("If + subjek + verb 1, subjek + will + verb 1")
    .some((s) => s.text === "verb 1" && s.lang === "en"));
  assert.ok(polaSegments("Despite + benda / verb-ing, …")
    .some((s) => s.text === "verb ing" && s.lang === "en"));
  assert.equal(aiVoiceText([
    { text: "My name is Andi", lang: "en" },
    { text: "artinya nama saya Andi.", lang: "id" },
  ]), '"My name is Andi" artinya nama saya Andi.');
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  for (const label of [
    "Qori bacakan penjelasannya", "Qori bacakan rumusnya",
    "Dengarkan semua kalimat cerita",
  ]) assert.ok(app.includes(label), label);
  assert.ok(runner.includes("api.aiVoice({ text: aiText.slice(0, 1200), lang })"));
  assert.ok(runner.includes('voiceNames.join(" + ")'));
  assert.ok(runner.includes("Suara perangkat tidak keluar di HP ini"));
  assert.ok(runner.includes("claim !== currentSpeechToken()"));
  assert.ok(runner.includes("const startClaim = claimSpeech();"));
  const efekSoal = runner.slice(runner.indexOf("useEffect(() => {"), runner.indexOf("Hentikan suara"));
  assert.ok(!efekSoal.includes("speak("));
  assert.ok(!efekSoal.includes("MateriDibacakan"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});


test("r33 AI Qori cepat dan benar: validasi, offline, hedge, suara langsung", async () => {
  const { readFileSync } = await import("node:fs");
  const {
    offlinePatternCorrection, normalizeTutorReply, normalizeCoachEval,
  } = await import("../src/api.ts");
  const { AI_HEDGE_DELAY_MS } = await import("../src/gemini.ts");
  assert.equal(AI_HEDGE_DELAY_MS, 2_500);

  // Koreksi offline tidak lagi salah arah pada pola pemula umum.
  assert.equal(
    offlinePatternCorrection("I am go to market yesterday").correction,
    "I went to market yesterday.");
  assert.equal(
    offlinePatternCorrection("She don't like rice because she is eat bread every day").correction,
    "She doesn't like rice because she eats bread every day.");
  assert.equal(
    offlinePatternCorrection("I very happy today because I can buys medicine").correction,
    "I am very happy today because I can buy medicine.");
  assert.equal(
    offlinePatternCorrection("Yesterday I go to school and I see my friend").correction,
    "Yesterday I went to school and I saw my friend.");
  assert.equal(offlinePatternCorrection("I did went home").correction, "I did go home.");
  assert.equal(
    offlinePatternCorrection("My name Budi and I from Indonesia").correction,
    "My name is Budi and I am from Indonesia.");

  // Normalisasi: natural kembar dibuang, drill kode jadi instruksi nyata.
  const tutor = normalizeTutorReply({
    reply: "Good try!", correction: "I went home yesterday.",
    explanation_id: "Yesterday pakai verb 2.", natural: "I went home yesterday.",
  }, "I go home yesterday");
  assert.equal(tutor.natural, "");
  assert.equal(normalizeTutorReply({ reply: "" }, "hi"), null);
  const coach = normalizeCoachEval({
    summary_id: "Jelas.", natural_version: "I live in a village.",
    drill_id: "intro_01_review", grammar_label: "aneh",
    mistakes: [{ wrong: "I am live", correct: "I live", why_id: "Tanpa am." }],
  });
  assert.equal(coach.grammar_label, "Cukup");
  assert.ok(coach.drill_id.includes("Ucapkan kalimat ini"));
  assert.equal(normalizeCoachEval({ summary_id: "x" }), null);
  assert.equal(normalizeCoachEval({
    summary_id: "Jelas.", natural_version: "I live in a village.",
    clarity_note: "Pengucapan kata-katanya cukup jelas.",
    fluency_note: "Lancar meskipun ada beberapa jeda.",
  }), null);

  // Server AI bawaan: jawaban bentuk salah ditolak, model berikut menjawab.
  process.env.GEMINI_API_KEY_1 = "fake-key-r33-333333";
  delete process.env.GEMINI_API_KEY_2;
  delete process.env.GEMINI_API_KEY_3;
  delete process.env.GEMINI_API_KEY;
  let textCalls = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts = {}) => {
    const json = (status, obj) => ({ status, json: async () => obj });
    const body = JSON.parse(opts.body ?? "{}");
    assert.equal(body.generationConfig.temperature, 0.2);
    textCalls += 1;
    const payload = textCalls === 1
      ? { reply: "", correction: "", explanation_id: "", natural: "" }
      : {
          reply: "Good try! What did you buy?",
          correction: "I went to the market yesterday.",
          explanation_id: "Yesterday pakai verb 2: went.",
          natural: "I went to the market yesterday.",
        };
    return json(200, { candidates: [{ content: { parts: [
      { text: JSON.stringify(payload) },
    ] } }] });
  };
  try {
    const handler = (await import("../api/ai.js?r33")).default;
    const res = {
      statusCode: 0, body: null,
      status(c) { this.statusCode = c; return this; },
      json(b) { this.body = b; return this; },
    };
    await handler({
      method: "POST", headers: { "x-forwarded-for": "10.0.0.33" },
      body: { kind: "tutor", message: "I am go to market yesterday", mode: "beginner" },
    }, res);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.correction, "I went to the market yesterday.");
    assert.equal(res.body.data.natural, "");
    assert.equal(textCalls, 2);
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GEMINI_API_KEY_1;
  }

  // 404 sementara: model cepat dicoba ulang sekali sesudah discover.
  process.env.GEMINI_API_KEY_1 = "fake-key-r33-444444";
  let round = 0;
  globalThis.fetch = async (url) => {
    const json = (status, obj) => ({ status, json: async () => obj });
    if (String(url).includes("/models?")) {
      return json(200, { models: [{
        name: "models/gemini-9-flash-lite",
        supportedGenerationMethods: ["generateContent"],
      }] });
    }
    round += 1;
    // 3 model cepat 404 + 1 model discover 404, lalu coba ulang beres.
    if (round <= 4) return json(404, {});
    return json(200, { candidates: [{ content: { parts: [{
      text: JSON.stringify({
        reply: "Good try!", correction: "I went home yesterday.",
        explanation_id: "Yesterday pakai verb 2.", natural: "",
      }),
    }] } }] });
  };
  try {
    const handler = (await import("../api/ai.js?r33b")).default;
    const res = {
      statusCode: 0, body: null,
      status(c) { this.statusCode = c; return this; },
      json(b) { this.body = b; return this; },
    };
    await handler({
      method: "POST", headers: { "x-forwarded-for": "10.0.0.34" },
      body: { kind: "tutor", message: "I go home yesterday" },
    }, res);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.correction, "I went home yesterday.");
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.GEMINI_API_KEY_1;
  }

  // Suara key pengguna tidak mengambil ListModels di depan.
  const geminiSrc = readFileSync(new URL("../src/gemini.ts", import.meta.url), "utf8");
  assert.ok(geminiSrc.includes("FAST_TTS_MODELS"));
  assert.ok(geminiSrc.includes("gemini-3.8-flash-lite-tts"));
  const apiSrc = readFileSync(new URL("../src/api.ts", import.meta.url), "utf8");
  assert.ok(apiSrc.includes("Satu tenggat suara 16 detik"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r34+r48 Kata Paling Sering: 768 kata bank di luar kosakata inti, dengar lalu ingat", async () => {
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords } = await import("../src/exercises.ts");
  const kata = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata" && c.freqIndex === undefined);
  assert.equal(kata.length, 96);
  const coreVocab = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const taught = [];
  for (const cp of kata) {
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8);
    for (const w of words) {
      assert.equal(w.level, cp.level);
      if (!["rain","sun","cloud","wind","hot","cold","evening","o'clock","half past","minute","clock"].includes(w.en.toLowerCase())) assert.ok(!coreVocab.has(w.en.toLowerCase()));
      taught.push(w.en.toLowerCase());
    }
  }
  assert.equal(new Set(taught).size, 765);
  const exs = kataFrekuensiExercises(kata[0]);
  assert.equal(exs.length, 13);
  assert.equal(exs[0].tag, "vocab-story");
  assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8);
  assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2);
  assert.ok(exs.filter((e) => e.tag === "vocab-write").every((e) => e.recall && !e.options));
  const { readFileSync } = await import("node:fs");
  const appSrc = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(appSrc.includes("kataFrekuensiExercises(cp, hasil?.story, hasil?.pool)"));
  assert.ok(appSrc.includes("kataFrekuensiExercises"));
});

test("r35+r43+r44+r45+r46+r48 Kata Paling Sering: 1.792 kata frekuensi semuanya diajarkan satu pintu", async () => {
  const { ALL_LESSONS, CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords } = await import("../src/exercises.ts");
  const { BANK_TOTAL } = await import("../src/wordbank.ts");
  const { ALL_BANK_WORDS: BANK_WORDS, FREQ_BANK_WORDS, FREQ_THEME_ID, bankWordsAll: bankWords } =
    await import("../src/freqwords.ts");
  assert.equal(FREQ_BANK_WORDS.length, 1792);
  assert.equal(bankWords("A1", FREQ_THEME_ID).length, 320);
  assert.equal(bankWords("A2", FREQ_THEME_ID).length, 192);
  assert.equal(bankWords("B1", FREQ_THEME_ID).length, 320);
  assert.equal(bankWords("B2", FREQ_THEME_ID).length, 320);
  assert.equal(bankWords("C1", FREQ_THEME_ID).length, 640);
  assert.equal(BANK_TOTAL, 2824);
  const pelajaran = new Set(ALL_LESSONS.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const semua = new Set([...pelajaran, ...BANK_WORDS.map((w) => w.en.toLowerCase())]);
  // Seluruh aplikasi 1.800 -> 2.440 kata unik (r45); sisa ke ±3.000 = 560.
  assert.equal(semua.size, 3082);
  assert.equal(semua.size - 3000, 82);
  const baru = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata" && c.freqIndex !== undefined);
  assert.equal(baru.length, 224);
  const taught = [...baru].sort((a, b) => a.freqIndex - b.freqIndex)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.equal(new Set(taught).size, 1792);
  assert.deepEqual(taught, FREQ_BANK_WORDS.map((w) => w.en.toLowerCase()));
  const core = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const lama = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && c.freqIndex === undefined)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  // Diajarkan satu pintu: 1.086 -> 1.726 kata (r45).
  assert.equal(new Set([...core, ...lama, ...taught]).size, 3006);
  const exs = kataFrekuensiExercises(baru[0]);
  assert.equal(exs.length, 13);
  assert.equal(exs[0].tag, "vocab-story");
  assert.ok(exs[0].ajar.includes("hidup di dalam ceritanya")); // r77: gloss satu kali di panel
  assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0);
  assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8);
  assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2);
  assert.ok(exs.every((e) => e.mistakeEn && e.mistakeId));
  const { readFileSync } = await import("node:fs");
  const bankSrc = readFileSync(new URL("../src/BankKata.tsx", import.meta.url), "utf8");
  assert.ok(bankSrc.includes("Tema Kata Paling Sering"));
});

test("r36 video sesuai materi dan level A1-C1, ringan internet", async () => {
  const { VIDEO_TUTORIAL } = await import("../src/VideoTutorial.tsx");
  const { VIDEO_DETAIL_LOADERS } = await import("../src/video-thumbs.ts");
  const { TEACHER_CHECKPOINTS, lessonById } = await import("../src/curriculum.ts");
  assert.equal(VIDEO_TUTORIAL.length, 28);
  assert.equal(new Set(VIDEO_TUTORIAL.map((v) => v.id)).size, 28);
  const perLevel = {};
  for (const v of VIDEO_TUTORIAL) perLevel[v.level] = (perLevel[v.level] ?? 0) + 1;
  assert.deepEqual(perLevel, { A1: 10, A2: 4, B1: 4, B2: 5, C1: 5 });
  for (const v of VIDEO_TUTORIAL) {
    assert.ok(v.detik >= 120 && v.detik <= 720, v.id);
    assert.ok(v.kenapa.length > 20 && v.poin.length === 3 && v.latihan.length > 10, v.id);
    assert.equal(typeof VIDEO_DETAIL_LOADERS[v.id], "function", v.id);
  }
  // Detail (thumbnail + Rangkuman Qori) hanya lewat loader per video.
  const detail = await VIDEO_DETAIL_LOADERS["oeoQU26Lx0A"]();
  assert.ok(detail.thumb.startsWith("data:image/webp;base64,"));
  assert.ok(detail.thumb.length < 32000);
  assert.equal(detail.rangkuman.langkah.length, 4);
  const videoCp = TEACHER_CHECKPOINTS.filter((c) => c.kind === "video");
  assert.equal(videoCp.length, 15);
  const byId = new Map(VIDEO_TUTORIAL.map((v) => [v.id, v]));
  for (const cp of videoCp) {
    const lesson = lessonById(cp.atLessonId);
    assert.ok(lesson, cp.id);
    assert.equal(byId.get(cp.videoId)?.level, lesson.unit.cefr, cp.id);
    assert.ok(cp.minutes >= Math.ceil(byId.get(cp.videoId).detik / 60), cp.id);
  }
  const { readFileSync } = await import("node:fs");
  const vt = readFileSync(new URL("../src/VideoTutorial.tsx", import.meta.url), "utf8");
  const thumbs = readFileSync(new URL("../src/video-thumbs.ts", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const vite = readFileSync(new URL("../vite.config.ts", import.meta.url), "utf8");
  const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(vt.includes("IntersectionObserver") && vt.includes('rootMargin: "240px 0px"'));
  assert.ok(!thumbs.includes("data:image"));
  for (const src of [vt, app, index]) {
    assert.ok(!src.includes("i.ytimg.com"));
    assert.ok(!/rel="(preconnect|prefetch|preload)"[^>]*youtube/.test(src));
  }
  assert.ok(app.includes("initialLevel={nextLesson(state).unit.cefr}"));
  // r87: precache hanya shell+index, jadi video/detail/lazy lain
  // otomatis tidak diunduh di latar.
  assert.ok(vite.includes('name.startsWith("index-")'));
});

test("r37 rumus lengkap 81 dari 81 pelajaran inti", async () => {
  const { CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS } =
    await import("../src/curriculum.ts");
  const { RUMUS, rumusOf } = await import("../src/rumus.ts");
  const { lessonExercises, teacherTestExercises } =
    await import("../src/exercises.ts");
  assert.equal(RUMUS.length, 81);
  assert.equal(new Set(RUMUS.map((r) => r.lessonId)).size, 81);
  for (const lesson of CORE_PATH) {
    const r = rumusOf(lesson.id);
    assert.ok(r, lesson.id);
    assert.equal(r.contoh.length, 2, lesson.id);
    assert.equal(r.buat.length, 2, lesson.id);
    assert.ok(r.isian.soal.includes("___"), lesson.id);
    assert.ok(r.jebakan.length > 10, lesson.id);
    const exs = lessonExercises(lesson).filter((e) => e.tag === "rumus");
    // r79: komparatif u7l3 memakai rumus sekali agar sesi 8 soal.
    assert.equal(exs.length, lesson.id === "u7l3" ? 1 : 2, lesson.id);
    assert.ok(exs.every((e) => !e.options && e.recall && e.mistakeEn && e.mistakeId), lesson.id);
  }
  // Kolam rumus tiap ulangan/evaluasi seluas rentangnya (dulu
  // ulangan-1c kolamnya 0, ulangan-2c hanya 1).
  for (const cp of TEACHER_CHECKPOINTS.filter((c) => c.range)) {
    const [a, b] = cp.range;
    const kolam = RUMUS.filter((r) => {
      const i = CORE_PATH_IDS.indexOf(r.lessonId);
      return i >= a && i < b;
    }).length;
    assert.equal(kolam, b - a, cp.id);
    assert.equal(
      teacherTestExercises(cp).filter((e) => e.tag === "rumus").length,
      cp.kind === "evaluasi" ? 4 : 4, cp.id);
  }
  assert.ok(rumusOf("u4l1").pola.includes("verb 1"));
  assert.ok(rumusOf("u22l1").pola.includes("According to"));
});

test("r38 Reading Corner bacaan bertingkat A1-C1 satu pintu", async () => {
  const { READINGS, READING_LEVELS, READING_STATS, nextReading, readingWordCount } =
    await import("../src/reading.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.equal(READINGS.length, 21);
  assert.equal(READING_STATS.totalTexts, 21);
  assert.equal(READING_STATS.totalWords, 4065); // r103 Mr Haji/food stall
  assert.equal(READING_STATS.totalGloss, 145); // r103 gloss Mr = Pak
  // 4 teks per level, panjang naik tegas antar level.
  let prevMax = 0;
  for (const level of READING_LEVELS) {
    const texts = READINGS.filter((r) => r.level === level);
    assert.equal(texts.length, level === "C1" ? 5 : 4, level);
    const counts = texts.map(readingWordCount);
    assert.ok(Math.min(...counts) > prevMax, level);
    prevMax = Math.max(...counts);
    for (const r of texts) {
      assert.ok(r.gloss.length >= 5, r.id);
      assert.ok(r.questions.length >= 3, r.id);
      const body = r.paragraphs.join(" ").toLowerCase();
      for (const w of r.gloss) assert.ok(body.includes(w.en.toLowerCase().slice(0, 4)), `${r.id}:${w.en}`);
    }
  }
  // Satu pintu: bacaan berikutnya mengikuti progres, naik level bila tuntas.
  const first = nextReading([], "A1");
  assert.equal(first.level, "A1");
  const doneA1 = READINGS.filter((r) => r.level === "A1").map((r) => r.id);
  assert.equal(nextReading(doneA1, "A1").level, "A2");
  // Progres lama tanpa field readings tetap aman dinormalisasi.
  const old = g.normalizeState({ xp: 10 });
  assert.deepEqual(old.readings, {});
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./ReadingCorner")'));
  assert.ok(app.includes('id === "reading" || id === "daily-reading"'));
  assert.ok(app.includes('title: "Reading Corner"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r39 Writing Studio menulis bebas A1-C1 satu pintu", async () => {
  const { WRITING_TASKS, WRITING_LEVELS, WRITING_STATS, checkWriting, nextWriting } =
    await import("../src/writing.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.equal(WRITING_STATS.totalTasks, 31);
  assert.equal(WRITING_STATS.totalModelWords, 2932); // r103 food stall; r55 contoh w-a1-1 tiga baris
  assert.equal(WRITING_STATS.totalReviewPhrases, 93);
  assert.deepEqual([...WRITING_STATS.genres].sort(),
    ["cerita", "email", "esai", "kalimat", "paragraf", "pendapat", "pesan"]);
  for (const level of WRITING_LEVELS) {
    assert.equal(WRITING_TASKS.filter((t) => t.level === level).length, level === "C1" ? 7 : 6, level);
  }
  // Contoh lulus targetnya sendiri; satu-satunya masalah = ia contoh.
  for (const task of WRITING_TASKS) {
    const result = checkWriting(task, task.model);
    assert.deepEqual(result.issues.map((i) => i.id), ["copied-model"], task.id);
    assert.equal(result.canFinish, false, task.id);
  }
  // Cek aturan menangkap kesalahan khas, revisi menaikkan skor.
  const task = WRITING_TASKS[0];
  const before = checkWriting(task,
    "hello, my name is Budi. i am from Indonesia. I live in a village and he go to school. I am agree music is good.");
  const ids = before.issues.map((i) => i.id);
  assert.ok(ids.includes("am-agree") && ids.includes("he-go"));
  const after = checkWriting(task,
    "Hello, my name is Budi. I am from Indonesia. I live in a small village near the rice fields. I am a student and I learn English every day. I like football because it makes me strong and happy.");
  assert.ok(after.score > before.score && after.canFinish);
  // Satu pintu + progres aman.
  assert.equal(nextWriting([], "A1").id, "w-a1-1");
  const doneA1 = WRITING_TASKS.filter((t) => t.level === "A1").map((t) => t.id);
  assert.equal(nextWriting(doneA1, "A1").id, "w-a2-1");
  assert.deepEqual(g.normalizeState({ xp: 10 }).writings, {});
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./WritingStudio")'));
  assert.ok(app.includes('id === "writing" || id === "daily-writing"'));
  assert.ok(app.includes('title: "Writing Studio"'));
  assert.ok(app.includes('cp.kind === "writing"'));
  const api = readFileSync(new URL("../src/api.ts", import.meta.url), "utf8");
  assert.ok(api.includes("writingEvaluate"));
  const ai = readFileSync(new URL("../api/ai.js", import.meta.url), "utf8");
  assert.ok(ai.includes('body.kind === "writing"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r40+r43+r44+r45+r46+r48 kosakata dalam cerita: 320 cerita, 2.560 kata dipakai di kalimat, SRS jujur", async () => {
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const { TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords, textContainsWord } =
    await import("../src/exercises.ts");
  const kata = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata");
  assert.equal(kata.length, 320);
  assert.equal(Object.keys(VOCAB_STORIES).length, 320);
  const allWords = [];
  for (const cp of kata) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    assert.equal(story.sentences.length, 4, cp.id);
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8, cp.id);
    allWords.push(...words.map((w) => w.en.toLowerCase()));
    // Tiap kata target benar-benar hidup di kalimat ceritanya.
    const cerita = story.sentences.map(([en]) => en).join(" ");
    for (const w of words) {
      assert.ok(textContainsWord(cerita, w.en), `${cp.id}: ${w.en}`);
    }
    // Sesi 19 langkah: baca cerita, tirukan, tulis isian, ucapkan,
    // percakapan, susun kalimat — bukan daftar hafalan kata lepas.
    const ex = kataFrekuensiExercises(cp, story);
    assert.equal(ex.length, 13, cp.id);
    const tags = ex.map((e) => e.tag ?? "");
    assert.equal(tags.filter((x) => x === "vocab-write").length, 8, cp.id);
    for (const e of ex) assert.ok(e.answer, `${cp.id}: ${e.prompt}`);
  }
  assert.equal(new Set(allWords).size, 2557);
  // SRS r40: salah lalu benar tidak melompat interval; kata baru
  // diajarkan masuk ulangan sekarang tanpa dicatat benar.
  const item = { en: "friend", id: "teman", type: "vocab", lessonId: "" };
  const t0 = 1_700_000_000_000;
  let srs = g.recordSrsAnswer([], item, false, { now: t0 });
  srs = g.recordSrsAnswer(srs, item, true, { now: t0 + 60_000 });
  assert.equal(srs[0].box, 0);
  assert.ok(srs[0].due >= t0 + 60_000 + 8 * 3600_000 && srs[0].due < t0 + 60_000 + 24 * 3600_000);
  const taught = g.scheduleTaughtSrs([], item, t0);
  assert.ok(taught[0].due >= t0 + 8 * 3600000 && taught[0].due < t0 + 72 * 3600000);
  assert.equal(taught[0].correct, 0);
  // App memuat cerita lazy dan menyambungkan kata cerita ke progres.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(app.includes("Cerita & kata"));
  assert.ok(app.includes("onWordUsed"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r41 Listening Studio: 21 audio A1-C1, dengar tanpa teks, dikte, kata sulit SRS", async () => {
  const {
    LISTENINGS, LISTENING_LEVELS, LISTENING_STATS, checkDictation,
    listeningWordCount, nextListening,
  } = await import("../src/listening.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.equal(LISTENING_STATS.totalItems, 21);
  assert.equal(LISTENING_STATS.totalWords, 2083);
  assert.equal(LISTENING_STATS.totalGloss, 105);
  assert.deepEqual(LISTENING_STATS.perLevel.map((x) => x.avg),
    [36, 58, 89, 125, 171]);
  for (const level of LISTENING_LEVELS) {
    const items = LISTENINGS.filter((r) => r.level === level);
    assert.equal(items.length, level === "C1" ? 5 : 4, level);
    assert.equal(items.filter((r) => r.kind === "percakapan").length, level === "C1" ? 3 : 2, level);
    assert.equal(items.filter((r) => r.kind === "monolog").length, 2, level);
  }
  // Tiap audio lebih panjang dari semua audio level di bawahnya.
  const ranges = LISTENING_LEVELS.map((level) => {
    const counts = LISTENINGS.filter((r) => r.level === level)
      .map(listeningWordCount);
    return [Math.min(...counts), Math.max(...counts)];
  });
  assert.deepEqual(ranges, [[33, 39], [53, 61], [79, 96], [120, 134], [160, 177]]);
  for (const item of LISTENINGS) {
    const transcript = item.lines.map((l) => l.en).join(" ");
    assert.equal(item.gloss.length, 5, item.id);
    for (const gloss of item.gloss) {
      assert.ok(transcript.toLowerCase()
        .includes(gloss.en.toLowerCase().split(" ")[0]), `${item.id}: ${gloss.en}`);
    }
    assert.ok(transcript.toLowerCase().includes(
      item.dictation.toLowerCase().replace(/[.!?]$/, "")), item.id);
    for (const q of item.questions) {
      assert.equal(q.options.length, 4, item.id);
      assert.ok(q.options.includes(q.answer), item.id);
    }
  }
  // Dikte jujur per kata; bentuk singkat dan angka kata disamakan.
  const first = LISTENINGS[0];
  assert.equal(checkDictation(
    "i want two eggs and a banana please", first.dictation).score, 100);
  assert.equal(checkDictation("I want eggs banana", first.dictation).score, 50);
  assert.equal(nextListening([], "A1").id, "l-a1-1");
  assert.equal(nextListening(["l-a1-1", "l-a1-2", "l-a1-3", "l-a1-4"], "A1").id, "l-a2-1");
  // Progres lama aman; id rusak dibuang.
  const old = g.normalizeState({ xp: 500 });
  assert.equal(old.xp, 500);
  assert.deepEqual(old.listenings, {});
  const withListenings = g.normalizeState({
    listenings: {
      "l-a1-1": { best: 100, times: 1 },
      "jahat": { best: 100, times: 1 },
    },
  });
  assert.deepEqual(Object.keys(withListenings.listenings), ["l-a1-1"]);
  // Kata sulit diajarkan masuk ulangan sekarang tanpa dicatat benar;
  // yang belum tertangkap dicatat salah.
  let srs = [];
  for (const gloss of first.gloss) {
    srs = g.scheduleTaughtSrs(srs, { en: gloss.en, id: gloss.id, type: "vocab" });
  }
  assert.equal(srs.length, 5);
  assert.ok(srs.every((m) => m.due >= Date.now() + 8 * 3600000 - 5000 && m.due <= Date.now() + 72 * 3600000 + 5000 && m.correct === 0));
  srs = g.recordSrsAnswer(srs,
    { en: first.gloss[0].en, id: first.gloss[0].id, type: "vocab" }, false);
  assert.equal(srs[0].wrong, 1);
  // Satu pintu lazy di App; transkrip sesudah mencoba.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./ListeningStudio")'));
  assert.ok(app.includes("setListeningOpen({})"));
  assert.ok(app.includes("Dengar tanpa teks dulu"));
  const studio = readFileSync(
    new URL("../src/ListeningStudio.tsx", import.meta.url), "utf8");
  assert.ok(studio.includes("Transkrip masih tertutup"));
  assert.ok(studio.includes("Buka Transkrip & Kata Sulit"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r42 Translator Academy: 36 tugas 6 tahap, cek jujur, progres aman, satu pintu lazy", async () => {
  const {
    TRANSLATOR_TASKS, TRANSLATOR_STAGES, TRANSLATOR_STATS,
    checkTranslation, nextTranslator, translatorWordCount,
  } = await import("../src/translator.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.equal(TRANSLATOR_STATS.totalTasks, 36);
  assert.equal(TRANSLATOR_STATS.totalSourceWords, 936);
  assert.equal(TRANSLATOR_STATS.totalUnits, 185);
  assert.equal(TRANSLATOR_STATS.totalReviewPhrases, 72);
  assert.equal(TRANSLATOR_STATS.idEn, 18);
  assert.equal(TRANSLATOR_STATS.enId, 18);
  for (const stage of TRANSLATOR_STAGES) {
    const tasks = TRANSLATOR_TASKS.filter((x) => x.stage === stage.stage);
    assert.equal(tasks.length, 6, `tahap ${stage.stage}`);
    assert.equal(tasks.filter((x) => x.direction === "id-en").length, 3);
    assert.equal(tasks.filter((x) => x.direction === "en-id").length, 3);
  }
  // Semua acuan lolos ceknya sendiri skor penuh tanpa jebakan.
  for (const task of TRANSLATOR_TASKS) {
    const check = checkTranslation(task, task.reference);
    assert.equal(check.score, 100, task.id);
    assert.equal(check.issues.length, 0, task.id);
    assert.ok(translatorWordCount(task.source) > 0, task.id);
  }
  // Salinan sumber ditolak; teks kosong skor nol.
  const first = TRANSLATOR_TASKS[0];
  assert.ok(checkTranslation(first, first.source).score < 100);
  assert.equal(checkTranslation(first, "").score, 0);
  assert.equal(nextTranslator([], "A1").id, "t1-1");
  // Progres lama aman; id rusak dibuang, draf dibatasi.
  const old = g.normalizeState({ xp: 500 });
  assert.equal(old.xp, 500);
  assert.deepEqual(old.translations, {});
  const withTranslations = g.normalizeState({
    translations: {
      "t1-1": { best: 100, last: 100, times: 1, draft: "x".repeat(3000), lastAt: "2026-12-22" },
      "jahat": { best: 100, times: 1 },
    },
  });
  assert.deepEqual(Object.keys(withTranslations.translations), ["t1-1"]);
  assert.equal(withTranslations.translations["t1-1"].draft.length, 2600);
  // Satu pintu lazy di App + adapter AI website.
  const { readFileSync, existsSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./TranslatorStudio")'));
  assert.ok(app.includes("onOpenTranslator={openTranslator}"));
  assert.ok(app.includes("36 tugas menerjemahkan"));
  const speaking = readFileSync(
    new URL("../src/SpeakingStudio.tsx", import.meta.url), "utf8");
  assert.ok(speaking.includes("Buka Translator Academy bertingkat"));
  assert.ok(!speaking.includes('from "./Academy"'));
  assert.equal(existsSync(new URL("../src/Academy.tsx", import.meta.url)), false);
  const api = readFileSync(new URL("../src/api.ts", import.meta.url), "utf8");
  assert.ok(api.includes("translatorEvaluate"));
  assert.ok(api.includes('kind: "translator"'));
  const ai = readFileSync(new URL("../api/ai.js", import.meta.url), "utf8");
  assert.ok(ai.includes('body.kind === "translator"'));
  assert.ok(ai.includes("normalizeTranslatorEval"));
  const studio = readFileSync(
    new URL("../src/TranslatorStudio.tsx", import.meta.url), "utf8");
  assert.ok(!studio.includes("@hatch/space-sdk"));
  assert.ok(studio.includes("maxLength: 2600"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r43 gelombang kosakata: 48 sesi cerita baru tersebar, kata muncul lagi, lazy", async () => {
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const { CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS } =
    await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords, textContainsWord } =
    await import("../src/exercises.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const { FREQ_BANK_WORDS } = await import("../src/freqwords.ts");
  const baru = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? -1) >= 16 && c.freqIndex < 64)
    .sort((a, b) => a.freqIndex - b.freqIndex);
  assert.equal(baru.length, 48);
  // r62: empat checkpoint kebutuhan bicara maju, empat abstrak
  // mundur; tetap tersebar, tidak menumpuk.
  const idxBaru = baru.map((cp) => CORE_PATH_IDS.indexOf(cp.atLessonId));
  assert.ok(Math.min(...idxBaru) >= 5);
  assert.equal(Math.max(...idxBaru), 53);
  assert.equal(CORE_PATH.length, 81);
  // Kata checkpoint lama tidak bergeser satu pun (progres aman).
  const lama = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? 99) < 16)
    .sort((a, b) => a.freqIndex - b.freqIndex)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.deepEqual(lama, FREQ_BANK_WORDS.slice(0, 128).map((w) => w.en.toLowerCase()));
  for (const cp of baru) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8, cp.id);
    // Kalimat 1 memakai kata 1-2, kalimat 2 kata 3-4, dst.
    words.forEach((w) => {
      assert.ok(story.sentences.some(([en]) => textContainsWord(en, w.en)),
        `${cp.id}: ${w.en}`);
    });
    const exs = kataFrekuensiExercises(cp, story);
    assert.equal(exs.length, 13, cp.id);
    assert.equal(exs[0].tag, "vocab-story", cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2, cp.id);
    assert.ok(!exs.some((e) => e.type === "vocab" || e.type === "match"), cp.id);
  }
  // 384 kata gelombang ini muncul lagi terukur di materi lain.
  const { READINGS } = await import("../src/reading.ts");
  const { WRITING_TASKS } = await import("../src/writing.ts");
  const { LISTENINGS } = await import("../src/listening.ts");
  const gelombang = FREQ_BANK_WORDS.slice(128, 512).map((w) => w.en);
  assert.equal(gelombang.length, 384);
  const cov = (data) =>
    gelombang.filter((w) => textContainsWord(JSON.stringify(data), w)).length;
  // Sejak r44 bentuk ganda/tidak beraturan ikut terhitung: 165/124/115.
  assert.equal(cov(READINGS), 166);
  assert.equal(cov(WRITING_TASKS), 127); // r55: w-a1-1 hanya materi Unit 1
  assert.equal(cov(LISTENINGS), 119);
  // Cerita tetap lazy: tidak masuk bundel awal.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(!app.includes('from "./vocabstories"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r44 gelombang B1: 40 sesi cerita tersebar, kata muncul lagi, bentuk kata, lazy", async () => {
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const { ALL_LESSONS, CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS } =
    await import("../src/curriculum.ts");
  const {
    kataFrekuensiExercises, kataFrekuensiWords, textContainsWord,
    blankWordInSentence, wordFormInSentence,
  } = await import("../src/exercises.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const { ALL_BANK_WORDS: BANK_WORDS, FREQ_BANK_WORDS, FREQ_THEME_ID, bankWordsAll: bankWords } =
    await import("../src/freqwords.ts");
  const { pronounceGuide } = await import("../src/pronounce.ts");
  // Sebelum-sesudah gelombang B1: unik 1.800 -> 2.120, diajarkan 1.086 -> 1.406;
  // angka di bawah sesudah gelombang B2 r45.
  const pelajaran = new Set(ALL_LESSONS.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const semua = new Set([...pelajaran, ...BANK_WORDS.map((w) => w.en.toLowerCase())]);
  assert.equal(semua.size, 3082);
  assert.equal(semua.size - 3000, 82);
  const core = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const kataSemua = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.equal(new Set([...core, ...kataSemua]).size, 3006);
  // Gelombang B1: 320 kata baru, tidak dobel, 177 kata kerja verb 2/3.
  const b1 = FREQ_BANK_WORDS.slice(512, 832);
  assert.equal(b1.length, 320);
  assert.equal(bankWords("B1", FREQ_THEME_ID).length, 320);
  assert.equal(b1.filter((w) => w.v2).length, 177);
  const lamaSet = new Set([
    ...pelajaran,
    ...BANK_WORDS.filter((w) => !(w.themeId === FREQ_THEME_ID && w.level === "B1"))
      .map((w) => w.en.toLowerCase()),
  ]);
  for (const w of b1) {
    assert.ok(!lamaSet.has(w.en.toLowerCase()), w.en);
    assert.ok(w.id.length > 0 && w.exampleId.length > 8, w.en);
    assert.ok(w.example.toLowerCase().includes(w.en.toLowerCase()), w.en);
    assert.ok(pronounceGuide(w.en).length > 0, w.en);
    if (w.v2) assert.ok(w.v3, w.en);
  }
  // 40 sesi baru tersebar satu per pelajaran inti 40..79.
  const baru = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? -1) >= 64 && c.freqIndex < 104)
    .sort((a, b) => a.freqIndex - b.freqIndex);
  assert.equal(baru.length, 40);
  assert.deepEqual(
    baru.map((cp) => CORE_PATH_IDS.indexOf(cp.atLessonId)),
    Array.from({ length: 40 }, (_, i) => i + 40));
  assert.equal(CORE_PATH.length, 81);
  // Kata checkpoint lama tidak bergeser satu pun (progres aman).
  const lama = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? 999) < 64)
    .sort((a, b) => a.freqIndex - b.freqIndex)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.deepEqual(lama, FREQ_BANK_WORDS.slice(0, 512).map((w) => w.en.toLowerCase()));
  for (const cp of baru) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8, cp.id);
    assert.ok(words.every((w) => w.level === "B1"), cp.id);
    words.forEach((w) => {
      assert.ok(story.sentences.some(([en]) => textContainsWord(en, w.en)),
        `${cp.id}: ${w.en}`);
    });
    const exs = kataFrekuensiExercises(cp, story);
    assert.equal(exs.length, 13, cp.id);
    assert.equal(exs[0].tag, "vocab-story", cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2, cp.id);
    assert.ok(!exs.some((e) => e.type === "vocab" || e.type === "match"), cp.id);
    for (const e of exs.filter((x) => x.tag === "vocab-write")) {
      assert.ok(e.prompt.includes("____"), cp.id);
      assert.equal(e.options, undefined, cp.id);
    }
  }
  // 320 kata B1 muncul lagi terukur di materi lain + mekanisme fokus.
  const { READINGS, nextReading } = await import("../src/reading.ts");
  const { WRITING_TASKS, nextWriting, writingUsesFocusWord } =
    await import("../src/writing.ts");
  const { LISTENINGS, nextListening, listeningFocusWords } =
    await import("../src/listening.ts");
  const gelombang = b1.map((w) => w.en);
  const cov = (data) =>
    gelombang.filter((w) => textContainsWord(JSON.stringify(data), w)).length;
  assert.equal(cov(READINGS), 80);
  assert.equal(cov(WRITING_TASKS), 48);
  assert.equal(cov(LISTENINGS), 59);
  assert.equal(nextReading(["r-b1-1"], "B1", ["fetch"]).id, "r-b1-2");
  assert.equal(nextWriting([], "B1", ["replace"]).id, "w-b1-2");
  const audio = nextListening([], "B1", ["prepare"]);
  assert.deepEqual(listeningFocusWords(audio, ["prepare"]), ["prepare"]);
  assert.ok(writingUsesFocusWord("He admitted his mistake.", "admit"));
  assert.ok(writingUsesFocusWord("She stole my time.", "steal"));
  assert.ok(!writingUsesFocusWord("The catalogue is here.", "cat"));
  // Bentuk kata ganda/tidak beraturan dikenali dan bisa dikosongkan.
  assert.ok(textContainsWord("He admitted it was hard.", "admit"));
  assert.equal(blankWordInSentence("He admitted it was hard.", "admit"),
    "He ____ it was hard.");
  assert.equal(wordFormInSentence("He admitted it was hard.", "admit"), "admitted");
  assert.ok(textContainsWord("He stuck to his plan.", "stick"));
  assert.ok(!textContainsWord("The catalogue is here.", "cat"));
  // Cerita tetap lazy: tidak masuk bundel awal.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(!app.includes('from "./vocabstories"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r45 gelombang B2: 40 sesi cerita tersebar, pengukuran, kata muncul lagi, lazy", async () => {
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const { ALL_LESSONS, CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS } =
    await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords, textContainsWord } =
    await import("../src/exercises.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const { ALL_BANK_WORDS: BANK_WORDS, FREQ_BANK_WORDS, FREQ_THEME_ID, bankWordsAll: bankWords } =
    await import("../src/freqwords.ts");
  const { pronounceGuide } = await import("../src/pronounce.ts");
  // Sebelum-sesudah: unik 2.120 -> 2.440 (sisa 560), diajarkan satu
  // pintu 1.406 (46,9%) -> 1.726 (57,5% dari ±3.000, sisa 1.274).
  const pelajaran = new Set(ALL_LESSONS.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const semua = new Set([...pelajaran, ...BANK_WORDS.map((w) => w.en.toLowerCase())]);
  assert.equal(semua.size, 3082);
  assert.equal(semua.size - 3000, 82);
  const core = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const kataSemua = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.equal(new Set([...core, ...kataSemua]).size, 3006);
  assert.equal(3000 - 1726, 1274);
  // Gelombang B2: 320 kata baru, tidak dobel, 149 kata kerja verb 2/3.
  const b2 = FREQ_BANK_WORDS.slice(832, 1152);
  assert.equal(b2.length, 320);
  assert.equal(bankWords("B2", FREQ_THEME_ID).length, 320);
  assert.equal(b2.filter((w) => w.v2).length, 149);
  const lamaSet = new Set([
    ...pelajaran,
    ...BANK_WORDS.filter((w) => !(w.themeId === FREQ_THEME_ID && w.level === "B2"))
      .map((w) => w.en.toLowerCase()),
  ]);
  for (const w of b2) {
    assert.ok(!lamaSet.has(w.en.toLowerCase()), w.en);
    assert.ok(w.id.length > 0 && w.exampleId.length > 8, w.en);
    assert.ok(w.example.toLowerCase().includes(w.en.toLowerCase()), w.en);
    assert.ok(pronounceGuide(w.en).length > 0, w.en);
    if (w.v2) assert.ok(w.v3, w.en);
  }
  // 40 sesi baru tersebar satu per pelajaran inti 41..80.
  const baru = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? -1) >= 104 && c.freqIndex < 144)
    .sort((a, b) => a.freqIndex - b.freqIndex);
  assert.equal(baru.length, 40);
  assert.deepEqual(
    baru.map((cp) => CORE_PATH_IDS.indexOf(cp.atLessonId)),
    Array.from({ length: 40 }, (_, i) => i + 41));
  assert.equal(CORE_PATH.length, 81);
  // Kata checkpoint lama tidak bergeser satu pun (progres aman).
  const lama = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? 9999) < 104)
    .sort((a, b) => a.freqIndex - b.freqIndex)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.deepEqual(lama, FREQ_BANK_WORDS.slice(0, 832).map((w) => w.en.toLowerCase()));
  for (const cp of baru) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8, cp.id);
    assert.ok(words.every((w) => w.level === "B2"), cp.id);
    words.forEach((w) => {
      assert.ok(story.sentences.some(([en]) => textContainsWord(en, w.en)),
        `${cp.id}: ${w.en}`);
    });
    const exs = kataFrekuensiExercises(cp, story);
    assert.equal(exs.length, 13, cp.id);
    assert.equal(exs[0].tag, "vocab-story", cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-conversation").length, 1, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-writing").length, 1, cp.id);
    assert.ok(!exs.some((e) => e.type === "vocab" || e.type === "match"), cp.id);
    for (const e of exs.filter((x) => x.tag === "vocab-write")) {
      assert.ok(e.prompt.includes("____"), cp.id);
      assert.equal(e.options, undefined, cp.id);
    }
  }
  // 320 kata B2 muncul lagi terukur: reading 49, writing 33,
  // listening 30; kata fokus SRS diprioritaskan di ketiga studio.
  const { READINGS, nextReading } = await import("../src/reading.ts");
  const { WRITING_TASKS, nextWriting } = await import("../src/writing.ts");
  const { LISTENINGS, nextListening, listeningFocusWords } =
    await import("../src/listening.ts");
  const gelombang = b2.map((w) => w.en);
  const cov = (data) =>
    gelombang.filter((w) => textContainsWord(JSON.stringify(data), w)).length;
  assert.equal(cov(READINGS), 51);
  assert.equal(cov(WRITING_TASKS), 33);
  assert.equal(cov(LISTENINGS), 31);
  assert.equal(nextReading(["r-b2-1"], "B2", ["parliament"]).id, "r-b2-2");
  assert.equal(nextWriting([], "B2", ["policy"]).id, "w-b2-5");
  const audio = nextListening([], "B2", ["business"]);
  assert.equal(audio.id, "l-b2-4");
  assert.deepEqual(listeningFocusWords(audio, ["business"]), ["business"]);
  // Pengukuran terlihat di dashboard Profil + cerita tetap lazy.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("taughtWordTotal()"));
  assert.ok(app.includes("Materi kata di jalur kursus"));
  assert.ok(app.includes("kata diajarkan di jalur"));
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(!app.includes('from "./vocabstories"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r46 gelombang C1: 40 sesi cerita tersebar, pengukuran 68,2%, kata muncul lagi, lazy", async () => {
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const { ALL_LESSONS, CORE_PATH, CORE_PATH_IDS, TEACHER_CHECKPOINTS } =
    await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords, textContainsWord } =
    await import("../src/exercises.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const { ALL_BANK_WORDS: BANK_WORDS, FREQ_BANK_WORDS, FREQ_THEME_ID, bankWordsAll: bankWords } =
    await import("../src/freqwords.ts");
  const { pronounceGuide } = await import("../src/pronounce.ts");
  // Sebelum-sesudah: unik 2.440 -> 2.760 (sisa 240), diajarkan satu
  // pintu 1.726 (57,5%) -> 2.046 (68,2% dari ±3.000, sisa 954).
  const pelajaran = new Set(ALL_LESSONS.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const semua = new Set([...pelajaran, ...BANK_WORDS.map((w) => w.en.toLowerCase())]);
  assert.equal(semua.size, 3082);
  assert.equal(semua.size - 3000, 82);
  const core = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const kataSemua = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.equal(new Set([...core, ...kataSemua]).size, 3006);
  assert.equal(3000 - 2046, 954);
  assert.equal(Math.round((2046 / 3000) * 1000) / 10, 68.2);
  // Gelombang C1: 320 kata baru, tidak dobel, 159 kata kerja verb 2/3.
  const c1 = FREQ_BANK_WORDS.slice(1152, 1472);
  assert.equal(c1.length, 320);
  assert.equal(bankWords("C1", FREQ_THEME_ID).length, 640);
  assert.equal(c1.filter((w) => w.v2).length, 159);
  const lamaSet = new Set([
    ...pelajaran,
    ...BANK_WORDS.filter((w) => !(w.themeId === FREQ_THEME_ID && w.level === "C1"))
      .map((w) => w.en.toLowerCase()),
  ]);
  for (const w of c1) {
    assert.ok(!lamaSet.has(w.en.toLowerCase()), w.en);
    assert.ok(w.id.length > 0 && w.exampleId.length > 8, w.en);
    assert.ok(w.example.toLowerCase().includes(w.en.toLowerCase()), w.en);
    assert.ok(pronounceGuide(w.en).length > 0, w.en);
    if (w.v2) assert.ok(w.v3, w.en);
  }
  // 40 sesi baru tersebar satu per pelajaran inti 41..80.
  const baru = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? -1) >= 144 && c.freqIndex < 184)
    .sort((a, b) => a.freqIndex - b.freqIndex);
  assert.equal(baru.length, 40);
  assert.deepEqual(
    baru.map((cp) => CORE_PATH_IDS.indexOf(cp.atLessonId)),
    Array.from({ length: 40 }, (_, i) => i + 41));
  assert.equal(CORE_PATH.length, 81);
  // Kata checkpoint lama tidak bergeser satu pun (progres aman).
  const lama = TEACHER_CHECKPOINTS
    .filter((c) => c.kind === "kata" && (c.freqIndex ?? 9999) < 144)
    .sort((a, b) => a.freqIndex - b.freqIndex)
    .flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.deepEqual(lama, FREQ_BANK_WORDS.slice(0, 1152).map((w) => w.en.toLowerCase()));
  for (const cp of baru) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    const words = kataFrekuensiWords(cp);
    assert.equal(words.length, 8, cp.id);
    assert.ok(words.every((w) => w.level === "C1"), cp.id);
    words.forEach((w) => {
      assert.ok(story.sentences.some(([en]) => textContainsWord(en, w.en)),
        `${cp.id}: ${w.en}`);
    });
    const exs = kataFrekuensiExercises(cp, story);
    assert.equal(exs.length, 13, cp.id);
    assert.equal(exs[0].tag, "vocab-story", cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-conversation").length, 1, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-writing").length, 1, cp.id);
    assert.ok(!exs.some((e) => e.type === "vocab" || e.type === "match"), cp.id);
    for (const e of exs.filter((x) => x.tag === "vocab-write")) {
      assert.ok(e.prompt.includes("____"), cp.id);
      assert.equal(e.options, undefined, cp.id);
    }
  }
  // 320 kata C1 muncul lagi terukur: reading 38, writing 20,
  // listening 17; kata fokus SRS diprioritaskan di ketiga studio.
  const { READINGS, nextReading } = await import("../src/reading.ts");
  const { WRITING_TASKS, nextWriting } = await import("../src/writing.ts");
  const { LISTENINGS, nextListening, listeningFocusWords } =
    await import("../src/listening.ts");
  const gelombang = c1.map((w) => w.en);
  const cov = (data) =>
    gelombang.filter((w) => textContainsWord(JSON.stringify(data), w)).length;
  assert.equal(cov(READINGS), 43);
  assert.equal(cov(WRITING_TASKS), 22);
  assert.equal(cov(LISTENINGS), 20);
  assert.equal(nextReading([], "C1", ["capacity"]).id, "r-c1-1");
  assert.equal(nextWriting([], "C1", ["label"]).id, "w-c1-1");
  const audio = nextListening([], "C1", ["technique"]);
  assert.equal(audio.id, "l-c1-3");
  assert.deepEqual(listeningFocusWords(audio, ["technique"]), ["technique"]);
  // Pengukuran terlihat di dashboard Profil + cerita tetap lazy.
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("taughtWordTotal()"));
  assert.ok(app.includes("Materi kata di jalur kursus"));
  assert.ok(app.includes("kata diajarkan di jalur"));
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(!app.includes('from "./vocabstories"'));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r47 Perpustakaan terlihat semua (arah Peta Kursus dibalik r49)", async () => {
  const { isUnlocked, APP_VERSION } = await import("../src/game.ts");
  assert.equal(UNITS.length, 119);
  assert.equal(ALL_LESSONS.length, 357);
  const order = ["A1", "A2", "B1", "B2", "C1"];
  const ranks = UNITS.map((u) => order.indexOf(u.cefr));
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  for (const unit of UNITS) {
    assert.ok(ALL_LESSONS.filter((l) => l.unit.id === unit.id).length > 0, unit.id);
  }
  const fresh = defaultState();
  assert.equal(isUnlocked(fresh, ALL_LESSONS[0].index), true);
  assert.equal(isUnlocked(fresh, ALL_LESSONS[ALL_LESSONS.length - 1].index), false);
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  // Bug r46: peta bawah-ke-atas + placeholder garis putus-putus kosong.
  assert.ok(!app.includes("unitsTopDown"));
  assert.ok(!app.includes("data-placeholder-idx"));
  assert.ok(!app.includes("lessonsTopDown"));
  assert.ok(app.includes("LIBRARY_LEVELS"));
  assert.ok(app.includes("Tingkatan {cefr}"));
  assert.ok(app.includes("Menampilkan {visibleUnits.length} dari {UNITS.length} unit"));
  assert.ok(app.includes("Cari unit Perpustakaan"));
  assert.ok(!app.includes("eq-cv-unit"));
  assert.ok(app.includes("Puncak di paling bawah"));
  assert.ok(app.includes("dari atas"));
  // Arah Peta Kursus dibalik r49 atas pilihan pengguna.
  assert.ok(app.includes("Naik dari bawah ke atas"));
  assert.ok(app.includes("stageDone"));
  assert.ok(app.includes("h-[54px] w-[54px]")); // r92 simpul 54px
  assert.ok(app.includes("MAP_START = 76")); // r91 Titik mulai 76px
  const theme = readFileSync(new URL("../src/theme.css", import.meta.url), "utf8");
  assert.ok(theme.includes(".eq-cv-unit"));
  assert.equal(APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r48 gelombang penutup: 3.003 kata tuntas diajarkan satu pintu", async () => {
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { kataFrekuensiExercises, kataFrekuensiWords, textContainsWord } =
    await import("../src/exercises.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const kata = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata");
  assert.equal(kata.length, 320);
  const core = new Set(CORE_PATH.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  const diajarkan = new Set([...core,
    ...kata.flatMap((cp) => kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()))]);
  // Sebelum r48: 2.046 (68,2%). Sesudah: 3.003 (100,1%), sisa 0.
  assert.equal(diajarkan.size, 3006);
  assert.equal(Math.round((3006 / 3000) * 1000) / 10, 100.2);
  const baru = kata.slice(200);
  assert.equal(baru.length, 120);
  assert.equal(baru.filter((cp) => cp.freqIndex === undefined).length, 80);
  assert.equal(baru.filter((cp) => cp.freqIndex !== undefined).length, 40);
  const kataBaru = baru.flatMap((cp) =>
    kataFrekuensiWords(cp).map((w) => w.en.toLowerCase()));
  assert.equal(kataBaru.length, 960);
  assert.equal(new Set(kataBaru).size, 957);
  for (const cp of baru) {
    const story = VOCAB_STORIES[cp.id];
    assert.ok(story, cp.id);
    const words = kataFrekuensiWords(cp);
    words.forEach((w) => {
      assert.ok(story.sentences.some(([en]) => textContainsWord(en, w.en)),
        `${cp.id}: ${w.en}`);
    });
    const exs = kataFrekuensiExercises(cp, story);
    assert.equal(exs.length, 13, cp.id);
    assert.equal(exs[0].tag, "vocab-story", cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-shadow").length, 0, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-write").length, 8, cp.id);
    assert.equal(exs.filter((e) => e.tag === "vocab-speak").length, 2, cp.id);
    assert.ok(!exs.some((e) => e.type === "vocab" || e.type === "match"), cp.id);
  }
  const { READINGS, nextReading } = await import("../src/reading.ts");
  const { WRITING_TASKS, nextWriting } = await import("../src/writing.ts");
  const { LISTENINGS, nextListening } = await import("../src/listening.ts");
  const unik = [...new Set(kataBaru)];
  const cov = (data) => unik.filter(
    (w) => textContainsWord(JSON.stringify(data), w)).length;
  assert.equal(cov(READINGS), 153); // r103 food stall
  assert.equal(cov(WRITING_TASKS), 103); // r103 food stall; r55 w-a1-1 hanya materi Unit 1
  assert.equal(cov(LISTENINGS), 116);
  assert.equal(nextReading([], "C1", ["take into account"]).id, "r-c1-5");
  assert.equal(nextWriting([], "C1", ["take into account"]).id, "w-c1-7");
  assert.equal(nextListening([], "C1", ["take into account"]).id, "l-c1-5");
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('import("./vocabstories")'));
  assert.ok(app.includes("kata diajarkan di jalur"));
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r49 Peta Kursus dari bawah ke atas naik tingkatan, seru & pas HP", async () => {
  const { courseSequence, currentCourseNodeId, isCourseNodeLocked, nextTeacherStep, APP_VERSION } =
    await import("../src/game.ts");
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const seq = courseSequence();
  assert.equal(seq.length, 455);
  assert.equal(seq[0].id, CORE_PATH[0].id);
  assert.equal(seq[seq.length - 1].id, "evaluasi-5");
  const state = normalizeState({
    levelChecked: true,
    completed: Object.fromEntries(CORE_PATH.slice(0, 10).map(
      (l) => [l.id, { stars: 3, best: 100, times: 1 }])),
    teacherDone: TEACHER_CHECKPOINTS
      .filter((c) => CORE_PATH.findIndex((l) => l.id === c.atLessonId) < 10)
      .map((c) => c.id),
  });
  const at = seq.findIndex((n) => n.id === currentCourseNodeId(state, nextTeacherStep(state)));
  assert.ok(at > 0);
  assert.equal(isCourseNodeLocked(state, seq[at - 1]), false);
  assert.equal(isCourseNodeLocked(state, seq.find((n) => n.coreIndex > 10)), true);
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Naik dari bawah ke atas"));
  assert.ok(app.includes("Yang selesai di bawahmu, tujuan di atas"));
  assert.ok(!app.includes("Mulai dari atas, turun satu-satu"));
  assert.ok(app.includes("[...stages].reverse()"));
  assert.ok(app.includes("[...nodes].reverse()"));
  assert.ok(!app.includes("data-placeholder-idx"));
  assert.ok(app.includes("Puncak · Tahap 6 Translator"));
  assert.ok(app.includes("Titik mulai"));
  assert.ok(app.includes("Kamu di tahap ini")); // r91 banner tahap ringkas
  assert.ok(app.includes("useLayoutEffect"));
  assert.ok(app.includes('pos.done === 0 && step.kind === "lesson" ? "Mulai" : "Lanjut"'));
  assert.ok(app.includes("Ke posisi saya di Peta Kursus"));
  assert.ok(app.includes('data-library-scroll="true"'));
  assert.ok(app.includes("h-[92px]")); // r91 banner tahap 92px
  assert.ok(app.includes("h-[54px] w-[54px]")); // r92 simpul 54px
  assert.ok(app.includes("h-[62px] w-[62px]")); // r92 simpul saat ini 62px
  assert.ok(app.includes("translateX(${geser}px)"));
  assert.ok(app.includes("sudah selesai. Ketuk untuk mengulang"));
  assert.ok(app.includes("masih terkunci di atas"));
  assert.ok(!app.toLowerCase().includes("leaderboard"));
  assert.equal(APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r51: Ujian Tahap gerbang ganti tahap, ajar dulu, layar ringkas", async () => {
  const g = await import("../src/game.ts");
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { teacherTestExercises } = await import("../src/exercises.ts");
  const { readFileSync } = await import("node:fs");
  const selesai = (n) => Object.fromEntries(
    CORE_PATH.slice(0, n).map((l) => [l.id, { stars: 3, best: 100, times: 1 }]));
  const nonUjian = TEACHER_CHECKPOINTS.filter((c) => !c.range).map((c) => c.id);
  const s = normalizeState({
    levelChecked: true,
    teacherDone: [...nonUjian, "ulangan-1a", "ulangan-1b", "ulangan-1c"],
    completed: selesai(20),
  });
  assert.equal(g.pendingStageExam(s)?.id, "evaluasi-1");
  assert.equal(g.nextTeacherStep(s).kind, "evaluasi");
  const seq = g.courseSequence();
  assert.equal(g.isCourseNodeLocked(s, seq.find((n) => n.id === "evaluasi-1")), false);
  assert.equal(g.isCourseNodeLocked(s, seq.find((n) => n.id === CORE_PATH[20].id)), true);
  assert.equal(g.isUnlocked(s, CORE_PATH[20].index), false);
  const gagal = g.recordExamResult(s, "evaluasi-1", 50);
  assert.equal(g.pendingStageExam(gagal)?.id, "evaluasi-1");
  const lulus = g.recordExamResult(s, "evaluasi-1", 85);
  assert.equal(g.pendingStageExam(lulus), null);
  assert.equal(g.isUnlocked(lulus, CORE_PATH[20].index), true);
  // Progres lama yang sudah lewat gerbang tidak ditagih mundur.
  const lama = normalizeState({
    levelChecked: true,
    teacherDone: [...nonUjian, "evaluasi-1"],
    completed: selesai(25),
    exams: { "evaluasi-1": { best: 50, last: 50, attempts: 1, passed: false, lastAt: "2026-12-22" } },
  });
  assert.equal(g.pendingStageExam(lama), null);
  // Isi ujian: 14 soal semua kemampuan, hanya materi tahap itu.
  for (const cp of TEACHER_CHECKPOINTS.filter((c) => c.kind === "evaluasi")) {
    const exs = teacherTestExercises(cp);
    assert.equal(exs.length, 14, cp.id);
    const jenis = {};
    for (const e of exs) {
      jenis[e.type] = (jenis[e.type] ?? 0) + 1;
      const i = CORE_PATH.findIndex((l) => l.id === e.lessonId);
      assert.ok(i >= cp.range[0] && i < cp.range[1], `${cp.id}: ${e.lessonId}`);
      if (e.options) assert.ok(e.options.includes(e.answer), cp.id);
    }
    assert.deepEqual(jenis, { typing: 8, listening: 2, reading: 2, speaking: 2 }, cp.id);
  }
  // Pertemuan pertama diajarkan dulu, tanpa label dari ingatan.
  for (const lesson of CORE_PATH) {
    const exs = lessonExercises(lesson, "-r51");
    if (lesson.unit.id === "u1") {
      // r54: Unit 1 mulai dengar-pilih arti, bicara terakhir.
      assert.equal(exs[0].type, "listening", lesson.id);
      assert.equal(exs[0].langkah, 1, lesson.id);
    } else {
      assert.equal(exs[0].tag, "vocab-shadow", lesson.id);
      assert.equal(exs[1].type, "listening", lesson.id);
    }
    assert.ok(!exs.some((e) => e.instruction.startsWith("Dari ingatan")), lesson.id);
    assert.ok(!exs.some((e) => (e.ajar ?? "").includes("Belum ingat")), lesson.id);
  }
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("scrollRef.current.scrollTop = 0"));
  assert.ok(runner.includes("Kembali ke soal"));
  assert.ok(runner.includes("Pelajari dulu"));
  assert.ok(runner.includes("Lihat contoh lagi"));
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Gerbang ganti tahap"));
  assert.ok(app.includes("Ulasan terarah dari Qori"));
  assert.ok(app.includes("Coba Ujian Lagi"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
});

test("r52: pelajari dulu hanya materi baru, soal lain bar petunjuk", async () => {
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { ajarTampilTerbuka, kataFrekuensiExercises, ringkasAjar } =
    await import("../src/exercises.ts");
  const { readFileSync } = await import("node:fs");
  for (const lesson of [CORE_PATH[0], CORE_PATH[1], CORE_PATH[20]]) {
    const exs = lessonExercises(lesson, "-r52");
    const terbuka = exs.filter((e, i) => ajarTampilTerbuka(e, exs.slice(0, i)));
    assert.ok(terbuka.length >= 1 && terbuka.length <= 3, lesson.id);
    assert.ok(terbuka.every((e) => !e.recall), lesson.id);
    assert.equal(ajarTampilTerbuka(exs[0], []), false, lesson.id);
    for (const e of exs) assert.ok(ringkasAjar(e.ajar ?? "").length <= 150, lesson.id);
  }
  const cp = TEACHER_CHECKPOINTS.find((c) => c.id.startsWith("kata-"));
  const cerita = kataFrekuensiExercises(cp);
  assert.equal(cerita.length, 13);
  assert.equal(
    cerita.filter((e, i) => ajarTampilTerbuka(e, cerita.slice(0, i))).length, 1);
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("Petunjuk soal ini"));
  assert.ok(runner.includes("Petunjuk rumusnya"));
  assert.ok(!runner.includes("line-clamp-3"));
  assert.ok(!runner.includes("Jujur saja: soal ini belum dihitung bisa sendiri"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r53: audit Pelajaran 1 + tahap 1 spesifikasi Unit 1", async () => {
  const { vocabContextFor } = await import("../src/exercises.ts");
  const { readFileSync } = await import("node:fs");
  const [l1, l2, l3] = ["u1l1", "u1l2", "u1l3"]
    .map((id) => ALL_LESSONS.find((l) => l.id === id));
  assert.deepEqual(l1.vocab.map((w) => w.en),
    ["hello", "hi", "name", "friend", "please", "thank you", "goodbye"]);
  assert.equal(l1.vocab.find((w) => w.en === "friend")?.example, "Hello, my friend.");
  assert.ok(l1.explain.includes("Hello, my friend"));
  assert.ok(l1.dialogue?.lineId?.includes("Siapa namamu?"));
  assert.ok(!l1.grammar.options.includes("Me"));
  for (const w of l1.vocab) {
    assert.ok(!(vocabContextFor(l1, w)?.example ?? "").includes("sits next to me"));
  }
  assert.ok(l2.vocab.map((w) => w.en).includes("today"));
  assert.ok(l2.explain.includes("they = mereka"));
  assert.ok(l3.explain.includes("a small village"));
  assert.ok(!l3.reading?.text.includes("river"));
  for (const lesson of [l1, l2, l3]) {
    for (let seed = 0; seed < 30; seed++) {
      const soal = lessonExercises(lesson, `-${seed * 31}`);
      const teks = JSON.stringify(soal).toLowerCase();
      for (const asing of ["student", "sits next", "tomorrow", "school", "river", "sea"]) {
        assert.ok(!teks.includes(asing), `${lesson.id}: ${asing}`);
      }
      const ucap = soal.filter((e) => e.type === "speaking")
        .map((e) => `${e.prompt}|${e.answer}`);
      assert.equal(new Set(ucap).size, ucap.length, lesson.id);
      for (const e of soal) {
        assert.ok(e.instruction.length > 3 && (e.ajar ?? "").length > 10 && e.answer.length > 0, lesson.id);
        if (!e.options) continue;
        const bersih = e.options.map((o) =>
          o.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim());
        assert.equal(new Set(bersih).size, bersih.length, lesson.id);
      }
    }
  }
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Yang dilewati belum dinilai, bukan dikuasai"));
  assert.ok(!app.includes("benar · {info.wrong} salah"));
  assert.ok(app.includes("!records.some((r) => r.skipped && !r.retry)"));
  assert.ok(app.includes("konteksMentah.filter"));
  assert.ok(app.includes("lesson.dialogue.lineId"));
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("kosong dibaca blank"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r54 tahap 2 spesifikasi Unit 1: urutan soal 1-10", async () => {
  const { openAnswerMatches, typingAnswerMatches } =
    await import("../src/exercises.ts");
  const { readFileSync } = await import("node:fs");
  const unit1 = ["u1l1", "u1l2", "u1l3"]
    .map((id) => ALL_LESSONS.find((l) => l.id === id));
  for (const lesson of unit1) {
    for (let seed = 0; seed < 60; seed++) {
      const soal = lessonExercises(lesson, `-${seed * 104729}`);
      const langkah = soal.map((e) => e.langkah ?? 0);
      assert.deepEqual(new Set(langkah), new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), lesson.id);
      assert.deepEqual([...langkah].sort((a, b) => a - b), langkah, lesson.id);
      const per = (n) => soal.filter((e) => e.langkah === n);
      assert.equal(per(1)[0].type, "listening", lesson.id);
      assert.ok(per(2).every((e) => e.type === "grammar"), lesson.id);
      assert.equal(per(3)[0].type, "conversation", lesson.id);
      assert.equal(per(4)[0].type, "builder", lesson.id);
      assert.ok(per(5).every((e) => e.type === "typing"
        && /Ketik (satu|dua|\d+) kata yang hilang/.test(e.instruction)), lesson.id);
      assert.equal(per(6)[0].type, "typing", lesson.id);
      assert.equal(per(7)[0].type, "reading", lesson.id);
      assert.equal(per(8)[0].type, "listening", lesson.id);
      assert.equal(per(8)[0].prompt, "", lesson.id);
      assert.equal(per(9)[0].type, "speaking", lesson.id);
      assert.equal(per(10)[0].type, "speaking", lesson.id);
      assert.ok(!soal.slice(0, -2).some((e) => e.type === "speaking"), lesson.id);
      // Langkah 2: ajaran tidak berisi jawaban.
      for (const e of per(2)) {
        const ajar = (e.ajar ?? "").toLowerCase();
        const jawab = e.answer.toLowerCase().replace(/[^a-z ]/g, "").trim();
        if (jawab.includes(" ")) assert.ok(!ajar.includes(jawab), lesson.id);
        else assert.ok(!new RegExp(`\\b${jawab}\\b`).test(ajar), lesson.id);
      }
      // Langkah 5: kata hilang dan kalimat penuh diterima.
      for (const e of per(5)) {
        assert.ok(typingAnswerMatches(e, e.answer), lesson.id);
        assert.ok(typingAnswerMatches(e, `  ${(e.speakText ?? "").toUpperCase()}. `), lesson.id);
      }
    }
  }
  const [l1, l2, l3] = unit1;
  assert.ok(l1.reading?.text.includes("Nice to meet you"));
  assert.ok(l2.reading?.text.includes("very happy"));
  assert.equal(l3.dialogue?.line, "Hello! Where do you live?");
  const sendiri = (l) => lessonExercises(l, "-r54").find((e) => e.langkah === 10);
  assert.ok(openAnswerMatches("My name is Budi", sendiri(l1).openAnswerPrefixes));
  assert.ok(!openAnswerMatches("My name is", sendiri(l1).openAnswerPrefixes));
  assert.ok(sendiri(l2).answerAlternatives.includes("I am tired today"));
  assert.ok(openAnswerMatches("I live in Jakarta", sendiri(l3).openAnswerPrefixes));
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("if (!correct || helped || skipped)"));
  assert.ok(runner.includes("if (!exam && !noRetry && !reviewBlock && !isRetry"));
  assert.ok(runner.includes("typingAnswerVerdict(ex, typed)"));
  assert.ok(runner.includes("pilih kalimat yang kamu dengar"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r54 pengecoh dengar hanya materi yang sudah diajarkan", async () => {
  const unit1 = ["u1l1", "u1l2", "u1l3"]
    .map((id) => ALL_LESSONS.find((l) => l.id === id));
  for (const lesson of unit1) {
    const diajarkan = unit1.slice(0, unit1.indexOf(lesson) + 1);
    const kalimatEn = new Set(diajarkan.flatMap((l) => [
      ...l.sentences.map((s) => s.en),
      ...l.examples.map((e) => e.en.replace(/[.!?]+$/, "")),
    ]));
    const kalimatId = new Set(diajarkan.flatMap((l) => [
      ...l.sentences.map((s) => s.id),
      ...l.examples.map((e) => e.id.replace(/[.!?]+$/, "")),
    ]));
    for (let seed = 0; seed < 60; seed++) {
      const soal = lessonExercises(lesson, `-${seed * 31}`);
      for (const opt of soal.find((e) => e.langkah === 1)?.options ?? []) {
        assert.ok(kalimatId.has(opt), `${lesson.id}: ${opt}`);
      }
      for (const opt of soal.find((e) => e.langkah === 8)?.options ?? []) {
        assert.ok(kalimatEn.has(opt), `${lesson.id}: ${opt}`);
      }
    }
  }
});

test("r55 simpul/peta Unit 1: urutan, dengar/bicara/menulis, ingat lagi tersendiri, nomor kata urut", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const wr = await import("../src/writing.ts");
  const seq = g.courseSequence();
  assert.deepEqual(seq.slice(0, 7).map((n) => n.id), [
    "u1l1", "u1l2", "u1l3",
    "video-bbc-kenalan", "bicara-kenalan", "tulis-a1-kalimat", "u3l1",
  ]);
  const done = Object.fromEntries(["u1l1", "u1l2", "u1l3"]
    .map((id) => [id, { stars: 3, best: 100, times: 1 }]));
  const at = (teacherDone) => g.nextTeacherStep(g.normalizeState({
    levelChecked: true, completed: done, teacherDone,
  }));
  assert.equal(at([]).kind, "video");
  assert.equal(at(["video-bbc-kenalan"]).kind, "speaking");
  assert.equal(at(["video-bbc-kenalan", "bicara-kenalan"]).kind, "writing");
  assert.equal(at(["video-bbc-kenalan", "bicara-kenalan", "tulis-a1-kalimat"]).kind, "lesson");
  // Kemajuan lama: sudah lewat + menulis selesai tidak terkunci.
  const old = g.normalizeState({
    levelChecked: true,
    completed: Object.fromEntries(["u1l1", "u1l2", "u1l3", "u3l1", "u3l2", "u3l3"]
      .map((id) => [id, { stars: 3, best: 100, times: 1 }])),
    teacherDone: ["video-bbc-kenalan", "bicara-kenalan", "tulis-a1-kalimat"],
  });
  const nodeTulis = seq.find((n) => n.id === "tulis-a1-kalimat");
  assert.equal(g.isCourseNodeLocked(old, nodeTulis), false);
  // Dengar tokoh dikenal: nama/kabar/tempat, hanya materi diajarkan.
  const dengar = ex.unit1ListeningExercises();
  assert.deepEqual(dengar.map((e) => e.answer),
    ["Emma", "very happy", "I live in a big city"]);
  assert.ok(dengar.every((e) => e.type === "listening"
    && e.speakText.includes("My name is Emma")
    && e.options.includes(e.answer)));
  // Bicara contoh Qori + data sendiri.
  const bicara = ex.unit1SpeakingExercises();
  assert.ok(bicara.every((e) => e.type === "speaking"
    && e.ajar.includes("Contoh Qori")));
  assert.ok(ex.openAnswerMatches("My name is Budi", bicara[0].openAnswerPrefixes));
  assert.ok(!ex.openAnswerMatches("My name is", bicara[0].openAnswerPrefixes));
  assert.ok(bicara[1].answerAlternatives.includes("I am very tired today"));
  assert.ok(ex.openAnswerMatches("I live in Surabaya", bicara[2].openAnswerPrefixes));
  // Menulis tiga baris, skor tidak NaN, data sendiri bukan menyalin.
  const task = wr.WRITING_TASKS.find((t) => t.id === "w-a1-1");
  assert.equal(task.minSentences, 1);
  const sendiri = wr.checkWriting(task,
    "Hello, my name is Budi. I am from Indonesia. I live in a small village.");
  assert.equal(sendiri.score, 100);
  assert.equal(sendiri.copiedModel, false);
  assert.equal(wr.checkWriting(task, task.model).copiedModel, true);
  // Ingat lagi tersendiri; penanda peta tetap di simpul Dengar.
  const due = g.normalizeState({
    levelChecked: true, completed: done,
    srs: [{ key: "hello", en: "hello", id: "halo", type: "vocab", lessonId: "u1l1", box: 0, due: 0, seen: 1, correct: 0, wrong: 1 }],
  });
  const step = g.nextTeacherStep(due);
  assert.equal(step.kind, "review");
  assert.equal(g.currentCourseNodeId(due, step), "video-bbc-kenalan");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("exercises: ex.unit1ListeningExercises()"));
  assert.ok(app.includes("Ingat lagi dulu · {step.count} materi · blok {step.blockCount} soal")) // r92 tidak kepotong;
  assert.ok(!app.includes("if (isCurrent) { onTeacherStep(); return; }"));
  const studio = readFileSync(new URL("../src/WritingStudio.tsx", import.meta.url), "utf8");
  assert.ok(studio.includes("Sembunyikan contoh"));
  // Nomor Kata Paling Sering/Paling Sering urut mengikuti jalur.
  const kata = seq.filter((n) => n.kind === "checkpoint" && n.checkpoint.kind === "kata");
  assert.equal(kata.length, 320);
  const perLevel = new Map(); let sering = 0;
  for (const n of kata) {
    const c = n.checkpoint;
    if (c.level) {
      const next = (perLevel.get(c.level) ?? 0) + 1;
      perLevel.set(c.level, next);
      assert.equal(c.title, `Cerita Kata ${c.level} · ${next}`);
    } else {
      sering += 1;
      assert.equal(c.title, `Kata Paling Sering · ${sering}`);
    }
  }
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r56 ujian akhir Unit 1 tokoh baru + layar soal rapi", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  // Tokoh berganti tiap percobaan, bukan cast lama.
  const a0 = ex.unitExamSet("u1", "-0");
  const a1 = ex.unitExamSet("u1", "-1");
  assert.equal(a0.length, 8);
  assert.equal(a0[0].answer, "Maya");
  assert.equal(a1[0].answer, "Raka");
  assert.deepEqual(a0.map((e) => e.type), [
    "listening", "listening", "reading", "grammar",
    "typing", "builder", "typing", "speaking",
  ]);
  assert.ok(a0.every((e) => e.tag === "ujian-unit1" && e.simpulLemah
    && e.mistakeEn && e.mistakeId && e.ajar.length > 30));
  const teks = JSON.stringify(a0).toLowerCase();
  for (const w of ["student", "river", "school", "sea", "does", "because"]) {
    assert.ok(!new RegExp(`\\b${w}\\b`).test(teks), w);
  }
  // Kabar ketik dan perkenalan data sendiri.
  assert.ok(ex.typingAnswerMatches(a0[4], "I am very happy today, thank you."));
  assert.ok(ex.typingAnswerMatches(a0[6],
    "Hello! My name is Budi.\nI live in a small village."));
  assert.ok(!ex.typingAnswerMatches(a0[6], "My name is Budi I live in a village"));
  // Bicara tanpa teks jadi, contoh suara ada, tiga bagian wajib.
  assert.equal(a0[7].contohSuara, true);
  assert.ok(!a0[7].prompt.includes("My name is"));
  assert.ok(ex.perkenalanSendiriMatches(
    "Hello, my name is Budi. I am fine. I am from Bandung.", "bicara"));
  assert.ok(!ex.perkenalanSendiriMatches("My name is Budi.", "bicara"));
  // Unit lain tetap ujian campuran 12 soal.
  assert.equal(ex.unitExamSet("u2", "-0").length, 12);
  // Layar soal: pilihan tanpa tombol suara, petunjuk dialog tanpa pola jawaban.
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(!runner.includes("Dengarkan pilihan"));
  assert.ok(runner.includes("PELAJARI DULU") || runner.includes("Pelajari dulu"));
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Ujian Akhir Unit 1"));
  assert.ok(app.includes("belum terverifikasi"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r57 desain layar soal: strip Pelajari dulu lembar bawah satu layar", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("strip bantuan satu baris 36px"));
  assert.ok(runner.includes("flex h-9 min-w-0 flex-1 items-center"));
  assert.ok(runner.includes('role="dialog" aria-modal="true"'));
  assert.ok(runner.includes("Kembali ke soal"));
  assert.ok(runner.includes("min-h-[56px]"));
  assert.ok(runner.includes("onToggleMusic"));
  assert.ok(!runner.includes("Dengarkan pilihan"));
  assert.ok(!runner.includes('guide={ex.tag === "ujian-unit1" ? "qori" : "friend"}'));
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("musicOn={state.music}"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r58 angka/tampilan Unit 1: panduan ucap, target 10, satu angka, video pendek", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const { pronounceGuide } = await import("../src/pronounce.ts");
  assert.equal(pronounceGuide("I"), "ai");
  assert.equal(pronounceGuide("my"), "mai");
  assert.equal(pronounceGuide("village"), "vil-ij");
  assert.equal(pronounceGuide("country"), "kan-tri");
  assert.equal(pronounceGuide("live"), "liv");
  assert.equal(g.defaultState().dailyMinutes, 10);
  assert.equal(g.normalizeState({ dailyMinutes: 30, xp: 50 }).dailyMinutes, 30);
  assert.equal(g.normalizeState({ xp: 50 }).dailyMinutes, 30);
  assert.equal(g.normalizeState({}).dailyMinutes, 10);
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("const coreNow = useMemo(() => coreProgress(state), [state])")); // r93 memo
  assert.ok(!app.includes("doneCount / ALL_LESSONS.length"));
  assert.ok(app.includes("Targetku per hari"));
  assert.ok(app.includes("Kemajuanmu tersimpan di browser/HP ini"));
  assert.ok(app.includes("Cadangkan Progres"));
  assert.ok(!app.includes("Hebat! Kamu menguasai materi ini"));
  assert.ok(!app.includes("Memakai AI dari API key milikmu"));
  const video = readFileSync(new URL("../src/VideoTutorial.tsx", import.meta.url), "utf8");
  assert.ok(video.includes("pendekDulu"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r59 dialog Unit 1: contoh dulu baru soal, mulai dari atas", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const { ALL_LESSONS } = await import("../src/curriculum.ts");
  const { lessonExercises } = await import("../src/exercises.ts");
  for (const lesson of ALL_LESSONS.slice(0, 3)) {
    const dialog = lessonExercises(lesson, "-r59").find((e) => e.id === "u1-3-dialog");
    assert.equal(dialog?.instruction, "Lihat contohnya, lalu pilih jawabanmu");
    assert.ok(dialog?.contohDialog?.jawab);
    assert.notEqual(dialog?.contohDialog?.jawab, dialog?.answer);
    assert.equal(dialog?.sub, lesson.dialogue?.lineId);
  }
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("1 · Contoh dulu"));
  assert.ok(runner.includes("2 · Sekarang giliranmu"));
  assert.ok(runner.includes("useLayoutEffect(() => {"));
  assert.ok(runner.includes("[overflow-anchor:none]"));
  assert.ok(!runner.includes("Dengarkan pilihan"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r60 A1-A4 vision: dengar manual, jawaban wajar, satu blok ulangan", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  const listening = readFileSync(new URL("../src/ListeningStudio.tsx", import.meta.url), "utf8");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(!runner.includes("setTeksSuara(true);\n        setSuaraGagal(true)"));
  assert.ok(runner.includes("setDibantu(true)") && runner.includes("setTeksSuara(true)"));
  assert.ok(runner.includes("suara AI"));
  assert.ok(listening.includes("transcriptManual"));
  const fine = {
    id: "r60-fine", type: "typing", tag: "review", guide: "qori",
    prompt: "Saya baik-baik saja hari ini", answer: "I am fine today",
    explain: "I am fine today = saya baik-baik saja hari ini.", ajar: "I am fine today",
  };
  assert.equal(ex.typingAnswerVerdict(fine, "i am good today").correct, true);
  assert.ok(ex.ringkasUmpanBalik(fine, { correct: true }).length <= 180);
  assert.ok(runner.includes("useKeyboardInset"));
  assert.ok(app.includes("bottom: keyboard + 8"));
  assert.ok(app.includes("Yang paling penting cuma target menit"));
  assert.ok(app.includes("A1 Pemula") || app.includes("levelLabel"));
  assert.ok(app.includes("skippedSpeaking"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r61 checkpoint vision: ajaran benar, ketik jujur, sesi tersimpan", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const { pronounceGuide } = await import("../src/pronounce.ts");
  assert.equal(pronounceGuide("mother"), "ma-dhe");
  assert.equal(pronounceGuide("now"), "nau");
  const mk = (prompt, answer) => ({ id: "r61", type: "typing", tag: "review", guide: "qori", prompt, instruction: "Ketik", answer, explain: answer, ajar: answer });
  assert.equal(ex.typingAnswerVerdict(mk("Makanan ini enak", "This food is delicious"), "This food is tasty").correct, true);
  assert.equal(ex.typingAnswerVerdict(mk("Dia mungkin akan datang", "He will probably come"), "She will probably come").correct, true);
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const gemini = readFileSync(new URL("../src/GeminiSettings.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("activeSession"));
  assert.ok(app.includes("AI lanjutan"));
  assert.ok(gemini.includes('type="password"'));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r65 gagal uji ulang r64: review lengkap, verb soal pertama, peta tidak kosong, ketik per soal, skip tanpa Bagus", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const item = (en, id, type, lessonId = "u1l1") => ({
    key: en.toLowerCase(), en, id, type, lessonId,
    box: 0, due: 0, seen: 1, correct: 0, wrong: 1,
  });
  for (const m of [
    item("She has a book.", "Untuk he/she, have berubah jadi has.", "grammar"),
    item("goes", 'Bukan "go" — untuk she pakai goes', "typing"),
    item("Emma", "nama orang", "vocab"),
    item("I am", "senang", "grammar"),
  ]) assert.equal(g.reviewItemUsable(m), false, m.en);
  const [verbReview] = ex.reviewExercises([
    item("go", "pergi · go → went → gone", "grammar", ""),
  ]);
  assert.ok(verbReview.prompt.includes("have ____"));
  assert.equal(verbReview.answer, "gone");
  for (const mode of ["bentuk", "kalimat", "campuran"]) {
    const soal = ex.verbExercises(8, mode);
    assert.ok(soal[0].prompt.includes("I have ____"), mode);
    assert.ok(soal.some((e) => e.prompt.includes("She has ____")), mode);
  }
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(!app.includes("eq-cv relative flex items-start justify-center"));
  assert.ok(!app.includes("eq-card eq-cv-unit"));
  assert.ok(app.includes("data-course-node={node.id}"));
  assert.ok(app.includes("Buka langkah ini: {step.title}"));
  assert.ok(runner.includes("Ketik kali ini"));
  assert.ok(runner.includes("setKetikKaliIni(false)"));
  const isi = ex.ringkasUmpanBalik(
    { explain: 'Bagus! "This is my class" artinya "Ini kelas saya".' },
    { correct: false, skipped: true },
  );
  assert.ok(!isi.toLowerCase().includes("bagus"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r66 keluhan HP: Writing satu contoh, good diterima, bintang adil ketik", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const w = await import("../src/writing.ts");
  const soal = {
    id: "r66", type: "typing", tag: "review",
    prompt: "Saya baik-baik saja hari ini",
    instruction: "Tulis kalimat ini dalam bahasa Inggris",
    answer: "I am fine today", explain: "I am fine today",
  };
  assert.equal(ex.typingAnswerVerdict(soal, "I am good today").correct, true);
  assert.equal(ex.typingAnswerVerdict(soal, "i am well today").correct, true);
  const task = w.WRITING_TASKS.find((t) => t.id === "w-a1-1");
  assert.equal(task.minSentences, 1);
  assert.ok(task.promptId.includes("tidak wajib tiga sekaligus"));
  assert.equal(w.checkWriting(task, "hello my name is andi").canFinish, true);
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  const runner = readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  const studio = readFileSync(new URL("../src/WritingStudio.tsx", import.meta.url), "utf8");
  assert.ok(app.includes(": scored.length);"));
  assert.ok(app.includes("Kemampuan bicara belum dinilai"));
  assert.ok(!app.includes("bintang belum diberikan"));
  assert.ok(runner.includes("Ketik kali ini — tanpa mikrofon"));
  assert.ok(studio.includes("Satu contoh dulu"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r67 UI Pengaturan Profil Beranda + warna peta bermakna", async () => {
  const { readFileSync } = await import("node:fs");
  const g = await import("../src/game.ts");
  const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8")
    + readFileSync(new URL("../src/Shell.tsx", import.meta.url), "utf8"); // r93 Beranda di Shell
  for (const label of ["Pengaturan Belajar", "Pengaturan Tampilan dan Suara",
    "Akun &amp; Data", "AI lanjutan", "Zona Bahaya", "Simpan cadangan",
    "Muat cadangan", "Aplikasi lain", "Arti warna simpul peta",
    "Hijau = pelajaran selesai", "Oranye = kamu di sini", "Kuning = bonus",
    "Abu = terkunci", "Ungu = ujian tahap", "Putih = terbuka",
    "Target hanya penanda usaha hari ini"]) {
    assert.ok(app.includes(label), label);
  }
  const peta = readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8");
  assert.ok(!peta.includes("node.lesson.unit.color"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r69 temuan vision r68: coin peanuts wake hang sun job + Kesehatan sesuai judul", async () => {
  const ex = await import("../src/exercises.ts");
  const c = await import("../src/curriculum.ts");
  const g = await import("../src/game.ts");
  const { readFileSync } = await import("node:fs");
  const soal = (prompt, answer) => ({
    id: "r69", type: "typing", instruction: "Ketik bahasa Inggrisnya",
    prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["koin kecil", "small coin", "coin"],
    ["kacang", "some peanuts", "peanuts"],
    ["kacang tanah", "peanut", "peanuts"],
    ["bangun tidur", "wake up", "wake"],
    ["gantung handuknya", "hang the towel", "hang"],
    ["matahari", "the sun", "sun"],
    ["pekerjaan saya", "my job", "job"],
    ["pekerjaan", "work", "job"],
    ["abu-abu", "grey ears", "gray ears"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
  assert.equal(ex.typingAnswerVerdict(
    soal("Saya bekerja setiap hari", "I work every day"), "I job every day").correct, false);
  const lesson = c.ALL_LESSONS.find((l) => l.id === "b-kesehatan-a1-2l1");
  assert.ok(lesson.title.includes("Kesehatan"));
  assert.ok(lesson.explain.includes("How many glasses of water"));
  assert.ok(lesson.explain.includes("How much sleep"));
  assert.ok(!JSON.stringify(lesson).toLowerCase().includes("students are in your class"));
  const rumus = (await import("../src/rumus.ts")).RUMUS.find((r) => r.lessonId === "b-kesehatan-a1-2l1");
  assert.ok(rumus.judul.includes("Kesehatan"));
  assert.ok(!JSON.stringify(rumus).toLowerCase().includes("money"));
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r69 lanjutan: sun pineapples pants friend weather + gloss for", async () => {
  const ex = await import("../src/exercises.ts");
  const c = await import("../src/curriculum.ts");
  const soal = (prompt, answer) => ({
    id: "r69b", type: "typing", instruction: "Ketik bahasa Inggrisnya",
    prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["matahari", "sunny day", "sun"],
    ["nanas", "pineapple", "pineapples"],
    ["celana", "trousers", "pants"],
    ["teman saya", "my friend", "friend"],
    ["cuaca", "the weather", "weather"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true);
  }
  const u8l2 = c.ALL_LESSONS.find((l) => l.id === "u8l2");
  assert.equal(u8l2.vocab.find((w) => w.en === "for").id,
    "untuk / selama (lama waktu)");
});

test("r69 lanjutan lagi: earn rice start rice plate day off + gloss aman", async () => {
  const ex = await import("../src/exercises.ts");
  const soal = (prompt, answer) => ({
    id: "r69c", type: "typing", instruction: "Ketik bahasa Inggrisnya",
    prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["menghasilkan dari beras", "earn money from rice", "earn rice"],
    ["mulai menanam padi", "start planting rice", "start rice"],
    ["sepiring nasi", "a plate of rice", "plate"],
    ["hari libur", "a day off", "day off"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true);
  }
  const src = await import("node:fs").then((fs) =>
    fs.readFileSync(new URL("../src/exercises.ts", import.meta.url), "utf8"));
  assert.ok(src.includes('for: "untuk (selama, kalau lama waktu)"'));
  assert.ok(src.includes('change: "berubah / perubahan / kembalian"'));
});

test("r70 temuan vision r69: jawaban wajar, Menulis tidak macet, Verb 2 tidak kosong/dibuang", async () => {
  const ex = await import("../src/exercises.ts");
  const fs = await import("node:fs");
  const soal = (prompt, answer, instruction = "Ketik bahasa Inggrisnya") => ({
    id: "r70", type: "typing", instruction, prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["matahari", "The sun is hot", "sun"],
    ["tujuh", "7", "seven"],
    ["jam tujuh", "7 o'clock", "seven"],
    ["pelajaran bahasa Inggris", "English class", "lesson"],
    ["kursi kayu", "The chair is made of wood", "wooden"],
    ["besi", "metal", "iron"],
    ["ini", "this one", "this"],
    ["menyapa", "greeting", "greet"],
    ["mulai bekerja", "begin working", "start working"],
    ["mulai bekerja jam tujuh", "start working at seven", "start working"],
    ["tidur", "She is sleeping", "sleeping"],
    ["sore", "evening", "afternoon"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
  assert.equal(ex.typingAnswerVerdict(
    soal("Verb 2 dari sleep (tidur)", "slept", "Tulis verb 2-nya (bentuk kemarin)"),
    "sleeping").correct, false);
  const writing = fs.readFileSync(
    new URL("../src/WritingStudio.tsx", import.meta.url), "utf8");
  assert.ok(!writing.includes("rechecked && finalResult?.canFinish && ("));
  assert.ok(writing.includes("Selesai &amp; Simpan Sekarang"));
  assert.ok(writing.includes("setStep(\"revisi\");"));
  const runner = fs.readFileSync(
    new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(!runner.includes("if (!ex) return null;"));
  assert.ok(runner.includes("Selesai &amp; Simpan Hasil"));
  const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("finishedSessionKeys"));
  assert.ok(app.includes("enqueueSave(stateRef.current);"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r71 temuan vision r70: mesin jawaban, peta wadah sendiri, antrean total jujur", async () => {
  const ex = await import("../src/exercises.ts");
  const fs = await import("node:fs");
  const soal = (prompt, answer, instruction = "Ketik bahasa Inggrisnya") => ({
    id: "r71", type: "typing", instruction, prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["menonton", "watch", "watched"], ["mulai", "starts", "start"],
    ["matahari", "sunny", "sun"], ["koper", "my luggage", "luggage"],
    ["nasi", "some rice", "rice"], ["pemerintah", "the government", "government"],
    ["adalah", "were", "are"], ["itu", "that one", "that"],
    ["menunggu", "wait", "waiting"], ["film", "movie", "film"],
    ["salju", "It will snow", "snow"], ["satu lagi", "another cup", "another"],
    ["mereka", "they are", "they're"], ["mereka", "they are", "theyre"],
    ["daun", "leaf", "leaves"], ["menikah", "marry", "married"],
    ["anak perempuan", "my daughter", "daughter"], ["akan", "would", "will"],
    ["udara segar", "fresh air", "air"],
    // Temuan pagi vision live r70: little/Each.
    ["kecil", "small", "little"], ["sedikit", "some", "little"],
    ["sedikit air", "a little water", "some water"],
    ["setiap", "every", "Each"], ["setiap hari", "every day", "each day"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
  assert.equal(ex.typingAnswerVerdict(
    soal("Verb 2 dari watch", "watched", "Tulis verb 2-nya (bentuk kemarin)"),
    "watch").correct, false);
  const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes('data-course-scroll="true"'));
  assert.ok(app.includes("wadah.scrollTo"));
  assert.ok(!app.includes("scrollRestoration"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const now = Date.now();
  const banyak = Array.from({ length: 297 }, (_, i) => ({
    key: `kata${i}`, en: `word${i}`, id: `arti${i}`, type: "vocab",
    lessonId: "", box: 0, due: 0, seen: 1, correct: 1, wrong: i % 3,
  }));
  assert.equal(g.courseDueSrs({ ...g.defaultState(), srs: banyak }, now).length, 297);
  // r74: total antrean ditampilkan apa adanya, bloknya yang dibatasi 8.
  const banyak572 = Array.from({ length: 572 }, (_, i) => ({
    key: `kata${i}`, en: `word${i}`, id: `arti${i}`, type: "vocab",
    lessonId: "", box: 0, due: 0, seen: 1, correct: 1, wrong: i % 3,
  }));
  assert.equal(g.courseDueSrs({ ...g.defaultState(), srs: banyak572 }, now).length, 572);
  assert.equal(g.courseReviewQueue({ ...g.defaultState(), srs: banyak572 }, now).block.length, 8);
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r72 temuan vision r71: sun rice watched di kalimat nyata", async () => {
  const ex = await import("../src/exercises.ts");
  const fs = await import("node:fs");
  const soal = (prompt, answer, instruction = "Ucapkan kalimatnya dalam bahasa Inggris") => ({
    id: "r72", type: "typing", instruction, prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["Saya suka matahari di pagi hari", "I like the sun in the morning", "I like sun in the morning"],
    ["Saya suka matahari di pagi hari", "I like sun in the morning", "I like the sun in the morning"],
    ["Saya suka matahari di pagi hari", "I like the sun in the morning", "sun"],
    ["Matahari terbit di timur", "The sun rises in the east", "sun"],
    ["Hari ini hari yang cerah", "sunny day", "sun"],
    ["Ibu saya memasak nasi setiap pagi", "My mother cooks rice every morning", "My mother cooks some rice each morning"],
    ["Ibu saya memasak nasi setiap pagi", "My mother cooks rice every morning", "rice"],
    ["Kami makan nasi setiap hari", "We eat rice every day", "We eat rice daily"],
    ["Saya butuh uang untuk membeli nasi", "I need money to buy rice", "rice"],
    ["Dia makan nasi goreng tadi malam", "She ate fried rice last night", "fried rice"],
    ["Dia menonton film tadi malam", "She watched a film last night", "She watched a movie last night"],
    ["Dia menonton film tadi malam", "She watched a film last night", "He saw a film last night"],
    ["Dia menonton film tadi malam", "She watched a film last night", "watched a film"],
    ["Kami menonton berita di malam hari", "We watch the news at night", "We watched the news at night"],
    // Regresi lulus r71: start, waiting, watch, little/Each.
    ["mulai bekerja", "started working", "start working"],
    ["sedang menunggu", "She is waiting", "waiting"],
    ["setiap hari", "every day", "each day"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
  // Penjaga: tense berpenanda waktu dan kalimat penuh panjang.
  assert.equal(ex.typingAnswerVerdict(
    soal("Dia menonton film tadi malam", "She watched a film last night"),
    "She watch a film last night").correct, false);
  // r73: kata sasaran yang disebut prompt = inti yang sah.
  assert.equal(ex.typingAnswerVerdict(
    soal("Saya punya koin kecil di saku", "I have a small coin in my pocket"),
    "coin").correct, true);
  assert.equal(ex.typingAnswerVerdict(
    soal("Matahari panas hari ini", "The sun is hot today"),
    "The sunny is hot today").correct, false);
  assert.equal(ex.typingAnswerVerdict(
    soal("Saya sedang menunggu", "I am waiting"),
    "I am wait").correct, false);
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r73 rice they party lend + pendapat kedua AI berbatas 2 detik", async () => {
  const fs = await import("node:fs");
  const ex = await import("../src/exercises.ts");
  const soal = (prompt, answer, instruction = "Ucapkan kalimatnya dalam bahasa Inggris") => ({
    id: "r73", type: "typing", lessonId: "u1l1", cefr: "A1",
    instruction, prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["Kami makan nasi setiap hari", "We eat rice every day", "We eat steamed rice every day"],
    ["Desa kami dikelilingi sawah", "Our village is surrounded by rice fields", "Our village is surrounded by paddy fields"],
    ["Mereka membesarkan empat anak dengan penghasilan kecil", "They raised four children on a small income", "they"],
    ["They got married two years ago", "They got married two years ago", "they"],
    ["Mereka senang di pesta itu", "They were happy at the party", "They were happy at the celebration"],
    ["Kami mengadakan pesta kecil di rumah. Beri saya satu alasan untuk tinggal.",
      "We had a small party at home. Give me one reason to stay", "party"],
    ["Dia meminjamkan sepedanya", "He lent me his bicycle", "He let me borrow his bicycle"],
    ["Dia meminjamkan sepedanya. Berangin di dekat laut.",
      "He lent me his bicycle. It is windy near the sea", "lent"],
    // Regresi lulus r72: sun, watched, saw.
    ["Saya suka matahari di pagi hari", "I like the sun in the morning", "sun"],
    ["Dia menonton film tadi malam", "She watched a film last night", "She saw a movie last night"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
  assert.equal(ex.typingAnswerVerdict(
    soal("Verb 2 dari lend (meminjamkan)", "lent", "Tulis verb 2-nya (bentuk kemarin)"),
    "lend").correct, false);
  // Pendapat kedua: normalisasi verdict + batas keras di server/klien.
  const { normalizeAnswerCheck } = await import("../api/ai.js?r73");
  assert.deepEqual(
    normalizeAnswerCheck({ verdict: "benar", reason_id: "Jawabanmu wajar dan menjawab soal." }),
    { verdict: "benar", reason_id: "Jawabanmu wajar dan menjawab soal." });
  assert.equal(normalizeAnswerCheck({ verdict: "mungkin", reason_id: "Tidak jelas sekali." }), null);
  assert.equal(normalizeAnswerCheck({ verdict: "benar", reason_id: "ok" }), null);
  const ai = fs.readFileSync(new URL("../api/ai.js", import.meta.url), "utf8");
  assert.ok(ai.includes('body.kind === "answer-check"'));
  assert.ok(ai.includes("answerCheckPrompt(body), 96, 1_800"));
  const apiTs = fs.readFileSync(new URL("../src/api.ts", import.meta.url), "utf8");
  assert.ok(apiTs.includes("async answerCheck("));
  assert.ok(apiTs.includes("startedAt + 2_000"));
  const runner = fs.readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("pendapatKeduaAi"));
  assert.ok(runner.includes("setTimeout(() => resolve(null), 2_000)"));
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
});

test("r74 temuan vision r73: antrean total turun, Kata Paling Sering, cerita masuk akal", async () => {
  const fs = await import("node:fs");
  const g = await import("../src/game.ts");
  const ex = await import("../src/exercises.ts");
  const { TEACHER_CHECKPOINTS, ALL_LESSONS } = await import("../src/curriculum.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
  // P0: total 40, blok 8; benar/skip/salah mengeluarkan dari total.
  const now = 1_800_000_000_000;
  const srs = Array.from({ length: 40 }, (_, i) => ({
    key: `kata${i}`, en: `word${i}`, id: `arti${i}`, type: "vocab",
    lessonId: "", box: 0, due: 0, seen: 1, correct: 1, wrong: i % 3,
  }));
  const st = { ...g.defaultState(), srs };
  const antrean = g.courseReviewQueue(st, now);
  assert.equal(antrean.total, 40);
  assert.equal(antrean.block.length, 8);
  assert.equal(antrean.waiting, 32);
  const benar = g.recordSrsAnswer(srs,
    { en: antrean.block[0].en, id: antrean.block[0].id, type: "vocab" },
    true, { now, isReview: true });
  assert.equal(g.courseReviewQueue({ ...st, srs: benar }, now).total, 39);
  const skip = g.deferReviewItem(benar,
    { en: antrean.block[1].en, id: antrean.block[1].id }, now);
  assert.equal(g.courseReviewQueue({ ...st, srs: skip }, now).total, 38);
  const app = fs.readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LearnTab.tsx", import.meta.url), "utf8")
    + fs.readFileSync(new URL("../src/LessonIntro.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("Ingat lagi dulu · {step.count} materi · blok {step.blockCount} soal")) // r92 tidak kepotong;
  assert.ok(app.includes("Total antrean review: {due} materi"));
  assert.ok(app.includes("Bintang sesi ini {info.stars} dari 3"));
  const runner = fs.readFileSync(new URL("../src/LessonRunner.tsx", import.meta.url), "utf8");
  assert.ok(runner.includes("!reviewBlock && !isRetry"));
  assert.ok(runner.includes("Suara belum bisa diputar")); // r77: suara AI dulu, peringatan terakhir
  // P1: judul sama isi; adverb frekuensi di pelajaran seberapa sering.
  for (const cp of TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")) {
    // r76: judul sama isi — kolam bank selevel Cerita Kata, hanya
    // gelombang frekuensi sungguhan Kata Paling Sering.
    assert.ok(cp.title.includes(cp.level ? "Cerita Kata" : "Kata Paling Sering"), cp.title);
    assert.ok(!cp.title.includes("Frekuensi"), cp.title);
  }
  const sehat = ALL_LESSONS.find((l) => l.id === "u10l2");
  assert.ok(sehat.goal.includes("always, usually, never"));
  // Cerita Lend a Hand masuk akal; pengecoh dialog balasan sungguhan.
  const cerita = VOCAB_STORIES["kata-a2-10"];
  assert.ok(!JSON.stringify(cerita).includes("party is on the floor of the library"));
  const cp = TEACHER_CHECKPOINTS.find((c) => c.id === "kata-a2-10");
  const dialog = ex.kataFrekuensiExercises(cp, cerita, VOCAB_STORIES)
    .find((e) => e.type === "conversation");
  assert.equal(dialog.options.length, 3);
  assert.ok(dialog.options.includes(dialog.answer));
  for (const opsi of dialog.options) {
    assert.ok(!cerita.sentences.map(([en]) => en).includes(opsi), opsi);
  }
  // Contoh belum lulus r73 + regresi lulus.
  const soal = (prompt, answer) => ({
    id: "r74", type: "typing", instruction: "Ketik bahasa Inggrisnya",
    prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["matahari", "The sun is hot today", "sun"],
    ["menonton film tadi malam", "She watched a film last night", "watched"],
    ["sedikit", "a little", "little"],
    ["setiap", "every", "Each"],
    ["setiap hari", "every day", "each day"],
    ["sudah menikah", "They're married", "married"],
    ["putri", "daughter", "my daughter"],
    ["akan turun salju", "It will snow", "will"],
    ["nasi", "some rice", "rice"],
    ["mereka", "they are", "They're"],
    ["pesta ulang tahun", "birthday party", "party"],
    ["meminjamkan", "lend", "loan"],
    ["berangin", "windy", "windy"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
});


test("r77 temuan vision r76: audio AI, cerita A2-8, reset WIB, tanpa koin", async () => {
  const fs = await import("node:fs");
  const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  const speech = read("../src/speech.ts");
  const runner = read("../src/LessonRunner.tsx");
  const theme = read("../src/theme.css");
  // Audio: suara perangkat diam beralih ke suara AI sungguhan.
  assert.ok(speech.includes("cobaSuaraAiCadangan"));
  assert.ok(speech.includes("Suara perangkat diam, menyiapkan suara AI"));
  assert.ok(!runner.includes("Suara perangkat tidak berbunyi di browser ini"));
  // Tanpa mata uang/toko/misi promosi di tampilan.
  for (const gone of ["koin ∞", "∞ koin", "Toko Bu Sari", "Misi hari ini",
    "claimQuest", "Tandai selesai"]) {
    assert.ok(!app.includes(gone), gone);
  }
  assert.ok(app.includes("Bantuan Belajar Bu Sari"));
  assert.ok(app.includes("Target hari ini (WIB)"));
  // Reset hari baru WIB + satu sinyal peta + navigasi Beranda.
  assert.ok(app.includes("(WIB, reset tengah malam)"));
  assert.ok(app.includes("pelajaran berikutnya sesudah sisipan yang sedang kamu kerjakan"));
  assert.ok(app.includes('onClose={() => { setFinish(null); setTab("home"); }}'));
  assert.ok(theme.includes("prefers-reduced-motion"));
  // Cerita A2-8 satu alur + panel ajar ringkas dua kolom.
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const cerita = VOCAB_STORIES["kata-a2-11"];
  assert.ok(cerita.title.includes("Rian"), cerita.title);
  assert.ok(runner.includes("grid grid-cols-2"));
  // Kunci wajar diterima lokal tanpa menunggu AI.
  const ex = await import("../src/exercises.ts");
  const soal = (prompt, answer) => ({
    id: "r77", type: "typing", instruction: "Ketik bahasa Inggrisnya",
    prompt, answer, explain: "",
  });
  for (const [prompt, answer, given] of [
    ["tetangga", "neighbour", "neighbor"],
    ["merasa bangga", "feel proud", "proud"],
    ["menang", "win a game", "win"],
    ["menang pertandingan", "win the game", "win game"],
  ]) {
    assert.equal(ex.typingAnswerVerdict(soal(prompt, answer), given).correct, true,
      `${given} untuk ${answer}`);
  }
});


test("r78 temuan vision r77: audio senyap, komparatif ringkas, key Indonesia + Reset, Profil tidak terpental", async () => {
  const fs = await import("node:fs");
  const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const sw = read("../public/sw.js");
  assert.ok(sw.includes("belajar-bahasa-inggris-2027.01.02-r103"));
  // Audio senyap terdeteksi, bukan sorotan berjalan tanpa bunyi.
  const runner = read("../src/LessonRunner.tsx");
  assert.ok(runner.includes("silentWatch"));
  assert.ok(runner.includes("onend tanpa onstart"));
  assert.ok(runner.includes("sorotan berjalan tanpa bunyi"));
  // Pelajaran komparatif satu topik ringkas.
  const { ALL_LESSONS, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const lesson = ALL_LESSONS.find((l) => l.id === "u7l3");
  assert.equal(lesson.title, "Lebih Besar, Paling Besar");
  assert.ok(lesson.explain.length < 360, lesson.explain);
  assert.ok(lesson.explain.includes("the best"));
  assert.ok(!lesson.explain.includes("kata ganti objek"));
  // Cerita A2-8 bisa diselesaikan ujung ke ujung.
  const ex = await import("../src/exercises.ts");
  const cp = TEACHER_CHECKPOINTS.find((c) => c.id === "kata-a2-11");
  const soalCerita = ex.kataFrekuensiExercises(cp);
  assert.ok(soalCerita.length >= 8);
  for (const soal of soalCerita) {
    assert.ok(soal.answer.trim().length > 0);
    if (soal.options) assert.ok(soal.options.includes(soal.answer), soal.answer);
  }
  // API key bahasa Indonesia + Hapus terlihat + Reset semua key.
  const gemini = read("../src/GeminiSettings.tsx");
  assert.ok(gemini.includes('"Hubungkan"'));
  assert.ok(!gemini.includes('"Connect"'));
  assert.ok(!gemini.includes("Test Connection"));
  assert.ok(gemini.includes("Tes koneksi"));
  assert.ok(gemini.includes("Hapus key"));
  assert.ok(gemini.includes("Reset semua key"));
  assert.ok(gemini.includes("Ya, reset semua"));
  // Profil tidak terpental ke Beranda; target sentuh menu bawah 52px.
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx") + read("../src/Shell.tsx"); // r93 Beranda/menu di Shell
  assert.ok(app.includes('sessionStorage.getItem("eq-tab")'));
  assert.ok(app.includes('sessionStorage.setItem("eq-tab", tab)'));
  assert.ok(app.includes("window.scrollTo({ top: 0 })"));
  assert.ok(app.includes("min-h-[52px]"));
});


test("r79 temuan vision r78: audio ketukan, resume jawaban, bintang Ketik maks 2, Cerita bertokoh, komparatif 8 soal", async () => {
  const fs = await import("node:fs");
  const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  // Audio dibuka saat ketukan, senyap terdeteksi tiap potongan.
  const speech = read("../src/speech.ts");
  assert.ok(speech.includes("unlockAudioContext();"));
  assert.ok(speech.includes("hasEnglishVoice"));
  assert.ok(speech.includes("pengawas senyap di TIAP potongan"));
  assert.ok(!speech.includes("const ctx = new AudioContext()"));
  const runner = read("../src/LessonRunner.tsx");
  assert.ok(!runner.includes("new AudioContext()"));
  assert.ok(runner.includes("unlockAudioContext();"));
  // Resume sesi + jawaban disimpan segera, ketikan jeda 250 ms.
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes("if (loaded.activeSession"));
  assert.ok(app.includes('window.addEventListener("pagehide", onPageHide)'));
  assert.ok(app.includes("snap.selected, snap.built.join"));
  assert.ok(app.includes("}, 250);"));
  const restored = g.normalizeState({
    activeSession: {
      key: "lesson:u7l3", title: "Lebih Besar, Paling Besar",
      kind: "lesson", lessonId: "u7l3",
      queue: [{ id: "a" }, { id: "b" }], index: 1,
      records: [{ correct: true }], selected: "faster",
      typed: "This bag is bigger", built: [0, 1],
      feedback: null, matched: [], matchErrors: 0,
      transcript: "", dibantu: false, updatedAt: Date.now(),
    },
  });
  assert.equal(restored.activeSession?.selected, "faster");
  assert.equal(restored.activeSession?.typed, "This bag is bigger");
  // Teks bintang Ketik maksimal 2, tidak menjanjikan 3.
  assert.ok(app.includes("bintang sesi maksimal 2"));
  assert.ok(app.includes("maksimal 2 karena dijawab ketik"));
  assert.ok(!app.includes("bintang\n                tetap dari soal yang kamu kerjakan"));
  // Komparatif tepat 8 soal, pengecoh sekategori.
  const { ALL_LESSONS, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const ex = await import("../src/exercises.ts");
  const lesson = ALL_LESSONS.find((l) => l.id === "u7l3");
  assert.ok(lesson.explain.length < 240, lesson.explain);
  assert.ok(!lesson.explain.includes("more expensive"));
  assert.ok(!lesson.explain.includes("yours"));
  for (let i = 0; i < 8; i += 1) {
    const exercises = ex.lessonExercises(lesson, `-${i}`);
    assert.equal(exercises.length, 8);
    const grammar = exercises.find((e) => e.id === "e3");
    assert.deepEqual([...grammar.options].sort(),
      ["fast", "faster", "fastest", "more fast"]);
    const fill = exercises.find((e) => e.id === "e4");
    for (const option of fill.options) {
      assert.ok(!["charge", "job", "mother", "half", "were"]
        .includes(option.toLowerCase()), option);
    }
  }
  // Pelafalan komparatif + kata cerita berikutnya.
  const { pronounceGuide } = await import("../src/pronounce.ts");
  for (const [word, guide] of Object.entries({
    bigger: "bi-ger", smaller: "smo-ler", faster: "fas-ter",
    better: "be-ter", than: "dhen", cheaper: "ci-per",
    cheapest: "ci-pest", easier: "i-zi-er", yours: "yorz",
    proud: "praud", recover: "ri-ka-ver", quickly: "kwik-li",
    furniture: "fer-ni-cer", weather: "we-dhe",
    interview: "in-ter-vyu", behind: "bi-haind",
    inside: "in-said", outside: "aut-said", until: "en-til",
    fishing: "fi-sying", ability: "e-bi-li-ti", uncle: "ang-kel",
    wooden: "wu-den", fence: "fens", download: "daun-loud",
    stairs: "sters", journey: "jer-ni", traffic: "tre-fik",
    station: "stei-syen", quiet: "kwai-et", borrow: "bo-rou",
    cloudy: "klau-di", bridge: "brij", wedding: "we-ding",
  })) assert.equal(pronounceGuide(word), guide, word);
  // Cerita terdekat bertokoh/berkejadian sebelum daftar kata.
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  for (const id of ["kata-a2-2", "kata-a2-12", "kata-a2-13",
    "kata-sering-3", "kata-sering-6", "kata-sering-40"]) {
    const cp = TEACHER_CHECKPOINTS.find((c) => c.id === id);
    const story = VOCAB_STORIES[id];
    assert.match(story.sentences.map(([en]) => en).join(" "), /Sari|Rian/);
    const exercises = ex.kataFrekuensiExercises(cp, story, VOCAB_STORIES);
    // r101: tokoh disembunyikan bila memuat kata kunci jawaban.
    assert.match(exercises[0].cerita.tokoh, /Sari|Rian|Fokus teks ini/);
    assert.ok(exercises[0].cerita.kejadian.length > 20);
    for (const soal of exercises) {
      assert.ok(soal.answer.trim().length > 0);
      if (soal.options) assert.ok(soal.options.includes(soal.answer), soal.answer);
    }
  }
  assert.ok(runner.indexOf("Tokoh / fokus cerita: {ex.cerita.tokoh}")
    < runner.indexOf("Pelajari dulu · kata baru sesi ini"));
  // r101: label "Kejadian:" dilepas, isinya panduan membaca.
  assert.ok(!runner.includes("Kejadian: {ex.cerita.kejadian}"));
});

test("r80: antrean jeda 1 jam, Keluar tutup sesi, label Cerita, Hapus kunci", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const now = 1_800_000_000_000;
  const srs = g.recordSrsAnswer([], { en: "river", id: "sungai", type: "vocab", lessonId: "" }, false, { now });
  assert.equal(srs[0].due, now + 3600000);
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes("24 * 3600000"), "auto-resume hanya sesi segar");
  assert.ok(app.includes("activeSession: null"), "Keluar menghapus snapshot");
  assert.ok(app.includes("checkpointLabel(node.checkpoint)"), "label Cerita berjudul");
  const gem = read("../src/GeminiSettings.tsx");
  assert.ok(gem.includes("menghapus tetap bisa walau nonaktif"));
  assert.ok(gem.includes("Hapus kunci"));
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
});

test("r81: 320 label Cerita, Ulangan tanpa bocor, scared/afraid", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const { TEACHER_CHECKPOINTS, checkpointLabel } = await import("../src/curriculum.ts");
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const kata = TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata");
  assert.equal(kata.length, 320);
  for (const cp of kata) {
    assert.ok(cp.ceritaJudul?.length > 3, cp.id);
    assert.equal(VOCAB_STORIES[cp.id]?.titleId, cp.ceritaJudul, cp.id);
    assert.ok(checkpointLabel(cp).includes(cp.ceritaJudul), cp.id);
  }
  const { teacherTestExercises, typingAnswerMatches } = await import("../src/exercises.ts");
  const norm = (x) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  for (const u of TEACHER_CHECKPOINTS.filter((c) => c.kind === "ulangan")) {
    const exs = teacherTestExercises(u);
    assert.equal(exs.length, 8, u.id);
    assert.ok(exs[0]?.ajar?.includes("ringkasan sebelum Ulangan:\n• "), u.id);
    for (const ex of exs) {
      const kalimat = ex.mistakeEn ?? ex.answer;
      if (ex.tag === "rumus" && ex.ajar && kalimat.split(" ").length >= 3) {
        assert.ok(!norm(ex.ajar).includes(norm(kalimat)), `${u.id}: ${kalimat}`);
      }
    }
  }
  const { pronounceGuide } = await import("../src/pronounce.ts");
  assert.equal(pronounceGuide("scared"), "skerd");
  assert.equal(pronounceGuide("scare"), "sker");
  assert.equal(pronounceGuide("scary"), "ske-ri");
  const soal = { id: "r81", type: "typing", instruction: "Tulis", prompt: "Saya takut", answer: "I am afraid" };
  assert.equal(typingAnswerMatches(soal, "I am scared"), true);
  assert.equal(typingAnswerMatches({ ...soal, answer: "I am scared" }, "I am afraid"), true);
});

test("r82: petunjuk tanpa jawaban, audio fade, streak mendengarkan", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const ex = read("../src/exercises.ts");
  assert.ok(ex.includes("r82"), "exercises r82");
  const sp = read("../src/speech.ts");
  assert.ok(sp.includes("isSpeechActive"), "speech active");
  assert.ok(read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx").includes("isSpeechActive(kini)"), "streak listening");
});

test("r83: audio queue/stop, Bantuan tanpa jawaban, Lewati, peran Warung, placeholder, streak tab", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const sp = read("../src/speech.ts");
  assert.ok(sp.includes("trackAiAudioSource"), "sumber AI aktif dicatat");
  assert.ok(sp.includes("speakMixed"), "tutor dua suara");
  assert.ok(read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx").includes('tab === "learn" || tab === "practice"'), "streak tab Belajar/Latihan");
  assert.ok(read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx").includes("Berhenti mendengarkan balasan Qori"), "tombol Berhenti tutor");
  assert.ok(read("../src/Mascot.tsx").includes("GUIDE_INFO[guide].role"), "peran di bawah nama");
  assert.ok(read("../src/listening.ts").includes("listeningPitch"), "nada mengikuti tokoh");
  assert.ok(read("../src/LessonRunner.tsx").includes("r83"), "Lewati r83");
  assert.ok(read("../src/exercises.ts").includes("r83"), "Bantuan/placeholder r83");
});

test("r84: audio pendek/antre/Stop, peran dialog, Bantuan tanpa huruf, Cerita tanpa nonsense, BBC, tutor nyambung", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const sp = read("../src/speech.ts");
  assert.ok(sp.includes("sampleRate * 0.04"), "audio kata pendek tidak dibuang");
  assert.ok(sp.includes("canceled/interrupted tidak menggantung"), "antre tutor lanjut");
  assert.ok(sp.includes("token !== speechToken"), "Stop tidak menjalankan antrean berikutnya");
  const lr = read("../src/LessonRunner.tsx");
  assert.ok(lr.includes('peran={speaker === "seller" ? "Pembeli" : "Pemain"}'), "Kamu pembeli di Warung");
  assert.ok(lr.includes('"Pelayan / penjual"'), "lawan pelayan/penjual");
  assert.ok(lr.includes("aria-valuemin={0}"), "progressbar aria-valuemin");
  const ex = read("../src/exercises.ts");
  assert.ok(!ex.includes("diawali huruf"), "petunjuk tanpa huruf awal jawaban");
  assert.ok(ex.includes("pengecoh authored cerita TIDAK pernah dipakai"), "nonsense cat/plane hilang");
  const vt = read("../src/VideoTutorial.tsx");
  assert.ok(vt.includes("cc_lang_pref=en"), "subtitle Inggris BBC menyala");
  assert.ok(vt.includes("const berhenti = () => { stopSpeaking(); }"), "navigasi Rangkuman berhenti total");
  assert.ok(read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx").includes("pb-40"), "ruang bawah peta");
  const ai = await import("../api/ai.js");
  const nyasar = ai.normalizeTutorReply(
    { reply: "Bagus, lanjut ya.", correction: "The airplane is a cat.", explanation_id: "x", natural: "The airplane is a cat." },
    "I go to school yesterday");
  assert.equal(nyasar.correction, "", "koreksi nonsequitur dibuang");
  assert.equal(nyasar.natural, "");
  const nyambung = ai.normalizeTutorReply(
    { reply: "Bagus.", correction: "I went to school yesterday.", explanation_id: "go jadi went untuk kemarin.", natural: "" },
    "I go to school yesterday");
  assert.equal(nyambung.correction, "I went to school yesterday.");
  assert.ok(read("../api/ai.js").includes("NYAMBUNG WAJIB"), "prompt tutor jawab pesan terakhir");
});

test("r85: Stop global, Bantuan spesifik, girlfriend/Cerita 13, skip tak dinilai, BBC, tutor wake, peta", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const sp = read("../src/speech.ts");
  assert.ok(sp.includes("eq-tombol-berhenti"), "Stop melayang global");
  assert.ok(sp.includes("SPEECH_STOPPED_EVENT"), "antrean berhenti");
  const lr = read("../src/LessonRunner.tsx");
  assert.ok(lr.includes("artiSpesifik"), "Bantuan spesifik boyfriend");
  assert.ok(lr.includes("{!ajarTerbuka && bantuanTerbuka}"), "hint tetap tampil");
  assert.ok(lr.includes("opsiAcak"), "requeue mengacak pilihan");
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes("ringkasan skip dinilai"), "skip tak dinilai");
  assert.ok(app.includes(": scored.length);"), "penyebut hanya dijawab");
  assert.ok(app.includes("maksimal 2 karena ada soal dilewati, belum dinilai"));
  assert.ok(app.includes("footer DALAM ALIRAN"), "r92 simpul peta tidak tertutup bar");
  assert.ok(app.includes('aria-label="Tulis pesan untuk AI Tutor"'));
  const vt = read("../src/VideoTutorial.tsx");
  assert.ok(vt.includes("hasilCari"), "cari BBC ketemu");
  assert.ok(vt.includes('args: ["captions", "track", { languageCode: "en" }]'), "subtitle Inggris dipaksa");
  assert.ok(vt.includes("Kemajuan rangkuman Qori adegan"), "progressbar semantik");
  const { FREQ_BANK_WORDS } = await import("../src/freqwords.ts");
  assert.equal(FREQ_BANK_WORDS.find((w) => w.en === "girlfriend")?.id, "pacar perempuan");
  assert.equal(FREQ_BANK_WORDS.some((w) => w.en === "girl friend"), false);
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  const cerita = VOCAB_STORIES["kata-sering-6"];
  assert.ok(cerita.sentences.map(([en]) => en).join(" ").includes("Dodi's girlfriend"));
  assert.ok(!cerita.conversation.wrong.join(" ").includes("airplane is a cat"));
  const { TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const { kataFrekuensiExercises } = await import("../src/exercises.ts");
  const cp = TEACHER_CHECKPOINTS.find((c) => c.id === "kata-sering-6");
  const sesi = kataFrekuensiExercises(cp, cerita);
  assert.equal(sesi.length, 13, "hitungan Cerita jujur 13");
  assert.ok(cp.desc.includes("13 soal"));
  const soalBoyfriend = sesi.find((e) => e.mistakeEn === "boyfriend");
  assert.equal(soalBoyfriend?.mistakeId, "pacar laki-laki");
  const ai = await import("../api/ai.js");
  const wake = ai.normalizeTutorReply(
    { reply: "The weather in London is rainy today.", correction: "", explanation_id: "", natural: "" },
    "I wake up at five every morning");
  assert.ok(wake.reply.includes("I wake up at five every morning"), "tutor wake mengutip pengguna");
  assert.ok(!wake.reply.includes("London"));
  const nyambung = ai.normalizeTutorReply(
    { reply: "You wake up early! What do you do after that?", correction: "", explanation_id: "", natural: "" },
    "I wake up at five every morning");
  assert.ok(nyambung.reply.includes("wake up early"));
});

test("r86 HP lemah: peta jendela ±42, placeholder, splash ringan", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  const peta = read("../src/LearnTab.tsx");
  assert.ok(peta.includes("JENDELA_PETA = 11"), "jendela peta r98 tepat geometri");
  assert.ok(peta.includes("data-map-placeholder"), "placeholder setinggi sama");
  assert.ok(peta.includes("onScroll={onMapScroll}"), "jendela ikut gulir");
  assert.ok(peta.includes("[...stages].reverse()"), "bawah-ke-atas dipertahankan");
  assert.ok(peta.includes("Kamu di sini"), "posisi dipertahankan");
  assert.ok(!peta.includes("const locked = isCourseNodeLocked(state, node);"), "kunci sekali hitung");
  assert.ok(app.includes("function taughtWordTotal()"), "splash tidak menghitung kata");
  assert.equal(g.courseSequence().length, 455);
});

test("r95 cabut shell/lazy jalur inti: batching menit, sesi langsung, precache shell saja", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes("pendingStudyRef"), "detik ditampung");
  assert.ok(app.includes('import { LessonRunner } from "./LessonRunner";'), "mesin sesi impor langsung r95");
  assert.ok(!app.includes('import("./LessonRunner")'), "tanpa lazy sesi r95");
  assert.ok(read("../src/keyboard.ts").includes("useKeyboardInset"));
  assert.ok(read("../vite.config.ts").includes('name.startsWith("index-")'), "precache shell+index saja");
  assert.ok(read("../src/theme.css").includes("pointer: coarse"), "tema sentuh ringan");
});

test("r95 tanpa shell: aplikasi langsung, soal langsung, Beranda bisa digeser, kode galat", async () => {
  const { readFileSync, existsSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  assert.ok(existsSync(new URL("../src/Shell.tsx", import.meta.url)), "Shell.tsx ada");
  const shell = read("../src/Shell.tsx");
  assert.ok(!shell.includes("eq-shell-v1"), "snapshot shell dicabut r95");
  assert.ok(!shell.includes("AppShell"), "gerbang shell dicabut r95");
  assert.ok(shell.includes("BerandaLayout"), "Shell tinggal komponen Beranda r95");
  const main = read("../src/main.tsx");
  assert.ok(main.includes('import { App } from "./App";'), "pintu masuk aplikasi langsung r95");
  assert.ok(!main.includes("AppShell"), "tanpa shell perantara r95");
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes('import * as exercisesModule from "./exercises";'), "soal impor langsung r95");
  assert.ok(!app.includes('import("./exercises")'), "tanpa chunk soal lazy r95");
  assert.ok(app.includes("BerandaLayout"), "progres lambat Beranda yang sama r95");
  assert.ok(!app.includes("Menyiapkan petualanganmu"), "splash pengunci hilang");
  assert.ok(app.includes("eq-last-error"), "kode galat tercatat");
  assert.ok(app.includes("Kode galat:"), "kode galat tampil");
  assert.ok(app.includes("overflow-y-auto overscroll-contain"), "Beranda bisa digeser");
  const peta88 = read("../src/LearnTab.tsx");
  assert.ok(peta88.includes("data-map-placeholder-count"), "spacer peta rentang");
  assert.ok(peta88.includes("data-library-placeholder"), "jendela Perpustakaan");
  assert.ok(app.includes("inert={overlayOpen}"), "overlay inert");
  const index = read("../index.html");
  assert.ok(index.includes('rel="preload" as="style"'), "font async");
  const video = read("../src/VideoTutorial.tsx");
  assert.ok(video.includes("inert"), "daftar video inert saat rangkuman");
});

test("r89 RangeError Belajar HP asli: fixture 411 XP + bank kesalahan lama", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  const { CORE_PATH } = await import("../src/curriculum.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  // Fixture persis screenshot pengguna 18:52: 411 XP, jalur 6/81,
  // antrean review 38 (blok 8, menunggu 30), dan bank kesalahan
  // lama (mistakes) ikut jatuh tempo bersama SRS — kombinasi yang
  // dulu membuat currentCourseNodeId rekursi tanpa henti sampai
  // RangeError: Maximum call stack size exceeded.
  const s = defaultState();
  s.xp = 411;
  s.levelChecked = true;
  for (let i = 0; i < 6; i++) {
    const l = CORE_PATH[i];
    s.completed[l.id] = { stars: 3, best: 100, times: 1 };
  }
  const items = [];
  for (const l of CORE_PATH.slice(0, 6)) {
    for (const v of l.vocab) items.push({ key: v.en, en: v.en, id: v.id, type: "vocab", lessonId: l.id, box: 0, due: 0, seen: 1, correct: 0, wrong: 0 });
    items.push({ key: l.grammar.answer, en: l.grammar.q.replace("___", l.grammar.answer), id: l.grammar.why, type: "grammar", lessonId: l.id, box: 0, due: 0, seen: 1, correct: 0, wrong: 1 });
    if (l.dialogue) items.push({ key: l.dialogue.line, en: l.dialogue.line, id: l.dialogue.answer, type: "conversation", lessonId: l.id, box: 0, due: 0, seen: 1, correct: 0, wrong: 0 });
    for (const v of l.sentences) items.push({ key: v.en, en: v.en, id: v.id, type: "typing", lessonId: l.id, box: 0, due: 0, seen: 1, correct: 0, wrong: 0 });
  }
  s.srs = items.slice(0, 38);
  s.mistakes = items.slice(0, 14).map((m) => ({
    key: m.key, en: m.en, id: m.id, type: m.type,
    count: 2, lessonId: m.lessonId, box: 0, due: 0,
  }));
  const loaded = normalizeState(JSON.parse(JSON.stringify(s)));
  assert.equal(loaded.xp, 411);
  assert.deepEqual(g.coreProgress(loaded), { done: 6, total: 81 });
  assert.ok(loaded.mistakes.length > 0, "bank kesalahan lama dipertahankan");
  const queue = g.courseReviewQueue(loaded);
  assert.equal(queue.total, 38);
  assert.equal(queue.block.length, 8);
  assert.equal(queue.waiting, 30);
  const step = g.nextTeacherStep(loaded);
  assert.equal(step.kind, "review");
  const mulai = performance.now();
  const currentId = g.currentCourseNodeId(loaded, step);
  assert.ok(performance.now() - mulai < 1000, "cold Belajar <1 detik");
  const seq = g.courseSequence();
  assert.ok(seq.some((n) => n.id === currentId), "simpul Kamu di sini ada");
  assert.equal(g.currentCourseNodeId(loaded), currentId);
  assert.equal(new Set(seq.map((n) => n.id)).size, seq.length, "tanpa id ganda");
  // Antrean hanya dari bank kesalahan lama tetap membuka peta.
  const legacyOnly = { ...loaded, srs: [] };
  const legacyStep = g.nextTeacherStep(legacyOnly);
  assert.equal(legacyStep.kind, "review");
  assert.ok(seq.some((n) => n.id === g.currentCourseNodeId(legacyOnly, legacyStep)));
  // Iteratif berbatas, kedua sumber antrean dikosongkan.
  const game = read("../src/game.ts");
  assert.ok(!game.includes("return currentCourseNodeId("), "tanpa rekursi diri");
  assert.ok(game.includes("nextTeacherStep({ ...s, srs: [], mistakes: [] })"));
  assert.ok(game.includes("for (let jaga = 0; jaga < 4; jaga += 1)"));
  const app = read("../src/App.tsx") + read("../src/LearnTab.tsx") + read("../src/LessonIntro.tsx");
  assert.ok(app.includes("bingkai"), "boundary menyebut fungsi penyebab");
  const peta89 = read("../src/LearnTab.tsx");
  assert.ok(peta89.includes("const nodesByStage = useMemo("), "grup tahap sekali hitung");
  assert.ok(peta89.includes("const currentId = useMemo("), "simpul saat ini dimemo");
  assert.equal(g.EXAM_PASS_SCORE, 70);
});

test("r95 Belajar/pengantar langsung + peta ringkas: legenda dilipat", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const app = read("../src/App.tsx");
  assert.ok(app.includes('import { LearnScreen } from "./LearnTab";'), "tab Belajar impor langsung r95");
  assert.ok(app.includes('import { LessonIntro } from "./LessonIntro";'), "pengantar impor langsung r95");
  assert.ok(app.includes("LearnFallback"), "fallback langkah bisa diketuk");
  assert.ok(!app.includes("function CourseScreen"), "peta keluar dari App");
  assert.ok(!read("../src/wordbank.ts").includes('from "./freqbank"'), "freqbank keluar chunk awal");
  assert.ok(!read("../src/curriculum.ts").includes("export const RUMUS"), "rumus keluar kurikulum awal");
  const shell = read("../src/Shell.tsx");
  assert.ok(!shell.includes("perangkatLemah"), "deteksi HP lemah dicabut r95");
  assert.ok(!shell.includes("eq-shell"), "snapshot/antrean shell dicabut r95");
  const peta = read("../src/LearnTab.tsx");
  assert.ok(peta.includes("legendaOpen"), "legenda dilipat");
  assert.ok(peta.includes('aria-label="Arti warna simpul peta"'), "tombol bantuan legenda");
  assert.ok(peta.includes("footer DALAM ALIRAN"), "r92 bar Lanjut footer dalam aliran, simpul tidak tertutup");
  assert.ok(peta.includes("Kamu di sini"), "tanda posisi ala Duolingo");
  assert.equal(g.EXAM_PASS_SCORE, 70);
});


test("r92 peta rapi + Beranda mengisi layar: jalur titik tepi simpul, geometri tepat, HP sentuh ringan", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const peta = read("../src/LearnTab.tsx");
  assert.ok(peta.includes("MAP_OFFSETS = [0, 34, 54, 34, 0, -34, -54, -34]"), "offset berkelok r92");
  assert.ok(peta.includes("MAP_ROW = 96"), "baris r98 padat cukup label");
  assert.ok(peta.includes('data-map-trail="true"'), "jalur titik penghubung");
  assert.ok(peta.includes("eq-map-trail"), "kelas jalur titik");
  assert.ok(peta.includes("text-[12px] font-bold leading-[1.15]"), "label r92 beralas latar, tidak tumpah");
  assert.ok(!peta.includes("(bonus || ujianTahap)"), "r92 pill status dihapus");
  assert.ok(peta.includes("const JENDELA_PETA = 11;"), "jendela virtualisasi r98");
  assert.ok(peta.includes("layoutPeta"), "geometri tetap");
  assert.ok(peta.includes("eq-map-spacer"), "spacer simpul hantu");
  assert.ok(peta.includes("backgroundPositionY"), "spacer sejajar geometri");
  assert.ok(!peta.includes("(1 - frac)"), "tanpa fraksi scrollHeight");
  assert.ok(peta.includes("stageStats"), "statistik tahap dimemo");
  assert.equal(g.courseSequence(), g.courseSequence(), "courseSequence ter-cache");
  const theme = read("../src/theme.css");
  assert.ok(theme.includes(".eq-map-trail"), "CSS jalur titik");
  assert.ok(theme.includes(".eq-map-spacer"), "CSS spacer hantu");
  assert.ok(theme.includes(".anim-pulse-ring::after { animation: none;"), "ring statis HP sentuh");
  assert.ok(theme.includes(".music-bars span { animation: none;"), "bar musik diam HP sentuh");
  assert.ok(read("../src/Mascot.tsx").includes('loading={priority ? "eager" : "lazy"}'), "gambar prioritas eager");
  assert.ok(peta.includes('<Mascot size={30} mood="encourage" priority />'), "Qori kepala peta prioritas");
  assert.ok(!peta.includes("shadow-lg"), "shadow blur peta dihapus");
  const app = read("../src/App.tsx");
  assert.ok(app.includes("{[0, 34, 54, 34, 0].map"), "fallback peta berkelok sama");
  assert.ok(!app.includes("shadow-[0_-4px_18px"), "shadow blur menu bawah dihapus");
});


test("r95 Beranda awal satu layout, tanpa keep-alive/preload", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"));
  const shell = read("../src/Shell.tsx");
  assert.ok(shell.includes("BerandaLayout"), "satu layout Beranda shell + aplikasi penuh");
  assert.ok(shell.includes("StatusHeader"), "kepala bersama shell + aplikasi");
  assert.ok(shell.includes("BottomNav"), "menu bawah bersama shell + aplikasi");
  assert.ok(!shell.includes("deviceMemory"), "deteksi HP lemah dicabut r95");
  assert.ok(!shell.includes("Profil · Progres"), "grid generik + teks kepotong hilang");
  assert.ok(!shell.includes("eq-home-hero eq-hero flex min-h-0 flex-1"), "hero tidak lentur raksasa r95");
  assert.ok(!shell.includes('<div className="min-h-2 flex-1"'), "spacer kosong tengah hero dicabut r95");
  const app = read("../src/App.tsx");
  assert.ok(app.includes("berandaData"), "isi Beranda satu sumber");
  assert.ok(!app.includes("learnVisited"), "keep-alive Belajar dicabut r95");
  assert.ok(app.includes("pendingStudyRef.current < 60"), "flush menit 60 detik r100");
  assert.ok(!app.includes("deviceMemory"), "preload/deteksi HP lemah dicabut r95");
  const peta = read("../src/LearnTab.tsx");
  assert.ok(peta.includes("memo"), "simpul peta memo");
  assert.ok(read("../src/theme.css").includes("contain: strict"), "spacer peta contain strict");
});

test("r96 regresi screenshot HP: blank dua kata, cerita natural, keyboard tidak menimpa", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const ex = await import("../src/exercises.ts");
  // Blank satu garis jawaban dua kata (persis screenshot).
  assert.equal(ex.garisKosongUntuk("turn left"), "____ ____");
  assert.equal(ex.garisKosongUntuk("left"), "____");
  assert.equal(ex.sebutanJumlahKata("turn left"), "dua kata");
  assert.equal(ex.sebutanJumlahKata("left"), "satu kata");
  assert.equal(
    ex.blankWordInSentence("Turn left at the bank.", "turn left"),
    "____ ____ at the bank.");
  assert.equal(
    ex.blankWordInSentence("He turned left yesterday.", "turn left"),
    "He ____ ____ yesterday.");
  // Cerita: pola nonsense persis screenshot dilarang di semua data.
  const cerita = read("../src/vocabstories.ts");
  for (const pola of [
    "Turn left this week", "Turn left my hand", "The week is music",
    "soft music rewards him", "holds his hand carefully",
  ]) assert.ok(!cerita.includes(pola), `nonsense hilang: ${pola}`);
  assert.ok(cerita.includes("turns left at the gate"), "kalimat cerita natural");
  // Keyboard: fokus block end + avatar ringkas saat keyboard naik.
  const kb = read("../src/keyboard.ts");
  assert.ok(kb.includes('block: "end"'), "fokus kotak ketik di atas keyboard");
  assert.ok(!kb.includes('block: "center"'), "center menimpa gelembung dicabut");
  const runner = read("../src/LessonRunner.tsx");
  assert.ok(runner.includes("keyboard > 0 ? 28 : 36"), "avatar ringkas saat keyboard");
});

test("r97 Guru AI Di Warung: rubrik lokal, state aditif, AI sebut jawaban murid", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const guru = await import("../src/guru-ai.ts");
  const stateMod = await import("../src/guru-ai-state.ts");
  // Rubrik lokal otoritas: can has salah, variasi sopan wajar benar.
  assert.equal(
    guru.evaluateGuruAiAnswer("practice-can", "Can I has a glass of water, please?").verdict,
    "wrong");
  assert.equal(
    guru.evaluateGuruAiAnswer("practice-bread", "I would like bread, please.").verdict,
    "correct");
  assert.equal(
    guru.evaluateGuruAiAnswer("simulation-price", "How much does it cost?").verdict,
    "correct");
  // State lama tanpa field Guru AI tetap terbaca, mulai kosong.
  const lama = normalizeState({ xp: 10 });
  assert.equal(lama.guruAiWarung.step, "intro");
  assert.equal(normalizeState(null).guruAiWarung.step, "intro");
  assert.ok(stateMod.guruAiEntryLabel(stateMod.defaultGuruAiProgress()).title.length > 0);
  // Normalizer AI website + server: generik tanpa jawaban murid ditolak.
  const { normalizeGuruAiFeedback } = await import("../src/api.ts");
  const ai = await import("../api/ai.js?r97");
  for (const fn of [normalizeGuruAiFeedback, ai.normalizeGuruAiFeedback]) {
    assert.equal(fn(
      { feedback_id: "Bagus sekali, lanjutkan ya.", socratic_question_id: "Siap lanjut?" },
      "Can I has water?"), null);
    assert.ok(fn(
      { feedback_id: "Di jawabanmu “Can I has water?” kata sesudah can masih has.",
        socratic_question_id: "Sesudah can, kata apa yang dipakai?" },
      "Can I has water?"));
  }
  // Entry satu pintu di Latihan + banner simpan gagal persisten.
  const app = read("../src/App.tsx");
  assert.ok(app.includes("onOpenGuruAi"), "entry Guru AI di Latihan");
  assert.ok(app.includes("Coba Simpan Lagi"), "banner simpan gagal r97");
  assert.ok(read("../src/api.ts").includes('kind: "guru-ai-feedback"'),
    "api website memanggil AI bawaan Guru AI");
  assert.ok(read("../api/ai.js").includes('body.kind === "guru-ai-feedback"'),
    "server website melayani Guru AI");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"),
    "cache SW r97");
});


test("r98 P0 vision r97: rice fields timeout, bocor have, Rangkuman, BBC, peta, leave", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"),
    "cache SW r98");
  // Rice fields: parafrase wajar tidak dihukum AI timeout; kunci selalu tampil.
  const ex = await import("../src/exercises.ts");
  const kunci = "Our village is surrounded by rice fields";
  assert.equal(ex.timeoutFallbackBenar(kunci, [], "Rice fields surround our village"), true);
  assert.equal(ex.timeoutFallbackBenar(kunci, [], "There are rice fields around our village"), true);
  assert.equal(ex.timeoutFallbackBenar(kunci, [], "I like rice"), false);
  assert.equal(ex.timeoutFallbackBenar(kunci, [], "The village is big"), false);
  const isi = ex.ringkasUmpanBalik(
    { id: "r98", type: "typing", instruction: "Tulis dalam bahasa Inggris",
      prompt: "Desa kami dikelilingi sawah", answer: kunci, explain: "Sawah = rice fields." },
    { correct: false,
      note: "AI pemeriksa tidak menjawab dalam 2 detik, jadi jawaban ini diputuskan pemeriksa lokal menurut kunci." });
  assert.ok(isi.includes("Jawaban yang tepat") && isi.includes(kunci), "kunci tampil saat timeout");
  assert.ok(!ex.ringkasUmpanBalik(
    { explain: 'Bagus! "This is my class" artinya "Ini kelas saya".' },
    { correct: false, skipped: true }).includes("Bagus"),
    "soal parsial tanpa kunci tidak crash");
  // Bocor have: petunjuk 1-3 tidak menulis have, petunjuk 4 mengungkap.
  const guru = await import("../src/guru-ai.ts");
  for (const id of ["practice-can", "review-can", "explain-water"]) {
    const hints = guru.guruAiHints(id);
    for (const h of hints.slice(0, 3)) assert.ok(!h.toLowerCase().includes("have"), `${id}: ${h}`);
    assert.ok(hints[3].toLowerCase().includes("have"), `${id} petunjuk 4 mengungkap`);
  }
  // Panduan bunyi leave/have benar.
  const { pronounceGuide } = await import("../src/pronounce.ts");
  assert.equal(pronounceGuide("leave"), "liv");
  assert.equal(pronounceGuide("leaves"), "livz");
  assert.equal(pronounceGuide("have"), "hev");
  assert.equal(pronounceGuide("has"), "hez");
  // Rangkuman dwell + BBC dari Perpustakaan + peta padat.
  const video = read("../src/VideoTutorial.tsx");
  assert.ok(video.includes("dwellMs"), "Rangkuman dwell minimum");
  assert.ok(video.includes("Ulangi dari awal"), "Rangkuman bisa diulang");
  assert.ok(video.includes("initialSearch"), "pencarian awal BBC");
  assert.ok(video.includes("{!cari.trim() && ("), "intro/chip disembunyikan saat mencari");
  const app = read("../src/App.tsx");
  assert.ok(app.includes("initialSearch={videoSearch}"), "App meneruskan pencarian BBC");
  const peta = read("../src/LearnTab.tsx");
  assert.ok(peta.includes("onOpenVideo(query.trim())"), "Perpustakaan BBC membuka Video Tutorial");
  assert.ok(peta.includes("clientHeight * 0.68"), "posisi peta 68% wadah");
  assert.ok(peta.includes("const JENDELA_PETA = 11;"), "jendela peta r98");
  assert.ok(read("../src/theme.css").includes("background-size: 248px 768px"), "spacer peta 768px");
});

test("r99+r100 latihan diajarkan, farm XP tertutup, cerita/peta/audio tidak bocor", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("belajar-bahasa-inggris-2027.01.02-r103"),
    "cache SW r100");
  // r99: pemula 1 pelajaran, bank/verb hanya kata diajarkan.
  const { CORE_PATH, TEACHER_CHECKPOINTS } = await import("../src/curriculum.ts");
  const ex = await import("../src/exercises.ts");
  const pool = CORE_PATH.slice(0, 1);
  const taught = new Set(pool.flatMap((l) => l.vocab.map((w) => w.en.toLowerCase())));
  for (let seed = 0; seed < 10; seed++) {
    for (const mode of ["quick", "challenge"]) {
      const sesi = ex.practiceExercises({
        mode, count: mode === "quick" ? 6 : 10, lessons: pool,
        focusLessonId: pool[0].id, difficulty: 0, seed: `r99-${mode}-${seed}`,
      });
      assert.equal(sesi.length, mode === "quick" ? 6 : 10);
      for (const e of sesi) {
        if (e.tag === "bank" || e.tag === "verb") {
          assert.ok(taught.has((e.mistakeEn ?? "").toLowerCase()),
            `kata asing teruji: ${e.mistakeEn}`);
        }
      }
    }
  }
  const app = read("../src/App.tsx");
  assert.ok(app.includes("taughtWords: current.vocabLearned"), "App meneruskan kata diajarkan");
  assert.ok(!app.includes("state.today.seconds > 0 ? 4 : 0"), "bar 0 menit tidak mengaku 4 persen");
  // r100 farm XP: prompt cepat/pendek/ulangan 0, kalimat sendiri +5, cap bersama 25.
  assert.equal(g.xpNgobrolBebas({ tutorXpHariIni: 0,
    pesan: "Hello! I want to practice English.", pesanPenggunaHariIni: [],
    dariPromptCepat: true }), 0);
  for (const pesan of ["a", "hello", "a a a", "yes yes yes"]) {
    assert.equal(g.xpNgobrolBebas({ tutorXpHariIni: 0, pesan,
      pesanPenggunaHariIni: [] }), 0, pesan);
  }
  assert.equal(g.xpNgobrolBebas({ tutorXpHariIni: 0,
    pesan: "I am hungry today", pesanPenggunaHariIni: [] }), 5);
  assert.equal(g.xpNgobrolBebas({ tutorXpHariIni: 5,
    pesan: "I am hungry today!", pesanPenggunaHariIni: ["I am hungry today"] }), 0);
  assert.equal(g.xpNgobrolBebas({ tutorXpHariIni: 23,
    pesan: "I want to learn English", pesanPenggunaHariIni: [] }), 2);
  assert.equal(g.xpEvaluasiBicara({ tutorXpHariIni: 25, transkrip: "I am hungry today" }), 0);
  assert.equal(g.xpEvaluasiBicara({ tutorXpHariIni: 20, transkrip: "I am hungry today" }), 5);
  assert.equal(g.xpEvaluasiBicara({ tutorXpHariIni: 0, transkrip: "hello" }), 0);
  // Cerita tidak bocor sebelum menjawab; ringkasan di pembahasan.
  const { VOCAB_STORIES } = await import("../src/vocabstories.ts");
  let diperiksa = 0;
  for (const cp of TEACHER_CHECKPOINTS.filter((c) => c.kind === "kata")) {
    const story = VOCAB_STORIES[cp.id];
    if (!story) continue;
    const sesi = ex.kataFrekuensiExercises(cp, story, VOCAB_STORIES);
    const baca = sesi[0];
    if (!baca?.cerita) continue;
    diperiksa += 1;
    const kejadian = baca.cerita.kejadian.toLowerCase();
    const kataKunci = baca.answer.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    if (kataKunci.length > 0) {
      assert.ok(!kataKunci.every((w) => kejadian.includes(w)),
        `kejadian membocorkan kunci ${baca.answer}`);
    }
    assert.ok(baca.explain.includes("Ringkasan kejadiannya:"));
    for (const e of sesi.filter((x) => x.type === "typing")) {
      assert.ok(!(e.ajar ?? "").includes("Dibaca:"), "petunjuk tanpa panduan bunyi jawaban");
    }
  }
  assert.ok(diperiksa > 300, `cerita diperiksa ${diperiksa}`);
  // Angka tidak loncat, kunci Guru AI tidak selalu A, peta terbaca, audio tidak melompat.
  assert.ok(app.includes("pendingStudyRef.current < 60"));
  assert.ok(!app.includes("pendingStudyRef.current < 300"));
  assert.ok(read("../src/LessonRunner.tsx").includes('!e.id.endsWith("-retry")'));
  const guru = await import("../src/guru-ai.ts");
  assert.deepEqual(
    guru.GURU_AI_DIAGNOSIS.map((d) => d.options.indexOf(d.answer)), [1, 2, 3],
    "kunci diagnosis Guru AI bervariasi B/C/D, bukan selalu A");
  assert.equal(guru.GURU_AI_REASON.options.indexOf(guru.GURU_AI_REASON.answer), 1,
    "kunci alasan Guru AI di B");
  const theme = read("../src/theme.css");
  assert.ok(theme.includes(".eq-map-scroll"), "tepi peta memudar");
  assert.ok(theme.includes("background-size: 10px 6px"), "titik jalur peta rapat");
  const speech = read("../src/speech.ts");
  assert.ok(speech.includes("if (!advanced && !started) advance()"), "audio tidak melompati segmen berbunyi");
  assert.ok(speech.includes("bunyiSatuPun"), "senyap total jujur");
});

test("r101 P0 audit vision r100: farm pengulangan habis, search One Minute ketemu, peta tersambung", async () => {
  const fs = await import("node:fs");
  const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  // Hadiah pengulangan judul sama hari sama: penuh, separuh,
  // seperempat, lalu 0 — tidak berlantai selamanya.
  assert.equal(g.hadiahPengulangan(20, 0), 20);
  assert.equal(g.hadiahPengulangan(20, 1), 10);
  assert.equal(g.hadiahPengulangan(20, 2), 5);
  assert.equal(g.hadiahPengulangan(20, 3), 0);
  assert.equal(g.hadiahPengulangan(20, 9), 0);
  const hariIni = g.todayKey();
  assert.equal(g.pengulanganJudulHariIni(
    [{ date: hariIni, title: "Reading: X" }, { date: "2000-01-01", title: "Reading: X" }],
    "Reading: X"), 1);
  const app = read("../src/App.tsx");
  assert.ok(app.includes("hadiahPengulangan(xp, repeatsToday)"), "sesi anti-farm");
  assert.ok(app.includes("XP pengulangan materi ini hari ini sudah habis"), "layar selesai jujur");
  // Search video per kata + sinonim: contoh persis audit.
  const vt = await import("../src/VideoTutorial.tsx");
  assert.ok(vt.cariVideo(vt.VIDEO_TUTORIAL, "One Minute").length >= 8, "One Minute ketemu");
  assert.ok(vt.cariVideo(vt.VIDEO_TUTORIAL, "1 minute").length >= 8, "1 minute ketemu");
  assert.ok(vt.cariVideo(vt.VIDEO_TUTORIAL, "BBC grammar").length >= 1, "BBC grammar ketemu");
  // Peta: jalur tersambung di gerbang tahap, wilayah selesai hijau.
  const learn = read("../src/LearnTab.tsx");
  assert.ok(learn.includes("eq-map-spacer-selesai"), "spacer wilayah selesai");
  assert.ok(read("../src/theme.css").includes(".eq-map-spacer-selesai"), "gaya spacer selesai");
  assert.ok(read("../public/sw.js").includes("2027.01.02-r103"), "cache SW r101");
});

test("r103 Guru AI ikut cara murid + audit menyeluruh materi", async () => {
  const fs = await import("node:fs");
  const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  const g = await import("../src/game.ts");
  assert.equal(g.APP_VERSION, "2027.01.02-r103");
  assert.ok(read("../public/sw.js").includes("2027.01.02-r103"), "cache SW r103");
  const guru = await import("../src/guru-ai.ts");
  // Contoh persis screenshot: betul, acuan kalimat murid sendiri
  // yang dirapikan + pasangan Indonesia, bukan diganti pola lain.
  const ev = guru.evaluateGuruAiAnswer(
    "simulation-fried-rice", "can I have fried rice please");
  assert.equal(ev.verdict, "correct");
  assert.equal(ev.correction, "Can I have fried rice, please?");
  assert.equal(ev.correctionId, "Boleh saya minta nasi goreng?");
  assert.ok(ev.explanation.length <= 80);
  assert.ok(!ev.explanation.toLowerCase().includes("kata kerja"));
  // Hampir betul tanpa please / can has: pola yang sama.
  const near = guru.evaluateGuruAiAnswer("simulation-fried-rice", "Can I have fried rice");
  assert.equal(near.verdict, "near");
  assert.equal(near.correction, "Can I have fried rice, please?");
  const wrong = guru.evaluateGuruAiAnswer("explain-water", "Can I has fried rice, please?");
  assert.equal(wrong.verdict, "wrong");
  assert.equal(wrong.correction, "Can I have fried rice, please?");
  // Tanya harga benda yang sedang dibicarakan diterima.
  assert.equal(guru.evaluateGuruAiAnswer("review-price", "How much is the tea?").verdict, "correct");
  assert.equal(guru.evaluateGuruAiAnswer("simulation-price", "How much is the fried rice?").verdict, "correct");
  assert.equal(guru.evaluateGuruAiAnswer("simulation-price", "How much?").verdict, "correct");
  assert.equal(guru.evaluateGuruAiAnswer("review-price", "How many is the tea?").verdict, "wrong");
  // Setiap soal acuan Inggris DAN Indonesia.
  for (const [promptId, answer] of [
    ["diagnosis-order", "I am hungry and tired today."],
    ["diagnosis-can", "has"], ["diagnosis-price", "Di mana warungnya?"],
    ["explain-water", "fried rice"], ["practice-can", "has"],
    ["practice-bread", "bread"], ["simulation-price", "How many is it?"],
    ["review-tea", "tea"], ["review-can", "having"], ["review-price", "tea"],
  ]) {
    const e = guru.evaluateGuruAiAnswer(promptId, answer);
    assert.ok(e.correction.length > 0, promptId);
    assert.ok(e.correctionId.length > 0, promptId);
  }
  // Gerbang penjelasan AI di klien website DAN endpoint server:
  // bertele-tele/istilah sulit/pindah benda ditolak.
  const api = await import("../src/api.ts");
  const panjang = { feedback_id: "Kamu menulis has dan itu salah karena sesudah can kata kerja harus kembali ke bentuk dasar supaya kalimatmu terdengar sopan dan benar di warung ini ya sekarang juga coba lagi pelan pelan saja dulu", socratic_question_id: "Sesudah can, kata apa yang dipakai?" };
  assert.equal(api.normalizeGuruAiFeedback(panjang, "Can I has water?", "practice-can", "wrong"), null);
  const pindah = { feedback_id: "Kamu menulis has. Sesudah can, pakai have.", socratic_question_id: "Sekarang pesan teh ya?" };
  assert.equal(api.normalizeGuruAiFeedback(pindah, "Can I has water?", "practice-can", "wrong"), null);
  const bagus = { feedback_id: "Kamu menulis has. Sesudah can, pakai have.", socratic_question_id: "Sesudah can, kata apa yang dipakai?" };
  assert.ok(api.normalizeGuruAiFeedback(bagus, "Can I has water?", "practice-can", "wrong"));
  const aiJs = read("../api/ai.js");
  assert.ok(aiJs.includes("words > 28"), "gerbang server words");
  assert.ok(aiJs.includes("kata kerja|bentuk dasar"), "gerbang server jargon");
  assert.ok(aiJs.includes("DILARANG memberi soal, tugas, atau contoh baru"), "prompt server nyambung");
  assert.ok(read("../src/api.ts").includes("di bawah 25 kata"), "prompt klien pendek");
  // Sapaan Inggris konsisten: contoh persis The Lost Goat.
  const { READINGS } = await import("../src/reading.ts");
  const goat = READINGS.find((r) => r.title === "The Lost Goat");
  assert.ok(goat, "The Lost Goat ada");
  assert.ok(goat.paragraphs[0].includes("Mr Salim kept five goats"));
  assert.ok(!goat.paragraphs.join(" ").includes("Pak Salim"));
  assert.equal(goat.gloss[0].en, "Mr");
  assert.ok(goat.gloss[0].id.includes("Pak"));
  const HONORIFIC = /\b(Pak|Bu|Ibu|Bapak|Mas|Mbak|Kak) [A-Z][a-z]+/;
  for (const r of READINGS) {
    assert.ok(!HONORIFIC.test(r.paragraphs.join(" ")), r.id);
    assert.ok(!HONORIFIC.test(r.modelSummary), r.id);
    assert.ok(!/\bwarung\b/i.test(r.paragraphs.join(" ")), r.id);
  }
  const { LISTENINGS } = await import("../src/listening.ts");
  for (const l of LISTENINGS) {
    for (const line of l.lines) {
      assert.ok(!HONORIFIC.test(line.en), l.id);
      assert.ok(!HONORIFIC.test(line.speaker), l.id);
    }
  }
  const { WRITING_TASKS } = await import("../src/writing.ts");
  for (const t of WRITING_TASKS) {
    assert.ok(!HONORIFIC.test(t.model), t.id);
  }
  // Pengecoh ambigu: detail jam/angka tak disebut kunci ditolak.
  const exercises = read("../src/exercises.ts");
  assert.ok(exercises.includes("r103 audit menyeluruh"));
  assert.ok(exercises.includes("detailBaru"));
});
