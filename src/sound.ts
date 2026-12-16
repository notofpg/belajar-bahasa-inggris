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
let micActive = false;

/** Mikrofon aktif: musik latar pelan agar suara pengguna jelas terekam. */
export function notifyMicActive(active: boolean): void {
  micActive = active;
  duckMusic(active || isSpeechActive());
}

export function isSpeechActive(nowMs: number = Date.now()): boolean {
  return nowMs < speechActiveUntilMs;
}

// ---------- Mesin audio ----------

let audioCtx: AudioContext | null = null;
let master: GainNode | null = null;
/** Titik masuk rantai keluaran (lowpass -> kompresor -> speaker). */
let outputNode: AudioNode | null = null;
let activeVoices = 0;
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
    outputNode = lowpass;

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
    // nyangkut dan hemat baterai. Ketukan berikutnya membangunkannya.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && audioCtx && audioCtx.state === "running") {
        void audioCtx.suspend();
      } else if (!document.hidden && musicWanted && audioCtx) {
        // Kembali terlihat & musik memang menyala: lanjutkan lagunya.
        void audioCtx.resume();
        startMusicScheduler();
      }
    });
  }
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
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
    lastPlayedAt[kind] = nowMs;
    for (const note of SOUND_SPECS[kind].notes) playNote(ctx, note);
  } catch {
    /* suara opsional, abaikan kegagalan */
  }
}

// ============================ MUSIK LATAR (BACKSOUND) ============================
// Lagu latar ORISINAL hasil sintesis langsung di aplikasi: petikan lembut
// ala ukulele/piano kecil + bass pelan + melodi pentatonik jarang-jarang.
// Tanpa file lagu berhak cipta, tanpa unduhan, volume sengaja kecil supaya
// tidak mengganggu belajar. Hanya mulai setelah ketukan pengguna (aturan
// browser), otomatis pelan saat listening/pengucapan/mikrofon/AI bicara
// (ducking), dan berhenti saat aplikasi disembunyikan.

/** Tempo santai; tidak memacu, tidak mengantukkan. */
export const MUSIC_BPM = 92;
/** Volume musik maksimum (gain) — selalu di bawah suara belajar. */
export const MUSIC_MAX_GAIN = 0.14;
/** Saat ducking musik tinggal sekian bagian dari volume normalnya. */
export const MUSIC_DUCK_RATIO = 0.12;

/**
 * Progresi akor orisinal 8 bar (Hz akar akor + nada petiknya):
 * C – Am – F – G – C – Am – F – G, pola cerah yang akrab di telinga.
 */
export const MUSIC_CHORDS: { root: number; notes: number[] }[] = [
  { root: 130.81, notes: [261.63, 329.63, 392.0, 523.25] }, // C
  { root: 110.0, notes: [220.0, 261.63, 329.63, 440.0] }, // Am
  { root: 87.31, notes: [174.61, 220.0, 261.63, 349.23] }, // F
  { root: 98.0, notes: [196.0, 246.94, 293.66, 392.0] }, // G
  { root: 130.81, notes: [261.63, 329.63, 392.0, 523.25] }, // C
  { root: 110.0, notes: [220.0, 261.63, 329.63, 440.0] }, // Am
  { root: 87.31, notes: [174.61, 220.0, 261.63, 349.23] }, // F
  { root: 98.0, notes: [293.66, 392.0, 493.88, 587.33] }, // G naik, penutup loop
];

/** Melodi pentatonik jarang-jarang per bar: [ketukan, Hz] (maks 2 nada/bar). */
export const MUSIC_MELODY: [number, number][][] = [
  [[0, 659.25], [2.5, 587.33]],
  [[1, 523.25]],
  [[0, 440.0], [3, 523.25]],
  [[2, 587.33]],
  [[0, 783.99], [2, 659.25]],
  [[1.5, 523.25]],
  [[0, 587.33], [2.5, 440.0]],
  [[1, 493.88], [3, 587.33]],
];

/** Gain musik dari pengaturan volume 0-100 + keadaan ducking. Murni, teruji. */
export function musicGainFor(volume: number, ducked: boolean): number {
  const v = Math.min(100, Math.max(0, Number.isFinite(volume) ? volume : 0)) / 100;
  // Kurva halus: slider kecil benar-benar pelan, bukan linear kasar.
  const base = MUSIC_MAX_GAIN * v * v + MUSIC_MAX_GAIN * 0.25 * v;
  return ducked ? base * MUSIC_DUCK_RATIO : base;
}

