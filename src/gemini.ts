// Integrasi Gemini untuk Belajar Bahasa Inggris standalone.
// Pengguna cukup menempel API key — tanpa nama key, tanpa nama model.
// Mendukung format lama "AIza…" dan format baru "AQ.…". Prefix bukan bukti
// valid: koneksi selalu diuji nyata (daftar model + generateContent kecil).
// Key dikirim lewat header x-goog-api-key ke endpoint resmi Google saja,
// tidak pernah ditulis ke log, kode sumber, atau repository.

export type KeyFormat = "AIza" | "AQ" | "lain";

export function detectKeyFormat(raw: string): KeyFormat {
  const key = raw.trim();
  if (key.startsWith("AIza")) return "AIza";
  if (key.startsWith("AQ.") || key.startsWith("AQ")) return "AQ";
  return "lain";
}

/**
 * Ambil key dari apa pun yang ditempel pengguna. Pemula sering menyalin
 * sebaris teks utuh dari Google AI Studio (mis. "API key: AIza…"), bukan
 * key-nya saja — jangan sampai itu ditolak mentah-mentah.
 * Mengembalikan null bila tidak ada pola key yang dikenali.
 */
export function extractKey(raw: string): string | null {
  const text = raw.trim();
  const aiza = text.match(/AIza[0-9A-Za-z_-]{10,}/);
  if (aiza) return aiza[0];
  const aq = text.match(/AQ\.[0-9A-Za-z._-]{10,}/);
  if (aq) return aq[0];
  const compact = text.replace(/\s+/g, "");
  // Tempelan bersih satu token panjang: terima apa adanya (format lain tetap
  // dikonfirmasi ke pengguna di UI sebelum disimpan). Token pendek seperti
  // kalimat biasa bukan key.
  if (compact.length >= 20 && !/[^\w.\-]/.test(compact)) return compact;
  return null;
}

