// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Mr Diaz Kampung Inggris LC menjelaskan present continuous: yang sedang terjadi sekarang. Rumusnya am, is, are ditambah verb ing.",
  "langkah": [
    {
      "judul": "1. Sedang terjadi sekarang",
      "narasi": "Tenses ini untuk yang sedang berlangsung saat ini juga. Aku sedang belajar, dia sedang masak. Bukan kebiasaan, tapi sekarang.",
      "papan": [
        "now = sekarang",
        "sedang → present continuous"
      ]
    },
    {
      "judul": "2. Rumusnya",
      "narasi": "Rumusnya tetap: am, is, atau are, lalu kata kerja ditambah ing. Dua bagian ini selalu berpasangan, tidak boleh hilang satu.",
      "papan": [
        "am/is/are + verb-ing",
        "I am learning."
      ]
    },
    {
      "judul": "3. Beda dengan kebiasaan",
      "narasi": "I learn every day itu kebiasaan. I am learning now itu sekarang. Kata every day dan now adalah petunjuknya.",
      "papan": [
        "every day → I learn",
        "now → I am learning"
      ]
    },
    {
      "judul": "4. Kesalahan yang sering",
      "narasi": "Jangan bilang I learning, am-nya hilang. Dan jangan bilang I am learn, ing-nya hilang. Dua-duanya harus ada.",
      "papan": [
        "✗ I learning · ✗ I am learn",
        "✓ I am learning"
      ]
    }
  ],
  "kata": [
    {
      "en": "now",
      "id": "sekarang"
    },
    {
      "en": "learning",
      "id": "sedang belajar"
    },
    {
      "en": "cooking",
      "id": "sedang masak"
    },
    {
      "en": "sitting",
      "id": "sedang duduk"
    },
    {
      "en": "working",
      "id": "sedang bekerja"
    }
  ],
  "contoh": [
    {
      "en": "I am learning English now.",
      "id": "Aku sedang belajar bahasa Inggris sekarang."
    },
    {
      "en": "She is cooking.",
      "id": "Dia sedang masak."
    },
    {
      "en": "They are working.",
      "id": "Mereka sedang bekerja."
    }
  ],
  "soal": [
    {
      "tanya": "“Aku sedang duduk” yang benar…",
      "pilihan": [
        "I sitting.",
        "I am sitting.",
        "I am sit."
      ],
      "benar": 1,
      "jelas": "am + verb-ing: I am sitting."
    },
    {
      "tanya": "Ada kata “now”, pakai…",
      "pilihan": [
        "I learn",
        "I am learning",
        "I learned"
      ],
      "benar": 1,
      "jelas": "Now = sedang: am/is/are + verb-ing."
    }
  ]
};
