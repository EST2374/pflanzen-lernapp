import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import imageUrls from "virtual:pflanzen-bilder";
import credits from "virtual:bildnachweise";
import { creditFor, licenseUrl, parseCredits } from "../src/credits.ts";

const TXT = `Kopf

a--wiki1-840sq.jpg
  Quelle: https://commons.wikimedia.org/wiki/File:A.jpg
  Urheber: Anna
  Lizenz: CC BY-SA 4.0

b--wiki1-840sq.jpg
  Quelle: https://commons.wikimedia.org/wiki/File:B.jpg
  Urheber: Bert
  Lizenz: CC0

c--foto1-840sq.jpg
  Quelle: eigenes Foto
  Urheber: EST2374
  Lizenz: CC0
`;

test("parseCredits behält nur Bilder mit Namensnennungspflicht", () => {
  const m = parseCredits(TXT);
  assert.deepEqual(Object.keys(m), ["a--wiki1-840sq.jpg"]);
  assert.deepEqual(m["a--wiki1-840sq.jpg"], { a: "Anna", l: "CC BY-SA 4.0", q: "https://commons.wikimedia.org/wiki/File:A.jpg" });
  assert.deepEqual(parseCredits(TXT.replace(/\n/g, "\r\n")), m);
});

test("creditFor findet den Nachweis über den Dateinamen", () => {
  const m = parseCredits(TXT);
  assert.equal(creditFor("/pflanzen-lernapp/pflanzen-bilder/wiki/a--wiki1-840sq.jpg", m)?.a, "Anna");
  assert.equal(creditFor("/pflanzen-bilder/wiki/b--wiki1-840sq.jpg", m), undefined);
  assert.equal(creditFor("blob:http://localhost/123", m), undefined);
  assert.equal(creditFor("/x/constructor", m), undefined);
});

test("licenseUrl verlinkt auf Creative Commons", () => {
  assert.equal(licenseUrl("CC BY-SA 4.0"), "https://creativecommons.org/licenses/by-sa/4.0/");
  assert.equal(licenseUrl("CC BY 2.0"), "https://creativecommons.org/licenses/by/2.0/");
  assert.equal(licenseUrl("CC0"), undefined);
});

test("jedes CC-BY-Bild in QUELLEN.txt hat einen Nachweis mit Urheber, und die Datei existiert", () => {
  const txt = readFileSync("public/pflanzen-bilder/wiki/QUELLEN.txt", "utf8");
  const n = (txt.match(/^ {2}Lizenz: CC BY/gm) ?? []).length;
  assert.ok(n > 0);
  assert.equal(Object.keys(credits).length, n);
  const files = new Set((imageUrls as string[]).map((u) => u.split("/").pop()));
  for (const [f, c] of Object.entries(credits)) {
    assert.ok(files.has(f), `Datei fehlt: ${f}`);
    assert.ok(c.a && c.q.startsWith("http") && licenseUrl(c.l), `unvollständig: ${f}`);
  }
});
