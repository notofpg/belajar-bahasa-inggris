import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA: service worker untuk offline + tangkap prompt install Chrome.
if ("serviceWorker" in navigator) {
  // HP user pernah tertahan versi lama (label "Speaking", HUD lama) karena
  // service worker tidak pernah diminta memeriksa pembaruan. Sekarang: cek
  // update tiap aplikasi dibuka/kembali terlihat, dan muat ulang sekali
  // saat versi baru mengambil alih supaya refresh benar-benar versi baru.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => {
      reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    }).catch(() => {
      // Offline tidak tersedia (mis. bukan HTTPS) — aplikasi tetap jalan online.
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  (window as unknown as Record<string, unknown>).__eqInstallPrompt = event;
});
