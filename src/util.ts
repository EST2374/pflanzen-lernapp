import { plants, Plant } from "./data";
import { ExamMode, imagesForExam, plantInExam } from "./features";

export const mix = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const rnd = <T,>(arr: T[]): T => arr[(Math.random() * arr.length) | 0];

export const displayName = (p: Plant): string => p.al.join(" / ");

/** Prüfungsliste: alle Pflanzen, nur Zwischenprüfung (Z) oder nur Pflanzen ohne Z (Abschlussprüfung). */
export type ZMode = "alle" | "z" | "nz";
export const Z_MODES: readonly ZMode[] = ["alle", "z", "nz"];
export const Z_LABEL: Record<ZMode, string> = { alle: "Alle", z: "Z", nz: "ohne Z" };

export interface Filter {
  groups: Set<string>;
  onlyImg: boolean;
  exam: ExamMode;
  /** Standard: "alle" */
  z?: ZMode;
}

export const inGroup = (p: Plant, groups: Set<string>) => !groups.size || groups.has(p.c);
export const inZ = (p: Plant, z: ZMode = "alle") => z === "alle" || p.z === (z === "z");

/** Alle Pflanzen, die zu den aktuellen Filtern passen. */
export const poolOf = (f: Filter): Plant[] =>
  plants.filter(
    (p) => inGroup(p, f.groups) && inZ(p, f.z) && plantInExam(p, f.exam) && (!f.onlyImg || p.images.length > 0)
  );

export const withImages = (pool: Plant[]) => pool.filter((p) => p.images.length > 0);

/** Ein zufälliges Bild einer Pflanze passend zur Prüfung. */
export const randomImage = (p: Plant, ex: ExamMode): string => rnd(imagesForExam(p, ex)).url;

/**
 * Bis zu `max` aussagekräftige Bilder einer Pflanze: möglichst unterschiedliche Ansichten
 * (verschiedene Saison-Markierungen bzw. Quellen zuerst).
 */
export function variedImages(p: Plant, ex: ExamMode, max: number): string[] {
  const imgs = mix(imagesForExam(p, ex));
  const groups = new Map<string, string[]>();
  for (const i of imgs) {
    const key = `${i.season ?? "-"}|${i.url.includes("/wiki/") ? "w" : "n"}`;
    groups.set(key, [...(groups.get(key) || []), i.url]);
  }
  const out: string[] = [];
  const lists = [...groups.values()];
  for (let round = 0; out.length < Math.min(max, imgs.length); round++)
    for (const l of lists) if (l[round] && out.length < max) out.push(l[round]);
  return out;
}

/** Ablenker bevorzugt aus derselben Gruppe; kleine Gruppen (z. B. Farne) werden mit anderen Pflanzen aufgefüllt. */
export const distractorsFor = (p: Plant, n: number): Plant[] => {
  const same = mix(plants.filter((q) => q !== p && q.c === p.c));
  if (same.length >= n) return same.slice(0, n);
  return [...same, ...mix(plants.filter((q) => q !== p && q.c !== p.c))].slice(0, n);
};

/** Gespeicherte Auswahl lesen – nur erlaubte Werte, sonst `initial` (auch ohne Zugriff auf localStorage). */
export function loadChoice<T extends string>(key: string, initial: T, allowed?: readonly T[]): T {
  try {
    const v = localStorage.getItem(key) as T | null;
    if (v && (!allowed || allowed.includes(v))) return v;
  } catch {}
  return initial;
}

export function saveChoice(key: string, v: string): void {
  try {
    localStorage.setItem(key, v);
  } catch {}
}

export type KnownStatus = "k" | "n";

/** Lernstand (botanischer Name → k/n) lesen; kaputte oder fremde Daten werden ignoriert. */
export function loadKnown(key = "pl-known"): Record<string, KnownStatus> {
  const out: Record<string, KnownStatus> = {};
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key) || "{}");
    if (raw && typeof raw === "object" && !Array.isArray(raw))
      for (const [k, v] of Object.entries(raw)) if (v === "k" || v === "n") out[k] = v;
  } catch {}
  return out;
}

const lev = (a: string, b: string): number => {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
};
export const levenshtein = lev;

/** Pflanzen alphabetisch nach botanischem Namen (Groß-/Kleinschreibung und Akzente egal), ohne das Original zu ändern. */
export const sortByBotanical = (list: Plant[]): Plant[] =>
  [...list].sort((a, b) => a.b.localeCompare(b.b, "de", { sensitivity: "base", numeric: true }));

/** Bilder im Hintergrund laden und dekodieren, damit sie beim Anzeigen sofort da sind. */
export function preloadImages(urls: string[]): void {
  if (typeof Image === "undefined") return;
  for (const u of urls) {
    const img = new Image();
    img.decoding = "async";
    img.src = u;
    img.decode?.().catch(() => {});
  }
}
