// Video Tutorial: kurasi video YouTube kreator sungguhan untuk pemula
// absolut (Kampung Inggris LC, Mr Bob Kampung Inggris, Belajar sama Bule,
// Miss Katty, Ritueli Daeli, Joesin, Naila Farhana, English Class by Tari,
// Aaron's English, Titik Nol, BBC Learning English, VOA Learning English,
// Bob the Canadian, English with Jennifer, mmmEnglish). Ini video MILIK
// MEREKA — tidak diunduh, tidak di-reupload, tidak diklaim sendiri.
// Diputar lewat embed resmi YouTube LANGSUNG DI DALAM aplikasi, sama
// seperti Belajar Psikologi: ketuk thumbnail -> pemutar dimuat di tempat
// yang sama dan langsung berputar (autoplay+playsinline), satu pemutar
// saja dalam satu waktu, musik latar dimatikan selama video jalan.
// Iframe baru dimuat saat diketuk, thumbnail kecil milik aplikasi dan
// lazy load, jadi HP tetap ringan. referrerPolicy strict-origin (bukan
// no-referrer): pemutar YouTube menolak jalan (error 153) bila asal
// halaman disembunyikan total.
// r17 audit metode: 22 video dipadatkan jadi 11. Yang dibuang bukan
// video jelek, tapi yang membuang waktu pemula: gudang 1000 kata
// 55 menit, 100 verb 30 menit, tiga penjelasan verb 1/2/3 yang sama,
// 15 menit nama huruf, 13 menit istilah part of speech, dan rutinitas
// yang diceritakan dua kali. Yang tinggal hanya yang pendek, bisa
// ditirukan, dan langsung dipakai di langkah berikutnya. Empat di
// antaranya muncul sendiri di jalur satu pintu pada titik yang tepat.
// Semua video diverifikasi 2026-12-21 dan dicek ULANG pada audit
// alur di hari yang sama: oEmbed resmi YouTube (judul, kanal),
// playableInEmbed=true, durasi persis, dan deskripsi videonya dibaca
// untuk menilai topik+level. Dua video diganti karena melompat level
// untuk pemula absolut: "16 Tenses" Titik Nol -> Present Continuous
// Kampung Inggris LC (tenses kedua di peta), dan IPA mmmEnglish
// (bahasa Inggris kecepatan normal level menengah, dulu keliru
// dilabeli "Inggris pelan") -> bunyi th bahasa Indonesia. Urutan tiap
// topik = urutan tonton dari termudah; gudang cicilan paling akhir.
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { Mascot, SpeechRow } from "./Mascot";
import { pronounceGuide } from "./pronounce";
import { setMusicEnabled, speak, stopSpeaking } from "./speech";
import { VIDEO_THUMBS } from "./video-thumbs";

export interface VideoTutorialItem {
  id: string;
  judul: string;
  kanal: string;
  detik: number;
  bahasa: "Indonesia" | "Inggris pelan";
  topik: string;
  unit: string;
  kenapa: string;
  poin: [string, string, string];
  latihan: string;
  /** Latihan asli di aplikasi yang dibuka tombol sesudah menonton. */
  praktik: string;
  praktikLabel: string;
}

export const VIDEO_TOPIK = [
  "Kosakata Dasar",
  "Verb 1, 2, 3",
  "Percakapan Dasar",
  "Pengucapan",
  "Grammar Dasar",
  "Listening Pemula",
] as const;

