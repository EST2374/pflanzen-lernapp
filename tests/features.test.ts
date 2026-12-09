import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { plants, Plant, PlantImage } from "../src/data.ts";
import { deriveSeasons, imagesForExam, initSeasons, loadExam, pickImages, plantInExam, saveExam, seasonalMerkmal } from "../src/features.ts";
import { installStorage } from "./storage.ts";

initSeasons();
const P = (b: string) => plants.find((x) => x.b === b)!;

const fake = (images: PlantImage[]): Plant => ({ ...plants[0], images, seasons: ["winter", "sommer"] });
const img = (url: string, season?: "winter" | "sommer"): PlantImage => ({ url, season, isStatic: true });

test("jede Pflanze kommt in mindestens einer Prüfung vor", () => {
  for (const p of plants) assert.ok(p.seasons.length > 0, p.b);
});

test("Saison-Ableitung: Gehölze im Winter, Laub/Blüte im Sommer", () => {
  assert.deepEqual(P("Acer campestre").seasons.sort(), ["sommer", "winter"]);
  assert.deepEqual(P("Picea abies").seasons, ["winter"], "immergrünes Nadelgehölz nicht im Sommer");
  assert.deepEqual(P("Papaver orientale").seasons, ["sommer"]);
  assert.ok(P("Bergenia cordifolia").seasons.includes("winter"), "immergrüne Staude auch im Winter");
});

test("sommergrüne Nadelgehölze (Lärchen, Ginkgo) auch in der Sommerprüfung", () => {
  for (const b of ["Larix decidua", "Larix kaempferi", "Ginkgo biloba"])
    assert.deepEqual(P(b).seasons.sort(), ["sommer", "winter"], b);
});

test("deriveSeasons ändert die Daten nicht", () => {
  const p = P("Acer campestre");
  const before = JSON.stringify(p.seasons);
  deriveSeasons(p);
  assert.equal(JSON.stringify(p.seasons), before);
});

test("plantInExam", () => {
  assert.ok(plantInExam(P("Picea abies"), "alle"));
  assert.ok(plantInExam(P("Picea abies"), "winter"));
  assert.ok(!plantInExam(P("Picea abies"), "sommer"));
});

test("imagesForExam blendet Gegensaison aus – außer es bleibt nichts übrig", () => {
  const p = fake([img("a", "winter"), img("b", "sommer"), img("c")]);
  assert.deepEqual(imagesForExam(p, "winter").map((i) => i.url), ["a", "c"]);
  assert.deepEqual(imagesForExam(p, "sommer").map((i) => i.url), ["b", "c"]);
  assert.deepEqual(imagesForExam(p, "alle").map((i) => i.url), ["a", "b", "c"]);
  const onlySummer = fake([img("s1", "sommer"), img("s2", "sommer")]);
  assert.deepEqual(imagesForExam(onlySummer, "winter").map((i) => i.url), ["s1", "s2"]);
  assert.deepEqual(imagesForExam(fake([]), "winter"), []);
});

test("pickImages: leer, 1 Bild, nie mehr als 5, keine Dubletten", () => {
  assert.deepEqual(pickImages(fake([]), []), []);
  const one = fake([img("x")]);
  for (let i = 0; i < 5; i++) assert.deepEqual(pickImages(one, one.images), ["x"]);
  const many = fake(Array.from({ length: 9 }, (_, i) => img(`u${i}`)));
  for (let i = 0; i < 200; i++) {
    const r = pickImages(many, many.images);
    assert.ok(r.length >= 1 && r.length <= 5, `Anzahl ${r.length}`);
    assert.equal(new Set(r).size, r.length, "doppeltes Bild");
  }
});

test("pickImages: Anzahl wechselt von Mal zu Mal", () => {
  const p = fake(Array.from({ length: 4 }, (_, i) => img(`u${i}`)));
  let prev = pickImages(p, p.images).length;
  for (let i = 0; i < 100; i++) {
    const n = pickImages(p, p.images).length;
    assert.notEqual(n, prev);
    prev = n;
  }
});

test("pickImages: mit 2 Bildern abwechselnd 1 und 2, nie zweimal dasselbe Einzelbild", () => {
  const p = fake([img("a"), img("b")]);
  let prev = pickImages(p, p.images);
  for (let i = 0; i < 50; i++) {
    const r = pickImages(p, p.images);
    assert.notDeepEqual([...r].sort(), [...prev].sort());
    prev = r;
  }
});

test("seasonalMerkmal markiert passende Teile", () => {
  const mk = "kleine 5-lappige Blätter, Korkleisten an Zweigen";
  assert.equal(seasonalMerkmal(mk, "alle"), mk);
  assert.equal(seasonalMerkmal(mk, "winter"), "kleine 5-lappige Blätter, <mark>Korkleisten an Zweigen</mark>");
  assert.equal(seasonalMerkmal(mk, "sommer"), "<mark>kleine 5-lappige Blätter</mark>, Korkleisten an Zweigen");
  assert.equal(seasonalMerkmal("", "winter"), "");
});

test("seasonalMerkmal: Merkmalstexte enthalten kein HTML", () => {
  for (const p of plants) assert.ok(!/[<>&]/.test(p.mk), p.b);
});

beforeEach(() => installStorage());

test("loadExam/saveExam: nur gültige Werte, Fallback ohne Speicher", () => {
  assert.equal(loadExam(), "alle");
  saveExam("winter");
  assert.equal(loadExam(), "winter");
  localStorage.setItem("pl-exam", "herbst");
  assert.equal(loadExam(), "alle");
  installStorage({ broken: true });
  assert.equal(loadExam(), "alle");
  assert.doesNotThrow(() => saveExam("sommer"));
});
