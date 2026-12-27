// r90 P0 HP lemah: pengantar pelajaran chunk lazy tersendiri
// (beserta data Rumus), jadi Beranda/Belajar tidak membayar
// parse-nya sebelum pelajaran pertama dibuka.
import { lazy, useState } from "react";
import { ChevronDown, Play, Volume2 } from "lucide-react";
import type { FlatLesson } from "./curriculum";
import type * as ExercisesModuleType from "./exercises";
import { SpeechRow } from "./Mascot";
import { cefrRate, pronounceGuide } from "./pronounce";
import { rumusOf } from "./rumus";
import { polaSegments, speak } from "./speech";
import { SRS_SCHEDULE_LABEL } from "./game";

const MateriDibacakan = lazy(() =>
  import("./LessonRunner").then((m) => ({ default: m.MateriDibacakan })));

type ExercisesModule = typeof ExercisesModuleType;

// ============================ PENGANTAR PELAJARAN ============================
// Seperti les singkat satu layar: judul, contoh dengar-tirukan, kata
// baru (maksimal 6, dengan bunyinya), penjelasan ringkas, satu tombol.

export function LessonIntro({
  lesson, done, boost, initialPhase, onPhase, onClose, onStart, ex,
}: {
  lesson: FlatLesson;
  /** Modul soal yang sudah dimuat (chunk lazy r88). */
  ex: ExercisesModule;
  done: boolean;
  boost: boolean;
  initialPhase: number;
  onPhase: (phase: number) => void;
  onClose: () => void;
  onStart: () => void;
}) {
  // Alur jelas untuk pemula absolut, SATU langkah per layar:
  // Penjelasan -> (Rumus) -> Cerita & kata -> latihan. Kata baru
  // tidak lagi grid daftar hafalan (r40): kata tampil sebagai
  // penopang di bawah kalimat/dialog/bacaan tempat kata itu dipakai,
  // didengar dan ditirukan di dalam kalimatnya.
  const [langkah, setLangkahState] = useState(
    Math.min(2, Math.max(0, initialPhase)));
  const setLangkah = (phase: number) => {
    setLangkahState(phase);
    onPhase(phase);
  };
  const vocab = lesson.vocab;
  const examples = lesson.examples;
  // r18: pelajaran yang membuka pola baru punya langkah Rumus sendiri —
  // pola kalimatnya ditulis jelas seperti rumus, bukan tersirat di
  // penjelasan. Sesudah itu rumus dipakai dua kali di latihan tanpa
  // pilihan, masuk jadwal pengulangan, dan diuji di ulangan/evaluasi.
  const rumus = rumusOf(lesson.id);
  const namaLangkah = rumus
    ? ["Penjelasan", "Rumus", "Cerita & kata"]
    : ["Penjelasan", "Cerita & kata"];
  // r53: kartu konteks tidak mengulang kalimat yang sama. Dulu
  // Pelajaran 1 menampilkan "Nice to meet you" dua kali (contoh +
  // kalimat, beda tanda titik saja) dan "My name is Andi" lagi
  // sesudah "Hello! My name is Andi." — 10 kartu untuk 7 kata,
  // pemula nol menggeser jauh sebelum latihan mulai.
  const normalKonteks = (t: string) =>
    t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const konteksMentah = [
    ...examples.map((e) => ({ en: e.en, id: e.id, note: e.note as string | undefined })),
    ...(lesson.dialogue
      ? [{
          en: lesson.dialogue.line,
          // Arti kalimatnya dulu (konteks Indonesia), balasannya di
          // catatan. Dulu yang tampil hanya "Balasan yang tepat: …"
          // sehingga pertanyaan Emma tidak pernah diterjemahkan.
          id: lesson.dialogue.lineId
            ?? `Balasan yang tepat: ${lesson.dialogue.answer}`,
          note: lesson.dialogue.lineId
            ? `${lesson.dialogue.why} Balasan yang tepat: ${lesson.dialogue.answer}`
            : lesson.dialogue.why,
        }]
      : []),
    ...(lesson.reading
      ? [{ en: lesson.reading.text, id: lesson.reading.q, note: undefined }]
      : []),
    ...lesson.sentences.map((c) => ({ en: c.en, id: c.id, note: undefined })),
  ];
  const konteksKalimat = konteksMentah.filter((c, i) => {
    const kunci = normalKonteks(c.en);
    return !konteksMentah.slice(0, i).some((prev) => {
      const prevKunci = normalKonteks(prev.en);
      return prevKunci === kunci || prevKunci.includes(kunci);
    });
  });
  const kataDiKonteks = new Set(
    vocab
      .filter((w) => konteksKalimat.some((c) => ex.textContainsWord(c.en, w.en)))
      .map((w) => w.en.toLowerCase()),
  );
  const kataPendukung = vocab.filter(
    (w) => !kataDiKonteks.has(w.en.toLowerCase()));
  // Kata pendukung yang berbagi kalimat konteks yang sama tampil
  // satu kartu (r53: friend + goodbye dalam "Goodbye, my friend."),
  // bukan dua kartu kalimat yang sama persis.
  const pendukungGroups = [...kataPendukung.reduce((map, w) => {
    const ctx = ex.vocabContextFor(lesson, w);
    const example = ctx?.example ?? w.en;
    const group = map.get(example) ?? {
      example, exampleId: ctx?.exampleId ?? "", words: [] as typeof kataPendukung,
    };
    group.words.push(w);
    map.set(example, group);
    return map;
  }, new Map<string, { example: string; exampleId: string; words: typeof kataPendukung }>()).values()];
  const terakhir = namaLangkah.length - 1;
  const namaIni = namaLangkah[langkah];
  return (
    <div className="eq-fixed-top eq-dots fixed inset-0 z-40 flex flex-col">
      <div className="pt-safe">
        <div className="mx-auto w-full max-w-xl px-4 pt-2 md:max-w-[680px] lg:max-w-[840px]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (langkah > 0 ? setLangkah(langkah - 1) : onClose())}
              aria-label={langkah > 0 ? "Langkah sebelumnya" : "Kembali"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:bg-[var(--surface2)]"
            >
              <ChevronDown size={26} className="rotate-90" />
            </button>
            <div className="flex flex-1 items-center gap-1.5" aria-label={`Langkah ${langkah + 1} dari ${namaLangkah.length}: ${namaIni}`}>
              {namaLangkah.map((n, i) => (
                <span key={n} className={`h-2.5 flex-1 rounded-full ${i <= langkah ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />
              ))}
            </div>
            <span className="shrink-0 font-display text-sm font-bold text-[var(--dim)]">{langkah + 1}/{namaLangkah.length}</span>
          </div>
          <p className="mt-1 text-xs font-black uppercase tracking-wider" style={{ color: lesson.unit.dark }}>
            {lesson.unit.cefr} · {lesson.unit.title}{done ? " · Sudah selesai" : ""}
          </p>
          <h2 className="font-display text-[24px] font-bold leading-tight">{lesson.title}</h2>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-xl px-4 py-3 md:max-w-[680px] lg:max-w-[840px]" key={langkah}>
          {namaIni === "Penjelasan" && (
            <>
              <h3 className="font-display text-lg font-bold">Langkah 1 · Penjelasan guru</h3>
              <p className="mt-1 text-[17px] font-bold leading-snug">{lesson.goal}</p>
              <div className="mt-3">
                <SpeechRow guide="teacher" mood="encourage" size={52}>
                  <div className="grid gap-1.5">
                    {lesson.explain.split(/(?<=[.!?])\s+/).filter(Boolean).map((sentence) => (
                      <p key={sentence} className="font-semibold leading-snug">{sentence}</p>
                    ))}
                  </div>
                </SpeechRow>
              </div>
              <MateriDibacakan
                text={`Tujuan pelajaran ini: ${lesson.goal}. ${lesson.explain}`}
                lang="id"
                label="Qori bacakan penjelasannya"
              />
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                Sesudah ini: baca cerita dan kalimatnya, kata baru hidup di dalamnya, baru latihan satu soal per layar.
                Salah tidak apa-apa — belajar tidak pernah berhenti.
                Bintang: 3 bila skor 90+ dan soal bicara benar-benar
                diucapkan, 2 bila 70+, 1 bila selesai di bawah 70.
                Di luar dan tidak bisa bicara? Ketik saja per soal —
                bintang sesi maksimal 2, karena bintang ketiga adalah
                bintang bicara yang belum dinilai. Soal bicara yang
                dilewati juga belum dinilai, bukan gagal.
                {boost && <span className="font-display font-bold text-[#7a5b00]"> Boost XP 2x aktif!</span>}
              </p>
            </>
          )}

          {namaIni === "Rumus" && rumus && (
            <>
              <h3 className="font-display text-lg font-bold">Langkah {langkah + 1} · Rumus: {rumus.judul}</h3>
              <div className="mt-3 rounded-3xl border-2 border-[var(--blue)] bg-[var(--info-bg)] p-4">
                <p className="font-display text-[19px] font-bold leading-snug text-[var(--info-text)]">{rumus.pola}</p>
                <p className="mt-1.5 font-semibold leading-snug text-[var(--info-text)]">{rumus.arti}</p>
              </div>
              <div className="mt-3 grid gap-2">
                {rumus.contoh.map((c) => (
                  <div key={c.en} className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="font-display text-[17px] font-bold leading-tight">{c.en}</p>
                      <p className="text-sm font-semibold text-[var(--dim)]">{c.id}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Dengarkan: ${c.en}`}
                      onClick={() => speak(c.en, cefrRate(lesson.unit.cefr))}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                    >
                      <Volume2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <SpeechRow guide="teacher" mood="encourage" size={48}>
                  <p className="font-semibold leading-snug">
                    Jebakannya: {rumus.jebakan} Nanti rumus ini kamu pakai sendiri di latihan, tanpa pilihan jawaban, lalu diulang lagi {SRS_SCHEDULE_LABEL} sampai nempel.
                  </p>
                </SpeechRow>
              </div>
            </>
          )}

          {namaIni === "Rumus" && rumus && (
            <MateriDibacakan
              text={`Rumus ${rumus.judul}. ${rumus.pola}. ${rumus.arti}`}
              lang="id"
              label="Qori bacakan rumusnya"
              segments={[
                { text: `Rumus ${rumus.judul}. Polanya begini.`, lang: "id" },
                ...polaSegments(rumus.pola),
                { text: rumus.arti, lang: "id" },
                { text: "Contohnya.", lang: "id" },
                ...rumus.contoh.flatMap((c) => [
                  { text: c.en, lang: "en" as const },
                  { text: `Artinya ${c.id}`, lang: "id" as const },
                ]),
                { text: `Jebakannya: ${rumus.jebakan}`, lang: "id" },
              ]}
            />
          )}

          {namaIni === "Cerita & kata" && (
            <>
              <h3 className="font-display text-lg font-bold">
                Langkah {langkah + 1} · Cerita &amp; kata
              </h3>
              <p className="mt-0.5 text-sm font-semibold text-[var(--dim)]">
                Kata baru tidak dihafalkan sendirian. Baca kalimatnya,
                dengarkan, tirukan keras-keras; arti kata ada di bawah
                kalimat tempat kata itu dipakai.
              </p>
              <MateriDibacakan
                text={examples.map((e) => e.en).join(" ")}
                lang="en"
                label="Dengarkan semua kalimat cerita"
                segments={examples.flatMap((e) => [
                  { text: e.en, lang: "en" as const },
                  { text: `Artinya: ${e.id}`, lang: "id" as const },
                ])}
              />
              <div className="mt-3 grid gap-3">
                {konteksKalimat.map((c, i) => {
                  const chips = vocab.filter(
                    (w) => ex.textContainsWord(c.en, w.en));
                  return (
                    <SpeechRow
                      key={`${c.en}-${i}`}
                      guide={i % 2 === 0 ? "friend" : "you"}
                      mood="happy"
                      size={44}
                      side={i % 2 === 0 ? "left" : "right"}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-lg font-bold leading-snug">{c.en}</p>
                        <button
                          type="button"
                          aria-label={`Dengarkan kalimat: ${c.en}`}
                          onClick={() => speak(c.en, cefrRate(lesson.unit.cefr))}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--blue)] text-white"
                        >
                          <Volume2 size={20} />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[var(--dim)]">{c.id}</p>
                      {c.note && (
                        <p className="mt-0.5 text-xs font-bold text-[var(--blue-dark)]">
                          {c.note}
                        </p>
                      )}
                      {chips.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {chips.map((w) => (
                            <button
                              key={w.en}
                              type="button"
                              aria-label={`${w.en}, dibaca ${pronounceGuide(w.en)}, artinya ${w.id}. Ketuk untuk dengar kata ini.`}
                              onClick={() => speak(w.en, cefrRate(lesson.unit.cefr))}
                              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1 text-left text-[13px] font-bold leading-tight"
                            >
                              {["red","blue","green","yellow","black","white","orange","pink","purple","brown","grey","gray"].includes(w.en.toLowerCase()) && (
                                <span aria-hidden="true" className="mr-1 inline-block h-3.5 w-3.5 rounded-full border border-black/25 align-[-2px]" style={{ background: w.en.toLowerCase() }} />
                              )}
                              {w.en}
                              <span className="font-semibold text-[var(--dim)]">
                                {" "}{pronounceGuide(w.en)} = {w.id}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </SpeechRow>
                  );
                })}
              </div>
              {kataPendukung.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-display font-bold">Kata pendukung di kalimatnya</h4>
                  <div className="mt-2 grid gap-2">
                    {pendukungGroups.map((group) => (
                      <div
                        key={group.example}
                        className="rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
                      >
                        <p className="font-semibold leading-snug">
                          {group.example}
                        </p>
                        {group.exampleId && (
                          <p className="text-sm font-semibold text-[var(--dim)]">
                            {group.exampleId}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {group.words.map((w) => (
                            <button
                              key={w.en}
                              type="button"
                              aria-label={`${w.en}, dibaca ${pronounceGuide(w.en)}, artinya ${w.id}. Ketuk untuk dengar.`}
                              onClick={() => speak(
                                group.example, cefrRate(lesson.unit.cefr))}
                              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-2.5 py-1 text-left text-[13px] font-bold leading-tight"
                            >
                              {["red","blue","green","yellow","black","white","orange","pink","purple","brown","grey","gray"].includes(w.en.toLowerCase()) && (
                                <span aria-hidden="true" className="mr-1 inline-block h-3.5 w-3.5 rounded-full border border-black/25 align-[-2px]" style={{ background: w.en.toLowerCase() }} />
                              )}
                              {w.en}
                              <span className="font-semibold text-[var(--dim)]">
                                {" "}{pronounceGuide(w.en)} = {w.id}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-3 text-sm font-semibold text-[var(--dim)]">
                Latihannya memakai kalimat dan kata di halaman ini,
                berurutan: dengar-tirukan, dengar dan pilih artinya,
                susun dan lengkapi, ngobrol, baru tulis dan ucapkan
                sendiri. Tidak ada materi yang ditanyakan sebelum
                diajarkan.
              </p>
            </>
          )}
        </div>
      </div>

      <div className="border-t-2 border-[var(--border)] bg-[var(--surface)]">
        <div className="eq-bottom-pad">
          <div className="mx-auto w-full max-w-xl px-4 py-3 md:max-w-[680px] lg:max-w-[840px]">
            <button
              type="button"
              data-sound="primary"
              onClick={() => (langkah < terakhir ? setLangkah(langkah + 1) : onStart())}
              aria-label={langkah < terakhir ? `Lanjut ke langkah ${langkah + 2}: ${namaLangkah[langkah + 1]}` : done ? "Ulangi latihan" : "Mulai latihan"}
              className="btn3d flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 font-display text-lg font-bold uppercase tracking-wide text-white"
            >
              <Play size={22} fill="currentColor" />
              {langkah < terakhir ? `Lanjut · ${namaLangkah[langkah + 1]}` : done ? "Ulangi Latihan" : "Mulai Latihan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


