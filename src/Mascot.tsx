import { createContext, useContext, type ReactNode } from "react";

// Kostum Qori: diganti dengan koin ∞ di Profil, tersimpan di progres,
// dan tampil konsisten di semua layar lewat konteks ini.
export type CostumeId = "penjelajah" | "pelajar" | "mahkota" | "koki" | "astronot";
export const COSTUMES: { id: CostumeId; label: string; desc: string }[] = [
  { id: "penjelajah", label: "Penjelajah", desc: "Syal hijau + bintang" },
  { id: "pelajar", label: "Pelajar", desc: "Kacamata + syal biru" },
  { id: "mahkota", label: "Mahkota", desc: "Mahkota emas + syal merah" },
  { id: "koki", label: "Koki", desc: "Topi koki + syal oranye" },
  { id: "astronot", label: "Astronot", desc: "Helm luar angkasa + syal ungu" },
];
export const CostumeContext = createContext<CostumeId>("penjelajah");
const SCARF: Record<CostumeId, [string, string]> = {
  penjelajah: ["#58cc02", "#46a302"],
  pelajar: ["#1cb0f6", "#1899d6"],
  mahkota: ["#ff4b4b", "#d33131"],
  koki: ["#ff9600", "#e08600"],
  astronot: ["#ce82ff", "#a560d8"],
};

