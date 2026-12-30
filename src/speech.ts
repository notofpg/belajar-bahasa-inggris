// Web Speech API: text-to-speech untuk listening/pronunciation,
// speech recognition untuk speaking (bila browser mendukung).
// Bunyi tombol/efek ada di sound.ts; modul ini memberi tahu sound.ts saat
// pengucapan mulai/selesai agar bunyi tombol tidak menutupinya.
import {
  notifyMicActive, unlockAudioContext,
  notifySpeechEnded as notifySpeechEndedSound,
  notifySpeechStarted as notifySpeechStartedSound,
} from "./sound";

export { playSound, setMusicEnabled, isMusicWanted, isSpeechActive, notifyMicActive, unlockAudioContext, duckMusic, type SoundKind } from "./sound";

// r88 P0 HP lemah: penilaian ucapan + normalisasi jawaban hidup
// di sini, bukan di exercises.ts. Dulu speech.ts mengimpor
// speechScore dari exercises, jadi modul soal 292 KB ikut
// bundle awal hanya untuk satu fungsi skor. Sekarang exercises
// me-re-export nama yang sama; perilaku tidak berubah.
export const CONTRACTIONS: Record<string, string> = {
  "i'm": "i am", "i'd": "i would", "you're": "you are", "he's": "he is", "she's": "she is",
  "it's": "it is", "we're": "we are", "they're": "they are",
  "i've": "i have", "we've": "we have", "you've": "you have", "they've": "they have",
  "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will",
  "we'll": "we will", "they'll": "they will", "it'll": "it will",
  "don't": "do not", "doesn't": "does not", "didn't": "did not",
  "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not",
  "can't": "cannot", "couldn't": "could not", "won't": "will not",
  "wouldn't": "would not", "shouldn't": "should not", "mustn't": "must not",
  "let's": "let us", "that's": "that is", "what's": "what is",
  "where's": "where is", "how's": "how is", "there's": "there is",
  "cannot": "cannot", "can not": "cannot",
};

export function normalizeAnswer(s: string): string {
  const cleaned = s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[.,!?;:"()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  // Kontraksi dan bentuk penuh sama-sama benar: "I'm" = "I am",
  // "don't" = "do not". Dulu jawaban benar seperti itu ditolak.
  const ejaanAs: Record<string, string> = {
    neighbor: "neighbour", neighbors: "neighbours",
    favorite: "favourite", favorites: "favourites",
    color: "colour", colors: "colours",
    center: "centre", centers: "centres",
    realize: "realise", realized: "realised",
    organize: "organise", organized: "organised",
    traveled: "travelled", traveling: "travelling",
    theater: "theatre", program: "programme",
  };
  const expanded = cleaned
    .split(" ")
    .map((w) => ejaanAs[w] ?? w)
    // r71: kontraksi tanpa apostrof yang diketik apa adanya
    // (theyre, dont, cant, im) adalah kata yang sama, bukan salah.
    .map((w) => CONTRACTIONS[w]
      ?? (["were", "ill", "shed", "wed", "here", "there", "where"]
        .includes(w)
        ? w
        : CONTRACTIONS[`${w.slice(0, -1)}'${w.slice(-1)}`]
          ?? CONTRACTIONS[`${w.slice(0, -2)}'${w.slice(-2)}`]
          ?? w))
    .join(" ");
  return expanded.replace(/\bcan not\b/g, "cannot").replace(/\s+/g, " ").trim();
}


// Kata yang bunyinya sama: pengenal suara boleh memilih ejaan mana pun.
const HOMOPHONES: Record<string, string> = {
  too: "to", two: "to", four: "for", sea: "see", write: "right",
  their: "there", "they're": "there", here: "hear", weak: "week",
  meat: "meet", son: "sun", won: "one", by: "buy", bye: "buy",
  no: "know", knew: "new", flower: "flour", piece: "peace",
  wait: "weight", ate: "eight", hour: "our", read: "red",
  weigh: "way", dye: "die", plain: "plane", sail: "sale",
};

function speechTokens(s: string): string[] {
  return normalizeAnswer(s)
    .split(" ")
    .filter(Boolean)
    .map((w) => HOMOPHONES[w] ?? w);
}

/**
 * Skor kemiripan ucapan 0-100 dari kata yang dikenali pengenal suara,
 * memakai urutan kata terpanjang yang cocok (LCS). Urutan acak dan kata
 * tambahan kini mengurangi skor (dulu keduanya tetap 100). Ini BUKAN
 * penilaian fonetik/pengucapan per bunyi.
 */
export function speechScore(spoken: string, target: string): number {
  const a = speechTokens(spoken);
  const b = speechTokens(target);
  if (b.length === 0 || a.length === 0) return 0;
  let prev = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    const row = new Array<number>(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      row[j] = a[i - 1] === b[j - 1]
        ? (prev[j - 1] ?? 0) + 1
        : Math.max(prev[j] ?? 0, row[j - 1] ?? 0);
    }
    prev = row;
  }
  const lcs = prev[b.length] ?? 0;
  return Math.round((lcs / Math.max(a.length, b.length)) * 100);
}

