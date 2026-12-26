// Sound design Belajar Bahasa Inggris: pop/click lembut ala aplikasi profesional.
//
// Prinsipnya (perbaikan dari bunyi lama yang nyaring & terasa aneh):
// - Nada sine murni dengan pitch yang turun halus (karakter "pop" empuk),
//   bukan bunyi dengung/buzzer dan bukan ping tinggi.
// - Volume kecil (peak <= 0,07; bunyi lama 0,16 dengan serangan instan).
// - Serangan suara dihaluskan (fade-in beberapa milidetik) supaya tidak ada
//   bunyi "klik kasar" di awal, lalu ekornya memudar cepat.
// - Semua bunyi lewat lowpass + kompresor lembut: tidak ada frekuensi tajam
//   dan bunyi yang bertumpuk tidak bisa jadi keras mengagetkan.
// - Anti dobel: ketukan cepat beruntun di-throttle per jenis bunyi dan
//   jumlah suara bersamaan dibatasi.
// - Suara listening/pengucapan (TTS) selalu menang: selama TTS bicara,
//   bunyi tombol/efek ditahan supaya tidak menutupi pengucapan.
// - Mode senyap dihormati sebisa mungkin di web: audio session "ambient"
//   (Safari/iOS) membuat bunyi mengikuti saklar senyap, dan konteks audio
//   ditidurkan saat aplikasi tidak terlihat. Bunyi hanya pernah dibuat
//   dari ketukan pengguna, tidak pernah berbunyi sendiri saat dibuka.

import {
  CUSTOM_MUSIC_MIME, customMusicKey, getCustomMusicBlob, getCustomMusicMeta,
  type CustomMusicMeta,
} from "./customMusic";

export type SoundKind = "tap" | "primary" | "select" | "correct" | "wrong" | "finish";

type NoteSpec = {
  /** Frekuensi awal -> akhir (Hz); turun halus = karakter pop empuk. */
  from: number;
  to: number;
  /** Jeda mulai dari awal bunyi (detik). */
  delay: number;
  /** Panjang bunyi (detik), termasuk ekor pudar. */
  dur: number;
  /** Volume puncak nada ini (0-1), sengaja kecil. */
  peak: number;
};

export type SoundSpec = {
  notes: NoteSpec[];
  /** Jarak minimum antar bunyi sejenis (ms); ketuk lebih cepat dari ini ditahan. */
  minGapMs: number;
};

export const SOUND_SPECS: Record<SoundKind, SoundSpec> = {
  // Ketuk tombol biasa: pop sangat pendek & pelan.
  tap: {
    minGapMs: 90,
    notes: [{ from: 470, to: 320, delay: 0, dur: 0.07, peak: 0.045 }],
  },
  // Tombol utama (Lanjut Main, Lanjut, Mulai): pop sedikit lebih berisi,
  // tetap lembut, terasa "mantap" tanpa mengagetkan.
  primary: {
    minGapMs: 120,
    notes: [{ from: 540, to: 350, delay: 0, dur: 0.1, peak: 0.065 }],
  },
  // Memilih jawaban/kata: tick ringan, lebih kecil dari tombol utama.
  select: {
    minGapMs: 80,
    notes: [{ from: 590, to: 450, delay: 0, dur: 0.06, peak: 0.04 }],
  },
  // Benar: dua nada naik yang hangat (C5 -> G5), bukan ping tinggi.
  correct: {
    minGapMs: 300,
    notes: [
      { from: 523, to: 515, delay: 0, dur: 0.16, peak: 0.055 },
      { from: 784, to: 770, delay: 0.09, dur: 0.24, peak: 0.06 },
    ],
  },
  // Salah: dua nada turun pelan & rendah, memberi tahu tanpa menghukum.
  // Sine murni (bukan triangle/buzzer) supaya tidak berdengung.
  wrong: {
    minGapMs: 300,
    notes: [
      { from: 330, to: 322, delay: 0, dur: 0.18, peak: 0.05 },
      { from: 262, to: 255, delay: 0.13, dur: 0.26, peak: 0.05 },
    ],
  },
  // Selesai pelajaran: tiga nada naik pendek, perayaan kecil yang sopan.
  finish: {
    minGapMs: 600,
    notes: [
      { from: 523, to: 518, delay: 0, dur: 0.18, peak: 0.055 },
      { from: 659, to: 652, delay: 0.1, dur: 0.18, peak: 0.055 },
      { from: 784, to: 772, delay: 0.2, dur: 0.42, peak: 0.06 },
    ],
  },
};

/**
 * Keputusan murni boleh/tidaknya satu bunyi dimainkan. Dipisah dari mesin
 * audio supaya bisa diuji otomatis: mati = diam, TTS bicara = diam,
 * ketukan terlalu rapat = ditahan (tidak bunyi dobel/bertumpuk).
 */
export function shouldPlaySound(
  kind: SoundKind,
  enabled: boolean,
  nowMs: number,
  lastPlayedMs: number | undefined,
  speechActive: boolean,
): boolean {
  if (!enabled) return false;
  if (speechActive) return false;
  if (lastPlayedMs !== undefined && nowMs - lastPlayedMs < SOUND_SPECS[kind].minGapMs) {
    return false;
  }
  return true;
}

// ---------- Keadaan suara pengucapan (TTS) ----------
// speech.ts memberi tahu modul ini saat TTS mulai/selesai bicara, supaya
// bunyi tombol tidak pernah menutupi listening/pengucapan.

let speechActiveUntilMs = 0;