// Qori, maskot rubah penjelajah Belajar Bahasa Inggris (SVG, tanpa berkas gambar).
export function Mascot({
  size = 96,
  mood = "happy",
  className = "",
  style,
  costume,
}: {
  size?: number;
  mood?: "happy" | "celebrate" | "sad" | "think" | "encourage" | "confused" | "proud";
  className?: string;
  style?: React.CSSProperties;
  costume?: CostumeId;
}) {
  const contextCostume = useContext(CostumeContext);
  const outfit = costume ?? contextCostume;
  const [scarf, scarfDark] = SCARF[outfit];
  const eyeY = 62;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      role="img"
      aria-label="Qori, maskot rubah Belajar Bahasa Inggris"
      className={className}
      style={style}
    >
      {/* ekor */}
      <path d="M108 108 q26 -6 22 -30 q14 16 2 34 q-10 14 -24 -4" fill="#f59e0b" />
      <path d="M126 92 q6 8 2 16 q-6 -2 -8 -10 z" fill="#fff7e6" />
      {/* telinga */}
      <path d="M28 44 L22 10 L54 30 Z" fill="#ea580c" />
      <path d="M112 44 L118 10 L86 30 Z" fill="#ea580c" />
      <path d="M33 38 L29 19 L47 30 Z" fill="#7c2d12" />
      <path d="M107 38 L111 19 L93 30 Z" fill="#7c2d12" />
      {/* kepala */}
      <ellipse cx="70" cy="68" rx="46" ry="42" fill="#f97316" />
      {/* pipi putih */}
      <path d="M30 78 q6 30 40 32 q34 -2 40 -32 q-12 10 -22 2 q-8 8 -18 8 q-10 0 -18 -8 q-10 8 -22 -2" fill="#fff7e6" />
      {/* hidung & mulut */}
      <ellipse cx="70" cy="88" rx="7" ry="5" fill="#431407" />
      {mood === "sad" ? (
        <path d="M60 104 q10 -7 20 0" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      ) : mood === "confused" ? (
        <path d="M60 102 q5 -4 10 0 q5 4 10 0" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      ) : mood === "celebrate" || mood === "proud" || mood === "encourage" ? (
        <path d="M58 98 q12 14 24 0 q-3 12 -12 12 q-9 0 -12 -12" fill="#7c2d12" />
      ) : (
        <path d="M60 99 q10 8 20 0" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
      {/* mata */}
      {mood === "celebrate" || mood === "proud" ? (
        <>
          <path d="M42 62 q7 -8 14 0" stroke="#431407" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M84 62 q7 -8 14 0" stroke="#431407" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="49" cy={eyeY} r="6" fill="#431407" />
          <circle cx="91" cy={eyeY} r="6" fill="#431407" />
          <circle cx="51" cy={eyeY - 2} r="2" fill="#ffffff" />
          <circle cx="93" cy={eyeY - 2} r="2" fill="#ffffff" />
        </>
      )}
      {mood === "think" && (
        <path d="M84 48 q8 -4 14 1" stroke="#431407" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
      {mood === "confused" && (
        <>
          <path d="M40 50 l16 5" stroke="#431407" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M100 50 l-16 5" stroke="#431407" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {mood === "encourage" && (
        <path d="M84 62 q7 4 14 0" stroke="#431407" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      {/* aksesori kostum */}
      {outfit === "pelajar" && (
        <>
          <circle cx="49" cy="62" r="13" fill="none" stroke="#3c3c3c" strokeWidth="3.5" />
          <circle cx="91" cy="62" r="13" fill="none" stroke="#3c3c3c" strokeWidth="3.5" />
          <path d="M62 62 h16" stroke="#3c3c3c" strokeWidth="3.5" />
        </>
      )}
      {outfit === "mahkota" && (
        <path d="M42 30 L48 8 L62 24 L70 4 L78 24 L92 8 L98 30 Q70 40 42 30 Z" fill="#ffc800" stroke="#e0a800" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {outfit === "koki" && (
        <>
          <circle cx="52" cy="18" r="14" fill="#ffffff" stroke="#e5e5e5" strokeWidth="2" />
          <circle cx="70" cy="12" r="16" fill="#ffffff" stroke="#e5e5e5" strokeWidth="2" />
          <circle cx="88" cy="18" r="14" fill="#ffffff" stroke="#e5e5e5" strokeWidth="2" />
          <rect x="46" y="24" width="48" height="12" rx="4" fill="#f3f4f6" stroke="#e5e5e5" strokeWidth="2" />
        </>
      )}
      {outfit === "astronot" && (
        <circle cx="70" cy="66" r="56" fill="rgba(188,230,255,0.18)" stroke="#84d8ff" strokeWidth="5" />
      )}
      {/* syal sesuai kostum */}
      <path d="M38 106 q32 14 64 0 l-4 14 q-28 10 -56 0 Z" fill={scarf} />
      <path d="M88 116 l6 18 l-12 2 l-4 -16 Z" fill={scarfDark} />
      {/* bintang di syal */}
      <path d="M70 110 l2.4 4.8 5.3.8 -3.8 3.7 .9 5.2 -4.8 -2.5 -4.8 2.5 .9 -5.2 -3.8 -3.7 5.3 -.8 Z" fill="#ffc800" />
    </svg>
  );
}

// ---------- Avatar karakter sederhana (orisinal Belajar Bahasa Inggris) ----------
// Satu gaya gambar untuk semua: wajah bulat, mata titik, mulut garis.
// Karakter dibedakan dari topi/rambut/warna agar pemula langsung paham
// siapa yang bicara: teman, penjual, guru, turis, atau kamu sendiri.
export type CharacterId = "friend" | "seller" | "teacher" | "tourist" | "you";
export type AvatarMood = "happy" | "encourage" | "think" | "confused" | "proud";

// Jajaran karakter tetap Belajar Bahasa Inggris (orisinal, bukan meniru aplikasi lain):
// Qori rubah guru/tutor, Nara teman belajar, Bu Sari penjual pasar,
// Bu Ratna guru sekolah, Emma turis, dan Kamu sebagai pemain.
export const CHARACTER_INFO: Record<CharacterId, { name: string; role: string }> = {
  friend: { name: "Nara", role: "Teman belajar" },
  seller: { name: "Bu Sari", role: "Penjual pasar" },
  teacher: { name: "Bu Ratna", role: "Guru sekolah" },
  tourist: { name: "Emma", role: "Turis" },
  you: { name: "Kamu", role: "Pemain" },
};
const CHARACTER_LABEL: Record<CharacterId, string> = {
  friend: "Nara, teman belajar",
  seller: "Bu Sari, penjual pasar",
  teacher: "Bu Ratna, guru sekolah",
  tourist: "Emma, turis",
  you: "Kamu",
};

export function scenarioCharacter(scenarioId: string): CharacterId {
  if (scenarioId === "food" || scenarioId === "shopping") return "seller";
  if (scenarioId === "directions") return "tourist";
  if (scenarioId === "work" || scenarioId === "opinion" || scenarioId === "interview") return "teacher";
  return "friend";
}

export function Avatar({
  character = "friend",
  mood = "happy",
  size = 56,
  className = "",
}: {
  character?: CharacterId;
  mood?: AvatarMood;
  size?: number;
  className?: string;
}) {
  const skin = character === "tourist" ? "#f6c89f" : character === "teacher" ? "#e8b08a" : "#c98a5e";
  const shirt =
    character === "seller" ? "#ff9600"
    : character === "teacher" ? "#1cb0f6"
    : character === "tourist" ? "#ff86d0"
    : character === "you" ? "#58cc02"
    : "#00c2a8";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Avatar ${CHARACTER_LABEL[character]}`}
      className={className}
    >
      {/* badan */}
      <path d="M18 100 q4 -26 32 -26 q28 0 32 26 Z" fill={shirt} />
      {character === "seller" && <path d="M38 78 h24 l3 22 H35 Z" fill="#fff7e6" />}
      {/* kepala */}
      <circle cx="50" cy="46" r="27" fill={skin} />
      {/* rambut / topi per karakter */}
      {character === "friend" && (
        <>
          <path d="M23 44 a27 27 0 0 1 54 0 l0 -4 a27 22 0 0 0 -54 0 Z" fill="#0e7c86" />
          <rect x="20" y="34" width="60" height="7" rx="3.5" fill="#0a5c63" />
        </>
      )}
      {character === "seller" && (
        <>
          <path d="M24 40 a26 24 0 0 1 52 0 l-4 2 a22 18 0 0 0 -44 0 Z" fill="#3c2a1e" />
          <rect x="23" y="31" width="54" height="8" rx="4" fill="#ff4b4b" />
        </>
      )}
      {character === "teacher" && (
        <>
          <circle cx="50" cy="16" r="9" fill="#2b2118" />
          <path d="M23 46 a27 27 0 0 1 54 0 l-6 0 a21 21 0 0 0 -42 0 Z" fill="#2b2118" />
          <circle cx="39" cy="48" r="9" fill="none" stroke="#3c3c3c" strokeWidth="3" />
          <circle cx="61" cy="48" r="9" fill="none" stroke="#3c3c3c" strokeWidth="3" />
          <path d="M48 48 h4" stroke="#3c3c3c" strokeWidth="3" />
        </>
      )}
      {character === "tourist" && (
        <>
          <ellipse cx="50" cy="30" rx="34" ry="8" fill="#ffc800" />
          <path d="M32 30 a18 14 0 0 1 36 0 Z" fill="#ffd94d" />
        </>
      )}
      {character === "you" && (
        <path d="M23 44 a27 27 0 0 1 54 0 l-7 1 a20 19 0 0 0 -40 0 Z" fill="#1f2937" />
      )}
      {/* mata per ekspresi */}
      {mood === "proud" ? (
        <>
          <path d="M33 48 q6 -6 12 0" stroke="#26201a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M55 48 q6 -6 12 0" stroke="#26201a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "encourage" ? (
        <>
          <circle cx="39" cy="48" r="3.9" fill="#26201a" />
          <path d="M55 48 q6 3 12 0" stroke="#26201a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={mood === "think" ? 42 : 39} cy="48" r="3.9" fill="#26201a" />
          <circle cx={mood === "think" ? 64 : 61} cy="48" r="3.9" fill="#26201a" />
        </>
      )}
      {/* alis bingung / berpikir */}
      {mood === "confused" && (
        <>
          <path d="M32 39 l13 4" stroke="#26201a" strokeWidth="3" strokeLinecap="round" />
          <path d="M68 39 l-13 4" stroke="#26201a" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {mood === "think" && (
        <path d="M55 39 q7 -3 13 1" stroke="#26201a" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* pipi */}
      <circle cx="31" cy="58" r="4.5" fill="#ff9d9d" opacity="0.65" />
      <circle cx="69" cy="58" r="4.5" fill="#ff9d9d" opacity="0.65" />
      {/* mulut per ekspresi */}
      {mood === "confused" ? (
        <path d="M42 64 q4 -3 8 0 q4 3 8 0" stroke="#26201a" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : mood === "think" ? (
        <path d="M44 65 h12" stroke="#26201a" strokeWidth="3" strokeLinecap="round" />
      ) : mood === "proud" || mood === "encourage" ? (
        <path d="M40 61 q10 11 20 0 q-2 9 -10 9 q-8 0 -10 -9" fill="#7c2d12" />
      ) : (
        <path d="M41 61 q9 8 18 0" stroke="#26201a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

// ---------- Avatar pendamping + gelembung bicara (dipakai semua layar belajar) ----------
// Aturan Belajar Bahasa Inggris: setiap layar belajar selalu ditemani avatar karakter
// yang relevan, dengan nama pembicara di bawah avatar dan isi bicara di
// gelembung. Satu komponen ini dipakai di soal, pengantar, verb, latihan,
// speaking, dan chat agar ukurannya pas dan tidak acak-acakan.
export type GuideId = "qori" | CharacterId;

export const GUIDE_INFO: Record<GuideId, { name: string; role: string }> = {
  qori: { name: "Qori", role: "Guru & tutormu" },
  ...CHARACTER_INFO,
};

export function GuideAvatar({
  guide,
  mood = "happy",
  size = 52,
  className = "",
}: {
  guide: GuideId;
  mood?: AvatarMood | "celebrate" | "sad";
  size?: number;
  className?: string;
}) {
  if (guide === "qori") {
    return <Mascot size={size} mood={mood} className={className} />;
  }
  const avatarMood: AvatarMood =
    mood === "celebrate" ? "proud" : mood === "sad" ? "confused" : mood;
  return <Avatar character={guide} mood={avatarMood} size={size} className={className} />;
}

/** Avatar + nama pembicara, tanpa gelembung. */
export function NamedAvatar({
  guide,
  mood = "happy",
  size = 52,
  className = "",
}: {
  guide: GuideId;
  mood?: AvatarMood | "celebrate" | "sad";
  size?: number;
  className?: string;
}) {
  return (
    <div className={`flex shrink-0 flex-col items-center ${className}`}>
      <GuideAvatar guide={guide} mood={mood} size={size} />
      <span className="mt-0.5 max-w-[72px] text-center text-[11px] font-black leading-tight text-[var(--dim)]">
        {GUIDE_INFO[guide].name}
      </span>
    </div>
  );
}

/**
 * Satu baris percakapan: avatar bernama + gelembung bicara.
 * side="right" untuk giliran Kamu (avatar di kanan, gelembung hijau muda).
 */
export function SpeechRow({
  guide,
  mood = "happy",
  size = 52,
  side = "left",
  bubbleClassName = "",
  children,
}: {
  guide: GuideId;
  mood?: AvatarMood | "celebrate" | "sad";
  size?: number;
  side?: "left" | "right";
  bubbleClassName?: string;
  children: ReactNode;
}) {
  const bubble =
    side === "right"
      ? "rounded-2xl rounded-tr-md border-2 border-dashed border-[var(--accent)] bg-[var(--good-bg)]"
      : "rounded-2xl rounded-tl-md border-2 border-[var(--border)] bg-[var(--surface)]";
  return (
    <div className={`flex items-start gap-2.5 ${side === "right" ? "flex-row-reverse" : ""}`}>
      <NamedAvatar guide={guide} mood={mood} size={size} />
      <div className={`relative min-w-0 flex-1 px-3.5 py-2.5 ${bubble} ${bubbleClassName}`}>
        {children}
      </div>
    </div>
  );
}
