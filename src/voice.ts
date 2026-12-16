// Suara Belajar Bahasa Inggris: bacaan (TTS) + mikrofon (pengenalan suara).
// Satu jalur untuk semua layar supaya perilaku dan pesan errornya sama.
// Prinsip Fase 4: tidak boleh ada layar macet — setiap kegagalan berakhir
// dengan pesan bahasa Indonesia sederhana + jalan keluar (ketik sendiri).

import { speakingScore } from "./lib.ts";
import { setTtsSpeaking } from "./sound.ts";

// --- Pesan error mikrofon (murni, bisa dites) ---

/** Terjemahkan kode error SpeechRecognition jadi pesan sederhana + jalan keluar. */
export function micErrorMessage(error: string): string {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return "Izin mikrofon ditolak. Ketuk ikon gembok/setelan di samping alamat website, izinkan Mikrofon, lalu coba lagi. Atau ketik jawabanmu saja, tetap dihitung.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan di perangkat ini. Ketik jawabanmu saja, tetap dihitung.";
    case "network":
      return "Pengenalan suara butuh internet dan koneksinya gagal. Periksa internetmu lalu coba lagi, atau ketik jawabanmu saja.";
    case "no-speech":
      return "Suaramu tidak terdengar. Dekatkan HP, bicara lebih keras, lalu coba lagi — atau ketik jawabanmu.";
    case "language-not-supported":
      return "Bahasa suara ini tidak didukung browser-mu. Ketik jawabanmu saja, tetap dihitung.";
    case "aborted":
      return "Mikrofon berhenti. Ketuk tombol mikrofon untuk coba lagi, atau ketik jawabanmu.";
    default:
      return "Suara tidak tertangkap. Coba lagi, atau ketik jawabanmu saja — tetap dihitung.";
  }
}

// --- Pemilihan suara bacaan Inggris (murni, bisa dites) ---

export interface VoiceLike {
  lang: string;
  localService?: boolean;
  default?: boolean;
}

/**
 * Pilih suara Inggris terbaik yang tersedia. Tanpa ini, Chrome bisa membaca
 * kalimat Inggris memakai suara Indonesia sehingga bunyinya salah.
 * Urutan: en-US lokal > en-US > en-* lokal > en-* > tidak ada (null).
 */
export function pickEnglishVoice<T extends VoiceLike>(voices: T[]): T | null {
  const norm = (v: T) => v.lang.replace("_", "-").toLowerCase();
  const english = voices.filter((v) => norm(v).startsWith("en"));
  if (!english.length) return null;
  const rank = (v: T) => {
    let score = 0;
    if (norm(v) === "en-us") score += 40;
    else if (norm(v).startsWith("en-")) score += 20;
    if (v.localService) score += 10;
    if (v.default) score += 5;
    return score;
  };
  return [...english].sort((a, b) => rank(b) - rank(a))[0];
}

/** Error TTS karena kita sendiri membatalkan bacaan — bukan kegagalan nyata. */
export function isTtsCancelError(error: string): boolean {
  return error === "canceled" || error === "cancelled" || error === "interrupted";
}

/**
 * Dari beberapa tebakan transkrip mikrofon, ambil yang paling dekat dengan
 * jawaban yang diharapkan (pengenalan suara sering menaruh tebakan benar di
 * urutan ke-2/3). Tanpa target, ambil tebakan pertama.
 */
export function bestTranscript(alternatives: string[], target?: string): string {
  const clean = alternatives.map((a) => a.trim()).filter(Boolean);
  if (!clean.length) return "";
  if (!target) return clean[0];
  return clean.reduce((best, alt) =>
    speakingScore(alt, target) > speakingScore(best, target) ? alt : best, clean[0]);
}

// --- Bacaan (TTS) ---

let speakToken = 0;
let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesWarmed = false;

/** Muat daftar suara lebih awal; Chrome Android sering baru mengisinya belakangan. */
export function warmUpVoices() {
  if (voicesWarmed || !("speechSynthesis" in window)) return;
  voicesWarmed = true;
  const load = () => { cachedVoice = pickEnglishVoice(speechSynthesis.getVoices()); };
  load();
  speechSynthesis.addEventListener?.("voiceschanged", load);
}

/** Hentikan bacaan yang sedang jalan (pindah layar, keluar sesi, dsb). */
export function stopSpeaking() {
  speakToken += 1;
  setTtsSpeaking(false);
  try {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  } catch { /* abaikan */ }
}

/**
 * Bacakan teks Inggris. Bacaan sebelumnya dibatalkan dulu supaya tidak
 * tumpang tindih; pembatalan itu BUKAN error dan tidak memunculkan peringatan
 * "suara tidak tersedia" (bug lama: ketuk Dengarkan dua kali = peringatan palsu).
 */
