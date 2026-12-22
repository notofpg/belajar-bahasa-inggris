// Tema awal PWA dibaca sebelum aplikasi tampil, supaya bar status,
// bar navigasi, dan latar pertama langsung menyatu dengan tema yang
// benar-benar dipakai pengguna (terang/gelap), bukan menunggu React
// selesai memuat progres. File eksternal karena CSP melarang skrip inline.
(function () {
  try {
    var raw = localStorage.getItem("belajar-bahasa-inggris-state-v1");
    var state = raw ? JSON.parse(raw) : null;
    var theme = state && (state.theme === "dark" || state.theme === "light")
      ? state.theme
      : "system";
    var dark = theme === "dark"
      || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var warna = dark ? "#131f24" : "#f2f9ec";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.backgroundColor = warna;
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.removeAttribute("media");
      meta.content = warna;
    });
  } catch (e) {
    // Penyimpanan tidak tersedia: meta theme-color bermedia di index.html
    // tetap memberi warna terang/gelap mengikuti sistem.
  }
})();