export type SpeechBreakdown = {
  /** % kata target yang dikenali mikrofon (bukan nilai fonetik). */
  recognized: number;
  /** % kata target yang terucap lengkap (tanpa hukuman kata tambahan). */
  completeness: number;
  matched: number;
  total: number;
  missing: string[];
  fluencyLabel: string;
  clarityLabel: string;
};

/**
 * Pisahkan penilaian speaking jadi aspek jujur dari teks pengenal suara:
 * kata dikenali, kelengkapan, kelancaran (dari jumlah kata terucap),
 * kejelasan (kata dikenali). TIDAK menilai bunyi per huruf/fonetik/aksen.
 */
export function speechBreakdown(spoken: string, target: string): SpeechBreakdown {
  const a = speechTokens(spoken);
  const b = speechTokens(target);
  const recognized = speechScore(spoken, target);
  // Kelengkapan: kata target yang muncul berurutan di ucapan.
  let matched = 0;
  const missing: string[] = [];
  const pool = [...a];
  for (const w of b) {
    const idx = pool.indexOf(w);
    if (idx >= 0) { matched++; pool.splice(idx, 1); } else missing.push(w);
  }
  const completeness = b.length ? Math.round((matched / b.length) * 100) : 0;
  const fluencyLabel = a.length === 0 ? "Belum terdengar"
    : completeness >= 85 ? "Mengalir, hampir lengkap"
    : completeness >= 55 ? "Cukup mengalir, ada yang terlewat"
    : "Pelan-pelan saja, ulangi per potongan";
  const clarityLabel = recognized >= 85 ? "Kata-katamu jelas dikenali"
    : recognized >= 55 ? "Sebagian kata dikenali"
    : "Banyak kata belum dikenali — dekatkan HP, bicara lebih jelas";
  return { recognized, completeness, matched, total: b.length, missing, fluencyLabel, clarityLabel };
}



/**
 * r85 temuan vision r84 (Dengarkan semua tanpa Stop): hanya sebagian
 * layar yang punya tombol Berhenti sendiri; Dengarkan di Bank Kata,
 * Verb, studio, cerita, dan tutor tidak bisa dihentikan selain
 * mengetuk Dengarkan lain. Sekarang SATU tombol Berhenti melayang
 * muncul selama suara apa pun berbunyi (semua jalur lewat
 * notifySpeechStarted di bawah), dan hilang saat suara selesai atau
 * dihentikan. Mengetuknya menghentikan sungguhan (stopSpeaking:
 * token naik, antrean lama tidak lanjut) dan memberi tahu layar
 * yang sedang memutar lewat event agar statusnya ikut berhenti,
 * bukan menggantung "Sedang berbunyi".
 */
export const SPEECH_STOPPED_EVENT = "eq-speech-stopped";
let tombolBerhentiTimer: ReturnType<typeof setTimeout> | null = null;

function sembunyikanTombolBerhenti(): void {
  if (tombolBerhentiTimer) clearTimeout(tombolBerhentiTimer);
  tombolBerhentiTimer = null;
  try { document.getElementById("eq-tombol-berhenti")?.remove(); } catch { /* abaikan */ }
}

function tampilkanTombolBerhenti(text: string, rate: number, durationMs?: number): void {
  try {
    if (!document.getElementById("eq-tombol-berhenti")) {
      const tombol = document.createElement("button");
      tombol.id = "eq-tombol-berhenti";
      tombol.type = "button";
      tombol.textContent = "■ Berhenti";
      tombol.setAttribute("aria-label", "Berhenti mendengarkan");
      tombol.style.cssText = [
        "position:fixed", "right:14px",
        "bottom:calc(96px + var(--eq-bottom-clearance, 0px))",
        "z-index:95", "min-height:48px", "padding:10px 18px",
        "border-radius:999px", "border:2px solid var(--red-dark,#d33131)",
        "background:var(--red,#ff4b4b)", "color:#fff",
        "font:800 15px Nunito,system-ui,sans-serif",
        "box-shadow:0 4px 0 var(--red-dark,#d33131)", "cursor:pointer",
      ].join(";");
      tombol.addEventListener("click", () => {
        stopSpeaking();
        try { window.dispatchEvent(new Event(SPEECH_STOPPED_EVENT)); } catch { /* abaikan */ }
      });
      document.body.appendChild(tombol);
    }
    // Pengaman: tombol tidak menggantung selamanya bila event
    // selesai suara tidak pernah datang (bug TTS sebagian HP).
    const perkiraanMs = durationMs !== undefined && durationMs > 0
      ? durationMs + 1500
      : (text.length / (13 * Math.max(0.4, rate))) * 1000 + 2500;
    if (tombolBerhentiTimer) clearTimeout(tombolBerhentiTimer);
    tombolBerhentiTimer = setTimeout(
      sembunyikanTombolBerhenti, Math.min(240000, Math.max(3000, perkiraanMs)));
  } catch { /* tombol gagal tampil tidak boleh merusak suara */ }
}

