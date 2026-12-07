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
