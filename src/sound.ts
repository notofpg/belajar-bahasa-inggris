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

export function notifySpeechStarted(text: string, rate: number): void {
  // Perkiraan lama bicara sebagai pengaman bila event selesai TTS tidak
  // pernah datang (bug sebagian Android): setelah itu bunyi tombol bebas lagi.
  const charsPerSecond = 13 * Math.max(0.4, rate);
  const estimatedMs = Math.min(30000, (text.length / charsPerSecond) * 1000 + 600);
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

    // Aplikasi disembunyikan: tidurkan konteks agar tidak ada bunyi
    // nyangkut dan hemat baterai. Kembali terlihat: bangunkan dan
    // pastikan lagu jalan lagi (sumber loop tidak pernah dobel).
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && audioCtx && audioCtx.state === "running") {
        void audioCtx.suspend().catch(() => { /* abaikan */ });
      } else if (!document.hidden && audioCtx) {
        resumeContext(audioCtx);
        if (musicWanted) startMusicEngine();
      }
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
// Lagu latar ORISINAL "Belajar Santai" yang disintesis langsung di aplikasi
// (tanpa file lagu berhak cipta, tanpa unduhan): pad akor lembut yang saling
// tumpang tindih antar-akor, melodi piano hangat, iringan piano jarang,
// bass pelan, shaker/kick sangat lembut, bel sesekali, reverb + delay
// secukupnya. Ini pengganti versi lama (petikan triangle berulang yang
// terdengar seperti robot/beep dan teredam lowpass bunyi UI).
//
// Sifatnya:
// - Loop 16 bar (~50 detik) mengalir terus tanpa jeda/potongan: scheduler
//   menjadwalkan bar berikutnya di depan pada jam audio, ekor pad/reverb
//   bar terakhir menyambung alami ke bar pertama.
// - Volume kecil, di bawah suara belajar; ducking otomatis saat listening/
//   pengucapan/mikrofon/AI bicara; hanya mulai setelah ketukan pengguna.
// - Timing & velocity dihumanisasi sedikit (acak terdeterministik per bar)
//   supaya tidak kaku seperti mesin, dan tiap putaran loop sedikit berbeda.

/** Tempo santai tapi tetap ceria; tidak memacu, tidak mengantukkan. */
export const MUSIC_BPM = 76;
/** Gain musik maksimum (slider 100%) — tetap di bawah suara belajar. */
export const MUSIC_MAX_GAIN = 0.55;
/** Saat ducking musik tinggal sekian bagian dari volume normalnya. */
export const MUSIC_DUCK_RATIO = 0.12;
/** Panjang satu loop dalam bar. */
export const MUSIC_LOOP_BARS = 16;

export type MusicBar = {
  /** Nama akor (untuk keterbacaan partitur). */
  chord: string;
  /** Nada bass akar (MIDI). */
  bass: number;
  /** Voicing pad 4 nada (MIDI), voice-leading halus antar-bar. */
  pad: number[];
  /** Melodi piano: [ketukan, MIDI, durasi ketukan, velocity 0-1]. */
  melody: [number, number, number, number][];
};

/**
 * Partitur orisinal 16 bar di F mayor:
 * Fmaj7 Dm7 Bbmaj7 Cadd9 | Fmaj7 Am7 Bbmaj7 Gm7 |
 * Dm7 Bbmaj7 Fmaj7 Am7 | Gm7 Bbmaj7 Fmaj7 Cadd9 (turnaround ke awal).
 * Melodi motif yang diulang dengan variasi, seperti lagu sungguhan.
 */
