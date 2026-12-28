// r88 P0 HP lemah (Realme C35 pengguna macet di splash
// "Menyiapkan petualanganmu…" sesudah r87): akar masalahnya
// gerbang splash — tidak ada yang tampil sebelum bundle awal
// ±1,66 MB selesai diunduh/di-parse DAN progres selesai dimuat,
// jadi di HP lemah layar pertama adalah spinner tanpa jalan
// keluar. Modul ini shell Beranda RINGAN: tanpa data kurikulum,
// tanpa soal, tanpa musik, tanpa font yang memblokir. Ia tampil
// seketika (chunk awal hanya React + shell ini), aplikasi penuh
// dimuat di belakangnya, dan ketukan Lanjut mengantre lalu
// langsung membuka langkah belajar begitu aplikasi siap.
// Progres tidak pernah disentuh shell: angka yang tampil hanya
// snapshot kecil terakhir yang ditulis aplikasi penuh.
//
// r93 (screenshot HP asli 28 Des 10:10, pengguna: "ko sekarang
// tampilannya jelek si mending pas awal dan kalo lama lama
// berubah jadi yang awal"): shell r92 adalah Beranda LAIN —
// grid 4 kartu generik (Belajar/Latihan/Bicara/Profil, teks
// Profil kepotong) yang sesudah aplikasi penuh termuat berubah
// total jadi Beranda asli. Dua tampilan = terasa bug + jelek.
// Sekarang SATU komponen BerandaLayout dipakai shell DAN
// aplikasi penuh (App.tsx HomeScreen), dengan snapshot yang
// memuat seluruh isi Beranda (tahap, jenis langkah, keterangan,
// streak/target, kostum Qori, karakter Kamu, musik). Yang
// terlihat sejak frame pertama adalah Beranda yang sama persis
// dengan sesudah termuat: hero hijau Qori+Kamu, satu tombol
// LANJUT besar, streak/target satu baris, Bibo/Saka kecil.
// Tidak ada grid kartu saingan, tidak ada teks kepotong, tidak
// ada layout yang bergeser/berubah sesudah load.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  BookOpen, Dumbbell, Flame, Home, Music, Play, Presentation,
  RotateCcw, User,
} from "lucide-react";
import {
  qoriPenjelajahImg as qoriPenjelajah, qoriPelajarImg as qoriPelajar,
  qoriMahkotaImg as qoriMahkota, qoriKokiImg as qoriKoki,
  qoriAstronotImg as qoriAstronot, kamuImg, kamuCewekImg, biboImg, sakaImg,
} from "./characters-data";

export type ShellTab = "home" | "learn" | "practice" | "speaking" | "profile";

/** Seluruh isi Beranda yang tampil, satu sumber untuk shell dan
 *  aplikasi penuh. Aplikasi penuh menghitungnya dari progres
 *  asli (berandaData di App.tsx) dan menulisnya ke snapshot;
 *  shell membacanya apa adanya. */
export type BerandaData = {
  streak: number;
  xp: number;
  stepTitle: string;
  coreDone: number;
  coreTotal: number;
  stageLabel: string;
  kindLabel: string;
  stepDesc: string;
  stepMinutes: number;
  allDone: boolean;
  celebrate: boolean;
  ctaLabel: string;
  caption: string;
  streakText: string;
  targetText: string;
  targetNote: string;
  menitPct: number;
  apiMenyala: boolean;
  costume: string;
  playerCharacter: string;
  music: boolean;
};

export type ShellSnapshot = BerandaData & {
  theme: "system" | "light" | "dark";
};

const SNAPSHOT_KEY = "eq-shell-v1";

