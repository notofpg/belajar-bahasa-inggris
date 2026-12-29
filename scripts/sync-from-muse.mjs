#!/usr/bin/env node
// Sinkronisasi satu sumber file: Muse Space english-quest -> standalone ini.
// Default DRY-RUN: hanya melaporkan. Pakai --apply untuk benar-benar menyalin.
// File runtime adapter standalone TIDAK PERNAH ditimpa (progres per Chrome,
// Gemini dari browser, lepas SDK Muse). Lihat WORKFLOW.md.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const spaceSrc = resolve(root, "..", "ts-spaces", "english-quest", "client", "src");
const standaloneSrc = join(root, "src");
const apply = process.argv.includes("--apply");

// File bersama: sumbernya file asli Muse, disalin apa adanya.
const SHARED = [
  "Shell.tsx", "BankKata.tsx", "LearnTab.tsx", "LessonIntro.tsx",
  "LessonRunner.tsx", "ReadingCorner.tsx",
  "reading.ts", "WritingStudio.tsx", "writing.ts",
  "ListeningStudio.tsx", "listening.ts",
  "TranslatorStudio.tsx", "translator.ts",
  "SpeakingStudio.tsx", "VerbLab.tsx", "bankextra.ts", "curriculum.ts",
  "exercises.ts", "freqbank.ts", "freqwords.ts", "game.ts", "learning.ts",
  "pronounce.ts", "rumus.ts", "sound.ts",
  "vocabstories.ts",
  "speech.ts", "studio.ts", "keyboard.ts", "verbs.ts", "wordbank.ts",
  // r97 MVP Guru AI satu unit Di Warung: layar lazy + rubrik + state
  // kecilnya ikut sinkronisasi seperti file bersama lain.
  "GuruAiWarung.tsx", "guru-ai.ts", "guru-ai-state.ts",
  "VideoTutorial.tsx", "video-thumbs.ts", "video-types.ts",
  // Detail per video (thumbnail + Rangkuman Qori) dimuat satu-satu saat
  // kartu mendekati layar/diketuk; daftarnya dibaca dari sumber Muse
  // supaya video baru tidak tertinggal sinkronisasi.
  ...readdirSync(join(spaceSrc, "video-details"))
    .filter((n) => /^video-detail-.+\.ts$/.test(n))
    .sort()
    .map((n) => `video-details/${n}`),
];
// Runtime adapter standalone: jangan ditimpa sinkronisasi.
// music-data-*.ts: di Muse berisi URL file audio, di website berisi
// data URI teks lagu yang sama (push GitHub hanya menerima file teks).
const ADAPTERS = ["App.tsx", "Mascot.tsx", "GeminiSettings.tsx", "api.ts", "main.tsx", "theme.css", "gemini.ts", "vite-env.d.ts", "music-data-opus.ts", "music-data-aac.ts", "characters-data.ts"];