export const MUSIC_BARS: MusicBar[] = [
  { chord: "Fmaj7", bass: 41, pad: [53, 57, 60, 64], melody: [[0, 69, 1, 0.85], [1, 72, 1, 0.8], [2, 77, 1.5, 1], [3.5, 76, 0.5, 0.7]] },
  { chord: "Dm7", bass: 38, pad: [53, 57, 60, 62], melody: [[0, 74, 2, 0.95], [2, 69, 1, 0.75], [3, 65, 1, 0.7]] },
  { chord: "Bbmaj7", bass: 46, pad: [53, 57, 62, 65], melody: [[0, 67, 1, 0.75], [1, 69, 1, 0.8], [2, 74, 2, 0.95]] },
  { chord: "Cadd9", bass: 36, pad: [52, 55, 60, 62], melody: [[0, 76, 1.5, 0.95], [1.5, 74, 0.5, 0.7], [2, 72, 2, 0.85]] },
  { chord: "Fmaj7", bass: 41, pad: [53, 57, 60, 64], melody: [[0, 69, 1, 0.85], [1, 72, 1, 0.8], [2, 77, 1, 1], [3, 79, 1, 0.9]] },
  { chord: "Am7", bass: 45, pad: [52, 55, 60, 64], melody: [[0, 76, 2, 0.95], [2, 72, 1, 0.75], [3, 69, 1, 0.7]] },
  { chord: "Bbmaj7", bass: 46, pad: [53, 57, 62, 65], melody: [[0, 74, 1.5, 0.95], [1.5, 72, 0.5, 0.7], [2, 69, 1, 0.75], [3, 67, 1, 0.7]] },
  { chord: "Gm7", bass: 43, pad: [53, 58, 62, 65], melody: [[0, 69, 2, 0.9], [3, 65, 1, 0.7]] },
  { chord: "Dm7", bass: 38, pad: [53, 57, 60, 62], melody: [[0, 77, 1, 0.95], [1, 76, 1, 0.85], [2, 74, 2, 0.9]] },
  { chord: "Bbmaj7", bass: 46, pad: [53, 57, 62, 65], melody: [[0, 74, 1, 0.85], [1, 77, 1.5, 1], [2.5, 76, 0.5, 0.7], [3, 74, 1, 0.8]] },
  { chord: "Fmaj7", bass: 41, pad: [57, 60, 64, 65], melody: [[0, 72, 2, 0.9], [2, 69, 1, 0.75], [3, 72, 1, 0.8]] },
  { chord: "Am7", bass: 45, pad: [55, 60, 64, 67], melody: [[0, 76, 1.5, 0.95], [1.5, 74, 0.5, 0.7], [2, 72, 1, 0.8], [3, 71, 1, 0.7]] },
  { chord: "Gm7", bass: 43, pad: [58, 62, 65, 67], melody: [[0, 70, 2, 0.9], [2, 69, 1, 0.75], [3, 67, 1, 0.7]] },
  { chord: "Bbmaj7", bass: 46, pad: [57, 62, 65, 69], melody: [[0, 69, 1, 0.8], [1, 74, 1, 0.85], [2, 77, 2, 1]] },
  { chord: "Fmaj7", bass: 41, pad: [57, 60, 64, 65], melody: [[0, 76, 1.5, 0.95], [1.5, 77, 0.5, 0.8], [2, 79, 1, 0.9], [3, 77, 1, 0.85]] },
  { chord: "Cadd9", bass: 36, pad: [52, 55, 60, 62], melody: [[0, 76, 2, 0.95], [2, 74, 1, 0.8], [3, 72, 1, 0.75]] },
];

/** Gain musik dari pengaturan volume 0-100 + keadaan ducking. Murni, teruji. */
export function musicGainFor(volume: number, ducked: boolean): number {
  const v = Math.min(100, Math.max(0, Number.isFinite(volume) ? volume : 0)) / 100;
  // Kurva halus: slider kecil benar-benar pelan, 35% jelas terdengar lembut,
  // 100% pun tetap di bawah suara belajar.
  const base = MUSIC_MAX_GAIN * (0.45 * v + 0.55 * v * v);
  return ducked ? base * MUSIC_DUCK_RATIO : base;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Acak terdeterministik per bar: humanisasi konsisten, loop bervariasi. */
function barRandom(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- Bus musik: dry + reverb + delay ----------

export type MusicBus = {
  pad: GainNode;
  piano: GainNode;
  bass: GainNode;
  perc: GainNode;
  bell: GainNode;
  /** Lepas semua simpul bus (setelah fade-out selesai). */
  dispose: () => void;
};

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = noiseBuffers.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseBuffers.set(ctx, buf);
  }
  return buf;
}

const impulseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
function impulseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = impulseBuffers.get(ctx);
  if (!buf) {
    // Ruang lembut ~1,9 detik: derau stereo yang memudar halus.
    // (Lebih pendek dari versi lama agar render loop & HP ringan.)
    const seconds = 1.9;
    const len = Math.floor(ctx.sampleRate * seconds);
    buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.4);
      }
    }
    impulseBuffers.set(ctx, buf);
  }
  return buf;
}

/**
 * Buat bus musik yang bermuara ke `destination` (gain volume/ducking).
 * Dipakai scheduler aplikasi; juga bisa dipakai render offline untuk
 * mengukur gelombang/level/sambungan loop dari mesin yang sama persis.
 */