export function notifySpeechStarted(
  text: string, rate: number, durationMs?: number,
): void {
  // Perkiraan lama bicara sebagai pengaman bila event selesai TTS tidak
  // pernah datang (bug sebagian Android): setelah itu bunyi tombol bebas lagi.
  // r82: batas lama 30 detik membuat musik latar kembali keras di
  // tengah bacaan materi/suara AI yang lebih panjang (terdengar
  // menutupi + kresek di akhir kalimat). Pemanggil yang tahu durasi
  // audio aslinya sekarang memberikannya; perkiraan teks dibatasi
  // 4 menit, bukan 30 detik.
  const charsPerSecond = 13 * Math.max(0.4, rate);
  const estimatedMs = durationMs !== undefined && durationMs > 0
    ? Math.min(240000, durationMs + 800)
    : Math.min(240000, (text.length / charsPerSecond) * 1000 + 600);
  speechActiveUntilMs = Date.now() + estimatedMs;
  // Potong ekor bunyi tombol yang masih berbunyi agar pengucapan bersih.
  silenceUiTail();
  // Musik latar otomatis pelan (ducking) selama listening/pengucapan/AI
  // bicara, lalu kembali sendiri setelah selesai.
  duckMusic(true);
  if (speechDuckTimer) clearTimeout(speechDuckTimer);
  speechDuckTimer = setTimeout(() => {
    speechActiveUntilMs = 0;
    if (!micActive) duckMusic(false);
  }, estimatedMs);
}

export function notifySpeechEnded(): void {
  speechActiveUntilMs = 0;
  if (speechDuckTimer) clearTimeout(speechDuckTimer);
  speechDuckTimer = null;
  if (!micActive) duckMusic(false);
}

let speechDuckTimer: ReturnType<typeof setTimeout> | null = null;
// Mikrofon dihitung per sesi (bukan boolean): dua sesi yang tumpang
// tindih tidak saling melepas ducking, dan sesi yang selesai duluan
// tidak membuat musik keras lagi saat sesi lain masih merekam.
let micSessions = 0;
let micActive = false;

/** Mikrofon aktif: musik latar pelan agar suara pengguna jelas terekam. */
export function notifyMicActive(active: boolean): void {
  micSessions = Math.max(0, micSessions + (active ? 1 : -1));
  micActive = micSessions > 0;
  duckMusic(micActive || isSpeechActive());
}

export function isSpeechActive(nowMs: number = Date.now()): boolean {
  return nowMs < speechActiveUntilMs;
}

// ---------- Mesin audio ----------

let audioCtx: AudioContext | null = null;
let master: GainNode | null = null;
/**
 * Kompresor bersama. Musik latar masuk langsung ke sini (melewati lowpass
 * 2400 Hz bunyi UI) supaya piano/pad tetap jernih, tidak teredam robot.
 */
let compressorNode: AudioNode | null = null;
let activeVoices = 0;
let suspendedPopAt = -1;
const lastPlayedAt: Partial<Record<SoundKind, number>> = {};
const MAX_VOICES = 4;

/**
 * r79 temuan vision r78: suara AI dibuat sesudah permintaan jaringan,
 * jadi AudioContext baru yang dibuat saat itu sering tertahan aturan
 * autoplay browser dan tombol Dengarkan tetap senyap. Konteks bersama
 * ini dibuka/dibangunkan sinkron saat tombol diketuk, lalu dipakai
 * lagi untuk memutar suara AI yang datang belakangan.
 */
export function unlockAudioContext(): AudioContext | null {
  return ensureContext();
}

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AC = window.AudioContext
      ?? (window as unknown as Record<string, unknown>).webkitAudioContext as
        | typeof AudioContext
        | undefined;
    if (!AC) return null;
    audioCtx = new AC();

    // Rantai keluaran: master -> lowpass (buang ketajaman) -> kompresor
    // lembut (tumpukan bunyi tidak meledak) -> speaker.
    master = audioCtx.createGain();
    master.gain.value = 1;
    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 2400;
    lowpass.Q.value = 0.4;
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.16;
    master.connect(lowpass).connect(compressor).connect(audioCtx.destination);
    compressorNode = compressor;

    // Hormati mode senyap sebisa mungkin: sesi audio "ambient" di
    // Safari/iOS mengikuti saklar senyap dan bercampur dengan audio lain,
    // bukan mengambil alih seperti pemutar musik.
    try {
      const session = (navigator as unknown as Record<string, unknown>).audioSession as
        | { type: string }
        | undefined;
      if (session) session.type = "ambient";
    } catch {
      /* browser lama: abaikan */
    }

    // Aplikasi disembunyikan: musik fade-out lalu konteks ditidurkan
    // agar tidak ada bunyi nyangkut dan hemat baterai. Kembali
    // terlihat: bangunkan dan lagu menyambung fade-in dari posisinya
    // (sumber loop tidak pernah dobel).
    document.addEventListener("visibilitychange", () => {
      handleMusicVisibility(document.hidden);
    });

    // Konteks bisa terinterupsi di tengah jalan (telepon masuk, aplikasi
    // audio lain, ganti Bluetooth/headset): statusnya "suspended" atau
    // "interrupted" (iOS). Dulu tidak ada yang membangunkannya, jadi
    // musik putus diam-diam sampai pengguna mengetuk tombol berbunyi.
    // Sekarang pulih otomatis selama aplikasi terlihat & musik menyala.
    audioCtx.addEventListener?.("statechange", () => {
      if (!audioCtx) return;
      if (shouldResumeMusic(audioCtx.state, musicWanted, document.hidden)) {
        resumeContext(audioCtx);
      }
      if (audioCtx.state === "running" && musicWanted && !document.hidden) {
        startMusicEngine();
        applyMusicGain(0.6);
      }
    });

    // Pemulihan pada ketukan berikutnya (r6): konteks yang
    // terinterupsi (telepon, aplikasi audio lain, Bluetooth) sering
    // hanya boleh dibangunkan dari gestur pengguna; resume otomatis
    // di atas bisa ditolak diam-diam sehingga lagu terasa berhenti
    // sendiri. Ketukan apa pun berikutnya membangunkan konteks dan
    // memastikan lagu jalan lagi — idempoten, tidak pernah dobel.
    document.addEventListener("pointerdown", () => {
      if (!audioCtx || document.hidden) return;
      if (audioCtx.state !== "running") resumeContext(audioCtx);
      if (musicWanted) startMusicEngine();
    }, { passive: true });
  }
  if (audioCtx.state === "suspended" || (audioCtx.state as string) === "interrupted") {
    resumeContext(audioCtx);
  }
  return audioCtx;
}

