import { createRoot } from "react-dom/client";
import { initSeasons } from "./features";
import { loadStaticImages, loadUploadedImages } from "./images";
import { App } from "./app/App";

initSeasons();
const count = loadStaticImages();

createRoot(document.getElementById("root")!).render(
  <App initialMsg={count ? `${count} Referenzbild(er) aus dem Ordner "pflanzen-bilder" geladen.` : ""} />
);
// hochgeladene Bilder aus dem Browser-Speicher kommen danach dazu
loadUploadedImages();

// Service Worker nur in der veröffentlichten Version (macht die App installierbar)
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").catch(() => {});
}
