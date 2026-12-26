// AI Connection (website): pengguna cukup menempel API key, provider
// terdeteksi otomatis dari pola key — Gemini (AIza/AQ), OpenAI (sk-),
// Anthropic Claude (sk-ant-), OpenRouter (sk-or-), Groq (gsk_).
// Tanpa nama key, tanpa pilihan provider manual, tanpa nama model
// manual, tanpa batas jumlah key. Sistem mengambil daftar model nyata
// dari endpoint resmi provider, memilih model chat, dan menguji koneksi
// secara nyata dari browser ini. Key disimpan di localStorage Chrome
// pengguna sendiri — bukan di server — tidak ikut export progres dan
// tidak ikut ke GitHub. Website ini TIDAK punya AI bawaan: tanpa key,
// Qori hanya memberi koreksi pola offline yang jujur (bukan AI).
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check, KeyRound, Loader2, Plug, RefreshCw, Shield,
  Sparkles, Trash2, TriangleAlert,
} from "lucide-react";
import { api, type ApiResponse } from "./api";

// Adaptasi runtime website: atribut input dari skema server Muse, ditulis langsung.
const FIELDS = { geminiAdd: { key: { name: "key", maxLength: 300, required: true } } };
type GeminiKey = ApiResponse<typeof api, "geminiList">["keys"][number];

function formatLabel(key: GeminiKey): string {
  return key.providerLabel ?? "Provider AI";
}

function statusChip(key: GeminiKey) {
  if (!key.enabled) {
    return <span className="rounded-full bg-[var(--surface2)] px-2.5 py-0.5 text-xs font-black text-[var(--dim)]">Nonaktif</span>;
  }
  if (key.status === "connected") {
    return (
      <span className="flex items-center gap-1 rounded-full bg-[var(--good-bg)] px-2.5 py-0.5 text-xs font-black text-[var(--good-text)]">
        <Check size={13} strokeWidth={3} /> Terhubung
      </span>
    );
  }
  if (key.status === "error") {
    return (
      <span className="flex items-center gap-1 rounded-full bg-[var(--bad-bg)] px-2.5 py-0.5 text-xs font-black text-[var(--bad-text)]">
        <TriangleAlert size={13} /> Gagal {key.error?.code || ""}
      </span>
    );
  }
  return <span className="rounded-full bg-[var(--warn-bg)] px-2.5 py-0.5 text-xs font-black text-[var(--warn-text)]">Belum diuji</span>;
}

