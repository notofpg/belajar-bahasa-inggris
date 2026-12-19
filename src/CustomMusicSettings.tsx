// Pengaturan > Musik Sendiri: pilih lagu dari HP untuk backsound.
// File disimpan hanya lokal di browser/perangkat ini (IndexedDB lewat
// customMusic.ts) — tidak di-upload ke server/GitHub, tidak ikut export
// progres, dan tidak berhubungan dengan API key. Komponen ini dimuat
// lazy dari App agar bundle awal tetap ringan (r8).
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Check, Music, Replace, Trash2, Upload } from "lucide-react";
import {
  CUSTOM_MUSIC_ACCEPT, CUSTOM_MUSIC_FORMAT_LABEL, CUSTOM_MUSIC_MIME,
  customMusicSaveErrorMessage, deleteCustomMusic, formatCustomMusicSize,
  getCustomMusicMeta, isLargeCustomMusic, saveCustomMusic,
  validateCustomMusicFile,
  type CustomMusicFormat, type CustomMusicMeta,
} from "./customMusic";
import {
  getMusicPlaybackStatus, refreshCustomMusic, setMusicEnabled,
  subscribeMusicPlaybackStatus,
} from "./sound";

type PendingLarge = { file: File; format: CustomMusicFormat };

/**
 * Periksa file benar-benar bisa diputar browser ini. Hanya dijalankan
 * bila musik sedang menyala — bila musik mati, file tidak dimuat sama
 * sekali dan pemeriksaan terjadi saat musik pertama dinyalakan.
 */
async function probeCustomMusicFile(
  file: File,
  format: CustomMusicFormat,
): Promise<boolean> {
  const typed = file.type
    ? file
    : new Blob([file], { type: CUSTOM_MUSIC_MIME[format] });
  const url = URL.createObjectURL(typed);
  const audio = document.createElement("audio");
  audio.preload = "metadata";
  try {
    return await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ok);
      };
      const timer = setTimeout(() => done(false), 10000);
      audio.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) done(true);
      });
      audio.addEventListener("canplay", () => done(true));
      audio.addEventListener("error", () => done(false));
      audio.src = url;
      audio.load();
    });
  } finally {
    try { audio.pause(); } catch { /* abaikan */ }
    audio.removeAttribute("src");
    try { audio.load(); } catch { /* abaikan */ }
    URL.revokeObjectURL(url);
  }
}

