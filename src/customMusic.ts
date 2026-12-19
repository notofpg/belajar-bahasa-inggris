// Musik Sendiri: lagu pilihan pengguna dari HP, disimpan HANYA lokal di
// browser/perangkat ini (IndexedDB). File tidak pernah di-upload ke
// server/GitHub, tidak masuk state progres, tidak ikut export progres,
// dan tidak berhubungan dengan API key.
//
// Metadata (nama/ukuran) dan Blob lagu disimpan sebagai dua record
// terpisah: Pengaturan bisa menampilkan nama + ukuran setelah reload
// tanpa memuat, apalagi men-decode, file lagunya. Blob baru dibaca saat
// musik benar-benar dinyalakan (lihat sound.ts).

export type CustomMusicFormat = "mp3" | "opus" | "aac" | "m4a" | "ogg" | "wav";

export type CustomMusicMeta = {
  name: string;
  size: number;
  type: string;
  format: CustomMusicFormat;
  lastModified: number;
  savedAt: number;
};

/** Di atas ukuran ini pengguna diperingatkan: bisa terasa berat di HP. */
export const CUSTOM_MUSIC_WARN_BYTES = 5 * 1024 * 1024;

/** Atribut accept pemilih file: format yang didukung + audio/* agar file
 * dengan MIME aneh di Android tetap terlihat; validasi tetap ketat. */
export const CUSTOM_MUSIC_ACCEPT =
  "audio/*,.mp3,.opus,.aac,.m4a,.ogg,.oga,.wav";

export const CUSTOM_MUSIC_FORMAT_LABEL = "MP3, Opus, AAC, M4A, OGG, atau WAV";

const EXTENSION_FORMAT: Record<string, CustomMusicFormat> = {
  mp3: "mp3",
  opus: "opus",
  aac: "aac",
  m4a: "m4a",
  ogg: "ogg",
  oga: "ogg",
  wav: "wav",
};

const MIME_FORMAT: Record<string, CustomMusicFormat> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/opus": "opus",
  "audio/aac": "aac",
  "audio/x-aac": "aac",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
};

/** MIME kanonis per format, dipakai bila file dari HP tidak membawa type. */
export const CUSTOM_MUSIC_MIME: Record<CustomMusicFormat, string> = {
  mp3: "audio/mpeg",
  opus: "audio/opus",
  aac: "audio/aac",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
  wav: "audio/wav",
};

/** Kandidat MIME untuk canPlayType per format (browser beda-beda). */
const CAN_PLAY_CANDIDATES: Record<CustomMusicFormat, string[]> = {
  mp3: ['audio/mpeg; codecs="mp3"', "audio/mpeg"],
  opus: ['audio/ogg; codecs="opus"', "audio/opus"],
  aac: ['audio/mp4; codecs="mp4a.40.2"', "audio/aac"],
  m4a: ['audio/mp4; codecs="mp4a.40.2"', "audio/x-m4a", "audio/mp4"],
  ogg: ['audio/ogg; codecs="vorbis"', "audio/ogg"],
  wav: ['audio/wav; codecs="1"', "audio/x-wav", "audio/wav"],
};

/** Format dari nama file / MIME; null bila bukan format yang didukung. */
export function customMusicFormat(
  name: string,
  type: string,
): CustomMusicFormat | null {
  const ext = name.trim().toLowerCase().split(".").pop() ?? "";
  if (ext && EXTENSION_FORMAT[ext]) return EXTENSION_FORMAT[ext];
  const mime = type.trim().toLowerCase().split(";")[0] ?? "";
  return MIME_FORMAT[mime] ?? null;
}

/** Bisakah browser ini memutar format tersebut? (canPlayType nyata) */
export function canPlayCustomMusicFormat(
  format: CustomMusicFormat,
  canPlayType: ((mime: string) => string) | undefined,
): boolean {
  if (!canPlayType) return true; // tidak bisa dicek: coba saja saat diputar
  return CAN_PLAY_CANDIDATES[format].some((mime) => canPlayType(mime) !== "");
}

export type CustomMusicValidation =
  | { ok: true; format: CustomMusicFormat; large: boolean }
  | { ok: false; message: string };

/**
 * Validasi ringan sebelum menyimpan — hanya nama/ukuran/MIME dan
 * kemampuan browser, TANPA membaca isi file. File rusak dengan format
 * yang benar baru ketahuan saat diputar (atau saat diperiksa bila musik
 * sedang menyala), lalu aplikasi jatuh ke musik bawaan.
 */
export function validateCustomMusicFile(
  file: { name: string; size: number; type: string },
  canPlayType: ((mime: string) => string) | undefined,
): CustomMusicValidation {
  if (!file.name.trim() || file.size <= 0) {
    return {
      ok: false,
      message:
        "File itu kosong atau rusak, jadi tidak disimpan. Pilih file lagu lain, atau tetap pakai musik bawaan “Belajar Santai”.",
    };
  }
  const format = customMusicFormat(file.name, file.type);
  if (!format) {
    return {
      ok: false,
      message: `Format file itu belum didukung. Pilih lagu ${CUSTOM_MUSIC_FORMAT_LABEL}. Musik bawaan “Belajar Santai” tetap dipakai.`,
    };
  }
  if (!canPlayCustomMusicFormat(format, canPlayType)) {
    return {
      ok: false,
      message: `Browser di HP ini tidak bisa memutar format ${format.toUpperCase()}. Coba file MP3 atau M4A, atau tetap pakai musik bawaan “Belajar Santai”.`,
    };
  }
  return { ok: true, format, large: file.size > CUSTOM_MUSIC_WARN_BYTES };
}