function resumeContext(ctx: AudioContext): void {
  try {
    void ctx.resume().catch(() => { /* butuh ketukan pengguna; ketukan berikutnya mencoba lagi */ });
  } catch {
    /* abaikan */
  }
}

/** Keputusan murni: bangunkan konteks audio yang tertidur/terinterupsi? */
export function shouldResumeMusic(
  state: string, wanted: boolean, hidden: boolean,
): boolean {
  return wanted && !hidden && (state === "suspended" || state === "interrupted");
}

/** Redam ekor bunyi tombol yang sedang berbunyi (mis. saat TTS mulai). */
function silenceUiTail(): void {
  if (!audioCtx || !master) return;
  const now = audioCtx.currentTime;
  master.gain.cancelScheduledValues(now);
  master.gain.setTargetAtTime(0.0001, now, 0.012);
  // Kembalikan volume master setelah ekor bunyi lama habis; bunyi baru
  // selama TTS tetap ditahan oleh shouldPlaySound.
  master.gain.setTargetAtTime(1, now + 0.18, 0.03);
}

function playNote(ctx: AudioContext, note: NoteSpec): void {
  if (!master) return;
  const start = ctx.currentTime + note.delay;
  const attack = 0.008; // fade-in halus: tidak ada klik kasar di awal
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(note.peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
  gain.connect(master);

  // Nada utama sine dengan pitch turun halus (karakter pop empuk).
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(note.from, start);
  osc.frequency.exponentialRampToValueAtTime(note.to, start + note.dur);
  osc.connect(gain);

  // Harmonik oktaf sangat pelan untuk kehangatan badan bunyi;
  // lowpass di master menjaga agar tidak jadi nyaring.
  const harmonicGain = ctx.createGain();
  harmonicGain.gain.value = 0.16;
  const harmonic = ctx.createOscillator();
  harmonic.type = "sine";
  harmonic.frequency.setValueAtTime(note.from * 2, start);
  harmonic.frequency.exponentialRampToValueAtTime(note.to * 2, start + note.dur);
  harmonic.connect(harmonicGain).connect(gain);

  activeVoices += 1;
  osc.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    gain.disconnect();
  };
  osc.start(start);
  harmonic.start(start);
  osc.stop(start + note.dur + 0.02);
  harmonic.stop(start + note.dur + 0.02);
}

/**
 * Mainkan satu bunyi UI/efek. Diam bila pengaturan suara mati, bila TTS
 * sedang bicara, bila ketukan terlalu rapat (anti dobel), atau bila
 * aplikasi tidak terlihat. Kegagalan audio tidak pernah mengganggu belajar.
 */
export function playSound(kind: SoundKind, enabled: boolean): void {
  const nowMs = Date.now();
  if (!shouldPlaySound(kind, enabled, nowMs, lastPlayedAt[kind], isSpeechActive(nowMs))) {
    return;
  }
  if (typeof document !== "undefined" && document.hidden) return;
  if (activeVoices >= MAX_VOICES) return;
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    // Konteks tertidur: jam audio membeku, nada yang dijadwalkan
    // sekarang akan berbunyi menumpuk saat konteks bangun (pop telat
    // beruntun terasa seperti bug). Cukup satu bunyi yang menunggu;
    // ketukan berikutnya selama tertidur tidak menumpuk lagi.
    if (ctx.state !== "running") {
      if (suspendedPopAt === ctx.currentTime) return;
      suspendedPopAt = ctx.currentTime;
    }
    lastPlayedAt[kind] = nowMs;
    for (const note of SOUND_SPECS[kind].notes) playNote(ctx, note);
  } catch {
    /* suara opsional, abaikan kegagalan */
  }
}

// ============================ MUSIK LATAR (BACKSOUND) ============================
// Lagu orisinal "Belajar Santai" (loop 16 bar, 76 BPM, ±50,5 detik) kini
// berupa FILE audio kecil yang sudah dirender sekali di luar aplikasi:
//   belajar-santai.opus (±329 KB, utama) / belajar-santai.m4a (±412 KB,
//   cadangan Safari). File hanya diunduh saat musik pertama kali menyala,
//   lalu tersimpan di cache browser/service worker.
//
// Kenapa diganti (r8, keluhan "musik ngeleg parah, aplikasi berat"):
// mesin lama merender loop di HP pengguna dengan OfflineAudioContext,
// tetapi penjadwalan nada pertama bisa jatuh di waktu negatif sehingga
// render SELALU gagal diam-diam dan aplikasi jatuh ke scheduler live:
// ratusan osilator + convolver reverb berbunyi terus-menerus, berebut
// CPU dengan UI di HP kelas bawah -> musik putus-putus, aplikasi berat.
// Sekarang beban musik di HP nyaris nol: satu BufferSource loop hasil
// decode file (decode berjalan asinkron di luar thread utama), ducking
// hanya menggerakkan satu gain, tidak ada scheduler/osilator/reverb.
// Sambungan loop mulus persis: ekor reverb sudah dilipat ke awal loop
// saat render, dan decodeAudioData memotong delay encoder dengan tepat
// (terukur offset 0 sample, durasi persis, di Chrome).

