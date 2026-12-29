// r95: berkas ini HANYA komponen tampilan Beranda (kepala status,
// menu bawah, BerandaLayout). Gerbang shell r88-r94 (snapshot,
// antrean ketukan, preload/deteksi HP lemah, cache-bust) DICABUT:
// di HP asli pengguna ia membuat tampilan berubah sesudah load,
// ketukan pertama membeku, dan angka basi — "niat bikin ringan
// malah bikin rusak". Aplikasi kini langsung dirender main.tsx,
// satu tampilan sejak frame pertama seperti versi awal.
import type { ReactNode } from "react";
import {
  BookOpen, Dumbbell, Flame, Home, Music, Play, Presentation, User,
} from "lucide-react";
import {
  qoriPenjelajahImg as qoriPenjelajah, qoriPelajarImg as qoriPelajar,
  qoriMahkotaImg as qoriMahkota, qoriKokiImg as qoriKoki,
  qoriAstronotImg as qoriAstronot, kamuImg, kamuCewekImg, biboImg, sakaImg,
} from "./characters-data";

export type ShellTab = "home" | "learn" | "practice" | "speaking" | "profile";

/** Seluruh isi Beranda yang tampil, dihitung aplikasi dari
 *  progres asli (berandaData di App.tsx). */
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
 * r95 perbaikan screenshot HP asli: hero TIDAK lagi flex-1.
 * Hero lentur + spacer tengah membuat tengah hijau kosong
 * raksasa di HP tinggi, LANJUT jauh di bawah, kartu streak/
 * aplikasi lain kepotong dan menu bawah hilang. Kini hero
 * tinggi alami mengikuti isi, LANJUT menempel di bawah
 * keterangan, lalu streak + aplikasi lain mengalir rapat
 * sesudahnya — semua muat satu layar, menu bawah terlihat.
 */
export function BerandaLayout({
  data, menyiapkan = false, onLanjut, aturOpen = false, onAtur, aturPanel,
}: {
  data: BerandaData;
  /** Progres masih dimuat: tombol yang sama, ketukan diantrekan. */
  menyiapkan?: boolean;
  onLanjut: () => void;
  aturOpen?: boolean;
  onAtur: () => void;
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
    <div className="eq-home flex w-full flex-col gap-2.5 py-2 [@media(max-height:610px)]:gap-1.5 [@media(max-height:610px)]:py-1">
      <section
        className="eq-home-hero eq-hero flex shrink-0 flex-col p-4 text-white [@media(max-height:610px)]:p-3"
        style={{ background: "var(--accent)", boxShadow: "0 6px 0 var(--accent-dark)" }}
        aria-label="Langkah belajar berikutnya"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 break-words rounded-2xl bg-white/25 px-2.5 py-0.5 text-xs font-black uppercase leading-snug tracking-wide">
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
          <div className="h-full rounded-full bg-white" style={{ width: `${data.coreDone > 0 && data.coreTotal ? Math.max(2, (data.coreDone / data.coreTotal) * 100) : 0}%` }} />
        </div>
        {/* Jarak tetap kecil: LANJUT menempel isi hero, bukan
            melayang jauh di bawah ruang kosong. */}
        <div className="h-3 shrink-0" aria-hidden="true" />
        <button
            type="button"
            data-sound="primary"
            onClick={onLanjut}
            aria-label={menyiapkan
              ? "Menyiapkan pelajaranmu, sebentar lagi terbuka"
              : `${data.ctaLabel} belajar: ${data.kindLabel ? `${data.kindLabel}, ` : ""}${data.stepTitle}`}
            aria-busy={menyiapkan}
            className="eq-home-cta btn3d mx-auto flex h-16 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-2xl font-bold uppercase tracking-wide [@media(max-height:610px)]:h-14"
            style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
          >
            {menyiapkan ? (
              <>
                <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-[var(--accent)] border-t-transparent" aria-hidden="true" />
                Menyiapkan…
              </>
            ) : (
              <><Play size={24} fill="currentColor" /> {data.ctaLabel}</>
            )}
          </button>
        <p className="eq-home-caption mt-2 shrink-0 text-center text-[13px] font-bold leading-snug opacity-90">
          {data.caption}
        </p>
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

