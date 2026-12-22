// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "The bridge was built in 1990.",
      "id": "Jembatan itu dibangun pada 1990."
    },
    {
      "en": "This shirt is made in Indonesia.",
      "id": "Kemeja ini dibuat di Indonesia."
    },
    {
      "en": "My phone was stolen yesterday.",
      "id": "Ponselku dicuri kemarin."
    }
  ],
  "inti": "BBC membedakan active voice yang menekankan pelaku dan passive voice yang menekankan hasil atau benda, dengan rumus be ditambah verb tiga.",
  "kata": [
    {
      "en": "was built",
      "id": "dibangun"
    },
    {
      "en": "is made",
      "id": "dibuat"
    },
    {
      "en": "was stolen",
      "id": "dicuri"
    },
    {
      "en": "by",
      "id": "oleh"
    },
    {
      "en": "process",
      "id": "proses"
    }
  ],
  "langkah": [
    {
      "judul": "1. Aktif: pelaku di depan",
      "narasi": "Kalimat aktif menaruh pelaku di depan: The team built the bridge. Kita tahu siapa yang membangun, dan itu yang ditekankan.",
      "papan": [
        "The team built the bridge.",
        "pelaku → tindakan → benda"
      ]
    },
    {
      "judul": "2. Pasif: hasil di depan",
      "narasi": "Kalimat pasif menaruh bendanya di depan: The bridge was built. Pelakunya boleh hilang kalau tidak penting atau tidak diketahui.",
      "papan": [
        "The bridge was built.",
        "benda → be + verb 3"
      ]
    },
    {
      "judul": "3. Rumusnya",
      "narasi": "Pasif selalu be ditambah verb tiga. Be-nya yang berubah mengikuti waktu: is made, was made, will be made. Verb tiganya tetap.",
      "papan": [
        "is/was/will be + verb 3",
        "This bag is made in Indonesia."
      ]
    },
    {
      "judul": "4. Kapan memakainya",
      "narasi": "Pakai pasif untuk proses, berita, dan tulisan resmi, atau saat pelakunya tidak diketahui. Dompetku dicuri, tidak tahu oleh siapa: My wallet was stolen.",
      "papan": [
        "My wallet was stolen.",
        "= Dompetku dicuri."
      ]
    }
  ],
  "soal": [
    {
      "benar": 1,
      "jelas": "Pasif memakai be ditambah verb tiga: was built.",
      "pilihan": [
        "The bridge built.",
        "The bridge was built.",
        "The bridge is build."
      ],
      "tanya": "“Jembatan itu dibangun” yang benar…"
    },
    {
      "benar": 1,
      "jelas": "Be berubah mengikuti waktu, verb tiga tetap.",
      "pilihan": [
        "have + verb-ing",
        "be + verb 3",
        "will + verb 2"
      ],
      "tanya": "Rumus passive voice adalah…"
    }
  ]
};
