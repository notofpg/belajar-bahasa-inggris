// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "Good morning. Today I am going to talk about our new product.",
      "id": "Selamat pagi. Hari ini saya akan membicarakan produk baru kami."
    },
    {
      "en": "First, I will explain the problem.",
      "id": "Pertama, saya akan menjelaskan masalahnya."
    },
    {
      "en": "Finally, I will answer your questions.",
      "id": "Terakhir, saya akan menjawab pertanyaan Anda."
    }
  ],
  "inti": "Anna BBC English at Work membuka presentasi produk di depan klien: menyapa, menyebut urutan bicara, dan tetap tenang saat keadaan tidak berjalan mulus.",
  "kata": [
    {
      "en": "presentation",
      "id": "presentasi"
    },
    {
      "en": "audience",
      "id": "hadirin"
    },
    {
      "en": "first",
      "id": "pertama"
    },
    {
      "en": "finally",
      "id": "terakhir"
    },
    {
      "en": "move on to",
      "id": "beralih ke"
    }
  ],
  "langkah": [
    {
      "judul": "1. Sapa dan perkenalkan diri",
      "narasi": "Pembuka presentasi yang aman: sapa hadirin, sebut nama dan peranmu. Good morning, I am Anna from Tip Top Trading. Pendek dan jelas.",
      "papan": [
        "Good morning, everyone.",
        "I am Anna from …"
      ]
    },
    {
      "judul": "2. Sebut urutan bicara",
      "narasi": "Beri peta jalan: Today I am going to talk about, lalu first, then, finally. Hadirin yang tahu urutannya lebih mudah mengikuti.",
      "papan": [
        "Today I am going to …",
        "First … Then … Finally …"
      ]
    },
    {
      "judul": "3. Mulai dengan percaya diri",
      "narasi": "Kalimat pembuka yang dilatih membuat gugup berkurang. Anna berlatih frasa urutannya sebelum masuk ruangan, bukan menghafal seluruh naskah.",
      "papan": [
        "I will start by …",
        "Then I will move on to …"
      ]
    },
    {
      "judul": "4. Kalau ada gangguan",
      "narasi": "Presentasi nyata bisa terganggu. Tetap tenang, minta maaf singkat, dan lanjutkan. Hadirin menilai caramu mengatasi masalah.",
      "papan": [
        "Sorry about that. Let me continue.",
        "= Maaf soal itu. Saya lanjutkan."
      ]
    }
  ],
  "soal": [
    {
      "benar": 0,
      "jelas": "Sebut topik dan urutannya sejak awal.",
      "pilihan": [
        "Today I am going to talk about …",
        "Yesterday I talk about …",
        "Maybe something, I do not know."
      ],
      "tanya": "Membuka presentasi dengan peta jalan…"
    },
    {
      "benar": 1,
      "jelas": "Finally menandai bagian penutup urutan.",
      "pilihan": [
        "Bagian pertama",
        "Bagian terakhir",
        "Minta maaf"
      ],
      "tanya": "“Finally” dipakai untuk…"
    }
  ]
};
