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

// ===== r28: pilihan suara perangkat terbaik yang benar-benar ada =====
// Jujur soal batasnya: tanpa API key pengguna / AI bawaan / rekaman
// tertanam, yang bicara adalah suara perangkat (Web Speech API).
// Yang bisa diperbaiki sekarang adalah memilih suara TERBAIK dari
// yang tersedia di HP itu — dulu suara pertama yang cocok bahasa
// langsung dipakai, padahal daftar suara sering menaruh suara robot
// jelek di depan dan suara natural (Google/Natural/Neural) di
// belakang. Skor di bawah murni dan teruji.
export type VoiceLike = {
  name: string;
  lang: string;
  localService: boolean;
  default: boolean;
};

export function scoreVoice(voice: VoiceLike, lang: "id" | "en"): number {
  const voiceLang = voice.lang.toLowerCase().replace("_", "-");
  if (!voiceLang.startsWith(lang)) return -1;
  const name = voice.name.toLowerCase();
  let score = 0;
  // Locale persis yang diajarkan: Indonesia dan Amerika.
  if (voiceLang === (lang === "id" ? "id-id" : "en-us")) score += 30;
  else if (lang === "en" && voiceLang === "en-gb") score += 18;
  else score += 8;
  // Kualitas bunyi: nama yang menandakan suara natural modern.
  if (/natural|neural/.test(name)) score += 60;
  if (/premium|enhanced/.test(name)) score += 45;
  if (name.includes("google")) score += 45;
  // Microsoft lama (David/Zira) kalah natural dari Google; yang
  // Natural sudah menang lewat kata kuncinya di atas.
  if (name.includes("microsoft")) score += 10;
  if (/online/.test(name)) score += 15;
  // Suara lokal: langsung bunyi tanpa menunggu jaringan, tetap
  // dihargai — tapi tidak mengalahkan suara natural yang jelas
  // lebih enak didengar untuk materi panjang.
  if (voice.localService) score += 15;
  if (voice.default) score += 10;
  // Suara robot lama yang menyiksa telinga pemula.
  if (/compact|espeak|festival|robot|eloquence/.test(name)) score -= 50;
  return score;
}

export function pickBestVoice<T extends VoiceLike>(
  voices: readonly T[],
  lang: "id" | "en",
): T | null {
  let best: T | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const score = scoreVoice(voice, lang);
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return best;
}

// Suara pilihan di-cache per bahasa: getVoices() + penilaian tiap
// ketuk menambah latensi ketukan pertama.
const voiceCache = new Map<"id" | "en", SpeechSynthesisVoice | null>();
let voiceCacheReady = false;

export function bestDeviceVoice(
  synth: SpeechSynthesis,
  lang: "id" | "en",
): SpeechSynthesisVoice | null {
  if (voiceCacheReady && voiceCache.has(lang)) return voiceCache.get(lang) ?? null;
  const voices = synth.getVoices();
  if (voices.length === 0) return null; // belum dimuat; coba lagi nanti
  const picked = pickBestVoice(voices, lang);
  voiceCache.set(lang, picked);
  if (voiceCache.size >= 2) voiceCacheReady = true;
  return picked;
}

function englishVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  return bestDeviceVoice(synth, "en");
}

// ===== r28: materi campuran Indonesia-Inggris dibaca dua suara =====
// Penjelasan guru berbahasa Indonesia dengan kutipan Inggris di
// dalamnya ("My name is Andi" artinya ...). Dibaca satu suara
// Indonesia, kutipannya bunyi kacau; dibaca satu suara Inggris,
// penjelasannya yang kacau. Segmen kutipan dibaca suara Inggris,
// sisanya suara Indonesia.
export type SpeechSegment = { text: string; lang: "id" | "en" };

// Kutipan dalam penjelasan tidak selalu Inggris: terjemahannya pun
// sering dikutip ("My name is Andi" artinya "Nama saya Andi").
// Bahasa isi kutipan ditebak dari kata penandanya + konteks
// sebelumnya ("artinya ..." berarti kutipan berikutnya Indonesia).
const ID_MARKERS = new Set([
  "saya", "kamu", "nama", "adalah", "ini", "itu", "dari", "yang", "dan",
  "atau", "tidak", "bisa", "mau", "suka", "hari", "besok", "kemarin",
  "pagi", "malam", "halo", "terima", "kasih", "selamat", "pelajar",
  "guru", "teman", "rumah", "sekolah", "makan", "minum", "pergi",
  "datang", "baik", "senang", "capek", "lapar", "haus", "besar",
  "kecil", "baru", "sudah", "belum", "akan", "sedang", "untuk",
  "dengan", "di", "ke", "pada", "juga", "sangat", "sekali", "apa",
  "siapa", "mana", "kapan", "kenapa", "bagaimana", "berapa", "kabar",
]);
const EN_MARKERS = new Set([
  "i", "you", "he", "she", "we", "they", "my", "your", "is", "are",
  "am", "the", "a", "an", "to", "of", "in", "on", "at", "and", "or",
  "not", "do", "does", "did", "can", "will", "would", "what", "where",
  "when", "why", "how", "who", "this", "that", "it", "me", "please",
  "thank", "thanks", "hello", "hi", "good", "morning", "name",
]);

