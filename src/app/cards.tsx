import { useCallback, useEffect, useRef, useState } from "react";
import { Plant } from "../data";
import { checkTyped } from "../names";
import { imagesForExam, pickImages } from "../features";
import { useApp } from "./context";
import { Merkmal, Pics, Select, Tools, Verdict, Verwendung } from "./common";
import {
  displayName,
  distractorsFor,
  KnownStatus,
  loadChoice,
  loadKnown,
  mix,
  preloadImages,
  rnd,
  saveChoice,
  sortByBotanical,
} from "../util";

export type Direction = "img" | "d2b" | "b2d";
type AnswerMode = "mc" | "tx";

/** Wert, der im Browser gespeichert bleibt. */
export function usePersistent<T extends string>(key: string, initial: T, allowed?: readonly T[]) {
  const [v, setV] = useState<T>(() => loadChoice(key, initial, allowed));
  const set = (x: T) => {
    saveChoice(key, x);
    setV(x);
  };
  return [v, set] as const;
}

const DIRS: [Direction, string][] = [
  ["img", "Bild → Botanisch"],
  ["d2b", "Deutsch → Botanisch"],
  ["b2d", "Botanisch → Deutsch"],
];
const DIR_KEYS = DIRS.map(([k]) => k);

interface Card {
  p: Plant;
  pics: string[];
  opts: Plant[];
}

