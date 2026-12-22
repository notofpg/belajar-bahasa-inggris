// Detail satu video: thumbnail resmi 360px milik aplikasi + Rangkuman Qori.
// File ini chunk terpisah: hanya dimuat saat kartunya mendekati layar
// atau tombol Rangkuman diketuk, tidak ikut unduhan awal.
import type { RangkumanQori } from "../video-types";

export const thumb = "data:image/webp;base64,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";

export const rangkuman: RangkumanQori = {
  "contoh": [
    {
      "en": "I understand your point, but I see it differently.",
      "id": "Aku paham maksudmu, tetapi aku melihatnya berbeda."
    },
    {
      "en": "Can you explain why you think that?",
      "id": "Bisakah kamu menjelaskan kenapa berpikir begitu?"
    },
    {
      "en": "We both want the same result.",
      "id": "Kita sama-sama menginginkan hasil yang sama."
    }
  ],
  "inti": "Neil dan Beth BBC 6 Minute English membahas apakah tidak setuju itu boleh: tetap tenang, dengarkan, dan sampaikan perbedaan tanpa merusak hubungan.",
  "kata": [
    {
      "en": "disagree",
      "id": "tidak setuju"
    },
    {
      "en": "calm",
      "id": "tenang"
    },
    {
      "en": "point of view",
      "id": "sudut pandang"
    },
    {
      "en": "listen",
      "id": "mendengarkan"
    },
    {
      "en": "respect",
      "id": "menghormati"
    }
  ],
  "langkah": [
    {
      "judul": "1. Tidak setuju itu wajar",
      "narasi": "Perbedaan pendapat bukan serangan pribadi. Diskusi yang sehat justru lahir dari sudut pandang yang berbeda, asal disampaikan dengan tenang.",
      "papan": [
        "Disagreeing is normal.",
        "= Tidak setuju itu wajar."
      ]
    },
    {
      "judul": "2. Dengarkan sampai selesai",
      "narasi": "Jangan memotong. Dengarkan alasan lawan bicara, lalu ulangi intinya dengan kata-katamu. Orang yang merasa didengar lebih terbuka.",
      "papan": [
        "So you mean …?",
        "= Jadi maksudmu …?"
      ]
    },
    {
      "judul": "3. Serang idenya, bukan orangnya",
      "narasi": "Kritik gagasannya, bukan pribadinya. I am not sure that would work jauh lebih baik daripada you are stupid.",
      "papan": [
        "I am not sure that would work.",
        "= Aku tidak yakin itu akan berhasil."
      ]
    },
    {
      "judul": "4. Cari titik temu",
      "narasi": "Tutup dengan mencari kesamaan: we both want the same result. Perbedaan cara tidak harus berarti perbedaan tujuan.",
      "papan": [
        "We both want the same result.",
        "= Kita sama-sama menginginkan hasil yang sama."
      ]
    }
  ],
  "soal": [
    {
      "benar": 1,
      "jelas": "Dengarkan dulu, tanggapi gagasannya dengan tenang.",
      "pilihan": [
        "Memotong dan menyerang orangnya",
        "Mendengarkan lalu menanggapi idenya",
        "Diam selamanya"
      ],
      "tanya": "Menanggapi pendapat berbeda dengan sehat…"
    },
    {
      "benar": 0,
      "jelas": "Point of view adalah sudut pandang seseorang.",
      "pilihan": [
        "Sudut pandang",
        "Titik temu",
        "Pendapat akhir"
      ],
      "tanya": "“Point of view” artinya…"
    }
  ]
};