export function CustomMusicSettings({
  musicEnabled,
  musicVolume,
  onToast,
}: {
  musicEnabled: boolean;
  musicVolume: number;
  onToast: (title: string, desc: string) => void;
}) {
  const status = useSyncExternalStore(
    subscribeMusicPlaybackStatus,
    getMusicPlaybackStatus,
  );
  const [meta, setMeta] = useState<CustomMusicMeta | null>(null);
  const [metaLoaded, setMetaLoaded] = useState(false);
  const [busy, setBusy] = useState<"saving" | "deleting" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [messageIsError, setMessageIsError] = useState(false);
  const [pendingLarge, setPendingLarge] = useState<PendingLarge | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Tampilkan nama + ukuran dari metadata saja; Blob lagu tidak dimuat
  // hanya karena Pengaturan dibuka.
  useEffect(() => {
    let alive = true;
    getCustomMusicMeta()
      .then((saved) => {
        if (!alive) return;
        setMeta(saved);
        setMetaLoaded(true);
      })
      .catch(() => {
        if (!alive) return;
        setMetaLoaded(true);
        setMessage(
          "Penyimpanan lokal browser tidak bisa dibaca, jadi Musik Sendiri tidak bisa dipakai di perangkat ini. Musik bawaan “Belajar Santai” tetap dipakai.",
        );
        setMessageIsError(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Mesin musik adalah sumber kebenaran setelah file disimpan/dihapus/
  // gagal diputar; metadata lokal hanya untuk tampilan awal.
  const shownMeta = status.customKnown ? status.customMeta : meta;
  const engineError = status.customError;
  const large = shownMeta ? isLargeCustomMusic(shownMeta.size) : false;

  async function storeFile(file: File, format: CustomMusicFormat) {
    setBusy("saving");
    setMessage(null);
    setMessageIsError(false);
    try {
      if (musicEnabled) {
        const playable = await probeCustomMusicFile(file, format);
        if (!playable) {
          setMessage(
            "File itu tidak bisa diputar — mungkin rusak atau formatnya tidak didukung browser ini, jadi tidak disimpan. Musik yang sekarang tetap dipakai; pilih file lain atau tetap pakai musik bawaan “Belajar Santai”.",
          );
          setMessageIsError(true);
          return;
        }
      }
      const saved = await saveCustomMusic(file, format);
      setMeta(saved);
      setMetaLoaded(true);
      if (musicEnabled) setMusicEnabled(true, musicVolume);
      const next = await refreshCustomMusic(saved, musicVolume);
      if (next.customError) {
        setMessage(next.customError);
        setMessageIsError(true);
      } else if (musicEnabled) {
        setMessage(
          "Musik Sendiri sekarang diputar sebagai backsound, mengecil otomatis saat suara belajar, mikrofon, dan Qori bicara.",
        );
        onToast("Musik Sendiri dipakai", `${saved.name} tersimpan lokal di perangkat ini.`);
      } else {
        setMessage(
          "Tersimpan lokal di perangkat ini dan belum dimuat. Nyalakan Musik latar di atas untuk memutarnya sebagai backsound.",
        );
        onToast("Musik Sendiri tersimpan", "Nyalakan Musik latar untuk memutarnya.");
      }
    } catch (error) {
      setMessage(customMusicSaveErrorMessage(error));
      setMessageIsError(true);
    } finally {
      setBusy(null);
      setPendingLarge(null);
    }
  }

  function chooseFile(file: File) {
    const probe = document.createElement("audio");
    const validation = validateCustomMusicFile(file, (mime) =>
      probe.canPlayType(mime),
    );
    if (!validation.ok) {
      setMessage(validation.message);
      setMessageIsError(true);
      return;
    }
    setMessage(null);
    setMessageIsError(false);
    if (validation.large) {
      // Peringatan jelas SEBELUM file besar disimpan.
      setPendingLarge({ file, format: validation.format });
      return;
    }
    void storeFile(file, validation.format);
  }

  async function removeFile() {
    setBusy("deleting");
    setMessage(null);
    setMessageIsError(false);
    try {
      await deleteCustomMusic();
      setMeta(null);
      if (musicEnabled) setMusicEnabled(true, musicVolume);
      await refreshCustomMusic(null, musicVolume);
      setMessage(
        musicEnabled
          ? "Musik Sendiri dihapus dari perangkat ini. Backsound kembali ke musik bawaan “Belajar Santai”."
          : "Musik Sendiri dihapus dari perangkat ini. Backsound berikutnya memakai musik bawaan “Belajar Santai”.",
      );
      onToast("Musik Sendiri dihapus", "Kembali ke musik bawaan “Belajar Santai”.");
    } catch {
      setMessage(
        "Musik Sendiri belum bisa dihapus dari penyimpanan lokal. Coba lagi sebentar lagi.",
      );
      setMessageIsError(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-4 border-t-2 border-[var(--border)] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 font-display text-lg font-bold">
          <Music size={20} className="text-[#7c3aed]" /> Musik Sendiri
        </h4>
        <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-xs font-black text-[#7c3aed]">
          Lokal di HP ini
        </span>
      </div>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
        Pilih lagu dari HP untuk jadi backsound. File hanya disimpan di
        browser/perangkat ini — tidak di-upload ke server atau GitHub, dan
        tidak ikut export progres atau API key.
      </p>

      {shownMeta ? (
        <div className="mt-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] p-3">
          <p className="break-words font-display font-bold leading-snug">
            {shownMeta.name}
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
            {formatCustomMusicSize(shownMeta.size)} · format{" "}
            {shownMeta.format.toUpperCase()}
            {musicEnabled && status.source === "custom" && status.customPlaying
              ? " · sedang dipakai sebagai backsound"
              : musicEnabled && status.source === "custom"
                ? " · dipilih sebagai backsound"
                : !musicEnabled
                  ? " · tersimpan, belum dimuat"
                  : " · musik bawaan sedang dipakai"}
          </p>
          {large && (
            <p
              className="mt-2 flex items-start gap-2 rounded-xl bg-[var(--warn-bg)] p-2.5 text-sm font-bold text-[var(--warn-text)]"
              role="alert"
            >
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              File ini di atas 5 MB dan bisa terasa berat atau lambat mulai
              di HP kelas bawah. File yang lebih kecil lebih ringan.
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy !== null}
              aria-label="Ganti lagu Musik Sendiri dari HP"
              onClick={() => inputRef.current?.click()}
              className="btn3d flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-3 py-3 font-display font-bold text-white disabled:opacity-50"
            >
              <Replace size={18} /> Ganti Lagu
            </button>
            <button
              type="button"
              disabled={busy !== null}
              aria-label="Hapus Musik Sendiri dan kembali ke musik bawaan Belajar Santai"
              onClick={() => void removeFile()}
              className="btn3d flex items-center justify-center gap-2 rounded-2xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] px-3 py-3 font-display font-bold text-[var(--red)] disabled:opacity-50"
              style={{ "--btn-shadow": "var(--red-dark)" } as React.CSSProperties}
            >
              <Trash2 size={18} />
              {busy === "deleting" ? "Menghapus…" : "Hapus"}
            </button>
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
            Hapus untuk kembali ke musik bawaan “Belajar Santai”. File asli
            di HP-mu tidak ikut terhapus.
          </p>
        </div>
      ) : (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--bg)] p-3">
          <p className="font-semibold text-[var(--dim)]">
            {metaLoaded
              ? "Sekarang memakai musik bawaan “Belajar Santai”."
              : "Memeriksa Musik Sendiri tersimpan…"}
          </p>
          <button
            type="button"
            disabled={busy !== null}
            aria-label="Pilih lagu dari HP untuk Musik Sendiri"
            onClick={() => inputRef.current?.click()}
            className="btn3d mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white disabled:opacity-50"
          >
            <Upload size={19} />
            {busy === "saving" ? "Menyimpan lagu…" : "Pilih Lagu dari HP"}
          </button>
        </div>
      )}

      {pendingLarge && (
        <div
          className="mt-3 rounded-2xl bg-[var(--warn-bg)] p-3"
          role="alert"
          aria-label="Peringatan file Musik Sendiri besar"
        >
          <p className="flex items-start gap-2 font-display font-bold text-[var(--warn-text)]">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" />
            File ini besar: {formatCustomMusicSize(pendingLarge.file.size)}
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-[var(--warn-text)]">
            {pendingLarge.file.name} di atas 5 MB bisa terasa berat, lambat
            mulai, dan memakai penyimpanan browser lebih banyak di HP kelas
            bawah. File MP3/Opus/M4A yang lebih kecil biasanya jauh lebih
            ringan. Tetap pakai file ini?
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy !== null}
              aria-label="Batal memakai lagu besar untuk Musik Sendiri"
              onClick={() => setPendingLarge(null)}
              className="btn3d rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 font-display font-bold disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={busy !== null}
              aria-label="Tetap pakai lagu besar untuk Musik Sendiri"
              onClick={() =>
                void storeFile(pendingLarge.file, pendingLarge.format)
              }
              className="btn3d rounded-2xl bg-[var(--accent)] px-3 py-2.5 font-display font-bold text-white disabled:opacity-50"
            >
              {busy === "saving" ? "Menyimpan…" : "Tetap Pakai"}
            </button>
          </div>
        </div>
      )}

      {(message || engineError) && (
        <p
          className={`mt-3 flex items-start gap-2 rounded-2xl p-3 text-sm font-bold ${
            messageIsError || (!message && engineError)
              ? "bg-[var(--bad-bg)] text-[var(--bad-text)]"
              : "bg-[var(--good-bg)] text-[var(--good-text)]"
          }`}
          role={messageIsError || (!message && engineError) ? "alert" : "status"}
        >
          {messageIsError || (!message && engineError) ? (
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          ) : (
            <Check size={18} className="mt-0.5 shrink-0" />
          )}
          <span>{message ?? engineError}</span>
        </p>
      )}

      <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
        Format yang bisa dipilih: {CUSTOM_MUSIC_FORMAT_LABEL}, bila browser
        HP ini mendukungnya. Tombol Musik dan volume di atas berlaku sama,
        dan lagu otomatis mengecil saat suara belajar, mikrofon, dan Qori
        bicara.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={CUSTOM_MUSIC_ACCEPT}
        className="hidden"
        aria-label="File lagu untuk Musik Sendiri"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) chooseFile(file);
        }}
      />
    </div>
  );
}
