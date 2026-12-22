import { useState } from "react";
import { ChevronDown, Volume2 } from "lucide-react";
import { answerMatches, cefrRate } from "./exercises";
import { NamedAvatar, SpeechRow } from "./Mascot";
import { speak } from "./speech";
import { ACADEMY_MODULES } from "./studio";

// Translator & Interpreter Academy: jalur penerjemah di menu Bicara.
// Satu modul terbuka pada satu waktu, baris ramping tanpa kartu bertumpuk.
export function Academy() {
  const [openId, setOpenId] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  return (
    <div>
      <p className="font-semibold text-[var(--dim)]">
        Menerjemahkan makna dan konteks, bukan kata per kata — bareng Bu Ratna.
      </p>
      <div className="mt-2 divide-y-2 divide-[var(--border)]">
        {ACADEMY_MODULES.map((mod) => {
          const open = openId === mod.id;
          return (
            <section key={mod.id} aria-label={`${mod.title}, level ${mod.cefr}`}>
              <button
                type="button"
                aria-expanded={open}
                aria-label={`${mod.title}, level ${mod.cefr}`}
                onClick={() => setOpenId(open ? "" : mod.id)}
                className="flex w-full items-center gap-3 py-3.5 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold leading-tight">{mod.title}</span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">{mod.goal}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[var(--info-bg)] px-2 py-0.5 text-xs font-black text-[var(--info-text)]">
                  {mod.cefr}
                </span>
                <ChevronDown size={20} className={`shrink-0 text-[var(--dim)] transition ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div className="pb-5">
                  <SpeechRow guide="teacher" mood="encourage" size={48}>
                    <p className="font-semibold leading-relaxed">{mod.explain}</p>
                  </SpeechRow>
                  <div className="mt-3 grid gap-2">
                    {mod.examples.map((e) => (
                      <div key={e.en} className="rounded-2xl bg-[var(--surface2)] p-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display font-bold leading-snug">{e.en}</p>
                          <button
                            type="button"
                            aria-label={`Dengarkan: ${e.en}`}
                            onClick={() => speak(e.en, cefrRate(mod.cefr))}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                          >
                            <Volume2 size={17} />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-[var(--dim)]">{e.id} · {e.note}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 font-display font-bold">Latihan terjemahan</p>
                  <div className="mt-2 grid gap-4">
                    {mod.drills.map((drill, i) => {
                      const key = `${mod.id}-${i}`;
                      const value = answers[key] ?? "";
                      const isChecked = checked[key];
                      const ok = isChecked
                        ? drill.keywords.every((k) => value.toLowerCase().includes(k.toLowerCase())) ||
                          answerMatches(value, drill.reference)
                        : false;
                      return (
                        <div key={key}>
                          <p className="text-xs font-black uppercase tracking-wide text-[var(--dim)]">
                            {drill.direction === "id-en" ? "Indonesia → Inggris" : "Inggris → Indonesia"}
                          </p>
                          <div className="mt-1 flex items-start justify-between gap-2">
                            <p className="min-w-0 font-display text-lg font-bold leading-snug">“{drill.source}”</p>
                            {/* r30: sumber bahasa Inggris boleh didengar
                                dulu (ketuk sendiri, tidak bunyi otomatis),
                                sama seperti contoh di atasnya. */}
                            {drill.direction === "en-id" && (
                              <button
                                type="button"
                                aria-label={`Dengarkan soal: ${drill.source}`}
                                onClick={() => speak(drill.source, cefrRate(mod.cefr))}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                              >
                                <Volume2 size={17} />
                              </button>
                            )}
                          </div>
                          <label className="mt-2 block">
                            <span className="sr-only">Terjemahanmu untuk: {drill.source}</span>
                            <input
                              value={value}
                              onChange={(e) => {
                                setAnswers((prev) => ({ ...prev, [key]: e.target.value }));
                                setChecked((prev) => ({ ...prev, [key]: false }));
                              }}
                              placeholder="Tulis terjemahanmu…"
                              autoComplete="off"
                              className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-semibold outline-none focus:border-[var(--blue)]"
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!value.trim()}
                            onClick={() => setChecked((prev) => ({ ...prev, [key]: true }))}
                            className="btn3d mt-2 w-full rounded-2xl bg-[var(--blue)] px-4 py-2.5 font-display font-bold text-white disabled:opacity-50"
                            style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                          >
                            Periksa
                          </button>
                          {isChecked && (
                            <div
                              className={`mt-2 flex items-start gap-2.5 rounded-2xl p-3 ${ok ? "bg-[var(--good-bg)] text-[var(--good-text)]" : "bg-[var(--warn-bg)] text-[var(--warn-text)]"}`}
                              role="status"
                            >
                              <NamedAvatar guide="qori" mood={ok ? "proud" : "encourage"} size={44} />
                              <div className="min-w-0 flex-1">
                                <p className="font-display font-bold">
                                  {ok ? "Maknanya tepat!" : "Belum tepat, bandingkan dengan acuan."}
                                </p>
                                <p className="mt-0.5 font-semibold">Acuan: “{drill.reference}”</p>
                                <p className="text-sm font-semibold">{drill.note}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
