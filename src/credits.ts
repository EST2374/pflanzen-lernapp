/** Bildnachweise aus public/pflanzen-bilder/wiki/QUELLEN.txt (ohne Vite-Importe, damit auch vite.config.ts es nutzen kann). */
export type Credit = { a: string; l: string; q: string };

/** Urheberangaben von Wikimedia lesbar machen (leer/„Unknown author“ → „unbekannt“, „No machine-readable … X assumed …“ → „X“). */
export function cleanAuthor(a: string): string {
  const s = a.trim().replace(/\s+/g, " ");
  const m = /^No machine-readable author provided\. (.+?) assumed\b/i.exec(s);
  if (m) return m[1];
  if (!s || /^(unknown author\s*)+$/i.test(s)) return "unbekannt";
  return s;
}

/** Liest QUELLEN.txt: Urheber, Lizenz und Quelle für jedes Bild (auch gemeinfreie und eigene Fotos). */
export function parseCredits(text: string): Record<string, Credit> {
  const out: Record<string, Credit> = {};
  const re = /^(\S+\.(?:jpe?g|png|webp))\n {2}Quelle: (.*)\n {2}Urheber: (.*)\n {2}Lizenz: (.*)$/gim;
  for (const [, f, q, a, l] of text.replace(/\r/g, "").matchAll(re)) out[f] = { a: cleanAuthor(a), l: l.trim(), q: q.trim() };
  return out;
}

/** Nachweis zu einer Bild-URL (oder undefined, z. B. bei eigenen Uploads). */
export function creditFor(url: string, map: Record<string, Credit>): Credit | undefined {
  const f = decodeURIComponent(url.split(/[?#]/)[0].split("/").pop() ?? "");
  return Object.prototype.hasOwnProperty.call(map, f) ? map[f] : undefined;
}

/** Link zur Lizenz bei Creative Commons, z. B. „CC BY-SA 4.0“ → …/licenses/by-sa/4.0/, „CC0“ → …/publicdomain/zero/1.0/ */
export function licenseUrl(l: string): string | undefined {
  if (/^CC0\b/i.test(l)) return "https://creativecommons.org/publicdomain/zero/1.0/deed.de";
  // optional mit Länderkürzel portierter Lizenzen, z. B. „CC BY-SA 3.0 de“ → …/by-sa/3.0/de/
  const m = /^CC (BY(?:-SA)?) (\d\.\d)(?: ([a-z]{2}))?\b/i.exec(l);
  const port = m?.[3] ? `${m[3].toLowerCase()}/` : "";
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${port}deed.de` : undefined;
}

/** Anzeigename der Lizenz („Public domain“ → „gemeinfrei“). */
export function licenseLabel(l: string): string {
  return /^public domain$/i.test(l.trim()) ? "gemeinfrei" : l;
}

/** Linktext für die Quelle, z. B. „Wikimedia Commons“ oder „iNaturalist“. */
export function sourceLabel(q: string): string {
  if (/commons\.wikimedia\.org/i.test(q)) return "Wikimedia Commons";
  if (/inaturalist\.org|naturewatch\.org\.nz/i.test(q)) return "iNaturalist";
  return "Quelle";
}