/** Panjang satu loop lagu (detik): 16 bar x 4 ketukan pada 76 BPM. */
export const MUSIC_LOOP_SECONDS = (16 * 4 * 60) / 76;
/** Gain musik maksimum (slider 100%) — tetap di bawah suara belajar. */
export const MUSIC_MAX_GAIN = 0.55;
/** Saat ducking musik tinggal sekian bagian dari volume normalnya. */
export const MUSIC_DUCK_RATIO = 0.12;

/** Gain musik dari pengaturan volume 0-100 + keadaan ducking. Murni, teruji. */
export function musicGainFor(volume: number, ducked: boolean): number {
  const v = Math.min(100, Math.max(0, Number.isFinite(volume) ? volume : 0)) / 100;
  // Kurva halus: slider kecil benar-benar pelan, 35% jelas terdengar lembut,
  // 100% pun tetap di bawah suara belajar.
  const base = MUSIC_MAX_GAIN * (0.45 * v + 0.55 * v * v);
  return ducked ? base * MUSIC_DUCK_RATIO : base;
}

/**
 * Pilih file musik: Opus lebih kecil untuk Chrome/Android; AAC untuk
 * browser yang tidak bisa Opus (Safari). Murni, teruji.
 */
export function pickMusicFormat(
  canPlayOpus: string, canPlayAac: string,
): "opus" | "aac" | null {
  if (canPlayOpus) return "opus";
  if (canPlayAac) return "aac";
  return null;
}

let musicWanted = false;
let musicVolume = 35;
let musicDucked = false;
let musicBackgrounded = false;
let backgroundFadeTimer: ReturnType<typeof setTimeout> | null = null;
let musicGainNode: GainNode | null = null;

// ----- Musik Sendiri (file lokal pengguna) -----
// File diputar streaming lewat satu HTMLAudioElement yang masuk ke gain
// musik yang sama dengan lagu bawaan: tombol on/off, slider volume, dan
// ducking TTS/mikrofon/AI berlaku persis sama, tanpa men-decode seluruh
// lagu ke memori (decode penuh lagu 3-4 menit bisa puluhan MB RAM).
// Blob hanya dibaca dari IndexedDB saat musik dinyalakan; metadata saja
// yang dibaca untuk tahu ada/tidaknya lagu pilihan pengguna.

export type MusicPlaybackStatus = {
  /** Sumber yang sedang dipilih/dipakai: lagu pengguna atau bawaan. */
  source: "builtin" | "custom";
  /** Metadata Musik Sendiri tersimpan (null = tidak ada / belum dicek). */
  customMeta: CustomMusicMeta | null;
  /** Metadata sudah dicek dari penyimpanan lokal. */
  customKnown: boolean;
  /** Pesan bahasa Indonesia bila file gagal diputar (fallback bawaan). */
  customError: string | null;
  /** Elemen audio Musik Sendiri sedang berbunyi. */
  customPlaying: boolean;
};

let musicStatus: MusicPlaybackStatus = {
  source: "builtin",
  customMeta: null,
  customKnown: false,
  customError: null,
  customPlaying: false,
};
const musicStatusListeners = new Set<() => void>();

function publishMusicStatus(patch: Partial<MusicPlaybackStatus>): void {
  musicStatus = { ...musicStatus, ...patch };
  for (const listener of musicStatusListeners) listener();
}

export function getMusicPlaybackStatus(): MusicPlaybackStatus {
  return musicStatus;
}

export function subscribeMusicPlaybackStatus(
  listener: () => void,
): () => void {
  musicStatusListeners.add(listener);
  return () => {
    musicStatusListeners.delete(listener);
  };
}

/** undefined = belum dicek; null = tidak ada Musik Sendiri. */
let customMeta: CustomMusicMeta | null | undefined;
let customMetaPromise: Promise<void> | null = null;
let customAudio: HTMLAudioElement | null = null;
let customRouted = false;
let customObjectUrl: string | null = null;
let customLoadedKey: string | null = null;
let customLoadPromise: Promise<boolean> | null = null;
let customPlayPromise: Promise<void> | null = null;
let customPauseTimer: ReturnType<typeof setTimeout> | null = null;
let customIntentionalPause = false;
let customFailedKey: string | null = null;
let customGeneration = 0;
let customRecoveries: number[] = [];

function ensureMusicGain(ctx: AudioContext): GainNode | null {
  if (!compressorNode) return null;
  if (!musicGainNode) {
    musicGainNode = ctx.createGain();
    musicGainNode.gain.value = 0.0001;
    musicGainNode.connect(compressorNode);
  }
  return musicGainNode;
}