export function createMusicBus(ctx: BaseAudioContext, destination: AudioNode): MusicBus {
  const beat = 60 / MUSIC_BPM;
  // Nada akhir musik: lowpass sangat tinggi hanya membuang desis kasar,
  // bukan meredam musik seperti lowpass bunyi UI.
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 7800;
  tone.Q.value = 0.3;
  tone.connect(destination);

  const dry = ctx.createGain();
  dry.gain.value = 1;
  dry.connect(tone);

  const convolver = ctx.createConvolver();
  convolver.buffer = impulseBuffer(ctx);
  const reverbReturn = ctx.createGain();
  reverbReturn.gain.value = 0.85;
  convolver.connect(reverbReturn).connect(tone);
  const reverbSend = ctx.createGain();
  reverbSend.gain.value = 1;
  reverbSend.connect(convolver);

  // Delay dotted-eighth yang hangat: umpan balik lewat lowpass agar
  // pantulannya makin lembut, bukan mengulang bunyi robotik.
  const delay = ctx.createDelay(2);
  delay.delayTime.value = beat * 0.75;
  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = "lowpass";
  delayFilter.frequency.value = 2400;
  const delayFeedback = ctx.createGain();
  delayFeedback.gain.value = 0.34;
  delay.connect(delayFilter).connect(delayFeedback).connect(delay);
  const delayReturn = ctx.createGain();
  delayReturn.gain.value = 0.8;
  delay.connect(delayReturn).connect(tone);
  const delayToReverb = ctx.createGain();
  delayToReverb.gain.value = 0.25;
  delay.connect(delayToReverb).connect(reverbSend);
  const delaySend = ctx.createGain();
  delaySend.gain.value = 1;
  delaySend.connect(delay);

  const makeSend = (dryLevel: number, reverbLevel: number, delayLevel: number): GainNode => {
    const input = ctx.createGain();
    const d = ctx.createGain(); d.gain.value = dryLevel; input.connect(d).connect(dry);
    if (reverbLevel > 0) {
      const r = ctx.createGain(); r.gain.value = reverbLevel; input.connect(r).connect(reverbSend);
    }
    if (delayLevel > 0) {
      const e = ctx.createGain(); e.gain.value = delayLevel; input.connect(e).connect(delaySend);
    }
    return input;
  };

  return {
    pad: makeSend(0.8, 0.55, 0),
    piano: makeSend(1, 0.3, 0.16),
    bass: makeSend(1, 0.06, 0),
    perc: makeSend(0.75, 0.14, 0),
    bell: makeSend(0.6, 0.55, 0.35),
    dispose: () => {
      try { tone.disconnect(); } catch { /* sudah lepas */ }
    },
  };
}

function panNode(ctx: BaseAudioContext, pan: number): AudioNode | null {
  if (typeof ctx.createStereoPanner !== "function") return null;
  const node = ctx.createStereoPanner();
  node.pan.value = Math.max(-1, Math.min(1, pan));
  return node;
}

function connectPanned(ctx: BaseAudioContext, source: AudioNode, dest: AudioNode, pan: number): void {
  const panner = panNode(ctx, pan);
  if (panner) source.connect(panner).connect(dest);
  else source.connect(dest);
}

// ---------- Instrumen ----------

/** Pad akor: dua saw detune halus lewat lowpass, serangan & lepas lambat
 *  sehingga akor berikutnya masuk sebelum yang lama hilang (tanpa potongan). */
function padNote(
  ctx: BaseAudioContext, bus: MusicBus, midi: number,
  start: number, barDur: number, pan: number,
): void {
  const freq = midiToFreq(midi);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = Math.min(1750, Math.max(850, 1150 + (midi - 53) * 26));
  filter.Q.value = 0.4;
  // Gerakan filter sangat lambat: pad terasa hidup, bukan datar.
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.06;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);

  const gain = ctx.createGain();
  const peak = 0.046;
  const end = start + barDur + 1.5;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 1.25);
  gain.gain.setValueAtTime(peak, start + Math.max(1.3, barDur - 0.35));
  gain.gain.linearRampToValueAtTime(0.0001, end);
  gain.connect(filter);
  connectPanned(ctx, filter, bus.pad, pan);

  for (const detune of [-7, 7]) {
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.5;
    osc.connect(oscGain).connect(gain);
    osc.start(start);
    osc.stop(end + 0.05);
  }
  // Badan triangle satu oktaf di bawah, sangat pelan, untuk kehangatan.
  const body = ctx.createOscillator();
  body.type = "triangle";
  body.frequency.value = freq / 2;
  const bodyGain = ctx.createGain();
  bodyGain.gain.value = 0.22;
  body.connect(bodyGain).connect(gain);
  body.start(start);
  body.stop(end + 0.05);
  lfo.start(start);
  lfo.stop(end + 0.05);
}

