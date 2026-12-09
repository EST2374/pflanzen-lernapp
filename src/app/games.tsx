import { useState } from "react";
import { Plant } from "../data";
import { imagesForExam, pickImages } from "../features";
import { useApp } from "./context";
import { NoImages, Pics, Tools, Verdict } from "./common";
import { displayName, levenshtein, mix, rnd, variedImages, withImages } from "../util";

/** Mehrere Ansichten einer Pflanze in einer Kachel (1–3 Bilder). */
export const Collage = ({ urls, alt, onZoom }: { urls: string[]; alt: string; onZoom?: (u: string) => void }) => (
  <div className="col" data-n={urls.length}>
    {urls.map((u) => (
      <span key={u} className="ci">
        <img src={u} alt={alt} loading="lazy" />
        {onZoom && (
          <span
            role="button"
            tabIndex={0}
            className="zoom"
            aria-label="Bild vergrößern"
            title="Bild vergrößern"
            onClick={(e) => {
              e.stopPropagation();
              onZoom(u);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onZoom(u);
              }
            }}
          >
            🔍
          </span>
        )}
      </span>
    ))}
  </div>
);

/** Fünf zufällige Pflanzen mit Bild aus dem Pool. */
const pick5 = (pool: Plant[]) => mix(withImages(pool)).slice(0, 5);

/* ───────── Suchspiel mit 5 Pflanzen ───────── */

