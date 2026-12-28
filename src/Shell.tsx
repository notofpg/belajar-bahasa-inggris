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
import { useEffect, useRef, useState, type ComponentType } from "react";
import {
  BookOpen, Dumbbell, Flame, Home, Play, Presentation, RotateCcw, User,
} from "lucide-react";

export type ShellTab = "home" | "learn" | "practice" | "speaking" | "profile";

export type ShellSnapshot = {
  streak: number;
  xp: number;
  stepTitle: string;
  coreDone: number;
  coreTotal: number;
  theme: "system" | "light" | "dark";
};

const SNAPSHOT_KEY = "eq-shell-v1";

export function readShellSnapshot(): ShellSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ShellSnapshot>;
    if (typeof parsed.stepTitle !== "string" || !parsed.stepTitle) return null;
    return {
      streak: Number(parsed.streak) || 0,
      xp: Number(parsed.xp) || 0,
      stepTitle: parsed.stepTitle,
      coreDone: Number(parsed.coreDone) || 0,
      coreTotal: Number(parsed.coreTotal) || 0,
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
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 3) return true;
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

/**
 * Beranda yang bisa dipakai sejak frame pertama: kepala status,
 * panel langkah berikutnya, tombol Lanjut besar, menu bawah.
 * Tidak pernah menunggu data/musik/font/service worker.
 */