/** Piano hangat: tumpukan harmonik dengan inharmonisitas tipis + bunyi
 *  palu sangat pelan; ekor memudar alami seperti piano sungguhan. */
function pianoNote(
  ctx: BaseAudioContext, bus: MusicBus, midi: number,
  start: number, durBeats: number, velocity: number, peak: number, pan: number,
): void {
  const beat = 60 / MUSIC_BPM;
  const freq = midiToFreq(midi);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 3000 + velocity * 3000;
  filter.Q.value = 0.3;
  connectPanned(ctx, filter, bus.piano, pan);

  const sustain = Math.min(3.4, Math.max(1.1, durBeats * beat * 2.1));
  const partials: [number, number, number][] = [
    // [harmonik, level relatif, faktor panjang ekor]
    [1, 1, 1], [2, 0.6, 0.68], [3, 0.34, 0.45], [4, 0.18, 0.3], [5, 0.09, 0.2],
  ];
  for (const [harmonic, level, tailFactor] of partials) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    // Inharmonisitas piano: harmonik tinggi sedikit lebih tajam.
    osc.frequency.value = freq * harmonic * Math.sqrt(1 + 0.00022 * harmonic * harmonic);
    const gain = ctx.createGain();
    const notePeak = Math.max(0.0002, peak * velocity * level);
    const decay = sustain * tailFactor;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(notePeak, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    osc.connect(gain).connect(filter);
    osc.start(start);
    osc.stop(start + decay + 0.05);
  }
  // Sentuhan palu: derau terfilter sangat pendek & pelan.
  const hammer = ctx.createBufferSource();
  hammer.buffer = noiseBuffer(ctx);
  const hammerFilter = ctx.createBiquadFilter();
  hammerFilter.type = "bandpass";
  hammerFilter.frequency.value = Math.min(5200, freq * 5);
  hammerFilter.Q.value = 0.9;
  const hammerGain = ctx.createGain();
  hammerGain.gain.setValueAtTime(0.014 * velocity, start);
  hammerGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.04);
  hammer.connect(hammerFilter).connect(hammerGain).connect(filter);
  hammer.start(start, Math.random() * 0.5);
  hammer.stop(start + 0.06);
}

/** Bass lembut: sine berisi + harmonik oktaf tipis, serangan empuk. */
function bassNote(
  ctx: BaseAudioContext, bus: MusicBus, midi: number,
  start: number, durSeconds: number, velocity: number,
): void {
  const freq = midiToFreq(midi);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 340;
  filter.Q.value = 0.4;
  filter.connect(bus.bass);
  const gain = ctx.createGain();
  const peak = 0.17 * velocity;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.45), start + Math.min(0.65, durSeconds * 0.6));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durSeconds);
  gain.connect(filter);

  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.value = freq;
  osc.connect(gain);
  osc.start(start);
  osc.stop(start + durSeconds + 0.05);
  const octave = ctx.createOscillator();
  octave.type = "triangle";
  octave.frequency.value = freq * 2;
  const octaveGain = ctx.createGain();
  octaveGain.gain.value = 0.16;
  octave.connect(octaveGain).connect(gain);
  octave.start(start);
  octave.stop(start + durSeconds + 0.05);
}

/** Shaker sikat lembut: derau bandpass tinggi, volume sangat kecil. */
function shaker(ctx: BaseAudioContext, bus: MusicBus, start: number, velocity: number, pan: number): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 6800;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.03 * velocity, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
  src.connect(filter).connect(gain);
  connectPanned(ctx, gain, bus.perc, pan);
  src.start(start, Math.random() * 0.5);
  src.stop(start + 0.12);
}

/** Kick empuk sangat pelan: denyut, bukan dentuman. */
function softKick(ctx: BaseAudioContext, bus: MusicBus, start: number, velocity: number): void {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(98, start);
  osc.frequency.exponentialRampToValueAtTime(50, start + 0.12);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.1 * velocity, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
  osc.connect(gain).connect(bus.perc);
  osc.start(start);
  osc.stop(start + 0.2);
}