export function notifySpeechStarted(
  text: string, rate: number, durationMs?: number,
): void {
  notifySpeechStartedSound(text, rate, durationMs);
  tampilkanTombolBerhenti(text, rate, durationMs);
}

export function notifySpeechEnded(): void {
  notifySpeechEndedSound();
  sembunyikanTombolBerhenti();
}

/**
 * r82 bukti HP vision (Di Warung): audio terpotong dan kresek di
 * akhir. Suara AI (PCM mentah) dulu diputar apa adanya dari sampel
 * pertama sampai terakhir: sampel ujung yang tidak nol bunyinya klik/
 * kresek, dan fonem terakhir bisa terpotong latensi keluaran HP.
 * Sekarang tiap buffer suara AI diberi fade-in 8 ms, fade-out 30 ms,
 * dan bantalan sunyi 200 ms di akhir sebelum diputar. Murni dan
 * teruji: tepi buffer selalu mendekati nol, ekornya sunyi.
 */
export const PCM_TAIL_PAD_MS = 200;
// r85 temuan vision r84 (kresek masih terdengar): fade 8/30 ms
// terlalu pendek untuk keluaran HP kelas bawah dan sampel pertama
// langsung menghantam. Sekarang ada bantalan sunyi 60 ms di awal,
// fade-in 18 ms, fade-out 60 ms — tepi benar-benar dari/ke nol.
export const PCM_HEAD_PAD_MS = 60;

export function preparePcmChannel(
  samples: Float32Array, sampleRate: number,
): Float32Array {
  const head = Math.max(0, Math.round((sampleRate * PCM_HEAD_PAD_MS) / 1000));
  const pad = Math.max(0, Math.round((sampleRate * PCM_TAIL_PAD_MS) / 1000));
  const out = new Float32Array(head + samples.length + pad);
  out.set(samples, head);
  const fadeIn = Math.min(samples.length, Math.round(sampleRate * 0.018));
  for (let i = 0; i < fadeIn; i += 1) {
    out[head + i] = (out[head + i] ?? 0) * (fadeIn <= 1 ? 1 : i / (fadeIn - 1));
  }
  const fadeOut = Math.min(samples.length, Math.round(sampleRate * 0.06));
  for (let i = 0; i < fadeOut; i += 1) {
    const at = head + samples.length - fadeOut + i;
    out[at] = (out[at] ?? 0) * (fadeOut <= 1 ? 0 : 1 - i / (fadeOut - 1));
  }
  return out;
}

/** PCM 16-bit base64 -> AudioBuffer siap putar (fade + bantalan ekor). */
export function pcmBase64ToBuffer(
  ctx: AudioContext, audio: string, sampleRate: number,
): AudioBuffer | null {
  const binary = atob(audio);
  const samples = Math.floor(binary.length / 2);
  // r84 temuan vision r83 (Thank/Sorry kresek/senyap): audio AI
  // kata pendek bisa <0,25 detik dan dulu dibuang sebagai tidak
  // valid. Batasnya sekarang 40 ms; fade+bantalan tetap menjaga tepi.
  if (samples < sampleRate * 0.04) return null;
  const raw = new Float32Array(samples);
  for (let i = 0; i < samples; i += 1) {
    const lo = binary.charCodeAt(i * 2);
    const hi = binary.charCodeAt(i * 2 + 1);
    raw[i] = (((hi << 8) | lo) << 16 >> 16) / 32768;
  }
  const prepared = preparePcmChannel(raw, sampleRate);
  const buffer = ctx.createBuffer(1, prepared.length, sampleRate);
  buffer.getChannelData(0).set(prepared);
  return buffer;
}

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

// r83 temuan vision r82 (audio queue/stop): suara AI (PCM) yang sedang
// berbunyi dulu tidak bisa dihentikan tombol Berhenti/tab lain —
// stopSpeaking hanya membatalkan TTS perangkat, sumber PCM lanjut
// sendiri dan menimpa suara berikutnya. Sekarang SATU sumber AI aktif
// dicatat di sini; stopSpeaking dan ketukan Dengarkan baru
// menghentikannya sungguhan sebelum suara berikutnya mulai.
let activeAiSource: AudioBufferSourceNode | null = null;