export function SearchGame({ typeSelect }: { typeSelect: React.ReactNode }) {
  const { pool, exam, openLightbox } = useApp();
  const make = () => {
    const it = pick5(pool).map((p) => ({ p, us: variedImages(p, exam, 3) }));
    return { it, t: it.length ? rnd(it).p : null };
  };
  const [round, setRound] = useState(make);
  const [picked, setPicked] = useState<Plant | null>(null);
  const { it, t } = round;

  return (
    <>
      <Tools>{typeSelect}</Tools>
      {it.length < 2 || !t ? (
        <NoImages />
      ) : (
        <>
          <div className="card">
            <p className="mut">Welche Pflanze ist das? Jede Kachel zeigt eine Pflanze – oft aus mehreren Ansichten.</p>
            <div className="lat">{t.b}</div>
          </div>
          <div className="mt su">
            {it.map((x, i) => (
              <button
                key={x.p.b}
                className={`tile ${picked === null ? "" : x.p === t ? "ok" : x.p === picked ? "bad" : ""}`}
                disabled={picked !== null}
                aria-label={`Pflanze ${i + 1}`}
                onClick={() => setPicked(x.p)}
              >
                <Collage urls={x.us} alt={`Pflanze ${i + 1}`} onZoom={openLightbox} />
                {picked !== null && (
                  <span>
                    <i>{x.p.b}</i>
                    <br />
                    {x.p.d}
                  </span>
                )}
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <Verdict ok={picked === t} />
              <button
                className="pri"
                autoFocus
                onClick={() => {
                  setPicked(null);
                  setRound(make());
                }}
              >
                Weiter
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}

/* ───────── Gattungsvergleich: Arten einer Gattung unterscheiden ───────── */

const genusOf = (p: Plant) => p.b.split(" ")[0];

export function GenusGame({ typeSelect }: { typeSelect: React.ReactNode }) {
  const { pool, exam, openLightbox } = useApp();
  const make = () => {
    const byGenus = new Map<string, Plant[]>();
    for (const p of withImages(pool)) byGenus.set(genusOf(p), [...(byGenus.get(genusOf(p)) || []), p]);
    const multi = [...byGenus.values()].filter((l) => l.length >= 2);
    if (!multi.length) return { it: [], t: null };
    const group = rnd(multi);
    const t = rnd(group);
    const others = mix(group.filter((p) => p !== t)).slice(0, 4);
    const it = mix([t, ...others]).map((p) => ({ p, us: variedImages(p, exam, 3) }));
    return { it, t };
  };
  const [round, setRound] = useState(make);
  const [picked, setPicked] = useState<Plant | null>(null);
  const { it, t } = round;

  return (
    <>
      <Tools>{typeSelect}</Tools>
      {!t ? (
        <div className="card">
          <p className="mut">Im aktuellen Filter gibt es keine Gattung mit mindestens zwei Arten mit Bildern.</p>
        </div>
      ) : (
        <>
          <div className="card">
            <p className="mut">
              Gattung <i>{genusOf(t)}</i>: Vergleiche die {it.length} Arten – welche ist die gesuchte?
            </p>
            <div className="lat">{t.b}</div>
            <p>{displayName(t)}</p>
          </div>
          <div className="mt su">
            {it.map((x, i) => (
              <button
                key={x.p.b}
                className={`tile ${picked === null ? "" : x.p === t ? "ok" : x.p === picked ? "bad" : ""}`}
                disabled={picked !== null}
                aria-label={`Art ${i + 1}`}
                onClick={() => setPicked(x.p)}
              >
                <Collage urls={x.us} alt={`Art ${i + 1}`} onZoom={openLightbox} />
                {picked !== null && (
                  <span>
                    <i>{x.p.b}</i>
                    <br />
                    {x.p.d}
                  </span>
                )}
              </button>
            ))}
          </div>
          {picked !== null && (
            <>
              <Verdict ok={picked === t} />
              <table className="cmp">
                <thead>
                  <tr>
                    <th>Art</th>
                    <th>Merkmale</th>
                    <th>Verwendung</th>
                  </tr>
                </thead>
                <tbody>
                  {it.map((x) => (
                    <tr key={x.p.b} className={x.p === t ? "ok" : ""}>
                      <td>
                        <i>{x.p.b}</i>
                        <br />
                        {x.p.d}
                      </td>
                      <td data-l="Merkmale">{x.p.mk || "–"}</td>
                      <td data-l="Verwendung">{x.p.vw || "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                className="pri"
                autoFocus
                onClick={() => {
                  setPicked(null);
                  setRound(make());
                }}
              >
                Weiter
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}

/* ───────── Quiz: Namensteile eintragen ───────── */

const cleanPart = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[×'’‘"„“”]/g, "")
    .replace(/\b(subsp|ssp|var|sect)(\.\s*|\s+)/g, "")
    .replace(/^x\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

function parseBotanicalParts(b: string) {
  let s = b.replace(/ in Sorten$/, "");
  const so = (s.match(/'([^']+)'/) || [])[1] || "";
  s = s.replace(/\s*'[^']+'/, "");
  const m = s.match(/\s(subsp\.|var\.|sect\.)\s(\S+)/);
  s = s.replace(/\s(subsp\.|var\.|sect\.)\s\S+/, "");
  const w = s.split(" ");
  return { g: w[0], a: w.slice(1).join(" "), ex: m ? [m[1], m[2]] : null, so };
}

const EX_LABEL: Record<string, string> = {
  "subsp.": "Unterart (subsp.)",
  "var.": "Varietät (var.)",
  "sect.": "Sektion (sect.)",
};

export function PartsQuiz({ typeSelect }: { typeSelect: React.ReactNode }) {
  const { pool, exam } = useApp();
  const make = () => {
    const list = withImages(pool);
    if (!list.length) return null;
    const p = rnd(list);
    return { p, pics: pickImages(p, imagesForExam(p, exam)) };
  };
  const [task, setTask] = useState(make);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [res, setRes] = useState<{ ok: Record<string, boolean>; all: boolean; typo: boolean } | null>(null);

  if (!task)
    return (
      <>
        <Tools>{typeSelect}</Tools>
        <NoImages />
      </>
    );

  const q = parseBotanicalParts(task.p.b);
  const fields: [string, string, string][] = [
    ["g", "Gattung", q.g],
    ...(q.a ? ([["a", "Art", q.a]] as [string, string, string][]) : []),
    ...(q.ex ? ([["x", EX_LABEL[q.ex[0]], q.ex[1]]] as [string, string, string][]) : []),
    ...(q.so ? ([["s", "Sorte", q.so]] as [string, string, string][]) : []),
  ];

  const check = () => {
    const ok: Record<string, boolean> = {};
    let typo = false;
    for (const [k, , want] of fields) {
      const u = cleanPart(vals[k] || "");
      const w = cleanPart(want);
      const near = w.length >= 6 && levenshtein(u, w) === 1;
      if (near) typo = true;
      ok[k] = u === w || near;
    }
    setRes({ ok, all: Object.values(ok).every(Boolean), typo });
  };

  return (
    <>
      <Tools>{typeSelect}</Tools>
      <div className="card">
        <Pics urls={task.pics} alt="Gesuchte Pflanze" />
        <p className="mut">
          Trage den botanischen Namen ein.{q.a && task.p.b.includes(" x ") ? " Bei Hybriden gehört das x zur Art." : ""}
        </p>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!res) check();
        }}
      >
        <div className="fld">
          {fields.map(([k, l], i) => (
            <label key={k}>
              {l}
              <input
                type="text"
                autoComplete="off"
                autoFocus={i === 0}
                disabled={!!res}
                className={res ? (res.ok[k] ? "ok" : "bad") : ""}
                value={vals[k] || ""}
                onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        {!res && (
          <button className="pri" type="submit">
            Prüfen
          </button>
        )}
      </form>
      {res && (
        <>
          <p>
            <b style={{ color: `var(--${res.all ? "ok" : "bad"})` }}>{res.all ? "Richtig." : "Nicht ganz."}</b>{" "}
            {res.all && res.typo ? "(kleine Tippfehler toleriert) " : ""}Exakt: <i>{task.p.b}</i> ({displayName(task.p)})
          </p>
          <button
            className="pri"
            autoFocus
            onClick={() => {
              setVals({});
              setRes(null);
              setTask(make());
            }}
          >
            Weiter
          </button>
        </>
      )}
    </>
  );
}

/* ───────── Zuordnen ───────── */

export function MatchGame() {
  const { pool, exam, setMsg, openLightbox } = useApp();
  const make = () => {
    const it = pick5(pool).map((p) => ({ p, us: variedImages(p, exam, 3) }));
    return { it, names: mix(it.map((x) => x.p)) };
  };
  const [round, setRound] = useState(make);
  const [sel, setSel] = useState<Plant | null>(null);
  const [ok, setOk] = useState<Set<Plant>>(new Set());
  const [bad, setBad] = useState<number | null>(null);
  const [err, setErr] = useState(0);
  const { it, names } = round;

  if (it.length < 2)
    return (
      <>
        <Tools />
        <NoImages />
      </>
    );
  const finished = ok.size === it.length;

  const pick = (i: number) => {
    if (!sel) return setMsg("Wähle zuerst einen Namen.");
    if (it[i].p === sel) {
      setOk(new Set(ok).add(sel));
      setSel(null);
      setBad(null);
      setMsg("Richtig!");
    } else {
      setErr(err + 1);
      setBad(i);
      setMsg("Leider falsch, versuche es noch einmal.");
    }
  };

  return (
    <>
      <Tools>
        <p className="mut">Wähle einen botanischen Namen und tippe dann auf das passende Bild.</p>
      </Tools>
      <div className="mt zu">
        {it.map((x, i) => {
          const done = ok.has(x.p);
          return (
            <button key={x.p.b} className={`tile ${done ? "ok" : bad === i ? "bad" : ""}`} disabled={done} onClick={() => pick(i)}>
              <Collage urls={x.us} alt="Pflanze" onZoom={openLightbox} />
              {done && (
                <span>
                  <i>{x.p.b}</i>
                  {finished && <small className="deu-n">{displayName(x.p)}</small>}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt zu names">
        {names.map((p) => (
          <button
            key={p.b}
            className={`tile name ${ok.has(p) ? "ok" : sel === p ? "on" : ""}`}
            disabled={ok.has(p)}
            onClick={() => {
              setSel(p);
              setBad(null);
            }}
          >
            <i>{p.b}</i>
          </button>
        ))}
      </div>
      <p>
        {finished ? (
          <>
            <b style={{ color: "var(--ok)" }}>Geschafft, Fehler: {err}.</b>{" "}
            <button
              className="pri"
              autoFocus
              onClick={() => {
                setRound(make());
                setOk(new Set());
                setErr(0);
                setSel(null);
                setBad(null);
              }}
            >
              Neue Runde
            </button>
          </>
        ) : (
          `Fehler: ${err}`
        )}
      </p>
    </>
  );
}
