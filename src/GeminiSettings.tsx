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
  Check, Eye, EyeOff, KeyRound, Loader2, Plug, RefreshCw, Shield,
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
        <TriangleAlert size={13} /> Error {key.error?.code || ""}
      </span>
    );
  }
  return <span className="rounded-full bg-[var(--warn-bg)] px-2.5 py-0.5 text-xs font-black text-[var(--warn-text)]">Belum diuji</span>;
}

export function GeminiSettings({ onToast }: { onToast: (title: string, desc: string) => void }) {
  const queryClient = useQueryClient();
  const keysQuery = useQuery({ queryKey: ["gemini-keys"], queryFn: () => api.geminiList({}) });
  const [input, setInput] = useState("");
  const [show, setShow] = useState(false);
  const [inputError, setInputError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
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
      setShow(false);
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
        onToast("Test Connection berhasil", `Model ${data.key.model ?? "-"} menjawab panggilan tes dengan nyata.`);
      } else {
        onToast("Test Connection gagal", data.key.error?.title ?? "Lihat diagnosis di bawah.");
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
    <section className="mt-4 eq-card p-4" aria-label="AI Connection, semua API key">
      <h3 className="flex items-center gap-2 font-display text-lg font-bold">
        <Sparkles size={20} className="text-[var(--blue)]" /> AI Connection — Semua API Key
      </h3>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
        {active
          ? active.status === "connected"
            ? `Qori memakai ${active.providerLabel} milikmu (model ${active.model ?? "otomatis"}).`
            : "Key aktifmu sedang error. Website ini tidak punya AI bawaan, jadi Qori memakai koreksi pola offline (bukan AI) sampai key-nya beres — atau aplikasi mencoba key terhubung lainmu."
          : "Belum ada key aktif. Website ini tidak punya AI bawaan, jadi Qori hanya memberi koreksi pola offline (bukan AI). Tempel API key milikmu bila ingin Qori memakai AI."}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
        Cukup tempel key-nya, provider terdeteksi otomatis dan model dipilih
        + diuji otomatis. Key baru yang berhasil terhubung langsung menjadi
        key aktif. Bila key aktif gagal di tengah chat, aplikasi mencoba model
        berikutnya di key yang sama, lalu key terhubung lainmu (provider apa
        pun); bila semua gagal, koreksi pola offline (bukan AI) mengambil alih
        supaya belajar tidak berhenti. Key disimpan di localStorage Chrome
        ini, bukan di server, dan tidak ikut export progres.
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Provider yang didukung">
        {["Gemini · AIza/AQ", "OpenAI · sk-", "Claude · sk-ant-", "OpenRouter · sk-or-", "Groq · gsk_"].map((label) => (
          <span key={label} className="rounded-full bg-[var(--info-bg)] px-2.5 py-1 text-xs font-black text-[var(--info-text)]">
            {label}
          </span>
        ))}
      </div>

      <label className="mt-4 block">
        <span className="font-display font-bold">API key</span>
        <span className="mt-1 flex gap-2">
          <span className="relative min-w-0 flex-1">
            <input
              {...FIELDS.geminiAdd.key}
              type={show ? "text" : "password"}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tempel key di sini (provider terdeteksi otomatis)"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="API key"
              className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 py-3 pr-12 font-semibold outline-none focus:border-[var(--blue)]"
            />
            <button
              type="button"
              aria-label={show ? "Sembunyikan API key" : "Tampilkan API key"}
              onClick={() => setShow((v) => !v)}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--dim)]"
            >
              {show ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </span>
          <button
            type="button"
            onClick={submit}
            disabled={add.isPending}
            className="btn3d flex shrink-0 items-center gap-2 rounded-2xl bg-[var(--accent)] px-4 py-3 font-display font-bold text-white disabled:opacity-60"
          >
            {add.isPending ? <Loader2 size={18} className="animate-spin" /> : <Plug size={18} />}
            {add.isPending ? "Menguji…" : "Connect"}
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
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === key.id}
                    onClick={() => test.mutate(key.id)}
                    aria-label={`Tes koneksi key ${key.masked}`}
                    className="btn3d flex items-center gap-1.5 rounded-xl bg-[var(--blue)] px-3.5 py-2 font-display text-sm font-bold text-white disabled:opacity-60"
                    style={{ "--btn-shadow": "var(--blue-dark)" } as React.CSSProperties}
                  >
                    {busyId === key.id ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
                    Tes
                  </button>
                  <details className="relative">
                    <summary
                      aria-label={`Menu key ${key.masked}`}
                      className="flex cursor-pointer list-none items-center gap-1 rounded-xl border-2 border-[var(--border)] px-3.5 py-2 font-display text-sm font-bold [&::-webkit-details-marker]:hidden"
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
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(key.id)}
                        aria-label={`Hapus key ${key.masked}`}
                        className="flex items-center gap-1 rounded-xl border-2 border-[#ffc9c9] bg-[var(--bad-bg)] px-3 py-2 font-display text-sm font-bold text-[var(--red)]"
                      >
                        <Trash2 size={15} /> Hapus
                      </button>
                    </div>
                  </details>
                </div>
              )}
            </div>
          ))}
        </div>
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
