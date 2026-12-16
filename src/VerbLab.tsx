import { useState } from "react";
import { ChevronDown, Play, Volume2 } from "lucide-react";
import { VERBS } from "./verbs";
import type { VerbMode } from "./exercises";
import { speak } from "./speech";
import { Mascot, NamedAvatar, SpeechRow, type GuideId } from "./Mascot";

// Layar Belajar Verb: penjelasan 3 bentuk kata kerja dengan bahasa
// sangat sederhana, daftar kata kerja yang bisa didengarkan bunyinya,
// lalu satu tombol besar untuk main kuis verb (dapat XP seperti latihan lain).

type Filter = "semua" | "tidak-beraturan" | "beraturan";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "tidak-beraturan", label: "Berubah" },
  { id: "beraturan", label: "Tambah -ed" },
];

const LEVELS: { mode: VerbMode; title: string; desc: string }[] = [
  { mode: "dasar", title: "Level 1 · Verb Dasar", desc: "Kenal artinya dulu: go = pergi, eat = makan." },
  { mode: "bentuk", title: "Level 2 · Verb 1, 2, 3", desc: "go → went → gone, dan kapan memakai tiap bentuk." },
  { mode: "kalimat", title: "Level 3 · Benar atau Salah?", desc: "Pilih kalimat yang benar, hindari yang salah." },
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
            style={{ background: "#ce82ff", boxShadow: "0 4px 0 #a560d8" }}
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-black uppercase tracking-wider opacity-90">
                  Kata kerja · {VERBS.length} kata paling sering dipakai
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold leading-tight">Belajar Verb</h2>
                <p className="font-semibold opacity-95">
                  Verb artinya kata kerja, seperti pergi, makan, tidur. Setiap verb punya 3 bentuk.
                </p>
              </div>
              <div className="shrink-0 text-center">
                <Mascot size={84} mood="encourage" className="anim-bob" />
                <span className="block text-xs font-black">Qori</span>
              </div>
            </div>
          </div>

          {/* Tiga bentuk, satu contoh yang sama */}
          <section className="mt-4 grid grid-cols-3 gap-2" aria-label="Tiga bentuk verb">
            {([
              { title: "Verb 1", when: "Sekarang / biasa", example: "I go", sub: "Saya pergi", guide: "you" },
              { title: "Verb 2", when: "Kemarin", example: "I went", sub: "Saya pergi kemarin", guide: "friend" },
              { title: "Verb 3", when: "Sudah / pernah", example: "I have gone", sub: "Saya sudah pergi", guide: "teacher" },
            ] as { title: string; when: string; example: string; sub: string; guide: GuideId }[]).map((box) => (
              <div key={box.title} className="eq-card p-3 text-center">
                <NamedAvatar guide={box.guide} mood="happy" size={40} className="mx-auto" />
                <p className="mt-1 font-display text-lg font-bold text-[#a560d8]">{box.title}</p>
                <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">{box.when}</p>
                <p className="mt-2 font-display font-bold leading-tight">{box.example}</p>
                <p className="text-sm font-semibold text-[var(--dim)]">{box.sub}</p>
              </div>
            ))}
          </section>
          <div className="mt-4">
            <SpeechRow guide="teacher" mood="encourage" size={52}>
              <p className="font-semibold">
                Aku Bu Ratna. Hafalkan bertiga:{" "}
                <strong>go → went → gone</strong>.
                Ketuk tombol suara untuk mendengar bunyinya.
              </p>
            </SpeechRow>
          </div>

          {/* Jalur level verb: mulai dari dasar, naik pelan-pelan */}
          <section className="mt-5 grid gap-2" aria-label="Level belajar verb">
            {LEVELS.map((level, i) => (
              <div key={level.mode} className="eq-card flex items-center gap-3 p-3">
                <span className="relative shrink-0">
                  <NamedAvatar
                    guide={(["friend", "teacher", "you"] as GuideId[])[i] ?? "friend"}
                    mood="happy"
                    size={48}
                  />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#ce82ff] font-display text-sm font-bold text-white" aria-hidden="true">
                    {i + 1}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold leading-tight">{level.title}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{level.desc}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Main ${level.title}, 8 soal, dapat XP`}
                  onClick={() => onPlay(level.mode)}
                  className="btn3d shrink-0 rounded-xl bg-[var(--accent)] px-4 py-2 font-display font-bold uppercase tracking-wide text-white"
                >
                  Main
                </button>
              </div>
            ))}
          </section>

          <div className="mt-6 flex items-center gap-3">
            <NamedAvatar guide="friend" mood="happy" size={48} />
            <div>
              <h3 className="font-display text-xl font-bold leading-tight">Daftar Verb</h3>
              <p className="text-sm font-semibold text-[var(--dim)]">Nara menemanimu menghafal satu-satu.</p>
            </div>
          </div>

          <div className="chip-row mt-5" role="group" aria-label="Filter jenis verb">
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

          <section className="mt-4 grid gap-2" aria-label="Daftar verb">
            {verbs.map((verb) => (
              <div key={verb.v1} className="eq-card flex items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-bold leading-tight">
                    {verb.v1} <span className="text-[var(--dim)]">→</span> {verb.v2}{" "}
                    <span className="text-[var(--dim)]">→</span> {verb.v3}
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
        <div className="pb-safe">
          <div className="mx-auto w-full max-w-xl px-4 py-3">
            <button
              type="button"
              onClick={() => onPlay("campuran")}
              className="btn3d flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Play size={22} fill="currentColor" /> Kuis Campuran · Dapat XP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
