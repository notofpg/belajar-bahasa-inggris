// r90 P0 HP lemah: gelombang Kata Paling Sering (freqbank.ts
// ±179 KB) hanya dimuat chunk lazy yang benar-benar memakainya
// (generator soal + Bank Kata). Beranda/Peta Kursus tidak lagi
// membayar parse-nya. Isi/urutan kata persis sama seperti dulu
// saat masih menempel di wordbank.ts.
import { FREQ_RAW } from "./freqbank";
import {
  BANK_LEVELS, BANK_WORDS, bankWords, type BankLevel, type BankWord,
} from "./wordbank";

export const FREQ_THEME_ID = "frekuensi";

export const FREQ_BANK_WORDS: BankWord[] = (["A1", "A2", "B1", "B2", "C1"] as BankLevel[])
  .flatMap((level) => (FREQ_RAW[level] ?? "")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const p = line.split("|");
      return {
        en: p[0] ?? "",
        id: p[1] ?? "",
        example: p[2] ?? "",
        exampleId: p[3] ?? "",
        level,
        themeId: FREQ_THEME_ID,
        themeTitle: "Kata Paling Sering",
        v2: p[4],
        v3: p[5],
      };
    }));

/** Seluruh kamus: kata tema dulu, gelombang frekuensi sesudahnya
 *  (urutan yang sama persis dengan BANK_WORDS lama). */
export const ALL_BANK_WORDS: BankWord[] = [...BANK_WORDS, ...FREQ_BANK_WORDS];

export function bankWordsAll(level?: BankLevel, themeId?: string): BankWord[] {
  if (themeId && themeId !== FREQ_THEME_ID) return bankWords(level, themeId);
  return ALL_BANK_WORDS.filter(
    (w) => (!level || w.level === level) && (!themeId || w.themeId === themeId),
  );
}

/**
 * Kata Hari Ini dari Bank Kata: berganti tiap tanggal, sesuai level
 * pengguna (bank kini sampai C1). Deterministik:
 * tanggal + level yang sama selalu memberi kata yang sama hari itu.
 */
export function wordOfDayBank(dateKey: string, level: string): BankWord {
  const bankLevel = (BANK_LEVELS.includes(level as BankLevel) ? level : "C1") as BankLevel;
  const pool = bankWordsAll(bankLevel);
  let h = 2166136261;
  const seed = `${dateKey}-${bankLevel}`;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return pool[Math.abs(h) % pool.length] as BankWord;
}
