// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "How do you travel to work?",
      "id": "Kamu berangkat kerja naik apa?"
    },
    {
      "en": "I go by motorbike. It takes twenty minutes.",
      "id": "Aku naik motor. Butuh dua puluh menit."
    },
    {
      "en": "The train is fast, but it is crowded.",
      "id": "Kereta itu cepat, tetapi ramai."
    }
  ],
  "inti": "Presenter BBC bercerita cara mereka bepergian, terutama perjalanan ke tempat kerja, dengan kalimat sederhana tentang kendaraan, jarak, dan waktu tempuh.",
  "kata": [
    {
      "en": "travel",
      "id": "bepergian"
    },
    {
      "en": "by bus",
      "id": "naik bus"
    },
    {
      "en": "on foot",
      "id": "jalan kaki"
    },
    {
      "en": "it takes",
      "id": "butuh waktu"
    },
    {
      "en": "crowded",
      "id": "ramai / penuh"
    }
  ],
  "langkah": [
    {
      "judul": "1. Naik apa?",
      "narasi": "Pertanyaan dasarnya How do you travel to work, kamu berangkat kerja naik apa. Jawab dengan by bus, by train, by motorbike, atau on foot kalau jalan kaki.",
      "papan": [
        "How do you travel to work?",
        "I go by bus. / I walk."
      ]
    },
    {
      "judul": "2. Berapa lama?",
      "narasi": "Lalu ceritakan lama perjalanan. It takes thirty minutes berarti butuh tiga puluh menit. Rumus it takes sangat sering dipakai untuk waktu.",
      "papan": [
        "It takes 30 minutes.",
        "= Butuh 30 menit."
      ]
    },
    {
      "judul": "3. Jauh atau dekat?",
      "narasi": "Tambahkan jarak dan rasa perjalanannya: jauh, dekat, ramai, atau melelahkan. Ceritamu jadi hidup, bukan cuma nama kendaraan.",
      "papan": [
        "It is far from my house.",
        "The bus is usually crowded."
      ]
    },
    {
      "judul": "4. Ceritakan perjalananmu",
      "narasi": "Sekarang jawab pertanyaan BBC dengan perjalananmu sendiri: naik apa, berapa lama, dan bagaimana rasanya. Tiga kalimat cukup.",
      "papan": [
        "I go to work by motorbike.",
        "It takes 20 minutes."
      ]
    }
  ],
  "soal": [
    {
      "benar": 0,
      "jelas": "Kendaraan memakai by: by bus, by train, by car.",
      "pilihan": [
        "I go by bus.",
        "I go with bus yesterday.",
        "I am bus."
      ],
      "tanya": "“Aku berangkat naik bus” yang benar…"
    },
    {
      "benar": 0,
      "jelas": "It takes dipakai untuk lama waktu yang dibutuhkan.",
      "pilihan": [
        "Butuh tiga puluh menit",
        "Ambil tiga puluh menit",
        "Sudah tiga puluh menit lalu"
      ],
      "tanya": "“It takes thirty minutes” artinya…"
    }
  ]
};