function applyMusicGain(fadeSeconds = 0.35): void {
  const target = musicWanted && !musicBackgrounded
    ? musicGainFor(musicVolume, musicDucked)
    : 0.0001;
  // Cadangan browser yang menolak MediaElementAudioSourceNode: volume
  // elemen diatur langsung agar slider + ducking tetap bekerja.
  if (customAudio && !customRouted) {
    customAudio.volume = Math.min(1, Math.max(0, target));
  }
  if (!audioCtx || !musicGainNode) return;
  const now = audioCtx.currentTime;
  musicGainNode.gain.cancelScheduledValues(now);
  musicGainNode.gain.setTargetAtTime(Math.max(0.0001, target), now, Math.max(0.02, fadeSeconds / 3));
}

/** Pelankan (atau kembalikan) musik latar, mis. saat TTS/mikrofon aktif. */
export function duckMusic(ducked: boolean): void {
  musicDucked = ducked;
  applyMusicGain(ducked ? 0.18 : 0.6);
}

/**
 * Aplikasi ke background: musik fade-out halus dulu, baru konteks
 * ditidurkan / elemen Musik Sendiri dijeda, jadi tidak ada bunyi
 * terpotong kasar dan posisi lagu tidak jalan terus. Kembali ke
 * depan: konteks dibangunkan dan lagu yang sama menyambung dari
 * posisinya dengan fade-in — sumber tidak pernah dibuat dobel.
 * Hide/show sangat cepat membatalkan jeda ini sepenuhnya.
 */
function handleMusicVisibility(hidden: boolean): void {
  if (hidden) {
    musicBackgrounded = true;
    applyMusicGain(0.22);
    if (backgroundFadeTimer) clearTimeout(backgroundFadeTimer);
    backgroundFadeTimer = setTimeout(() => {
      backgroundFadeTimer = null;
      if (!musicBackgrounded) return;
      pauseCustomAudioNow();
      if (audioCtx && audioCtx.state === "running") {
        void audioCtx.suspend().catch(() => { /* abaikan */ });
      }
    }, 260);
    return;
  }
  if (backgroundFadeTimer) clearTimeout(backgroundFadeTimer);
  backgroundFadeTimer = null;
  musicBackgrounded = false;
  if (audioCtx) resumeContext(audioCtx);
  if (musicWanted) startMusicEngine();
  applyMusicGain(0.6);
}

// ----- Muat + decode file lagu (sekali, lazy, tidak memblokir UI) -----

let musicBuffer: AudioBuffer | null = null;
let musicLoadPromise: Promise<AudioBuffer | null> | null = null;
let loopSource: AudioBufferSourceNode | null = null;
let loopStopTimer: ReturnType<typeof setTimeout> | null = null;
let loopRestarts: number[] = [];

/**
 * Decode base64 bertahap dengan jeda antar-potongan, supaya file lagu
 * teks di website (±440 KB) tidak memblokir UI sesaat pun di HP kelas
 * bawah. Tiap potongan kelipatan 4 karakter agar atob selalu valid.
 */
export async function decodeBase64Chunked(text: string): Promise<ArrayBuffer> {
  const clean = text.replace(/\s+/g, "");
  const CHUNK = 65536; // karakter per potongan (~48 KB hasil)
  const parts: Uint8Array[] = [];
  let total = 0;
  for (let i = 0; i < clean.length; i += CHUNK) {
    const bin = atob(clean.slice(i, i + CHUNK));
    const bytes = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
    parts.push(bytes);
    total += bytes.length;
    if (i + CHUNK < clean.length) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out.buffer as ArrayBuffer;
}

async function loadMusicBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  const probe = typeof document !== "undefined" ? document.createElement("audio") : null;
  const format = pickMusicFormat(
    probe?.canPlayType('audio/ogg; codecs="opus"') ?? "",
    probe?.canPlayType('audio/mp4; codecs="mp4a.40.2"') ?? "",
  );
  // Urutan coba: format pilihan dulu, format lain sebagai cadangan bila
  // unduh/decode gagal. Tidak ada sintesis cadangan — itu sumber lag lama.
  // Modul data diimpor dinamis: file lagu (atau data URI-nya di website)
  // baru dimuat saat musik pertama kali menyala, tidak membebani awal.
  const loaders = format === "aac"
    ? [() => import("./music-data-aac"), () => import("./music-data-opus")]
    : [() => import("./music-data-opus"), () => import("./music-data-aac")];
  for (const load of loaders) {
    try {
      const { default: data } = await load();
      const response = await fetch(data.url);
      if (!response.ok) continue;
      const bytes = data.encoding === "base64"
        ? await decodeBase64Chunked(await response.text())
        : await response.arrayBuffer();
      return await ctx.decodeAudioData(bytes);
    } catch {
      /* coba format berikutnya */
    }
  }
  return null;
}