export function maskKey(raw: string): string {
  const key = raw.trim();
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export interface GeminiModel {
  name: string;
  supportedGenerationMethods?: string[];
}

/**
 * Skor kecepatan model (r21). Keluhan nyata pengguna: Qori "lama banget"
 * menjawab. Penyebab utamanya bukan internet: model Flash/Pro generasi
 * 2.5/3.x BERPIKIR (thinking) secara bawaan sebelum menjawab. Untuk tutor
 * pemula berjawaban pendek yang dibutuhkan model tercepat: Flash-Lite
 * dulu, lalu Flash, model lain, Pro paling akhir; preview turun jauh.
 * Sama persis dengan server Muse (server/src/gemini.ts).
 */
export function geminiSpeedScore(name: string): number {
  const n = name.toLowerCase();
  const match = n.match(/gemini-(\d+(?:\.\d+)?)/);
  const version = match ? Number(match[1]) : 3; // alias -latest = generasi baru
  let score = 100;
  if (n.includes("flash-lite")) score = 300;
  else if (n.includes("flash")) score = 200;
  else if (n.includes("pro")) score = 0;
  score += Math.min(60, version * 10);
  if (n.includes("preview") || n.includes("exp")) score -= 70;
  if (n.endsWith("-latest")) score += 2;
  if (/-\d{2}-\d{4}$/.test(n)) score -= 3;
  return score;
}

/** Urutkan nama model dari yang tercepat untuk tutor. */
export function rankGeminiModelNames(names: string[]): string[] {
  return [...new Set(names)].sort(
    (a, b) => geminiSpeedScore(b) - geminiSpeedScore(a) || a.localeCompare(b),
  );
}

/** Urutkan model text-generation yang tersedia, tercepat dulu; jangan hardcode model mati. */
export function rankModels(models: GeminiModel[]): string[] {
  return rankGeminiModelNames(models
    .map((m) => ({ id: m.name.replace(/^models\//, ""), methods: m.supportedGenerationMethods ?? [] }))
    .filter((m) => m.methods.includes("generateContent"))
    .filter((m) => !/embedding|aqa|imagen|veo|tts|audio|image|live|computer-use|robotics|lyria|nano-banana/i.test(m.id))
    .map((m) => m.id));
}

/** Pilih model text-generation tercepat yang tersedia. */
export function pickModel(models: GeminiModel[]): string | null {
  return rankModels(models)[0] ?? null;
}

/**
 * Matikan / minimalkan "thinking" model (r21) — perbaikan kecepatan
 * terbesarnya. Dokumentasi Gemini (dicek 2026-12-21): 2.5 Flash/Lite
 * bisa thinkingBudget 0, 2.5 Pro minimum 128; generasi 3+/4 memakai
 * thinkingLevel ("minimal" di Flash-Lite, "low" untuk yang lain; model
 * yang menolak memberi 400 dan panggilan diulang tanpa thinking).
 */
export function fastThinkingConfig(
  model: string,
): { thinkingBudget: number } | { thinkingLevel: string } | undefined {
  const n = model.toLowerCase();
  const match = n.match(/gemini-(\d+(?:\.\d+)?)/);
  const version = match ? Number(match[1]) : null;
  if (version === 2.5) {
    return n.includes("pro") ? { thinkingBudget: 128 } : { thinkingBudget: 0 };
  }
  if (version !== null && version < 2.5) return undefined;
  return { thinkingLevel: n.includes("flash-lite") ? "minimal" : "low" };
}

/** Batas waktu satu percobaan dan total satu jawaban (r21). Dulu 30 detik
 *  per model x 4 model x semua key — bisa ber menit-menit. Sekarang satu
 *  percobaan maks. 12 detik, seluruh jawaban maks. 25 detik, lalu gagal
 *  dengan penjelasan + tombol coba lagi. */
export const AI_ATTEMPT_TIMEOUT_MS = 9_000;
export const AI_TOTAL_BUDGET_MS = 20_000;
/** r26: satu tenggat total 20 detik per jawaban tutor — key pengguna
 *  12 detik pertama, sisanya fallback, tidak ditumpuk. Sama dengan
 *  server Muse. */
export const AI_USER_KEY_BUDGET_MS = 12_000;
export const AI_COACH_TOTAL_BUDGET_MS = 30_000;
export const AI_COACH_USER_KEY_BUDGET_MS = 18_000;
/** r26/r33: model pertama 2,5 detik belum menjawab → model kedua jalan
 *  bersamaan, yang selesai duluan dipakai, yang kalah dibatalkan.
 *  Terukur live jawaban normal 0,7-2,7 detik; hedge 3,5 detik terlalu
 *  sabar untuk ekor lambatnya. */
export const AI_HEDGE_DELAY_MS = 2_500;

export interface AiCallOptions {
  json?: boolean;
  maxOutputTokens?: number;
  deadline?: number;
  budgetMs?: number;
  signal?: AbortSignal;
  hedgeDelayMs?: number;
}

/**
 * Urutan coba model (r26): daftar tersimpan dari tes koneksi sudah
 * menaruh model terukur tercepat di depan — jangan dibuang dengan
 * mengurut ulang menurut nama. Pengecualian daftar lama yang menaruh
 * Pro/preview di depan: Flash/Flash-Lite non-preview jalan duluan.
 */
export function orderGeminiModels(
  preferredModel: string | null,
  knownModels: string[],
): string[] {
  const stored = [...new Set(
    [preferredModel, ...knownModels].filter(Boolean) as string[])];
  const first = stored[0];
  if (!first || !/pro|preview|exp/i.test(first)) return stored;
  const fast = rankGeminiModelNames(stored)
    .find((m) => !/pro|preview|exp/i.test(m));
  if (!fast || fast === first) return stored;
  // Model lambat (Pro/preview) turun ke belakang semua, bukan cuma
  // posisi pertama, supaya fallback tidak jatuh ke Pro sebelum Flash.
  return [
    fast,
    ...stored.filter((m) => m !== fast && !/pro|preview|exp/i.test(m)),
    ...stored.filter((m) => /pro|preview|exp/i.test(m)),
  ];
}

export function errorDiagnostic(status: number | null): { title: string; fix: string } {
  if (status === null) return { title: "Tidak ada koneksi internet", fix: "Periksa internetmu, lalu tekan Tes lagi. Latihan biasa tetap bisa jalan offline." };
  if (status === 400) return { title: "Permintaan ditolak (400)", fix: "Key mungkin terpotong saat ditempel. Salin ulang seluruh key dari Google AI Studio, lalu tes lagi." };
  if (status === 401) return { title: "API key tidak dikenali (401)", fix: "Periksa key-nya: salin ulang dari Google AI Studio > API keys. Pastikan tidak ada spasi di awal/akhir." };
  if (status === 403) return { title: "Akses ditolak (403)", fix: "Proyek Google-mu mungkin belum mengaktifkan Gemini API, atau key dibatasi. Buka Google AI Studio, buat key baru, lalu tempel di sini." };
  if (status === 404) return { title: "Model tidak ditemukan (404)", fix: "Model untuk key ini berubah di sisi Google. Buka Profil > Qori AI (Gemini), tekan Tes pada key-mu — aplikasi akan mencari model baru yang tersedia." };
  if (status === 429) return { title: "Batas penggunaan tercapai (429)", fix: "Kuota gratis hari ini habis untuk proyek key ini. Tunggu besok, atau pakai key dari proyek lain. Latihan tanpa AI tetap jalan." };
  if (status >= 500) return { title: `Server Google bermasalah (${status})`, fix: "Ini gangguan di sisi Google, bukan key-mu. Tunggu beberapa menit lalu tes lagi." };
  return { title: `Error ${status}`, fix: "Coba tes lagi. Kalau terus gagal, buat key baru di Google AI Studio." };
}

const BASE = "https://generativelanguage.googleapis.com/v1beta";

/** Penanda khusus: Google tidak menjawab dalam batas waktu (bukan "tidak ada internet"). */
export class GeminiTimeoutError extends Error {
  constructor() { super("timeout"); this.name = "GeminiTimeoutError"; }
}

export function timeoutDiagnostic(seconds = 12): { title: string; fix: string } {
  return {
    title: `Google lama menjawab (lebih dari ${seconds} detik)`,
    fix: "Server Google atau koneksimu sedang lambat — ini bukan salah key-mu, dan aplikasi sudah berhenti menunggu supaya kamu tidak digantung. Tekan Coba lagi, biasanya percobaan berikutnya jauh lebih cepat. Kalau sering begini, periksa sinyal internetmu.",
  };
}

async function geminiFetch(
  key: string, path: string, init?: RequestInit, timeoutMs = AI_ATTEMPT_TIMEOUT_MS,
  externalSignal?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  try {
    return await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key.replace(/\s+/g, ""), ...(init?.headers ?? {}) },
    });
  } catch (err) {
    if (timedOut) throw new GeminiTimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

function diagnosticFor(err: unknown): { title: string; fix: string } {
  return err instanceof GeminiTimeoutError ? timeoutDiagnostic() : errorDiagnostic(null);
}

export interface TestResult {
  ok: boolean;
  model?: string;
  /** Semua model teks kompatibel, terurut — untuk fallback model. */
  models?: string[];
  status?: number | null;
  title: string;
  fix?: string;
  testedAt: string;
  /** Waktu jawab panggilan tes model terpilih, bila terukur (r21). */
  latencyMs?: number | null;
}

/** Tes nyata: ambil daftar model, pilih yang cocok, lalu generateContent kecil. */
export async function testGeminiKey(key: string): Promise<TestResult> {
  const testedAt = new Date().toISOString();
  let res: Response;
  try {
    res = await geminiFetch(key, "/models?pageSize=200");
  } catch (err) {
    const d = diagnosticFor(err);
    return { ok: false, status: null, title: d.title, fix: d.fix, testedAt };
  }
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    return { ok: false, status: res.status, title: d.title, fix: d.fix, testedAt };
  }
  const data = (await res.json().catch(() => ({}))) as { models?: GeminiModel[] };
  const models = rankModels(data.models ?? []);
  if (!models.length) {
    return { ok: false, status: 404, models, title: "Tidak ada model teks untuk key ini", fix: "Buat key baru di Google AI Studio dari proyek yang mengaktifkan Gemini API.", testedAt };
  }
  // Daftar model saja tidak cukup: buktikan generateContent jalan DAN
  // ukur kecepatannya (r21). Tiga kandidat tercepat dites bersamaan
  // dengan panggilan mungil; yang menjawab paling cepat yang dipilih.
  const candidates = models.slice(0, 3);
  const results = await Promise.all(candidates.map(async (model) => {
    try {
      const { latencyMs } = await generateWithGemini(
        key, model, "Reply with exactly: OK", { maxOutputTokens: 256 });
      return { model, ok: true as const, latencyMs };
    } catch (err) {
      const status = err instanceof GeminiHttpError ? err.status : null;
      return { model, ok: false as const, status, message: err instanceof Error ? err.message : "" };
    }
  }));
  const winners = results
    .filter((r): r is Extract<typeof r, { ok: true }> => r.ok)
    .sort((a, b) =>
      // Selisih di bawah 150 ms itu derau jaringan: urutan tercepat menang.
      Math.round(a.latencyMs / 150) - Math.round(b.latencyMs / 150)
      || models.indexOf(a.model) - models.indexOf(b.model));
  const winner = winners[0];
  if (winner) {
    return {
      ok: true, model: winner.model,
      models: [winner.model, ...models.filter((m) => m !== winner.model)],
      title: `Terhubung — model ${winner.model}`, testedAt, latencyMs: winner.latencyMs,
    };
  }
  const failures = results.filter((r): r is Extract<typeof r, { ok: false }> => !r.ok);
  const hard = failures.find((f) => f.status !== null && [400, 401, 403, 429].includes(f.status));
  const failure = hard ?? failures[0];
  const d = failure?.status != null ? errorDiagnostic(failure.status) : timeoutDiagnostic();
  return {
    ok: false, status: failure?.status ?? null, model: failure?.model, models,
    title: d.title, fix: d.fix, testedAt, latencyMs: null,
  };
}

/** Error generate dengan status HTTP Google (null = jaringan/timeout). */
export class GeminiHttpError extends Error {
  status: number | null;
  constructor(message: string, status: number | null) {
    super(message);
    this.name = "GeminiHttpError";
    this.status = status;
  }
}

// Model yang pernah menolak thinkingConfig (400) di sesi ini.
const noThinkingModels = new Set<string>();

/** Satu panggilan generateContent disetel cepat: thinking mati/minimal,
 *  panjang jawaban dibatasi, ada batas waktu, JSON diminta sebagai JSON. */
export async function generateWithGemini(
  key: string, model: string, prompt: string, opts?: AiCallOptions,
): Promise<{ text: string; latencyMs: number }> {
  const remaining = opts?.deadline ? opts.deadline - Date.now() : AI_ATTEMPT_TIMEOUT_MS;
  if (remaining <= 500) {
    const d = timeoutDiagnostic(Math.round(AI_TOTAL_BUDGET_MS / 1000));
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, null);
  }
  const timeoutMs = Math.min(AI_ATTEMPT_TIMEOUT_MS, remaining);
  const thinking = noThinkingModels.has(model) ? undefined : fastThinkingConfig(model);
  const call = (withThinking: boolean, callTimeoutMs: number) => {
    const generationConfig: Record<string, unknown> = { temperature: 0.2 };
    if (opts?.json) generationConfig.responseMimeType = "application/json";
    if (opts?.maxOutputTokens) generationConfig.maxOutputTokens = opts.maxOutputTokens;
    if (withThinking && thinking) generationConfig.thinkingConfig = thinking;
    return geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        ...(Object.keys(generationConfig).length ? { generationConfig } : {}),
      }),
    }, callTimeoutMs, opts?.signal);
  };
  const started = Date.now();
  let res: Response;
  try {
    res = await call(true, timeoutMs);
    if (res.status === 400 && thinking) {
      // Sebagian model menolak level/budget thinking tertentu — bukan key
      // rusak. Ulangi sekali tanpa thinkingConfig dan ingat modelnya.
      // Retry tidak dapat jatah waktu baru (r26).
      noThinkingModels.add(model);
      const retryRemaining = opts?.deadline
        ? opts.deadline - Date.now()
        : AI_ATTEMPT_TIMEOUT_MS - (Date.now() - started);
      if (retryRemaining <= 500) throw new GeminiTimeoutError();
      res = await call(false, Math.min(AI_ATTEMPT_TIMEOUT_MS, retryRemaining));
    }
  } catch (err) {
    const d = err instanceof GeminiTimeoutError
      ? timeoutDiagnostic(Math.round(
          (opts?.deadline && Date.now() >= opts.deadline - 500
            ? (opts.budgetMs ?? AI_TOTAL_BUDGET_MS) : timeoutMs) / 1000))
      : diagnosticFor(err);
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, null);
  }
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    throw new GeminiHttpError(`${d.title}. ${d.fix}`, res.status);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.filter((part) => part.thought !== true)
    .map((part) => part.text ?? "").join("").trim();
  if (!text) throw new GeminiHttpError("AI tidak memberi jawaban. Coba lagi ya.", 503);
  return { text, latencyMs: Date.now() - started };
}

