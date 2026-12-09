import { test } from "node:test";
import assert from "node:assert/strict";
import { plants } from "../src/data.ts";
import { bestMatch, phoneticKey, similarity, verdictOf } from "../src/speech.ts";
import { judgeSpeech } from "../src/names.ts";

const P = (b: string) => plants.find((x) => x.b === b)!;

test("phoneticKey gleicht typische Erkennungsvarianten an", () => {
  assert.equal(phoneticKey("Acer"), phoneticKey("Aza"));
  assert.equal(phoneticKey("Phlox"), phoneticKey("Flox"));
  assert.equal(phoneticKey("Rhododendron"), phoneticKey("Rododendron"));
  assert.equal(phoneticKey("Buxus"), phoneticKey("Bucksus"));
  assert.equal(phoneticKey("Fächer-Ahorn"), phoneticKey("Fecher Ahorn"));
  assert.equal(phoneticKey("Berberis thunbergii 'Atropurpurea'"), phoneticKey("Berberis thunbergii"));
  assert.equal(phoneticKey("Delphinium in Sorten"), phoneticKey("Delphinium"));
  assert.equal(phoneticKey("Forsythia x intermedia"), phoneticKey("Forsythia intermedia"));
  assert.equal(phoneticKey(""), "");
  assert.equal(phoneticKey("123"), "");
});

test("similarity: 1 bei gleichem Klang, 0 bei leer", () => {
  assert.equal(similarity("Acer campestre", "Acer campestre"), 1);
  assert.equal(similarity("aza kampestre", "Acer campestre"), 1);
  assert.equal(similarity("", "Acer"), 0);
  assert.equal(similarity("Acer", ""), 0);
  assert.equal(similarity("", ""), 0);
  assert.ok(similarity("Acer platanoides", "Acer campestre") < 0.6);
});

test("verdictOf Grenzen", () => {
  assert.equal(verdictOf(1), "hit");
  assert.equal(verdictOf(0.85), "hit");
  assert.equal(verdictOf(0.849), "close");
  assert.equal(verdictOf(0.6), "close");
  assert.equal(verdictOf(0.59), "miss");
  assert.equal(verdictOf(0), "miss");
});

test("bestMatch: leere Eingaben stürzen nicht ab", () => {
  assert.deepEqual(bestMatch([], ["Acer"]), { score: 0, heard: "", target: "Acer" });
  assert.deepEqual(bestMatch(["Acer"], []), { score: 0, heard: "Acer", target: "" });
  assert.equal(bestMatch(["", "   "], ["Acer"]).score, 0);
});

test("bestMatch findet den Namen auch in längeren Sätzen", () => {
  const r = bestMatch(["äh das ist Acer campestre glaube ich"], ["Acer campestre"]);
  assert.equal(r.score, 1);
  assert.equal(r.target, "Acer campestre");
});

test("judgeSpeech: richtig, Gattung allein, deutscher Name, falsch", () => {
  const p = P("Acer campestre");
  assert.equal(judgeSpeech(["Acer campestre"], p).verdict, "hit");
  assert.equal(judgeSpeech(["Aza kampestre"], p).verdict, "hit");
  const genus = judgeSpeech(["Acer"], p);
  assert.equal(genus.verdict, "close");
  assert.match(genus.note, /Gattung/);
  const de = judgeSpeech(["Feld-Ahorn"], p);
  assert.equal(de.verdict, "hit");
  assert.match(de.note, /botanisch: Acer campestre/);
  assert.equal(judgeSpeech(["Tilia cordata"], p).verdict, "miss");
  assert.equal(judgeSpeech([], p).verdict, "miss");
});

test("judgeSpeech: Hybriden und Sorten ohne Zusatz gesprochen", () => {
  assert.equal(judgeSpeech(["Forsythia intermedia"], P("Forsythia x intermedia")).verdict, "hit");
  assert.equal(judgeSpeech(["Fagus sylvatica"], P("Fagus sylvatica 'Atropunicea'")).verdict, "hit");
});

test("judgeSpeech: jeder botanische Name wird erkannt, wenn er korrekt gesprochen wird", () => {
  for (const p of plants) assert.equal(judgeSpeech([p.b], p).verdict, "hit", p.b);
});
