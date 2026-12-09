import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeKey, plants, tokenizeWords } from "../src/data.ts";

/* Datenintegrität: M/V sind positionsgleich zu D – ein vergessenes "|" verschiebt sonst alle folgenden Merkmale. */

const dups = (key: (p: (typeof plants)[number]) => string) => {
  const seen = new Map<string, string[]>();
  for (const p of plants) seen.set(key(p), [...(seen.get(key(p)) || []), p.b]);
  return [...seen].filter(([, v]) => v.length > 1);
};

test("Pflanzenliste ist nicht leer und vollständig befüllt", () => {
  assert.ok(plants.length >= 150, `nur ${plants.length} Pflanzen`);
  for (const p of plants) {
    assert.ok(p.b && p.d, `Name fehlt: ${JSON.stringify(p.b)}`);
    assert.ok(p.mk, `Merkmale fehlen: ${p.b} (Anzahl in M stimmt nicht mit D überein?)`);
    assert.ok(p.vw, `Verwendung fehlt: ${p.b} (Anzahl in V stimmt nicht mit D überein?)`);
    assert.equal(p.al[0], p.d, `al[0] muss der deutsche Hauptname sein: ${p.b}`);
    assert.ok(!p.b.includes("=") && !p.d.includes("="), `"=" im Namen: ${p.b}`);
  }
});

test("keine doppelten Namen (botanisch, deutsch, Schlüssel)", () => {
  assert.deepEqual(dups((p) => p.b), []);
  assert.deepEqual(dups((p) => p.k), []);
  assert.deepEqual(dups((p) => p.kd), []);
});

test("kein deutscher Name/Alternativname gehört zu zwei Pflanzen", () => {
  const owner = new Map<string, string>();
  for (const p of plants)
    for (const a of p.al) {
      const k = normalizeKey(a);
      const o = owner.get(k);
      assert.ok(!o || o === p.b, `"${a}" bei ${o} und ${p.b}`);
      owner.set(k, p.b);
    }
});

test("Namen ohne überflüssige Leerzeichen", () => {
  for (const p of plants)
    for (const n of [p.b, ...p.al]) assert.equal(n, n.trim().replace(/\s+/g, " "), `Leerzeichen in "${n}"`);
});

test("Merkmale/Verwendung ohne Trennzeichen-Reste", () => {
  for (const p of plants) {
    assert.ok(!/[|;]/.test(p.mk + p.vw), `Trennzeichen in Texten von ${p.b}`);
  }
});

test("normalizeKey: Umlaute, Groß/klein, Sonderzeichen", () => {
  assert.equal(normalizeKey("Fächer-Ahorn"), normalizeKey("Faecher Ahorn"));
  assert.equal(normalizeKey("Fächer-Ahorn"), "faecherahorn");
  assert.equal(normalizeKey("Große Brennnessel"), normalizeKey("grosse brennnessel"));
  assert.equal(normalizeKey("Berberis thunbergii 'Atropurpurea'"), "berberisthunbergiiatropurpurea");
  assert.equal(normalizeKey("  "), "");
  assert.equal(normalizeKey("123 ?!"), "");
});

test("tokenizeWords ignoriert Zusätze wie x, subsp., in Sorten", () => {
  assert.deepEqual(tokenizeWords("Forsythia x intermedia"), ["forsythia", "intermedia"]);
  assert.deepEqual(tokenizeWords("Delphinium in Sorten"), ["delphinium"]);
  assert.deepEqual(tokenizeWords("Pinus nigra subsp. nigra"), ["pinus", "nigra", "nigra"]);
  assert.deepEqual(tokenizeWords("Gewöhnliche Hasel"), ["gewoehnliche", "hasel"]);
  assert.deepEqual(tokenizeWords(""), []);
});

test("Z-Markierung (Zwischenprüfung) laut sächsischer Liste", () => {
  assert.equal(plants.filter((p) => p.z).length, 152);
  const P = (b: string) => plants.find((p) => p.b === b)!;
  assert.equal(P("Acer campestre").z, true);
  assert.equal(P("Aesculus x carnea").z, false);
  assert.equal(P("Tulipa sylvestris").c, "Geschützte Arten");
});
