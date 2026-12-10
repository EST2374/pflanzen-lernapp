import { defineConfig, Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCredits } from "./src/credits";

const ROOT = dirname(fileURLToPath(import.meta.url));
const PUBLIC = join(ROOT, "public");

const IMG_DIR = join(PUBLIC, "pflanzen-bilder");
const VIRTUAL = "virtual:pflanzen-bilder";
const RESOLVED = "\0" + VIRTUAL;
const IMG_RE = /\.(jpe?g|png|webp|gif)$/i;

/** Alle Bilddateien unter public/pflanzen-bilder (rekursiv) als URL-Liste. */
function listImages(dir: string): string[] {
  let out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(listImages(full));
    else if (IMG_RE.test(name)) out.push("/" + relative(PUBLIC, full).split(sep).join("/"));
  }
  return out;
}

/**
 * Stellt die Bildliste als ein einziges kleines Modul bereit, statt jedes Bild einzeln zu importieren.
 * Neue oder gelöschte Bilder werden beim nächsten Neuladen der Seite übernommen.
 */
function plantImages(): Plugin {
  return {
    name: "pflanzen-bilder",
    resolveId: (id) => (id === VIRTUAL ? RESOLVED : null),
    load: (id) => (id === RESOLVED ? `export default ${JSON.stringify(listImages(IMG_DIR))};` : null),
    configureServer(server) {
      const reload = (file: string) => {
        if (!file.includes("pflanzen-bilder") || !IMG_RE.test(file)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
      };
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    },
  };
}

const CREDITS = "virtual:bildnachweise";
const QUELLEN = join(IMG_DIR, "wiki", "QUELLEN.txt");

/** Bildnachweise (nur Bilder mit Namensnennungspflicht) als kleines Modul aus QUELLEN.txt. */
function imageCredits(): Plugin {
  return {
    name: "bildnachweise",
    resolveId: (id) => (id === CREDITS ? "\0" + CREDITS : null),
    load(id) {
      if (id !== "\0" + CREDITS) return null;
      this.addWatchFile(QUELLEN);
      return `export default ${JSON.stringify(parseCredits(readFileSync(QUELLEN, "utf8")))};`;
    },
  };
}

// Beim Build für GitHub Pages liegt die App unter https://est2374.github.io/pflanzen-lernapp/
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/pflanzen-lernapp/" : "/",
  plugins: [react(), plantImages(), imageCredits()],
}));
