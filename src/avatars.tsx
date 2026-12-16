export type CharacterId = "qori" | "nara" | "sari" | "ratna" | "emma" | "kamu";
export type Expression = "senang" | "semangat" | "berpikir" | "bingung" | "bangga";

// Cast yang sama dengan versi Muse (Space Belajar Bahasa Inggris):
// Qori rubah oranye bermoncong putih, hidung gelap, mata besar bercahaya,
// ekor berujung putih, syal hijau berbintang. Cast manusia memakai warna
// dan aksesori yang sama seperti di Muse.
export const CHARACTERS: Record<CharacterId, { name: string; role: string; skin: string; hair: string; cloth: string }> = {
  qori: { name: "Qori", role: "Guru bahasa Inggrismu", skin: "#f97316", hair: "#ea580c", cloth: "#58cc02" },
  nara: { name: "Nara", role: "Teman belajar", skin: "#c98a5e", hair: "#2b2118", cloth: "#00c2a8" },
  sari: { name: "Bu Sari", role: "Penjual di pasar", skin: "#d99a63", hair: "#3a2418", cloth: "#ff9600" },
  ratna: { name: "Bu Ratna", role: "Guru sekolah", skin: "#e8b08a", hair: "#4a3a32", cloth: "#1cb0f6" },
  emma: { name: "Emma", role: "Turis dari luar negeri", skin: "#f6c89f", hair: "#c98a2d", cloth: "#ff86d0" },
  kamu: { name: "Kamu", role: "Bintang petualangan ini", skin: "#eebd8f", hair: "#1f2937", cloth: "#58cc02" },
};

function Eyes({ expression, cx = 70, cy = 62, gap = 17 }: { expression: Expression; cx?: number; cy?: number; gap?: number }) {
  if (expression === "bangga") {
    return (
      <path d={`M${cx - gap - 8} ${cy} q8 -9 16 0 M${cx + gap - 8} ${cy} q8 -9 16 0`}
        stroke="#26221c" strokeWidth="4" fill="none" strokeLinecap="round" />
    );
  }
  return (
    <>
      <circle cx={cx - gap} cy={cy} r="6" fill="#26221c" />
      <circle cx={cx + gap} cy={cy} r="6" fill="#26221c" />
      <circle cx={cx - gap + 2} cy={cy - 2} r="2" fill="#fff" />
      <circle cx={cx + gap + 2} cy={cy - 2} r="2" fill="#fff" />
    </>
  );
}

function Mouth({ expression, cx = 70, cy = 82 }: { expression: Expression; cx?: number; cy?: number }) {
  const d = expression === "bingung" ? `M${cx - 8} ${cy + 2} q4 -5 8 0 q4 5 8 0`
    : expression === "berpikir" ? `M${cx - 7} ${cy} h14`
    : expression === "semangat" || expression === "bangga" ? `M${cx - 11} ${cy - 4} q11 13 22 0 q-3 12 -11 12 q-8 0 -11 -12 z`
    : `M${cx - 10} ${cy - 3} q10 10 20 0`;
  const filled = expression === "semangat" || expression === "bangga";
  return <path d={d} stroke="#7a3b1e" strokeWidth="3.6" fill={filled ? "#7a3b1e" : "none"} strokeLinecap="round" strokeLinejoin="round" />;
}

function Brows({ expression, cx = 70, cy = 48, gap = 17 }: { expression: Expression; cx?: number; cy?: number; gap?: number }) {
  if (expression === "bingung") {
    return <path d={`M${cx - gap - 8} ${cy + 2} l14 -6 M${cx + gap + 8} ${cy + 2} l-14 -6`} stroke="#26221c" strokeWidth="3.6" fill="none" strokeLinecap="round" />;
  }
  if (expression === "berpikir") {
    return <path d={`M${cx - gap - 7} ${cy} h14 M${cx + gap - 7} ${cy} h14`} stroke="#26221c" strokeWidth="3.6" fill="none" strokeLinecap="round" />;
  }
  return null;
}

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6 Z" fill="#ffc800" />;
}

