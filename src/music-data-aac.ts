// Lagu orisinal "Belajar Santai" format AAC (cadangan Safari),
// dikemas sebagai file teks base64 di public/ supaya ikut ter-push ke
// GitHub apa adanya (push snapshot hanya menerima file teks UTF-8).
// Dimuat lazy hanya bila browser tidak bisa Opus. Isinya sama persis
// dengan file audio di Muse.

export default {
  url: `${import.meta.env.BASE_URL}music-aac.txt`,
  encoding: "base64" as "binary" | "base64",
};