export function readShellSnapshot(): ShellSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ShellSnapshot>;
    if (typeof parsed.stepTitle !== "string" || !parsed.stepTitle) return null;
    const coreDone = Number(parsed.coreDone) || 0;
    const coreTotal = Number(parsed.coreTotal) || 0;
    const streak = Number(parsed.streak) || 0;
    // Snapshot lama (r92 ke bawah) belum memuat isi Beranda
    // lengkap: bidang yang belum ada diberi nilai aman yang
    // tingginya sama (hero flex-1 + tombol menempel di bawah
    // hero), jadi peralihan ke aplikasi penuh tetap tidak
    // menggeser blok apa pun. Sesudah aplikasi penuh sekali
    // terbuka, snapshot baru lengkap dan isinya persis sama.
    return {
      streak,
      xp: Number(parsed.xp) || 0,
      stepTitle: parsed.stepTitle,
      coreDone,
      coreTotal,
      stageLabel: typeof parsed.stageLabel === "string" && parsed.stageLabel
        ? parsed.stageLabel : "Langkah ini",
      kindLabel: typeof parsed.kindLabel === "string" ? parsed.kindLabel : "",
      stepDesc: typeof parsed.stepDesc === "string" ? parsed.stepDesc : "",
      stepMinutes: Number(parsed.stepMinutes) || 0,
      allDone: Boolean(parsed.allDone),
      celebrate: Boolean(parsed.celebrate),
      ctaLabel: typeof parsed.ctaLabel === "string" && parsed.ctaLabel
        ? parsed.ctaLabel : "Lanjut",
      caption: typeof parsed.caption === "string" && parsed.caption
        ? parsed.caption : "Satu langkah ini saja. Sisanya menunggu gilirannya.",
      streakText: typeof parsed.streakText === "string" && parsed.streakText
        ? parsed.streakText
        : streak > 0 ? `Streak ${streak} hari` : "Api belum menyala",
      targetText: typeof parsed.targetText === "string" ? parsed.targetText : "",
      targetNote: typeof parsed.targetNote === "string" ? parsed.targetNote : "",
      menitPct: Math.min(100, Math.max(0, Number(parsed.menitPct) || 0)),
      apiMenyala: Boolean(parsed.apiMenyala),
      costume: typeof parsed.costume === "string" ? parsed.costume : "penjelajah",
      playerCharacter: parsed.playerCharacter === "cewek" ? "cewek" : "cowok",
      music: Boolean(parsed.music),
      theme: parsed.theme === "light" || parsed.theme === "dark"
        ? parsed.theme : "system",
    };
  } catch {
    return null;
  }
}

/** Ditulis aplikasi penuh setiap progres/langkah berubah. Kecil
 *  (satu baris JSON), jadi shell berikutnya langsung tahu streak,
 *  XP, dan judul langkah tanpa mem-parse progres utuh. */
export function writeShellSnapshot(snapshot: ShellSnapshot): void {
  try {
    const raw = JSON.stringify(snapshot);
    if (localStorage.getItem(SNAPSHOT_KEY) !== raw) {
      localStorage.setItem(SNAPSHOT_KEY, raw);
    }
  } catch { /* penyimpanan penuh/diblokir: shell tetap jalan */ }
}

export type ShellStatus = "memuat" | "lambat" | "gagal";

/** r90: HP lemah/hemat data tidak dipaksa parse chunk aplikasi
 *  penuh hanya karena membuka Beranda. Di perangkat seperti itu
 *  chunk dimuat saat niat nyata (ketuk Lanjut/tab); perangkat
 *  lega tetap prefetch saat idle supaya ketukan terasa instan. */
function hematData(): boolean {
  try {
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    if (nav.connection?.saveData) return true;
    if (nav.connection?.effectiveType === "2g"
      || nav.connection?.effectiveType === "slow-2g") return true;
  } catch { /* anggap lega */ }
  return false;
}
function perangkatLemah(): boolean {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (hematData()) return true;
    // r93 akar lag Beranda HP asli: Realme C35 pengguna (RAM
    // 4 GB, 8 core) dulu terbaca "lega" (deviceMemory 4 > 3,
    // core 8 > 4), jadi chunk aplikasi penuh ±1 MB di-parse
    // otomatis 2 detik sesudah Beranda tampil — layar membeku
    // di tengah membaca, lalu layout berubah. RAM 4 GB di
    // Android kelas bawah BUKAN lega: batasnya <= 4.
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) return true;
    if (typeof nav.hardwareConcurrency === "number"
      && nav.hardwareConcurrency <= 4) return true;
  } catch { /* anggap lega */ }
  return false;
}

