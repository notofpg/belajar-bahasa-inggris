import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, Volume2, X } from "lucide-react";
import {
  BANK_LEVELS, BANK_THEMES, BANK_TOTAL,
  type BankLevel, type BankWord,
} from "./wordbank";
import { FREQ_THEME_ID, bankWordsAll as bankWords } from "./freqwords";
import { blankWordInSentence, cefrRate, wordFormInSentence } from "./exercises";
import { pronounceGuide } from "./pronounce";
import { speak } from "./speech";
import { SpeechRow } from "./Mascot";

// Bank Kata adalah KAMUS untuk mencari kata (r40), bukan jalur
// belajar utama: belajar hariannya lewat tombol Lanjut satu pintu,
// kata diajarkan di dalam cerita/kalimat. Di sini kata yang dibuka
// tetap bisa langsung dipakai lewat isian kalimat contohnya; benar
// masuk SRS + kosakata, salah saat menjelajah tidak menghukum.

const LEVEL_DESC: Record<BankLevel, string> = {
  A1: "A1 · Pemula: kata sehari-hari paling dasar.",
  A2: "A2 · Dasar lanjut: cerita kemarin dan rencana besok.",
  B1: "B1 · Menengah: pengalaman, opini, dan alasan.",
  B2: "B2 · Pengenalan lanjutan: diskusi dan bahasa natural.",
  C1: "C1 · Pengenalan lanjutan: nuansa, idiom, bahasa formal. Bukan jaminan mahir C1.",
};