// Patch teks khusus website pada file bersama (visual/parity tidak berubah):
// di Muse "AI bawaan" adalah inferensi platform, di website cadangan
// terakhirnya koreksi pola offline (AI bawaan website sendiri berlabel
// via "server"), jadi labelnya diganti teks jujur setiap sinkronisasi.
const WEBSITE_TEXT_PATCHES = {
  // r93: Shell Beranda memakai gambar karakter; di website gambarnya
  // data URI teks (characters-data.ts), bukan file webp biner yang
  // tidak bisa ikut push snapshot.
  "Shell.tsx": [[
    `import qoriPenjelajah from "./assets/characters/qori-penjelajah.webp";
import qoriPelajar from "./assets/characters/qori-pelajar.webp";
import qoriMahkota from "./assets/characters/qori-mahkota.webp";
import qoriKoki from "./assets/characters/qori-koki.webp";
import qoriAstronot from "./assets/characters/qori-astronot.webp";
import kamuImg from "./assets/characters/kamu.webp";
import kamuCewekImg from "./assets/characters/kamu-cewek.webp";
import biboImg from "./assets/characters/bibo.webp";
import sakaImg from "./assets/characters/saka.webp";`,
    `import {
  qoriPenjelajahImg as qoriPenjelajah, qoriPelajarImg as qoriPelajar,
  qoriMahkotaImg as qoriMahkota, qoriKokiImg as qoriKoki,
  qoriAstronotImg as qoriAstronot, kamuImg, kamuCewekImg, biboImg, sakaImg,
} from "./characters-data";`,
  ]],
  // r78: batas input jawaban ketik LessonRunner (400, skema
  // answerCheck.given) ditulis lokal di website, bukan macro SDK.
  "LessonRunner.tsx": [[
    `import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();`,
    `import { api } from "./api";

// Adaptasi runtime website: batas input dari skema server Muse, ditulis langsung.
const FIELDS = {
  answerCheck: { given: { name: "given", maxLength: 400, required: true } },
};`,
  ]],
  // Di Muse batas textarea datang dari skema action lewat macro SDK;
  // di website batas yang sama ditulis lokal (2600 karakter).
  "WritingStudio.tsx": [[
    `import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();`,
    `import { api, type ApiResponse } from "./api";

const FIELDS = {
  writingEvaluate: { text: { name: "text", maxLength: 2600, required: true } },
};`,
  ]],
  // Sama seperti WritingStudio: batas textarea translator (2600)
  // ditulis lokal di website, bukan dari macro SDK Muse.
  "TranslatorStudio.tsx": [[
    `import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();`,
    `import { api, type ApiResponse } from "./api";

const FIELDS = {
  translatorEvaluate: { text: { name: "text", maxLength: 2600, required: true } },
};`,
  ]],
  // r97: batas jawaban Guru AI (240, skema guruAiFeedback.answer)
  // ditulis lokal di website, bukan macro SDK.
  "GuruAiWarung.tsx": [[
    `import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";`,
    `import { api } from "./api";`,
  ], [
    `const FIELDS = actionFields<typeof Actions>();`,
    `// Adaptasi runtime website: batas input dari skema server Muse, ditulis langsung.
const FIELDS = {
  guruAiFeedback: { answer: { name: "answer", maxLength: 240, required: true } },
};`,
  ]],
};

const SECRET_PATTERNS = [
  /AIza[0-9A-Za-z_-]{20,}/, /\bAQ\.[0-9A-Za-z_-]{20,}/,
  /ghp_[0-9A-Za-z]{20,}/, /github_pat_[0-9A-Za-z_]{20,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /sk-[0-9A-Za-z]{20,}/,
];
const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 12);

let changed = 0, same = 0, problems = 0;
console.log(`Mode: ${apply ? "APPLY (menyalin)" : "DRY-RUN (tidak mengubah apa pun)"}`);
console.log(`Sumber Muse : ${spaceSrc}`);
console.log(`Standalone   : ${standaloneSrc}\n`);

for (const name of SHARED) {
  const from = join(spaceSrc, name), to = join(standaloneSrc, name);
  if (!existsSync(from)) { console.log(`HILANG-DI-MUSE  ${name}`); problems++; continue; }
  let srcText = readFileSync(from, "utf8");
  for (const [oldText, newText] of WEBSITE_TEXT_PATCHES[name] ?? []) {
    if (!srcText.includes(oldText)) {
      console.log(`PATCH-TIDAK-KETEMU  ${name}: ${oldText} (periksa teks website manual)`);
      problems++;
    } else {
      srcText = srcText.split(oldText).join(newText);
    }
  }
  const srcBuf = Buffer.from(srcText, "utf8");
  const secret = SECRET_PATTERNS.find((p) => p.test(srcBuf.toString("utf8")));
  if (secret) { console.log(`SECRET-DITOLAK  ${name} (pola rahasia terdeteksi, tidak disalin)`); problems++; continue; }
  const dstBuf = existsSync(to) ? readFileSync(to) : null;
  if (dstBuf && hash(dstBuf) === hash(srcBuf)) { console.log(`SAMA            ${name}  ${hash(srcBuf)}`); same++; continue; }
  console.log(`BERUBAH         ${name}  ${dstBuf ? hash(dstBuf) : "(baru)"} -> ${hash(srcBuf)}`);
  changed++;
  if (apply) { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, srcBuf); }
}
console.log("\nRuntime adapter standalone (tidak ditimpa):");
for (const name of ADAPTERS) console.log(`  ADAPTER       ${name}${existsSync(join(standaloneSrc, name)) ? "" : "  (HILANG!)"}`);
console.log(`\nRingkasan: ${same} sama, ${changed} berubah${apply ? " (sudah disalin)" : " (dry-run, belum disalin)"}, ${problems} masalah.`);
if (problems) process.exit(1);
if (changed && !apply) console.log("Jalankan dengan --apply hanya setelah user menyetujui, lalu tes/build + secret scan sebelum push.");
