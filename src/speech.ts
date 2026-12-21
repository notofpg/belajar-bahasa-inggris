// Web Speech API: text-to-speech untuk listening/pronunciation,
// speech recognition untuk speaking (bila browser mendukung).
// Bunyi tombol/efek ada di sound.ts; modul ini memberi tahu sound.ts saat
// pengucapan mulai/selesai agar bunyi tombol tidak menutupinya.
import { speechScore } from "./exercises";
import { notifyMicActive, notifySpeechEnded, notifySpeechStarted } from "./sound";

export { playSound, setMusicEnabled, isMusicWanted, notifyMicActive, notifySpeechEnded, notifySpeechStarted, type SoundKind } from "./sound";

// Token ucapan terakhir: membatalkan ucapan lama memicu onend/onerror
// ucapan lama secara asinkron. Tanpa token, event lama itu melepas
// ducking musik di tengah ucapan baru (musik tiba-tiba keras menutupi
// pengucapan) dan membatalkan timer pengaman ucapan baru.
let speechToken = 0;
// Suara Inggris pilihan di-cache: getVoices() + pencarian tiap ketuk
// menambah latensi, dan suara jaringan (localService=false) bisa
// menunggu unduhan sehingga pengucapan telat terdengar. Suara lokal
// selalu didahulukan (r6).
let cachedVoice: SpeechSynthesisVoice | null = null;
let voiceCacheReady = false;

function englishVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  if (voiceCacheReady) return cachedVoice;
  const voices = synth.getVoices();
  if (voices.length === 0) return null; // belum dimuat; coba lagi nanti
  cachedVoice =
    voices.find((v) => v.lang.startsWith("en") && v.localService && v.default)
    ?? voices.find((v) => v.lang.startsWith("en") && v.localService)
    ?? voices.find((v) => v.lang.startsWith("en") && v.default)
    ?? voices.find((v) => v.lang.startsWith("en"))
    ?? null;
  voiceCacheReady = true;
  return cachedVoice;
}

export function speak(
  text: string,
  rate = 0.88,
  onEnd?: () => void,
  onStart?: () => void,
): boolean {
  const token = ++speechToken;
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = rate;
    const en = englishVoice(synth);
    if (en) utter.voice = en;
    const finish = () => {
      if (token !== speechToken) return; // ucapan lama yang dibatalkan
      notifySpeechEnded();
      onEnd?.();
    };
    utter.onend = finish;
    utter.onerror = finish;
    utter.onstart = () => {
      if (token === speechToken) onStart?.();
    };
    // Pengucapan selalu menang atas bunyi tombol: tandai TTS aktif dan
    // potong ekor bunyi tombol yang masih berbunyi. Musik latar pelan
    // (ducking) selama bicara, kembali sendiri setelah selesai.
    notifySpeechStarted(text, rate);
    if (synth.speaking || synth.pending) {
      // Ada ucapan berjalan/antre: batalkan dulu. Di Chrome Android,
      // speak() persis setelah cancel() kadang hilang/telat, jadi beri
      // jeda sangat singkat; token memastikan hanya ucapan terakhir
      // yang berbunyi bila pengguna mengetuk beruntun.
      synth.cancel();
      setTimeout(() => {
        if (token === speechToken) synth.speak(utter);
      }, 50);
    } else {
      // Tidak ada yang berbunyi: langsung bicara tanpa cancel,
      // suara mulai secepat mungkin setelah ketukan.
      synth.speak(utter);
    }
    return true;
  } catch {
    if (token === speechToken) notifySpeechEnded();
    return false;
  }
}

/** Hentikan suara yang sedang diputar. */
export function stopSpeaking(): void {
  speechToken += 1; // event selesai ucapan lama tidak berlaku lagi
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* abaikan */
  }
  notifySpeechEnded();
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// Muat daftar suara lebih awal; di banyak browser getVoices() kosong pada
// panggilan pertama sehingga suara Inggris tidak terpilih.
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    // Panaskan daftar suara + pilihan suara lokal sejak awal agar
    // ketukan dengar pertama tidak menunggu pemuatan suara.
    englishVoice(window.speechSynthesis);
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      voiceCacheReady = false;
      cachedVoice = null;
      englishVoice(window.speechSynthesis);
    });
  } catch {
    /* abaikan */
  }
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function recognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition);
}

const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser, atau ketik jawabanmu sebagai gantinya.",
  "service-not-allowed": "Layanan pengenal suara tidak diizinkan di perangkat ini. Ketik jawabanmu sebagai gantinya.",
  "no-speech": "Tidak ada suara yang terdengar. Dekatkan HP lalu coba lagi, atau ketik jawabanmu.",
  "audio-capture": "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain. Coba lagi atau ketik jawabanmu.",
  network: "Pengenal suara butuh internet dan koneksinya bermasalah. Coba lagi atau ketik jawabanmu.",
  aborted: "Perekaman dihentikan. Ketuk mikrofon untuk mencoba lagi.",
};

/**
 * Dengarkan sekali. Bila target diberikan, dari beberapa alternatif hasil
 * pengenal suara dipilih yang paling cocok dengan kalimat target, agar
 * kesalahan ejaan pengenal tidak menghukum pengucapan yang benar.
 */
