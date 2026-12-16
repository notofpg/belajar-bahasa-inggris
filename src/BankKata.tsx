import { useMemo, useState } from "react";
import { ChevronDown, Search, Volume2 } from "lucide-react";
import {
  BANK_LEVELS, BANK_THEMES, BANK_TOTAL, bankWords,
  type BankLevel,
} from "./wordbank";
import { cefrRate } from "./exercises";
import { speak } from "./speech";
import { Mascot, SpeechRow } from "./Mascot";

// Layar Bank Kata: semua kata terstruktur per level (A1-B2) dan tema.
// Satu langkah jelas: pilih level, pilih tema, ketuk suara untuk dengar.
// Kata kerja menampilkan verb 1/2/3 dan kapan dipakai.

export function WordBank({
  initialLevel, onClose,
}: {
  initialLevel: BankLevel;
  onClose: () => void;
}) {
  const [level, setLevel] = useState<BankLevel>(initialLevel);
  const [themeId, setThemeId] = useState<string>("keluarga");
  const [query, setQuery] = useState("");
  const theme = BANK_THEMES.find((t) => t.id === themeId) ?? BANK_THEMES[0];
  const words = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? bankWords(level).filter(
          (w) => w.en.toLowerCase().includes(q) || w.id.toLowerCase().includes(q),
        )
      : bankWords(level, themeId);
    return base.slice(0, 60);
  }, [level, themeId, query]);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <div
            className="mt-2 rounded-2xl p-5 text-white"
            style={{ background: "#1cb0f6", boxShadow: "0 4px 0 #1899d6" }}
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black uppercase tracking-wider opacity-90">
                  {BANK_TOTAL} kata &amp; frasa · 12 tema · level A1–B2
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold leading-tight">Bank Kata</h2>
                <p className="font-semibold opacity-95">
                  Kata-kata ini yang kamu latih di peta level dan latihan.
                  Ketuk tombol suara untuk mendengar bunyinya.
                </p>
              </div>
              <div className="shrink-0 text-center">
                <Mascot size={84} mood="happy" className="anim-bob" />
                <span className="block text-xs font-black">Qori</span>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <SpeechRow guide="qori" mood="encourage" size={48}>
              <p className="font-semibold">
                Mulai dari levelmu, satu tema dulu. Kata yang sama akan
                muncul lagi di latihan dengan bentuk soal berbeda.
              </p>
            </SpeechRow>
          </div>

          {/* Pilih level */}
          <div className="mt-5 grid grid-cols-4 gap-2" role="group" aria-label="Pilih level bank kata">
            {BANK_LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                aria-label={`Level ${lv}`}
                aria-pressed={level === lv}
                onClick={() => setLevel(lv)}
                className={`rounded-2xl border-2 border-b-4 px-2 py-2.5 font-display text-lg font-bold ${
                  level === lv
                    ? "border-[#1899d6] bg-[#1cb0f6] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">
            {level === "A1" && "A1 · Pemula: kata sehari-hari paling dasar."}
            {level === "A2" && "A2 · Dasar lanjut: cerita kemarin dan rencana besok."}
            {level === "B1" && "B1 · Menengah: pengalaman, opini, dan alasan."}
            {level === "B2" && "B2 · Mahir: diskusi dan bahasa yang natural."}
          </p>

          {/* Cari kata */}
          <label className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-3">
            <Search size={20} className="shrink-0 text-[var(--dim)]" />
            <span className="sr-only">Cari kata di bank kata level {level}</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari kata level ${level}… contoh: family / keluarga`}
              className="min-w-0 flex-1 bg-transparent font-semibold outline-none"
            />
          </label>

          {/* Pilih tema */}
          {!query.trim() && (
            <div className="chip-row mt-4" role="group" aria-label="Pilih tema bank kata">
              {BANK_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`Tema ${t.title}`}
                  aria-pressed={themeId === t.id}
                  onClick={() => setThemeId(t.id)}
                  className="rounded-full border-2 border-b-4 px-4 py-2 font-display font-bold"
                  style={themeId === t.id
                    ? { background: t.color, borderColor: t.dark, color: "#fff" }
                    : { borderColor: "var(--border)", background: "var(--surface)" }}
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}

          <h3 className="mt-5 font-display text-xl font-bold">
            {query.trim()
              ? `Hasil cari di level ${level} (${words.length})`
              : `${theme?.title} · ${level} · ${words.length} kata`}
          </h3>

          {words.length === 0 ? (
            <p className="eq-card mt-3 p-4 font-semibold text-[var(--dim)]">
              Kata itu belum ada di level {level}. Coba level lain, atau
              cari kata yang lebih pendek.
            </p>
          ) : (
            <div className="mt-3 grid gap-3">
              {words.map((w) => (
                <article key={`${w.themeId}-${w.level}-${w.en}`} className="eq-card p-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl font-bold leading-tight">
                        {w.en}{" "}
                        <span className="text-base font-semibold text-[var(--dim)]">= {w.id}</span>
                      </p>
                      {query.trim() && (
                        <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">
                          Tema {w.themeTitle}
                        </p>
                      )}
                      {w.v2 && (
                        <p className="mt-1 inline-block rounded-full bg-[var(--info-bg)] px-2.5 py-0.5 text-sm font-bold text-[var(--info-text)]">
                          verb 1 {w.en} · verb 2 {w.v2} (kemarin) · verb 3 {w.v3} (sudah)
                        </p>
                      )}
                      <p className="mt-1.5 font-semibold">{w.example}</p>
                      <p className="text-sm font-semibold text-[var(--dim)]">{w.exampleId}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Dengarkan pengucapan ${w.en}`}
                      onClick={() => speak(w.v2 ? `${w.en}. ${w.v2}. ${w.v3}.` : w.en, cefrRate(w.level))}
                      className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                      style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                    >
                      <Volume2 size={20} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
