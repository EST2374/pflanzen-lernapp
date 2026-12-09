import { plants, Plant, PlantImage, Season } from "./data";

/* ───────────────────────── Prüfungsmodus (Winter / Sommer) ───────────────────────── */

export type ExamMode = "alle" | Season;

export const EXAM_LABEL: Record<ExamMode, string> = {
  alle: "Alle Pflanzen",
  winter: "Winterprüfung",
  sommer: "Sommerprüfung",
};

export const EXAM_ICON: Record<ExamMode, string> = { alle: "🌿", winter: "❄️", sommer: "☀️" };

/** Merkmale, die im Winter sichtbar sind (Knospen, Rinde, Habitus, immergrünes Laub, Winterblüte). */
export const WINTER_HINTS =
  /immergrün|wintergrün|halbimmergrün|winter|dezember|januar|februar|märz|rinde|knospe|zweig|trieb|dorn|stachel|kork|mark|nadel|zapfen|habitus|wuchs|stamm|kätzchen|haftwurzel|ranke/i;
/** Merkmale, die im Sommer sichtbar sind (Blätter, Blüten, Früchte). */
export const SUMMER_HINTS = /blatt|blätter|blüte|blüh|frucht|früchte|beere|herbst|laub|lappen|gefiedert|dolde|rispe|hülse/i;

/**
 * Manuelle Zuordnung (botanischer Name → Prüfungen). Hat Vorrang vor der automatischen Ableitung.
 * Beispiel: "Hamamelis mollis": ["winter", "sommer"]
 */
export const SEASON_OVERRIDE: Record<string, Season[]> = {};

const WINTER_GROUPS = new Set(["Laubgehölze", "Nadelgehölze", "Obstgehölze"]);

/**
 * Leitet ab, in welcher Prüfung eine Pflanze vorkommt:
 * - Winterprüfung: Gehölze (Bestimmung über Knospen, Rinde, Habitus) sowie immergrüne/wintergrüne Pflanzen.
 * - Sommerprüfung: alle Pflanzen, die Laub, Blüten oder Früchte tragen (alles außer reinen Nadelgehölzen,
 *   wobei sommergrüne Nadelgehölze wie Ginkgo/Lärche dazugehören).
 */
export function deriveSeasons(p: Plant): Season[] {
  if (SEASON_OVERRIDE[p.b]) return SEASON_OVERRIDE[p.b];
  const s = new Set<Season>();
  const evergreen = /immergrün|wintergrün/i.test(p.mk);
  if (WINTER_GROUPS.has(p.c) || evergreen || /winter/i.test(p.mk)) s.add("winter");
  if (p.c !== "Nadelgehölze" || /sommergrün/i.test(p.mk)) s.add("sommer");
  return [...s];
}

export function initSeasons(): void {
  for (const p of plants) p.seasons = deriveSeasons(p);
}

const IMG_WINTER = /winter|knospe|rinde|borke|zweig|kahl|schnee|habitus-winter/i;
const IMG_SUMMER = /sommer|bluete|blüte|blatt|frucht|beere|laub/i;

/** Saison eines Bildes aus dem Dateinamen bestimmen. */
export function seasonFromFilename(name: string): Season | undefined {
  // nur den Teil nach "--" prüfen, damit Pflanzennamen wie "Winter-Linde" nicht stören
  name = name.includes("--") ? name.split("--").slice(1).join("--") : "";
  const w = IMG_WINTER.test(name);
  const s = IMG_SUMMER.test(name);
  return w && !s ? "winter" : s && !w ? "sommer" : undefined;
}

export const plantInExam = (p: Plant, ex: ExamMode): boolean => ex === "alle" || p.seasons.includes(ex);

/** Bilder passend zum Prüfungsmodus: Bilder der Gegensaison werden ausgeblendet, sofern Alternativen da sind. */
export function imagesForExam(p: Plant, ex: ExamMode): PlantImage[] {
  if (ex === "alle") return p.images;
  const fit = p.images.filter((i) => i.season !== (ex === "winter" ? "sommer" : "winter"));
  return fit.length ? fit : p.images;
}

/** Hebt im Merkmalstext die für die aktive Prüfung relevanten Teile hervor. */
export function seasonalMerkmal(mk: string, ex: ExamMode): string {
  if (ex === "alle" || !mk) return mk;
  const rx = ex === "winter" ? WINTER_HINTS : SUMMER_HINTS;
  return mk
    .split(/,\s*/)
    .map((part) => (rx.test(part) ? `<mark>${part}</mark>` : part))
    .join(", ");
}

const EX_KEY = "pl-exam";
export function loadExam(): ExamMode {
  try {
    const v = localStorage.getItem(EX_KEY);
    if (v === "winter" || v === "sommer" || v === "alle") return v;
  } catch {}
  return "alle";
}
export function saveExam(ex: ExamMode): void {
  try {
    localStorage.setItem(EX_KEY, ex);
  } catch {}
}

/* ───────────────────────── Variable Bildanzahl (1–5) ───────────────────────── */

const lastShown = new Map<Plant, { key: string; n: number }>();

const shuffle = <T>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Wählt 1–5 Bilder einer Pflanze. Die Anzahl wird zufällig bestimmt (und möglichst anders als beim letzten Mal),
 * aber nie mehr als vorhanden. Exakt dieselbe Auswahl wie zuvor wird vermieden, solange Alternativen existieren.
 */
export function pickImages(p: Plant, pool: PlantImage[]): string[] {
  const urls = pool.map((i) => i.url);
  if (!urls.length) return [];
  const prev = lastShown.get(p);
  const max = Math.min(5, urls.length);

  let counts = Array.from({ length: max }, (_, i) => i + 1);
  if (prev && counts.length > 1) counts = counts.filter((c) => c !== prev.n);
  const n = Math.min(counts[(Math.random() * counts.length) | 0], urls.length);

  let chosen = shuffle(urls).slice(0, n);
  // Gleiche Auswahl wie zuvor vermeiden (nur möglich, wenn es überhaupt eine andere Kombination gibt).
  if (prev && n < urls.length) {
    for (let t = 0; t < 12 && [...chosen].sort().join("|") === prev.key; t++) {
      chosen = shuffle(urls).slice(0, n);
    }
  }
  lastShown.set(p, { key: [...chosen].sort().join("|"), n });
  return chosen;
}