export function isLargeCustomMusic(size: number): boolean {
  return size > CUSTOM_MUSIC_WARN_BYTES;
}

/** Ukuran file ramah dibaca, pemisah desimal koma ala Indonesia. */
export function formatCustomMusicSize(bytes: number): string {
  const size = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
  if (size < 1024) return `${Math.round(size)} B`;
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(size < 10 * 1024 ? 1 : 0).replace(".", ",")} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Kunci identitas satu file tersimpan (deteksi ganti file / file gagal). */
export function customMusicKey(meta: CustomMusicMeta): string {
  return `${meta.savedAt}:${meta.size}:${meta.name}`;
}

// ---------- IndexedDB lokal (metadata terpisah dari Blob lagu) ----------

const DB_NAME = "belajar-bahasa-inggris-musik-sendiri";
const STORE_NAME = "music";
const META_KEY = "meta";
const FILE_KEY = "file";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Penyimpanan lokal browser tidak tersedia di perangkat ini."),
    );
  }
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        // Bila tab lain menaikkan versi DB, tutup koneksi ini agar
        // tidak mengunci upgrade dan operasi berikutnya membuka ulang.
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () =>
        reject(request.error ?? new Error("Gagal membuka penyimpanan lokal."));
      request.onblocked = () =>
        reject(new Error("Penyimpanan lokal sedang dipakai tab lain."));
    }).catch((error: unknown) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Penyimpanan lokal gagal."));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error("Penyimpanan lokal gagal."));
    tx.onabort = () =>
      reject(tx.error ?? new Error("Penyimpanan lokal dibatalkan."));
  });
}

function isMeta(value: unknown): value is CustomMusicMeta {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  return (
    typeof m.name === "string" && m.name.length > 0 &&
    typeof m.size === "number" && m.size > 0 &&
    typeof m.format === "string" &&
    ["mp3", "opus", "aac", "m4a", "ogg", "wav"].includes(m.format) &&
    typeof m.savedAt === "number"
  );
}

/** Baca metadata saja — Blob lagu tidak ikut dimuat. */
export async function getCustomMusicMeta(): Promise<CustomMusicMeta | null> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readonly");
  const value: unknown = await requestResult(
    tx.objectStore(STORE_NAME).get(META_KEY),
  );
  if (!isMeta(value)) return null;
  return {
    name: value.name,
    size: value.size,
    type: typeof value.type === "string" ? value.type : "",
    format: value.format,
    lastModified: typeof value.lastModified === "number" ? value.lastModified : 0,
    savedAt: value.savedAt,
  };
}

/** Baca Blob lagu. Hanya dipanggil saat musik dinyalakan. */
export async function getCustomMusicBlob(): Promise<Blob | null> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readonly");
  const value: unknown = await requestResult(
    tx.objectStore(STORE_NAME).get(FILE_KEY),
  );
  return value instanceof Blob ? value : null;
}

/**
 * Simpan file pilihan pengguna secara atomik (metadata + Blob satu
 * transaksi): tidak ada keadaan metadata menunjuk file yang tidak ada.
 */
export async function saveCustomMusic(
  file: File,
  format: CustomMusicFormat,
): Promise<CustomMusicMeta> {
  const meta: CustomMusicMeta = {
    name: file.name,
    size: file.size,
    type: file.type || CUSTOM_MUSIC_MIME[format],
    format,
    lastModified: file.lastModified || 0,
    savedAt: Date.now(),
  };
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  store.put(meta, META_KEY);
  store.put(file, FILE_KEY);
  await transactionDone(tx);
  return meta;
}

/** Hapus Musik Sendiri dari perangkat ini (metadata + Blob). */
export async function deleteCustomMusic(): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  store.delete(META_KEY);
  store.delete(FILE_KEY);
  await transactionDone(tx);
}

/** Pesan bahasa Indonesia untuk kegagalan simpan (kuota penuh, dsb). */
export function customMusicSaveErrorMessage(error: unknown): string {
  const name =
    error && typeof error === "object" && "name" in error
      ? String((error as { name: unknown }).name)
      : "";
  if (name === "QuotaExceededError") {
    return "Penyimpanan browser di HP ini penuh, jadi lagu tidak bisa disimpan. Hapus Musik Sendiri lama atau pilih file yang lebih kecil. Musik bawaan “Belajar Santai” tetap dipakai.";
  }
  return "Lagu tidak bisa disimpan di HP ini. Coba file yang lebih kecil, atau tetap pakai musik bawaan “Belajar Santai”.";
}