export function listenOnce(
  onResult: (transcript: string) => void,
  onError: (message: string) => void,
  onEnd: () => void,
  target?: string,
): (() => void) | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
    | (new () => Recognition)
    | undefined;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  rec.onresult = (e) => {
    const alternatives = e.results[0];
    if (!alternatives || alternatives.length === 0) return;
    let best = alternatives[0]?.transcript ?? "";
    if (target) {
      let bestScore = speechScore(best, target);
      for (let i = 1; i < alternatives.length; i++) {
        const candidate = alternatives[i]?.transcript ?? "";
        const score = speechScore(candidate, target);
        if (score > bestScore) {
          best = candidate;
          bestScore = score;
        }
      }
    }
    if (best) onResult(best);
  };
  // Ducking musik dilepas tepat sekali per sesi, apa pun jalan
  // keluarnya (selesai, error, atau tombol berhenti): musik tidak
  // pernah tertinggal pelan selamanya karena event onend hilang.
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    notifyMicActive(false);
  };
  rec.onerror = (e) => {
    release();
    onError(MIC_ERRORS[e.error] ?? "Mikrofon tidak menangkap suara. Coba lagi atau ketik jawabanmu.");
  };
  rec.onend = () => { release(); onEnd(); };
  try {
    notifyMicActive(true);
    rec.start();
  } catch {
    release();
    onError("Mikrofon tidak bisa dimulai di perangkat ini. Ketik jawabanmu sebagai gantinya.");
    return null;
  }
  // Pengaman: bila event selesai tidak pernah datang (bug sebagian
  // perangkat), sesi dilepas paksa agar musik tidak tertinggal pelan
  // selamanya seolah-olah lagu berhenti.
  const safety = setTimeout(() => {
    release();
    try { rec.stop(); } catch { /* abaikan */ }
    onEnd();
  }, 30000);
  const originalOnEnd = rec.onend;
  rec.onend = () => {
    clearTimeout(safety);
    originalOnEnd?.();
  };
  return () => {
    clearTimeout(safety);
    release();
    try { rec.stop(); } catch { /* abaikan */ }
  };
}

/**
 * Dengarkan dengan hasil sementara (interim) agar pengguna melihat kata-katanya
 * muncul saat bicara di menu Bicara. Mengembalikan fungsi berhenti.
 * lang: "en-US" untuk bahasa Inggris, "id-ID" untuk bahasa Indonesia
 * (latihan interpreter arah Indonesia -> Inggris).
 */
export type StreamResultItem = { transcript: string; isFinal: boolean };

/**
 * Gabungkan hasil pengenal suara berkelanjutan (murni, teruji).
 * Daftar hasil browser bersifat kumulatif: hasil final lama tetap ada
 * di daftar pada event berikutnya, dan `resultIndex` menandai hasil
 * pertama yang berubah. Dulu semua hasil final ditambahkan ulang tiap
 * event sehingga transkrip berlipat ("hello hello hello") makin lama
 * bicara. Sekarang hanya hasil dari resultIndex yang diproses.
 */
export function mergeStreamResults(
  finalText: string,
  results: StreamResultItem[],
  resultIndex: number,
): { finalText: string; display: string } {
  let nextFinal = finalText;
  let interim = "";
  for (let i = Math.max(0, resultIndex); i < results.length; i++) {
    const res = results[i];
    if (!res) continue;
    if (res.isFinal) nextFinal = `${nextFinal} ${res.transcript}`.trim();
    else interim = `${interim} ${res.transcript}`.trim();
  }
  return {
    finalText: nextFinal,
    display: [nextFinal, interim].filter(Boolean).join(" "),
  };
}

export function listenStream(
  onInterim: (transcript: string) => void,
  onFinal: (transcript: string) => void,
  onError: (message: string) => void,
  onEnd: () => void,
  lang: "en-US" | "id-ID" = "en-US",
): (() => void) | null {
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
    | (new () => Recognition & { continuous: boolean })
    | undefined;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 1;
  let finalText = "";
  rec.onresult = (e) => {
    const raw = e.results as unknown as ArrayLike<
      ArrayLike<{ transcript: string }> & { isFinal?: boolean }
    >;
    const items: StreamResultItem[] = [];
    for (let i = 0; i < raw.length; i++) {
      const res = raw[i];
      items.push({ transcript: res?.[0]?.transcript ?? "", isFinal: Boolean(res?.isFinal) });
    }
    const resultIndex = (e as unknown as { resultIndex?: number }).resultIndex ?? 0;
    const merged = mergeStreamResults(finalText, items, resultIndex);
    finalText = merged.finalText;
    onInterim(merged.display);
    if (finalText) onFinal(finalText);
  };
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    notifyMicActive(false);
  };
  rec.onerror = (e) => {
    release();
    // "aborted" saat pengguna menekan berhenti bukan kesalahan yang perlu ditampilkan.
    if (e.error === "aborted") return;
    onError(MIC_ERRORS[e.error] ?? "Mikrofon tidak menangkap suara. Coba lagi atau ketik jawabanmu.");
  };
  rec.onend = () => { release(); onEnd(); };
  try {
    notifyMicActive(true);
    rec.start();
  } catch {
    release();
    onError("Mikrofon tidak bisa dimulai di perangkat ini. Ketik jawabanmu sebagai gantinya.");
    return null;
  }
  return () => {
    release();
    try { rec.stop(); } catch { /* abaikan */ }
  };
}