export const VIDEO_TUTORIAL: VideoTutorialItem[] = [
  // Urutan di dalam tiap topik adalah urutan tonton yang disarankan
  // (audit alur 2026-12-21): yang termudah dan terpendek dulu, video
  // gudang panjang untuk dicicil (1000 kata, 100 verb) paling akhir.
  // ---------- Kosakata Dasar ----------
  { id: "wgWIlZV1OII", judul: "Phrases English Speakers Use Every Day", kanal: "Learn English with Bob the Canadian", detik: 628, bahasa: "Inggris pelan", topik: "Kosakata Dasar", unit: "Unit Salam & Perkenalan",
    kenapa: "Bob bicara pelan dan jelas seperti guru sabar. Frasa utuh yang dipakai penutur asli tiap hari lebih berguna daripada kata lepas.",
    poin: ["Frasa sehari-hari penutur asli, bukan bahasa buku", "Diucapkan pelan supaya bisa ditirukan", "Hafalkan sebagai satu bongkahan kalimat"],
    latihan: "Tirukan 3 frasa favoritmu sampai lancar tanpa membaca, lalu pakai di Simulasi Percakapan.",
    praktik: "conversation", praktikLabel: "Simulasi percakapan" },
  // ---------- Verb 1, 2, 3 ----------
  { id: "fN0K-wrGIlk", judul: "Cara TERMUDAH Ngerti Verb 1, 2, 3, dan Verb ING - Basic English #9 | Belajar sama Bule", kanal: "Belajar sama Bule", detik: 376, bahasa: "Indonesia", topik: "Verb 1, 2, 3", unit: "Belajar Verb · Unit Kemarin & Masa Lalu",
    kenapa: "Mulai dari sini: cuma 6 menit, dijelaskan bahasa Indonesia santai tanpa grammar mumet, persis untuk yang sering ketuker verb 1/2/3.",
    poin: ["Verb 1 dipakai kapan", "Kenapa verb 2 itu masa lalu, dan verb 3 sebenarnya buat apa", "Kapan harus pakai verb + ING"],
    latihan: "Langsung buktikan: kuis Verb 1, 2, 3 di aplikasi ini, 8 soal saja.",
    praktik: "verb-bentuk", praktikLabel: "Kuis Verb 1, 2, 3" },
  // ---------- Percakapan Dasar ----------
  { id: "I_tRSrPru94", judul: "How to introduce yourself: Easy English Conversations 💬 Episode 1", kanal: "BBC Learning English", detik: 157, bahasa: "Inggris pelan", topik: "Percakapan Dasar", unit: "Unit Salam & Perkenalan",
    kenapa: "Cuma dua setengah menit dari BBC: apa yang benar-benar dikatakan penutur Inggris saat pertama bertemu. Pendek, asli, bisa diulang-ulang.",
    poin: ["Salam dan tanya nama versi penutur asli", "Percakapan mudah dengan beberapa presenter BBC", "Ada worksheet gratis di situs BBC"],
    latihan: "Jawab pertanyaan BBC-nya keras-keras: What's your name? Lalu Latihan Bicara.",
    praktik: "speaking", praktikLabel: "Latihan bicara" },
  { id: "_WVCYP6441g", judul: "Percakapan Bahasa Inggris Sehari-hari || Ungkapan Bahasa Inggris yang Sering Digunakan", kanal: "English Class by Tari", detik: 620, bahasa: "Indonesia", topik: "Percakapan Dasar", unit: "Unit Salam & Perkenalan · Kota & Arah",
    kenapa: "Dengar lalu tirukan ungkapan yang sering dipakai sehari-hari. Metodenya persis yang bikin mulut berani ngomong.",
    poin: ["Ungkapan percakapan sehari-hari", "Latihan mendengarkan dan menirukan", "Yang sering dipakai, jadi mudah dihafal"],
    latihan: "Putar ulang bagian favoritmu dan tirukan bersamaan (shadowing), lalu Latihan Bicara.",
    praktik: "speaking", praktikLabel: "Latihan bicara" },
  // ---------- Pengucapan ----------
  { id: "GpSvNpoq_js", judul: "CARA MENGUCAPKAN/PRONUNCIATION BUNYI \"th\" DALAM BAHASA INGGRIS", kanal: "MS S2's English", detik: 175, bahasa: "Indonesia", topik: "Pengucapan", unit: "Unit Suara & Alfabet · Bunyi yang Sering Tertukar",
    kenapa: "Bunyi th tidak ada di bahasa Indonesia, jadi think sering jadi tink dan thank jadi teng. Tiga menit bahasa Indonesia: th tipis dan th tebal, persis pelajaran Bunyi yang Sering Tertukar di peta.",
    poin: ["Dua bunyi th: tipis (think, thank) dan tebal (this, mother)", "Posisi lidah di antara gigi, bukan di gusi", "Kenapa simbol bunyi di kamus menolong"],
    latihan: "Ucapkan pelan di depan cermin: think, thank, three, lalu this, that, mother. Lanjut Latihan Bicara.",
    praktik: "speaking", praktikLabel: "Latihan bicara" },
  { id: "0kNMry0iRIk", judul: "3 RAHASIA PENGUCAPAN BAHASA INGGRIS", kanal: "Aaron’s English", detik: 194, bahasa: "Indonesia", topik: "Pengucapan", unit: "Semua unit · tombol suara tiap kata",
    kenapa: "Tiga menit yang menenangkan: pengucapan itu susah untuk semua murid, dan Aaron kasih 3 rahasia plus cara penutur asli sebenarnya menilai aksenmu.",
    poin: ["3 rahasia pengucapan yang baik", "Apa yang penutur asli pikirkan soal aksen", "Jelas lebih penting daripada terdengar bule"],
    latihan: "Latihan Bicara 6 soal: ucapkan pelan dan jelas, jangan buru-buru.",
    praktik: "speaking", praktikLabel: "Latihan bicara" },
  // ---------- Grammar Dasar ----------
  { id: "M7RWlZJSNKA", judul: "Eps 1 - Belajar Grammar Bahasa Inggris untuk Pemula: to be untuk present simple 01", kanal: "Ritueli Daeli", detik: 429, bahasa: "Indonesia", topik: "Grammar Dasar", unit: "Unit Salam & Perkenalan · Keluarga & Rumah",
    kenapa: "Kelas grammar dari nol, episode pertama: am/is/are. Ritueli mengajar pelan dan urut seperti guru sungguhan, ada kuisnya juga.",
    poin: ["To be (am, is, are) untuk present simple", "Pasangan subjek yang benar", "Episode 1 dari kelas grammar berurutan"],
    latihan: "Buat 5 kalimat I am / She is / They are tentang keluargamu, lalu Grammar Training.",
    praktik: "grammar", praktikLabel: "Latihan grammar" },
  { id: "pGkmRjXiKq4", judul: "Pengertian dan Penggunaan Present Continuous Tense | TEATU with Mr Diaz - Kampung Inggris LC", kanal: "Kampung Inggris LC - Language Center", detik: 662, bahasa: "Indonesia", topik: "Grammar Dasar", unit: "Unit Rutinitas & Waktu · Sedang Apa?",
    kenapa: "Tenses kedua yang kamu temui di peta, bukan enam belas sekaligus: sedang terjadi sekarang (I am learning). Mr Diaz Kampung Inggris LC menjelaskan pengertian dan pemakaiannya bahasa Indonesia.",
    poin: ["Present continuous untuk yang sedang terjadi sekarang", "Rumusnya: am/is/are + verb-ing", "Beda dengan kebiasaan sehari-hari (simple present)"],
    latihan: "Sebutkan 3 hal yang sedang terjadi di sekitarmu: I am sitting. She is cooking. Lalu Grammar Training.",
    praktik: "grammar", praktikLabel: "Latihan grammar" },
  // ---------- Listening Pemula ----------
  { id: "WR9_nsLyaEY", judul: "Let's Learn English Lesson 1 - Welcome!", kanal: "VOA Learning English", detik: 230, bahasa: "Inggris pelan", topik: "Listening Pemula", unit: "Unit Salam & Perkenalan",
    kenapa: "Serial pemula VOA yang memang dibuat untuk yang mulai dari nol: bicara sangat pelan, kata terbatas, cerita bersambung Anna.",
    poin: ["Pelajaran 1: salam dan sambutan", "Bahasa Inggris pelan khusus pemula", "Cerita pendek yang gampang diikuti"],
    latihan: "Tonton sekali tanpa subtitle, sekali dengan subtitle. Lalu Listening Lab.",
    praktik: "listening", praktikLabel: "Listening Lab" },
  { id: "1-U7o9xjWQc", judul: "Let's Learn English Lesson 2: Hello, I'm Anna!", kanal: "VOA Learning English", detik: 240, bahasa: "Inggris pelan", topik: "Listening Pemula", unit: "Unit Salam & Perkenalan",
    kenapa: "Lanjutannya langsung: Anna memperkenalkan diri. Empat menit listening yang tidak membuat kuping menyerah.",
    poin: ["Perkenalan diri dalam cerita", "Kalimat pendek diulang dengan jelas", "Kosakata salam yang sama dengan unit 1"],
    latihan: "Tirukan kalimat Anna dengan namamu sendiri, lalu Listening Lab.",
    praktik: "listening", praktikLabel: "Listening Lab" },
  { id: "bq6GBbh3uhU", judul: "How to talk about your daily routine: Easy English Conversations 💬 Episode 4", kanal: "BBC Learning English", detik: 297, bahasa: "Inggris pelan", topik: "Listening Pemula", unit: "Unit Rutinitas & Waktu · Makanan & Minuman",
    kenapa: "Presenter BBC cerita kegiatan dan sarapan mereka dengan verb dasar. Listening asli yang tetap mudah.",
    poin: ["Verb dasar rutinitas harian", "Apa yang mereka makan saat sarapan", "Pertanyaan untuk kamu jawab sendiri"],
    latihan: "Jawab: What do you do every day? What do you eat for breakfast? Lalu Listening Lab.",
    praktik: "listening", praktikLabel: "Listening Lab" },
];

