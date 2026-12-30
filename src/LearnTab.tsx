// r90 P0 HP lemah + peta jelek di HP asli: tab Belajar (Peta
// Kursus + Perpustakaan) chunk lazy tersendiri. Beranda tidak
// lagi membayar parse 1.200 baris peta/perpustakaan; mengetuk
// Belajar memuat chunk ini saja, dengan daftar langkah ringan
// sebagai fallback selama chunk tiba (App.tsx).
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp, BookOpen, Check, ChevronDown, Crown, Flag, GraduationCap, HelpCircle,
  Lock, MapPin, Mic, MonitorPlay, PenLine, Play, Repeat, RotateCcw, Search,
  Sparkles, Star, X,
} from "lucide-react";
import {
  ALL_LESSONS, UNITS, checkpointLabel, type FlatLesson, type TeacherCheckpoint,
} from "./curriculum";
import {
  coreProgress, coursePosition, courseSequence, currentCourseNodeId, isUnlocked,
  nextLesson, pendingStageExam, stageExamPassed,
  type CourseNode, type GameState, type TeacherStep,
} from "./game";
import { Mascot, PlayerAvatar } from "./Mascot";
import { BANK_TOTAL } from "./wordbank";

// ============================ PETA KURSUS (r49, dirapikan r50) ============================
// Kursus profesional satu urutan, dari tahu satu-dua kata sampai
// translator. Daftar ini courseSequence() — urutan yang sama persis
// dengan tombol Lanjut di Beranda, jadi posisinya tidak bisa beda:
// node "Kamu di sini" adalah langkah Beranda sekarang, sebelumnya
// selesai/terbuka, sesudahnya terkunci sampai gilirannya. Peta 357
// pelajaran lama tetap ada sebagai Perpustakaan opsional.
//
// r49 (pilihan eksplisit pengguna 23 Des 2026): peta DARI BAWAH KE
// ATAS naik tingkatan, seperti naik gunung — Titik mulai dan Tahap 1
// di paling bawah, Tahap 2-5 makin ke atas, Puncak Tahap 6 Translator
// di paling atas. Yang sudah selesai ada di bawah pengguna, tujuan di
// atasnya. Semua node tetap dirender (tidak ada placeholder garis
// kosong seperti bug r46). r65: content-visibility dilepas dari
// simpul peta dan kartu Perpustakaan — uji ulang r64 dua kali
// melihat peta Belajar kosong sesudah scroll otomatis ke posisi
// pengguna, menghalangi simpul Sekolah dan video. Simpul sekarang
// selalu tergambar dan bisa diketuk; layar mendarat di node
// "Kamu di sini" dengan tombol Lanjut melayang berlabel langkahnya.

const COURSE_STAGES: { stage: string; desc: string; color: string; dark: string }[] = [
  { stage: "Tahap 1 · Berani bicara", desc: "Nama, kabar, makan, keluarga.", color: "#58cc02", dark: "#46a302" },
  { stage: "Tahap 2 · Cerita & rencana", desc: "Kemarin, besok, bisa, harus, kota.", color: "#1cb0f6", dark: "#1899d6" },
  { stage: "Tahap 3 · Ngobrol sungguhan", desc: "Pernah/sudah, pendapat, cerita utuh.", color: "#a560d8", dark: "#8b46c7" },
  { stage: "Tahap 4 · Lancar & tepat", desc: "Pengandaian, kerja, presentasi.", color: "#ff9600", dark: "#e08600" },
  { stage: "Tahap 5 · Master", desc: "Diskusi, idiom, argumen halus.", color: "#ff4b8a", dark: "#d63a6e" },
];

// r92 peta rapi (screenshot HP asli 23:35 r91 berantakan):
// simpul 54px (saat ini 62px), baris TETAP 112/124/136px —
// cukup untuk simpul + label 2 baris + label KAMU DI SINI
// TANPA tumpah ke simpul berikutnya (r91: baris 96px, isi
// 116-158px, label/pill menimpa simpul di bawahnya). Offset
// berkelok maks 54px supaya label 140px tidak kepotong tepi.
// Geometri tetap supaya posisi scroll dipetakan pasti.
const MAP_OFFSETS = [0, 34, 54, 34, 0, -34, -54, -34] as const;
const MAP_ROW = 96;
const MAP_ROW_EXAM = 120;
const MAP_ROW_CURRENT = 124;
const MAP_GATE = 92;
const MAP_SUMMIT = 142;
const MAP_START = 76;
function mapOffset(at: number): number {
  return MAP_OFFSETS[((at % 8) + 8) % 8] ?? 0;
}
function mapRowHeight(node: CourseNode, isCurrent: boolean): number {
  if (isCurrent) return MAP_ROW_CURRENT;
  return node.kind === "checkpoint" && node.checkpoint.kind === "evaluasi"
    ? MAP_ROW_EXAM : MAP_ROW;
}
function mapNodeCenterY(node: CourseNode, isCurrent: boolean): number {
  // Padding atas tombol (label KAMU DI SINI / UJIAN TAHAP) + setengah simpul.
  if (isCurrent) return 28 + 31;
  return node.kind === "checkpoint" && node.checkpoint.kind === "evaluasi"
    ? 24 + 28 : 4 + 27;
}
function mapNodeRadius(node: CourseNode, isCurrent: boolean): number {
  if (isCurrent) return 31;
  return node.kind === "checkpoint" && node.checkpoint.kind === "evaluasi" ? 28 : 27;
}

// r93 akar lag menu Belajar saat digeser: jendela virtualisasi
// berpindah tiap ±3 simpul, dan dulu SELURUH simpul terlihat
// (±29 tombol+ikon+label+jalur) dirender ulang tiap perpindahan
// jendela di HP lemah. Simpul sekarang memo: simpul yang sudah
// tampil tidak dirender ulang, hanya yang masuk/keluar jendela
// yang dipasang/dilepas. Props-nya primitif + handler stabil.
type SimpulPetaProps = {
  node: CourseNode;
  title: string;
  isCurrent: boolean;
  ujianTahap: boolean;
  done: boolean;
  locked: boolean;
  sesudahSisipan: boolean;
  bonus: boolean;
  geser: number;
  rowHeight: number;
  centerY: number;
  nodeBg: string;
  nodeFg: string;
  nodeShadow: string;
  Icon: typeof Star;
  jalur: { left: string; top: number; width: number; rotate: number; color: string } | null;
  // r101: tunggul jalur turun ke gerbang tahap di bawah simpul
  // pertama tahap (jalur tidak putus di gerbang).
  jalurBawah: { left: string; top: number; height: number; color: string } | null;
  refSimpul?: (el: HTMLDivElement | null) => void;
  onTap: (node: CourseNode, locked: boolean, title: string) => void;
};
const SimpulPeta = memo(function SimpulPeta({
  node, title, isCurrent, ujianTahap, done, locked, sesudahSisipan,
  bonus, geser, rowHeight, centerY, nodeBg, nodeFg, nodeShadow,
  Icon, jalur, jalurBawah, refSimpul, onTap,
}: SimpulPetaProps) {
  return (
    <div
      ref={refSimpul}
      data-course-node={node.id}
      data-current={isCurrent ? "true" : undefined}
      className="relative flex items-start justify-center"
      style={{ height: rowHeight }}
    >
      {jalur && (
        <span
          aria-hidden="true"
          data-map-trail="true"
          className="eq-map-trail"
          style={{
            left: jalur.left,
            top: jalur.top,
            width: jalur.width,
            transform: `rotate(${jalur.rotate}deg)`,
            "--map-trail": jalur.color,
          } as React.CSSProperties}
        />
      )}
      {jalurBawah && (
        <span
          aria-hidden="true"
          data-map-trail-gate="true"
          className="eq-map-trail"
          style={{
            left: jalurBawah.left,
            top: jalurBawah.top,
            width: jalurBawah.height,
            transform: "rotate(90deg)",
            "--map-trail": jalurBawah.color,
          } as React.CSSProperties}
        />
      )}
      {isCurrent && (
        <span
          aria-hidden="true"
          className="absolute z-10 flex items-end gap-0.5"
          style={{
            top: centerY - 22,
            ...(geser <= 0
              ? { left: `calc(50% + ${geser + 42}px)` }
              : { right: `calc(50% - ${geser}px + 42px)` }),
          } as React.CSSProperties}
        >
          <Mascot size={42} mood="encourage" priority />
          <PlayerAvatar size={30} priority />
        </span>
      )}
      <button
        type="button"
        aria-label={isCurrent
          ? `Kamu di sini: ${title}. Ketuk untuk membuka ${title}.`
          : locked
            ? `${title}, masih terkunci di atas. Selesaikan langkah di bawahnya dulu.`
            : done
              ? `${title}, sudah selesai. Ketuk untuk mengulang.`
              : sesudahSisipan
                ? `${title}, pelajaran berikutnya sesudah sisipan yang sedang kamu kerjakan. Ketuk untuk membuka.`
                : `${title}, sudah terbuka. Ketuk untuk membuka.`}
        onClick={() => onTap(node, locked, title)}
        className={`relative z-[5] flex w-[140px] flex-col items-center gap-1 ${isCurrent ? "pt-[28px]" : ujianTahap ? "pt-[24px]" : "pt-1"}`}
        style={{ transform: `translateX(${geser}px)` }}
      >
        {isCurrent ? (
          <span className="absolute top-0 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#ff9600] px-3 py-1 font-display text-[11px] font-bold uppercase tracking-wide text-white">
            Kamu di sini
          </span>
        ) : ujianTahap ? (
          <span className="absolute top-0 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 font-display text-[10px] font-black uppercase tracking-wide text-white" style={{ background: locked ? "var(--locked-icon)" : "#7c3aed" }}>
            Ujian tahap
          </span>
        ) : null}
        <span
          className={`node3d relative z-[5] flex shrink-0 items-center justify-center rounded-full ${
            isCurrent ? "anim-pulse-ring h-[62px] w-[62px]" : ujianTahap ? "h-[56px] w-[56px]" : "h-[54px] w-[54px]"}`}
          style={{
            background: nodeBg,
            color: nodeFg,
            border: sesudahSisipan
              ? "3px solid var(--border)"
              : !locked && !done && !isCurrent && !ujianTahap && !bonus
                ? "3px solid var(--accent)" : undefined,
            "--node-shadow": nodeShadow,
          } as React.CSSProperties}
        >
          <Icon
            size={isCurrent ? 28 : 24}
            strokeWidth={2.6}
            fill={Icon === Star ? "currentColor" : "none"}
          />
        </span>
        <span className={`w-full line-clamp-2 rounded-lg bg-[var(--bg)] px-1.5 py-0.5 text-center text-[12px] font-bold leading-[1.15] ${
          isCurrent ? "text-[#e08600]"
          : locked ? "text-[var(--dim)]" : "text-[var(--text)]"}`}>
          {title}
        </span>
        {/* r92: pill status dihapus — warna + ikon +
            legenda sudah bercerita; pill membuat isi
            baris tumpah menimpa simpul berikutnya. */}
      </button>
    </div>
  );
});