export function trackAiAudioSource(src: AudioBufferSourceNode): void {
  if (activeAiSource && activeAiSource !== src) {
    try { activeAiSource.stop(); } catch { /* sudah berhenti */ }
  }
  activeAiSource = src;
  const prev = src.onended;
  src.onended = (ev) => {
    if (activeAiSource === src) activeAiSource = null;
    prev?.call(src, ev);
  };
}

export function stopAiAudioSource(): void {
  const src = activeAiSource;
  activeAiSource = null;
  if (src) {
    try { src.stop(); } catch { /* sudah berhenti */ }
  }
}

export function currentSpeechToken(): number {
  return speechToken;
}

/**
 * r79: sebagian browser mengirim onstart lalu onend hampir seketika
 * untuk kalimat yang sebenarnya tidak pernah terdengar. Kalimat
 * sepanjang ini tidak mungkin selesai secepat itu, jadi perlakukan
 * sebagai senyap dan beralih ke suara cadangan/AI.
 */
export function speechEndedTooFast(
  text: string, rate: number, elapsedMs: number,
): boolean {
  const clean = text.trim();
  if (clean.length < 18) return false;
  const expectedMs = (clean.length / (13 * Math.max(0.4, rate))) * 1000;
  return elapsedMs < Math.min(450, expectedMs * 0.22);
}

/**
 * r76 temuan vision r75: tombol Dengarkan masih senyap di banyak
 * layar (Bank Kata, Verb, studio, tutor) karena pemanggilnya tidak
 * memasang onError — kegagalan suara perangkat hilang tanpa sebab.
 * Sekarang kegagalan tanpa onError menampilkan pemberitahuan
 * terlihat dari SATU tempat ini, lengkap dengan sebab, alternatif
 * (teksnya tetap bisa dibaca), dan tombol Coba lagi yang memutar
 * ulang teks yang sama. Pemanggil yang sudah menangani onError
 * sendiri (LessonRunner, listening) tidak didobel.
 */
let catatanSuaraTimer: ReturnType<typeof setTimeout> | null = null;

export function tampilCatatanSuaraGagal(
  text: string, rate: number, pitch: number,
  // r101: tombol coba lagi memutar ulang dengan cara yang sama
  // (speakMixed untuk teks campuran), bukan selalu suara Inggris.
  ulang?: () => void,
): void {
  try {
    document.getElementById("eq-catatan-suara")?.remove();
    const kotak = document.createElement("div");
    kotak.id = "eq-catatan-suara";
    kotak.setAttribute("role", "status");
    kotak.style.cssText = [
      "position:fixed", "left:12px", "right:12px",
      "bottom:calc(96px + var(--eq-bottom-clearance, 0px))",
      "z-index:90", "max-width:560px", "margin:0 auto",
      "background:var(--warn-bg,#fff4e0)", "color:var(--warn-text,#7a4b00)",
      "border:2px solid var(--gold,#ffc800)", "border-radius:16px",
      "padding:10px 12px", "font:600 14px/1.45 Nunito,system-ui,sans-serif",
      "box-shadow:0 6px 20px rgba(0,0,0,.18)",
    ].join(";");
    const pesan = document.createElement("span");
    pesan.textContent = "Suara perangkat tidak berbunyi di browser ini. "
      + "Periksa volume, atau coba browser lain; teksnya tetap bisa kamu baca dan soal tetap bisa dikerjakan. ";
    const coba = document.createElement("button");
    coba.type = "button";
    coba.textContent = "Coba Dengarkan lagi";
    coba.style.cssText = "font:800 14px Nunito,system-ui,sans-serif;"
      + "color:var(--blue-dark,#1899d6);text-decoration:underline;"
      + "background:none;border:none;padding:4px 2px;cursor:pointer";
    coba.addEventListener("click", () => {
      kotak.remove();
      if (ulang) ulang();
      else speak(text, rate, undefined, undefined, pitch);
    });
    const tutup = document.createElement("button");
    tutup.type = "button";
    tutup.textContent = "Tutup";
    tutup.setAttribute("aria-label", "Tutup pemberitahuan suara");
    tutup.style.cssText = coba.style.cssText;
    tutup.addEventListener("click", () => kotak.remove());
    kotak.append(pesan, coba, tutup);
    document.body.appendChild(kotak);
    if (catatanSuaraTimer) clearTimeout(catatanSuaraTimer);
    catatanSuaraTimer = setTimeout(() => kotak.remove(), 9000);
  } catch { /* pemberitahuan gagal tidak boleh merusak soal */ }
}