export function guessQuotedLang(quoted: string, before: string): "id" | "en" {
  if (/\b(artinya|berarti|maksudnya)\s*$/.test(before.toLowerCase())) return "id";
  const words = quoted.toLowerCase().replace(/[^a-z\s']/g, " ").split(/\s+/).filter(Boolean);
  let idScore = 0;
  let enScore = 0;
  for (const word of words) {
    if (ID_MARKERS.has(word)) idScore += 1;
    if (EN_MARKERS.has(word)) enScore += 1;
  }
  return idScore > enScore ? "id" : "en";
}

export function segmentMixedText(text: string, baseLang: "id" | "en"): SpeechSegment[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (baseLang === "en") return [{ text: clean, lang: "en" }];
  const segments: SpeechSegment[] = [];
  const quotePattern = /"([^"]+)"|“([^”]+)”/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = quotePattern.exec(clean)) !== null) {
    const before = clean.slice(last, match.index).trim();
    if (before) segments.push({ text: before, lang: "id" });
    const quoted = (match[1] ?? match[2] ?? "").trim();
    if (quoted) segments.push({ text: quoted, lang: guessQuotedLang(quoted, before) });
    last = match.index + match[0].length;
  }
  const rest = clean.slice(last).trim();
  if (rest) segments.push({ text: rest, lang: "id" });
  return segments.length > 0 ? segments : [{ text: clean, lang: "id" }];
}

// Potong teks panjang jadi potongan pendek per kalimat. Sebagian
// Chrome berhenti membunyikan satu ucapan sangat panjang di tengah
// jalan; antrean potongan pendek jauh lebih tahan, dan sorotan bisa
// mengikuti potongan yang sedang dibaca.
export function chunkForSpeech(text: string, maxChars = 170): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.match(/[^.!?]+[.!?]+["”)]?\s*|[^.!?]+$/g) ?? [clean];
  const chunks: string[] = [];
  for (const raw of sentences) {
    let sentence = raw.trim();
    while (sentence.length > maxChars) {
      const cut = Math.max(
        sentence.lastIndexOf(", ", maxChars),
        sentence.lastIndexOf(" ", maxChars),
      );
      const at = cut > 40 ? cut + 1 : maxChars;
      chunks.push(sentence.slice(0, at).trim());
      sentence = sentence.slice(at).trim();
    }
    if (sentence) chunks.push(sentence);
  }
  return chunks.filter(Boolean);
}

// Pola rumus ("I am + nama/keterangan · My name is + nama") menjadi
// segmen yang bisa dibacakan: bagian Inggris suara Inggris, bagian
// Indonesia suara Indonesia, simbol dibaca kata penghubungnya.
// r31: satu bagian pola bisa campuran ("verb 1, subjek",
// "benda / verb-ing", "verb 1 (dulu begitu, sekarang tidak)",
// "pendapat", "angka"). Dulu seluruh bagian ditebak satu bahasa dari
// satu kata penanda, jadi kata Indonesianya dibaca suara Inggris dan
// sebaliknya. Sekarang tiap potongan kecil (koma, garis miring,
// kurung) dinilai sendiri-sendiri.
const POLA_ID_WORDS =
  /\b(nama|keterangan|sifat|warna|benda|hari|jam|pesanan|subjek|tempat|kota|satu|banyak|orang|waktu|kerja|kalimat|pendapat|alasan|poin|angka|langkah|mundur|tanpa|dulu|sekarang|uang|perasaan|makanan|keluhan|bagian|tubuh|titik|awal|tugas|tim|penekanan|kata|acara|masalah|sumber|klaim)\b/i;

function pushPolaSegment(segments: SpeechSegment[], segment: SpeechSegment) {
  const text = segment.text.replace(/\s+/g, " ").trim();
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last && last.lang === segment.lang) last.text = `${last.text} ${text}`;
  else segments.push({ text, lang: segment.lang });
}

