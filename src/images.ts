import imageUrls from "virtual:pflanzen-bilder";
import { plants, Plant, normalizeKey, tokenizeWords } from "./data";
import { seasonFromFilename } from "./features";

/* Bildverwaltung: Ordnerbilder zuordnen, hochgeladene Bilder in IndexedDB speichern, verschieben, löschen. */

type Listener = () => void;
const listeners = new Set<Listener>();
/** Benachrichtigt die Oberfläche, dass sich Bilder geändert haben. */
export const onImagesChanged = (fn: Listener) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const changed = () => listeners.forEach((fn) => fn());

const dbPromise: Promise<IDBDatabase | null> = new Promise((resolve) => {
  try {
    const req = indexedDB.open("pl", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("i");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  } catch {
    resolve(null);
  }
});

async function savePlantBlobs(p: Plant): Promise<void> {
  const db = await dbPromise;
  if (!db) return;
  try {
    const blobs = p.images.filter((img) => !img.isStatic && img.blob).map((img) => img.blob!);
    db.transaction("i", "readwrite").objectStore("i").put(blobs, p.b);
  } catch {}
}

export function findPlantByFilename(filename: string): Plant | null {
  const cleanName = filename.replace(/\.[^.]+$/, "");
  const f = tokenizeWords(cleanName);
  const normFile = normalizeKey(cleanName);

  const hasSubsequence = (haystack: string[], needle: string[]): boolean => {
    if (!needle.length) return false;
    let idx = 0;
    for (const token of haystack) {
      if (token === needle[idx] && ++idx === needle.length) return true;
    }
    return false;
  };

  let best: Plant[] = [];
  let bestScore = 0;
  for (const p of plants) {
    let score = 0;
    if (p.k && normFile.includes(p.k)) score = Math.max(score, p.k.length + 10);
    if (p.kd && normFile.includes(p.kd)) score = Math.max(score, p.kd.length + 8);
    for (const w of [p.w, ...p.wgs]) if (w.length && hasSubsequence(f, w)) score = Math.max(score, w.length * 10);
    if (score > 0) {
      if (score > bestScore) {
        bestScore = score;
        best = [p];
      } else if (score === bestScore && !best.includes(p)) best.push(p);
    }
  }
  return best.length === 1 ? best[0] : null;
}

/** Öffentliche URL eines Ordnerbildes; jeder Pfadteil wird kodiert (auch #, ?, %). */
export const staticImageUrl = (path: string, base: string = import.meta.env.BASE_URL): string =>
  base + path.replace(/^\//, "").split("/").map(encodeURIComponent).join("/");

/** Bilder aus public/pflanzen-bilder (inkl. Unterordner) zuordnen. Gibt die Anzahl zurück. */
export function loadStaticImages(): number {
  let count = 0;
  for (const url of imageUrls) {
    const fileName = url.split("/").pop() || "";
    const plant = findPlantByFilename(fileName);
    if (plant) {
      plant.images.push({ url: staticImageUrl(url), isStatic: true, season: seasonFromFilename(fileName) });
      count++;
    }
  }
  return count;
}

/** Hochgeladene Bilder aus IndexedDB laden. */
export async function loadUploadedImages(): Promise<void> {
  const db = await dbPromise;
  if (!db) return;
  await Promise.all(
    plants.map(
      (p) =>
        new Promise<void>((resolve) => {
          try {
            const req = db.transaction("i").objectStore("i").get(p.b);
            req.onsuccess = () => {
              if (Array.isArray(req.result))
                for (const blob of req.result)
                  p.images.push({
                    url: URL.createObjectURL(blob),
                    blob,
                    isStatic: false,
                    season: seasonFromFilename((blob as File).name || ""),
                  });
              resolve();
            };
            req.onerror = () => resolve();
          } catch {
            resolve();
          }
        })
    )
  );
  changed();
}

export function shiftImage(p: Plant, imgIdx: number, delta: number): void {
  const t = imgIdx + delta;
  if (t < 0 || t >= p.images.length) return;
  [p.images[imgIdx], p.images[t]] = [p.images[t], p.images[imgIdx]];
  savePlantBlobs(p);
  changed();
}

/** Bild verschieben – zu einer anderen Pflanze oder an eine andere Position (`at`). */
export function moveImage(src: Plant, imgIdx: number, dst: Plant, at = dst.images.length): void {
  const [moved] = src.images.splice(imgIdx, 1);
  dst.images.splice(Math.min(at, dst.images.length), 0, moved);
  savePlantBlobs(src);
  if (dst !== src) savePlantBlobs(dst);
  changed();
}

/** Löscht ein hochgeladenes Bild. Ordnerbilder lassen sich nicht löschen (gibt false zurück). */
export function deleteImage(p: Plant, imgIdx: number): boolean {
  if (p.images[imgIdx].isStatic) return false;
  p.images.splice(imgIdx, 1);
  savePlantBlobs(p);
  changed();
  return true;
}

/** Hochgeladene Dateien zuordnen (per Dateiname oder fest an `target`). Gibt eine Meldung zurück. */
export function addUploadedFiles(files: File[], target: Plant | null): string {
  const log: string[] = [];
  const unknown: string[] = [];
  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;
    const p = target || findPlantByFilename(file.name);
    if (p) {
      p.images.push({ url: URL.createObjectURL(file), blob: file, isStatic: false, season: seasonFromFilename(file.name) });
      savePlantBlobs(p);
      log.push(`${file.name} → ${p.d}`);
    } else unknown.push(file.name);
  }
  changed();
  return (
    `${log.length} Bild(er) zugeordnet` +
    (log.length ? `: ${log.slice(0, 12).join("; ")}${log.length > 12 ? " …" : ""}` : "") +
    (unknown.length
      ? `. Ohne eindeutige Zuordnung: ${unknown.slice(0, 8).join(", ")} (Dateiname prüfen oder in der Liste per Knopf Bild zuordnen)`
      : "") +
    "."
  );
}