function startLoopSource(ctx: AudioContext, buffer: AudioBuffer): void {
  const gain = ensureMusicGain(ctx);
  if (!gain) return;
  if (loopSource) {
    // Ketuk cepat off->on: pakai sumber yang sama, batalkan penghentian.
    // Tidak pernah ada dua sumber lagu berbunyi bersamaan.
    if (loopStopTimer) clearTimeout(loopStopTimer);
    loopStopTimer = null;
    applyMusicGain(0.5);
    return;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  source.onended = () => {
    const wasCurrent = loopSource === source;
    if (wasCurrent) loopSource = null;
    try { source.disconnect(); } catch { /* sudah lepas */ }
    // Sumber loop seharusnya tidak pernah berakhir sendiri. Bila berakhir
    // tak terduga (interupsi perangkat) padahal musik masih menyala dan
    // aplikasi terlihat, nyalakan lagi — terbatas agar tidak berputar
    // tanpa akhir, dan tidak dobel karena sumber lama sudah lepas.
    if (
      wasCurrent && musicWanted && !document.hidden && musicBuffer &&
      musicStatus.source !== "custom"
    ) {
      const now = Date.now();
      loopRestarts = loopRestarts.filter((t) => now - t < 10000);
      if (loopRestarts.length < 3) {
        loopRestarts.push(now);
        setTimeout(() => {
          if (musicWanted && !document.hidden && musicBuffer && !loopSource) {
            const liveCtx = ensureContext();
            if (liveCtx) startLoopSource(liveCtx, musicBuffer);
          }
        }, 300);
      }
    }
  };
  loopSource = source;
  source.start();
  applyMusicGain(0.9);
}

function stopLoopSource(): void {
  if (!loopSource) return;
  const source = loopSource;
  if (loopStopTimer) clearTimeout(loopStopTimer);
  // Fade-out dulu lewat gain bersama, baru sumber dihentikan. Bila
  // pengguna menyalakan lagi sebelum timer ini jalan, sumber yang
  // sama dipakai lagi (lihat startLoopSource).
  loopStopTimer = setTimeout(() => {
    loopStopTimer = null;
    if (loopSource === source && !musicWanted) {
      loopSource = null;
      try { source.stop(); } catch { /* sudah berhenti */ }
      try { source.disconnect(); } catch { /* sudah lepas */ }
    }
  }, 700);
}

/** Hentikan lagu bawaan sekarang juga (beralih ke Musik Sendiri). */
function stopBuiltinLoopNow(): void {
  if (loopStopTimer) clearTimeout(loopStopTimer);
  loopStopTimer = null;
  if (!loopSource) return;
  const source = loopSource;
  loopSource = null;
  try { source.stop(); } catch { /* sudah berhenti */ }
  try { source.disconnect(); } catch { /* sudah lepas */ }
}

/**
 * Pastikan lagu jalan (bila memang menyala & aplikasi terlihat).
 * Idempoten: dipanggil berkali-kali (ganti layar, volume digeser,
 * konteks bangun) tidak pernah membuat lagu dobel dan tidak pernah
 * memblokir UI — unduh + decode berjalan asinkron, lagu mulai begitu
 * siap. Gagal unduh (mis. offline sebelum pernah dimuat): diam saja,
 * ketukan berikutnya mencoba lagi; belajar tidak pernah terganggu.
 */
function startBuiltinEngine(): void {
  if (!musicWanted || typeof document === "undefined" || document.hidden) return;
  const ctx = ensureContext();
  if (!ctx || !compressorNode) return;
  ensureMusicGain(ctx);
  publishMusicStatus({ source: "builtin", customPlaying: false });
  if (musicBuffer) {
    startLoopSource(ctx, musicBuffer);
    return;
  }
  if (!musicLoadPromise) {
    musicLoadPromise = loadMusicBuffer(ctx).catch(() => null);
  }
  void musicLoadPromise.then((buffer) => {
    musicLoadPromise = null;
    if (buffer) musicBuffer = buffer;
    if (!musicWanted || !buffer) return;
    // Selama lagu bawaan dimuat pengguna bisa saja memasang Musik
    // Sendiri: jangan sampai lagu bawaan menyusul berbunyi dobel.
    if (musicStatus.source === "custom") return;
    if (typeof document !== "undefined" && document.hidden) return;
    const liveCtx = ensureContext();
    if (liveCtx) startLoopSource(liveCtx, buffer);
  });
}

// ----- Mesin Musik Sendiri -----

const CUSTOM_PLAY_ERROR =
  "File Musik Sendiri tidak bisa diputar — mungkin rusak atau formatnya tidak didukung browser ini. Musik bawaan “Belajar Santai” dipakai sementara. Ganti atau hapus Musik Sendiri di Pengaturan.";

function pauseCustomAudioNow(): void {
  if (customPauseTimer) clearTimeout(customPauseTimer);
  customPauseTimer = null;
  if (customAudio && !customAudio.paused) {
    customIntentionalPause = true;
    customAudio.pause();
  }
  if (musicStatus.customPlaying) publishMusicStatus({ customPlaying: false });
}

/** Matikan musik: fade lewat gain, lalu jeda elemen (ketuk cepat
 *  on lagi membatalkan jeda ini — elemen yang sama, tidak dobel). */
function scheduleCustomPause(): void {
  if (!customAudio || customAudio.paused) return;
  if (customPauseTimer) clearTimeout(customPauseTimer);
  customPauseTimer = setTimeout(() => {
    customPauseTimer = null;
    if (!musicWanted) pauseCustomAudioNow();
  }, 700);
}

function unloadCustomAudio(): void {
  if (customPauseTimer) clearTimeout(customPauseTimer);
  customPauseTimer = null;
  // Kosongkan kunci dulu: event error dari pelepasan src di bawah
  // tidak boleh dianggap file rusak.
  customLoadedKey = null;
  customPlayPromise = null;
  if (customAudio) {
    customIntentionalPause = true;
    try { customAudio.pause(); } catch { /* abaikan */ }
    customAudio.removeAttribute("src");
    try { customAudio.load(); } catch { /* abaikan */ }
  }
  if (customObjectUrl) {
    URL.revokeObjectURL(customObjectUrl);
    customObjectUrl = null;
  }
  if (musicStatus.customPlaying) publishMusicStatus({ customPlaying: false });
}

function handleCustomFailure(key: string): void {
  if (!customMeta || customMusicKey(customMeta) !== key) return;
  if (customFailedKey === key) return;
  customFailedKey = key;
  unloadCustomAudio();
  publishMusicStatus({
    source: "builtin",
    customError: CUSTOM_PLAY_ERROR,
    customPlaying: false,
  });
  // Fallback jujur: lagu bawaan mengambil alih, belajar tidak senyap
  // hanya karena file pilihan pengguna rusak.
  if (musicWanted && typeof document !== "undefined" && !document.hidden) {
    startBuiltinEngine();
    applyMusicGain(0.5);
  }
}

function ensureCustomAudio(ctx: AudioContext): HTMLAudioElement {
  if (customAudio) return customAudio;
  const el = document.createElement("audio");
  el.loop = true;
  el.preload = "auto";
  el.setAttribute("playsinline", "");
  el.volume = 1;
  el.addEventListener("playing", () => {
    if (!customMeta || customLoadedKey !== customMusicKey(customMeta)) return;
    publishMusicStatus({
      source: "custom",
      customError: null,
      customPlaying: true,
    });
  });
  el.addEventListener("pause", () => {
    if (musicStatus.customPlaying) publishMusicStatus({ customPlaying: false });
    // Jeda tak terduga (interupsi audio lain/telepon) padahal musik
    // menyala dan aplikasi terlihat: coba pulih terbatas. Jeda yang
    // disengaja (off/disembunyikan/ganti/hapus) tidak dilawan.
    if (
      customIntentionalPause || !musicWanted || document.hidden ||
      !customMeta || customLoadedKey !== customMusicKey(customMeta) ||
      customFailedKey === customLoadedKey
    ) {
      return;
    }
    const now = Date.now();
    customRecoveries = customRecoveries.filter((t) => now - t < 10000);
    if (customRecoveries.length >= 3) return;
    customRecoveries.push(now);
    setTimeout(() => {
      if (musicWanted && !document.hidden && customAudio?.paused) {
        void ensureCustomPlaying();
      }
    }, 600);
  });
  el.addEventListener("ended", () => {
    // loop=true seharusnya mencegah ini; bila tetap berakhir, putar lagi.
    if (
      musicWanted && !document.hidden && customMeta &&
      customLoadedKey === customMusicKey(customMeta)
    ) {
      try { el.currentTime = 0; } catch { /* abaikan */ }
      void ensureCustomPlaying();
    }
  });
  el.addEventListener("error", () => {
    if (!customMeta || !customLoadedKey) return;
    if (customLoadedKey !== customMusicKey(customMeta)) return;
    handleCustomFailure(customLoadedKey);
  });
  customAudio = el;
  // Masuk ke gain musik bersama: volume + ducking satu jalur dengan
  // lagu bawaan. Bila browser menolak, volume elemen diatur langsung
  // di applyMusicGain.
  const gain = ensureMusicGain(ctx);
  if (gain) {
    try {
      const node = ctx.createMediaElementSource(el);
      node.connect(gain);
      customRouted = true;
    } catch {
      customRouted = false;
    }
  }
  return el;
}

async function playCustomElement(
  el: HTMLAudioElement,
  generation: number,
  key: string,
): Promise<boolean> {
  if (!el.paused && el.readyState >= 2) {
    publishMusicStatus({ source: "custom", customError: null, customPlaying: true });
    applyMusicGain(0.5);
    return true;
  }
  if (!customPlayPromise) {
    customIntentionalPause = false;
    const attempt = el.play() as Promise<void> | undefined;
    customPlayPromise = Promise.resolve(attempt).finally(() => {
      customPlayPromise = null;
    });
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    await Promise.race([
      customPlayPromise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Musik Sendiri terlalu lama mulai.")),
          10000,
        );
      }),
    ]);
  } catch (error) {
    if (generation !== customGeneration) return false;
    if (!musicWanted || document.hidden) return false;
    const name =
      error && typeof error === "object" && "name" in error
        ? String((error as { name: unknown }).name)
        : "";
    // Browser belum mengizinkan bunyi (belum ada ketukan): bukan file
    // rusak. Ketukan berikutnya mencoba lagi lewat startMusicEngine.
    if (name === "NotAllowedError") return false;
    if (name === "AbortError" && customIntentionalPause) return false;
    handleCustomFailure(key);
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (generation !== customGeneration) return false;
  if (!musicWanted || document.hidden) {
    // Dimatikan/disembunyikan selagi play() berjalan: jangan berbunyi.
    pauseCustomAudioNow();
    return false;
  }
  if (el.paused) {
    handleCustomFailure(key);
    return false;
  }
  publishMusicStatus({ source: "custom", customError: null, customPlaying: true });
  applyMusicGain(0.5);
  return true;
}

