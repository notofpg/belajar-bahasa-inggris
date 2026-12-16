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
}

export function notifySpeechEnded(): void {
  speechActiveUntilMs = 0;
}

export function isSpeechActive(nowMs: number = Date.now()): boolean {
  return nowMs < speechActiveUntilMs;
}

// ---------- Mesin audio ----------

let audioCtx: AudioContext | null = null;
let master: GainNode | null = null;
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