export function speak(text: string, rate = 0.85) {
  try {
    if (!("speechSynthesis" in window)) throw new Error("no-tts");
    warmUpVoices();
    const token = ++speakToken;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = rate;
    const voice = cachedVoice ?? pickEnglishVoice(speechSynthesis.getVoices());
    if (voice) { cachedVoice = voice; u.voice = voice; }
    setTtsSpeaking(true);
    u.onend = () => { if (token === speakToken) setTtsSpeaking(false); };
    u.onerror = (e) => {
      if (token !== speakToken) return; // bacaan lama yang sudah diganti
      setTtsSpeaking(false);
      if (!isTtsCancelError(e.error)) {
        window.dispatchEvent(new Event("eq-tts-unavailable"));
      }
    };
    speechSynthesis.speak(u);
  } catch {
    setTtsSpeaking(false);
    window.dispatchEvent(new Event("eq-tts-unavailable"));
  }
}

/** Bacakan pelan-pelan untuk ditiru pemula (tombol 🐢 Pelan). */
export function speakSlow(text: string) {
  speak(text, 0.55);
}

// --- Mikrofon (pengenalan suara) ---

type RecogResult = {
  isFinal: boolean;
  length: number;
  [i: number]: { transcript: string };
};
type RecogEvent = { resultIndex: number; results: { length: number; [i: number]: RecogResult } };
type Recog = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: RecogEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};

function recognitionCtor(): (new () => Recog) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => Recog) | null;
}

export interface ListenHandlers {
  /** Teks sementara selagi bicara, supaya pengguna melihat suaranya tertangkap. */
  onInterim: (text: string) => void;
  /** Hasil akhir + tebakan alternatifnya. */
  onFinal: (text: string, alternatives: string[]) => void;
  /** Kode error mentah; terjemahkan dengan micErrorMessage. */
  onError: (error: string) => void;
  /** Selalu dipanggil tepat sekali — tombol tidak akan macet di "Mendengarkan…". */
  onEnd: () => void;
}

/**
 * Mulai mendengarkan. Mengembalikan fungsi stop (untuk keluar layar / ganti
 * soal). Bila browser tidak mendukung, onError("not-supported") + onEnd
 * langsung dipanggil. Ada batas waktu pengaman: lewat timeoutMs mikrofon
 * dihentikan paksa dan onEnd tetap dipanggil walau browser diam saja.
 */
export function startListening(
  opts: { lang: string; timeoutMs?: number },
  handlers: ListenHandlers,
): () => void {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    handlers.onError("not-supported");
    handlers.onEnd();
    return () => {};
  }
  const rec = new Ctor();
  rec.lang = opts.lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;

  let ended = false;
  let intentionalStop = false;
  let finalText = "";
  let interimText = "";
  let alternatives: string[] = [];

  const finish = () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    clearTimeout(forceTimer);
    const text = (finalText || interimText).trim();
    if (text) handlers.onFinal(text, alternatives.length ? alternatives : [text]);
    handlers.onEnd();
  };

  const timer = setTimeout(() => {
    intentionalStop = true;
    try { rec.stop(); } catch { /* abaikan */ }
  }, opts.timeoutMs ?? 12_000);
  // Pengaman terakhir: browser yang tidak pernah memanggil onend tidak boleh
  // membuat layar macet.
  const forceTimer = setTimeout(() => {
    try { rec.abort(); } catch { /* abaikan */ }
    finish();
  }, (opts.timeoutMs ?? 12_000) + 3_000);

  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const result = e.results[i];
      if (result.isFinal) {
        finalText = `${finalText} ${result[0].transcript}`.trim();
        alternatives = Array.from({ length: result.length }, (_, j) => result[j].transcript);
      } else {
        interim += result[0].transcript;
      }
    }
    interimText = interim.trim();
    const shown = `${finalText} ${interimText}`.trim();
    if (shown) handlers.onInterim(shown);
  };
  rec.onerror = (e) => {
    // 'aborted' karena kita sendiri yang menghentikan bukan kegagalan.
    if (!(intentionalStop && e.error === "aborted")) handlers.onError(e.error);
  };
  rec.onend = finish;
  try {
    rec.start();
  } catch {
    handlers.onError("start-failed");
    finish();
  }
  return () => {
    intentionalStop = true;
    try { rec.stop(); } catch { /* abaikan */ }
    // Beri kesempatan hasil akhir masuk sebentar, lalu paksa selesai.
    setTimeout(finish, 600);
  };
}