export function WordBank({
  initialLevel, onClose, onWordUsed,
}: {
  initialLevel: BankLevel;
  onClose: () => void;
  /** Kata berhasil dipakai di kalimat contoh: catat SRS + kosakata. */
  onWordUsed?: (word: BankWord) => void;
}) {
  const [level, setLevel] = useState<BankLevel>(initialLevel);
  const [themeId, setThemeId] = useState<string>("keluarga");
  const [query, setQuery] = useState("");
  const [openWord, setOpenWord] = useState("");
  const [practice, setPractice] = useState("");
  const [practiceResult, setPracticeResult] = useState<boolean | null>(null);
  const theme = BANK_THEMES.find((t) => t.id === themeId)
    ?? (themeId === FREQ_THEME_ID
      ? { id: FREQ_THEME_ID, title: "Kata Paling Sering" }
      : BANK_THEMES[0]);
  const { words, totalMatches } = useMemo(() => {
    const q = query.trim().toLowerCase();
    // r88 temuan vision (cari/filter level): pencarian melintasi
    // SEMUA level seperti Video Tutorial — mencari kata tidak
    // boleh kosong hanya karena level terpilih beda. Yang persis
    // sama/awalan tampil dulu, lalu urutan level A1 ke C1.
    const base = q
      ? bankWords()
          .filter((w) => w.en.toLowerCase().includes(q) || w.id.toLowerCase().includes(q))
          .sort((a, b) => {
            const skor = (w: BankWord) => w.en.toLowerCase() === q ? 0
              : w.en.toLowerCase().startsWith(q) ? 1 : 2;
            return skor(a) - skor(b)
              || BANK_LEVELS.indexOf(a.level) - BANK_LEVELS.indexOf(b.level);
          })
      : bankWords(level, themeId);
    // Maksimal 60 baris dirender agar layar ringan; jumlah sebenarnya
    // tetap ditampilkan jujur di judul hasil cari.
    return { words: base.slice(0, 60), totalMatches: base.length };
  }, [level, themeId, query]);

  return (
    <div className="eq-fixed-screen eq-dots fixed inset-0 z-40 overflow-y-auto">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pb-16 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Kembali"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
          >
            <ChevronDown size={26} className="rotate-90" />
          </button>

          <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">Bank Kata</h2>
          <p className="font-semibold text-[var(--dim)]">
            Kamus rujukan {BANK_TOTAL} entri kata &amp; frasa · 12 tema + Kata Paling Sering · bukan target jalur kursus
          </p>
          <div className="mt-3">
            <SpeechRow guide="qori" mood="encourage" size={48}>
              <p className="font-semibold leading-snug">
                Ini kamus rujukan untuk mencari kata, bukan angka kemajuanmu. Belajar utamanya tetap lewat
                tombol Lanjut di Beranda, kata diajarkan di dalam cerita.
                Di sini ketuk kata, dengarkan kalimatnya, lalu pakai kata
                itu di kalimat contohnya.
              </p>
            </SpeechRow>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2" role="group" aria-label="Pilih level bank kata">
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
          <p className="mt-1.5 text-sm font-semibold text-[var(--dim)]">{LEVEL_DESC[level]}</p>

          <label className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
            <Search size={20} className="shrink-0 text-[var(--dim)]" />
            <span className="sr-only">Cari kata di bank kata, semua level</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kata… family / keluarga"
              className="min-w-0 flex-1 bg-transparent font-semibold outline-none"
            />
          </label>

          {!query.trim() && (
            <div className="chip-row mt-3" role="group" aria-label="Pilih tema bank kata">
              <button
                type="button"
                aria-label="Tema Kata Paling Sering"
                aria-pressed={themeId === FREQ_THEME_ID}
                onClick={() => { setThemeId(FREQ_THEME_ID); setLevel("A1"); }}
                className="rounded-full border-2 border-b-4 px-3.5 py-1.5 font-display text-sm font-bold"
                style={themeId === FREQ_THEME_ID
                  ? { background: "#58cc02", borderColor: "#46a302", color: "#fff" }
                  : { borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Kata Paling Sering
              </button>
              {BANK_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`Tema ${t.title}`}
                  aria-pressed={themeId === t.id}
                  onClick={() => setThemeId(t.id)}
                  className="rounded-full border-2 border-b-4 px-3.5 py-1.5 font-display text-sm font-bold"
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
              ? `Hasil cari semua level (${totalMatches}${totalMatches > words.length ? `, ${words.length} pertama ditampilkan` : ""})`
              : `${theme?.title} · ${level} · ${totalMatches} kata${totalMatches > words.length ? ` (${words.length} pertama ditampilkan, cari untuk sisanya)` : ""}`}
          </h3>

          {words.length === 0 ? (
            <p className="mt-3 font-semibold text-[var(--dim)]">
              Kata itu belum ada di Bank Kata. Coba kata yang lebih pendek atau ejaan lain.
            </p>
          ) : (
            <div className="divide-y-2 divide-[var(--border)]">
              {words.map((w) => {
                const key = `${w.themeId}-${w.level}-${w.en}`;
                const open = openWord === key;
                return (
                  <article key={key} className="eq-cv py-2.5">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-label={`${w.en}, dibaca ${pronounceGuide(w.en)}, artinya ${w.id}. Ketuk untuk contoh kalimat.`}
                        onClick={() => {
                          setOpenWord(open ? "" : key);
                          setPractice("");
                          setPracticeResult(null);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <span className="block font-display text-lg font-bold leading-tight">
                          {w.en}{" "}
                          <span className="text-sm font-bold text-[var(--blue-dark)]">{pronounceGuide(w.en)}</span>
                        </span>
                        <span className="block text-sm font-semibold text-[var(--dim)]">
                          {w.id}
                          {query.trim() ? ` · Level ${w.level} · Tema ${w.themeTitle}` : ""}
                          {w.v2 ? ` · verb 2 ${w.v2} · verb 3 ${w.v3}` : ""}
                        </span>
                      </button>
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
                    {open && (
                      <div className="mt-2 rounded-2xl bg-[var(--surface2)] p-3">
                        {w.v2 && (
                          <p className="text-sm font-bold text-[var(--info-text)]">
                            verb 1 {w.en} (sekarang/biasa) · verb 2 {w.v2} (kemarin) · verb 3 {w.v3} (sudah, setelah have/has)
                          </p>
                        )}
                        <p className="mt-0.5 font-semibold">{w.example}</p>
                        <p className="text-sm font-semibold text-[var(--dim)]">{w.exampleId}</p>
                        <button
                          type="button"
                          aria-label={`Dengarkan contoh: ${w.example}`}
                          onClick={() => speak(w.example, cefrRate(w.level))}
                          className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-[var(--blue)]"
                        >
                          <Volume2 size={15} /> Dengarkan kalimatnya
                        </button>
                        <div className="mt-3 border-t-2 border-[var(--border)] pt-3">
                          <p className="font-display font-bold">Pakai kata ini</p>
                          <p className="mt-0.5 font-semibold leading-snug">
                            {blankWordInSentence(w.example, w.en)}
                            <span className="block text-sm text-[var(--dim)]">
                              {w.exampleId} Kata yang hilang artinya “{w.id}”.
                            </span>
                          </p>
                          <div className="mt-2 flex gap-2">
                            <input
                              value={practice}
                              onChange={(e) => {
                                setPractice(e.target.value);
                                setPracticeResult(null);
                              }}
                              aria-label={`Tulis kata yang hilang untuk ${w.id}`}
                              placeholder="Tulis kata Inggrisnya"
                              autoCapitalize="none"
                              autoCorrect="off"
                              className="min-w-0 flex-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 font-semibold outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const ok = practice.trim().toLowerCase()
                                  === wordFormInSentence(w.example, w.en).toLowerCase()
                                  || practice.trim().toLowerCase() === w.en.toLowerCase();
                                setPracticeResult(ok);
                                if (ok) onWordUsed?.(w);
                              }}
                              className="btn3d shrink-0 rounded-2xl bg-[var(--accent)] px-4 py-2.5 font-display font-bold text-white"
                            >
                              Cek
                            </button>
                          </div>
                          {practiceResult !== null && (
                            <p
                              role="status"
                              className={`mt-2 flex items-start gap-1.5 rounded-2xl px-3 py-2 font-semibold leading-snug ${
                                practiceResult
                                  ? "bg-[var(--good-bg)] text-[var(--good-text)]"
                                  : "bg-[var(--bad-bg)] text-[var(--bad-text)]"
                              }`}
                            >
                              {practiceResult
                                ? <Check size={18} className="mt-0.5 shrink-0" />
                                : <X size={18} className="mt-0.5 shrink-0" />}
                              {practiceResult
                                ? `Benar. “${w.en}” sekarang masuk Review Ingatan dan akan muncul lagi berjeda.`
                                : `Belum tepat. Kata yang hilang: “${wordFormInSentence(w.example, w.en)}” (${w.id}). Coba tulis lagi, tidak ada hukuman.`}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
