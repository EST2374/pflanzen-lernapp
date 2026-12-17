import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { plants, Plant, PlantImage } from "../src/data.ts";
import { initSeasons } from "../src/features.ts";
import { distractorsFor, levenshtein, loadChoice, loadKnown, mix, poolOf, preloadImages, rnd, saveChoice, sortByBotanical, variedImages } from "../src/util.ts";
import { installStorage } from "./storage.ts";

initSeasons();
const img = (url: string, season?: "winter" | "sommer"): PlantImage => ({ url, season, isStatic: true });
const fake = (images: PlantImage[]): Plant => ({ ...plants[0], images, seasons: ["winter", "sommer"] });

test("mix behält alle Elemente und verändert das Original nicht", () => {
  const a = [1, 2, 3, 4, 5];
  const m = mix(a);
  assert.deepEqual(a, [1, 2, 3, 4, 5]);
  assert.deepEqual([...m].sort(), a);
  assert.deepEqual(mix([]), []);
  assert.deepEqual(mix([7]), [7]);
});

test("rnd liefert ein Element (bzw. undefined bei leerer Liste)", () => {
  for (let i = 0; i < 50; i++) assert.ok([1, 2, 3].includes(rnd([1, 2, 3])));
  assert.equal(rnd([]), undefined);
});

test("distractorsFor: immer n verschiedene Ablenker, nie die Pflanze selbst", () => {
  for (const p of plants) {
    const d = distractorsFor(p, 3);
    assert.equal(d.length, 3, `${p.b} (${p.c}) hat nur ${d.length} Ablenker`);
    assert.ok(!d.includes(p), p.b);
    assert.equal(new Set(d).size, 3, p.b);
  }
});

test("distractorsFor: bevorzugt dieselbe Gruppe", () => {
  const p = plants.find((x) => x.c === "Laubgehölze")!;
  for (let i = 0; i < 20; i++) assert.ok(distractorsFor(p, 3).every((q) => q.c === p.c));
  const farn = plants.find((x) => x.c === "Farne")!;
  const d = distractorsFor(farn, 5);
  assert.equal(d.filter((q) => q.c === "Farne").length, 3, "die anderen Farne müssen dabei sein");
  assert.equal(new Set(d).size, 5, "kleine Gruppe wird mit anderen Pflanzen aufgefüllt");
  assert.deepEqual(distractorsFor(p, 0), []);
});

test("variedImages: höchstens max, keine Dubletten, verschiedene Saisons zuerst", () => {
  const p = fake([img("w1", "winter"), img("w2", "winter"), img("w3", "winter"), img("s1", "sommer"), img("n1")]);
  for (let i = 0; i < 50; i++) {
    const r = variedImages(p, "alle", 3);
    assert.equal(r.length, 3);
    assert.equal(new Set(r).size, 3);
    assert.ok(r.includes("s1") && r.includes("n1"), `nicht abwechslungsreich: ${r}`);
  }
  assert.deepEqual(variedImages(fake([]), "alle", 3), []);
  assert.deepEqual(variedImages(fake([img("a")]), "alle", 3), ["a"]);
  assert.deepEqual(variedImages(p, "alle", 0), []);
  assert.equal(variedImages(p, "alle", 99).length, 5);
});

test("variedImages respektiert den Prüfungsmodus", () => {
  const p = fake([img("w1", "winter"), img("s1", "sommer"), img("s2", "sommer")]);
  for (let i = 0; i < 20; i++) assert.ok(!variedImages(p, "winter", 3).some((u) => u.startsWith("s")));
});

test("poolOf filtert nach Gruppe, Prüfung und Bild", () => {
  const all = poolOf({ groups: new Set(), onlyImg: false, exam: "alle" });
  assert.equal(all.length, plants.length);
  const nadelSommer = poolOf({ groups: new Set(["Nadelgehölze"]), onlyImg: false, exam: "sommer" });
  assert.deepEqual(nadelSommer.map((p) => p.b).sort(), ["Ginkgo biloba", "Larix decidua", "Larix kaempferi", "Metasequoia glyptostroboides"]);
  assert.deepEqual(poolOf({ groups: new Set(["gibt es nicht"]), onlyImg: false, exam: "alle" }), []);
});

test("levenshtein", () => {
  assert.equal(levenshtein("", ""), 0);
  assert.equal(levenshtein("abc", ""), 3);
  assert.equal(levenshtein("", "abc"), 3);
  assert.equal(levenshtein("campestre", "campestre"), 0);
  assert.equal(levenshtein("campestre", "campstre"), 1);
  assert.equal(levenshtein("kitten", "sitting"), 3);
  assert.equal(levenshtein("ab", "ba"), 2);
});

beforeEach(() => installStorage());

test("loadChoice: nur erlaubte Werte, sonst Standard", () => {
  assert.equal(loadChoice("k", "a", ["a", "b"]), "a");
  saveChoice("k", "b");
  assert.equal(loadChoice("k", "a", ["a", "b"]), "b");
  saveChoice("k", "veraltet");
  assert.equal(loadChoice("k", "a", ["a", "b"]), "a");
  assert.equal(loadChoice("k", "a"), "veraltet");
  saveChoice("k", "");
  assert.equal(loadChoice("k", "a"), "a");
});

test("loadChoice/saveChoice ohne nutzbaren Speicher (privater Modus)", () => {
  installStorage({ broken: true });
  assert.equal(loadChoice("k", "a", ["a", "b"]), "a");
  assert.doesNotThrow(() => saveChoice("k", "b"));
});

test("loadKnown: kaputte oder fremde Daten werden ignoriert", () => {
  assert.deepEqual(loadKnown(), {});
  localStorage.setItem("pl-known", JSON.stringify({ "Acer campestre": "k", "Picea abies": "n" }));
  assert.deepEqual(loadKnown(), { "Acer campestre": "k", "Picea abies": "n" });
  for (const bad of ["{kaputt", "null", "42", '"text"', "[1,2]", "true"]) {
    localStorage.setItem("pl-known", bad);
    assert.deepEqual(loadKnown(), {}, bad);
  }
  localStorage.setItem("pl-known", JSON.stringify({ a: "k", b: "x", c: 1, d: null }));
  assert.deepEqual(loadKnown(), { a: "k" });
  installStorage({ broken: true });
  assert.deepEqual(loadKnown(), {});
});

test("poolOf filtert nach Zwischenprüfung (Z) / ohne Z", () => {
  const f = { groups: new Set<string>(), onlyImg: false, exam: "alle" as const };
  const z = poolOf({ ...f, z: "z" });
  const nz = poolOf({ ...f, z: "nz" });
  assert.ok(z.length > 0 && nz.length > 0);
  assert.ok(z.every((p) => p.z) && nz.every((p) => !p.z));
  assert.equal(z.length + nz.length, plants.length);
  assert.equal(poolOf({ ...f, z: "alle" }).length, plants.length);
});

test("sortByBotanical sortiert alphabetisch und lässt das Original unverändert", () => {
  const sample = mix(plants.slice(0, 30));
  const before = [...sample];
  const sorted = sortByBotanical(sample);
  assert.deepEqual(sample, before);
  assert.equal(sorted.length, sample.length);
  for (let i = 1; i < sorted.length; i++)
    assert.ok(sorted[i - 1].b.localeCompare(sorted[i].b, "de", { sensitivity: "base" }) <= 0, `${sorted[i - 1].b} vor ${sorted[i].b}`);
});

test("preloadImages läuft ohne DOM ohne Fehler", () => {
  preloadImages(["/a.jpg"]);
});