/**
 * Generate dengan fallback model terurut + hedge (r26/r33): model
 * terukur tercepat duluan; 2,5 detik belum menjawab, model kedua jalan
 * dan yang selesai duluan dipakai (yang kalah dibatalkan). Error
 * auth/kuota berhenti di key ini. Satu tenggat untuk semuanya.
 */
export async function generateWithFallback(
  key: string,
  preferredModel: string | null,
  knownModels: string[],
  prompt: string,
  opts?: AiCallOptions,
): Promise<{ text: string; model: string; latencyMs: number }> {
  const startedAt = Date.now();
  const deadline = opts?.deadline ?? startedAt + AI_TOTAL_BUDGET_MS;
  const order = orderGeminiModels(preferredModel, knownModels);
  const callOpts = {
    ...opts, deadline, budgetMs: opts?.budgetMs ?? deadline - startedAt,
  };
  const models = order.slice(0, 3);
  let lastError: unknown = new Error("Tidak ada model untuk key ini. Buka Profil > AI Connection, tekan Tes pada key-mu.");
  const hardStatus = (err: unknown) => {
    const status = err instanceof GeminiHttpError ? err.status : null;
    return status !== null && [400, 401, 403, 429].includes(status);
  };
  const attempt = (model: string, controller: AbortController) =>
    generateWithGemini(key, model, prompt, { ...callOpts, signal: controller.signal })
      .then((r) => ({ ok: true as const, model, ...r }))
      .catch((err: unknown) => ({ ok: false as const, model, err }));
  let index = 0;
  while (index < models.length) {
    if (Date.now() >= deadline - 500) break;
    const model = models[index] as string;
    const nextModel = models[index + 1];
    const firstController = new AbortController();
    const firstPromise = attempt(model, firstController);
    if (!nextModel) {
      const result = await firstPromise;
      if (result.ok) return result;
      lastError = result.err;
      break;
    }
    let hedgeTimer: ReturnType<typeof setTimeout> | undefined;
    const firstSettled = await Promise.race([
      firstPromise.then((result) => ({ kind: "first" as const, result })),
      new Promise<{ kind: "hedge" }>((resolve) => {
        hedgeTimer = setTimeout(
          () => resolve({ kind: "hedge" }), opts?.hedgeDelayMs ?? AI_HEDGE_DELAY_MS);
      }),
    ]);
    if (hedgeTimer) clearTimeout(hedgeTimer);
    if (firstSettled.kind === "first") {
      const result = firstSettled.result;
      if (result.ok) return result;
      lastError = result.err;
      if (hardStatus(result.err)) break;
      index += 1;
      continue;
    }
    const secondController = new AbortController();
    const secondPromise = attempt(nextModel, secondController);
    const winner = await Promise.race([
      firstPromise.then((result) => ({ which: "first" as const, result })),
      secondPromise.then((result) => ({ which: "second" as const, result })),
    ]);
    if (winner.result.ok) {
      (winner.which === "first" ? secondController : firstController).abort();
      return winner.result;
    }
    lastError = winner.result.err;
    if (hardStatus(winner.result.err)) {
      (winner.which === "first" ? secondController : firstController).abort();
      break;
    }
    const loser = await (winner.which === "first" ? secondPromise : firstPromise);
    if (loser.ok) return loser;
    lastError = loser.err;
    if (hardStatus(loser.err)) break;
    index += 2;
  }
  throw lastError;
}