function CourseScreen({
  state, step, onOpenLesson, onLocked, onTeacherStep, onCheckpoint, onReview,
  onOpenTranslator, onOpenLibrary,
}: {
  state: GameState;
  step: TeacherStep;
  onOpenLesson: (l: FlatLesson) => void;
  onLocked: (message?: string) => void;
  onTeacherStep: () => void;
  onCheckpoint: (cp: TeacherCheckpoint, lesson: FlatLesson) => void;
  /** r55: Ingat lagi dulu simpul/tombol tersendiri berlabel jujur. */
  onReview: () => void;
  onOpenTranslator: () => void;
  onOpenLibrary: () => void;
}) {
  // r89 HP lemah: geser peta me-render ulang layar ini tiap
  // jendela berpindah; posisi/simpul saat ini/progres tidak
  // boleh dihitung ulang dari nol tiap render geser.
  const pos = useMemo(() => coursePosition(state), [state]);
  const sequence = useMemo(() => courseSequence(), []);
  const currentId = useMemo(
    () => currentCourseNodeId(state, step), [state, step]);
  const currentAt = useMemo(
    () => sequence.findIndex((n) => n.id === currentId),
    [sequence, currentId]);
  const currentRef = useRef<HTMLDivElement>(null);
  const mapScrollRef = useRef<HTMLDivElement>(null);
  // r86 P0 HP lemah (pengguna: "ngeleg banget, halaman Belajar
  // ga bisa di buka"): 455 simpul dulu dirender utuh sekaligus
  // (tombol+ikon+label, ribuan DOM, ±47 ribu px) sehingga tab
  // Belajar membeku di HP kelas bawah. Sekarang hanya jendela
  // simpul di sekitar posisi gulir yang dirender utuh; simpul
  // jauh diruntuhkan jadi SATU spacer per rentang setinggi
  // persis sama. r91: jendela ±14 (overscan ±1.300px, fling
  // cepat tidak menabrak ruang kosong) dan spacer digambar
  // simpul hantu berkelok lewat latar CSS, bukan kosong —
  // ruang kosong itulah yang terasa "ngeleg kadang" di r90.
  const JENDELA_PETA = 11;
  const [pusatPeta, setPusatPeta] = useState(currentAt >= 0 ? currentAt : 0);
  const pusatPetaRef = useRef(pusatPeta);
  const geserRafRef = useRef(0);
  // r91: pusat simpul dari geometri tetap (layoutPeta di bawah),
  // bukan fraksi scrollHeight yang meleset karena Puncak/gerbang/
  // Titik mulai ikut terhitung. Pencarian biner atas pusat simpul:
  // tanpa membaca scrollHeight (layout) tiap frame geser.
  const layoutPetaRef = useRef<number[]>([]);
  const onMapScroll = () => {
    if (geserRafRef.current) return;
    geserRafRef.current = requestAnimationFrame(() => {
      geserRafRef.current = 0;
      const wadah = mapScrollRef.current;
      const pusat = layoutPetaRef.current;
      if (!wadah || pusat.length === 0) return;
      // Tengah area yang benar-benar terlihat (di atas bar Lanjut).
      const y = wadah.scrollTop + Math.max(0, (wadah.clientHeight - 64) / 2);
      let lo = 0;
      let hi = pusat.length - 1;
      // pusat[] menurun terhadap indeks urutan (visual bawah-ke-atas):
      // cari indeks dengan pusat terdekat ke y.
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((pusat[mid] ?? 0) > y) lo = mid + 1;
        else hi = mid;
      }
      const at = lo;
      if (Math.abs(at - pusatPetaRef.current) > 3) {
        pusatPetaRef.current = at;
        setPusatPeta(at);
      }
    });
  };
  const progress = useMemo(() => coreProgress(state), [state]);
  // r90 keluhan HP asli ("jelek, mana tanda seperti Duolingo"):
  // legenda 6 chip + kotak bicara Qori raksasa menelan viewport
  // sampai jalur berkelok tidak terlihat. Sekarang kepala peta
  // ringkas, legenda di balik tombol bantuan, Qori kecil satu
  // baris — simpul berkelok + "Kamu di sini" langsung terlihat.
  const [legendaOpen, setLegendaOpen] = useState(false);
  const pendingExam = useMemo(() => pendingStageExam(state), [state]);
  // r93: handler ketuk simpul stabil (useCallback) supaya
  // SimpulPeta memo benar-benar melewati render ulang saat
  // jendela peta berpindah karena geseran.
  const refSimpulSaatIni = useCallback((el: HTMLDivElement | null) => {
    currentRef.current = el;
  }, []);
  const tapSimpul = useCallback((node: CourseNode, locked: boolean, title: string) => {
    // r55: simpul membuka isinya sendiri (simpul Dengar membuka
    // dengar), bukan antrean ulangan yang kebetulan jatuh tempo.
    if (locked) {
      const pending = pendingExam;
      onLocked(pending && node.coreIndex >= pos.coreIndex
        ? `"${title}" masih terkunci: lulus ${pending.title} dulu (skor 70+) untuk membuka tahap berikutnya. Belum lulus boleh coba lagi, tanpa hukuman.`
        : `"${title}" terbuka sesudah langkah di bawahnya selesai. Posisi kamu sekarang: ${step.title}.`);
      return;
    }
    if (node.kind === "lesson") onOpenLesson(node.lesson);
    else onCheckpoint(node.checkpoint, node.lesson);
  }, [pendingExam, pos.coreIndex, step.title, onLocked, onOpenLesson, onCheckpoint]);
  const scrollToCurrent = (smooth: boolean) => {
    if (currentAt >= 0 && Math.abs(currentAt - pusatPetaRef.current) > 3) {
      pusatPetaRef.current = currentAt;
      setPusatPeta(currentAt);
    }
    const wadah = mapScrollRef.current;
    const el = currentRef.current;
    if (!wadah) return;
    if (!el) {
      // Simpul saat ini tidak ketemu: kepala peta tetap terlihat
      // (di luar wadah scroll) dan wadah kembali ke atasnya yang
      // berisi Puncak — tidak pernah ruang kosong.
      wadah.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      return;
    }
    // Geser WADAH peta sendiri, bukan halaman: posisi dihitung dari
    // geometri wadah yang sama, jadi restorasi scroll browser /
    // wadah induk Muse / sesi panjang tidak bisa membuang
    // pengguna ke area kosong.
    const rectEl = el.getBoundingClientRect();
    const rectWadah = wadah.getBoundingClientRect();
    // r92: bar Posisi/Lanjut sekarang footer dalam aliran di
    // bawah wadah peta (bukan overlay), jadi tidak ada simpul
    // yang tertutup bar; tengahkan di wadah apa adanya.
    // r100: geser 56px lebih ke atas dari titik 68% supaya baris
    // simpul teratas tidak menyisakan label yatim tanpa simpulnya
    // di bawah toggle (screenshot audit r98), dan gerbang tahap
    // di bawah posisi tampil utuh, bukan ngintip kepotong.
    const tujuan = wadah.scrollTop
      + (rectEl.top - rectWadah.top)
      - Math.max(0, wadah.clientHeight * 0.68 - rectEl.height / 2 - 56);
    wadah.scrollTo({
      top: Math.max(0, tujuan),
      behavior: smooth ? "smooth" : "auto",
    });
  };
  useLayoutEffect(() => {
    scrollToCurrent(false);
    const raf = requestAnimationFrame(() => {
      // Verifikasi sekali sesudah font/ikon menetap: simpul saat
      // ini wajib terlihat DI DALAM wadah; bila belum, tengahkan
      // sekali lagi. Tidak ada timer berulang yang menyeret
      // pengguna yang sudah menggeser sendiri di sesi panjang.
      const wadah = mapScrollRef.current;
      const el = currentRef.current;
      if (!wadah || !el) return;
      const r = el.getBoundingClientRect();
      const w = wadah.getBoundingClientRect();
      if (r.bottom < w.top || r.top > w.bottom) scrollToCurrent(false);
    });
    // r75: reload/ganti tab/sesi panjang bisa membuat wadah belum
    // berukuran saat layout pertama; verifikasi sekali lagi sesudah
    // layout menetap. Hanya menggeser bila simpul saat ini benar-
    // benar di luar wadah, jadi pengguna yang sudah menggeser
    // sendiri tidak diseret.
    const tunda = setTimeout(() => {
      const wadah = mapScrollRef.current;
      const el = currentRef.current;
      if (!wadah || !el || wadah.clientHeight === 0) return;
      const r = el.getBoundingClientRect();
      const w = wadah.getBoundingClientRect();
      if (r.bottom < w.top || r.top > w.bottom) scrollToCurrent(false);
    }, 350);
    return () => { cancelAnimationFrame(raf); clearTimeout(tunda); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Tahap tak dikenal tidak boleh membuat simpul hilang dari peta.
  // r89: pengelompokan simpul per tahap dihitung SEKALI (urutan
  // statis); dulu tiap render geser memindai 455 simpul untuk
  // tiap tahap (5x) plus membangun ulang daftar tahapnya.
  const stages = useMemo(() => [
    ...COURSE_STAGES,
    ...[...new Set(sequence.map((n) => n.stage))]
      .filter((stage) => !COURSE_STAGES.some((s) => s.stage === stage))
      .map((stage) => ({
        stage, desc: "Langkah kursus berikutnya.",
        color: "#58cc02", dark: "#46a302",
      })),
  ], [sequence]);
  const nodesByStage = useMemo(() => {
    const grup = new Map<string, { node: (typeof sequence)[number]; at: number }[]>();
    sequence.forEach((node, at) => {
      const daftar = grup.get(node.stage);
      if (daftar) daftar.push({ node, at });
      else grup.set(node.stage, [{ node, at }]);
    });
    return grup;
  }, [sequence]);
  // r91: pusat vertikal tiap simpul dalam wadah scroll, dihitung
  // sekali dari geometri tetap (Puncak 142 + margin, baris simpul,
  // gerbang 92 + margin). Dipakai onMapScroll (pencarian biner)
  // supaya jendela virtualisasi selalu tepat di posisi geser.
  const layoutPeta = useMemo(() => {
    const pusat = new Array<number>(sequence.length).fill(0);
    let y = 12 + MAP_SUMMIT; // margin atas + Puncak
    for (const { stage } of [...stages].reverse()) {
      y += 12; // margin atas seksi tahap
      const nodes = nodesByStage.get(stage) ?? [];
      for (const { node, at } of [...nodes].reverse()) {
        const h = mapRowHeight(node, at === currentAt);
        pusat[at] = y + mapNodeCenterY(node, at === currentAt);
        y += h;
      }
      y += 6 + MAP_GATE; // margin + gerbang tahap
    }
    return pusat;
  }, [sequence, stages, nodesByStage, currentAt]);
  layoutPetaRef.current = layoutPeta;
  // r91: statistik gerbang tahap dihitung sekali per progres,
  // bukan dipindai ulang (455 simpul x beberapa filter) tiap
  // render geser peta.
  const stageStats = useMemo(() => {
    const map = new Map<string, {
      done: number; total: number; complete: boolean; current: boolean;
      examTitle: string; examPassed: boolean; sisa: number;
    }>();
    for (const { stage } of stages) {
      const nodes = nodesByStage.get(stage) ?? [];
      let done = 0;
      let total = 0;
      let sisa = 0;
      let examTitle = "";
      let examPassed = false;
      for (const { node } of nodes) {
        if (node.kind === "lesson") {
          total += 1;
          if (state.completed[node.id]) done += 1;
          else sisa += 1;
        } else if (node.checkpoint.kind === "evaluasi") {
          examTitle = node.checkpoint.title;
          examPassed = stageExamPassed(state, node.checkpoint);
        }
      }
      map.set(stage, {
        done, total,
        complete: total > 0 && done === total,
        current: nodes.some(({ at }) => at === currentAt),
        examTitle, examPassed, sisa,
      });
    }
    return map;
  }, [stages, nodesByStage, state, currentAt]);

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col overflow-x-clip pt-2">
      <div className="flex shrink-0 items-center gap-2">
        <Mascot size={30} mood="encourage" priority />
        <h2 className="font-display text-[18px] font-bold leading-tight">Peta Kursus</h2>
        <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-[12px] font-black text-[var(--dim)]">
          jalur {progress.done}/{progress.total}
        </span>
        <span className="hidden min-w-0 flex-1 text-[12px] font-semibold text-[var(--dim)] min-[430px]:block">
          Naik dari bawah ke atas
        </span>
        <button
          type="button"
          onClick={() => setLegendaOpen((v) => !v)}
          aria-expanded={legendaOpen}
          aria-label="Arti warna simpul peta"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"
        >
          <HelpCircle size={19} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-1.5 grid shrink-0 grid-cols-2 gap-2" role="group" aria-label="Pilih peta">
        <span className="flex h-9 items-center justify-center rounded-xl bg-[var(--accent)] px-3 font-display text-[14px] font-bold text-white" aria-current="page">
          Jalur Kursus
        </span>
        <button
          type="button"
          onClick={onOpenLibrary}
          aria-label="Buka Perpustakaan, 357 pelajaran opsional per tema dan level"
          className="flex h-9 items-center justify-center rounded-xl border-2 border-b-[3px] border-[var(--border)] bg-[var(--surface)] px-3 font-display text-[14px] font-bold text-[var(--dim)]"
        >
          Perpustakaan
        </button>
      </div>
      {/* r91: baris kalimat Qori dihapus — langkah berikutnya sudah
          tertulis di simpul oranye + tombol Lanjut; ruangnya untuk
          jalur berkelok supaya langsung terlihat. */}
      {/* Legenda warna simpul (r67): arti sama di seluruh peta,
          r90 dilipat di balik tombol bantuan supaya jalur
          berkelok langsung terlihat di viewport pertama. */}
      {legendaOpen && (
        <div className="mt-2 flex shrink-0 flex-wrap gap-1.5" role="list" aria-label="Arti warna simpul peta">
          {[
            { bg: "var(--accent)", fg: "#fff", icon: <Check size={12} strokeWidth={3.5} />, label: "Hijau = pelajaran selesai" },
            { bg: "#ff9600", fg: "#fff", icon: <Star size={12} fill="currentColor" />, label: "Oranye = kamu di sini" },
            { bg: "var(--gold)", fg: "#5c4300", icon: <Sparkles size={12} />, label: "Kuning = bonus" },
            { bg: "var(--locked)", fg: "var(--locked-icon)", icon: <Lock size={11} />, label: "Abu = terkunci" },
            { bg: "#7c3aed", fg: "#fff", icon: <GraduationCap size={12} />, label: "Ungu = ujian tahap" },
            { bg: "var(--surface)", fg: "var(--accent-dark)", icon: <Star size={12} fill="currentColor" />, label: "Putih = terbuka" },
          ].map((l) => (
            <span key={l.label} role="listitem" className="flex min-h-[32px] items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-[var(--border)] bg-[var(--surface)] py-1 pl-1 pr-2.5 text-[12px] font-bold">
              <span aria-hidden="true" className="flex h-5 w-5 items-center justify-center rounded-full" style={{ background: l.bg, color: l.fg }}>{l.icon}</span>
              {l.label}
            </span>
          ))}
        </div>
      )}

      {(sequence.length === 0 || currentAt < 0) && (
        <button
          type="button"
          onClick={onTeacherStep}
          aria-label={`Buka langkah ini: ${step.title}`}
          className="btn3d mt-2 flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-[15px] font-bold text-white"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
          <span className="truncate">Buka langkah ini: {step.title}</span>
        </button>
      )}

      {/* r55: Ingat lagi dulu tombol tersendiri berlabel jujur.
          r90: satu baris ringkas, tidak menelan viewport peta. */}
      {step.kind === "review" && (
        <button
          type="button"
          onClick={onReview}
          aria-label={`Ingat lagi dulu: total antrean ${step.count} materi, blok ini ${step.blockCount} soal materi yang sudah kamu selesaikan waktunya diulang`}
          className="btn3d mt-2 flex h-11 w-full shrink-0 items-center gap-2 rounded-2xl bg-[var(--blue)] px-3 text-left text-white"
          style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
        >
          <RotateCcw size={19} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-display text-[14px] font-bold">
            Ingat lagi dulu · {step.count} materi · blok {step.blockCount} soal
          </span>
          <Play size={17} fill="currentColor" className="shrink-0" aria-hidden="true" />
        </button>
      )}

      <div
        ref={mapScrollRef}
        onScroll={onMapScroll}
        data-course-scroll="true"
        data-map-window-center={pusatPeta}
        data-map-window-size={JENDELA_PETA * 2 + 1}
        className="eq-map-scroll mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3"
        aria-label="Peta Kursus, naik dari bawah ke atas. Yang selesai di bawahmu, tujuan di atas. Geser untuk melihat tahap lain"
      >
      {/* Puncak di paling atas: tujuan pendakian terlihat jelas */}
      <section
        aria-label="Puncak · Tahap 6 Translator"
        className="eq-hero mt-3 h-[142px] overflow-hidden p-3 text-white"
        style={{ background: "var(--blue-dark)", boxShadow: "0 4px 0 #1273a3" }}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="node3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#5c4300]"
            style={{ background: "var(--gold)", "--node-shadow": "var(--gold-dark)" } as React.CSSProperties}
          >
            <Crown size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-black uppercase tracking-wide opacity-90">
              Puncak · di atas Tahap 5
            </p>
            <h3 className="font-display text-[16px] font-bold leading-tight">
              Tahap 6 · Translator &amp; Interpreter
            </h3>
            <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug opacity-95">
              36 tugas menerjemahkan Indonesia ⇄ Inggris, dari kalimat sampai artikel.
            </p>
          </div>
          <span className="flex shrink-0 items-end gap-1" aria-hidden="true">
            <Mascot size={36} mood={pos.finished ? "celebrate" : "happy"} />
            <PlayerAvatar size={28} />
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenTranslator}
          aria-label="Buka Translator and Interpreter Academy"
          className="btn3d mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-display text-[15px] font-bold text-[#0b5a80]"
          style={{ "--btn-shadow": "rgba(0,0,0,0.22)" } as React.CSSProperties}
        >
          <GraduationCap size={20} /> Buka Translator Academy
        </button>
      </section>

      {[...stages].reverse().map(({ stage, desc, color, dark }) => {
        const stageNumber = stages.findIndex((s) => s.stage === stage) + 1;
        const nodes = nodesByStage.get(stage) ?? [];
        if (nodes.length === 0) return null;
        // r63 penyebut tahap stabil + r91 statistik memo stageStats.
        const stats = stageStats.get(stage);
        const stageDone = stats?.done ?? 0;
        const stageTotal = stats?.total ?? 0;
        const stageComplete = stats?.complete ?? false;
        const stageCurrent = stats?.current ?? false;
        const stageStatus = stageComplete
          ? "Tahap tuntas — lanjut naik"
          : stageCurrent
            ? "Kamu di tahap ini"
            : stageDone > 0
              ? "Masih ada yang terbuka di sini"
              : "Sesudah tahap bawahnya";
        // r88/r91: rentang simpul jauh dari jendela diruntuhkan
        // jadi satu spacer setinggi persis sama, digambar simpul
        // hantu berkelok (latar CSS eq-map-spacer, fase mengikuti
        // indeks simpul pertama rentang) — bukan ruang kosong.
        type BarisPeta =
          | { jenis: "spacer"; kunci: string; jumlah: number; tinggi: number; fase: number; selesai: boolean }
          | { jenis: "simpul"; node: (typeof nodes)[number]["node"]; at: number };
        const barisPeta: BarisPeta[] = [];
        for (const { node, at } of [...nodes].reverse()) {
          const jauh = at !== currentAt && Math.abs(at - pusatPeta) > JENDELA_PETA;
          if (!jauh) {
            barisPeta.push({ jenis: "simpul", node, at });
            continue;
          }
          const tinggi = mapRowHeight(node, false);
          const terakhir = barisPeta[barisPeta.length - 1];
          if (terakhir?.jenis === "spacer") {
            terakhir.jumlah += 1;
            terakhir.tinggi += tinggi;
            // r101: simpul hantu wilayah yang sudah dilewati
            // berwarna hijau selesai, bukan abu terkunci —
            // menggeser ke bawah tidak lagi terlihat seperti
            // wilayah terkunci padahal sudah selesai.
            terakhir.selesai = terakhir.selesai && at < currentAt;
          } else {
            barisPeta.push({
              jenis: "spacer", kunci: `spacer-${node.id}`, jumlah: 1, tinggi,
              fase: ((at % 8) + 8) % 8,
              selesai: at < currentAt,
            });
          }
        }
        return (
          <section key={stage} aria-label={stage} className="mt-3">
            {/* Jalur berkelok r50 (referensi pengguna): node bulat
                kecil bergeser kiri-kanan seperti peta level game,
                banyak ruang kosong, label mungil di bawah node.
                Bawah-ke-atas: node pertama tahap ini di bawah,
                berikutnya makin ke atas. Qori + Kamu berdiri di
                samping node saat ini. */}
            <div className="relative">
              {barisPeta.map((baris) => {
                if (baris.jenis === "spacer") {
                  return (
                    <div
                      key={baris.kunci}
                      data-map-placeholder="true"
                      data-map-placeholder-count={baris.jumlah}
                      aria-hidden="true"
                      className={baris.selesai ? "eq-map-spacer eq-map-spacer-selesai" : "eq-map-spacer"}
                      style={{
                        height: baris.tinggi,
                        backgroundPositionY: `${-baris.fase * MAP_ROW}px`,
                      }}
                    />
                  );
                }
                const { node, at } = baris;
                const isCurrent = at === currentAt;
                const ujianTahap = node.kind === "checkpoint"
                  && node.checkpoint.kind === "evaluasi";
                const done = node.kind === "lesson"
                  ? Boolean(state.completed[node.id])
                  : node.checkpoint.kind === "evaluasi"
                    ? stageExamPassed(state, node.checkpoint)
                    : (state.teacherDone ?? []).includes(node.id);
                // Kunci sama persis isCourseNodeLocked, tetapi
                // posisi + ujian tertunda dihitung sekali di atas,
                // bukan 455 kali (coursePosition per simpul).
                const locked = done || pos.finished ? false
                  : pendingExam && node.coreIndex >= pos.coreIndex
                    && node.id !== pendingExam.id ? true
                  : node.coreIndex > pos.coreIndex;
                // r76: SATU sinyal posisi saja ("Kamu di sini").
                // Dulu pelajaran berikutnya (mis. Lebih Besar,
                // Paling Besar) ikut berlabel bintang kedua
                // di samping sisipan yang sedang dikerjakan, jadi
                // ada dua sinyal bintang yang membingungkan.
                const title = node.kind === "lesson" ? node.lesson.title : checkpointLabel(node.checkpoint);
                // r77: pelajaran tepat sesudah sisipan yang sedang
                // dikerjakan (mis. Lebih Besar sesudah Cerita Kata)
                // bukan sinyal posisi kedua: labelnya urutan, warnanya
                // redup, satu-satunya "Kamu di sini" tetap oranye.
                const sesudahSisipan = !isCurrent && !done && !locked
                  && node.kind === "lesson"
                  && sequence[currentAt]?.kind === "checkpoint"
                  && node.coreIndex === sequence[currentAt]?.coreIndex;
                const bonus = node.kind === "checkpoint" && !ujianTahap;
                // r67: warna = status, bukan warna unit. Hijau selesai,
                // oranye kamu di sini, kuning bonus, abu terkunci,
                // ungu ujian tahap, putih terbuka berikutnya.
                // Prioritas tunggal: terkunci abu, posisi sekarang
                // oranye (walau sudah pernah selesai), ujian ungu,
                // bonus kuning (centang bila selesai), pelajaran
                // selesai hijau, terbuka berikutnya putih.
                const nodeBg = locked ? "var(--locked)"
                  : sesudahSisipan ? "var(--surface2)"
                  : isCurrent ? "#ff9600"
                  : ujianTahap ? "#7c3aed"
                  : bonus ? "var(--gold)"
                  : done ? "var(--accent)"
                  : "var(--surface)";
                const nodeFg = locked ? "var(--locked-icon)"
                  : bonus && !isCurrent ? "#5c4300"
                  : !done && !isCurrent && !ujianTahap && !bonus ? "var(--accent-dark)"
                  : "#fff";
                const nodeShadow = locked ? "var(--locked-shadow)"
                  : isCurrent ? "#e08600"
                  : ujianTahap ? "#5b21b6"
                  : bonus ? "var(--gold-dark)"
                  : done ? "var(--accent-dark)"
                  : "var(--border)";
                const Icon = done ? Check : locked ? Lock
                  : node.kind === "checkpoint"
                    ? node.checkpoint.kind === "video" ? MonitorPlay
                      : node.checkpoint.kind === "speaking" ? Mic
                        : node.checkpoint.kind === "writing" ? PenLine
                          // r76: ikon simpul sama isi — cerita kata
                          // buku, ulangan putar ulang, topi wisuda
                          // hanya ujian tahap.
                          : node.checkpoint.kind === "kata" ? BookOpen
                            : node.checkpoint.kind === "ulangan" ? RotateCcw
                              : GraduationCap
                    : Star;
                const geser = mapOffset(at);
                // r92 jalur titik rapi: segmen DIPENDEKKAN di kedua
                // ujung (mulai/berakhir di tepi simpul, bukan pusat)
                // dan label beralas warna latar, jadi titik tidak
                // lagi menembus teks label seperti screenshot r91.
                // Hijau hanya jalur yang sudah selesai; sisanya abu.
                // r101 P0 peta (audit vision r100): jalur dulu putus
                // total di gerbang tahap — simpul terakhir tahap
                // tidak tersambung ke mana pun dan simpul pertama
                // tahap berikutnya melayang tanpa jalur turun.
                // Sekarang ada tunggul titik naik ke gerbang tahap
                // berikutnya dan tunggul turun dari simpul pertama
                // tahap ke gerbangnya, jadi pendakian terbaca utuh.
                const berikut = sequence[at + 1];
                const seberangTahap = Boolean(berikut && berikut.stage !== node.stage);
                const adaJalur = Boolean(berikut);
                const dxJalur = adaJalur && !seberangTahap
                  ? mapOffset(at + 1) - geser : 0;
                const dyJalur = !adaJalur || !berikut ? 0
                  : seberangTahap
                    // Naik tegak dari tepi simpul ke tepi bawah
                    // gerbang tahap berikutnya (margin seksi 12px).
                    ? -(mapNodeCenterY(node, isCurrent) + 12)
                    : -(mapRowHeight(node, isCurrent) - mapNodeCenterY(node, isCurrent)
                      + mapNodeCenterY(berikut, at + 1 === currentAt));
                const jarakJalur = Math.hypot(dxJalur, dyJalur);
                const sudutJalur = Math.atan2(dyJalur, dxJalur) * 180 / Math.PI;
                const potongAwal = mapNodeRadius(node, isCurrent) + 2;
                const potongAkhir = berikut && !seberangTahap
                  ? mapNodeRadius(berikut, at + 1 === currentAt) + 2 : 0;
                // Tunggul turun simpul pertama tahap ke gerbangnya:
                // dari tepi bawah simpul melewati label sampai tepi
                // atas gerbang (margin gerbang 6px di bawah baris).
                const sebelumnya = sequence[at - 1];
                const pertamaTahap = Boolean(
                  sebelumnya && sebelumnya.stage !== node.stage);
                const jalurBawah = pertamaTahap ? {
                  left: `calc(50% + ${geser}px)`,
                  top: mapNodeCenterY(node, isCurrent)
                    + mapNodeRadius(node, isCurrent) + 2,
                  height: Math.max(0,
                    mapRowHeight(node, isCurrent)
                    - mapNodeCenterY(node, isCurrent)
                    - mapNodeRadius(node, isCurrent) + 4),
                  color: done ? "var(--accent)" : "var(--dim)",
                } : null;
                const panjangJalur = Math.max(0, jarakJalur - potongAwal - potongAkhir);
                const uxJalur = jarakJalur > 0 ? dxJalur / jarakJalur : 0;
                const uyJalur = jarakJalur > 0 ? dyJalur / jarakJalur : 0;
                return (
                  <SimpulPeta
                    key={node.id}
                    node={node}
                    title={title}
                    isCurrent={isCurrent}
                    ujianTahap={ujianTahap}
                    done={done}
                    locked={locked}
                    sesudahSisipan={sesudahSisipan}
                    bonus={bonus}
                    geser={geser}
                    rowHeight={mapRowHeight(node, isCurrent)}
                    centerY={mapNodeCenterY(node, isCurrent)}
                    nodeBg={nodeBg}
                    nodeFg={nodeFg}
                    nodeShadow={nodeShadow}
                    Icon={Icon}
                    jalur={adaJalur ? {
                      left: `calc(50% + ${geser + uxJalur * potongAwal}px)`,
                      top: mapNodeCenterY(node, isCurrent) + uyJalur * potongAwal,
                      width: panjangJalur,
                      rotate: sudutJalur,
                      color: done ? "var(--accent)" : "var(--dim)",
                    } : null}
                    jalurBawah={jalurBawah}
                    refSimpul={isCurrent ? refSimpulSaatIni : undefined}
                    onTap={tapSimpul}
                  />
                );
              })}
            </div>
            {/* Gerbang tahap di kaki tahapnya: mendaki ke atas, kamu
                melewati gerbang ini dulu, baru node-node tahap ini. */}
            <div
              className="mt-1.5 h-[92px] overflow-hidden rounded-2xl px-3 py-2 text-white"
              style={{ background: dark, boxShadow: `0 4px 0 ${color}` }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/25 font-display text-[17px] font-bold"
                >
                  {stageComplete ? <Check size={19} strokeWidth={3} /> : stageNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-display text-[15px] font-bold leading-tight">{stage}</h3>
                  <p className="mt-0.5 break-words text-[12.5px] font-semibold leading-snug opacity-95">{desc}</p>
                </div>
                <span
                  className="shrink-0 rounded-full bg-white/25 px-2 py-0.5 text-[12px] font-black"
                  aria-label={`${stageDone} dari ${stageTotal} pelajaran inti tahap ini selesai`}
                >
                  {stageDone}/{stageTotal}
                </span>
              </div>
              <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/30"
                role="progressbar"
                aria-valuenow={stageTotal ? Math.round((stageDone / stageTotal) * 100) : 0}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${stage}: ${stageDone} dari ${stageTotal} pelajaran inti tahap ini selesai`}
              >
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${stageDone > 0 && stageTotal ? Math.max(3, (stageDone / stageTotal) * 100) : 0}%` }}
                />
              </div>
              <p className="mt-1 flex items-center gap-1 truncate text-[12px] font-bold">
                <ArrowUp size={14} className="shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {stageStatus}
                  {stageNumber > 1 && !stageCurrent ? ` · lewat Ujian Tahap ${stageNumber - 1}` : ""}
                  {(stageCurrent || stageComplete) && stats?.examTitle
                    ? stats.examPassed
                      ? " · ujian sudah lulus"
                      : ` · ${stats.sisa} lagi ke ujian (70+)`
                    : ""}
                </span>
              </p>
            </div>
          </section>
        );
      })}

      {/* Titik mulai di paling bawah: awal pendakian */}
      <div className="eq-card mt-3 flex items-center gap-2.5 overflow-hidden p-3" style={{ height: MAP_START }}>
        <span
          aria-hidden="true"
          className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
          style={{ background: "var(--accent)", "--node-shadow": "var(--accent-dark)" } as React.CSSProperties}
        >
          <Flag size={19} fill="currentColor" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold leading-tight">Titik mulai</p>
          <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--dim)]">
            Satu-dua kata dulu, naik tahap demi tahap.
          </p>
        </div>
        <span className="flex shrink-0 items-end gap-1" aria-hidden="true">
          <Mascot size={38} mood="encourage" />
          <PlayerAvatar size={30} />
        </span>
      </div>

      </div>

      {/* r92: Posisi saya + Lanjut jadi footer DALAM ALIRAN di
          bawah wadah peta, bukan overlay melayang — bar melayang
          selalu menutupi simpul di bawahnya (screenshot r91).
          Wadah peta berakhir di atas bar ini. */}
      <div className="shrink-0 pt-2">
        <div className="flex w-full items-stretch gap-2">
          <button
            type="button"
            onClick={() => scrollToCurrent(true)}
            aria-label="Ke posisi saya di Peta Kursus"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 border-[var(--accent)] bg-[var(--surface)] text-[var(--good-text)]"
          >
            <MapPin size={21} aria-hidden="true" />
          </button>
          <button
            type="button"
            data-sound="primary"
            onClick={onTeacherStep}
            aria-label={`Lanjut belajar: ${step.title}, langkah yang sama dengan tombol Lanjut Beranda`}
            className="btn3d flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-3 font-display text-[16px] font-bold text-white"
          >
            <Play size={20} fill="currentColor" aria-hidden="true" />
            <span className="truncate">
              {pos.done === 0 && step.kind === "lesson" ? "Mulai" : "Lanjut"}: {step.title}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================ BELAJAR: PERPUSTAKAAN (r47) ============================