/** Kode galat aman: nama + pesan + fungsi teratas, tanpa data. */
function kodeGalatShell(error: unknown): string {
  const err = error instanceof Error ? error : new Error(String(error));
  const bingkai = (err.stack ?? "").split("\n").slice(1, 4)
    .map((baris) => {
      const cocok = baris.match(/at\s+(?:async\s+)?([A-Za-z_$][\w$.]*)/)
        ?? baris.match(/^([A-Za-z_$][\w$.]*)@/);
      return cocok?.[1] ?? "";
    })
    .filter(Boolean)
    .join(" \u2190 ");
  return (`${err.name}: ${err.message}`
    + (bingkai ? ` @ ${bingkai}` : "")).slice(0, 220);
}

/** r90 cache bust aman: chunk lama/baru tercampur di cache
 *  service worker adalah penyebab klasik "gagal dibuka" sesudah
 *  deploy. Hapus Cache Storage saja (progres di localStorage/
 *  server tidak disentuh), lalu muat ulang sekali terjaga sesi. */
async function bersihkanCacheChunk(): Promise<void> {
  try {
    if ("caches" in window) {
      const kunci = await caches.keys();
      await Promise.all(kunci.map((k) => caches.delete(k)));
    }
  } catch { /* abaikan */ }
}

const NAV: { id: ShellTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "learn", label: "Belajar", icon: BookOpen },
  { id: "practice", label: "Latihan", icon: Dumbbell },
  { id: "speaking", label: "Bicara", icon: Presentation },
  { id: "profile", label: "Profil", icon: User },
];

const QORI_IMG: Record<string, string> = {
  penjelajah: qoriPenjelajah,
  pelajar: qoriPelajar,
  mahkota: qoriMahkota,
  koki: qoriKoki,
  astronot: qoriAstronot,
};

/** Kepala status yang sama persis di shell dan aplikasi penuh:
 *  pill streak + XP, tombol Musik di kanan. Dulu shell tidak
 *  punya tombol Musik, jadi kepala ikut berubah sesudah load. */