/**
 * Pastikan Musik Sendiri berbunyi. Blob baru dibaca dari IndexedDB di
 * sini — yaitu hanya saat musik dinyalakan. Idempoten: ketuk cepat,
 * geser volume, dan ketukan pemulihan tidak pernah membuat dobel.
 */
function ensureCustomPlaying(): Promise<boolean> {
  if (
    !musicWanted || typeof document === "undefined" || document.hidden ||
    !customMeta || customFailedKey === customMusicKey(customMeta)
  ) {
    return Promise.resolve(false);
  }
  if (
    customAudio && !customAudio.paused &&
    customLoadedKey === customMusicKey(customMeta)
  ) {
    return Promise.resolve(true);
  }
  if (customLoadPromise) return customLoadPromise;
  const meta = customMeta;
  const key = customMusicKey(meta);
  const generation = customGeneration;
  const promise = (async (): Promise<boolean> => {
    const ctx = ensureContext();
    if (!ctx || !compressorNode) return false;
    ensureMusicGain(ctx);
    if (customLoadedKey !== key) {
      let blob: Blob | null = null;
      try {
        blob = await getCustomMusicBlob();
      } catch {
        blob = null;
      }
      if (generation !== customGeneration) return false;
      if (!blob || blob.size <= 0) {
        handleCustomFailure(key);
        return false;
      }
      // Lepas lagu lama + hentikan bawaan sebelum lagu pengguna
      // terdengar: tidak pernah ada dua lagu bertumpuk.
      unloadCustomAudio();
      stopBuiltinLoopNow();
      const el = ensureCustomAudio(ctx);
      const typed = blob.type
        ? blob
        : new Blob([blob], { type: CUSTOM_MUSIC_MIME[meta.format] });
      customObjectUrl = URL.createObjectURL(typed);
      customLoadedKey = key;
      el.loop = true;
      el.preload = "auto";
      el.src = customObjectUrl;
    } else {
      stopBuiltinLoopNow();
    }
    if (generation !== customGeneration) return false;
    if (!musicWanted || document.hidden) return false;
    if (customPauseTimer) clearTimeout(customPauseTimer);
    customPauseTimer = null;
    const el = ensureCustomAudio(ctx);
    publishMusicStatus({ source: "custom" });
    return playCustomElement(el, generation, key);
  })();
  customLoadPromise = promise;
  void promise.finally(() => {
    if (customLoadPromise === promise) customLoadPromise = null;
  });
  return promise;
}

