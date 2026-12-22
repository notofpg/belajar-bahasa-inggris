// Peta pemuat detail video (r36): thumbnail + Rangkuman Qori tiap video
// hidup di chunk-nya sendiri di video-details/. File ini TIDAK berisi
// gambar atau rangkuman apa pun, jadi membuka layar Video tidak
// mengunduh thumbnail semua video. Detail satu video baru dimuat saat
// kartunya mendekati layar (IntersectionObserver) atau tombol
// Rangkuman diketuk. Pemutar YouTube lebih ketat lagi: iframe-nya
// baru dibuat sesudah thumbnail diketuk, tanpa preconnect/prefetch.
import type { VideoDetail } from "./video-types";

export const VIDEO_DETAIL_LOADERS: Record<string, () => Promise<VideoDetail>> = {
  "-HZrTUNJKCs": () => import("./video-details/video-detail--HZrTUNJKCs").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "0bHeJbPkAHA": () => import("./video-details/video-detail-0bHeJbPkAHA").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "0kNMry0iRIk": () => import("./video-details/video-detail-0kNMry0iRIk").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "1-U7o9xjWQc": () => import("./video-details/video-detail-1-U7o9xjWQc").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "1afHeCHquf0": () => import("./video-details/video-detail-1afHeCHquf0").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "38QqDrckyxM": () => import("./video-details/video-detail-38QqDrckyxM").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "4XaAE5NRHVM": () => import("./video-details/video-detail-4XaAE5NRHVM").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "69o1qyxZBuw": () => import("./video-details/video-detail-69o1qyxZBuw").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "FAhpT7BH7GE": () => import("./video-details/video-detail-FAhpT7BH7GE").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "GpSvNpoq_js": () => import("./video-details/video-detail-GpSvNpoq_js").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "I_tRSrPru94": () => import("./video-details/video-detail-I_tRSrPru94").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "JgB6-RWnV9M": () => import("./video-details/video-detail-JgB6-RWnV9M").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "KMoepo9Uxv4": () => import("./video-details/video-detail-KMoepo9Uxv4").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "L-wTVCByxzk": () => import("./video-details/video-detail-L-wTVCByxzk").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "M7RWlZJSNKA": () => import("./video-details/video-detail-M7RWlZJSNKA").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "WR9_nsLyaEY": () => import("./video-details/video-detail-WR9_nsLyaEY").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "_WVCYP6441g": () => import("./video-details/video-detail-_WVCYP6441g").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "aO3Det4ir8U": () => import("./video-details/video-detail-aO3Det4ir8U").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "bq6GBbh3uhU": () => import("./video-details/video-detail-bq6GBbh3uhU").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "fN0K-wrGIlk": () => import("./video-details/video-detail-fN0K-wrGIlk").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "jLFz5rzzEJE": () => import("./video-details/video-detail-jLFz5rzzEJE").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "jcAX1RtKq3U": () => import("./video-details/video-detail-jcAX1RtKq3U").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "mV_CEIroJs8": () => import("./video-details/video-detail-mV_CEIroJs8").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "o-GWYDA4IQY": () => import("./video-details/video-detail-o-GWYDA4IQY").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "oeoQU26Lx0A": () => import("./video-details/video-detail-oeoQU26Lx0A").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "pGkmRjXiKq4": () => import("./video-details/video-detail-pGkmRjXiKq4").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "uTB5I8V9Eog": () => import("./video-details/video-detail-uTB5I8V9Eog").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
  "wgWIlZV1OII": () => import("./video-details/video-detail-wgWIlZV1OII").then((m) => ({ thumb: m.thumb, rangkuman: m.rangkuman })),
};
