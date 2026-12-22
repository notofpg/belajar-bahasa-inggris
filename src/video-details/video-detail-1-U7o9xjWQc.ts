// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "inti": "Anna memperkenalkan diri dan berkenalan dengan orang baru. Kalimatnya pendek-pendek dan diulang jelas, persis yang kamu butuhkan untuk berkenalan.",
  "langkah": [
    {
      "judul": "1. Anna menyebut namanya",
      "narasi": "Anna berani mulai duluan: halo, aku Anna. Berani mulai itu separuh kemenangan. Kalimatnya cuma tiga kata, kamu pasti bisa.",
      "papan": [
        "Hello, I'm Anna.",
        "= Halo, aku Anna.",
        "Ganti Anna dengan namamu!"
      ]
    },
    {
      "judul": "2. Gantian bertanya",
      "narasi": "Percakapan itu gantian. Sesudah menyebut namamu, tanya nama orang itu. Begitu caranya percakapan tidak berhenti di tengah.",
      "papan": [
        "What's your name?",
        "= Siapa namamu?",
        "Dengarkan jawabannya baik-baik"
      ]
    },
    {
      "judul": "3. Senang bertemu",
      "narasi": "Sesudah tahu namanya, bilang senang bertemu. Sebut lagi namanya kalau bisa, orang senang namanya diingat.",
      "papan": [
        "Nice to meet you.",
        "= Senang bertemu kamu."
      ]
    },
    {
      "judul": "4. Kamu yang jadi Anna",
      "narasi": "Sekarang giliranmu. Ucapkan kalimat Anna dengan namamu sendiri, keras-keras, tiga kali. Mulut yang sudah pernah mengucapkan tidak akan kaku lagi.",
      "papan": [
        "Hello, I'm _____.",
        "What's your name?",
        "Nice to meet you!"
      ]
    }
  ],
  "kata": [
    {
      "en": "I'm Anna",
      "id": "Aku Anna"
    },
    {
      "en": "name",
      "id": "nama"
    },
    {
      "en": "What's your name?",
      "id": "Siapa namamu?"
    },
    {
      "en": "nice",
      "id": "senang / baik"
    },
    {
      "en": "meet",
      "id": "bertemu"
    }
  ],
  "contoh": [
    {
      "en": "Hello, I'm Sari.",
      "id": "Halo, aku Sari."
    },
    {
      "en": "What's your name?",
      "id": "Siapa namamu?"
    },
    {
      "en": "Nice to meet you, Anna!",
      "id": "Senang bertemu kamu, Anna!"
    }
  ],
  "soal": [
    {
      "tanya": "Kamu mau memperkenalkan diri. Mulainya…",
      "pilihan": [
        "Hello, I'm Sari.",
        "Goodbye, Sari.",
        "Thank you, name."
      ],
      "benar": 0,
      "jelas": "Hello, I'm + namamu. Itu saja."
    },
    {
      "tanya": "Sesudah tahu nama orang, yang ramah diucapkan…",
      "pilihan": [
        "What's this?",
        "Nice to meet you!",
        "I don't know."
      ],
      "benar": 1,
      "jelas": "Nice to meet you = senang bertemu kamu."
    }
  ]
};
