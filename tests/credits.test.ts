import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import imageUrls from "virtual:pflanzen-bilder";
import credits from "virtual:bildnachweise";
import { cleanAuthor, creditFor, licenseLabel, licenseUrl, parseCredits, sourceLabel } from "../src/credits.ts";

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

test("parseCredits liest alle Bilder ein, auch gemeinfreie und eigene Fotos", () => {
  const m = parseCredits(TXT);
  assert.deepEqual(Object.keys(m), ["a--wiki1-840sq.jpg", "b--wiki1-840sq.jpg", "c--foto1-840sq.jpg"]);
  assert.deepEqual(m["c--foto1-840sq.jpg"], { a: "EST2374", l: "CC0", q: "eigenes Foto" });
  assert.deepEqual(m["a--wiki1-840sq.jpg"], { a: "Anna", l: "CC BY-SA 4.0", q: "https://commons.wikimedia.org/wiki/File:A.jpg" });
  assert.deepEqual(parseCredits(TXT.replace(/\n/g, "\r\n")), m);
});

test("creditFor findet den Nachweis über den Dateinamen", () => {
  const m = parseCredits(TXT);
  assert.equal(creditFor("/pflanzen-lernapp/pflanzen-bilder/wiki/a--wiki1-840sq.jpg", m)?.a, "Anna");
  assert.equal(creditFor("/pflanzen-bilder/wiki/b--wiki1-840sq.jpg", m)?.l, "CC0");
  assert.equal(creditFor("blob:http://localhost/123", m), undefined);
  assert.equal(creditFor("/x/constructor", m), undefined);
});

test("licenseUrl verlinkt auf Creative Commons", () => {
  assert.equal(licenseUrl("CC BY-SA 4.0"), "https://creativecommons.org/licenses/by-sa/4.0/deed.de");
  assert.equal(licenseUrl("CC BY 2.0"), "https://creativecommons.org/licenses/by/2.0/deed.de");
  assert.equal(licenseUrl("CC BY-SA 3.0 de"), "https://creativecommons.org/licenses/by-sa/3.0/de/deed.de");
  assert.equal(licenseUrl("CC0"), "https://creativecommons.org/publicdomain/zero/1.0/deed.de");
  assert.equal(licenseUrl("Public domain"), undefined);
  assert.equal(licenseLabel("Public domain"), "gemeinfrei");
  assert.equal(licenseLabel("CC BY 4.0"), "CC BY 4.0");
});

test("cleanAuthor und sourceLabel machen Angaben lesbar", () => {
  assert.equal(cleanAuthor("No machine-readable author provided. Rob Hille assumed (based on copyright claims)."), "Rob Hille");
  assert.equal(cleanAuthor("Unknown authorUnknown author"), "unbekannt");
  assert.equal(cleanAuthor("  "), "unbekannt");
  assert.equal(cleanAuthor("AnRo0002"), "AnRo0002");
  assert.equal(sourceLabel("https://commons.wikimedia.org/wiki/File:A.jpg"), "Wikimedia Commons");
  assert.equal(sourceLabel("http://naturewatch.org.nz/observations/1"), "iNaturalist");
  assert.equal(sourceLabel("https://example.org/x"), "Quelle");
});

test("jedes Bild hat einen Nachweis mit Urheber, Lizenz und Quelle – und umgekehrt", () => {
  const files = (imageUrls as string[]).map((u) => decodeURIComponent(u.split("/").pop()!)).filter((f) => !f.endsWith(".txt") && !f.endsWith(".md"));
  assert.ok(files.length > 0);
  for (const f of files) {
    const c = creditFor(f, credits);
    assert.ok(c, `kein Eintrag in QUELLEN.txt: ${f}`);
    assert.ok(c.a && c.l && c.q, `unvollständig: ${f}`);
    assert.ok(c.q.startsWith("http") || c.q === "eigenes Foto", `Quelle unklar: ${f}`);
    assert.ok(/^(CC0|Public domain)$/i.test(c.l) || licenseUrl(c.l), `Lizenz unbekannt: ${f} (${c.l})`);
  }
  const set = new Set(files);
  for (const f of Object.keys(credits)) assert.ok(set.has(f), `Datei fehlt: ${f}`);
});
