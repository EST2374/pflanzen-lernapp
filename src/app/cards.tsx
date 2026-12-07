import { useCallback, useEffect, useRef, useState } from "react";
import { normalizeKey, Plant } from "../data";
import { imagesForExam, pickImages } from "../features";
import { useApp } from "./context";
import { Merkmal, Pics, Select, Tools, Verdict, Verwendung } from "./common";
import { displayName, distractorsFor, mix, rnd } from "../util";

export type Direction = "img" | "d2b" | "b2d";
type AnswerMode = "mc" | "tx";

/** Wert, der im Browser gespeichert bleibt. */
export function usePersistent<T extends string>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => (localStorage.getItem(key) as T) || initial);
  const set = (x: T) => {
    localStorage.setItem(key, x);
    setV(x);
  };
  return [v, set] as const;
}

const DIRS: [Direction, string][] = [
  ["img", "Bild → Botanisch"],
  ["d2b", "Deutsch → Botanisch"],
  ["b2d", "Botanisch → Deutsch"],
];

interface Card {
  p: Plant;
  pics: string[];
  opts: Plant[];
}

/** Zieht Karten aus dem Pool – nie zweimal dieselbe Pflanze hintereinander, 1–5 wechselnde Bilder. */
function useDeck(dir: Direction) {
  const { pool, exam } = useApp();
  const last = useRef<Plant | null>(null);
  const draw = useCallback((): Card | null => {
    let list = pool;
    if (dir === "img") {
      const w = list.filter((p) => p.images.length);
      if (w.length) list = w;
    }
    if (!list.length) return null;
    const rest = list.filter((p) => p !== last.current);
    const p = rnd(rest.length ? rest : list);
    last.current = p;
    return { p, pics: pickImages(p, imagesForExam(p, exam)), opts: mix([p, ...distractorsFor(p, 3)]) };
  }, [pool, exam, dir]);
  const [card, setCard] = useState<Card | null>(draw);
  return { card, next: () => setCard(draw()) };
}

const effective = (dir: Direction, p: Plant): Direction => (dir === "img" && !p.images.length ? "d2b" : dir);

function Prompt({ c, d }: { c: Card; d: Direction }) {
  if (d === "img") return <Pics urls={c.pics} alt={c.p.d} />;
  if (d === "b2d") return <div className="lat">{c.p.b}</div>;
  return <div className="deu">{displayName(c.p)}</div>;
}

const Empty = () => <p>Keine Pflanzen im Filter. Wähle eine andere Gruppe oder entferne „nur Pflanzen mit Bild“.</p>;

/* ───────── Karteikarten ───────── */

export function Flashcards() {
  const { countDone } = useApp();
  const [dir, setDir] = usePersistent<Direction>("pl-dir", "img");
  const { card, next } = useDeck(dir);
  const [back, setBack] = useState(false);
  const [hint, setHint] = useState(false);

  const go = () => {
    countDone();
    setBack(false);
    setHint(false);
    next();
  };

  return (
    <>
      <Tools>
        <Select label="Richtung" value={dir} onChange={setDir} options={DIRS} />
      </Tools>
      {!card ? (
        <Empty />
      ) : (
        <>
          <div className="card">
            {back ? (
              <>
                <Pics urls={card.pics} alt={card.p.d} />
                <div className="lat">{card.p.b}</div>
                <div className="deu">{displayName(card.p)}</div>
                <Merkmal p={card.p} />
                <Verwendung p={card.p} />
              </>
            ) : (
              <>
                <Prompt c={card} d={effective(dir, card.p)} />
                <p className="mut">Wie heißt die Pflanze?</p>
                {hint && <Merkmal p={card.p} />}
              </>
            )}
          </div>
          <div className="bar">
            {back ? (
              <button className="pri" onClick={go} autoFocus>
                Nächste Karte
              </button>
            ) : (
              <>
                <button className="pri" onClick={() => setBack(true)} autoFocus>
                  Aufdecken
                </button>
                <button onClick={() => setHint(!hint)}>Merkmal als Tipp</button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

/* ───────── Quiz: Namen raten ───────── */

export function NameQuiz({ typeSelect }: { typeSelect: React.ReactNode }) {
  const { countDone } = useApp();
  const [dir, setDir] = usePersistent<Direction>("pl-dir", "img");
  const [mode, setMode] = usePersistent<AnswerMode>("pl-mode", "mc");
  const { card, next } = useDeck(dir);
  const [ans, setAns] = useState<boolean | null>(null);
  const [hint, setHint] = useState(false);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ans === null) input.current?.focus();
  }, [card, ans, mode]);

  const go = () => {
    countDone();
    setAns(null);
    setHint(false);
    setText("");
    next();
  };

  if (!card)
    return (
      <>
        <Tools>{typeSelect}</Tools>
        <Empty />
      </>
    );
  const c = card.p;
  const d = effective(dir, c);
  const label = (o: Plant) => (d === "b2d" ? displayName(o) : <i>{o.b}</i>);

  const check = () => {
    const v = normalizeKey(text);
    const short = normalizeKey(c.b.split(" ").slice(0, 2).join(" "));
    setAns(!!v && (d === "b2d" ? c.al.some((x) => normalizeKey(x) === v) : v === normalizeKey(c.b) || v === short));
  };

  return (
    <>
      <Tools>
        {typeSelect}
        <Select label="Richtung" value={dir} onChange={setDir} options={DIRS} />
        <Select
          label="Antwortart"
          value={mode}
          onChange={setMode}
          options={[
            ["mc", "Auswahl"],
            ["tx", "Eintippen"],
          ]}
        />
      </Tools>
      <div className="card">
        <Prompt c={card} d={d} />
        <p className="mut">{d === "b2d" ? "Deutscher Name?" : "Botanischer Name?"}</p>
        {(hint || ans !== null) && <Merkmal p={c} />}
        {ans !== null && <Verwendung p={c} />}
      </div>
      {mode === "mc" ? (
        <div className="opts">
          {card.opts.map((o) => (
            <button
              key={o.b}
              className={ans === null ? "" : o === c ? "ok" : "bad"}
              disabled={ans !== null}
              onClick={() => setAns(o === c)}
            >
              {label(o)}
            </button>
          ))}
        </div>
      ) : (
        <form
          className="bar"
          onSubmit={(e) => {
            e.preventDefault();
            if (ans === null) check();
          }}
        >
          <input
            ref={input}
            type="text"
            autoComplete="off"
            aria-label="Antwort"
            value={text}
            disabled={ans !== null}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="pri" type="submit" disabled={ans !== null}>
            Prüfen
          </button>
        </form>
      )}
      {ans === null ? (
        <button onClick={() => setHint(!hint)}>Merkmal als Tipp</button>
      ) : (
        <>
          <Verdict ok={ans}>
            {displayName(c)}: <i>{c.b}</i>
          </Verdict>
          <button className="pri" onClick={go} autoFocus>
            Weiter
          </button>
        </>
      )}
    </>
  );
}
