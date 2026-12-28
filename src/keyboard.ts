import { useEffect, useState } from "react";

/**
 * r60 A3: tinggi keyboard yang menutupi layout viewport.
 * Di sebagian HP keyboard mengecilkan visualViewport tetapi tidak
 * mengecilkan layout viewport, jadi kotak ketik/tombol yang menempel
 * di bawah tertutup keyboard. Selisihnya dihitung murni di sini
 * (teruji), lalu dipakai LessonRunner dan kotak ketik tutor.
 *
 * r87 HP lemah: dipisah dari LessonRunner supaya mesin sesi
 * (115 KB) bisa dimuat lazy saat pelajaran dibuka, bukan ikut
 * bundle awal Beranda/Belajar.
 */
export function keyboardInset(
  innerHeight: number,
  viewportHeight: number,
  viewportOffsetTop = 0,
): number {
  if (!Number.isFinite(innerHeight) || !Number.isFinite(viewportHeight)) return 0;
  return Math.max(0, Math.round(innerHeight - viewportHeight - viewportOffsetTop));
}

export function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const update = () => setInset(
      keyboardInset(window.innerHeight, vv.height, vv.offsetTop));
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return inset;
}

/** Gulir kotak ketik ke area yang benar-benar terlihat sesudah keyboard naik.
 *  block "end": kotak ketik menempel di atas keyboard, teks soal dan
 *  gelembung Qori di atasnya tidak tertimpa/terdorong keluar layar
 *  (screenshot HP asli: teks Review tumpang tindih gelembung). */
export function fokusDiAtasKeyboard(el: HTMLElement) {
  window.setTimeout(() => {
    el.scrollIntoView({ block: "end", behavior: "smooth" });
  }, 260);
}
