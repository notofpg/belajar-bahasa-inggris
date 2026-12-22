// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Aaron menenangkan: pengucapan susah untuk semua murid, dan jelas lebih penting daripada terdengar seperti bule. Tiga rahasia pengucapan yang baik.",
  "langkah": [
    {
      "judul": "1. Jelas dulu, aksen belakangan",
      "narasi": "Penutur asli tidak menertawakan aksenmu. Yang mereka butuhkan cuma satu: kamu jelas. Aksen Indonesia itu tidak apa-apa.",
      "papan": [
        "Jelas > terdengar bule",
        "Aksenmu bukan kesalahan"
      ]
    },
    {
      "judul": "2. Pelan itu kuat",
      "narasi": "Bicara pelan dan jelas lebih mudah dipahami daripada cepat tapi kabur. Pelan bukan berarti bodoh, pelan itu terkendali.",
      "papan": [
        "Pelan + jelas = dipahami"
      ]
    },
    {
      "judul": "3. Tirukan bunyi, bukan huruf",
      "narasi": "Bahasa Inggris ejaannya menipu. Dengarkan bunyinya lalu tirukan bunyi itu, jangan membaca hurufnya seperti bahasa Indonesia.",
      "papan": [
        "Dengar bunyi → tirukan",
        "Ejaan Inggris sering menipu"
      ]
    },
    {
      "judul": "4. Sedikit tapi tiap hari",
      "narasi": "Mulut itu otot. Lima menit mengucapkan keras-keras tiap hari mengalahkan satu jam seminggu sekali.",
      "papan": [
        "5 menit × tiap hari",
        "Keras-keras, jangan di kepala"
      ]
    }
  ],
  "kata": [
    {
      "en": "clear",
      "id": "jelas"
    },
    {
      "en": "slowly",
      "id": "pelan-pelan"
    },
    {
      "en": "listen",
      "id": "dengarkan"
    },
    {
      "en": "repeat",
      "id": "ulangi"
    },
    {
      "en": "practice",
      "id": "latihan"
    }
  ],
  "contoh": [
    {
      "en": "Please speak slowly.",
      "id": "Tolong bicara pelan-pelan."
    },
    {
      "en": "Listen and repeat.",
      "id": "Dengarkan dan ulangi."
    },
    {
      "en": "I practice every day.",
      "id": "Aku latihan tiap hari."
    }
  ],
  "soal": [
    {
      "tanya": "Yang paling penting dalam pengucapan…",
      "pilihan": [
        "Terdengar bule",
        "Jelas dipahami",
        "Cepat"
      ],
      "benar": 1,
      "jelas": "Jelas lebih penting daripada aksen."
    },
    {
      "tanya": "“Slowly, please” artinya…",
      "pilihan": [
        "Cepat ya",
        "Pelan-pelan ya",
        "Diam ya"
      ],
      "benar": 1,
      "jelas": "Slowly = pelan-pelan."
    }
  ]
};
