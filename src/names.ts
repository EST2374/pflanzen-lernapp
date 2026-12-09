import { normalizeKey, Plant, plants } from "./data";
import { bestMatch, similarity, SpeechVerdict, verdictOf } from "./speech";

/* Namenslogik ohne React – von Quiz, Namensteilen und Mikrofon-Übung gemeinsam genutzt (und getestet). */

/** Gattung, z. B. "Acer" */
export const genusOf = (p: Plant): string => p.b.split(/\s+/)[0];

/** Botanischer Name ohne Sorte/Zusätze, z. B. "Acer tataricum", "Chaenomeles superba", "Delphinium" */
export const shortBot = (p: Plant): string =>
  p.b
    .replace(/'[^']*'/g, "")
    .replace(/\s+(subsp\.|var\.|sect\.|in Sorten).*$/, "")
    .replace(/\sx\s/, " ")
    .replace(/\s+/g, " ")
    .trim();

const fullKeys = new Set(plants.map((p) => p.k));

/**
 * Prüft eine eingetippte Antwort. Groß-/Kleinschreibung, Bindestriche, Leerzeichen, Anführungszeichen
 * und Umlaut-Umschreibungen (ae/oe/ue) sind egal.
 * - Deutsch: jeder Name aus `al` zählt.
 * - Botanisch: voller Name, ohne Hybrid-x, oder Kurzform ohne Sorte/Unterart – außer die Kurzform
 *   ist selbst eine andere Pflanze der Liste (z. B. "Berberis thunbergii" bei der Sorte 'Atropurpurea').
 */
export function checkTyped(p: Plant, text: string, german: boolean): boolean {
  const v = normalizeKey(text);
  if (!v) return false;
  if (german) return p.al.some((x) => normalizeKey(x) === v);
  if (v === p.k) return true;
  const short = [p.b.replace(/\sx\s/, " "), shortBot(p)].map(normalizeKey).filter((k) => k !== p.k);
  return short.includes(v) && !fullKeys.has(v);
}

/** Für das Namensteil-Quiz: Eingabe vereinheitlichen. */
export const cleanPart = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[×'’‘"„“”]/g, "")
    .trim()
    .replace(/\b(subsp|ssp|var|sect)(\.\s*|\s+)/g, "")
    .replace(/^x\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

/** Zerlegt einen botanischen Namen in Gattung, Art, Zusatz (subsp./var./sect.) und Sorte. */
export function parseBotanicalParts(b: string) {
  let s = b.replace(/ in Sorten$/, "");
  const so = (s.match(/'([^']+)'/) || [])[1] || "";
  s = s.replace(/\s*'[^']+'/, "");
  const m = s.match(/\s(subsp\.|var\.|sect\.)\s(\S+)/);
  s = s.replace(/\s(subsp\.|var\.|sect\.)\s\S+/, "");
  const w = s.split(" ");
  return { g: w[0], a: w.slice(1).join(" "), ex: m ? ([m[1], m[2]] as [string, string]) : null, so };
}

/** Wertet die erkannten Alternativen für eine Pflanze aus. */
export function judgeSpeech(alts: string[], p: Plant): { heard: string; verdict: SpeechVerdict; note: string } {
  const m = bestMatch(alts, [p.b, shortBot(p), ...p.al]);
  let verdict = verdictOf(m.score);
  let note = "";
  if (verdict !== "hit") {
    const g = bestMatch(alts, [genusOf(p)]);
    if (verdictOf(g.score) === "hit" && alts.some((a) => a.trim().split(/\s+/).length === 1)) {
      verdict = "close";
      note = "Gattung stimmt – jetzt noch die Art dazu.";
    }
  } else if (similarity(m.heard, shortBot(p)) < 0.85 && similarity(m.heard, p.b) < 0.85) {
    note = `Deutscher Name erkannt – botanisch: ${shortBot(p)}.`;
  }
  return { heard: m.heard, verdict, note };
}
