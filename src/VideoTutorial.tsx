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
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Play, X } from "lucide-react";
import { SpeechRow } from "./Mascot";
import { setMusicEnabled, stopSpeaking } from "./speech";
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
  v, urutan, aktif, onPutar, onTutup, onPraktik,
}: {
  v: VideoTutorialItem;
  /** Posisi dalam topiknya: 1 = tonton ini dulu. */
  urutan: number;
  aktif: boolean;
  onPutar: () => void;
  onTutup: () => void;
  onPraktik: (id: string) => void;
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
    onPlayingChange?.(Boolean(diputar));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diputar]);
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
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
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
                Tiap topik sudah kuurutkan dari yang termudah — mulai dari yang bertanda Tonton dulu. Satu video sehari, lalu latihannya, itu saja.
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
    </div>
  );
}
