export type SoundKind = "tap" | "primary" | "choice" | "correct" | "wrong" | "finish";

const KEY = "english-quest-sound";
let ctx: AudioContext | null = null;
let lastAt = 0;
let ttsSpeaking = false;

export function soundOn(): boolean {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}
export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* abaikan */ }
  if (on) playSound("primary", true);
}
export function setTtsSpeaking(on: boolean) { ttsSpeaking = on; }

/** Pop lembut pendek: sine volume kecil, pitch turun halus, lowpass. */
export function playSound(kind: SoundKind, force = false) {
  if (!force && (!soundOn() || ttsSpeaking)) return;
  const nowMs = performance.now();
  if (nowMs - lastAt < 70) return; // anti bunyi dobel ketuk cepat
  lastAt = nowMs;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    const notes: Record<SoundKind, [number, number, number][]> = {
      tap: [[520, 430, 0]],
      primary: [[440, 560, 0]],
      choice: [[600, 540, 0]],
      correct: [[523, 523, 0], [659, 659, 0.09]],
      wrong: [[330, 262, 0]],
      finish: [[523, 523, 0], [659, 659, 0.1], [784, 784, 0.2]],
    };
    const master = ctx.createGain();
    master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 1800;
    master.connect(filter).connect(comp).connect(ctx.destination);
    for (const [from, to, delay] of notes[kind]) {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, to), t0 + 0.09);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(kind === "tap" || kind === "choice" ? 0.035 : 0.055, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      osc.connect(gain).connect(master);
      osc.start(t0); osc.stop(t0 + 0.13);
    }
  } catch { /* audio tidak tersedia: diam saja */ }
}

/** Satu pendengar global: tombol biasa pop halus, tanpa bunyi untuk dengarkan/mikrofon. */
export function installButtonSounds() {
  // Chrome menahan AudioContext sampai ada sentuhan pengguna; bangunkan pada
  // sentuhan pertama supaya bunyi ketukan pertama tidak hilang/bisu.
  const wake = () => {
    try {
      ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      if (ctx.state === "suspended") void ctx.resume();
    } catch { /* audio tidak tersedia: diam saja */ }
    document.removeEventListener("pointerdown", wake, true);
  };
  document.addEventListener("pointerdown", wake, true);
  const onClick = (e: MouseEvent) => {
    const btn = (e.target as HTMLElement).closest("button");
    if (!btn || btn.disabled) return;
    const kind = btn.dataset.sound;
    if (kind === "none") return;
    if (btn.classList.contains("icon-btn") || btn.classList.contains("sound-btn") || btn.classList.contains("mic-btn")) return;
    if (btn.classList.contains("choice") || btn.classList.contains("word-chip")) playSound("choice");
    else if (btn.classList.contains("big-btn")) playSound("primary");
    else playSound("tap");
  };
  document.addEventListener("click", onClick, true);
  return () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("pointerdown", wake, true);
  };
}