function resolveCustomMetaAndStart(): void {
  if (customMetaPromise) return;
  const generation = customGeneration;
  const promise = (async () => {
    let meta: CustomMusicMeta | null = null;
    try {
      meta = await getCustomMusicMeta();
    } catch {
      meta = null; // penyimpanan tidak bisa dibaca: lagu bawaan saja
    }
    // Pengguna mengganti/menghapus lagu selagi metadata dibaca:
    // hasil lama ini tidak boleh menimpa pilihan terbarunya.
    if (generation !== customGeneration) return;
    customMeta = meta;
    publishMusicStatus({
      customMeta: meta,
      customKnown: true,
      source: meta && customFailedKey !== customMusicKey(meta)
        ? "custom"
        : "builtin",
    });
    if (musicWanted && !document.hidden) startMusicEngine();
  })();
  customMetaPromise = promise;
  void promise.finally(() => {
    if (customMetaPromise === promise) customMetaPromise = null;
  });
}

function startMusicEngine(): void {
  if (!musicWanted || typeof document === "undefined" || document.hidden) return;
  const ctx = ensureContext();
  if (!ctx || !compressorNode) return;
  ensureMusicGain(ctx);
  if (customMeta === undefined) {
    // Cek metadata dulu (bukan Blob-nya) agar lagu bawaan tidak
    // menyala sesaat lalu ditumpuk Musik Sendiri.
    resolveCustomMetaAndStart();
    return;
  }
  if (customMeta && customFailedKey !== customMusicKey(customMeta)) {
    void ensureCustomPlaying();
    return;
  }
  startBuiltinEngine();
}

/**
 * Beri tahu mesin musik bahwa Musik Sendiri baru disimpan/diganti
 * (meta) atau dihapus (null). Bila musik sedang menyala, lagu langsung
 * berganti; bila mati, file TIDAK dimuat — hanya metadata yang dicatat
 * dan lagu baru dibaca saat musik dinyalakan.
 */
export async function refreshCustomMusic(
  meta: CustomMusicMeta | null,
  volume?: number,
): Promise<MusicPlaybackStatus> {
  if (typeof volume === "number" && Number.isFinite(volume)) {
    musicVolume = Math.min(100, Math.max(0, volume));
  }
  customGeneration += 1;
  customLoadPromise = null;
  customMeta = meta;
  customFailedKey = null;
  unloadCustomAudio();
  publishMusicStatus({
    customMeta: meta,
    customKnown: true,
    customError: null,
    customPlaying: false,
    source: meta ? "custom" : "builtin",
  });
  if (musicWanted && typeof document !== "undefined" && !document.hidden) {
    if (meta) {
      const ok = await ensureCustomPlaying();
      if (!ok && musicStatus.source === "custom" && !musicStatus.customError) {
        // Belum boleh berbunyi (menunggu ketukan): tetap pilihan
        // pengguna, ketukan berikutnya memutarnya.
        publishMusicStatus({ source: "custom" });
      }
    } else {
      startBuiltinEngine();
      applyMusicGain(0.5);
    }
  }
  return musicStatus;
}

/**
 * Nyalakan/matikan musik latar + atur volumenya (0-100).
 * Dipanggil dari ketukan pengguna; sebelum ada ketukan browser memang
 * melarang audio, jadi aplikasi memanggil ini pada interaksi pertama.
 * Menggeser volume hanya menggerakkan gain — lagu tidak pernah
 * dimulai ulang, jadi tidak ada putus/dobel saat slider digeser.
 */
export function setMusicEnabled(enabled: boolean, volume: number): void {
  musicWanted = enabled;
  musicVolume = Math.min(100, Math.max(0, Number.isFinite(volume) ? volume : 35));
  try {
    if (enabled) {
      if (customPauseTimer) clearTimeout(customPauseTimer);
      customPauseTimer = null;
      startMusicEngine();
      applyMusicGain(0.5);
    } else {
      applyMusicGain(0.25);
      stopLoopSource();
      scheduleCustomPause();
    }
  } catch {
    /* musik opsional, kegagalan tidak mengganggu belajar */
  }
}

export function isMusicWanted(): boolean {
  return musicWanted;
}
