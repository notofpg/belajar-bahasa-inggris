// Adaptasi runtime website: di Muse main.tsx memakai QueryClient SDK Space
// dan root khusus Space; di website QueryClient biasa + PWA service worker.
// Komponen App dan seluruh UI adalah file asli Space, tidak diubah tampilannya.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// r95: aplikasi langsung, tanpa shell perantara. Shell r88-r94
// terbukti merusak di HP asli pengguna (tampilan berubah sesudah
// load, ketukan pertama membeku mem-parse chunk, snapshot basi).
// Satu tampilan sejak frame pertama, seperti versi awal.
import { App } from "./App";
import "./theme.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);

// PWA: service worker untuk offline + tangkap prompt install Chrome.
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    // updateViaCache "none": sw.js selalu dicek dari jaringan, tidak
    // dari HTTP cache, supaya rilis baru cepat sampai ke PWA terpasang.
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
      const cekUpdate = () => { reg.update().catch(() => {}); };
      cekUpdate();
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") cekUpdate();
      });
      // PWA yang dibiarkan terbuka lama tetap mengecek rilis baru.
      window.setInterval(cekUpdate, 60 * 60 * 1000);
    }).catch(() => {
      // Offline tidak tersedia (mis. bukan HTTPS) — aplikasi tetap jalan online.
    });
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  (window as unknown as Record<string, unknown>).__eqInstallPrompt = event;
});
