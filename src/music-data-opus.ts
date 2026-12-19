// Lagu orisinal "Belajar Santai" format Opus (utama, Chrome/Android),
// dikemas sebagai file teks base64 di public/ supaya ikut ter-push ke
// GitHub apa adanya (push snapshot hanya menerima file teks UTF-8).
// Dimuat lazy saat musik pertama kali menyala dan di-decode bertahap
// agar UI tidak macet. Isinya sama persis dengan file audio di Muse.

export default {
  url: `${import.meta.env.BASE_URL}music-opus.txt`,
  encoding: "base64" as "binary" | "base64",
};
