import { test } from "node:test";
import assert from "node:assert/strict";
import { plants } from "../src/data.ts";
import { checkTyped, cleanPart, genusOf, parseBotanicalParts, shortBot } from "../src/names.ts";

const P = (b: string) => {
  const p = plants.find((x) => x.b === b);
  assert.ok(p, `Pflanze fehlt in der Liste: ${b}`);
  return p;
};

test("shortBot entfernt Sorte, Zusätze und Hybrid-x", () => {
  assert.equal(shortBot(P("Acer tataricum subsp. ginnala")), "Acer tataricum");
  assert.equal(shortBot(P("Forsythia x intermedia")), "Forsythia intermedia");
  assert.equal(shortBot(P("Delphinium in Sorten")), "Delphinium");
  assert.equal(shortBot(P("Taraxacum sect. Ruderalia")), "Taraxacum");
  assert.equal(shortBot(P("Fagus sylvatica 'Atropunicea'")), "Fagus sylvatica");
  assert.equal(shortBot(P("Chamaecyparis obtusa 'Nana Gracilis'")), "Chamaecyparis obtusa");
  assert.equal(genusOf(P("Acer campestre")), "Acer");
});

test("shortBot liefert für jede Pflanze einen sauberen Namen", () => {
  for (const p of plants) {
    const s = shortBot(p);
    assert.ok(s.length > 2, p.b);
    assert.ok(!/['"]|\s{2}|\bx\b|subsp|var\.|sect\.|Sorten/.test(s), `${p.b} → "${s}"`);
  }
});

test("Eintippen botanisch: voller Name immer richtig, egal wie geschrieben", () => {
  for (const p of plants) {
    assert.ok(checkTyped(p, p.b, false), p.b);
    assert.ok(checkTyped(p, `  ${p.b.toUpperCase()}  `, false), p.b);
    assert.ok(checkTyped(p, p.b.replace(/\s+/g, "-"), false), p.b);
  }
});

test("Eintippen botanisch: Hybriden ohne x und mit ×", () => {
  const f = P("Forsythia x intermedia");
  assert.ok(checkTyped(f, "Forsythia intermedia", false));
  assert.ok(checkTyped(f, "Forsythia × intermedia", false));
  assert.ok(!checkTyped(f, "Forsythia x", false), "nur Gattung + x darf nicht reichen");
  assert.ok(!checkTyped(f, "Forsythia", false));
});

test("Eintippen botanisch: „in Sorten“, sect., subsp., var.", () => {
  assert.ok(checkTyped(P("Delphinium in Sorten"), "Delphinium", false));
  assert.ok(!checkTyped(P("Delphinium in Sorten"), "Delphinium in", false));
  assert.ok(checkTyped(P("Taraxacum sect. Ruderalia"), "Taraxacum", false));
  assert.ok(!checkTyped(P("Taraxacum sect. Ruderalia"), "Taraxacum sect.", false));
  assert.ok(checkTyped(P("Pinus nigra subsp. nigra"), "Pinus nigra", false));
  assert.ok(checkTyped(P("Euonymus fortunei var. radicans"), "Euonymus fortunei", false));
});

test("Eintippen botanisch: Kurzform zählt nicht, wenn sie eine andere Pflanze ist", () => {
  const rot = P("Berberis thunbergii 'Atropurpurea'");
  assert.ok(checkTyped(rot, "Berberis thunbergii Atropurpurea", false));
  assert.ok(!checkTyped(rot, "Berberis thunbergii", false), "das ist die grüne Hecken-Berberitze");
  assert.ok(checkTyped(P("Berberis thunbergii"), "Berberis thunbergii", false));
  assert.ok(!checkTyped(P("Berberis thunbergii"), "Berberis thunbergii 'Atropurpurea'", false));
});

test("Eintippen botanisch: falsche und leere Antworten", () => {
  const p = P("Acer campestre");
  assert.ok(!checkTyped(p, "", false));
  assert.ok(!checkTyped(p, "   ", false));
  assert.ok(!checkTyped(p, "'", false));
  assert.ok(!checkTyped(p, "Acer", false));
  assert.ok(!checkTyped(p, "Acer platanoides", false));
  assert.ok(!checkTyped(p, "Feld-Ahorn", false), "deutscher Name ist bei botanischer Frage falsch");
});

test("Eintippen deutsch: Haupt- und Alternativnamen, Umlaut-Umschreibung", () => {
  const p = P("Acer palmatum");
  assert.ok(checkTyped(p, "Fächer-Ahorn", true));
  assert.ok(checkTyped(p, "faecher ahorn", true));
  assert.ok(checkTyped(p, "FÄCHERAHORN", true));
  assert.ok(!checkTyped(p, "Ahorn", true));
  assert.ok(!checkTyped(p, "Acer palmatum", true));
  assert.ok(checkTyped(P("Ginkgo biloba"), "Mädchenhaarbaum", true));
  assert.ok(checkTyped(P("Ginkgo biloba"), "Fächertanne", true));
  assert.ok(checkTyped(P("Urtica dioica"), "Grosse Brennnessel", true));
  for (const q of plants) for (const a of q.al) assert.ok(checkTyped(q, a, true), `${q.b}: ${a}`);
});

test("parseBotanicalParts zerlegt alle Namen so, dass sie wieder zusammenpassen", () => {
  for (const p of plants) {
    const r = parseBotanicalParts(p.b);
    assert.ok(r.g && /^[A-Z][a-z]+$/.test(r.g), `Gattung bei ${p.b}: ${r.g}`);
    const rebuilt = [r.g, r.a, r.ex?.join(" "), r.so && `'${r.so}'`].filter(Boolean).join(" ");
    assert.equal(rebuilt, p.b.replace(/ in Sorten$/, ""), p.b);
  }
});

test("parseBotanicalParts Einzelfälle", () => {
  assert.deepEqual(parseBotanicalParts("Acer campestre"), { g: "Acer", a: "campestre", ex: null, so: "" });
  assert.deepEqual(parseBotanicalParts("Chaenomeles x superba"), { g: "Chaenomeles", a: "x superba", ex: null, so: "" });
  assert.deepEqual(parseBotanicalParts("Hosta in Sorten"), { g: "Hosta", a: "", ex: null, so: "" });
  assert.deepEqual(parseBotanicalParts("Taraxacum sect. Ruderalia"), { g: "Taraxacum", a: "", ex: ["sect.", "Ruderalia"], so: "" });
  assert.deepEqual(parseBotanicalParts("Chamaecyparis obtusa 'Nana Gracilis'"), {
    g: "Chamaecyparis",
    a: "obtusa",
    ex: null,
    so: "Nana Gracilis",
  });
  assert.deepEqual(parseBotanicalParts("Pinus nigra subsp. nigra"), { g: "Pinus", a: "nigra", ex: ["subsp.", "nigra"], so: "" });
});

test("cleanPart: Eingaben im Namensteil-Quiz vereinheitlichen", () => {
  assert.equal(cleanPart("x superba"), "superba");
  assert.equal(cleanPart("× superba"), "superba");
  assert.equal(cleanPart(" X  Superba "), "superba");
  assert.equal(cleanPart("subsp. ginnala"), "ginnala");
  assert.equal(cleanPart("ssp ginnala"), "ginnala");
  assert.equal(cleanPart("var.radicans"), "radicans");
  assert.equal(cleanPart("'Nana   Gracilis'"), "nana gracilis");
  assert.equal(cleanPart("„Atropurpurea“"), "atropurpurea");
  assert.equal(cleanPart(""), "");
  // "x" mitten im Wort bleibt
  assert.equal(cleanPart("xanthocarpa"), "xanthocarpa");
});
