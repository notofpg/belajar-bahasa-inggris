// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "We need to set up a meeting.",
      "id": "Kita perlu mengatur rapat."
    },
    {
      "en": "Let us put off the trip.",
      "id": "Mari kita tunda perjalanannya."
    },
    {
      "en": "The meeting was postponed.",
      "id": "Rapat itu ditunda."
    }
  ],
  "inti": "Tim BBC membahas apakah phrasal verb selalu informal: sebagian santai, sebagian netral, dan sebagian cukup resmi untuk kerja, jadi pilihan kata menentukan nada.",
  "kata": [
    {
      "en": "set up",
      "id": "mengatur / menyiapkan"
    },
    {
      "en": "put off",
      "id": "menunda"
    },
    {
      "en": "postpone",
      "id": "menunda (resmi)"
    },
    {
      "en": "find out",
      "id": "mengetahui"
    },
    {
      "en": "formal",
      "id": "resmi"
    }
  ],
  "langkah": [
    {
      "judul": "1. Tidak semua phrasal verb santai",
      "narasi": "Banyak yang mengira phrasal verb selalu bahasa santai. Kenyataannya sebagian netral dan dipakai di kantor setiap hari, seperti set up a meeting.",
      "papan": [
        "set up a meeting = mengatur rapat",
        "phrasal verb bisa netral"
      ]
    },
    {
      "judul": "2. Yang santai terasa akrab",
      "narasi": "Phrasal verb seperti hang out terasa santai dan akrab. Cocok untuk teman, kurang cocok untuk laporan resmi.",
      "papan": [
        "hang out = nongkrong (santai)"
      ]
    },
    {
      "judul": "3. Kata resmi satu kata",
      "narasi": "Untuk nada resmi, sering ada kata tunggal Latin: put off menjadi postpone, find out menjadi discover. Maknanya sama, nadanya naik.",
      "papan": [
        "put off → postpone (resmi)",
        "find out → discover (resmi)"
      ]
    },
    {
      "judul": "4. Pilih sesuai pendengar",
      "narasi": "Pembicara mahir bukan yang menghindari phrasal verb, melainkan yang memilih nada sesuai pendengar dan situasi.",
      "papan": [
        "Teman: put it off",
        "Laporan: postpone it"
      ]
    }
  ],
  "soal": [
    {
      "benar": 1,
      "jelas": "Postpone adalah kata tunggal resmi untuk menunda.",
      "pilihan": [
        "hang out",
        "postpone",
        "give up"
      ],
      "tanya": "Versi resmi dari put off adalah…"
    },
    {
      "benar": 1,
      "jelas": "Nadanya tergantung kata dan situasinya.",
      "pilihan": [
        "Selalu tidak sopan",
        "Bisa santai, netral, atau resmi",
        "Hanya untuk anak muda"
      ],
      "tanya": "Phrasal verb itu…"
    }
  ]
};
