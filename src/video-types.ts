// Tipe bersama katalog video dan file detail per video.
// Dipisah supaya file detail (thumbnail + Rangkuman Qori) bisa jadi
// chunk lazy sendiri tanpa menarik seluruh layar Video Tutorial.
export type VideoLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export interface RangkumanQori {
  inti: string;
  langkah: { judul: string; narasi: string; papan: string[] }[];
  kata: { en: string; id: string }[];
  contoh: { en: string; id: string }[];
  soal: { tanya: string; pilihan: string[]; benar: number; jelas: string }[];
}

export interface VideoDetail {
  /** Thumbnail resmi video, WebP 360px milik aplikasi (data URI). */
  thumb: string;
  rangkuman: RangkumanQori;
}
