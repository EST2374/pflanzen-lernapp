import { test } from "node:test";
import assert from "node:assert/strict";
import imageUrls from "virtual:pflanzen-bilder";
import { plants } from "../src/data.ts";
import { findPlantByFilename, staticImageUrl } from "../src/images.ts";
import { seasonFromFilename } from "../src/features.ts";

const name = (f: string) => findPlantByFilename(f)?.b ?? null;

test("jedes Bild im Ordner lässt sich genau einer Pflanze zuordnen", () => {
  const missing = (imageUrls as string[]).map((u) => u.split("/").pop()!).filter((f) => !findPlantByFilename(f));
  assert.deepEqual(missing, [], "Dateinamen ohne eindeutige Zuordnung (siehe BILDER.md)");
});

test("Zuordnung per botanischem oder deutschem Namen", () => {
  assert.equal(name("acer-campestre.jpg"), "Acer campestre");
  assert.equal(name("Acer campestre 2.JPG"), "Acer campestre");
  assert.equal(name("feldahorn.jpg"), "Acer campestre");
  assert.equal(name("Feld-Ahorn--winter.webp"), "Acer campestre");
  assert.equal(name("winter-linde--knospe.jpg"), "Tilia cordata");
});

test("Zuordnung mit Umlauten und Umschreibung", () => {
  assert.equal(name("faecher-ahorn.jpg"), "Acer palmatum");
  assert.equal(name("fächer-ahorn.jpg"), "Acer palmatum");
  assert.equal(name("Große Brennnessel.png"), "Urtica dioica");
  assert.equal(name("grosse-brennnessel.png"), "Urtica dioica");
});

test("Sorte gewinnt gegen Art, Art bleibt eindeutig", () => {
  assert.equal(name("berberis-thunbergii-atropurpurea.jpg"), "Berberis thunbergii 'Atropurpurea'");
  assert.equal(name("berberis-thunbergii.jpg"), "Berberis thunbergii");
  assert.equal(name("rote-hecken-berberitze.jpg"), "Berberis thunbergii 'Atropurpurea'");
});

test("mehrdeutige oder unbekannte Dateinamen werden nicht geraten", () => {
  assert.equal(name("eiche.jpg"), null);
  assert.equal(name("ahorn.jpg"), null);
  assert.equal(name("IMG_2024.jpg"), null);
  assert.equal(name(".jpg"), null);
  assert.equal(name(""), null);
});

test("Ordnername im Dateinamen stört nicht", () => {
  for (const p of plants.slice(0, 20)) assert.equal(name(`${p.b}.jpg`), p.b);
});

test("staticImageUrl kodiert jeden Pfadteil", () => {
  assert.equal(staticImageUrl("/pflanzen-bilder/wiki/a b.jpg", "/"), "/pflanzen-bilder/wiki/a%20b.jpg");
  assert.equal(staticImageUrl("/pflanzen-bilder/fächer.jpg", "/x/"), "/x/pflanzen-bilder/f%C3%A4cher.jpg");
  assert.equal(staticImageUrl("/pflanzen-bilder/a#1?.jpg", "/"), "/pflanzen-bilder/a%231%3F.jpg");
  assert.equal(staticImageUrl("/pflanzen-bilder/50%.jpg", "/"), "/pflanzen-bilder/50%25.jpg");
});

test("seasonFromFilename wertet nur den Teil nach -- aus", () => {
  assert.equal(seasonFromFilename("acer-campestre--winter.jpg"), "winter");
  assert.equal(seasonFromFilename("acer-campestre--knospe.jpg"), "winter");
  assert.equal(seasonFromFilename("acer-campestre--rinde-2.jpg"), "winter");
  assert.equal(seasonFromFilename("acer-campestre--sommer.jpg"), "sommer");
  assert.equal(seasonFromFilename("acer-campestre--bluete.jpg"), "sommer");
  assert.equal(seasonFromFilename("acer-campestre--blüte.jpg"), "sommer");
  assert.equal(seasonFromFilename("acer-campestre--frucht-herbst.jpg"), "sommer");
  // beides oder nichts → keine Festlegung
  assert.equal(seasonFromFilename("acer-campestre--knospe-blatt.jpg"), undefined);
  assert.equal(seasonFromFilename("acer-campestre--3.jpg"), undefined);
  assert.equal(seasonFromFilename("acer-campestre.jpg"), undefined);
  // Pflanzenname vor -- zählt nicht
  assert.equal(seasonFromFilename("winter-linde.jpg"), undefined);
  assert.equal(seasonFromFilename("sommerflieder--knospe.jpg"), "winter");
  assert.equal(seasonFromFilename(""), undefined);
});