function polaPieceSegments(piece: string): SpeechSegment[] {
  const clean = piece.replace(/…/g, " ").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  // Kurung dinilai sendiri: "(yesterday, last night)" Inggris,
  // "(dulu begitu, sekarang tidak)" Indonesia.
  const paren = clean.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/);
  if (paren) {
    const segments: SpeechSegment[] = [];
    for (const segment of [
      ...polaPieceSegments(paren[1] ?? ""),
      ...polaPieceSegments(paren[2] ?? ""),
      ...polaPieceSegments(paren[3] ?? ""),
    ]) pushPolaSegment(segments, segment);
    return segments;
  }
  // Koma memisahkan potongan yang bahasanya bisa beda.
  if (/[,;]/.test(clean)) {
    const segments: SpeechSegment[] = [];
    for (const part of clean.split(/[,;]/)) {
      for (const segment of polaPieceSegments(part)) {
        pushPolaSegment(segments, segment);
      }
    }
    return segments;
  }
  // Garis miring = pilihan; tiap pilihan dinilai sendiri, kata
  // penghubung mengikuti bahasa pilihan sebelumnya ("benda atau
  // verb ing", "am or is or are", "nama atau keterangan").
  if (clean.includes("/")) {
    const segments: SpeechSegment[] = [];
    clean.split("/").map((p) => p.trim()).filter(Boolean).forEach((part, index) => {
      const partSegments = polaPieceSegments(part);
      if (index > 0 && partSegments.length > 0) {
        const prevLang = segments[segments.length - 1]?.lang ?? "id";
        pushPolaSegment(segments, {
          text: prevLang === "id" ? "atau" : "or",
          lang: prevLang,
        });
      }
      for (const segment of partSegments) pushPolaSegment(segments, segment);
    });
    return segments;
  }
  // "sifat-er" / "sifat-est": kata Indonesianya suara Indonesia,
  // akhiran Inggrisnya suara Inggris.
  const sifat = clean.match(/^sifat-(er|est)([?.!]?)$/i);
  if (sifat) {
    return [
      { text: "sifat", lang: "id" },
      { text: `${(sifat[1] ?? "").toLowerCase()}${sifat[2] ?? ""}`, lang: "en" },
    ];
  }
  if (POLA_ID_WORDS.test(clean) && !/\bverb\b/i.test(clean)) {
    return [{ text: clean, lang: "id" }];
  }
  return [{
    text: clean
      .replace(/verb-ing/gi, "verb ing")
      .replace(/verb-s/gi, "verb s")
      .replace(/-ed\b/gi, " ed"),
    lang: "en",
  }];
}

export function polaSegments(pola: string): SpeechSegment[] {
  const segments: SpeechSegment[] = [];
  const alternatives = pola.split("·").map((a) => a.trim()).filter(Boolean);
  alternatives.forEach((alternative, altIndex) => {
    if (altIndex > 0) segments.push({ text: "Pola berikutnya.", lang: "id" });
    const parts = alternative.split("+").map((p) => p.trim()).filter(Boolean);
    parts.forEach((part, partIndex) => {
      if (partIndex > 0) segments.push({ text: "ditambah", lang: "id" });
      for (const segment of polaPieceSegments(part)) {
        // Jangan gabung melewati "ditambah"/"Pola berikutnya.":
        // segmen baru selalu mulai sendiri, penggabungan hanya di
        // dalam satu potongan pola.
        segments.push(segment);
      }
    });
  });
  return segments;
}

/**
 * Teks untuk suara AI natural (r31). Segmen Inggris dikutip supaya
 * model suara tahu bagian itu dibaca pengucapan Inggris, bukan
 * dieja/dibaca ala Indonesia; segmen Indonesia dibiarkan polos.
 * Sorotan di layar tetap memakai teks tanpa tanda kutip.
 */
export function aiVoiceText(segments: readonly SpeechSegment[]): string {
  return segments
    .map((segment) => {
      const text = segment.text.replace(/"/g, "").replace(/\s+/g, " ").trim();
      if (!text) return "";
      return segment.lang === "en" ? `"${text}"` : text;
    })
    .filter(Boolean)
    .join(" ");
}

/**
 * Klaim giliran suara (r31): bacaan materi (AI/perangkat) dan tombol
 * dengar kata/kalimat memakai token yang sama, jadi mengetuk tombol
 * dengar lain menghentikan bacaan materi — tidak tumpang tindih dan
 * tidak lanjut sendiri sesudah dibatalkan.
 */
export function claimSpeech(): number {
  speechToken += 1;
  return speechToken;
}

export function currentSpeechToken(): number {
  return speechToken;
}

export function speak(
  text: string,
  rate = 0.88,
  onEnd?: () => void,
  onStart?: () => void,
  // r41: nada suara, untuk membedakan dua pembicara percakapan
  // listening (suara perangkat yang sama, nada digeser sedikit).
  pitch = 1,
): boolean {
  const token = ++speechToken;
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = rate;
    utter.pitch = Math.min(2, Math.max(0.5, pitch));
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
    bestDeviceVoice(window.speechSynthesis, "id");
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      voiceCacheReady = false;
      voiceCache.clear();
      englishVoice(window.speechSynthesis);
      bestDeviceVoice(window.speechSynthesis, "id");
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
