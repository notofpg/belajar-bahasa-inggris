// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Presenter BBC menunjukkan apa yang benar-benar dikatakan orang Inggris saat pertama kali bertemu: salam, tanya nama, sebut namamu.",
  "langkah": [
    {
      "judul": "1. Salam dulu",
      "narasi": "Pertama, sapa orangnya. Hello itu sopan untuk siapa saja, hi itu santai untuk teman. Senyum, lalu sapa. Sesederhana itu.",
      "papan": [
        "Hello! = Halo! (sopan)",
        "Hi! = Hai! (santai)"
      ]
    },
    {
      "judul": "2. Tanya namanya",
      "narasi": "Lalu tanya namanya. Satu pertanyaan yang akan kamu pakai seumur hidup. Dengarkan di papan, lalu tirukan bunyinya pelan-pelan.",
      "papan": [
        "What's your name?",
        "= Siapa namamu?",
        "what's = what is (digabung)"
      ]
    },
    {
      "judul": "3. Sebut namamu",
      "narasi": "Jawab dengan pendek saja. Cukup bilang I am, lalu namamu. Tidak perlu kalimat panjang. Orang Inggris memang menjawab sependek itu.",
      "papan": [
        "I'm Anna. = Aku Anna.",
        "My name is Anna. = Namaku Anna.",
        "I'm = I am"
      ]
    },
    {
      "judul": "4. Tutup dengan ramah",
      "narasi": "Terakhir, bilang senang bertemu. Itu tanda kamu ramah. Sekarang kamu bisa berkenalan penuh dalam bahasa Inggris, empat langkah saja.",
      "papan": [
        "Nice to meet you!",
        "= Senang bertemu kamu!"
      ]
    }
  ],
  "kata": [
    {
      "en": "hello",
      "id": "halo (sopan)"
    },
    {
      "en": "What's your name?",
      "id": "Siapa namamu?"
    },
    {
      "en": "I'm …",
      "id": "Aku … (nama)"
    },
    {
      "en": "my name",
      "id": "namaku"
    },
    {
      "en": "friend",
      "id": "teman"
    }
  ],
  "contoh": [
    {
      "en": "Hello! What's your name?",
      "id": "Halo! Siapa namamu?"
    },
    {
      "en": "I'm Budi. Nice to meet you!",
      "id": "Aku Budi. Senang bertemu kamu!"
    },
    {
      "en": "What's your friend's name?",
      "id": "Siapa nama temanmu?"
    }
  ],
  "soal": [
    {
      "tanya": "Orang bertanya: “What's your name?” Kamu jawab…",
      "pilihan": [
        "I'm fine.",
        "I'm Budi.",
        "Thank you."
      ],
      "benar": 1,
      "jelas": "Ditanya nama, jawab I'm + namamu."
    },
    {
      "tanya": "“I'm” itu gabungan dari…",
      "pilihan": [
        "I am",
        "I me",
        "It is"
      ],
      "benar": 0,
      "jelas": "I'm = I am. Orang Inggris suka menggabungkan kata."
    }
  ]
};
