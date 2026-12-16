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

export function maskKey(raw: string): string {
  const key = raw.trim();
  if (key.length <= 8) return "••••";
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export interface GeminiModel {
  name: string;
  supportedGenerationMethods?: string[];
}

/** Pilih model text-generation yang tersedia; jangan hardcode model mati. */
export function pickModel(models: GeminiModel[]): string | null {
  const usable = models
    .map((m) => ({ id: m.name.replace(/^models\//, ""), methods: m.supportedGenerationMethods ?? [] }))
    .filter((m) => m.methods.includes("generateContent"))
    .filter((m) => !/embedding|aqa|imagen|veo|tts|audio|image/i.test(m.id));
  if (!usable.length) return null;
  const rank = (id: string) => {
    let score = 0;
    if (/flash/.test(id)) score += 40;
    if (/lite/.test(id)) score += 10;
    if (/pro/.test(id)) score += 20;
    if (/preview|exp/.test(id)) score -= 30;
    const ver = id.match(/(\d+(?:\.\d+)?)/);
    if (ver) score += parseFloat(ver[1]) * 2;
    return score;
  };
  usable.sort((a, b) => rank(b.id) - rank(a.id));
  return usable[0].id;
}

export function errorDiagnostic(status: number | null): { title: string; fix: string } {
  if (status === null) return { title: "Tidak ada koneksi internet", fix: "Periksa internetmu, lalu tekan Tes lagi. Latihan biasa tetap bisa jalan offline." };
  if (status === 400) return { title: "Permintaan ditolak (400)", fix: "Key mungkin terpotong saat ditempel. Salin ulang seluruh key dari Google AI Studio, lalu tes lagi." };
  if (status === 401) return { title: "API key tidak dikenali (401)", fix: "Periksa key-nya: salin ulang dari Google AI Studio > API keys. Pastikan tidak ada spasi di awal/akhir." };
  if (status === 403) return { title: "Akses ditolak (403)", fix: "Proyek Google-mu mungkin belum mengaktifkan Gemini API, atau key dibatasi. Buka Google AI Studio, buat key baru, lalu tempel di sini." };
  if (status === 404) return { title: "Model tidak ditemukan (404)", fix: "Model untuk key ini berubah. Tekan Tes lagi — aplikasi akan mencari model yang tersedia untuk key-mu." };
  if (status === 429) return { title: "Batas penggunaan tercapai (429)", fix: "Kuota gratis hari ini habis untuk proyek key ini. Tunggu besok, atau pakai key dari proyek lain. Latihan tanpa AI tetap jalan." };
  if (status >= 500) return { title: `Server Google bermasalah (${status})`, fix: "Ini gangguan di sisi Google, bukan key-mu. Tunggu beberapa menit lalu tes lagi." };
  return { title: `Error ${status}`, fix: "Coba tes lagi. Kalau terus gagal, buat key baru di Google AI Studio." };
}

const BASE = "https://generativelanguage.googleapis.com/v1beta";

async function geminiFetch(key: string, path: string, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    return await fetch(`${BASE}${path}`, {
      ...init,
      signal: controller.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key.replace(/\s+/g, ""), ...(init?.headers ?? {}) },
    });
  } finally {
    clearTimeout(timer);
  }
}

export interface TestResult {
  ok: boolean;
  model?: string;
  status?: number | null;
  title: string;
  fix?: string;
  testedAt: string;
}

/** Tes nyata: ambil daftar model, pilih yang cocok, lalu generateContent kecil. */
export async function testGeminiKey(key: string): Promise<TestResult> {
  const testedAt = new Date().toISOString();
  let res: Response;
  try {
    res = await geminiFetch(key, "/models?pageSize=100");
  } catch {
    const d = errorDiagnostic(null);
    return { ok: false, status: null, title: d.title, fix: d.fix, testedAt };
  }
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    return { ok: false, status: res.status, title: d.title, fix: d.fix, testedAt };
  }
  const data = (await res.json().catch(() => ({}))) as { models?: GeminiModel[] };
  const model = pickModel(data.models ?? []);
  if (!model) {
    return { ok: false, status: 404, title: "Tidak ada model teks untuk key ini", fix: "Buat key baru di Google AI Studio dari proyek yang mengaktifkan Gemini API.", testedAt };
  }
  // Daftar model saja tidak cukup: buktikan generateContent benar-benar jalan.
  try {
    const gen = await geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with exactly: OK" }] }], generationConfig: { maxOutputTokens: 8 } }),
    });
    if (!gen.ok) {
      const d = errorDiagnostic(gen.status);
      return { ok: false, status: gen.status, model, title: d.title, fix: d.fix, testedAt };
    }
  } catch {
    const d = errorDiagnostic(null);
    return { ok: false, status: null, model, title: d.title, fix: d.fix, testedAt };
  }
  return { ok: true, model, title: `Terhubung — model ${model}`, testedAt };
}

export async function generateWithGemini(key: string, model: string, prompt: string): Promise<string> {
  const res = await geminiFetch(key, `/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) {
    const d = errorDiagnostic(res.status);
    throw new Error(`${d.title}. ${d.fix}`);
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error("AI tidak memberi jawaban. Coba lagi ya.");
  return text;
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