/** Bel sesekali: kilau tipis dengan ekor panjang masuk delay/reverb. */
function bellNote(ctx: BaseAudioContext, bus: MusicBus, midi: number, start: number, velocity: number): void {
  const freq = midiToFreq(midi);
  for (const [ratio, level, decay] of [[1, 0.05, 2.4], [2.74, 0.015, 1.1]] as const) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq * ratio;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(level * velocity, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
    osc.connect(gain);
    connectPanned(ctx, gain, bus.bell, -0.15);
    osc.start(start);
    osc.stop(start + decay + 0.05);
  }
}

// Pola iringan piano per bar (bergantian agar tidak monoton):
// [ketukan, indeks nada akor, velocity]
const COMP_PATTERNS: [number, number, number][][] = [
  [[0, 0, 0.8], [1.5, 2, 0.6], [2.5, 1, 0.7], [3.5, 3, 0.55]],
  [[0, 1, 0.75], [1, 3, 0.55], [2, 2, 0.65], [3, 0, 0.6]],
  [[0, 0, 0.8], [2, 2, 0.7], [3.5, 1, 0.55]],
  [[0.5, 2, 0.6], [1.5, 3, 0.55], [2.5, 1, 0.65], [3.5, 2, 0.5]],
];
const SHAKER_VELOCITY = [0.45, 0.85, 0.55, 0.9, 0.5, 0.85, 0.6, 0.95];
const PAD_PANS = [-0.35, -0.12, 0.12, 0.35];

/**
 * Jadwalkan satu bar penuh pada waktu audio `startAt`.
 * `barCounter` berjalan terus melewati loop (0,1,2,...) sehingga
 * humanisasi & pola iringan bervariasi antar-putaran.
 */
export function scheduleMusicBar(
  ctx: BaseAudioContext, bus: MusicBus, barCounter: number, startAt: number,
): void {
  const beat = 60 / MUSIC_BPM;
  const barDur = beat * 4;
  const barIndex = ((barCounter % MUSIC_LOOP_BARS) + MUSIC_LOOP_BARS) % MUSIC_LOOP_BARS;
  const bar = MUSIC_BARS[barIndex];
  if (!bar) return;
  const rand = barRandom(barCounter + 1);
  const human = (amount: number) => (rand() - 0.5) * amount;
  const vel = (base: number) => Math.min(1, Math.max(0.3, base * (0.92 + rand() * 0.16)));

  // Pad akor menyebar stereo, tumpang tindih ke bar berikutnya.
  bar.pad.forEach((midi, i) => {
    padNote(ctx, bus, midi, startAt, barDur, PAD_PANS[i] ?? 0);
  });

  // Bass: akar di ketukan 1, kuint di ketukan 3, oktaf hantu di 4.5.
  bassNote(ctx, bus, bar.bass, startAt, beat * 1.9, 1);
  bassNote(ctx, bus, bar.bass + 7, startAt + beat * 2 + human(0.008), beat * 1.05, 0.72);
  const ghostMidi = barIndex === MUSIC_LOOP_BARS - 1 ? bar.bass + 16 : bar.bass + 12;
  bassNote(ctx, bus, ghostMidi, startAt + beat * 3.5 + human(0.008), beat * 0.45, 0.42);

  // Iringan piano jarang dari nada akor (dua nada bawah naik satu oktaf
  // agar berada di bawah melodi), pan bergantian kiri-kanan.
  const pattern = COMP_PATTERNS[barIndex % COMP_PATTERNS.length] ?? COMP_PATTERNS[0] ?? [];
  pattern.forEach(([beatPos, toneIndex, velocity], i) => {
    const tone = bar.pad[toneIndex];
    if (tone === undefined) return;
    const midi = tone + (toneIndex < 2 ? 12 : 0);
    pianoNote(
      ctx, bus, midi,
      startAt + beatPos * beat + human(0.01),
      1.4, vel(velocity), 0.11, i % 2 === 0 ? -0.2 : 0.2,
    );
  });

  // Melodi utama piano hangat.
  for (const [beatPos, midi, durBeats, velocity] of bar.melody) {
    pianoNote(
      ctx, bus, midi,
      startAt + beatPos * beat + human(0.012),
      durBeats, vel(velocity), 0.26, 0.08,
    );
  }

  // Ritme sangat lembut: shaker 8th dengan swing tipis + kick empuk.
  SHAKER_VELOCITY.forEach((velocity, i) => {
    const swing = i % 2 === 1 ? 0.055 : 0;
    shaker(
      ctx, bus,
      startAt + (i * 0.5 + swing) * beat + human(0.006),
      vel(velocity), i % 2 === 0 ? -0.25 : 0.25,
    );
  });
  softKick(ctx, bus, startAt, 0.9);
  softKick(ctx, bus, startAt + beat * 2, 0.62);
  if (barIndex % 4 === 3) softKick(ctx, bus, startAt + beat * 3.5, 0.34);

  // Bel kilau sesekali saja, bukan tiap bar.
  const topTone = bar.pad[3];
  if (topTone !== undefined && barIndex % 4 === 1) {
    bellNote(ctx, bus, topTone + 12, startAt + human(0.01), 0.8);
  } else if (topTone !== undefined && barIndex % 4 === 3) {
    bellNote(ctx, bus, topTone + 12, startAt + beat * 2 + human(0.01), 0.65);
  }
}