/** Zieht Karten aus dem Pool – nie zweimal dieselbe Pflanze hintereinander, 1–5 wechselnde Bilder. */
function useDeck(dir: Direction, filter?: (p: Plant) => boolean) {
  const { pool: all, exam } = useApp();
  const pool = filter ? all.filter(filter) : all;
  const poolKey = pool.map((p) => p.b).join("|");
  const deckKey = `${poolKey}#${exam}#${dir}`;
  const candidates = (): Plant[] => {
    if (dir !== "img") return pool;
    const w = pool.filter((p) => p.images.length);
    return w.length ? w : pool;
  };
  const draw = useCallback(
    (avoid: Plant | null): Card | null => {
      const list = candidates();
      if (!list.length) return null;
      const rest = list.filter((p) => p !== avoid);
      const p = rnd(rest.length ? rest : list);
      return { p, pics: pickImages(p, imagesForExam(p, exam)), opts: mix([p, ...distractorsFor(p, 3)]) };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [deckKey]
  );
  /** Nächste Karte ist schon gezogen und ihre Bilder werden im Hintergrund geladen. */
  const upcoming = useRef<{ key: string; card: Card | null } | null>(null);
  const prepare = (after: Card | null) => {
    const c = draw(after?.p ?? null);
    upcoming.current = { key: deckKey, card: c };
    if (c) preloadImages(c.pics);
  };
  const [card, setCard] = useState<Card | null>(() => draw(null));
  // Nach dem Anzeigen einer Karte die folgende vorbereiten (auch wenn Filter/Richtung wechseln).
  useEffect(() => {
    if (upcoming.current?.key !== deckKey || upcoming.current.card?.p === card?.p) prepare(card);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card, deckKey]);
  const next = () => {
    const u = upcoming.current;
    const ok = u && u.key === deckKey && u.card && u.card.p !== card?.p && candidates().includes(u.card.p);
    const c = ok ? u.card : draw(card?.p ?? null);
    upcoming.current = null;
    setCard(c);
  };
  return { card, next };
}

const effective = (dir: Direction, p: Plant): Direction => (dir === "img" && !p.images.length ? "d2b" : dir);

function Prompt({ c, d }: { c: Card; d: Direction }) {
  if (d === "img") return <Pics urls={c.pics} alt={c.p.d} />;
  if (d === "b2d") return <div className="lat">{c.p.b}</div>;
  return <div className="deu">{displayName(c.p)}</div>;
}

const Empty = () => <p>Keine Pflanzen im Filter. Wähle eine andere Gruppe oder entferne „nur Pflanzen mit Bild“.</p>;

/* ───────── Karteikarten ───────── */

type Status = KnownStatus;

/** Lernstand je Pflanze (botanischer Name → k = kann ich, n = kann ich nicht), im Browser gespeichert. */
function useStatus() {
  const [st, setSt] = useState<Record<string, Status>>(() => loadKnown());
  const set = (keys: string[], v: Status | null) =>
    setSt((old) => {
      const n = { ...old };
      for (const k of keys) {
        if (v) n[k] = v;
        else delete n[k];
      }
      saveChoice("pl-known", JSON.stringify(n));
      return n;
    });
  return [st, set] as const;
}

function Stack({
  title,
  items,
  other,
  onMove,
  onRepeat,
  onReset,
}: {
  title: string;
  items: Plant[];
  other: string;
  onMove: (k: string[]) => void;
  onRepeat: (k: string[]) => void;
  onReset: (k: string[]) => void;
}) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const keys = items.map((p) => p.b);
  const chosen = keys.filter((k) => sel.has(k));
  const target = chosen.length ? chosen : keys;
  const toggle = (k: string) => {
    const n = new Set(sel);
    if (n.has(k)) n.delete(k);
    else n.add(k);
    setSel(n);
  };
  const act = (f: (k: string[]) => void) => () => {
    f(target);
    setSel(new Set());
  };
  return (
    <section className="stack">
      <h3>
        {title} ({items.length})
        {items.length > 0 && (
          <label className="check">
            <input
              type="checkbox"
              checked={chosen.length === keys.length}
              onChange={() => setSel(chosen.length === keys.length ? new Set() : new Set(keys))}
            />
            alle
          </label>
        )}
      </h3>
      {items.length === 0 ? (
        <p className="mut">Noch keine Karten.</p>
      ) : (
        <>
          <ul>
            {items.map((p) => (
              <li key={p.b}>
                <label>
                  <input type="checkbox" checked={sel.has(p.b)} onChange={() => toggle(p.b)} />
                  <span>
                    <i>{p.b}</i> – {displayName(p)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="acts">
            <button onClick={act(onRepeat)}>{chosen.length ? `${chosen.length} wiederholen` : "Alle wiederholen"}</button>
            <button onClick={act(onMove)}>→ {other}</button>
            <button onClick={act(onReset)}>Zurück in Stapel</button>
          </div>
        </>
      )}
    </section>
  );
}

export function Flashcards() {
  const { countDone, pool } = useApp();
  const [dir, setDir] = usePersistent<Direction>("pl-dir", "img", DIR_KEYS);
  const [st, setSt] = useStatus();
  const [focus, setFocus] = useState<Set<string> | null>(null);
  const filter = focus ? (p: Plant) => focus.has(p.b) : (p: Plant) => st[p.b] !== "k";
  const { card, next } = useDeck(dir, filter);
  const [back, setBack] = useState(false);
  const [hint, setHint] = useState(false);

  const go = () => {
    countDone();
    setBack(false);
    setHint(false);
    next();
  };
  // Nach Statuswechsel neue Karte ziehen, damit „Kann ich“-Karten sofort verschwinden.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (tick) go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
  const rate = (v: Status) => {
    if (!card) return;
    setSt([card.p.b], v);
    if (focus && v === "k") {
      const n = new Set(focus);
      n.delete(card.p.b);
      setFocus(n.size ? n : null);
    }
    setTick((t) => t + 1);
  };
  const repeat = (keys: string[]) => {
    setFocus(new Set(keys));
    setTick((t) => t + 1);
  };
  const reset = (keys: string[]) => {
    setSt(keys, null);
    setTick((t) => t + 1);
  };

  const known = sortByBotanical(pool.filter((p) => st[p.b] === "k"));
  const unknown = sortByBotanical(pool.filter((p) => st[p.b] === "n"));
  const active = pool.filter((p) => st[p.b] !== "k").length;

  return (
    <>
      <Tools>
        <Select label="Richtung" value={dir} onChange={setDir} options={DIRS} />
        <span className="mut focus-note">
          {focus ? (
            <>
              Wiederholung: {focus.size} Karten
              <button
                onClick={() => {
                  setFocus(null);
                  setTick((t) => t + 1);
                }}
              >
                Beenden
              </button>
            </>
          ) : (
            <>Lernstapel: {active} Karten</>
          )}
        </span>
      </Tools>
      {!card ? (
        pool.length && !focus ? (
          <p>
            <b style={{ color: "var(--ok)" }}>Alle Karten im Filter kannst du schon!</b> Hole unten Karten zurück in den Stapel.
          </p>
        ) : (
          <Empty />
        )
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
              <>
                <button className="known" onClick={() => rate("k")} autoFocus>
                  Kann ich
                </button>
                <button className="unknown" onClick={() => rate("n")}>
                  Kann ich nicht
                </button>
                <button onClick={go}>Überspringen</button>
              </>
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
      <div className="stacks">
        <Stack
          title="Kann ich"
          items={known}
          other="Kann ich nicht"
          onMove={(k) => setSt(k, "n")}
          onRepeat={repeat}
          onReset={reset}
        />
        <Stack
          title="Kann ich nicht"
          items={unknown}
          other="Kann ich"
          onMove={(k) => {
            setSt(k, "k");
            setTick((t) => t + 1);
          }}
          onRepeat={repeat}
          onReset={reset}
        />
      </div>
    </>
  );
}

/* ───────── Quiz: Namen raten ───────── */

export function NameQuiz({ typeSelect }: { typeSelect: React.ReactNode }) {
  const { countDone } = useApp();
  const [dir, setDir] = usePersistent<Direction>("pl-dir", "img", DIR_KEYS);
  const [mode, setMode] = usePersistent<AnswerMode>("pl-mode", "mc", ["mc", "tx"]);
  const { card, next } = useDeck(dir);
  const [ans, setAns] = useState<boolean | null>(null);
  const [chosen, setChosen] = useState<Plant | null>(null);
  const [hint, setHint] = useState(false);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ans === null) input.current?.focus();
  }, [card, ans, mode]);

  const go = () => {
    countDone();
    setAns(null);
    setChosen(null);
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
    setAns(checkTyped(c, text, d === "b2d"));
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
              className={ans === null ? "" : o === c ? "ok" : o === chosen ? "wrong" : "bad"}
              disabled={ans !== null}
              onClick={() => {
                setChosen(o);
                setAns(o === c);
              }}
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
            className={ans === null ? "" : ans ? "ok" : "wrong"}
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