/**
 * r77 temuan vision r76: Dengarkan "neighbour" masih senyap, hanya
 * peringatan. Peringatan saja tidak mengajar bunyi kata, jadi
 * kegagalan suara perangkat sekarang beralih sungguhan ke suara
 * AI (server aiVoice, cache per teks) untuk semua pemanggil tanpa
 * onError sendiri — Bank Kata, Verb, studio, tutor, dan panel
 * ajar. Peringatan hanya tampil bila suara AI pun tidak tersedia.
 */
const aiCadanganCache = new Map<string, { audio: string; rate: number }>();

function tampilCatatanSuaraMenyiapkan(): void {
  try {
    document.getElementById("eq-catatan-suara")?.remove();
    const kotak = document.createElement("div");
    kotak.id = "eq-catatan-suara";
    kotak.setAttribute("role", "status");
    kotak.style.cssText = [
      "position:fixed", "left:12px", "right:12px",
      "bottom:calc(96px + var(--eq-bottom-clearance, 0px))",
      "z-index:90", "max-width:560px", "margin:0 auto",
      "background:var(--info-bg,#ddf4ff)", "color:var(--info-text,#0b4a6b)",
      "border:2px solid var(--blue,#1cb0f6)", "border-radius:16px",
      "padding:10px 12px", "font:700 14px/1.45 Nunito,system-ui,sans-serif",
      "box-shadow:0 6px 20px rgba(0,0,0,.18)",
    ].join(";");
    kotak.textContent = "Suara perangkat diam, menyiapkan suara AI…";
    document.body.appendChild(kotak);
    if (catatanSuaraTimer) clearTimeout(catatanSuaraTimer);
    catatanSuaraTimer = setTimeout(() => kotak.remove(), 12000);
  } catch { /* abaikan */ }
}

async function cobaSuaraAiCadangan(
  text: string, rate: number, token: number,
  onStart?: () => void, onEnd?: () => void,
): Promise<boolean> {
  try {
    tampilCatatanSuaraMenyiapkan();
    const aiText = aiVoiceText([{ text, lang: "en" }]).slice(0, 1200);
    let cached = aiCadanganCache.get(aiText);
    if (!cached) {
      const { api } = await import("./api");
      const result = await Promise.race([
        api.aiVoice({ text: aiText, lang: "en" }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("suara-ai-lama")), 9000)),
      ]);
      if (!result.audio_base64) return false;
      cached = { audio: result.audio_base64, rate: result.sample_rate };
      aiCadanganCache.set(aiText, cached);
    }
    if (token !== speechToken) return true; // digantikan ketukan lain
    // r79: pakai konteks bersama yang dibuka saat tombol diketuk,
    // bukan konteks baru sesudah jaringan yang bisa tertahan browser.
    const ctx = unlockAudioContext();
    if (!ctx) return false;
    // r82: fade tepi + bantalan ekor, tidak kresek/terpotong di akhir.
    const buffer = pcmBase64ToBuffer(ctx, cached.audio, cached.rate);
    if (!buffer) return false;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = Math.max(0.62, Math.min(1.05, rate / 0.88));
    // r84: onended dipasang SEBELUM trackAiAudioSource (dulu
    // ditimpa sesudahnya, pelacakan sumber aktif rusak), dan
    // Berhenti/ketukan baru tidak memanggil onEnd — antrean
    // berikutnya tidak jalan sendiri sesudah audio dihentikan.
    src.onended = () => {
      if (token !== speechToken) return;
      notifySpeechEnded();
      onEnd?.();
    };
    trackAiAudioSource(src);
    src.connect(ctx.destination);
    await ctx.resume();
    if (ctx.state !== "running" || token !== speechToken) {
      return token !== speechToken;
    }
    document.getElementById("eq-catatan-suara")?.remove();
    notifySpeechStarted(text, rate, (buffer.duration / src.playbackRate.value) * 1000);
    onStart?.();
    src.start();
    return true;
  } catch {
    return false;
  }
}

/**
 * Ucapkan teks Inggris dengan suara perangkat (r60 A1).
 *
 * Di HP pengguna suara pilihan terbaik pernah diam saja: tidak ada
 * onstart, tidak ada onerror, lalu layar lama membuka transkrip dan
 * membocorkan jawaban. Sekarang kegagalan itu terdeteksi sungguhan:
 * teks dipecah per kalimat, synth di-resume (sebagian Android
 * meninggalkan speechSynthesis dalam keadaan paused), dan bila
 * suara pilihan tidak mulai berbunyi, dicoba sekali lagi dengan
 * suara lokal/bawaan perangkat. Bila tetap diam, `onError` dipanggil
 * supaya pemanggil bisa beralih ke suara AI — transkrip tidak pernah
 * dibuka otomatis dari sini. Pemanggil lama tanpa onError tetap
 * menerima onEnd agar tidak ada tombol yang macet.
 */