// --- Penyimpanan key lokal (banyak key, tanpa batas dua) ---
export interface StoredKey {
  id: string;
  key: string;
  model?: string;
  status: "belum-dites" | "terhubung" | "gagal";
  lastTest?: string;
  note?: string;
}

const KEYS_STORAGE = "english-quest-gemini-keys";
const ACTIVE_STORAGE = "english-quest-gemini-active";

export function loadKeys(): StoredKey[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEYS_STORAGE) ?? "[]") as StoredKey[];
    return Array.isArray(parsed) ? parsed.filter((k) => k && typeof k.key === "string") : [];
  } catch {
    return [];
  }
}

export function saveKeys(keys: StoredKey[]): void {
  localStorage.setItem(KEYS_STORAGE, JSON.stringify(keys));
}

export function loadActiveKeyId(): string | null {
  return localStorage.getItem(ACTIVE_STORAGE);
}

export function saveActiveKeyId(id: string | null): void {
  if (id) localStorage.setItem(ACTIVE_STORAGE, id);
  else localStorage.removeItem(ACTIVE_STORAGE);
}

// ---------- Suara AI natural (r21) ----------
// Model suara Gemini dicari dari daftar model key pengguna sendiri
// (nama model TTS berganti dan model lama bisa dimatikan Google, jadi
// tidak di-hardcode). Tanpa model suara / gagal: suara perangkat, dan
// sebabnya dikatakan jujur. Sama dengan server Muse.