function Qori({ expression }: { expression: Expression }) {
  return (
    <>
      {/* ekor */}
      <path d="M104 108 q34 -6 30 -40 q22 30 -6 52 q-16 12 -30 2 z" fill="#f97316" />
      <path d="M134 68 q10 16 2 32 q-8 -14 -2 -32 z" fill="#fff7e6" />
      {/* telinga */}
      <path d="M34 44 L22 8 L58 28 Z" fill="#ea580c" />
      <path d="M106 44 L118 8 L82 28 Z" fill="#ea580c" />
      <path d="M38 36 L31 18 L50 28 Z" fill="#7c2d12" />
      <path d="M102 36 L109 18 L90 28 Z" fill="#7c2d12" />
      {/* kepala elips lebar */}
      <ellipse cx="70" cy="68" rx="46" ry="42" fill="#f97316" />
      {/* pipi + moncong putih */}
      <path d="M28 74 q4 30 42 34 q38 -4 42 -34 q-14 12 -42 12 q-28 0 -42 -12 z" fill="#fff7e6" />
      <ellipse cx="70" cy="88" rx="21" ry="15" fill="#fff7e6" />
      <Brows expression={expression} cy={50} gap={18} />
      <Eyes expression={expression} cy={64} gap={18} />
      {/* hidung */}
      <ellipse cx="70" cy="82" rx="7.5" ry="5.5" fill="#431407" />
      <Mouth expression={expression} cy={94} />
      <circle cx="38" cy="80" r="6" fill="#ff9d9d" opacity="0.6" />
      <circle cx="102" cy="80" r="6" fill="#ff9d9d" opacity="0.6" />
      {/* syal hijau berbintang */}
      <path d="M34 106 q36 14 72 0 l-3 15 q-33 11 -66 0 z" fill="#58cc02" />
      <path d="M88 116 l16 4 -4 18 -15 -5 z" fill="#46a302" />
      <Sparkle x={52} y={114} s={0.75} />
      <Sparkle x={94} y={128} s={0.6} />
      {expression === "semangat" && <><Sparkle x={16} y={30} /><Sparkle x={126} y={26} s={0.8} /></>}
    </>
  );
}

function Human({ who, expression }: { who: Exclude<CharacterId, "qori">; expression: Expression }) {
  const c = CHARACTERS[who];
  return (
    <>
      {/* badan */}
      <path d="M28 140 q4 -34 42 -34 q38 0 42 34 z" fill={c.cloth} />
      {who === "sari" && <path d="M50 112 h40 l5 28 h-50 z" fill="#ffffff" opacity="0.95" />}
      {who === "sari" && <path d="M50 112 l-8 -12 M90 112 l8 -12" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />}
      {/* rambut belakang */}
      {(who === "nara" || who === "sari" || who === "emma") && (
        <path d="M30 78 q-4 -52 40 -52 q44 0 40 52 l-4 26 q-8 4 -12 -2 l2 -34 q-26 -14 -52 0 l2 34 q-4 6 -12 2 z" fill={c.hair} />
      )}
      {who === "ratna" && <circle cx="70" cy="20" r="13" fill={c.hair} />}
      {/* wajah bulat */}
      <circle cx="70" cy="64" r="38" fill={c.skin} />
      {/* rambut depan / aksesori kepala */}
      {who === "kamu" && <path d="M32 62 q-2 -38 38 -38 q40 0 38 38 q-6 -24 -38 -24 q-32 0 -38 24 z" fill={c.hair} />}
      {who === "ratna" && <path d="M32 60 q0 -36 38 -36 q38 0 38 36 q-8 -22 -38 -22 q-30 0 -38 22 z" fill={c.hair} />}
      {who === "nara" && (
        <>
          <path d="M30 52 q4 -30 40 -30 q36 0 40 30 l-6 4 q-34 -12 -68 0 z" fill="#0e7c86" />
          <path d="M30 52 q40 -14 80 0 l0 7 q-40 -13 -80 0 z" fill="#0a5c63" />
        </>
      )}
      {who === "sari" && <path d="M31 54 q6 -28 39 -28 q33 0 39 28 l-7 5 q-32 -13 -64 0 z" fill="#ff4b4b" />}
      {who === "emma" && (
        <>
          <ellipse cx="70" cy="38" rx="52" ry="11" fill="#ffc800" />
          <path d="M42 38 q3 -24 28 -24 q25 0 28 24 z" fill="#ffc800" />
          <path d="M42 36 q28 8 56 0 l0 6 q-28 8 -56 0 z" fill="#ff86d0" />
        </>
      )}
      <Brows expression={expression} cy={52} />
      <Eyes expression={expression} cy={66} />
      {who === "ratna" && (
        <g fill="none" stroke="#333" strokeWidth="3">
          <circle cx="53" cy="66" r="13" /><circle cx="87" cy="66" r="13" /><path d="M66 66 h8" />
        </g>
      )}
      <path d="M70 72 q3 5 0 8" stroke="#b5764a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Mouth expression={expression} cy={88} />
      <circle cx="44" cy="82" r="6.5" fill="#ff9d9d" opacity="0.55" />
      <circle cx="96" cy="82" r="6.5" fill="#ff9d9d" opacity="0.55" />
      {expression === "semangat" && <><Sparkle x={18} y={34} /><Sparkle x={124} y={30} s={0.8} /></>}
    </>
  );
}

export function Avatar({ who, expression = "senang", size = 56 }: { who: CharacterId; expression?: Expression; size?: number }) {
  const c = CHARACTERS[who];
  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 140 140" role="img"
      aria-label={`${c.name}, ${c.role}`}>
      {who === "qori" ? <Qori expression={expression} /> : <Human who={who} expression={expression} />}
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
