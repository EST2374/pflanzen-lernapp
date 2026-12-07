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

export interface Filter {
  groups: Set<string>;
  onlyImg: boolean;
  exam: ExamMode;
}

export const inGroup = (p: Plant, groups: Set<string>) => !groups.size || groups.has(p.c);

/** Alle Pflanzen, die zu den aktuellen Filtern passen. */
export const poolOf = (f: Filter): Plant[] =>
  plants.filter((p) => inGroup(p, f.groups) && plantInExam(p, f.exam) && (!f.onlyImg || p.images.length > 0));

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

/** Ablenker aus derselben Gruppe. */
export const distractorsFor = (p: Plant, n: number): Plant[] =>
  mix(plants.filter((q) => q !== p && q.c === p.c)).slice(0, n);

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
