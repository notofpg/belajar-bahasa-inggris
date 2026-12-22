// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Presenter BBC bercerita kegiatan mereka tiap hari dan sarapan mereka. Kamu belajar kata kerja rutinitas dan rumus cerita kebiasaan.",
  "langkah": [
    {
      "judul": "1. Rumus kebiasaan",
      "narasi": "Untuk kebiasaan tiap hari, rumusnya gampang: aku, lalu kata kerjanya apa adanya. Tidak ada tambahan apa-apa. Ini rumus yang paling sering kamu pakai.",
      "papan": [
        "I + verb = kebiasaanku",
        "I get up. I eat. I work.",
        "every day = setiap hari"
      ]
    },
    {
      "judul": "2. Pagi hari",
      "narasi": "Cerita mereka mulai dari pagi: bangun, lalu sarapan. Dua kata kerja ini kamu lakukan tiap hari, jadi gampang diingat.",
      "papan": [
        "get up = bangun tidur",
        "eat breakfast = sarapan",
        "drink coffee = minum kopi"
      ]
    },
    {
      "judul": "3. Siang sampai malam",
      "narasi": "Lalu kerja atau belajar, pulang, dan tidur. Urutkan harimu sendiri seperti itu, dan kamu sudah bisa bercerita satu hari penuh.",
      "papan": [
        "go to work = berangkat kerja",
        "go home = pulang",
        "sleep = tidur"
      ]
    },
    {
      "judul": "4. Giliranmu menjawab",
      "narasi": "Di video, BBC bertanya padamu: kamu ngapain tiap hari, dan sarapan apa. Jawab keras-keras dengan rumus tadi. Salah tidak apa-apa, yang penting mulut bergerak.",
      "papan": [
        "What do you do every day?",
        "I get up. I eat rice. I work."
      ]
    }
  ],
  "kata": [
    {
      "en": "every day",
      "id": "setiap hari"
    },
    {
      "en": "get up",
      "id": "bangun tidur"
    },
    {
      "en": "breakfast",
      "id": "sarapan"
    },
    {
      "en": "go to work",
      "id": "berangkat kerja"
    },
    {
      "en": "sleep",
      "id": "tidur"
    }
  ],
  "contoh": [
    {
      "en": "I get up every day.",
      "id": "Aku bangun setiap hari."
    },
    {
      "en": "I eat rice for breakfast.",
      "id": "Aku makan nasi untuk sarapan."
    },
    {
      "en": "I go to work. I sleep at night.",
      "id": "Aku berangkat kerja. Aku tidur malam hari."
    }
  ],
  "soal": [
    {
      "tanya": "“Aku sarapan tiap hari” yang benar…",
      "pilihan": [
        "I eats breakfast every day.",
        "I eat breakfast every day.",
        "I am eat breakfast."
      ],
      "benar": 1,
      "jelas": "Sesudah I, verb-nya apa adanya: I eat."
    },
    {
      "tanya": "“get up” artinya…",
      "pilihan": [
        "Tidur",
        "Pulang",
        "Bangun tidur"
      ],
      "benar": 2,
      "jelas": "Get up = bangun tidur."
    }
  ]
};