export function StatusHeader({
  streak, xp, apiMenyala, music, onToggleMusic, inert = false,
}: {
  streak: number;
  xp: number;
  apiMenyala: boolean;
  music: boolean;
  onToggleMusic: () => void;
  inert?: boolean;
}) {
  return (
    <header inert={inert} className="sticky top-0 z-30 shrink-0 border-b-2 border-[var(--border)] bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-xl items-center gap-1.5 px-3 py-1.5 md:max-w-[680px] lg:max-w-[840px]">
          <div
            className="flex min-w-0 flex-1 items-center gap-1.5"
            aria-label={`Streak ${streak} hari, ${xp} XP total`}
          >
            <span className="flex items-center gap-1 rounded-full bg-[#fff1e0] px-2 py-0.5 font-display text-[15px] font-bold text-[#e08600]">
              <Flame size={19} fill={apiMenyala ? "currentColor" : "none"} />{streak}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[var(--info-bg)] px-2 py-0.5 font-display text-[15px] font-bold text-[var(--blue-dark)]">
              {xp}<span className="text-xs font-black">XP total</span>
            </span>
          </div>
          <button
            type="button"
            data-sound="none"
            data-music-toggle="true"
            aria-pressed={music}
            aria-label={music
              ? "Musik latar menyala. Ketuk untuk mematikan musik."
              : "Musik latar mati. Ketuk untuk menyalakan musik."}
            onClick={onToggleMusic}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 border-b-4 px-2.5 py-1 font-display text-sm font-bold ${
              music
                ? "border-[var(--accent-dark)] bg-[var(--accent)] text-white"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {music ? (
              <span className="music-bars" aria-hidden="true"><span /><span /><span /></span>
            ) : (
              <Music size={17} />
            )}
            Musik
          </button>
        </div>
      </div>
    </header>
  );
}

/** Menu bawah yang sama persis di shell dan aplikasi penuh. */
export function BottomNav({
  active, onTab, melayang = false, inert = false,
}: {
  active: ShellTab;
  onTab: (tab: ShellTab) => void;
  /** Tab selain Beranda/Belajar: menu melayang di tepi bawah. */
  melayang?: boolean;
  inert?: boolean;
}) {
  return (
    <nav inert={inert} className={`${melayang ? "fixed inset-x-0 bottom-0" : "shrink-0"} z-30 border-t-2 border-[var(--border)] bg-[var(--surface)]`} aria-label="Menu utama">
      {/* r23: di Muse menu diangkat dari bilah bawah Muse (dalam
          aliran Beranda root Muse sudah mengangkatnya, tinggal napas
          ekstra; menu melayang tab lain diangkat penuh). Di website
          kedua kelas ini hanya safe-area perangkat, tetap normal. */}
      <div className={melayang ? "eq-bottom-pad" : "eq-flow-bottom-pad"}>
        <div className="mx-auto grid w-full max-w-xl grid-cols-5">
          {NAV.map((item) => {
            const isActive = active === item.id;
            const NavIcon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onTab(item.id)}
                className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 font-display text-[11px] font-bold leading-none ${
                  isActive ? "text-[var(--accent-dark)]" : "text-[var(--dim)]"}`}
              >
                <span className={`flex h-8 w-12 items-center justify-center rounded-2xl border-2 ${isActive ? "anim-pop border-[var(--accent)] bg-[var(--good-bg)]" : "border-transparent"}`}>
                  <NavIcon size={24} strokeWidth={isActive ? 2.6 : 2.2} />
                </span>
                <span className="max-w-full whitespace-nowrap text-[10px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

/**
 * Beranda satu pintu, tampilan "pas awal" yang diminta pengguna
 * kembali: hero hijau Qori+Kamu dengan langkah berikutnya dan
 * SATU tombol LANJUT besar pas jempol, streak/target satu baris,
 * lalu dua pintu aplikasi lain yang kecil dan tenang. Komponen
 * ini dipakai shell (dari snapshot) dan aplikasi penuh (dari
 * progres asli) — DOM dan kelasnya identik, jadi tidak ada
 * perubahan tampilan sesudah aplikasi termuat.
 *
 * Hero flex-1 mengisi ruang tersisa dan tombol menempel di
 * bawah hero: layar tinggi tidak menyisakan ruang kosong
 * raksasa, judul/keterangan yang membungkus 1-2 baris tidak
 * menggeser streak/aplikasi lain/menu.
 */
export function BerandaLayout({
  data, ctaMode = "siap", note, kodeGalat,
  onLanjut, onRetry, aturOpen = false, onAtur, aturPanel,
}: {
  data: BerandaData;
  /** siap = LANJUT biasa; menyiapkan = ketukan diantrekan;
   *  gagal = tombol Coba lagi di tempat yang sama. */
  ctaMode?: "siap" | "menyiapkan" | "gagal";
  /** Catatan status shell (lambat/gagal/antre) menggantikan
   *  caption di slot yang sama, tingginya sama. */
  note?: string;
  kodeGalat?: string;
  onLanjut: () => void;
  onRetry?: () => void;
  aturOpen?: boolean;
  onAtur: () => void;
  /** Panel pilihan target (aplikasi penuh); di shell ketukan
   *  Atur mengantre dan panel terbuka begitu aplikasi siap. */
  aturPanel?: ReactNode;
}) {
  const corePct = data.coreTotal > 0
    ? Math.round((data.coreDone / data.coreTotal) * 100) : 0;
  const kicker = data.allDone
    ? "Jalur guru tuntas"
    : data.kindLabel
      ? `Langkah ini · ${data.kindLabel}${data.stepMinutes ? ` · ±${data.stepMinutes} menit` : ""}`
      : "Langkah ini";
  return (
    <div className="eq-home flex min-h-full flex-col gap-[clamp(4px,1dvh,10px)] py-2 [@media(max-height:610px)]:py-0 [@media(min-height:741px)]:gap-3 [@media(min-height:741px)]:py-3 md:justify-center">
      <section
        className="eq-home-hero eq-hero flex min-h-0 flex-1 flex-col p-4 text-white [@media(max-height:610px)]:p-3 md:max-h-[360px]"
        style={{ background: "var(--accent)", boxShadow: "0 6px 0 var(--accent-dark)" }}
        aria-label="Langkah belajar berikutnya"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate rounded-full bg-white/25 px-2.5 py-0.5 text-xs font-black uppercase tracking-wide">
            {data.coreTotal > 0 ? `${data.stageLabel} · jalur ${data.coreDone}/${data.coreTotal}` : data.stageLabel}
          </p>
          <span className="flex shrink-0 items-end gap-1" aria-hidden="true">
            <img
              src={QORI_IMG[data.costume] ?? qoriPenjelajah}
              width={44}
              height={44}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className={`char-tap shrink-0 select-none object-contain ${data.celebrate ? "anim-pop" : ""}`}
              style={{ width: 44, height: 44 }}
            />
            <img
              src={data.playerCharacter === "cewek" ? kamuCewekImg : kamuImg}
              width={36}
              height={36}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
              className="char-tap shrink-0 select-none object-contain"
              style={{ width: 36, height: 36 }}
            />
          </span>
        </div>
        <p className="eq-home-kicker mt-1 text-[13px] font-black uppercase tracking-wide opacity-90">
          {kicker}
        </p>
        {/* Judul + keterangan tidak dipotong clamp/ellipsis —
            teksnya membungkus penuh di HP dan desktop. */}
        <h2 className="eq-home-title mt-0.5 break-words font-display text-[24px] font-bold leading-tight [@media(max-height:610px)]:text-[21px]">{data.stepTitle}</h2>
        {data.stepDesc && (
          <p className="eq-home-desc break-words text-[15px] font-semibold leading-[1.25] opacity-95 [@media(max-height:610px)]:text-sm">
            {data.stepDesc}
          </p>
        )}
        <div className="mt-2.5 h-2 shrink-0 overflow-hidden rounded-full bg-white/35" role="progressbar" aria-valuenow={corePct} aria-valuemin={0} aria-valuemax={100} aria-label={`Jalur kursus ${data.coreDone} dari ${data.coreTotal} pelajaran`}>
          <div className="h-full rounded-full bg-white" style={{ width: `${data.coreTotal ? Math.max(2, (data.coreDone / data.coreTotal) * 100) : 0}%` }} />
        </div>
        {/* Ruang lentur di tengah hero: tombol selalu menempel di
            bawah hero, pas jempol, di HP pendek maupun tinggi. */}
        <div className="min-h-2 flex-1" aria-hidden="true" />
        {ctaMode === "gagal" ? (
          <button
            type="button"
            onClick={onRetry}
            aria-label="Coba lagi memuat, lalu langsung belajar"
            className="eq-home-cta btn3d mx-auto flex h-16 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-xl font-bold uppercase tracking-wide [@media(max-height:610px)]:h-14"
            style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
          >
            <RotateCcw size={24} /> Coba lagi
          </button>
        ) : (
          <button
            type="button"
            data-sound="primary"
            onClick={onLanjut}
            aria-label={ctaMode === "menyiapkan"
              ? "Menyiapkan pelajaranmu, sebentar lagi terbuka"
              : `${data.ctaLabel} belajar: ${data.kindLabel ? `${data.kindLabel}, ` : ""}${data.stepTitle}`}
            aria-busy={ctaMode === "menyiapkan"}
            className="eq-home-cta btn3d mx-auto flex h-16 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-2xl font-bold uppercase tracking-wide [@media(max-height:610px)]:h-14"
            style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
          >
            {ctaMode === "menyiapkan" ? (
              <>
                <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-[var(--accent)] border-t-transparent" aria-hidden="true" />
                Menyiapkan…
              </>
            ) : (
              <><Play size={24} fill="currentColor" /> {data.ctaLabel}</>
            )}
          </button>
        )}
        <p className="eq-home-caption mt-2 flex min-h-[34px] shrink-0 items-center justify-center text-center text-[13px] font-bold leading-snug opacity-90" role={note ? "status" : undefined}>
          {note ?? data.caption}
        </p>
        {ctaMode === "gagal" && kodeGalat && (
          <p className="mt-1 break-words text-center text-[12px] font-semibold opacity-80">
            Kode galat: {kodeGalat}
          </p>
        )}
      </section>

      {/* Streak + target menit: SATU baris yang selalu terlihat. Api
          menyala saat target tercapai; pilihan target baru terbuka
          kalau tombol Atur diketuk (juga ada di Profil > Pengaturan). */}
      <section className="eq-home-streak eq-card relative shrink-0 px-3 py-2 [@media(max-height:610px)]:py-1.5 [@media(min-height:741px)]:py-3" aria-label="Streak dan target belajar hari ini">
        <div className="flex items-center gap-2">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full [@media(min-height:741px)]:h-11 [@media(min-height:741px)]:w-11 ${data.apiMenyala ? "bg-[#fff1e0] text-[#ff9600]" : "bg-[var(--surface2)] text-[var(--locked-icon)]"}`}>
            <Flame size={24} fill={data.apiMenyala ? "currentColor" : "none"} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-2 font-display text-[13px] font-bold leading-tight tracking-tight [@media(min-height:741px)]:text-[15px] [@media(min-height:741px)]:tracking-normal">
              <span className="min-w-0">{data.streakText}</span>
              {data.targetText && <span className="shrink-0">· {data.targetText}</span>}
            </p>
            <div
              className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
              role="progressbar"
              aria-valuenow={data.menitPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Target hari ini ${data.menitPct} persen`}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${data.menitPct}%`, background: data.apiMenyala ? "#ff9600" : "var(--accent)" }}
              />
            </div>
            {data.targetNote && (
              <p className="mt-0.5 text-[12px] font-semibold leading-tight text-[var(--dim)]">
                {data.targetNote}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-expanded={aturOpen}
            aria-label="Atur target menit per hari"
            onClick={onAtur}
            className="shrink-0 rounded-full border-2 border-b-4 border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-display text-sm font-bold text-[var(--dim)]"
          >
            Atur
          </button>
        </div>
        {aturPanel}
      </section>

      {/* Aplikasi lain: promosi satu baris, tidak bersaing dengan
          tombol Lanjut. Teks membungkus penuh, tidak kepotong.
          Progresnya terpisah dan itu tertulis, bukan cuma di
          aria-label. Tampil sejak frame pertama di shell dan
          aplikasi penuh — dulu ubin ini menyusul sesudah idle
          di aplikasi penuh, ikut menggeser layout. */}
      <p className="shrink-0 text-center text-[12px] font-black uppercase tracking-wider text-[var(--dim)]">Aplikasi lain · progres terpisah</p>
      <div className="grid shrink-0 grid-cols-2 gap-2">
        <a
          href="https://belajar-public-speaking-id.vercel.app"
          target="_blank"
          rel="noreferrer"
          aria-label="Buka Belajar Public Speaking, aplikasi terpisah untuk latihan berani bicara di depan umum, bersama Bibo"
          className="eq-home-tile eq-tile flex min-h-[52px] items-center gap-2 bg-[var(--surface)] px-2.5 py-1.5 text-left"
          style={{ borderBottomColor: "#4338ca" }}
        >
          <img
            src={biboImg}
            width={32}
            height={32}
            alt="Bibo, maskot Belajar Public Speaking"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="char-tap shrink-0 select-none object-contain"
            style={{ width: 32, height: 32 }}
          />
          <span className="min-w-0">
            <span className="block break-words font-display text-[14px] font-bold leading-tight text-[var(--text)]">Public Speaking</span>
            <span className="block break-words text-[12px] font-bold leading-tight text-[#4338ca]">berani bicara bareng Bibo</span>
          </span>
        </a>
        <a
          href="https://belajar-psikologi.vercel.app"
          target="_blank"
          rel="noreferrer"
          aria-label="Buka Belajar Psikologi, aplikasi terpisah untuk kuliah psikologi dan stoik, belajar mengontrol emosi dan nafsu, bersama Saka si serigala"
          className="eq-home-tile eq-tile flex min-h-[52px] items-center gap-2 bg-[var(--surface)] px-2.5 py-1.5 text-left"
          style={{ borderBottomColor: "#6d28d9" }}
        >
          <img
            src={sakaImg}
            width={32}
            height={32}
            alt="Saka, serigala guru Belajar Psikologi"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="char-tap shrink-0 select-none object-contain"
            style={{ width: 32, height: 32 }}
          />
          <span className="min-w-0">
            <span className="block break-words font-display text-[14px] font-bold leading-tight text-[var(--text)]">Psikologi</span>
            <span className="block break-words text-[12px] font-bold leading-tight text-[#6d28d9]">kuliah psikologi bareng Saka</span>
          </span>
        </a>
      </div>
    </div>
  );
}

const BERANDA_AWAL: BerandaData = {
  streak: 0,
  xp: 0,
  stepTitle: "Belajar Bahasa Inggris",
  coreDone: 0,
  coreTotal: 0,
  stageLabel: "Langkah ini",
  kindLabel: "",
  stepDesc: "Satu langkah kecil hari ini, bareng Qori.",
  stepMinutes: 0,
  allDone: false,
  celebrate: false,
  ctaLabel: "Mulai",
  caption: "Satu langkah ini saja. Sisanya menunggu gilirannya.",
  streakText: "Api belum menyala",
  targetText: "",
  targetNote: "",
  menitPct: 0,
  apiMenyala: false,
  costume: "penjelajah",
  playerCharacter: "cowok",
  music: false,
};

/**
 * Beranda yang bisa dipakai sejak frame pertama: kepala status,
 * panel langkah berikutnya, tombol Lanjut besar, menu bawah.
 * Tidak pernah menunggu data/musik/font/service worker, dan
 * tampilannya persis Beranda aplikasi penuh (BerandaLayout).
 */
export function BerandaShell({
  snapshot, status, pendingLanjut, pendingTab, kodeGalat,
  onLanjut, onRetry, onTab, onAtur, onToggleMusic,
}: {
  snapshot: ShellSnapshot | null;
  status: ShellStatus;
  pendingLanjut: boolean;
  pendingTab: ShellTab;
  kodeGalat?: string;
  onLanjut: () => void;
  onRetry: () => void;
  onTab: (tab: ShellTab) => void;
  onAtur: () => void;
  onToggleMusic: () => void;
}) {
  const data: BerandaData = snapshot ?? BERANDA_AWAL;
  const [music, setMusic] = useState(data.music);
  const note = status === "gagal"
    ? "Gagal memuat. Progresmu aman — ketuk Coba lagi, sesudahnya langsung belajar."
    : pendingLanjut
      ? "Pelajaranmu sedang disiapkan, langsung terbuka begitu siap."
      : pendingTab !== "home"
        ? "Layarnya sedang disiapkan, langsung terbuka begitu siap."
        : status === "lambat"
          ? "Koneksi lambat, tapi Beranda sudah terbuka. Ketuk Lanjut, pelajarannya menyusul."
          : undefined;
  return (
    <div className="eq-satu-layar flex flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]" data-shell="beranda">
      <StatusHeader
        streak={data.streak}
        xp={data.xp}
        apiMenyala={data.apiMenyala}
        music={music}
        onToggleMusic={() => { setMusic((v) => !v); onToggleMusic(); }}
      />
      <main className="eq-home-wrap mx-auto min-h-0 w-full max-w-xl flex-1 overflow-y-auto overscroll-contain px-4 md:max-w-[680px] lg:max-w-[840px]">
        <BerandaLayout
          data={data}
          ctaMode={status === "gagal" ? "gagal" : pendingLanjut ? "menyiapkan" : "siap"}
          note={note}
          kodeGalat={kodeGalat}
          onLanjut={onLanjut}
          onRetry={onRetry}
          onAtur={onAtur}
        />
      </main>
      <BottomNav active={pendingTab} onTab={onTab} />
    </div>
  );
}

type AppComponent = ComponentType<{
  autoLanjut?: boolean;
  initialTab?: ShellTab;
  autoAtur?: boolean;
  autoMusicToggle?: boolean;
}>;

/**
 * Pintu masuk aplikasi: shell tampil pada frame pertama, modul
 * aplikasi penuh (kurikulum, soal, studio) dimuat sesudahnya di
 * latar. Ketukan Lanjut/tab sebelum siap diantrekan dan
 * dijalankan persis begitu aplikasi penuh terbuka — tidak ada
 * splash yang mengunci layar, dan kegagalan muat punya tombol
 * coba lagi yang langsung belajar, bukan jalan buntu.
 */
export function AppShell() {
  const [snapshot] = useState<ShellSnapshot | null>(() => readShellSnapshot());
  const [AppComp, setAppComp] = useState<AppComponent | null>(null);
  const [status, setStatus] = useState<ShellStatus>("memuat");
  const [pendingLanjut, setPendingLanjut] = useState(false);
  const [pendingTab, setPendingTab] = useState<ShellTab>("home");
  const [pendingAtur, setPendingAtur] = useState(false);
  const [pendingMusicToggle, setPendingMusicToggle] = useState(false);
  const [kodeGalat, setKodeGalat] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [diminta, setDiminta] = useState(false);
  const gagalRef = useRef(0);
  const mulaiRef = useRef(false);

  useEffect(() => {
    if (snapshot) document.documentElement.dataset.theme = snapshot.theme;
  }, [snapshot]);

  // r93 akar lag Beranda di HP asli pengguna: preload idle
  // mem-parse chunk aplikasi penuh ±1 MB di tengah Beranda
  // (Realme C35 terbaca "lega" oleh batas lama), layar membeku
  // lalu tampilan berubah — persis keluhan "jelek, berubah
  // jadi yang awal, masih ngeleg". Sekarang HP lemah (termasuk
  // RAM 4 GB) TIDAK preload: Beranda shell yang tampil sudah
  // Beranda asli dan tetap mulus; chunk dimuat saat niat nyata
  // (ketuk Lanjut/tab/Atur/Musik) dengan tombol Menyiapkan di
  // layout yang sama. Hemat data/2G sama. Perangkat lega tetap
  // preload idle 2 detik, kunjungan pertama 600ms sesudah
  // paint (sambutan pengguna baru butuh aplikasi penuh).
  useEffect(() => {
    if (diminta) return undefined;
    if (snapshot && perangkatLemah()) return undefined;
    const tunda = !snapshot ? 600 : 2000;
    const t = setTimeout(() => {
      if (document.visibilityState === "visible") setDiminta(true);
    }, tunda);
    return () => clearTimeout(t);
  }, [diminta, snapshot]);

  useEffect(() => {
    if (!diminta || mulaiRef.current) return undefined;
    mulaiRef.current = true;
    let hidup = true;
    const lambat = setTimeout(() => {
      if (hidup) setStatus((s) => (s === "memuat" ? "lambat" : s));
    }, 10000);
    import("./App")
      .then((m) => {
        if (!hidup) return;
        clearTimeout(lambat);
        setAppComp(() => m.App as AppComponent);
      })
      .catch(async (err: unknown) => {
        if (!hidup) return;
        clearTimeout(lambat);
        gagalRef.current += 1;
        const kode = kodeGalatShell(err);
        setKodeGalat(kode);
        try {
          localStorage.setItem("eq-last-error", JSON.stringify({
            kode, at: new Date().toISOString(), version: "shell",
          }));
        } catch { /* abaikan */ }
        // Chunk tercampur cache lama: bersihkan Cache Storage
        // lalu muat ulang SEKALI (terjaga sesi). Progres aman.
        let sudahReload = false;
        try {
          sudahReload = Boolean(sessionStorage.getItem("eq-shell-cache-reload"));
          if (!sudahReload) sessionStorage.setItem("eq-shell-cache-reload", "1");
        } catch { /* lanjut ke status gagal */ }
        if (!sudahReload) {
          await bersihkanCacheChunk();
          window.location.reload();
          return;
        }
        mulaiRef.current = false;
        setStatus("gagal");
      });
    return () => {
      hidup = false;
      clearTimeout(lambat);
    };
  }, [diminta, attempt]);

  if (AppComp) {
    return (
      <AppComp
        autoLanjut={pendingLanjut}
        initialTab={pendingTab}
        autoAtur={pendingAtur}
        autoMusicToggle={pendingMusicToggle}
      />
    );
  }
  return (
    <BerandaShell
      snapshot={snapshot}
      status={status}
      pendingLanjut={pendingLanjut}
      pendingTab={pendingTab}
      kodeGalat={kodeGalat}
      onLanjut={() => { setPendingLanjut(true); setDiminta(true); }}
      onRetry={() => {
        if (gagalRef.current >= 2) {
          void bersihkanCacheChunk().then(() => window.location.reload());
          return;
        }
        mulaiRef.current = false;
        setStatus("memuat");
        setKodeGalat("");
        setPendingLanjut(true);
        setDiminta(true);
        setAttempt((a) => a + 1);
      }}
      onTab={(tab) => { setPendingTab(tab); if (tab !== "home") setDiminta(true); }}
      onAtur={() => { setPendingAtur(true); setDiminta(true); }}
      onToggleMusic={() => { setPendingMusicToggle((v) => !v); setDiminta(true); }}
    />
  );
}