const ttsModelCache = new Map<string, string[]>();

export function rankTtsModels(names: string[]): string[] {
  return names
    .filter((n) => /tts/i.test(n))
    .sort((a, b) =>
      Number(/flash/i.test(b)) - Number(/flash/i.test(a))
      || geminiSpeedScore(b) - geminiSpeedScore(a)
      || a.localeCompare(b));
}

export type AiVoiceResult =
  | { ok: true; audioBase64: string; sampleRate: number; model: string }
  | { ok: false; note: string };

export const FAST_TTS_MODELS = [
  "gemini-3.8-flash-lite-tts",
  "gemini-2.5-flash-preview-tts",
];

/**
 * r33: model suara tercepat yang terbukti menjawab dipanggil langsung,
 * bukan ListModels di depan (sama seperti AI bawaan r29). ListModels
 * hanya cadangan bila kandidat cepat 404 semua. Satu tenggat untuk
 * seluruh rantai (bawaan 12 detik) supaya tidak menumpuk penantian.
 */
export async function synthesizeGeminiVoice(
  key: string, text: string, opts?: { deadline?: number },
): Promise<AiVoiceResult> {
  const deadline = opts?.deadline ?? Date.now() + 12_000;
  const cacheId = key.trim().slice(-6);
  let models = ttsModelCache.get(cacheId) ?? [...FAST_TTS_MODELS];
  let discovered = ttsModelCache.has(cacheId);
  let lastNote = "Suara AI belum berhasil dibuat.";
  for (;;) {
    let saw404 = false;
    for (const model of models.slice(0, 2)) {
      const remaining = deadline - Date.now();
      if (remaining <= 500) {
        return {
          ok: false,
          note: "Suara AI lama dibuat, jadi aplikasi berhenti menunggu dan suara perangkat yang bicara. Coba lagi sebentar lagi.",
        };
      }
      try {
        const res = await geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
          method: "POST",
          body: JSON.stringify({
            contents: [{ parts: [{ text }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
            },
          }),
        }, Math.min(10_000, remaining));
        if (!res.ok) {
          const d = errorDiagnostic(res.status);
          lastNote = `${d.title}. ${d.fix}`;
          if (res.status === 404) saw404 = true;
          if ([401, 403, 429].includes(res.status)) return { ok: false, note: lastNote };
          continue;
        }
        const data = (await res.json().catch(() => ({}))) as {
          candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[];
        };
        const inline = data.candidates?.[0]?.content?.parts
          ?.find((part) => part.inlineData?.data)?.inlineData;
        if (!inline?.data) {
          lastNote = "Model suara AI menjawab tanpa audio. Coba lagi sebentar lagi.";
          continue;
        }
        const rate = Number(inline.mimeType?.match(/rate=(\d+)/)?.[1] ?? 24000) || 24000;
        return { ok: true, audioBase64: inline.data, sampleRate: rate, model };
      } catch (err) {
        lastNote = err instanceof GeminiTimeoutError
          ? "Suara AI lama dibuat, jadi aplikasi berhenti menunggu dan suara perangkat yang bicara. Coba lagi sebentar lagi."
          : "Tidak bisa menghubungi Google untuk suara AI. Periksa internetmu.";
        if (err instanceof GeminiTimeoutError) return { ok: false, note: lastNote };
      }
    }
    if (discovered || !saw404 || deadline - Date.now() <= 1_500) break;
    discovered = true;
    try {
      const res = await geminiFetch(
        key, "/models?pageSize=200", undefined,
        Math.min(4_000, Math.max(500, deadline - Date.now() - 500)));
      if (!res.ok) {
        const d = errorDiagnostic(res.status);
        return { ok: false, note: `${d.title}. ${d.fix}` };
      }
      const data = (await res.json().catch(() => ({}))) as { models?: GeminiModel[] };
      models = rankTtsModels((data.models ?? [])
        .filter((m) => (m.supportedGenerationMethods ?? []).includes("generateContent"))
        .map((m) => m.name.replace(/^models\//, "")))
        .filter((m) => !FAST_TTS_MODELS.includes(m));
      ttsModelCache.set(cacheId, models);
      if (models.length === 0) {
        return {
          ok: false,
          note: "Key Gemini-mu belum punya model suara AI (TTS) di daftar model Google, jadi materi dibacakan suara perangkat.",
        };
      }
    } catch {
      return { ok: false, note: "Tidak bisa menghubungi Google untuk suara AI. Periksa internetmu." };
    }
  }
  return { ok: false, note: lastNote };
}
