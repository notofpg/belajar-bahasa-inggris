import { createContext, useContext, type ReactNode } from "react";
// Adapter website: gambar karakter sebagai data URI teks (push GitHub
// hanya menerima file teks); gambarnya sama dengan preview Muse.
import {
  qoriPenjelajahImg as qoriPenjelajah,
  qoriPelajarImg as qoriPelajar,
  qoriMahkotaImg as qoriMahkota,
  qoriKokiImg as qoriKoki,
  qoriAstronotImg as qoriAstronot,
  naraImg, buSariImg, buRatnaImg, emmaImg, kamuImg, kamuCewekImg,
} from "./characters-data";

// Karakter Belajar Bahasa Inggris adalah gambar ilustrasi flat-cartoon
// (bukan digambar pakai kode): wajah jelas, ramah, satu gaya untuk semua.
// Berkasnya kecil (384px WebP transparan) dan hanya dimuat saat tampil,
// jadi aplikasi tetap ringan. Karakter diam saat idle; bergerak halus
// hanya saat diketuk (CSS .char-tap) atau saat merayakan (anim-pop).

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

const QORI_IMG: Record<CostumeId, string> = {
  penjelajah: qoriPenjelajah,
  pelajar: qoriPelajar,
  mahkota: qoriMahkota,
  koki: qoriKoki,
  astronot: qoriAstronot,
};

export type MascotMood =
  | "happy" | "celebrate" | "sad" | "think" | "encourage" | "confused" | "proud";

// Qori, maskot rubah guru Belajar Bahasa Inggris.
export function Mascot({
  size = 96,
  mood = "happy",
  className = "",
  style,
  costume,
  priority = false,
}: {
  size?: number;
  mood?: MascotMood;
  className?: string;
  style?: React.CSSProperties;
  costume?: CostumeId;
  /** r91: gambar yang langsung terlihat (kepala/simpul peta) dimuat
   *  segera; sisanya tetap lazy supaya tidak merebut CPU HP lemah. */
  priority?: boolean;
}) {
  const contextCostume = useContext(CostumeContext);
  const outfit = costume ?? contextCostume;
  const celebrate = mood === "celebrate" || mood === "proud";
  return (
    <img
      src={QORI_IMG[outfit]}
      width={size}
      height={size}
      alt="Qori, maskot rubah Belajar Bahasa Inggris"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={`char-tap shrink-0 select-none object-contain ${celebrate ? "anim-pop" : ""} ${className}`}
      style={{ width: size, height: size, ...style }}
    />
  );
}

// ---------- Avatar karakter (gambar ilustrasi, satu gaya untuk semua) ----------
// Jajaran karakter tetap Belajar Bahasa Inggris (orisinal):
// Qori rubah guru/tutor, Nara teman belajar, Bu Sari penjual pasar,
// Bu Ratna guru sekolah, Emma turis, dan Kamu sebagai pemain.
export type CharacterId = "friend" | "seller" | "teacher" | "tourist" | "you";
export type AvatarMood = "happy" | "encourage" | "think" | "confused" | "proud";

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
const CHARACTER_IMG: Record<CharacterId, string> = {
  friend: naraImg,
  seller: buSariImg,
  teacher: buRatnaImg,
  tourist: emmaImg,
  you: kamuImg,
};

// Karakter Kamu pilihan pemain: cowok (hoodie hijau) atau cewek
// (hoodie kuning + jepit bintang), satu gaya flat-cartoon yang sama.
// Dipilih di sambutan, diganti di Profil/Pengaturan, tersimpan di
// progres, dan tampil konsisten di semua layar lewat konteks ini —
// persis seperti kostum Qori. Pengguna lama tetap cowok sampai
// mereka sendiri menggantinya.
export type PlayerCharacterId = "cowok" | "cewek";
export const PLAYER_CHARACTERS: { id: PlayerCharacterId; label: string; desc: string }[] = [
  { id: "cowok", label: "Cowok", desc: "Hoodie hijau" },
  { id: "cewek", label: "Cewek", desc: "Hoodie kuning, jepit bintang" },
];
export const PlayerCharacterContext = createContext<PlayerCharacterId>("cowok");
const PLAYER_IMG: Record<PlayerCharacterId, string> = {
  cowok: kamuImg,
  cewek: kamuCewekImg,
};

/** Avatar Kamu sesuai pilihan pemain (atau pilihan eksplisit untuk pratinjau). */
export function PlayerAvatar({
  character,
  size = 72,
  className = "",
  priority = false,
}: {
  character?: PlayerCharacterId;
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  const contextCharacter = useContext(PlayerCharacterContext);
  const chosen = character ?? contextCharacter;
  const label = PLAYER_CHARACTERS.find((c) => c.id === chosen)?.label ?? "Cowok";
  return (
    <img
      src={PLAYER_IMG[chosen]}
      width={size}
      height={size}
      alt={`Kamu, karakter ${label.toLowerCase()}`}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={`char-tap shrink-0 select-none object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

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
  const playerCharacter = useContext(PlayerCharacterContext);
  const isYou = character === "you";
  const playerLabel =
    PLAYER_CHARACTERS.find((c) => c.id === playerCharacter)?.label ?? "Cowok";
  return (
    <img
      src={isYou ? PLAYER_IMG[playerCharacter] : CHARACTER_IMG[character]}
      width={size}
      height={size}
      alt={isYou ? `Avatar Kamu, karakter ${playerLabel.toLowerCase()}` : `Avatar ${CHARACTER_LABEL[character]}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`char-tap shrink-0 select-none object-contain ${mood === "proud" ? "anim-pop" : ""} ${className}`}
      style={{ width: size, height: size }}
    />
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
      <span className="mt-0.5 max-w-[76px] text-center text-[11px] font-black leading-tight text-[var(--dim)]">
        {GUIDE_INFO[guide].name}
        {/* r83: peran tertulis di bawah nama (Bu Sari penjual pasar,
            Kamu pemain) supaya peran percakapan tidak tertukar. */}
        <span className="block text-[9.5px] font-bold leading-tight opacity-80">
          {GUIDE_INFO[guide].role}
        </span>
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