// ---------- Mesin pemutar musik ----------
//
// Perbaikan bug "musik kadang putus/error" (r5). Penyebab versi lama:
// 1. Lagu disintesis nada demi nada selamanya (ratusan osilator +
//    convolver reverb): di HP kelas bawah CPU audio bisa kehabisan
//    napas sehingga bunyi putus-putus (underrun).
// 2. Scheduler menjadwalkan bar pada waktu yang sudah lewat bila
//    thread utama tersendat >2 detik: semua nada menumpuk berbunyi
//    sekaligus (error/keras sesaat), lalu lagu terasa kacau.
// 3. AudioContext yang terinterupsi (telepon, aplikasi lain,
//    Bluetooth) tidak pernah dibangunkan: musik diam sampai ada
//    ketukan tombol berbunyi.
// 4. Ketuk cepat on/off membuat bus+gain baru tiap mulai, nada lama
//    yang sudah terjadwal masih bisa bocor (dobel sesaat).
//
// Mesin baru: lagu dirender SEKALI di latar (OfflineAudioContext)
// menjadi satu loop stereo yang sambungannya mulus persis (ekor
// reverb/delay bar terakhir dilipat ke awal loop), lalu diputar oleh
// SATU BufferSource loop. Beban CPU saat belajar nyaris nol, tidak
// ada scheduler yang bisa telat, tidak ada nada dobel, ducking hanya
// menggerakkan satu gain, dan sumber yang sama dipakai lagi saat
// ketuk cepat on/off. Bila render offline tidak tersedia/gagal,
// jatuh ke scheduler lama yang sudah diperbaiki (resync, bukan
// menumpuk nada di masa lalu).

let musicWanted = false;
let musicVolume = 35;
let musicDucked = false;
let musicGainNode: GainNode | null = null;

/** Panjang satu loop lagu (detik). */
export function musicLoopSeconds(): number {
  return MUSIC_LOOP_BARS * 4 * (60 / MUSIC_BPM);
}

/**
 * Lipat ekor render (reverb/delay setelah loop berakhir) ke awal loop
 * agar sambungan loop mulus persis tanpa klik/jeda. Murni, teruji:
 * keluaran[i] = data[i] + (data[loopSamples + i] atau 0).
 */
export function foldLoopTail(data: Float32Array, loopSamples: number): Float32Array {
  const out = new Float32Array(loopSamples);
  for (let i = 0; i < loopSamples; i++) {
    out[i] = (data[i] ?? 0) + (data[loopSamples + i] ?? 0);
  }
  return out;
}

/**
 * Keputusan scheduler cadangan: bar berikutnya dijadwalkan kapan?
 * Bila jadwal sudah tertinggal di masa lalu (thread tersendat,
 * konteks baru bangun), lompat ke "sekarang + sedikit" dan lewati bar
 * yang terlewat — JANGAN menjadwalkan nada di masa lalu karena
 * semuanya akan berbunyi menumpuk sekaligus.
 */
export function nextBarSchedule(
  nextBarAt: number, now: number, barDur: number,
): { scheduleAt: number; skippedBars: number } {
  if (nextBarAt >= now + 0.03) return { scheduleAt: nextBarAt, skippedBars: 0 };
  const skippedBars = Math.max(1, Math.ceil((now + 0.07 - nextBarAt) / barDur));
  return { scheduleAt: now + 0.07, skippedBars };
}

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
  if (!audioCtx || !musicGainNode) return;
  const target = musicWanted ? musicGainFor(musicVolume, musicDucked) : 0.0001;
  const now = audioCtx.currentTime;
  musicGainNode.gain.cancelScheduledValues(now);
  musicGainNode.gain.setTargetAtTime(Math.max(0.0001, target), now, Math.max(0.02, fadeSeconds / 3));
}