const durasi = (d: number) =>
  d >= 3600
    ? `${Math.floor(d / 3600)} jam ${Math.round((d % 3600) / 60)} mnt`
    : `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

function KartuVideo({
  v, urutan, aktif, onPutar, onTutup, onPraktik, onRangkuman,
}: {
  v: VideoTutorialItem;
  /** Posisi dalam topiknya: 1 = tonton ini dulu. */
  urutan: number;
  aktif: boolean;
  onPutar: () => void;
  onTutup: () => void;
  onPraktik: (id: string) => void;
  onRangkuman: () => void;
}) {
  // Diputar di tempat: autoplay supaya satu ketukan langsung jalan,
  // playsinline supaya tidak dilempar ke aplikasi/layar lain di HP,
  // subtitle dinyalakan untuk video bahasa Inggris.
  const sumber = `https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&hl=id${v.bahasa === "Inggris pelan" ? "&cc_load_policy=1" : ""}`;
  return (
    <article className="eq-card overflow-hidden">
      <div className="relative w-full" style={{ aspectRatio: "16/9", background: "#1d2b16" }}>
        {aktif ? (
          <>
            <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm font-extrabold text-white/85">
              Memuat pemutar… butuh internet ya.
            </p>
            {/* Embed resmi TANPA atribut sandbox dan TANPA lazy:
                pemutar YouTube menolak jalan di iframe sandboxed, dan
                iframe ini hanya dibuat sesudah diketuk, jadi lazy
                cuma menunda. Di website, CSP wajib mengizinkan
                frame-src https://www.youtube.com (dulu tidak ada —
                itu sebabnya semua video gagal dibuka). */}
            <iframe
              className="absolute inset-0 h-full w-full"
              title={v.judul}
              src={sumber}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </>
        ) : (
          <button
            type="button"
            className="absolute inset-0 h-full w-full"
            aria-label={`Tonton di sini: ${v.judul} dari ${v.kanal}, ${durasi(v.detik)}`}
            onClick={onPutar}
          >
            <img
              src={VIDEO_THUMBS[v.id]}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ff4b4b] pl-1 text-white shadow-lg" style={{ boxShadow: "0 4px 0 #d33131" }}>
                <Play size={30} fill="currentColor" />
              </span>
            </span>
            <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-black text-white">{durasi(v.detik)}</span>
            <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-black text-white">{v.bahasa}</span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1.5 px-4 py-3">
        <h3 className="font-display text-[17px] font-bold leading-tight">{v.judul}</h3>
        <p className="text-xs font-black uppercase tracking-wide text-[var(--accent-dark)]">
          {v.kanal} · {durasi(v.detik)}
        </p>
        <p className="text-xs font-bold text-[var(--dim)]">
          <span className="mr-1.5 rounded-md bg-[var(--surface2)] px-1.5 py-0.5 font-black text-[var(--accent-dark)]">
            {urutan === 1 ? "Tonton dulu" : `Urutan ke-${urutan}`}
          </span>
          {v.topik} · Nyambung ke: {v.unit}
        </p>
        {aktif && (
          <button
            type="button"
            onClick={onTutup}
            className="btn3d mt-1 flex items-center gap-1.5 self-start rounded-2xl bg-[var(--surface2)] px-3.5 py-2 font-display text-sm font-bold"
            style={{ "--btn-shadow": "var(--border)" } as React.CSSProperties}
          >
            <X size={16} /> Tutup pemutar
          </button>
        )}
        {RANGKUMAN_QORI[v.id] && (
          <button
            type="button"
            data-sound="primary"
            onClick={onRangkuman}
            aria-label={`Rangkuman Qori bahasa Indonesia untuk ${v.judul}`}
            className="btn3d mt-1 flex min-h-12 w-full items-center gap-2.5 rounded-2xl bg-[var(--blue)] px-3.5 py-2 text-left text-white"
            style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
          >
            <Mascot size={38} mood="encourage" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-display text-[15.5px] font-bold">{v.bahasa === "Inggris pelan" ? "Belum bisa bahasa Inggris? Rangkuman Qori dulu" : "Rangkuman Qori ±2 menit"}</span>
              <span className="block text-xs font-bold text-white/90">Papan animasi + narasi Indonesia ±2 menit, kata kunci, tirukan, latihan kecil — baru video aslinya.</span>
            </span>
            <Play size={20} fill="currentColor" className="shrink-0" />
          </button>
        )}
        <p className="text-sm font-semibold leading-snug"><strong>Kenapa Qori memilihnya:</strong> {v.kenapa}</p>
        <ul className="flex flex-col gap-0.5">
          {v.poin.map((p) => (
            <li key={p} className="flex gap-2 text-sm font-semibold">
              <span aria-hidden="true" className="text-[var(--accent-dark)]">●</span>{p}
            </li>
          ))}
        </ul>
        <p className="text-sm font-semibold text-[var(--dim)]"><strong>Sesudah nonton:</strong> {v.latihan}</p>
        <button
          type="button"
          data-sound="primary"
          onClick={() => onPraktik(v.praktik)}
          aria-label={`Latihan sesudah menonton ${v.judul}: ${v.praktikLabel}`}
          className="btn3d mt-1.5 flex h-11 items-center justify-center gap-2 self-start rounded-2xl bg-[var(--accent)] px-4 font-display font-bold text-white"
        >
          <Play size={18} fill="currentColor" /> {v.praktikLabel}
        </button>
        {v.bahasa === "Inggris pelan" && (
          <p className="text-xs font-bold text-[var(--dim)]">
            Bahasa Inggris pelan — subtitle kunyalakan sendiri; bila masih Inggris, ketuk tombol CC di pemutar lalu pilih Indonesia bila tersedia.
          </p>
        )}
        <p className="text-xs font-bold text-[var(--dim)]">
          Video milik {v.kanal}, diputar di sini lewat pemutar resmi YouTube — kamu tidak perlu pindah aplikasi.{" "}
          <a className="underline" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
            Sumbernya
          </a>{" "}hanya cadangan bila pemutar tidak jalan.
        </p>
      </div>
    </article>
  );
}

export function VideoTutorial({
  onClose, onPraktik, musicOn, musicVolume, onPlayingChange, focusVideoId, onTeacherDone,
}: {
  onClose: () => void;
  onPraktik: (id: string) => void;
  musicOn: boolean;
  musicVolume: number;
  /** Video sedang berputar: waktu nonton dihitung target harian. */
  onPlayingChange?: (playing: boolean) => void;
  /** Jalur satu pintu: tampilkan satu video ini saja, tanpa memilih-milih. */
  focusVideoId?: string;
  onTeacherDone?: () => void;
}) {
  const [pilih, setPilih] = useState<string>("semua");
  const [diputar, setDiputar] = useState<string | null>(null); // satu pemutar saja, HP tetap ringan
  const [rangkuman, setRangkuman] = useState<string | null>(null); // Rangkuman Qori (r20)
  const musikRef = useRef({ musicOn, musicVolume });
  musikRef.current = { musicOn, musicVolume };

  // Video jalan = musik latar mati (pengaturanmu tidak diubah);
  // pemutar ditutup / layar ditinggalkan = musik kembali seperti semula.
  useEffect(() => {
    if (diputar) {
      stopSpeaking();
      setMusicEnabled(false, musikRef.current.musicVolume);
    } else if (musikRef.current.musicOn) {
      setMusicEnabled(true, musikRef.current.musicVolume);
    }
    onPlayingChange?.(Boolean(diputar || rangkuman));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diputar, rangkuman]);
  useEffect(() => () => {
    onPlayingChange?.(false);
    if (musikRef.current.musicOn) setMusicEnabled(true, musikRef.current.musicVolume);
  }, []);

  const fokus = focusVideoId ? VIDEO_TUTORIAL.filter((v) => v.id === focusVideoId) : null;
  const kelompok = fokus && fokus.length > 0
    ? [{ topik: "Video langkah ini", daftar: fokus }]
    : pilih === "semua"
    ? VIDEO_TOPIK.map((t) => ({ topik: t as string, daftar: VIDEO_TUTORIAL.filter((v) => v.topik === t) }))
    : [{ topik: pilih, daftar: VIDEO_TUTORIAL.filter((v) => v.topik === pilih) }];

  return (
    <div className="eq-fixed-screen fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-32 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">Video Tutorial</h2>
          <p className="font-semibold text-[var(--dim)]">
            {VIDEO_TUTORIAL.length} video pilihan dari guru sungguhan, untuk pemula dari nol.
          </p>

          <div className="mt-4">
            <SpeechRow guide="qori" mood="encourage" size={56}>
              <p className="font-semibold leading-snug">
                Ini video <strong>milik kreatornya</strong> — Kampung Inggris, BBC, VOA, dan kawan-kawan —
                tapi <strong>diputar langsung di sini</strong>. Ketuk gambarnya, videonya jalan di tempat itu juga,
                tidak usah pindah ke YouTube. Baru dimuat saat diketuk, jadi tetap ringan. Butuh internet ya.
                Tiap topik sudah kuurutkan dari yang termudah — mulai dari yang bertanda Tonton dulu. Video yang bahasa Inggris kubuatkan Rangkuman Qori: papan animasi bernarasi Indonesia dulu, baru video aslinya. Satu video sehari, lalu latihannya, itu saja.
              </p>
            </SpeechRow>
          </div>

          {!fokus && (<div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Pilih topik video">
            {[["semua", "Semua"], ...VIDEO_TOPIK.map((t) => [t, t])].map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={pilih === id}
                onClick={() => { setDiputar(null); setPilih(id ?? "semua"); }}
                className="btn3d rounded-2xl px-3.5 py-2 font-display text-sm font-bold"
                style={pilih === id
                  ? { background: "var(--accent)", color: "#fff" }
                  : { background: "var(--surface)", border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}
              >
                {label}
              </button>
            ))}
          </div>)}

          {kelompok.map(({ topik, daftar }) => (
            <section key={topik} className="mt-6" aria-label={`Video ${topik}`}>
              <h3 className="font-display text-xl font-bold">{topik}</h3>
              <div className="mt-2.5 flex flex-col gap-3.5">
                {daftar.map((v, i) => (
                  <KartuVideo
                    key={v.id}
                    v={v}
                    urutan={i + 1}
                    aktif={diputar === v.id}
                    onPutar={() => setDiputar(v.id)}
                    onTutup={() => setDiputar(null)}
                    onPraktik={onPraktik}
                    onRangkuman={() => { setDiputar(null); setRangkuman(v.id); }}
                  />
                ))}
              </div>
            </section>
          ))}
          {fokus && onTeacherDone && (
            <button
              type="button"
              data-sound="primary"
              onClick={onTeacherDone}
              className="btn3d mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold text-white"
            >
              Sudah kutirukan · Lanjut
            </button>
          )}
        </div>
      </div>
      {rangkuman && (() => {
        const v = VIDEO_TUTORIAL.find((x) => x.id === rangkuman);
        return v ? (
          <PemutarRangkuman
            v={v}
            onClose={() => setRangkuman(null)}
            onPraktik={(id) => { setRangkuman(null); onPraktik(id); }}
            onTontonAsli={() => { setRangkuman(null); setDiputar(v.id); }}
          />
        ) : null;
      })()}
    </div>
  );
}


// ---------------------------------------------------------------------------
// r20: RANGKUMAN QORI untuk video berbahasa Inggris.
// Keluhan/tugas pengguna: avatar bertugas membuat rangkuman video
// berbahasa Inggris supaya yang belum bisa bahasa Inggris tetap bisa
// belajar. Video asli TETAP ada dan diputar di dalam aplikasi; ini
// pendampingnya, seperti rangkuman papan Saka di Belajar Psikologi:
// papan tulis animasi satu layar HP, narasi bahasa Indonesia sederhana
// (suara perangkat, subtitle selalu tampil), penjelasan langkah demi
// langkah, kata kunci Inggris + arti + cara baca + tombol dengar,
// kalimat contoh untuk ditirukan, lalu latihan singkat — dan sesudah
// itu latihan Inggris aslinya tetap dibuka, tidak dihilangkan.
// Jujur soal isi: ini rangkuman INTI pelajarannya (topik, poin, dan
// bekal kata yang memang diajarkan video itu, dari judul/deskripsi
// resmi dan pengecekan 2026-12-21), BUKAN terjemahan kata per kata
// dan bukan transkrip videonya. Video berbahasa Indonesia juga diberi
// rangkuman yang sama, supaya bisa diulang cepat tanpa internet.
// Ringan: tanpa file video, tanpa internet, hanya teks + suara HP.
interface RangkumanQori {
  inti: string;
  langkah: { judul: string; narasi: string; papan: string[] }[];
  kata: { en: string; id: string }[];
  contoh: { en: string; id: string }[];
  soal: { tanya: string; pilihan: string[]; benar: number; jelas: string }[];
}

export const RANGKUMAN_QORI: Record<string, RangkumanQori> = {
  // Bob the Canadian — frasa sehari-hari
  wgWIlZV1OII: {
    inti: "Bob mengajarkan frasa utuh yang dipakai penutur asli tiap hari. Rahasianya: hafalkan satu kalimat utuh, bukan kata satu-satu.",
    langkah: [
      { judul: "1. Frasa utuh, bukan kata lepas",
        narasi: "Penutur asli tidak menyusun kalimat dari kata satu-satu. Mereka memakai bongkahan yang sudah jadi. Kamu juga: hafalkan kalimatnya utuh, langsung bisa dipakai.",
        papan: ["Kata lepas = lambat, mikir dulu", "Frasa utuh = langsung keluar", "Tirukan bunyinya, bukan ejaannya"] },
      { judul: "2. Menyapa dengan sopan",
        narasi: "Bagian awal selalu sapaan. Tanya kabar dengan santai, lalu bilang senang bertemu. Dua kalimat ini membuka hampir semua percakapan.",
        papan: ["How's it going? = Gimana kabarnya?", "Nice to meet you. = Senang bertemu kamu."] },
      { judul: "3. Minta tolong & berterima kasih",
        narasi: "Kata please membuat permintaan jadi sopan. Sesudah dibantu, ucapkan terima kasih banyak. Kecil, tapi orang langsung senang membantumu.",
        papan: ["Can I have water, please?", "= Boleh minta air, tolong?", "Thank you so much. = Terima kasih banyak."] },
      { judul: "4. Menutup percakapan",
        narasi: "Terakhir, cara pamit yang ramah. Sampai jumpa nanti, dan jaga diri baik-baik. Sekarang kamu punya awal, isi, dan akhir percakapan.",
        papan: ["See you later! = Sampai jumpa nanti!", "Take care. = Jaga diri ya."] },
    ],
    kata: [
      { en: "How's it going?", id: "Gimana kabarnya? (santai)" },
      { en: "Nice to meet you", id: "Senang bertemu kamu" },
      { en: "please", id: "tolong / silakan" },
      { en: "Thank you so much", id: "Terima kasih banyak" },
      { en: "See you later", id: "Sampai jumpa nanti" },
    ],
    contoh: [
      { en: "Hi! How's it going?", id: "Hai! Gimana kabarnya?" },
      { en: "Can I have water, please?", id: "Boleh minta air, tolong?" },
      { en: "Thank you so much. See you later!", id: "Terima kasih banyak. Sampai jumpa!" },
    ],
    soal: [
      { tanya: "Kamu mau minta air dengan sopan. Yang mana?", pilihan: ["Give me water.", "Can I have water, please?", "Water now."], benar: 1, jelas: "Can I have … , please? itu rumus minta yang sopan." },
      { tanya: "“See you later!” artinya…", pilihan: ["Sampai jumpa nanti", "Aku tidak tahu", "Selamat pagi"], benar: 0, jelas: "See you later = sampai jumpa nanti." },
    ],
  },
  // BBC — memperkenalkan diri
  I_tRSrPru94: {
    inti: "Presenter BBC menunjukkan apa yang benar-benar dikatakan orang Inggris saat pertama kali bertemu: salam, tanya nama, sebut namamu.",
    langkah: [
      { judul: "1. Salam dulu",
        narasi: "Pertama, sapa orangnya. Hello itu sopan untuk siapa saja, hi itu santai untuk teman. Senyum, lalu sapa. Sesederhana itu.",
        papan: ["Hello! = Halo! (sopan)", "Hi! = Hai! (santai)"] },
      { judul: "2. Tanya namanya",
        narasi: "Lalu tanya namanya. Satu pertanyaan yang akan kamu pakai seumur hidup. Dengarkan di papan, lalu tirukan bunyinya pelan-pelan.",
        papan: ["What's your name?", "= Siapa namamu?", "what's = what is (digabung)"] },
      { judul: "3. Sebut namamu",
        narasi: "Jawab dengan pendek saja. Cukup bilang I am, lalu namamu. Tidak perlu kalimat panjang. Orang Inggris memang menjawab sependek itu.",
        papan: ["I'm Anna. = Aku Anna.", "My name is Anna. = Namaku Anna.", "I'm = I am"] },
      { judul: "4. Tutup dengan ramah",
        narasi: "Terakhir, bilang senang bertemu. Itu tanda kamu ramah. Sekarang kamu bisa berkenalan penuh dalam bahasa Inggris, empat langkah saja.",
        papan: ["Nice to meet you!", "= Senang bertemu kamu!"] },
    ],
    kata: [
      { en: "hello", id: "halo (sopan)" },
      { en: "What's your name?", id: "Siapa namamu?" },
      { en: "I'm …", id: "Aku … (nama)" },
      { en: "my name", id: "namaku" },
      { en: "friend", id: "teman" },
    ],
    contoh: [
      { en: "Hello! What's your name?", id: "Halo! Siapa namamu?" },
      { en: "I'm Budi. Nice to meet you!", id: "Aku Budi. Senang bertemu kamu!" },
      { en: "What's your friend's name?", id: "Siapa nama temanmu?" },
    ],
    soal: [
      { tanya: "Orang bertanya: “What's your name?” Kamu jawab…", pilihan: ["I'm fine.", "I'm Budi.", "Thank you."], benar: 1, jelas: "Ditanya nama, jawab I'm + namamu." },
      { tanya: "“I'm” itu gabungan dari…", pilihan: ["I am", "I me", "It is"], benar: 0, jelas: "I'm = I am. Orang Inggris suka menggabungkan kata." },
    ],
  },
  // VOA Lesson 1 — Welcome
  WR9_nsLyaEY: {
    inti: "Cerita Anna dimulai: dia baru tiba dan disambut orang-orang. Kamu belajar salam dan kata sambutan yang paling dasar, diucapkan sangat pelan.",
    langkah: [
      { judul: "1. Anna baru tiba",
        narasi: "Anna baru datang ke tempat baru, sama seperti kamu yang baru mulai bahasa Inggris. Dia juga belum bisa apa-apa. Jadi jangan takut, kamu belajar bareng Anna.",
        papan: ["Anna = pemula, seperti kamu", "Bicaranya sangat pelan", "Kata-katanya sedikit & diulang"] },
      { judul: "2. Kata sambutan",
        narasi: "Orang menyambut Anna dengan kata welcome. Artinya selamat datang. Kalau kamu menyambut tamu, satu kata ini sudah cukup membuat mereka senang.",
        papan: ["Welcome! = Selamat datang!", "Hello! = Halo!"] },
      { judul: "3. Terima kasih & tolong",
        narasi: "Dua kata ajaib di semua bahasa: terima kasih dan tolong. Anna memakainya terus, dan orang-orang jadi mau membantunya.",
        papan: ["Thank you. = Terima kasih.", "Please. = Tolong / silakan."] },
      { judul: "4. Cara menontonnya",
        narasi: "Tonton video aslinya sekali tanpa subtitle, dengarkan saja. Lalu sekali lagi dengan subtitle. Kupingmu akan kaget: ternyata kamu paham banyak.",
        papan: ["1× tanpa subtitle (dengar)", "1× dengan subtitle (cek)", "Tirukan kalimat Anna keras-keras"] },
    ],
    kata: [
      { en: "welcome", id: "selamat datang" },
      { en: "hello", id: "halo" },
      { en: "thank you", id: "terima kasih" },
      { en: "please", id: "tolong / silakan" },
      { en: "goodbye", id: "selamat tinggal" },
    ],
    contoh: [
      { en: "Hello! Welcome!", id: "Halo! Selamat datang!" },
      { en: "Thank you very much.", id: "Terima kasih banyak." },
      { en: "Goodbye! See you!", id: "Selamat tinggal! Sampai jumpa!" },
    ],
    soal: [
      { tanya: "Tamu datang ke rumahmu. Kamu bilang…", pilihan: ["Goodbye!", "Welcome!", "Sorry!"], benar: 1, jelas: "Welcome = selamat datang." },
      { tanya: "“Thank you” artinya…", pilihan: ["Tolong", "Selamat tinggal", "Terima kasih"], benar: 2, jelas: "Thank you = terima kasih." },
    ],
  },
  // VOA Lesson 2 — Hello, I'm Anna
  "1-U7o9xjWQc": {
    inti: "Anna memperkenalkan diri dan berkenalan dengan orang baru. Kalimatnya pendek-pendek dan diulang jelas, persis yang kamu butuhkan untuk berkenalan.",
    langkah: [
      { judul: "1. Anna menyebut namanya",
        narasi: "Anna berani mulai duluan: halo, aku Anna. Berani mulai itu separuh kemenangan. Kalimatnya cuma tiga kata, kamu pasti bisa.",
        papan: ["Hello, I'm Anna.", "= Halo, aku Anna.", "Ganti Anna dengan namamu!"] },
      { judul: "2. Gantian bertanya",
        narasi: "Percakapan itu gantian. Sesudah menyebut namamu, tanya nama orang itu. Begitu caranya percakapan tidak berhenti di tengah.",
        papan: ["What's your name?", "= Siapa namamu?", "Dengarkan jawabannya baik-baik"] },
      { judul: "3. Senang bertemu",
        narasi: "Sesudah tahu namanya, bilang senang bertemu. Sebut lagi namanya kalau bisa, orang senang namanya diingat.",
        papan: ["Nice to meet you.", "= Senang bertemu kamu."] },
      { judul: "4. Kamu yang jadi Anna",
        narasi: "Sekarang giliranmu. Ucapkan kalimat Anna dengan namamu sendiri, keras-keras, tiga kali. Mulut yang sudah pernah mengucapkan tidak akan kaku lagi.",
        papan: ["Hello, I'm _____.", "What's your name?", "Nice to meet you!"] },
    ],
    kata: [
      { en: "I'm Anna", id: "Aku Anna" },
      { en: "name", id: "nama" },
      { en: "What's your name?", id: "Siapa namamu?" },
      { en: "nice", id: "senang / baik" },
      { en: "meet", id: "bertemu" },
    ],
    contoh: [
      { en: "Hello, I'm Sari.", id: "Halo, aku Sari." },
      { en: "What's your name?", id: "Siapa namamu?" },
      { en: "Nice to meet you, Anna!", id: "Senang bertemu kamu, Anna!" },
    ],
    soal: [
      { tanya: "Kamu mau memperkenalkan diri. Mulainya…", pilihan: ["Hello, I'm Sari.", "Goodbye, Sari.", "Thank you, name."], benar: 0, jelas: "Hello, I'm + namamu. Itu saja." },
      { tanya: "Sesudah tahu nama orang, yang ramah diucapkan…", pilihan: ["What's this?", "Nice to meet you!", "I don't know."], benar: 1, jelas: "Nice to meet you = senang bertemu kamu." },
    ],
  },
  // BBC — rutinitas harian
  bq6GBbh3uhU: {
    inti: "Presenter BBC bercerita kegiatan mereka tiap hari dan sarapan mereka. Kamu belajar kata kerja rutinitas dan rumus cerita kebiasaan.",
    langkah: [
      { judul: "1. Rumus kebiasaan",
        narasi: "Untuk kebiasaan tiap hari, rumusnya gampang: aku, lalu kata kerjanya apa adanya. Tidak ada tambahan apa-apa. Ini rumus yang paling sering kamu pakai.",
        papan: ["I + verb = kebiasaanku", "I get up. I eat. I work.", "every day = setiap hari"] },
      { judul: "2. Pagi hari",
        narasi: "Cerita mereka mulai dari pagi: bangun, lalu sarapan. Dua kata kerja ini kamu lakukan tiap hari, jadi gampang diingat.",
        papan: ["get up = bangun tidur", "eat breakfast = sarapan", "drink coffee = minum kopi"] },
      { judul: "3. Siang sampai malam",
        narasi: "Lalu kerja atau belajar, pulang, dan tidur. Urutkan harimu sendiri seperti itu, dan kamu sudah bisa bercerita satu hari penuh.",
        papan: ["go to work = berangkat kerja", "go home = pulang", "sleep = tidur"] },
      { judul: "4. Giliranmu menjawab",
        narasi: "Di video, BBC bertanya padamu: kamu ngapain tiap hari, dan sarapan apa. Jawab keras-keras dengan rumus tadi. Salah tidak apa-apa, yang penting mulut bergerak.",
        papan: ["What do you do every day?", "I get up. I eat rice. I work."] },
    ],
    kata: [
      { en: "every day", id: "setiap hari" },
      { en: "get up", id: "bangun tidur" },
      { en: "breakfast", id: "sarapan" },
      { en: "go to work", id: "berangkat kerja" },
      { en: "sleep", id: "tidur" },
    ],
    contoh: [
      { en: "I get up every day.", id: "Aku bangun setiap hari." },
      { en: "I eat rice for breakfast.", id: "Aku makan nasi untuk sarapan." },
      { en: "I go to work. I sleep at night.", id: "Aku berangkat kerja. Aku tidur malam hari." },
    ],
    soal: [
      { tanya: "“Aku sarapan tiap hari” yang benar…", pilihan: ["I eats breakfast every day.", "I eat breakfast every day.", "I am eat breakfast."], benar: 1, jelas: "Sesudah I, verb-nya apa adanya: I eat." },
      { tanya: "“get up” artinya…", pilihan: ["Tidur", "Pulang", "Bangun tidur"], benar: 2, jelas: "Get up = bangun tidur." },
    ],
  },
  // ---- Video berbahasa Indonesia: rangkuman Qori juga ada, supaya
  // bisa diulang cepat tanpa internet dan latihannya tetap nyambung. ----
  "fN0K-wrGIlk": {
    inti: "Belajar sama Bule menjelaskan verb satu, dua, tiga, dan verb ing dengan cara paling sederhana. Kuncinya bukan hafal tabel, tapi tahu kapan memakainya.",
    langkah: [
      { judul: "1. Verb 1 = sekarang & kebiasaan", narasi: "Verb satu itu bentuk dasar. Dipakai untuk kebiasaan dan sesudah kata can atau will. Contohnya go, eat, dan learn.", papan: ["I go to work every day.", "I can learn. (can + verb 1)"] },
      { judul: "2. Verb 2 = kemarin, sudah lewat", narasi: "Verb dua untuk masa lalu yang sudah selesai. Go berubah jadi went, eat jadi ate. Cerita kemarin selalu pakai verb dua.", papan: ["Yesterday I went home.", "go → went · eat → ate"] },
      { judul: "3. Verb 3 = pasangan have", narasi: "Verb tiga tidak jalan sendiri. Dia selalu ditemani have atau has, untuk bilang sudah pernah. I have eaten, aku sudah makan.", papan: ["have/has + verb 3", "I have eaten. = Aku sudah makan."] },
      { judul: "4. Verb + ING = sedang", narasi: "Kalau ada ing, artinya sedang terjadi. Pasangannya am, is, atau are. I am learning, aku sedang belajar.", papan: ["am/is/are + verb-ing", "I am learning now."] },
    ],
    kata: [
      { en: "go, went, gone", id: "pergi (1/2/3)" }, { en: "eat, ate, eaten", id: "makan (1/2/3)" },
      { en: "yesterday", id: "kemarin" }, { en: "already", id: "sudah" }, { en: "now", id: "sekarang" },
    ],
    contoh: [
      { en: "I go to work every day.", id: "Aku berangkat kerja tiap hari." },
      { en: "Yesterday I went home.", id: "Kemarin aku pulang." },
      { en: "I am learning English now.", id: "Aku sedang belajar bahasa Inggris sekarang." },
    ],
    soal: [
      { tanya: "“Kemarin aku pulang” yang benar…", pilihan: ["Yesterday I go home.", "Yesterday I went home.", "Yesterday I gone home."], benar: 1, jelas: "Kemarin = verb 2: went." },
      { tanya: "Verb 3 selalu ditemani…", pilihan: ["can", "have / has", "yesterday"], benar: 1, jelas: "have/has + verb 3, misalnya I have eaten." },
    ],
  },
  _WVCYP6441g: {
    inti: "English Class by Tari melatih ungkapan percakapan sehari-hari dengan cara dengar lalu tirukan. Metodenya yang membuat mulut berani ngomong.",
    langkah: [
      { judul: "1. Dengar dulu, jangan baca", narasi: "Dengarkan ungkapannya sekali tanpa membaca. Kuping dulu yang bekerja, seperti anak kecil belajar bicara.", papan: ["Dengar → tirukan → baru baca"] },
      { judul: "2. Tirukan bersamaan", narasi: "Putar ulang dan ucapkan bersamaan dengan suaranya. Ini namanya shadowing, bayangan. Tempo dan bunyimu ikut jadi benar.", papan: ["Shadowing = ngomong bareng suara", "Pelan tidak apa-apa"] },
      { judul: "3. Ungkapan yang sering dipakai", narasi: "Yang dilatih cuma ungkapan sehari-hari: menyapa, minta tolong, bilang tidak paham. Sedikit tapi kepakai terus.", papan: ["Excuse me. = Permisi.", "I don't understand. = Aku tidak paham."] },
      { judul: "4. Ulangi besok", narasi: "Satu kali tidak cukup. Ulangi bagian yang sama besok dan lusa. Pengulangan itulah yang membuat nempel.", papan: ["Hari ini → besok → 3 hari lagi"] },
    ],
    kata: [
      { en: "excuse me", id: "permisi" }, { en: "I don't understand", id: "aku tidak paham" },
      { en: "slowly, please", id: "pelan-pelan ya" }, { en: "again", id: "lagi / sekali lagi" }, { en: "help me", id: "tolong aku" },
    ],
    contoh: [
      { en: "Excuse me, can you help me?", id: "Permisi, bisa tolong aku?" },
      { en: "Sorry, I don't understand.", id: "Maaf, aku tidak paham." },
      { en: "Slowly, please. Again, please.", id: "Pelan-pelan ya. Sekali lagi ya." },
    ],
    soal: [
      { tanya: "Kamu tidak paham omongan orang. Bilang…", pilihan: ["I don't understand.", "I am understand no.", "Understand me."], benar: 0, jelas: "I don't understand = aku tidak paham." },
      { tanya: "Shadowing itu…", pilihan: ["Membaca diam-diam", "Mengucapkan bersamaan dengan suara", "Menghafal ejaan"], benar: 1, jelas: "Shadowing = ngomong bareng suaranya seperti bayangan." },
    ],
  },
  GpSvNpoq_js: {
    inti: "Bunyi th tidak ada di bahasa Indonesia, jadi think sering jadi tink. Video ini menunjukkan posisi lidah yang benar untuk dua bunyi th.",
    langkah: [
      { judul: "1. Lidah di antara gigi", narasi: "Rahasianya cuma posisi lidah: ujung lidah menyentuh gigi atas, bukan gusi. Aneh rasanya awalnya, itu normal.", papan: ["Ujung lidah → gigi atas", "Bukan di gusi (itu t/d)"] },
      { judul: "2. TH tipis: think, thank", narasi: "Th tipis itu cuma angin keluar, tenggorokan tidak bergetar. Think, thank, three. Tiup pelan lewat gigimu.", papan: ["think = berpikir", "thank = terima kasih", "three = tiga"] },
      { judul: "3. TH tebal: this, mother", narasi: "Th tebal tenggorokannya bergetar. This, that, mother. Pegang lehermu, rasakan getarannya.", papan: ["this = ini · that = itu", "mother = ibu"] },
      { judul: "4. Latihan cermin", narasi: "Latihan di depan cermin pelan-pelan. Lihat lidahmu keluar sedikit. Lima menit sehari cukup, jangan buru-buru.", papan: ["think · thank · three", "this · that · mother"] },
    ],
    kata: [
      { en: "think", id: "berpikir (th tipis)" }, { en: "thank you", id: "terima kasih (th tipis)" },
      { en: "three", id: "tiga (th tipis)" }, { en: "this", id: "ini (th tebal)" }, { en: "mother", id: "ibu (th tebal)" },
    ],
    contoh: [
      { en: "Thank you very much.", id: "Terima kasih banyak." },
      { en: "I think this is good.", id: "Menurutku ini bagus." },
      { en: "This is my mother.", id: "Ini ibuku." },
    ],
    soal: [
      { tanya: "Bunyi th, lidahnya di…", pilihan: ["Gusi", "Antara gigi", "Belakang mulut"], benar: 1, jelas: "Ujung lidah menyentuh gigi atas." },
      { tanya: "Yang th-nya tebal (bergetar)…", pilihan: ["think", "three", "this"], benar: 2, jelas: "This dan mother itu th tebal." },
    ],
  },
  "0kNMry0iRIk": {
    inti: "Aaron menenangkan: pengucapan susah untuk semua murid, dan jelas lebih penting daripada terdengar seperti bule. Tiga rahasia pengucapan yang baik.",
    langkah: [
      { judul: "1. Jelas dulu, aksen belakangan", narasi: "Penutur asli tidak menertawakan aksenmu. Yang mereka butuhkan cuma satu: kamu jelas. Aksen Indonesia itu tidak apa-apa.", papan: ["Jelas > terdengar bule", "Aksenmu bukan kesalahan"] },
      { judul: "2. Pelan itu kuat", narasi: "Bicara pelan dan jelas lebih mudah dipahami daripada cepat tapi kabur. Pelan bukan berarti bodoh, pelan itu terkendali.", papan: ["Pelan + jelas = dipahami"] },
      { judul: "3. Tirukan bunyi, bukan huruf", narasi: "Bahasa Inggris ejaannya menipu. Dengarkan bunyinya lalu tirukan bunyi itu, jangan membaca hurufnya seperti bahasa Indonesia.", papan: ["Dengar bunyi → tirukan", "Ejaan Inggris sering menipu"] },
      { judul: "4. Sedikit tapi tiap hari", narasi: "Mulut itu otot. Lima menit mengucapkan keras-keras tiap hari mengalahkan satu jam seminggu sekali.", papan: ["5 menit × tiap hari", "Keras-keras, jangan di kepala"] },
    ],
    kata: [
      { en: "clear", id: "jelas" }, { en: "slowly", id: "pelan-pelan" },
      { en: "listen", id: "dengarkan" }, { en: "repeat", id: "ulangi" }, { en: "practice", id: "latihan" },
    ],
    contoh: [
      { en: "Please speak slowly.", id: "Tolong bicara pelan-pelan." },
      { en: "Listen and repeat.", id: "Dengarkan dan ulangi." },
      { en: "I practice every day.", id: "Aku latihan tiap hari." },
    ],
    soal: [
      { tanya: "Yang paling penting dalam pengucapan…", pilihan: ["Terdengar bule", "Jelas dipahami", "Cepat"], benar: 1, jelas: "Jelas lebih penting daripada aksen." },
      { tanya: "“Slowly, please” artinya…", pilihan: ["Cepat ya", "Pelan-pelan ya", "Diam ya"], benar: 1, jelas: "Slowly = pelan-pelan." },
    ],
  },
  M7RWlZJSNKA: {
    inti: "Kelas grammar Ritueli Daeli episode pertama: am, is, are. Tiga kata kecil ini fondasi hampir semua kalimat bahasa Inggris.",
    langkah: [
      { judul: "1. I am", narasi: "Untuk aku, pasangannya selalu am. I am Budi, I am happy, I am a student. Tidak pernah berubah.", papan: ["I am + nama / sifat / pekerjaan"] },
      { judul: "2. He, she, it is", narasi: "Untuk satu orang atau satu benda, pakai is. She is my mother. It is a book. Satu berarti is.", papan: ["he/she/it + is", "She is happy. It is big."] },
      { judul: "3. You, we, they are", narasi: "Untuk kamu, kami, dan mereka, pakai are. You are my friend. They are students.", papan: ["you/we/they + are"] },
      { judul: "4. Kesalahan orang Indonesia", narasi: "Bahasa Indonesia tidak punya kata ini, jadi sering hilang. Jangan bilang I happy, bilang I am happy. Kata kecil ini wajib ada.", papan: ["✗ I happy", "✓ I am happy"] },
    ],
    kata: [
      { en: "I am", id: "aku (adalah)" }, { en: "she is", id: "dia perempuan (adalah)" },
      { en: "they are", id: "mereka (adalah)" }, { en: "happy", id: "senang" }, { en: "student", id: "pelajar / murid" },
    ],
    contoh: [
      { en: "I am a student.", id: "Aku seorang pelajar." },
      { en: "She is my mother.", id: "Dia ibuku." },
      { en: "They are my friends.", id: "Mereka teman-temanku." },
    ],
    soal: [
      { tanya: "“Dia (perempuan) senang” yang benar…", pilihan: ["She happy.", "She is happy.", "She are happy."], benar: 1, jelas: "She + is, dan kata is-nya wajib ada." },
      { tanya: "Pasangan “they” adalah…", pilihan: ["am", "is", "are"], benar: 2, jelas: "They are." },
    ],
  },
  pGkmRjXiKq4: {
    inti: "Mr Diaz Kampung Inggris LC menjelaskan present continuous: yang sedang terjadi sekarang. Rumusnya am, is, are ditambah verb ing.",
    langkah: [
      { judul: "1. Sedang terjadi sekarang", narasi: "Tenses ini untuk yang sedang berlangsung saat ini juga. Aku sedang belajar, dia sedang masak. Bukan kebiasaan, tapi sekarang.", papan: ["now = sekarang", "sedang → present continuous"] },
      { judul: "2. Rumusnya", narasi: "Rumusnya tetap: am, is, atau are, lalu kata kerja ditambah ing. Dua bagian ini selalu berpasangan, tidak boleh hilang satu.", papan: ["am/is/are + verb-ing", "I am learning."] },
      { judul: "3. Beda dengan kebiasaan", narasi: "I learn every day itu kebiasaan. I am learning now itu sekarang. Kata every day dan now adalah petunjuknya.", papan: ["every day → I learn", "now → I am learning"] },
      { judul: "4. Kesalahan yang sering", narasi: "Jangan bilang I learning, am-nya hilang. Dan jangan bilang I am learn, ing-nya hilang. Dua-duanya harus ada.", papan: ["✗ I learning · ✗ I am learn", "✓ I am learning"] },
    ],
    kata: [
      { en: "now", id: "sekarang" }, { en: "learning", id: "sedang belajar" },
      { en: "cooking", id: "sedang masak" }, { en: "sitting", id: "sedang duduk" }, { en: "working", id: "sedang bekerja" },
    ],
    contoh: [
      { en: "I am learning English now.", id: "Aku sedang belajar bahasa Inggris sekarang." },
      { en: "She is cooking.", id: "Dia sedang masak." },
      { en: "They are working.", id: "Mereka sedang bekerja." },
    ],
    soal: [
      { tanya: "“Aku sedang duduk” yang benar…", pilihan: ["I sitting.", "I am sitting.", "I am sit."], benar: 1, jelas: "am + verb-ing: I am sitting." },
      { tanya: "Ada kata “now”, pakai…", pilihan: ["I learn", "I am learning", "I learned"], benar: 1, jelas: "Now = sedang: am/is/are + verb-ing." },
    ],
  },
};

type AdeganQori =
  | { jenis: "papan"; judul: string; narasi: string; baris: string[] }
  | { jenis: "kata"; judul: string; narasi: string }
  | { jenis: "contoh"; judul: string; narasi: string }
  | { jenis: "latihan"; judul: string; narasi: string };

function naskahQori(v: VideoTutorialItem, r: RangkumanQori): AdeganQori[] {
  return [
    { jenis: "papan", judul: "Video ini tentang apa?",
      narasi: `Halo, aku Qori. ${v.bahasa === "Inggris pelan" ? `Video dari ${v.kanal} ini bahasa Inggris, jadi kujelaskan dulu dalam bahasa Indonesia.` : `Ini rangkuman cepat video ${v.kanal}, supaya nempel sebelum latihannya.`} ${r.inti}`,
      baris: v.poin.map((p) => `• ${p}`) },
    ...r.langkah.map((l): AdeganQori => ({ jenis: "papan", judul: l.judul, narasi: l.narasi, baris: l.papan })),
    { jenis: "kata", judul: "Kata kunci video ini",
      narasi: "Ini bekal katamu. Ketuk tombol suara di tiap kata untuk mendengar bunyi Inggrisnya, lalu tirukan. Cara bacanya kutulis di bawahnya." },
    { jenis: "contoh", judul: "Tirukan kalimat ini",
      narasi: "Sekarang kalimat utuh. Dengarkan, jeda, lalu ucapkan keras-keras seperti bayangan. Kalimat seperti inilah yang akan kamu dengar di video aslinya." },
    { jenis: "latihan", judul: "Latihan singkat",
      narasi: "Terakhir, dua soal kecil supaya nempel. Sesudah itu tonton video aslinya, kamu akan kaget betapa banyak yang kamu paham, lalu lanjut latihan Inggrisnya." },
  ];
}

/** Pemutar Rangkuman Qori: satu layar HP, papan animasi + narasi Indonesia. */
function PemutarRangkuman({ v, onClose, onPraktik, onTontonAsli }: {
  v: VideoTutorialItem;
  onClose: () => void;
  onPraktik: (id: string) => void;
  onTontonAsli: () => void;
}) {
  const r = RANGKUMAN_QORI[v.id] as RangkumanQori;
  const adegan = useMemo(() => naskahQori(v, r), [v, r]);
  const [i, setI] = useState(0);
  const [main, setMain] = useState(true);
  const [suara, setSuara] = useState(true);
  const [jawab, setJawab] = useState<Record<number, number>>({});
  const a = adegan[Math.min(i, adegan.length - 1)] as AdeganQori;
  const iRef = useRef(i); iRef.current = i;
  const berhenti = () => { try { window.speechSynthesis?.cancel(); } catch { /* tidak ada suara */ } };
  useEffect(() => () => berhenti(), []);

  // Narasi Indonesia: suara id perangkat bila ada; subtitle selalu
  // tampil, dan timer memastikan adegan tetap jalan bila suara diam
  // (Chrome Android kadang tidak membunyikan TTS tanpa suara id).
  useEffect(() => {
    if (!main || a.jenis === "latihan") return;
    let hidup = true;
    const next = () => {
      if (!hidup) return; hidup = false;
      if (iRef.current + 1 < adegan.length) setI(iRef.current + 1); else setMain(false);
    };
    const detik = Math.max(5, a.narasi.split(/\s+/).length / 2.4 + 1.5);
    const adaSuara = suara && typeof window !== "undefined" && "speechSynthesis" in window;
    const timer = window.setTimeout(next, (adaSuara ? detik * 1.6 + 4 : detik) * 1000);
    if (adaSuara) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(a.narasi);
        u.lang = "id-ID"; u.rate = 0.98;
        const id = (window.speechSynthesis.getVoices() ?? []).find((x) => /^id/i.test(x.lang));
        if (id) u.voice = id;
        u.onend = next;
        window.speechSynthesis.speak(u);
      } catch { /* subtitle tetap jalan */ }
    }
    return () => { hidup = false; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [main, i, suara]);

  const ke = (n: number) => { berhenti(); setI(Math.max(0, Math.min(adegan.length - 1, n))); };
  const dengarInggris = (teks: string) => { setMain(false); berhenti(); speak(teks.replace(/…|_____/g, ""), 0.82); };
  const selesaiSoal = r.soal.every((_, n) => jawab[n] !== undefined);

  return (
    <div className="eq-fixed-screen fixed inset-0 z-50 bg-[var(--bg)]" role="dialog" aria-label={`Rangkuman Qori: ${v.judul}`}>
      <div className="pt-safe mx-auto flex h-full w-full max-w-xl flex-col gap-2 px-4 pb-2">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={() => { berhenti(); onClose(); }} aria-label="Kembali ke daftar video"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]">
            <ChevronDown size={24} className="rotate-90" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black uppercase tracking-wide text-[var(--accent-dark)]">Rangkuman Qori · Bahasa Indonesia</p>
            <h2 className="truncate font-display text-[17px] font-bold leading-tight">{v.judul}</h2>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs font-black">{i + 1}/{adegan.length}</span>
        </div>
        <div className="h-2 shrink-0 overflow-hidden rounded-full bg-[var(--border)]" aria-hidden="true">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${((i + 1) / adegan.length) * 100}%` }} />
        </div>

        {/* Papan tulis Qori */}
        <section key={i} aria-label={a.judul} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-4 text-white"
          style={{ background: "linear-gradient(165deg,#2c4a34,#1b3020)", borderColor: "#8a6a45" }}>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            <p className="anim-slide-up font-display text-[19px] font-bold leading-tight text-[#ffe9a8]">{a.judul}</p>
            {a.jenis === "papan" && (
              <ul className="mt-2.5 flex flex-col gap-2">
                {a.baris.map((b, n) => (
                  <li key={b} className="anim-slide-up rounded-xl bg-white/10 px-3 py-2 font-display text-[16px] font-bold leading-snug"
                    style={{ animationDelay: `${0.35 + n * 0.55}s`, animationFillMode: "both" }}>{b}</li>
                ))}
              </ul>
            )}
            {a.jenis === "kata" && (
              <ul className="mt-2 flex flex-col gap-1.5">
                {r.kata.map((k, n) => (
                  <li key={k.en} className="anim-slide-up flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-1.5"
                    style={{ animationDelay: `${n * 0.3}s`, animationFillMode: "both" }}>
                    <button type="button" onClick={() => dengarInggris(k.en)} aria-label={`Dengar bunyi ${k.en}`}
                      className="btn3d flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}>
                      <Volume2 size={19} />
                    </button>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-display text-[16px] font-bold">{k.en} <span className="text-[12px] font-bold text-[#ffe9a8]">({pronounceGuide(k.en.replace(/[?…]/g, ""))})</span></span>
                      <span className="block text-[13px] font-semibold text-white/85">{k.id}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {a.jenis === "contoh" && (
              <ul className="mt-2 flex flex-col gap-2">
                {r.contoh.map((c, n) => (
                  <li key={c.en} className="anim-slide-up flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2"
                    style={{ animationDelay: `${n * 0.35}s`, animationFillMode: "both" }}>
                    <button type="button" onClick={() => dengarInggris(c.en)} aria-label={`Dengar dan tirukan: ${c.en}`}
                      className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}>
                      <Volume2 size={20} />
                    </button>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-display text-[17px] font-bold">{c.en}</span>
                      <span className="block text-[13px] font-semibold text-white/85">{c.id} · baca: {pronounceGuide(c.en.replace(/[?!.,]/g, ""))}</span>
                    </span>
                  </li>
                ))}
                <li className="text-[13px] font-bold text-[#ffe9a8]">Dengarkan → ucapkan keras-keras → dengarkan lagi. Itu shadowing.</li>
              </ul>
            )}
            {a.jenis === "latihan" && (
              <div className="mt-2 flex flex-col gap-3">
                {r.soal.map((s, n) => (
                  <div key={s.tanya}>
                    <p className="font-display text-[15.5px] font-bold leading-snug">{n + 1}. {s.tanya}</p>
                    <div className="mt-1.5 flex flex-col gap-1.5">
                      {s.pilihan.map((p, m) => {
                        const dipilih = jawab[n] === m;
                        const sudah = jawab[n] !== undefined;
                        return (
                          <button key={p} type="button" disabled={sudah}
                            aria-label={`Soal ${n + 1}: ${p}`}
                            onClick={() => setJawab((j) => ({ ...j, [n]: m }))}
                            className="rounded-xl px-3 py-2 text-left font-display text-[15px] font-bold leading-tight disabled:opacity-100"
                            style={{
                              background: sudah && m === s.benar ? "var(--accent)" : dipilih ? "var(--red)" : "rgba(255,255,255,0.12)",
                              color: "#fff", border: "2px solid rgba(255,255,255,0.25)",
                            }}>
                            {p}{sudah && m === s.benar ? " ✓" : dipilih ? " ✗" : ""}
                          </button>
                        );
                      })}
                    </div>
                    {jawab[n] !== undefined && (
                      <p className="mt-1 text-[13px] font-bold text-[#ffe9a8]">
                        {jawab[n] === s.benar ? "Benar! " : "Belum, tidak apa-apa. "}{s.jelas}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Qori + subtitle narasi, selalu terbaca walau suara diam */}
          <div className="flex shrink-0 items-end gap-2 bg-black/25 px-3 py-2">
            <Mascot size={52} mood={a.jenis === "latihan" && selesaiSoal ? "celebrate" : "encourage"} />
            <p className="min-w-0 flex-1 text-[13.5px] font-bold leading-snug" aria-live="polite">{a.narasi}</p>
          </div>
        </section>

        {a.jenis === "latihan" ? (
          <div className="flex shrink-0 flex-col gap-1.5">
            <button type="button" data-sound="primary" onClick={() => { berhenti(); onTontonAsli(); }}
              className="btn3d flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#ff4b4b] font-display text-[16px] font-bold text-white"
              style={{ "--btn-shadow": "#d33131" } as React.CSSProperties}>
              <Play size={19} fill="currentColor" /> Sekarang tonton video aslinya
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => ke(i - 1)} className="btn3d h-10 flex-1 rounded-2xl bg-[var(--surface)] font-display text-sm font-bold"
                style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>‹ Ulangi</button>
              <button type="button" data-sound="primary" onClick={() => { berhenti(); onPraktik(v.praktik); }}
                aria-label={`Latihan Inggris sesudah rangkuman: ${v.praktikLabel}`}
                className="btn3d h-10 flex-[2] rounded-2xl bg-[var(--accent)] font-display text-sm font-bold text-white">
                Latihan Inggris: {v.praktikLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => ke(i - 1)} disabled={i === 0} aria-label="Adegan sebelumnya"
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] font-display text-lg font-bold"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>‹</button>
            <button type="button" onClick={() => { if (main) berhenti(); setMain(!main); }}
              aria-label={main ? "Jeda rangkuman Qori" : "Putar rangkuman Qori"}
              className="btn3d flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] font-display font-bold text-white">
              {main ? <><Pause size={19} /> Jeda</> : <><Play size={19} fill="currentColor" /> Putar</>}
            </button>
            <button type="button" onClick={() => { berhenti(); setSuara(!suara); }} aria-pressed={suara}
              aria-label={suara ? "Matikan narasi suara Qori" : "Nyalakan narasi suara Qori"}
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)]"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>
              {suara ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
            <button type="button" onClick={() => ke(i + 1)} disabled={i >= adegan.length - 1} aria-label="Adegan berikutnya"
              className="btn3d flex h-11 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] font-display text-lg font-bold"
              style={{ border: "2px solid var(--border)", "--btn-shadow": "var(--border)" } as React.CSSProperties}>›</button>
          </div>
        )}
        <p className="shrink-0 text-center text-[11px] font-bold text-[var(--dim)]">
          Rangkuman inti + bekal kata oleh Qori berdasarkan topik video ini, bukan transkrip atau terjemahan kata per kata. Video aslinya milik {v.kanal}.
        </p>
      </div>
    </div>
  );
}
