import { useState } from "react";
import { ChevronDown, Play, Volume2 } from "lucide-react";
import { VERBS } from "./verbs";
import type { VerbMode } from "./exercises";
import { pronounceGuide } from "./pronounce";
import { speak } from "./speech";
import { SpeechRow } from "./Mascot";

// Belajar Verb: tiga bentuk kata kerja dijelaskan sangat sederhana,
// satu tombol utama kuis, level verb dan daftar verb sebagai baris
// ramping dengan panduan bunyi + tombol suara.

type Filter = "semua" | "tidak-beraturan" | "beraturan";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "tidak-beraturan", label: "Berubah" },
  { id: "beraturan", label: "Tambah -ed" },
];

const LEVELS: { mode: VerbMode; title: string; desc: string }[] = [
  { mode: "dasar", title: "Level 1 · Verb Dasar", desc: "Kenal artinya dulu: go = pergi, eat = makan." },
  { mode: "bentuk", title: "Level 2 · Verb 1, 2, 3", desc: "go → went → gone. Soal pertama langsung have/has + verb 3 dalam kalimat." },
  { mode: "kalimat", title: "Level 3 · Benar atau Salah?", desc: "Mulai have/has + verb 3, lalu pilih kalimat yang benar." },
];

export function VerbLab({
  onClose, onPlay,
}: {
  onClose: () => void;
  onPlay: (mode: VerbMode) => void;
}) {
  const [filter, setFilter] = useState<Filter>("semua");
  const verbs = VERBS.filter((verb) =>
    filter === "semua" ? true : filter === "beraturan" ? verb.regular : !verb.regular,
  );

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

          <h2 className="mt-1 font-display text-[28px] font-bold leading-tight">Belajar Verb</h2>
          <p className="font-semibold text-[var(--dim)]">
            Verb = kata kerja (pergi, makan, tidur). {VERBS.length} kata paling sering dipakai, tiap verb punya 3 bentuk.
          </p>

          <div className="mt-4">
            <SpeechRow guide="teacher" mood="encourage" size={52}>
              <p className="font-semibold leading-snug">
                Aku Bu Ratna. Hafalkan bertiga: <strong>go → went → gone</strong>.
              </p>
            </SpeechRow>
          </div>

          <section className="mt-4 divide-y-2 divide-[var(--border)]" aria-label="Tiga bentuk verb">
            {[
              { title: "Verb 1", when: "sekarang / biasa", example: "I go", sub: "Saya pergi" },
              { title: "Verb 2", when: "kemarin", example: "I went", sub: "Saya pergi kemarin" },
              { title: "Verb 3", when: "sudah/pernah setelah have/has · pasif setelah be: was eaten, is broken", example: "I have gone", sub: "Saya sudah pergi" },
            ].map((row) => (
              <div key={row.title} className="flex items-center gap-3 py-2.5">
                <span className="w-16 shrink-0 font-display text-lg font-bold text-[#a560d8]">{row.title}</span>
                <span className="min-w-[120px] flex-1">
                  <span className="block font-display font-bold leading-tight">{row.example}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{row.sub}</span>
                </span>
                <span className="max-w-[130px] text-right text-sm font-bold leading-tight text-[var(--dim)]">{row.when}</span>
              </div>
            ))}
          </section>
          <p className="mt-2 text-sm font-semibold leading-snug text-[var(--dim)]">
            Bentuk -ing sesudah am/is/are berarti sedang (I am learning).
            Tapi -ing tidak selalu sedang: I like swimming = saya suka
            berenang, Reading is fun = membaca itu menyenangkan.
          </p>

          <h3 className="mt-6 font-display text-xl font-bold">Latihan Verb</h3>
          <div className="divide-y-2 divide-[var(--border)]">
            {LEVELS.map((level, i) => (
              <div key={level.mode} className="flex items-center gap-3 py-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ce82ff] font-display font-bold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold leading-tight">{level.title}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{level.desc}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Main ${level.title}, 8 soal, dapat XP`}
                  onClick={() => onPlay(level.mode)}
                  className="shrink-0 rounded-xl border-2 border-b-4 border-[var(--accent)] bg-[var(--surface)] px-4 py-2 font-display font-bold uppercase tracking-wide text-[var(--accent-dark)]"
                >
                  Main
                </button>
              </div>
            ))}
          </div>

          <h3 className="mt-6 font-display text-xl font-bold">Daftar Verb</h3>
          <div className="chip-row mt-2" role="group" aria-label="Filter jenis verb">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full border-2 border-b-4 px-4 py-2 font-display font-bold ${
                  filter === f.id
                    ? "border-[#a560d8] bg-[#ce82ff] text-white"
                    : "border-[var(--border)] bg-[var(--surface)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
            {filter === "beraturan"
              ? "Verb beraturan gampang: verb 2 dan 3 cukup tambah -ed. Play → played → played."
              : filter === "tidak-beraturan"
                ? "Verb ini bentuknya berubah, jadi hafalkan bertiga. Go → went → gone."
                : "Yang berubah bentuk perlu dihafal. Yang tambah -ed lebih gampang."}
          </p>

          <section className="divide-y-2 divide-[var(--border)]" aria-label="Daftar verb">
            {verbs.map((verb) => (
              <div key={verb.v1} className="eq-cv flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-bold leading-tight">
                    {verb.v1} <span className="text-[var(--dim)]">→</span> {verb.v2}{" "}
                    <span className="text-[var(--dim)]">→</span> {verb.v3}
                  </p>
                  <p className="text-sm font-bold text-[var(--blue-dark)]">
                    {pronounceGuide(verb.v1)} · {pronounceGuide(verb.v2)} · {pronounceGuide(verb.v3)}
                  </p>
                  <p className="font-semibold text-[var(--dim)]">
                    {verb.id} · {verb.example}
                  </p>
                  {verb.note && (
                    <p className="text-sm font-semibold text-[#a560d8]">{verb.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Dengarkan ${verb.v1}, ${verb.v2}, ${verb.v3}`}
                  onClick={() => speak(`${verb.v1}. ${verb.v2}. ${verb.v3}.`, 0.8)}
                  className="btn3d flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                  style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                >
                  <Volume2 size={20} />
                </button>
              </div>
            ))}
          </section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="eq-bottom-pad">
          <div className="mx-auto w-full max-w-xl px-4 py-3">
            <button
              type="button"
              data-sound="primary"
              onClick={() => onPlay("campuran")}
              className="btn3d flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Play size={22} fill="currentColor" /> Kuis Verb Campuran
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