/** Pelankan (atau kembalikan) musik latar, mis. saat TTS/mikrofon aktif. */
export function duckMusic(ducked: boolean): void {
  musicDucked = ducked;
  applyMusicGain(ducked ? 0.18 : 0.6);
}

// ----- Loop hasil render (jalur utama) -----

let renderedLoop: AudioBuffer | null = null;
let renderPromise: Promise<AudioBuffer | null> | null = null;
let loopSource: AudioBufferSourceNode | null = null;
let loopStopTimer: ReturnType<typeof setTimeout> | null = null;
let loopRestarts: number[] = [];

/**
 * Sample rate render loop musik (r6, perbaikan berat). Nada tertinggi
 * lagu ini bel ±880 Hz dan harmonik piano lembut jauh di bawah
 * 11 kHz, jadi render 22.050 Hz tidak terdengar beda untuk musik
 * latar pelan, tapi buffer loop menyusut dari ±19 MB (48 kHz stereo
 * 50,5 detik) menjadi ±9 MB dan CPU render/convolver separuhnya.
 * BufferSource menyesuaikan sample rate buffer ke konteks otomatis.
 */
export const MUSIC_RENDER_SAMPLE_RATE = 22050;

async function renderMusicLoop(ctx: AudioContext): Promise<AudioBuffer | null> {
  const w = window as unknown as Record<string, unknown>;
  const OfflineCtor = (w.OfflineAudioContext ?? w.webkitOfflineAudioContext) as
    | (new (channels: number, length: number, sampleRate: number) => OfflineAudioContext)
    | undefined;
  if (!OfflineCtor) return null;
  const sampleRate = Math.min(ctx.sampleRate, MUSIC_RENDER_SAMPLE_RATE);
  const barDur = (60 / MUSIC_BPM) * 4;
  const loopSamples = Math.round(musicLoopSeconds() * sampleRate);
  // Render loop + ekor 3,2 detik untuk reverb/delay/pad terakhir.
  const tailSamples = Math.round(3.2 * sampleRate);
  const offline = new OfflineCtor(2, loopSamples + tailSamples, sampleRate);
  const bus = createMusicBus(offline, offline.destination);
  for (let bar = 0; bar < MUSIC_LOOP_BARS; bar++) {
    scheduleMusicBar(offline, bus, bar, bar * barDur);
  }
  const rendered = await offline.startRendering();
  const loop = ctx.createBuffer(2, loopSamples, sampleRate);
  // Lipat ekor DI TEMPAT pada data hasil render (hanya sepanjang ekor
  // yang perlu ditambahkan), lalu salin dengan copyToChannel bawaan
  // browser. Cara lama menyalin seluruh loop dua kali lewat loop JS
  // jutaan iterasi di thread utama — terasa macet di HP kelas bawah.
  let peak = 0;
  for (let ch = 0; ch < 2; ch++) {
    const data = rendered.getChannelData(ch);
    for (let i = 0; i < tailSamples; i++) {
      data[i] = (data[i] ?? 0) + (data[loopSamples + i] ?? 0);
    }
    for (let i = 0; i < loopSamples; i += 16) {
      const v = Math.abs(data[i] ?? 0);
      if (v > peak) peak = v;
    }
  }
  // Jaga puncak di bawah clipping (lipatan ekor bisa menambah level);
  // penskalaan hanya berjalan bila memang perlu.
  const scale = peak > 0.92 ? 0.92 / peak : 1;
  for (let ch = 0; ch < 2; ch++) {
    const data = rendered.getChannelData(ch).subarray(0, loopSamples);
    if (scale < 1) {
      for (let i = 0; i < loopSamples; i++) data[i] = (data[i] ?? 0) * scale;
    }
    loop.copyToChannel(data, ch);
  }
  return loop;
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
    // Sumber loop seharusnya tidak pernah berakhir sendiri. Bila
    // berakhir tak terduga (interupsi perangkat) padahal musik masih
    // menyala dan aplikasi terlihat, nyalakan lagi — terbatas agar
    // tidak berputar tanpa akhir, dan tidak dobel karena sumber lama
    // sudah lepas.
    if (wasCurrent && musicWanted && !document.hidden && renderedLoop) {
      const now = Date.now();
      loopRestarts = loopRestarts.filter((t) => now - t < 10000);
      if (loopRestarts.length < 3) {
        loopRestarts.push(now);
        setTimeout(() => {
          if (musicWanted && !document.hidden && renderedLoop && !loopSource) {
            const liveCtx = ensureContext();
            if (liveCtx) startLoopSource(liveCtx, renderedLoop);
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

// ----- Scheduler cadangan (bila render offline tidak bisa) -----

let musicBus: MusicBus | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let nextBarAt = 0;
let barCounter = 0;

function startMusicScheduler(ctx: AudioContext): void {
  const gain = ensureMusicGain(ctx);
  if (!gain) return;
  if (musicBus && musicTimer) {
    applyMusicGain(0.4);
    return;
  }
  if (!musicBus) {
    musicBus = createMusicBus(ctx, gain);
    nextBarAt = ctx.currentTime + 0.07;
  }
  const barDur = (60 / MUSIC_BPM) * 4;
  const tick = () => {
    if (!musicWanted || !audioCtx || !musicBus) return;
    if (audioCtx.state !== "running") return; // tunggu konteks bangun
    // Resync bila tertinggal: lewati bar yang terlewat, jangan tumpuk.
    const decision = nextBarSchedule(nextBarAt, audioCtx.currentTime, barDur);
    if (decision.skippedBars > 0) {
      barCounter += decision.skippedBars;
      nextBarAt = decision.scheduleAt;
    }
    while (nextBarAt < audioCtx.currentTime + barDur * 0.6) {
      scheduleMusicBar(audioCtx, musicBus, barCounter, nextBarAt);
      barCounter += 1;
      nextBarAt += barDur;
    }
  };
  tick();
  if (!musicTimer) musicTimer = setInterval(tick, 150);
  applyMusicGain(0.9);
}

function stopMusicScheduler(): void {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  const bus = musicBus;
  musicBus = null;
  if (bus) {
    // Lepas bus setelah fade-out agar ekor reverb tidak terpotong kasar.
    setTimeout(() => bus.dispose(), 700);
  }
}

/**
 * Pastikan lagu jalan (bila memang menyala & aplikasi terlihat).
 * Idempoten: dipanggil berkali-kali (ganti layar, volume digeser,
 * konteks bangun) tidak pernah membuat lagu dobel.
 */
function startMusicEngine(): void {
  if (!musicWanted || typeof document === "undefined" || document.hidden) return;
  const ctx = ensureContext();
  if (!ctx || !compressorNode) return;
  ensureMusicGain(ctx);
  if (renderedLoop) {
    stopMusicScheduler();
    startLoopSource(ctx, renderedLoop);
    return;
  }
  if (loopSource) {
    applyMusicGain(0.5);
    return;
  }
  // Render loop sekali di latar; selama menunggu, lagu belum berbunyi
  // (biasanya <1 detik). Render dimulai saat browser idle (r6) agar
  // penjadwalan ratusan nada tidak berebut thread utama dengan
  // ketukan pertama pengguna (ganti layar/buka pelajaran). Generasi
  // menjaga ketuk cepat on/off: hasil render hanya diputar bila
  // musik masih menyala saat selesai.
  if (!renderPromise) {
    renderPromise = new Promise<AudioBuffer | null>((resolve) => {
      const begin = () => {
        if (!musicWanted) {
          resolve(null);
          return;
        }
        renderMusicLoop(ctx).then(resolve, () => resolve(null));
      };
      const idle = (window as unknown as Record<string, unknown>).requestIdleCallback as
        | ((cb: () => void, opts?: { timeout: number }) => void)
        | undefined;
      if (idle) idle(begin, { timeout: 1500 });
      else setTimeout(begin, 300);
    });
  }
  void renderPromise.then((buffer) => {
    renderPromise = null;
    if (buffer) renderedLoop = buffer;
    // Cukup periksa musicWanted: ketuk off->on selama render berjalan
    // tetap harus berbunyi begitu render selesai (dulu pemeriksaan
    // generasi membuat musik diam sampai ketukan berikutnya).
    if (!musicWanted) return;
    if (typeof document !== "undefined" && document.hidden) return;
    const liveCtx = ensureContext();
    if (!liveCtx) return;
    if (buffer) startLoopSource(liveCtx, buffer);
    else startMusicScheduler(liveCtx); // render tidak bisa: scheduler cadangan
  });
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
      startMusicEngine();
      applyMusicGain(0.5);
    } else {
      applyMusicGain(0.25);
      stopLoopSource();
      stopMusicScheduler();
    }
  } catch {
    /* musik opsional, kegagalan tidak mengganggu belajar */
  }
}

export function isMusicWanted(): boolean {
  return musicWanted;
}
