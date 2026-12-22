// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Bunyi th tidak ada di bahasa Indonesia, jadi think sering jadi tink. Video ini menunjukkan posisi lidah yang benar untuk dua bunyi th.",
  "langkah": [
    {
      "judul": "1. Lidah di antara gigi",
      "narasi": "Rahasianya cuma posisi lidah: ujung lidah menyentuh gigi atas, bukan gusi. Aneh rasanya awalnya, itu normal.",
      "papan": [
        "Ujung lidah → gigi atas",
        "Bukan di gusi (itu t/d)"
      ]
    },
    {
      "judul": "2. TH tipis: think, thank",
      "narasi": "Th tipis itu cuma angin keluar, tenggorokan tidak bergetar. Think, thank, three. Tiup pelan lewat gigimu.",
      "papan": [
        "think = berpikir",
        "thank = terima kasih",
        "three = tiga"
      ]
    },
    {
      "judul": "3. TH tebal: this, mother",
      "narasi": "Th tebal tenggorokannya bergetar. This, that, mother. Pegang lehermu, rasakan getarannya.",
      "papan": [
        "this = ini · that = itu",
        "mother = ibu"
      ]
    },
    {
      "judul": "4. Latihan cermin",
      "narasi": "Latihan di depan cermin pelan-pelan. Lihat lidahmu keluar sedikit. Lima menit sehari cukup, jangan buru-buru.",
      "papan": [
        "think · thank · three",
        "this · that · mother"
      ]
    }
  ],
  "kata": [
    {
      "en": "think",
      "id": "berpikir (th tipis)"
    },
    {
      "en": "thank you",
      "id": "terima kasih (th tipis)"
    },
    {
      "en": "three",
      "id": "tiga (th tipis)"
    },
    {
      "en": "this",
      "id": "ini (th tebal)"
    },
    {
      "en": "mother",
      "id": "ibu (th tebal)"
    }
  ],
  "contoh": [
    {
      "en": "Thank you very much.",
      "id": "Terima kasih banyak."
    },
    {
      "en": "I think this is good.",
      "id": "Menurutku ini bagus."
    },
    {
      "en": "This is my mother.",
      "id": "Ini ibuku."
    }
  ],
  "soal": [
    {
      "tanya": "Bunyi th, lidahnya di…",
      "pilihan": [
        "Gusi",
        "Antara gigi",
        "Belakang mulut"
      ],
      "benar": 1,
      "jelas": "Ujung lidah menyentuh gigi atas."
    },
    {
      "tanya": "Yang th-nya tebal (bergetar)…",
      "pilihan": [
        "think",
        "three",
        "this"
      ],
      "benar": 2,
      "jelas": "This dan mother itu th tebal."
    }
  ]
};
