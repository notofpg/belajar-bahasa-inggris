// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "What is the evidence for that claim?",
      "id": "Apa bukti klaim itu?"
    },
    {
      "en": "Please check the source before you share it.",
      "id": "Periksa sumbernya sebelum membagikannya."
    },
    {
      "en": "That story is not true.",
      "id": "Cerita itu tidak benar."
    }
  ],
  "inti": "Neil dan Sam BBC membahas teori konspirasi dan misinformasi: kenapa orang menyebarkannya, dan cara menanggapi klaim palsu dengan tenang dan bukti.",
  "kata": [
    {
      "en": "evidence",
      "id": "bukti"
    },
    {
      "en": "misinformation",
      "id": "informasi palsu"
    },
    {
      "en": "source",
      "id": "sumber"
    },
    {
      "en": "claim",
      "id": "klaim"
    },
    {
      "en": "share",
      "id": "membagikan"
    }
  ],
  "langkah": [
    {
      "judul": "1. Klaim besar butuh bukti besar",
      "narasi": "Teori konspirasi sering terdengar meyakinkan karena ceritanya rapi. Tanyakan buktinya: siapa sumbernya, dan apakah sumber lain yang tepercaya mengatakan hal sama.",
      "papan": [
        "What is the evidence?",
        "= Apa buktinya?"
      ]
    },
    {
      "judul": "2. Misinformasi menyebar cepat",
      "narasi": "Kabar palsu menyebar karena memicu emosi: takut, marah, kaget. Semakin kuat emosinya, semakin perlu berhenti dan memeriksa.",
      "papan": [
        "misinformation = informasi palsu",
        "Berhenti → periksa → baru bagikan"
      ]
    },
    {
      "judul": "3. Tanggapi dengan tenang",
      "narasi": "Menertawakan orang yang percaya biasanya membuat mereka makin bertahan. Ajukan pertanyaan dan tawarkan sumber yang bisa diperiksa.",
      "papan": [
        "Where did you read that?",
        "= Kamu membaca itu di mana?"
      ]
    },
    {
      "judul": "4. Periksa sebelum membagikan",
      "narasi": "Cek tanggal, penulis, dan apakah media tepercaya lain memberitakannya. Membagikan tanpa memeriksa ikut menyebarkan kepalsuan.",
      "papan": [
        "Check the source and date.",
        "= Periksa sumber dan tanggalnya."
      ]
    }
  ],
  "soal": [
    {
      "benar": 1,
      "jelas": "Klaim besar butuh bukti yang bisa diperiksa.",
      "pilihan": [
        "Langsung bagikan",
        "Periksa sumber dan buktinya",
        "Percaya karena ramai"
      ],
      "tanya": "Menerima kabar mengejutkan, langkah pertama…"
    },
    {
      "benar": 0,
      "jelas": "Misinformasi adalah informasi yang salah atau menyesatkan.",
      "pilihan": [
        "Informasi palsu",
        "Berita resmi",
        "Opini pribadi"
      ],
      "tanya": "“Misinformation” artinya…"
    }
  ]
};