export function BerandaShell({
  snapshot, status, pendingLanjut, pendingTab, kodeGalat, onLanjut, onRetry, onTab,
}: {
  snapshot: ShellSnapshot | null;
  status: ShellStatus;
  pendingLanjut: boolean;
  pendingTab: ShellTab;
  kodeGalat?: string;
  onLanjut: () => void;
  onRetry: () => void;
  onTab: (tab: ShellTab) => void;
}) {
  const title = snapshot?.stepTitle ?? "Belajar Bahasa Inggris";
  const corePct = snapshot && snapshot.coreTotal > 0
    ? Math.round((snapshot.coreDone / snapshot.coreTotal) * 100) : 0;
  return (
    <div className="eq-satu-layar flex flex-col overflow-hidden bg-[var(--bg)] text-[var(--text)]" data-shell="beranda">
      <header className="shrink-0 border-b-2 border-[var(--border)] bg-[var(--bg)]">
        <div className="pt-safe">
          <div className="mx-auto flex w-full max-w-xl items-center gap-1.5 px-3 py-1.5 md:max-w-[680px] lg:max-w-[840px]">
            <span className="flex items-center gap-1 rounded-full bg-[#fff1e0] px-2 py-0.5 font-display text-[15px] font-bold text-[#e08600]">
              <Flame size={19} />{snapshot?.streak ?? 0}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[var(--info-bg)] px-2 py-0.5 font-display text-[15px] font-bold text-[var(--blue-dark)]">
              {snapshot?.xp ?? 0}<span className="text-xs font-black">XP total</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col gap-3 overflow-y-auto px-4 py-3 md:max-w-[680px] lg:max-w-[840px]">
        <section
          className="eq-hero shrink-0 p-4 text-white"
          style={{ background: "var(--accent)", boxShadow: "0 6px 0 var(--accent-dark)" }}
          aria-label="Langkah belajar berikutnya"
        >
          <p className="text-[13px] font-black uppercase tracking-wide opacity-90">
            {snapshot
              ? `Langkah ini · jalur ${snapshot.coreDone}/${snapshot.coreTotal}`
              : "Langkah ini"}
          </p>
          <h2 className="mt-0.5 break-words font-display text-[24px] font-bold leading-tight">
            {title}
          </h2>
          <div
            className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/35"
            role="progressbar"
            aria-valuenow={corePct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={snapshot
              ? `Jalur kursus ${snapshot.coreDone} dari ${snapshot.coreTotal} pelajaran`
              : "Jalur kursus"}
          >
            <div className="h-full rounded-full bg-white" style={{ width: `${Math.max(2, corePct)}%` }} />
          </div>
          {status === "gagal" ? (
            <button
              type="button"
              onClick={onRetry}
              aria-label="Coba lagi memuat, lalu langsung belajar"
              className="btn3d mx-auto mt-3 flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-xl font-bold uppercase tracking-wide"
              style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
            >
              <RotateCcw size={24} /> Coba lagi
            </button>
          ) : (
            <button
              type="button"
              onClick={onLanjut}
              aria-label={pendingLanjut
                ? "Menyiapkan pelajaranmu, sebentar lagi terbuka"
                : `Lanjut belajar: ${title}`}
              aria-busy={pendingLanjut}
              className="btn3d mx-auto mt-3 flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 font-display text-2xl font-bold uppercase tracking-wide"
              style={{ color: "var(--accent-dark)", "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
            >
              {pendingLanjut ? (
                <>
                  <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-[var(--accent)] border-t-transparent" aria-hidden="true" />
                  Menyiapkan…
                </>
              ) : (
                <><Play size={24} fill="currentColor" /> Lanjut</>
              )}
            </button>
          )}
          <p className="mt-2 text-center text-[13px] font-bold opacity-90" role="status">
            {status === "gagal"
              ? "Gagal memuat. Progresmu aman — ketuk Coba lagi, sesudahnya langsung belajar."
              : pendingLanjut
                ? "Pelajaranmu sedang disiapkan, langsung terbuka begitu siap."
                : pendingTab !== "home"
                  ? "Layarnya sedang disiapkan, langsung terbuka begitu siap."
                  : status === "lambat"
                    ? "Koneksi lambat, tapi Beranda sudah terbuka. Ketuk Lanjut, pelajarannya menyusul."
                    : "Satu langkah ini saja. Sisanya menunggu gilirannya."}
          </p>
          {status === "gagal" && kodeGalat && (
            <p className="mt-1 break-words text-center text-[12px] font-semibold opacity-80">
              Kode galat: {kodeGalat}
            </p>
          )}
          {status === "lambat" && !pendingLanjut && (
            <button
              type="button"
              onClick={onRetry}
              className="mx-auto mt-2 flex h-11 items-center justify-center rounded-2xl bg-white/25 px-4 font-display text-[15px] font-bold text-white"
            >
              Muat ulang pemuatan
            </button>
          )}
        </section>

        {/* r92: Beranda shell mengisi layar (screenshot 23:33:
            kartu hijau melayang di tengah ruang kosong raksasa).
            Kartu streak/jalur dari snapshot + ubin menu nyata
            yang mengantre tab — semua ringan, tanpa chunk penuh. */}
        <section
          className="eq-card flex shrink-0 items-center gap-3 px-3 py-2.5"
          aria-label="Streak dan jalur kursusmu"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff1e0] text-[#ff9600]">
            <Flame size={24} fill="currentColor" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold leading-tight">
              Streak {snapshot?.streak ?? 0} hari
              {snapshot ? ` · jalur ${snapshot.coreDone}/${snapshot.coreTotal}` : ""}
            </p>
            <div
              className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]"
              role="progressbar"
              aria-valuenow={corePct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={snapshot
                ? `Jalur kursus ${snapshot.coreDone} dari ${snapshot.coreTotal} pelajaran`
                : "Jalur kursus"}
            >
              <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.max(2, corePct)}%` }} />
            </div>
          </div>
          <span className="shrink-0 font-display text-[15px] font-black text-[var(--accent-dark)]">
            {corePct}%
          </span>
        </section>

        <div className="grid shrink-0 grid-cols-2 gap-2.5">
          {([
            { id: "learn" as ShellTab, label: "Belajar", desc: "Peta Kursus", icon: BookOpen, bg: "var(--good-bg)", fg: "var(--good-text)" },
            { id: "practice" as ShellTab, label: "Latihan", desc: "Soal & studio", icon: Dumbbell, bg: "var(--info-bg)", fg: "var(--info-text)" },
            { id: "speaking" as ShellTab, label: "Bicara", desc: "Ngomong", icon: Presentation, bg: "#f3e8ff", fg: "#7c3aed" },
            { id: "profile" as ShellTab, label: "Profil", desc: "Progres & atur", icon: User, bg: "#fff3c4", fg: "#7a5b00" },
          ]).map((ubin) => {
            const UbinIcon = ubin.icon;
            return (
              <button
                key={ubin.id}
                type="button"
                onClick={() => onTab(ubin.id)}
                aria-label={`Buka ${ubin.label}: ${ubin.desc}`}
                className="eq-row flex min-h-[64px] items-center gap-2.5 px-3 py-2 text-left"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                  style={{ background: ubin.bg, color: ubin.fg }}
                >
                  <UbinIcon size={24} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[16px] font-bold leading-tight">{ubin.label}</span>
                  <span className="block truncate text-[12.5px] font-semibold text-[var(--dim)]">{ubin.desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </main>

      <nav className="z-30 shrink-0 border-t-2 border-[var(--border)] bg-[var(--surface)]" aria-label="Menu utama">
        <div className="eq-flow-bottom-pad">
          <div className="mx-auto grid w-full max-w-xl grid-cols-5">
            {NAV.map((item) => {
              const active = pendingTab === item.id;
              const NavIcon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onTab(item.id)}
                  className={`flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 font-display text-[11px] font-bold leading-none ${
                    active ? "text-[var(--accent-dark)]" : "text-[var(--dim)]"}`}
                >
                  <span className={`flex h-8 w-12 items-center justify-center rounded-2xl border-2 ${active ? "border-[var(--accent)] bg-[var(--good-bg)]" : "border-transparent"}`}>
                    <NavIcon size={24} strokeWidth={active ? 2.6 : 2.2} />
                  </span>
                  <span className="max-w-full whitespace-nowrap text-[10px]">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

type AppComponent = ComponentType<{ autoLanjut?: boolean; initialTab?: ShellTab }>;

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
  const [kodeGalat, setKodeGalat] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [diminta, setDiminta] = useState(false);
  const gagalRef = useRef(0);
  const mulaiRef = useRef(false);

  useEffect(() => {
    if (snapshot) document.documentElement.dataset.theme = snapshot.theme;
  }, [snapshot]);

  // r92 (screenshot Beranda 23:33 masih ngeleg): HP lemah dulu
  // menunggu ketukan, jadi parse chunk aplikasi penuh menumpuk
  // persis saat ketukan Lanjut — terasa lag. Sekarang HP lemah
  // (bukan hemat data/2G) preload saat idle 5 detik sesudah
  // Beranda tampil dan tab terlihat; hemat data tetap menunggu
  // ketukan nyata. Perangkat lega 2 detik, kunjungan pertama
  // 600ms sesudah paint.
  useEffect(() => {
    if (diminta) return undefined;
    if (snapshot && hematData()) return undefined;
    const tunda = !snapshot ? 600 : perangkatLemah() ? 5000 : 2000;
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
    return <AppComp autoLanjut={pendingLanjut} initialTab={pendingTab} />;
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
    />
  );
}