// Perpustakaan ATAS KE BAWAH per tingkatan, seperti membaca daftar
// tingkatan: Tingkatan A1 di paling atas, lalu A2, B1, B2, C1, dan
// Puncak di paling bawah. Semua 119 unit selalu ada di halaman dan
// terlihat saat digeser — tidak ada lagi peta bawah-ke-atas dengan
// placeholder garis putus-putus kosong (bug r46: dari atas hanya
// Puncak + garis yang terlihat, unitnya puluhan ribu piksel di bawah
// jendela render). Ringan di HP: kartu unit memakai content-visibility
// (browser melewati render kartu di luar layar) dan pelajaran hanya
// dirender saat unit dibuka. Kunci/progres persis aturan lama
// (isUnlocked), posisi pengguna ditandai dan unitnya terbuka duluan.

const LIBRARY_LEVELS: { cefr: string; label: string }[] = [
  { cefr: "A1", label: "Pemula" },
  { cefr: "A2", label: "Dasar" },
  { cefr: "B1", label: "Menengah" },
  { cefr: "B2", label: "Menengah atas" },
  { cefr: "C1", label: "Mahir" },
];

export function LearnScreen({
  state, step, onOpenVerb, onOpenBank, onOpenVideo, onOpenLesson, onExam, onLocked, onTeacherStep,
  onCheckpoint, onReview, onOpenTranslator,
}: {
  state: GameState;
  step: TeacherStep;
  onOpenVerb: () => void;
  onOpenBank: () => void;
  onOpenVideo: (cari?: string) => void;
  onOpenLesson: (l: FlatLesson) => void;
  onExam: (unitId: string) => void;
  onLocked: (message?: string) => void;
  /** Langkah satu pintu yang sama persis dengan tombol Lanjut Beranda. */
  onTeacherStep: () => void;
  onCheckpoint: (cp: TeacherCheckpoint, lesson: FlatLesson) => void;
  onReview: () => void;
  onOpenTranslator: () => void;
}) {
  const [mode, setMode] = useState<"kursus" | "perpustakaan">("kursus");
  const current = useMemo(() => nextLesson(state), [state]);
  // Langkah satu pintu yang sama dengan tombol Lanjut di Beranda: bila
  // yang menunggu review/ulangan/video/bicara, peta mengatakannya,
  // bukan pura-pura pelajaran ini langkah sekarang.
  const teacherStep = step;
  const allDone = useMemo(
    () => ALL_LESSONS.every((l) => state.completed[l.id]), [state.completed]);
  const [levelFilter, setLevelFilter] = useState<string>("Semua");
  const [query, setQuery] = useState("");
  const [openUnits, setOpenUnits] = useState<ReadonlySet<string>>(
    () => new Set([current.unit.id]),
  );
  const currentUnitRef = useRef<HTMLDivElement>(null);
  // r88 P0 HP lemah: Perpustakaan 119 unit dulu dirender utuh
  // sekaligus. Sekarang jendela ±12 unit di sekitar posisi
  // gulir yang dirender utuh; unit tertutup yang jauh
  // diruntuhkan jadi spacer setinggi persis sama (kartu 68px
  // + jarak 8px). Unit terbuka dan unit posisi pengguna
  // selalu utuh. Cari/saring tetap melintasi semua 119 unit.
  const JENDELA_UNIT = 12;
  const [pusatUnit, setPusatUnit] = useState(0);
  const pusatUnitRef = useRef(0);
  const unitRafRef = useRef(0);
  const libraryScrollRef = useRef<HTMLDivElement>(null);
  const posisiSayaRef = useRef(false);
  const geserPusatUnit = (at: number) => {
    pusatUnitRef.current = at;
    setPusatUnit(at);
  };

  const lessonsByUnit = useMemo(() => {
    const map = new Map<string, FlatLesson[]>();
    for (const lesson of ALL_LESSONS) {
      const list = map.get(lesson.unit.id);
      if (list) list.push(lesson);
      else map.set(lesson.unit.id, [lesson]);
    }
    return map;
  }, []);
  const gateTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of ALL_LESSONS) {
      map.set(lesson.unit.cefr, (map.get(lesson.unit.cefr) ?? 0) + 1);
    }
    return map;
  }, []);
  const gateDone = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of ALL_LESSONS) {
      if (state.completed[lesson.id]) {
        map.set(lesson.unit.cefr, (map.get(lesson.unit.cefr) ?? 0) + 1);
      }
    }
    return map;
  }, [state.completed]);
  // Kunci persis aturan game.ts (r21): posisi jalur inti dan semua di
  // bawahnya terbuka, perpustakaan terbuka sampai level yang dipelajari.
  const lessonUnlocked = (lesson: FlatLesson): boolean =>
    isUnlocked(state, lesson.index);

  const q = query.trim().toLowerCase();
  // r91: saring 119 unit hanya saat cari/filter berubah, bukan
  // tiap render (termasuk render ulang dari timer menit belajar).
  const visibleUnits = useMemo(() => {
    // r101: pencarian per kata — "keluarga saya" / "unit 12"
    // tidak lagi harus tertulis utuh berurutan di satu judul.
    const kataQ = q.split(/[^a-z0-9]+/).filter(Boolean);
    return UNITS
      .map((unit, at) => ({ unit, nomor: at + 1 }))
      .filter(({ unit, nomor }) => {
        if (levelFilter !== "Semua" && unit.cefr !== levelFilter) return false;
        if (kataQ.length === 0) return true;
        // r94 P0 cari "warung" nol hasil: kata yang hanya ada di
        // judul/deskripsi pelajaran ikut menemukan unitnya.
        const haystack = [
          unit.title, unit.desc, `unit ${nomor}`,
          ...unit.lessons.flatMap((l) => [l.title, l.goal]),
        ].join(" ").toLowerCase();
        return kataQ.every((k) => haystack.includes(k));
      })
      .map((entry, at) => ({ ...entry, at }));
  }, [levelFilter, q]);
  const onLibraryScroll = () => {
    if (unitRafRef.current) return;
    unitRafRef.current = requestAnimationFrame(() => {
      unitRafRef.current = 0;
      const wadah = libraryScrollRef.current;
      if (!wadah || visibleUnits.length === 0) return;
      const frac = Math.min(1, Math.max(0,
        (wadah.scrollTop + wadah.clientHeight / 2) / Math.max(1, wadah.scrollHeight)));
      const at = Math.round(frac * (visibleUnits.length - 1));
      if (Math.abs(at - pusatUnitRef.current) > 6) geserPusatUnit(at);
    });
  };

  useEffect(() => {
    // Posisi saya mengosongkan cari/saring DAN memusatkan
    // jendela ke unit pengguna; reset ini tidak boleh menimpanya.
    if (posisiSayaRef.current) { posisiSayaRef.current = false; return; }
    geserPusatUnit(0);
    if (libraryScrollRef.current) libraryScrollRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, levelFilter]);

  const toggleUnit = (unitId: string, at?: number) => {
    if (at !== undefined) geserPusatUnit(at);
    setOpenUnits((prev) => {
      const next = new Set(prev);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

  if (mode === "kursus") {
    return (
      <CourseScreen
        state={state}
        step={step}
        onOpenLesson={onOpenLesson}
        onLocked={onLocked}
        onTeacherStep={onTeacherStep}
        onCheckpoint={onCheckpoint}
        onReview={onReview}
        onOpenTranslator={onOpenTranslator}
        onOpenLibrary={() => setMode("perpustakaan")}
      />
    );
  }

  return (
    <div
      ref={libraryScrollRef}
      onScroll={onLibraryScroll}
      className="h-full min-h-0 overflow-y-auto overscroll-contain py-4 pb-28"
      data-library-scroll="true"
      data-library-window-size={JENDELA_UNIT * 2 + 1}
      data-library-total={visibleUnits.length}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[24px] font-bold leading-tight">Perpustakaan</h2>
          <p className="text-sm font-semibold text-[var(--dim)]">
            Jalur kursusmu: {coreProgress(state).done}/{coreProgress(state).total} pelajaran
            selesai (angka yang sama dengan Beranda &amp; Peta Kursus).
            Perpustakaan ini {UNITS.length} unit · {ALL_LESSONS.length} pelajaran
            opsional tambahan, dari atas (A1) turun ke bawah (C1).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            posisiSayaRef.current = true;
            setLevelFilter("Semua");
            setQuery("");
            geserPusatUnit(Math.max(0, UNITS.findIndex((u) => u.id === current.unit.id)));
            setOpenUnits((prev) => new Set(prev).add(current.unit.id));
            setTimeout(() => {
              currentUnitRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 80);
          }}
          className="shrink-0 rounded-full border-2 border-b-4 border-[var(--blue)] bg-[var(--info-bg)] px-3.5 py-2 font-display text-sm font-bold text-[var(--info-text)]"
        >
          Posisi saya
        </button>
      </div>
      <button
        type="button"
        onClick={() => setMode("kursus")}
        aria-label="Kembali ke Jalur Kursus, urutan yang sama dengan tombol Lanjut Beranda"
        className="mt-3 w-full rounded-2xl bg-[var(--accent)] px-3 py-2.5 font-display font-bold text-white"
      >
        ← Jalur Kursus
      </button>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenVerb}
          aria-label="Buka Belajar Verb, kata kerja verb 1 verb 2 verb 3"
          className="eq-tile flex items-center gap-2 bg-[#f3e8ff] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[#5b21b6]"
          style={{ borderBottomColor: "#a560d8" }}
        >
          <Repeat size={20} className="shrink-0" /> Belajar Verb
        </button>
        <button
          type="button"
          onClick={onOpenBank}
          aria-label={`Buka Kamus Bank Kata, ${BANK_TOTAL} entri rujukan per tema dan level A1 sampai C1, bukan target jalur kursus`}
          className="eq-tile flex items-center gap-2 bg-[var(--info-bg)] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[var(--info-text)]"
          style={{ borderBottomColor: "var(--blue-dark)" }}
        >
          <BookOpen size={20} className="shrink-0" /> Kamus Bank Kata · {BANK_TOTAL} entri
        </button>
      </div>
      <button
        type="button"
        onClick={() => onOpenVideo()}
        aria-label="Buka Video Tutorial, video guru sungguhan level A1 sampai C1 yang diputar langsung di dalam aplikasi"
        className="eq-tile mt-2.5 flex w-full items-center gap-2 bg-[#ffe9e9] px-3 py-2.5 text-left font-display text-[15px] font-bold leading-tight text-[#8c1d1d]"
        style={{ borderBottomColor: "#d33131" }}
      >
        <MonitorPlay size={20} className="shrink-0" /> Video Tutorial · guru sungguhan, diputar di sini
      </button>

      {/* Cari + saring tingkatan: 119 unit tetap gampang ditemukan di HP */}
      <label className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2">
        <Search size={18} className="shrink-0 text-[var(--dim)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari unit/video, mis. keluarga, BBC, unit 12"
          aria-label="Cari unit Perpustakaan"
          className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:text-[var(--dim)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus pencarian unit"
            className="shrink-0 rounded-full p-1 text-[var(--dim)]"
          >
            <X size={18} />
          </button>
        )}
      </label>
      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Saring tingkatan Perpustakaan">
        {["Semua", ...LIBRARY_LEVELS.map((l) => l.cefr)].map((cefr) => {
          const levelLabel = LIBRARY_LEVELS.find((l) => l.cefr === cefr)?.label;
          const count = cefr === "Semua"
            ? UNITS.length
            : UNITS.filter((u) => u.cefr === cefr).length;
          const active = levelFilter === cefr;
          return (
            <button
              key={cefr}
              type="button"
              onClick={() => setLevelFilter(cefr)}
              aria-pressed={active}
              aria-label={cefr === "Semua" ? `Tampilkan semua tingkatan, ${count} unit` : `Tampilkan tingkatan ${cefr} ${levelLabel}, ${count} unit`}
              className={`rounded-full border-2 px-3 py-1.5 font-display text-sm font-bold ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}
            >
              {cefr === "Semua" ? "Semua" : `${cefr} ${levelLabel}`} · {count}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[13px] font-semibold text-[var(--dim)]" aria-live="polite">
        Menampilkan {visibleUnits.length} dari {UNITS.length} unit
        {levelFilter !== "Semua" ? ` tingkatan ${levelFilter}` : ""}
        {q ? ` untuk "${query.trim()}"` : ""}. Ketuk unit untuk membuka pelajarannya.
      </p>

      {/* r101 P0 search One Minute: kata video yang tidak
          menemukan unit ("one minute", "6 minute english")
          diarahkan ke Video Tutorial, bukan jalan buntu
          "Tidak ada unit yang cocok" saja. */}
      {q && (/^(bbc|voa|video|youtube|british council|kampung inggris)/.test(q)
        || (visibleUnits.length === 0
          && /\b(minute|menit|english|grammar|listening|pronunciation|pengucapan)\b/.test(q))) && (
        <button
          type="button"
          onClick={() => onOpenVideo(query.trim())}
          aria-label={`Lihat video ${query.trim()} di Video Tutorial`}
          className="eq-tile mt-4 flex w-full items-center gap-2 bg-[#ffe9e9] px-3 py-3 text-left font-display text-[15px] font-bold leading-tight text-[#8c1d1d]"
          style={{ borderBottomColor: "#d33131" }}
        >
          <MonitorPlay size={20} className="shrink-0" />
          Video “{query.trim()}” ada di Video Tutorial — ketuk untuk melihatnya
        </button>
      )}
      {visibleUnits.length === 0 && (
        <div className="eq-card mt-4 p-4 text-center">
          <p className="font-display font-bold">Tidak ada unit yang cocok.</p>
          <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
            Coba kata lain, atau tampilkan semua tingkatan lagi.
          </p>
          <button
            type="button"
            onClick={() => { setQuery(""); setLevelFilter("Semua"); }}
            className="btn3d mt-3 rounded-2xl bg-[var(--accent)] px-4 py-2.5 font-display font-bold text-white"
          >
            Tampilkan semua unit
          </button>
        </div>
      )}

      {LIBRARY_LEVELS.map(({ cefr, label }) => {
        const levelUnits = visibleUnits.filter(({ unit }) => unit.cefr === cefr);
        if (levelUnits.length === 0) return null;
        const total = gateTotals.get(cefr) ?? 0;
        const doneCount = gateDone.get(cefr) ?? 0;
        // r88 jendela unit: unit tertutup jauh dari posisi gulir
        // diruntuhkan jadi spacer (kartu 68px + jarak 8px).
        type BarisUnit =
          | { jenis: "spacer"; kunci: string; jumlah: number; tinggi: number }
          | { jenis: "unit"; unit: (typeof levelUnits)[number]["unit"]; nomor: number; at: number };
        const barisUnit: BarisUnit[] = [];
        for (const entry of levelUnits) {
          const jauh = !openUnits.has(entry.unit.id)
            && entry.unit.id !== current.unit.id
            && Math.abs(entry.at - pusatUnit) > JENDELA_UNIT;
          if (!jauh) {
            barisUnit.push({ jenis: "unit", ...entry });
            continue;
          }
          const terakhir = barisUnit[barisUnit.length - 1];
          if (terakhir?.jenis === "spacer") {
            terakhir.jumlah += 1;
            terakhir.tinggi += 68 + 8;
          } else {
            barisUnit.push({
              jenis: "spacer", kunci: `unit-spacer-${entry.unit.id}`,
              jumlah: 1, tinggi: 68,
            });
          }
        }
        return (
          <section key={cefr} aria-label={`Tingkatan ${cefr} ${label}`} className="mt-5">
            <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface2)] px-3.5 py-2.5">
              <h3 className="min-w-0 font-display text-[17px] font-bold leading-tight">
                Tingkatan {cefr} · {label}
              </h3>
              <span className="shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[13px] font-black text-[var(--dim)]">
                Perpustakaan opsional {doneCount}/{total}
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              {barisUnit.map((baris) => {
                if (baris.jenis === "spacer") {
                  return (
                    <div
                      key={baris.kunci}
                      data-library-placeholder="true"
                      data-library-placeholder-count={baris.jumlah}
                      aria-hidden="true"
                      style={{ height: baris.tinggi }}
                    />
                  );
                }
                const { unit, nomor, at } = baris;
                const unitLessons = lessonsByUnit.get(unit.id) ?? [];
                const unitDone = unitLessons.filter((l) => state.completed[l.id]).length;
                const unitComplete = unitLessons.length > 0 && unitDone === unitLessons.length;
                const anyOpen = unitLessons.some(
                  (l) => state.completed[l.id] || lessonUnlocked(l),
                );
                const isCurrentUnit = !allDone && current.unit.id === unit.id;
                const open = openUnits.has(unit.id);
                return (
                  <div
                    key={unit.id}
                    ref={isCurrentUnit ? currentUnitRef : undefined}
                    className={`eq-card overflow-hidden ${
                      isCurrentUnit ? "border-[var(--accent)]" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleUnit(unit.id, at)}
                      aria-expanded={open}
                      aria-label={`Unit ${nomor}: ${unit.title}, tingkatan ${unit.cefr}, ${unitDone} dari ${unitLessons.length} pelajaran selesai${isCurrentUnit ? ", posisi kamu di unit ini" : ""}${anyOpen ? "" : ", masih terkunci"}. Ketuk untuk ${open ? "menutup" : "membuka"} pelajarannya.`}
                      className="flex h-[63px] w-full items-center gap-3 px-3 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-[15px] font-bold"
                        style={{
                          background: unitComplete ? "var(--accent)" : isCurrentUnit ? "#ff9600" : anyOpen ? "var(--surface)" : "var(--locked)",
                          color: unitComplete || isCurrentUnit ? "#fff" : anyOpen ? "var(--accent-dark)" : "var(--locked-icon)",
                          border: anyOpen && !unitComplete && !isCurrentUnit ? "2px solid var(--accent)" : undefined,
                          boxShadow: `0 3px 0 ${unitComplete ? "var(--accent-dark)" : isCurrentUnit ? "#e08600" : anyOpen ? "var(--border)" : "var(--locked-shadow)"}`,
                        }}
                      >
                        {nomor}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[16px] font-bold leading-tight">
                          {unit.title}
                        </span>
                        <span className="block truncate text-[13px] font-semibold text-[var(--dim)]">
                          {isCurrentUnit
                            ? `Kamu di sini · ${current.title}`
                            : `Unit ${nomor} · ${unit.cefr} · ${unitDone}/${unitLessons.length} selesai · ${unit.desc}`}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-black ${
                          unitComplete
                            ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                            : anyOpen
                              ? "bg-[var(--surface2)] text-[var(--dim)]"
                              : "bg-[var(--locked)] text-[var(--locked-icon)]"}`}
                      >
                        {unitComplete ? "Tuntas" : anyOpen ? `${unitDone}/${unitLessons.length}` : "Terkunci"}
                      </span>
                      <ChevronDown
                        size={20}
                        aria-hidden="true"
                        className={`shrink-0 text-[var(--dim)] transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && (
                      <div className="border-t-2 border-[var(--border)] px-2 py-2">
                        <div className="grid gap-1.5">
                          {unitLessons.map((lesson, at) => {
                            const done = state.completed[lesson.id];
                            const unlocked = lessonUnlocked(lesson);
                            const isCurrent = !allDone && current.id === lesson.id;
                            const LessonIcon = done ? Check : unlocked ? Star : Lock;
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                aria-label={
                                  isCurrent
                                    ? `Kamu di sini: ${lesson.title}, bintang yang terbuka di posisimu. Ketuk untuk langkah yang sama dengan tombol Beranda.`
                                    : done
                                      ? `${lesson.title}, selesai, ${done.stars} bintang. Ketuk untuk mengulang.`
                                      : unlocked
                                        ? `${lesson.title}. Ketuk untuk mulai.`
                                        : `${lesson.title}, masih terkunci. Selesaikan pelajaran sebelumnya dulu.`
                                }
                                onClick={() => (isCurrent
                                  ? onTeacherStep()
                                  : unlocked || done
                                    ? onOpenLesson(lesson)
                                    : onLocked(`"${lesson.title}" masih terkunci. Perpustakaan terbuka sampai tingkatan yang sedang kamu pelajari; lanjutkan Jalur Kursus dulu, nanti unit ini terbuka sendiri.`))}
                                className={`flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left ${
                                  isCurrent
                                    ? "border-2 border-[var(--accent)] bg-[var(--good-bg)]"
                                    : "bg-[var(--surface2)]"}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                  style={{
                                    background: done ? "var(--accent)" : isCurrent ? "#ff9600" : unlocked ? "var(--surface)" : "var(--locked)",
                                    color: done || isCurrent ? "#fff" : unlocked ? "var(--accent-dark)" : "var(--locked-icon)",
                                    border: unlocked && !done && !isCurrent ? "2px solid var(--accent)" : undefined,
                                    "--node-shadow": done ? "var(--accent-dark)" : isCurrent ? "#e08600" : unlocked ? "var(--border)" : "var(--locked-shadow)",
                                  } as React.CSSProperties}
                                >
                                  <LessonIcon size={19} strokeWidth={2.6} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  {isCurrent && (
                                    <span className="block font-display text-[12px] font-bold uppercase tracking-wide text-[var(--accent-dark)]">
                                      Kamu di sini · {teacherStep.kind === "lesson" ? "mulai" : teacherStep.title}
                                    </span>
                                  )}
                                  <span className={`block font-display text-[15px] font-bold leading-tight ${done || unlocked ? "" : "text-[var(--dim)]"}`}>
                                    {at + 1}. {lesson.title}
                                  </span>
                                  <span className="block text-[12px] font-bold leading-tight text-[var(--dim)]">
                                    {isCurrent ? "Langkahmu sekarang" : done ? "Selesai · boleh diulang" : unlocked ? "Terbuka" : "Terkunci · selesaikan jalur dulu"}
                                  </span>
                                  {done && (
                                    <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
                                      {[1, 2, 3].map((n) => (
                                        <Star
                                          key={n}
                                          size={13}
                                          className={n <= done.stars ? "text-[var(--gold)]" : "text-[var(--border)]"}
                                          fill="currentColor"
                                        />
                                      ))}
                                    </span>
                                  )}
                                </span>
                                {isCurrent && <Mascot size={36} mood="happy" />}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-label={
                              unitComplete
                                ? state.exams[unit.id]?.passed
                                  ? `Ujian Pengulangan ${unit.title}, sudah lulus skor terbaik ${state.exams[unit.id]?.best}. Ketuk untuk mengulang ujian.`
                                  : unit.id === "u1"
                                    ? `Ujian Akhir Unit 1 ${unit.title} siap: 8 tugas dengan teman baru. Ketuk untuk mulai.`
                                    : `Ujian Pengulangan ${unit.title} siap: 12 soal campuran materi unit ini. Ketuk untuk mulai.`
                                : `Ujian Pengulangan ${unit.title} belum terbuka. Selesaikan ${unitLessons.length - unitDone} pelajaran lagi di unit ini.`
                            }
                            onClick={() =>
                              unitComplete
                                ? onExam(unit.id)
                                : onLocked(
                                    `Ujian Pengulangan terbuka setelah semua pelajaran unit "${unit.title}" selesai (${unitDone}/${unitLessons.length}). Belajar berikutnya tidak terkunci oleh ujian.`,
                                  )
                            }
                            className="flex w-full items-center gap-2.5 rounded-2xl bg-[var(--surface2)] px-2.5 py-2 text-left"
                          >
                            <span
                              aria-hidden="true"
                              className="node3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                              style={{
                                background: unitComplete ? "var(--gold)" : "var(--locked)",
                                color: unitComplete ? "#5c4300" : "var(--locked-icon)",
                                "--node-shadow": unitComplete ? "var(--gold-dark)" : "var(--locked-shadow)",
                              } as React.CSSProperties}
                            >
                              {unitComplete ? <GraduationCap size={20} /> : <Lock size={17} />}
                            </span>
                            <span className="min-w-0 flex-1 font-display text-[15px] font-bold leading-tight">
                              {unitComplete
                                ? state.exams[unit.id]?.passed
                                  ? `Ujian lulus · ${state.exams[unit.id]?.best} · ulangi?`
                                  : state.exams[unit.id]
                                    ? `Ujian Pengulangan · terakhir ${state.exams[unit.id]?.last}`
                                    : "Ujian Pengulangan · siap!"
                                : `Ujian Pengulangan · ${unitDone}/${unitLessons.length} pelajaran`}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Puncak di paling bawah: akhir tingkatan, bukan di atas */}
      <div className="mt-6 flex flex-col items-center rounded-3xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-center">
        <span
          className={`node3d flex h-[52px] w-[52px] items-center justify-center rounded-full ${
            allDone ? "text-[#5c4300]" : "text-[var(--locked-icon)]"
          }`}
          style={{
            background: allDone ? "var(--gold)" : "var(--locked)",
            "--node-shadow": allDone ? "var(--gold-dark)" : "var(--locked-shadow)",
          } as React.CSSProperties}
          aria-hidden="true"
        >
          <Crown size={26} />
        </span>
        <p className="mt-2 font-display text-[17px] font-bold leading-tight">
          {allDone ? "Puncak tercapai! Semua tingkatan selesai." : "Puncak: Mahir Berbahasa Inggris"}
        </p>
        <p className="mt-1 max-w-sm text-sm font-semibold text-[var(--dim)]">
          Sesudah Tingkatan C1 di atas. Menyelesaikan perpustakaan adalah fondasi
          kuat, bukan sertifikat C1 resmi.
        </p>
      </div>
    </div>
  );
}