export function speak(
  text: string,
  rate = 0.88,
  onEnd?: () => void,
  onStart?: () => void,
  // r41: nada suara, untuk membedakan dua pembicara percakapan
  // listening (suara perangkat yang sama, nada digeser sedikit).
  pitch = 1,
  onError?: () => void,
): boolean {
  const token = ++speechToken;
  // r83: ketukan baru menang atas suara AI lama dan catatan lama.
  stopAiAudioSource();
  try { document.getElementById("eq-catatan-suara")?.remove(); } catch { /* abaikan */ }
  // r79: buka konteks audio bersama selagi masih dalam gestur ketukan,
  // supaya suara AI cadangan yang datang sesudah jaringan boleh bunyi.
  unlockAudioContext();
  try {
    const synth = window.speechSynthesis;
    const voicesNow = synth?.getVoices() ?? [];
    const hasEnglishVoice = voicesNow.some((v) =>
      v.lang.toLowerCase().replace("_", "-").startsWith("en"));
    if (!synth || (voicesNow.length > 0 && !hasEnglishVoice)) {
      if (onError || !text.trim()) return false;
      // r77: tanpa suara perangkat langsung suara AI, bukan
      // peringatan saja.
      void cobaSuaraAiCadangan(text, rate, token, onStart, onEnd)
        .then((bunyi) => {
          if (!bunyi && token === speechToken) {
            tampilCatatanSuaraGagal(text, rate, pitch);
            onEnd?.();
          }
        });
      return true;
    }
    const chunks = chunkForSpeech(text, 140);
    if (chunks.length === 0) return false;
    let started = false;
    let settled = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;
    const clearWatchdog = () => {
      if (watchdog) clearTimeout(watchdog);
      watchdog = null;
    };
    const finish = () => {
      if (settled || token !== speechToken) return;
      settled = true;
      clearWatchdog();
      notifySpeechEnded();
      onEnd?.();
    };
    const fail = () => {
      if (settled || token !== speechToken) return;
      settled = true;
      clearWatchdog();
      notifySpeechEnded();
      if (onError) onError();
      else {
        // r77: suara perangkat diam -> suara AI sungguhan dulu;
        // peringatan hanya bila AI pun tidak tersedia.
        void cobaSuaraAiCadangan(text, rate, token, onStart, onEnd)
          .then((bunyi) => {
            if (!bunyi && token === speechToken) {
              tampilCatatanSuaraGagal(text, rate, pitch);
              onEnd?.();
            }
          });
      }
    };
    const fallbackVoice = (): SpeechSynthesisVoice | null => {
      const voices = synth.getVoices().filter((v) =>
        v.lang.toLowerCase().replace("_", "-").startsWith("en"));
      return voices.find((v) => v.localService && v.default)
        ?? voices.find((v) => v.localService)
        ?? voices.find((v) => v.default)
        ?? null;
    };
    const startAttempt = (attempt: number) => {
      if (settled || token !== speechToken) return;
      let index = 0;
      let attemptStarted = false;
      const retryOrFail = (forceRetry = false) => {
        if (settled || token !== speechToken) return;
        clearWatchdog();
        if (attempt === 0 && (!attemptStarted || forceRetry)) {
          try { synth.cancel(); } catch { /* abaikan */ }
          setTimeout(() => startAttempt(1), 60);
          return;
        }
        fail();
      };
      const speakChunk = (chunkRetried = false) => {
        if (settled || token !== speechToken) return;
        const chunk = chunks[index];
        if (!chunk) { finish(); return; }
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.lang = "en-US";
        utter.rate = rate;
        utter.pitch = Math.min(2, Math.max(0.5, pitch));
        const voice = attempt === 0 && !chunkRetried
          ? englishVoice(synth) : fallbackVoice();
        if (voice) utter.voice = voice;
        let chunkStarted = false;
        let chunkStartedAt = 0;
        let chunkDone = false;
        const selesaiPotongan = () => {
          if (chunkDone || settled || token !== speechToken) return;
          chunkDone = true;
          clearWatchdog();
          // Sebagian perangkat mengirim onend tanpa onstart, atau
          // onstart+onend hampir seketika, untuk ucapan yang
          // sebenarnya tidak bunyi. Itu kegagalan, bukan selesai —
          // coba suara cadangan / suara AI.
          if (!chunkStarted
            || speechEndedTooFast(chunk, rate, Date.now() - chunkStartedAt)) {
            if (!chunkRetried && index > 0) {
              try { synth.cancel(); } catch { /* abaikan */ }
              setTimeout(() => speakChunk(true), 60);
              return;
            }
            retryOrFail(true);
            return;
          }
          index += 1;
          speakChunk();
        };
        utter.onstart = () => {
          if (token !== speechToken) return;
          chunkStarted = true;
          chunkStartedAt = Date.now();
          attemptStarted = true;
          clearWatchdog();
          // r101 P0 audio (audit vision r100): pengawas dulu
          // dibersihkan saat potongan mulai bunyi, jadi potongan
          // yang onend-nya tidak pernah datang (bug TTS sebagian
          // Android) menggantung antrean + status "Sedang
          // berbunyi" selamanya. Pengaman jauh jauh di atas
          // perkiraan durasi: potongan dianggap selesai dan
          // antrean lanjut (synth mengantre, tidak menimpa).
          watchdog = setTimeout(selesaiPotongan,
            Math.max(12000, (chunk.length / (9 * Math.max(0.4, rate))) * 1000));
          // r82: ducking musik diperpanjang tiap potongan mulai, jadi
          // bacaan panjang tidak ditimpa musik kembali keras di tengah.
          notifySpeechStarted(chunk, rate);
          if (!started) {
            started = true;
            onStart?.();
          }
        };
        utter.onend = selesaiPotongan;
        utter.onerror = (event) => {
          if (token !== speechToken) return;
          // r84 temuan vision r83 (antre senyap, replay terkunci):
          // canceled/interrupted sesudah bunyi mulai dulu dibiarkan,
          // rantai potongan macet selamanya dan onEnd tidak pernah
          // datang. Sekarang potongan itu dianggap selesai dan
          // antrean lanjut/selesai jujur.
          if ((event.error === "canceled" || event.error === "interrupted")
            && chunkStarted) {
            if (chunkDone) return;
            chunkDone = true;
            clearWatchdog();
            index += 1;
            speakChunk();
            return;
          }
          retryOrFail();
        };
        // r79: pengawas senyap di TIAP potongan, bukan hanya potongan
        // pertama; potongan berikutnya yang diam tidak lagi membuat
        // status berbunyi menggantung tanpa suara.
        clearWatchdog();
        watchdog = setTimeout(() => {
          if (!chunkRetried && index > 0) {
            try { synth.cancel(); } catch { /* abaikan */ }
            speakChunk(true);
            return;
          }
          retryOrFail(true);
        }, index === 0 && !chunkRetried ? 2600 : 1500);
        try { synth.resume(); } catch { /* abaikan */ }
        synth.speak(utter);
      };
      speakChunk();
    };
    // Pengucapan selalu menang atas bunyi tombol: tandai TTS aktif dan
    // potong ekor bunyi tombol yang masih berbunyi. Musik latar pelan
    // (ducking) selama bicara, kembali sendiri setelah selesai.
    notifySpeechStarted(text, rate);
    try { synth.resume(); } catch { /* abaikan */ }
    // r94 P0 TTS Inggris senyap: ketukan pertama sebelum daftar
    // suara termuat (getVoices kosong) dulu langsung bicara tanpa
    // suara terpilih — di sebagian perangkat hasilnya diam total
    // lalu pengawas membatalkan. Sekarang tunggu voiceschanged
    // maksimal 900ms; token memastikan ketukan baru tetap menang.
    if (voicesNow.length === 0 && !synth.speaking && !synth.pending) {
      let mulai = false;
      const jalan = () => {
        if (mulai || token !== speechToken) return;
        mulai = true;
        startAttempt(0);
      };
      synth.addEventListener?.("voiceschanged", jalan, { once: true });
      setTimeout(jalan, 900);
    } else if (synth.speaking || synth.pending) {
      // Ada ucapan berjalan/antre: batalkan dulu. Di Chrome Android,
      // speak() persis setelah cancel() kadang hilang/telat, jadi beri
      // jeda sangat singkat; token memastikan hanya ucapan terakhir
      // yang berbunyi bila pengguna mengetuk beruntun.
      synth.cancel();
      setTimeout(() => startAttempt(0), 50);
    } else {
      startAttempt(0);
    }
    return true;
  } catch {
    if (token === speechToken) notifySpeechEnded();
    return false;
  }
}


