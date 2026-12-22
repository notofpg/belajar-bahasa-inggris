// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "That price is too expensive for us.",
      "id": "Harga itu terlalu mahal bagi kami."
    },
    {
      "en": "If you order more, we can offer a discount.",
      "id": "Jika Anda memesan lebih banyak, kami bisa memberi diskon."
    },
    {
      "en": "So, we agree on the price.",
      "id": "Jadi, kita sepakat soal harganya."
    }
  ],
  "inti": "Anna BBC English at Work belajar bernegosiasi saat klien bilang harga terlalu mahal: jangan langsung menyerah, tawarkan nilai dan cari kesepakatan tengah.",
  "kata": [
    {
      "en": "negotiate",
      "id": "bernegosiasi"
    },
    {
      "en": "too expensive",
      "id": "terlalu mahal"
    },
    {
      "en": "discount",
      "id": "diskon"
    },
    {
      "en": "order",
      "id": "pesanan / memesan"
    },
    {
      "en": "deal",
      "id": "kesepakatan"
    }
  ],
  "langkah": [
    {
      "judul": "1. Jangan langsung menyerah",
      "narasi": "Klien bilang terlalu mahal bukan akhir cerita. Anna belajar bahwa menolak pesanan tanpa bernegosiasi membuang peluang.",
      "papan": [
        "Do not give up too quickly.",
        "= Jangan menyerah terlalu cepat."
      ]
    },
    {
      "judul": "2. Jelaskan nilainya",
      "narasi": "Harga dipertahankan dengan nilai: kualitas, kecepatan, layanan. Klien membayar hasil, bukan cuma barangnya.",
      "papan": [
        "Our product is high quality.",
        "= Produk kami berkualitas tinggi."
      ]
    },
    {
      "judul": "3. Tawarkan jalan tengah",
      "narasi": "Negosiasi yang baik memberi pilihan: jumlah lebih besar dengan harga lebih baik, atau syarat pembayaran lebih ringan.",
      "papan": [
        "If you order more, we can offer a discount.",
        "= Jika memesan lebih banyak, kami bisa memberi diskon."
      ]
    },
    {
      "judul": "4. Tutup dengan kesepakatan",
      "narasi": "Akhiri dengan merangkum yang disepakati dan langkah berikutnya. Kesepakatan yang jelas mencegah salah paham.",
      "papan": [
        "So, we agree on …",
        "= Jadi, kita sepakat tentang …"
      ]
    }
  ],
  "soal": [
    {
      "benar": 1,
      "jelas": "Negosiasi mencari kesepakatan yang menguntungkan dua pihak.",
      "pilihan": [
        "Langsung tutup telepon",
        "Jelaskan nilai dan tawarkan jalan tengah",
        "Marah kepada klien"
      ],
      "tanya": "Klien bilang terlalu mahal. Langkah negosiasi yang baik…"
    },
    {
      "benar": 0,
      "jelas": "Discount adalah potongan harga.",
      "pilihan": [
        "Diskon",
        "Pesanan",
        "Kualitas"
      ],
      "tanya": "“Discount” artinya…"
    }
  ]
};