export function GeminiSettings({ onToast }: { onToast: (title: string, desc: string) => void }) {
  const queryClient = useQueryClient();
  const keysQuery = useQuery({ queryKey: ["gemini-keys"], queryFn: () => api.geminiList({}) });
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [openModelsId, setOpenModelsId] = useState<number | null>(null);

  const keys = keysQuery.data?.keys ?? [];
  const active = keys.find((k) => k.is_active && k.enabled);

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["gemini-keys"] });
  }

  const add = useMutation({
    mutationFn: (key: string) => api.geminiAdd({ key }),
    onSuccess: (data) => {
      setInput("");
      
      refresh();
      if (data.key.status === "connected") {
        onToast(`${data.key.providerLabel} terhubung!`, `Model otomatis: ${data.key.model ?? "-"}. Key ini langsung menjadi key aktif, Qori sekarang memakai AI milikmu.`);
      } else {
        onToast("Key tersimpan, tapi belum terhubung", data.key.error?.title ?? "Lihat diagnosis di bawah key-mu.");
      }
    },
    onError: (error) => {
      setInputError(error instanceof Error ? error.message : "Gagal menambah key. Coba lagi.");
    },
  });

  const test = useMutation({
    mutationFn: (id: number) => api.geminiTest({ id }),
    onMutate: (id) => setBusyId(id),
    onSettled: () => setBusyId(null),
    onSuccess: (data) => {
      refresh();
      if (data.key.status === "connected") {
        onToast("Tes koneksi berhasil", `Model tercepat untuk key-mu: ${data.key.model ?? "-"}${data.latency_ms ? ` — menjawab tes dalam ${(data.latency_ms / 1000).toFixed(1).replace(".", ",")} detik` : ""}. Model itu yang dipakai Qori.`);
      } else {
        onToast("Tes koneksi gagal", data.key.error?.title ?? "Lihat diagnosis di bawah.");
      }
    },
  });

  const setActive = useMutation({
    mutationFn: (id: number) => api.geminiSetActive({ id }),
    onSuccess: () => {
      refresh();
      onToast("Key aktif diganti", "Qori sekarang memakai key ini.");
    },
  });

  const toggle = useMutation({
    mutationFn: (args: { id: number; enabled: boolean }) => api.geminiToggle(args),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.geminiDelete({ id }),
    onSuccess: () => {
      setConfirmDeleteId(null);
      refresh();
      onToast("Key dihapus", "Key itu sudah dihapus dari localStorage Chrome ini.");
    },
  });

  // r78 temuan vision r77: Hapus terkubur di menu dan tidak ada
  // Reset key. Reset = hapus semua key tersimpan, Qori kembali ke
  // AI bawaan website. Memakai aksi hapus yang sama per key.
  const removeAll = useMutation({
    mutationFn: async (ids: number[]) => {
      for (const id of ids) await api.geminiDelete({ id });
      return ids.length;
    },
    onSuccess: (count) => {
      setConfirmResetAll(false);
      setConfirmDeleteId(null);
      refresh();
      onToast("Semua key dihapus (reset)", `${count} key dihapus dari Chrome ini. Qori sekarang memakai AI bawaan website.`);
    },
    onError: () => {
      refresh();
      onToast("Reset belum tuntas", "Sebagian key mungkin masih tersimpan. Periksa daftar di bawah, lalu coba lagi.");
    },
  });

  function submit() {
    const value = input.trim();
    if (value.length < 10) {
      setInputError("Key terlalu pendek. Salin key utuh dari providernya (Gemini/OpenAI/Claude/OpenRouter/Groq), lalu tempel di sini.");
      return;
    }
    setInputError("");
    add.mutate(value);
  }

  return (
    <section className="mt-4 eq-card p-4" aria-label="Kunci rahasia AI">
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <Sparkles size={20} className="text-[var(--blue)]" /> Kunci rahasia AI
      </h3>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
        {active
          ? active.status === "connected"
            ? `Qori memakai ${active.providerLabel} milikmu (model ${active.model ?? "otomatis"}).`
            : "Key aktifmu sedang error. Aplikasi mencoba key terhubung lainmu dan memberitahu sebab errornya; perbaiki key-nya atau hapus supaya Qori memakai AI bawaan website."
          : "Belum ada key aktif, jadi Qori memakai AI bawaan website (dibatasi supaya kuotanya awet). Tempel kunci rahasia milikmu bila ingin tanpa antre dan tanpa batas bawaan."}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
        Cukup tempel kunci: provider dan model terdeteksi serta diuji otomatis.
        Key baru yang terhubung langsung aktif; bila gagal, Qori pindah ke key
        terhubung lainmu. Key milikmu selalu didahulukan dari AI bawaan. Key disimpan di
        localStorage Chrome ini dan tidak ikut export progres.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Provider yang didukung">
        {["Gemini · AIza/AQ", "OpenAI · sk-", "Claude · sk-ant-", "OpenRouter · sk-or-", "Groq · gsk_"].map((label) => (
          <span key={label} className="rounded-full bg-[var(--info-bg)] px-2.5 py-1 text-xs font-black text-[var(--info-text)]">
            {label}
          </span>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="font-display font-bold">Kunci rahasia AI (tersamar)</span>
        <span className="mt-1 flex gap-2">
          <span className="relative min-w-0 flex-1">
            <input
              {...FIELDS.geminiAdd.key}
              type="password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
              placeholder="Tempel kunci rahasia di sini"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Kunci rahasia AI, selalu tersamar"
              className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 py-3 pr-12 font-semibold outline-none focus:border-[var(--blue)]"
            />
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={add.isPending}
            className="btn3d flex min-h-11 shrink-0 items-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white disabled:opacity-60"
          >
            {add.isPending ? <Loader2 size={18} className="animate-spin" /> : <Plug size={18} />}
            {add.isPending ? "Menguji…" : "Hubungkan"}
          </button>
        </span>
      </label>
      {inputError && (
        <p className="mt-2 font-semibold text-[var(--red)]" role="alert">{inputError}</p>
      )}
      {add.isPending && (
        <p className="mt-2 text-sm font-semibold text-[var(--dim)]" role="status">
          Mendeteksi provider dari key-mu, menghubungi endpoint resminya: mengambil
          daftar model, memilih model chat yang cocok, lalu menguji panggilan nyata…
        </p>
      )}

      {keysQuery.isPending && (
        <p className="mt-4 font-semibold text-[var(--dim)]">Memuat daftar key…</p>
      )}
      {keysQuery.isError && (
        <p className="mt-4 font-semibold text-[var(--red)]">
          Gagal memuat daftar key.{" "}
          <button type="button" className="font-display font-bold underline" onClick={refresh}>
            Coba lagi
          </button>
        </p>
      )}

      {keys.length > 0 && (
        <div className="mt-4 divide-y-2 divide-[var(--border)] border-t-2 border-[var(--border)]">
          {keys.map((key) => (
            <div key={key.id} className="py-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--info-bg)] text-[var(--info-text)]">
                  <KeyRound size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display font-bold leading-tight">
                    Key {key.masked}
                    {key.is_active && key.enabled && (
                      <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-white">AKTIF</span>
                    )}
                  </span>
                  <span className="block text-sm font-semibold text-[var(--dim)]">
                    {formatLabel(key)}
                    {key.model ? ` · Model: ${key.model}` : ""}
                  </span>
                </span>
                {statusChip(key)}
              </div>

              {!key.enabled && (
                <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                  Kunci nonaktif tidak dipakai Qori. Aktifkan lagi lewat Menu,
                  atau Hapus kunci kapan saja — menghapus tetap bisa walau nonaktif.
                </p>
              )}
              {key.last_tested_at && (
                <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
                  Terakhir diuji:{" "}
                  {new Date(key.last_tested_at).toLocaleString("id-ID", {
                    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                  })}
                  {key.models.length > 0 ? ` · ${key.models.length} model teks tersedia` : ""}
                </p>
              )}

              {key.status === "error" && key.error && (
                <div className="mt-2 rounded-2xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] p-3" role="alert">
                  <p className="font-display font-bold text-[var(--bad-text)]">{key.error.title}</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--bad-text)]">
                    <strong>Penyebab:</strong> {key.error.cause}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--bad-text)]">
                    <strong>Cara memperbaiki:</strong> {key.error.fix}
                  </p>
                </div>
              )}

              {openModelsId === key.id && key.models.length > 0 && (
                <div className="mt-2 rounded-2xl bg-[var(--surface2)] p-3">
                  <p className="font-display text-sm font-bold">Model teks yang tersedia untuk key ini</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[var(--dim)]">
                    {key.models.join(" · ")}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
                    Aplikasi memakai model teratas yang berhasil diuji; bila model itu
                    tidak tersedia (404), aplikasi turun ke model berikutnya secara terurut.
                  </p>
                </div>
              )}

              {confirmDeleteId === key.id ? (
                <div className="mt-3 flex flex-wrap items-center gap-2" role="alert">
                  <p className="flex-1 font-semibold">Hapus key {key.masked} dari Chrome ini?</p>
                  <button
                    type="button"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(key.id)}
                    className="rounded-2xl bg-[var(--red)] px-3 py-2 font-display font-bold text-white disabled:opacity-60"
                  >
                    Ya, hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded-2xl border-2 border-[var(--border)] px-3 py-2 font-display font-bold"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === key.id || !key.enabled}
                    onClick={() => test.mutate(key.id)}
                    aria-label={`Tes koneksi key ${key.masked}`}
                    className="btn3d flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--blue)] px-3.5 py-2 font-display text-sm font-bold text-white disabled:opacity-60"
                    style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                  >
                    {busyId === key.id ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                    Tes koneksi
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(key.id)}
                    aria-label={`Hapus kunci ${key.masked}`}
                    className="flex min-h-11 items-center gap-1 rounded-xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] px-3.5 py-2 font-display text-sm font-bold text-[var(--red)]"
                  >
                    <Trash2 size={15} /> Hapus kunci
                  </button>
                  <details className="relative">
                    <summary
                      aria-label={`Menu key ${key.masked}`}
                      className="flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-xl border-2 border-[var(--border)] px-3.5 py-2 font-display text-sm font-bold [&::-webkit-details-marker]:hidden"
                    >
                      Menu
                    </summary>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {!(key.is_active && key.enabled) && (
                        <button
                          type="button"
                          onClick={() => setActive.mutate(key.id)}
                          aria-label={`Jadikan key ${key.masked} key aktif`}
                          className="rounded-xl border-2 border-[var(--border)] px-3 py-2 font-display text-sm font-bold"
                        >
                          Jadikan aktif
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggle.mutate({ id: key.id, enabled: !key.enabled })}
                        aria-label={key.enabled ? `Nonaktifkan key ${key.masked}` : `Aktifkan key ${key.masked}`}
                        className="rounded-xl border-2 border-[var(--border)] px-3 py-2 font-display text-sm font-bold"
                      >
                        {key.enabled ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                      {key.models.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setOpenModelsId(openModelsId === key.id ? null : key.id)}
                          aria-expanded={openModelsId === key.id}
                          className="rounded-xl border-2 border-[var(--border)] px-3 py-2 font-display text-sm font-bold"
                        >
                          Model tersedia
                        </button>
                      )}
                    </div>
                  </details>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {keys.length > 0 && (
        confirmResetAll ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] p-3" role="alert">
            <p className="min-w-[200px] flex-1 font-semibold text-[var(--bad-text)]">
              Reset: hapus semua {keys.length} key dari Chrome ini? Qori kembali memakai AI bawaan website.
            </p>
            <button
              type="button"
              disabled={removeAll.isPending}
              onClick={() => removeAll.mutate(keys.map((k) => k.id))}
              className="min-h-11 rounded-2xl bg-[var(--red)] px-3.5 py-2 font-display font-bold text-white disabled:opacity-60"
            >
              {removeAll.isPending ? "Menghapus…" : "Ya, reset semua"}
            </button>
            <button
              type="button"
              disabled={removeAll.isPending}
              onClick={() => setConfirmResetAll(false)}
              className="min-h-11 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-display font-bold disabled:opacity-60"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmResetAll(true)}
            className="mt-4 flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] px-3.5 py-2 font-display text-sm font-bold text-[var(--red)]"
          >
            <Trash2 size={15} /> Reset semua key
          </button>
        )
      )}

      <details className="mt-4 rounded-2xl bg-[var(--surface2)]">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-3.5 font-display font-bold [&::-webkit-details-marker]:hidden">
          <Shield size={18} className="shrink-0 text-[var(--accent-dark)]" />
          Keamanan key
        </summary>
        <p className="px-3.5 pb-3.5 text-sm font-semibold">
          Key disimpan di localStorage Chrome ini (di HP/browser ini saja),
          bukan di server, tidak ikut export progres, dan hanya dikirim dari
          browser ini ke endpoint resmi providernya saat Qori memakai AI.
          Key tidak ditampilkan utuh lagi, tidak masuk log, dan tidak ikut ke
          GitHub. Hapus key kapan saja di sini, dan cabut juga di dashboard
          providernya bila sudah tidak dipakai. Pindah HP/browser berarti
          menempel key lagi.
        </p>
      </details>
    </section>
  );
}