/**
 * r83 temuan vision r82 (tutor): balasan Qori campuran Indonesia +
 * kutipan Inggris dulu dibacakan satu suara Inggris, jadi penjelasan
 * Indonesianya bunyi kacau. Sekarang segmen Indonesia dibaca suara
 * Indonesia dan kutipan Inggris suara Inggris, berurutan satu antrean,
 * bisa dihentikan stopSpeaking seperti suara lain.
 */
export function speakMixed(text: string, rate = 0.95): boolean {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return false;
  // Tanpa kutipan: tebak bahasa utamanya dari kata penanda.
  const hasQuote = /"[^"]+"/.test(clean);
  const baseLang = hasQuote ? "id" : guessQuotedLang(clean, "");
  const segments = segmentMixedText(clean, baseLang);
  if (segments.length === 1 && segments[0]?.lang === "en") {
    return speak(clean, rate);
  }
  const token = ++speechToken;
  stopAiAudioSource();
  unlockAudioContext();
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    const queue: SpeechSegment[] = segments.flatMap((seg) =>
      chunkForSpeech(seg.text, 150).map((chunk) => ({ text: chunk, lang: seg.lang })));
    if (queue.length === 0) return false;
    synth.cancel();
    notifySpeechStarted(clean, rate);
    let index = 0;
    let bunyiSatuPun = false;
    const next = () => {
      if (token !== speechToken) return;
      const seg = queue[index];
      if (!seg) {
        notifySpeechEnded();
        // r100 P0 audio: dulu antrean campuran yang seluruhnya
        // senyap (tidak ada suara Indonesia/Inggris di HP)
        // selesai diam-diam seolah sudah dibacakan. Sekarang
        // kegagalan total dikatakan jujur dengan tombol coba lagi.
        if (!bunyiSatuPun) {
          tampilCatatanSuaraGagal(clean, rate, 1,
            () => { speakMixed(clean, rate); });
        }
        return;
      }
      const utter = new SpeechSynthesisUtterance(seg.text);
      utter.lang = seg.lang === "id" ? "id-ID" : "en-US";
      utter.rate = rate;
      const voice = bestDeviceVoice(synth, seg.lang);
      // r101: daftar suara sudah termuat tapi tidak ada suara
      // bahasa segmen ini — jangan dibacakan suara bawaan bahasa
      // lain (bunyi kacau/senyap). Lewati segmennya; bila semua
      // lewat, kegagalan total dilaporkan jujur di akhir.
      if (!voice && synth.getVoices().length > 0) {
        index += 1;
        next();
        return;
      }
      if (voice) utter.voice = voice;
      let advanced = false;
      let started = false;
      let startedAt = 0;
      const advance = () => {
        if (advanced || token !== speechToken) return;
        advanced = true;
        index += 1;
        next();
      };
      utter.onstart = () => {
        started = true;
        startedAt = Date.now();
        notifySpeechStarted(seg.text, rate);
      };
      utter.onend = () => {
        // onend tanpa onstart = tidak pernah bunyi, bukan selesai;
        // tetap lanjut antrean, kegagalan total dilaporkan di akhir.
        // r101: onstart+onend hampir seketika untuk segmen panjang
        // juga bukan bunyi (speechEndedTooFast) — dulu tetap
        // dihitung berbunyi sehingga senyap total tidak dilaporkan.
        if (started
          && !speechEndedTooFast(seg.text, rate, Date.now() - startedAt)) {
          bunyiSatuPun = true;
        }
        advance();
      };
      utter.onerror = () => {
        // r84: canceled/interrupted tidak menggantung antrean tutor.
        advance();
      };
      // r100 P0 audio: pengawas lama melompati potongan sesudah
      // maks(4 detik, panjang x 220ms) TANPA peduli potongan itu
      // sedang berbunyi — potongan berikutnya antre menimpa suara
      // yang belum selesai. Sekarang pengawas hanya melompati
      // potongan yang tidak pernah mulai bunyi; yang sudah mulai
      // ditunggu onend-nya, dengan pengaman jauh di atas perkiraan.
      window.setTimeout(() => { if (!advanced && !started) advance(); },
        4000);
      window.setTimeout(() => {
        if (advanced) return;
        if (started) bunyiSatuPun = true;
        advance();
      }, Math.max(12000, seg.text.length * 320));
      try { synth.resume(); } catch { /* abaikan */ }
      window.setTimeout(() => { if (token === speechToken) synth.speak(utter); },
        index === 0 ? 50 : 0);
    };
    next();
    return true;
  } catch {
    if (token === speechToken) notifySpeechEnded();
    return false;
  }
}

/** Hentikan suara yang sedang diputar. */
export function stopSpeaking(): void {
  speechToken += 1; // event selesai ucapan lama tidak berlaku lagi
  stopAiAudioSource();
  try { document.getElementById("eq-catatan-suara")?.remove(); } catch { /* abaikan */ }
  try {
    window.speechSynthesis?.cancel();
    window.speechSynthesis?.resume();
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
