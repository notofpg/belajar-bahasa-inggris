export type CharacterId = "qori" | "nara" | "sari" | "ratna" | "emma" | "kamu";
export type Expression = "senang" | "semangat" | "berpikir" | "bingung" | "bangga";

export const CHARACTERS: Record<CharacterId, { name: string; role: string; skin: string; hair: string; cloth: string }> = {
  qori: { name: "Qori", role: "Guru bahasa Inggrismu", skin: "#f6a83c", hair: "#d96c1e", cloth: "#358000" },
  nara: { name: "Nara", role: "Teman belajar", skin: "#f2c49b", hair: "#2b2118", cloth: "#0b6fa4" },
  sari: { name: "Bu Sari", role: "Penjual di pasar", skin: "#d99a63", hair: "#7a2e5a", cloth: "#c2437f" },
  ratna: { name: "Bu Ratna", role: "Guru sekolah", skin: "#e8b083", hair: "#3a3a3a", cloth: "#7d3fc4" },
  emma: { name: "Emma", role: "Turis dari luar negeri", skin: "#f7d7b5", hair: "#c98a2d", cloth: "#d97706" },
  kamu: { name: "Kamu", role: "Bintang petualangan ini", skin: "#eebd8f", hair: "#1f2a1c", cloth: "#58cc02" },
};

export function Avatar({ who, expression = "senang", size = 56 }: { who: CharacterId; expression?: Expression; size?: number }) {
  const c = CHARACTERS[who];
  const mouth = expression === "bingung" ? "M38 66 q6 -4 12 0"
    : expression === "berpikir" ? "M39 67 h10"
    : expression === "bangga" || expression === "semangat" ? "M36 63 q8 9 16 0"
    : "M37 64 q7 6 14 0";
  const brows = expression === "bingung" ? "M30 42 l8 -3 M58 39 l-8 3"
    : expression === "berpikir" ? "M30 40 h9 M49 40 h9" : "";
  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 88 88" role="img"
      aria-label={`${c.name}, ${c.role}`}>
      <circle cx="44" cy="44" r="42" fill={c.cloth} opacity="0.18" />
      <path d="M18 88 q4 -22 26 -22 q22 0 26 22 z" fill={c.cloth} />
      {who === "qori" ? (
        <>
          <path d="M24 34 L18 10 L38 24 Z" fill={c.hair} />
          <path d="M64 34 L70 10 L50 24 Z" fill={c.hair} />
          <path d="M27 30 L23 17 L34 24 Z" fill="#ffe3c2" />
          <path d="M61 30 L65 17 L54 24 Z" fill="#ffe3c2" />
        </>
      ) : who === "sari" ? (
        <path d="M20 52 q-2 -34 24 -34 q26 0 24 34 l-7 0 q1 -25 -17 -25 q-18 0 -17 25 z" fill={c.hair} />
      ) : who === "emma" ? (
        <>
          <ellipse cx="44" cy="27" rx="30" ry="8" fill="#f4c95d" />
          <path d="M29 27 q2 -15 15 -15 q13 0 15 15 z" fill="#f4c95d" />
          <path d="M22 30 q-3 24 4 34 l7 -3 q-5 -16 -3 -31 z M66 30 q3 24 -4 34 l-7 -3 q5 -16 3 -31 z" fill={c.hair} />
        </>
      ) : (
        <path d="M22 44 q0 -26 22 -26 q22 0 22 26 q-4 -16 -22 -16 q-18 0 -22 16 z" fill={c.hair} />
      )}
      {who === "nara" && <circle cx="66" cy="24" r="8" fill={c.hair} />}
      <circle cx="44" cy="48" r="21" fill={c.skin} />
      {who === "qori" && <path d="M31 60 q13 12 26 0 q-3 13 -13 13 q-10 0 -13 -13 z" fill="#fff4e0" />}
      {expression === "bangga" ? (
        <path d="M29 50 q5 -5 10 0 M49 50 q5 -5 10 0" stroke="#26221c" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="34" cy="50" r="3.2" fill="#26221c" />
          <circle cx="54" cy="50" r="3.2" fill="#26221c" />
        </>
      )}
      {brows && <path d={brows} stroke="#26221c" strokeWidth="2.6" fill="none" strokeLinecap="round" />}
      {who === "ratna" && (
        <g fill="none" stroke="#333" strokeWidth="2.4">
          <circle cx="34" cy="50" r="8" /><circle cx="54" cy="50" r="8" /><path d="M42 50 h4" />
        </g>
      )}
      <path d={mouth} stroke="#7a3b1e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="28" cy="60" r="4" fill="#ff9d9d" opacity="0.55" />
      <circle cx="60" cy="60" r="4" fill="#ff9d9d" opacity="0.55" />
      {expression === "semangat" && <path d="M72 18 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 z" fill="#ffc800" />}
    </svg>
  );
}

export function Say({ who, expression = "senang", children, right = false, size = 52 }: {
  who: CharacterId; expression?: Expression; children: React.ReactNode; right?: boolean; size?: number;
}) {
  return (
    <div className={`say ${right ? "say-right" : ""}`}>
      <div className="say-who">
        <Avatar who={who} expression={expression} size={size} />
        <span>{CHARACTERS[who].name}</span>
      </div>
      <div className="say-bubble">{children}</div>
    </div>
  );
}
