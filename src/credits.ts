/** Bildnachweise aus public/pflanzen-bilder/wiki/QUELLEN.txt (ohne Vite-Importe, damit auch vite.config.ts es nutzen kann). */
export type Credit = { a: string; l: string; q: string };

/**
 * Liest QUELLEN.txt und behält nur Bilder, deren Lizenz eine Namensnennung verlangt (CC BY …).
 * Gemeinfreie Bilder (CC0, Public Domain) und eigene Fotos brauchen keinen Nachweis in der App.
 */
export function parseCredits(text: string): Record<string, Credit> {
  const out: Record<string, Credit> = {};
  const re = /^(\S+\.(?:jpe?g|png|webp))\n {2}Quelle: (.*)\n {2}Urheber: (.*)\n {2}Lizenz: (.*)$/gim;
  for (const [, f, q, a, l] of text.replace(/\r/g, "").matchAll(re))
    if (/^CC BY/i.test(l.trim())) out[f] = { a: a.trim(), l: l.trim(), q: q.trim() };
  return out;
}

/** Nachweis zu einer Bild-URL (oder undefined, z. B. bei CC0 oder eigenen Uploads). */
export function creditFor(url: string, map: Record<string, Credit>): Credit | undefined {
  const f = decodeURIComponent(url.split(/[?#]/)[0].split("/").pop() ?? "");
  return Object.prototype.hasOwnProperty.call(map, f) ? map[f] : undefined;
}

/** Link zur Lizenz bei Creative Commons, z. B. „CC BY-SA 4.0“ → …/licenses/by-sa/4.0/ */
export function licenseUrl(l: string): string | undefined {
  const m = /^CC (BY(?:-SA)?) (\d\.\d)/i.exec(l);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : undefined;
}