let musicWanted = false;
let musicVolume = 35;
let musicDucked = false;
let musicGain: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let nextBarAt = 0;
let barIndex = 0;

function applyMusicGain(fadeSeconds = 0.35): void {
  if (!audioCtx || !musicGain) return;
  const target = musicWanted ? musicGainFor(musicVolume, musicDucked) : 0.0001;
  const now = audioCtx.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setTargetAtTime(Math.max(0.0001, target), now, fadeSeconds / 3);
}

/** Pelankan (atau kembalikan) musik latar, mis. saat TTS/mikrofon aktif. */
export function duckMusic(ducked: boolean): void {
  musicDucked = ducked;
  applyMusicGain(ducked ? 0.18 : 0.6);
}

function pluck(ctx: AudioContext, freq: number, start: number, peak: number, dur: number): void {
  if (!musicGain) return;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  gain.connect(musicGain);
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.value = freq;
  osc.connect(gain);
  const harmGain = ctx.createGain();
  harmGain.gain.value = 0.22;
  const harm = ctx.createOscillator();
  harm.type = "sine";
  harm.frequency.value = freq * 2;
  harm.connect(harmGain).connect(gain);
  osc.start(start);
  harm.start(start);
  osc.stop(start + dur + 0.05);
  harm.stop(start + dur + 0.05);
}

function scheduleBar(ctx: AudioContext, bar: number, startAt: number): void {
  const chord = MUSIC_CHORDS[bar % MUSIC_CHORDS.length];
  if (!chord) return;
  const beat = 60 / MUSIC_BPM;
  // Bass pelan di ketukan 1 dan 3.
  pluck(ctx, chord.root, startAt, 0.5, beat * 1.8);
  pluck(ctx, chord.root, startAt + beat * 2, 0.34, beat * 1.6);
  // Petikan akor bergelombang (arpagio naik-turun) tiap setengah ketukan.
  const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
  pattern.forEach((noteIdx, i) => {
    const freq = chord.notes[noteIdx];
    if (!freq) return;
    pluck(ctx, freq, startAt + i * beat * 0.5, i % 2 === 0 ? 0.3 : 0.2, beat * 0.95);
  });
  // Melodi tipis di atasnya.
  for (const [beatPos, freq] of MUSIC_MELODY[bar % MUSIC_MELODY.length] ?? []) {
    pluck(ctx, freq, startAt + beatPos * beat, 0.26, beat * 1.7);
  }
}

function startMusicScheduler(): void {
  if (!musicWanted || musicTimer || typeof document === "undefined" || document.hidden) return;
  const ctx = ensureContext();
  if (!ctx || !outputNode) return;
  if (!musicGain) {
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.0001;
    musicGain.connect(outputNode);
  }
  const beat = 60 / MUSIC_BPM;
  if (nextBarAt < ctx.currentTime + 0.05) nextBarAt = ctx.currentTime + 0.08;
  const tick = () => {
    if (!musicWanted || !audioCtx) return;
    // Jadwalkan bar berikutnya sedikit di depan agar tidak putus-putus.
    while (nextBarAt < audioCtx.currentTime + beat * 4.5) {
      scheduleBar(audioCtx, barIndex, nextBarAt);
      barIndex += 1;
      nextBarAt += beat * 4;
    }
  };
  tick();
  musicTimer = setInterval(tick, 400);
  applyMusicGain(0.8);
}

function stopMusicScheduler(): void {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  nextBarAt = 0;
  applyMusicGain(0.3);
}

/**
 * Nyalakan/matikan musik latar + atur volumenya (0-100).
 * Dipanggil dari ketukan pengguna; sebelum ada ketukan browser memang
 * melarang audio, jadi aplikasi memanggil ini pada interaksi pertama.
 */
export function setMusicEnabled(enabled: boolean, volume: number): void {
  musicWanted = enabled;
  musicVolume = Math.min(100, Math.max(0, Number.isFinite(volume) ? volume : 35));
  try {
    if (enabled) {
      startMusicScheduler();
      applyMusicGain(0.8);
    } else {
      stopMusicScheduler();
    }
  } catch {
    /* musik opsional, kegagalan tidak mengganggu belajar */
  }
}

export function isMusicWanted(): boolean {
  return musicWanted;
}
