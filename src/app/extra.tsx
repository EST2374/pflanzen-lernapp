import { useCallback, useEffect, useRef, useState } from "react";
import { Plant } from "../data";
import { imagesForExam, pickImages } from "../features";
import { bestMatch, listen, similarity, speechSupported, SpeechVerdict, stopListening, verdictOf } from "../speech";
import { useApp } from "./context";
import { Merkmal, Pics, Tools } from "./common";
import { displayName, rnd } from "../util";

/** Nach so vielen regulären Karten wird die Extra-Übung angeboten. */
export const EXTRA_EVERY = 10;

type Result = { heard: string; verdict: SpeechVerdict; note: string } | { err: string } | null;

const genusOf = (p: Plant) => p.b.split(/\s+/)[0];
/** Botanischer Name ohne Sorte/Zusätze, z. B. "Acer tataricum" */
const shortBot = (p: Plant) =>
  p.b.replace(/'[^']*'/g, "").replace(/\s+(subsp\.|var\.|sect\.|in Sorten).*$/, "").replace(/\sx\s/, " ").trim();

/** Wertet die erkannten Alternativen für eine Pflanze aus. */
function judge(alts: string[], p: Plant): { heard: string; verdict: SpeechVerdict; note: string } {
  const m = bestMatch(alts, [p.b, shortBot(p), ...p.al]);
  let verdict = verdictOf(m.score);
  let note = "";
  if (verdict !== "hit") {
    const g = bestMatch(alts, [genusOf(p)]);
    if (verdictOf(g.score) === "hit" && alts.some((a) => a.trim().split(/\s+/).length === 1)) {
      verdict = "close";
      note = "Gattung stimmt – jetzt noch die Art dazu.";
    }
  } else if (similarity(m.heard, shortBot(p)) < 0.85 && similarity(m.heard, p.b) < 0.85) {
    note = `Deutscher Name erkannt – botanisch: ${shortBot(p)}.`;
  }
  return { heard: m.heard, verdict, note };
}

const score = { ok: 0, n: 0 }; // bleibt beim Wechsel zwischen Ansichten erhalten

/** Extra-Übung: Bilder einer Pflanze ansehen und den Namen per Mikrofon aussprechen. */
export function ExtraSpeech() {
  const { pool, exam } = useApp();
  const last = useRef<Plant | null>(null);

  const make = useCallback(() => {
    const list = pool.filter((p) => imagesForExam(p, exam).length);
    if (!list.length) return null;
    const rest = list.filter((p) => p !== last.current);
    const p = rnd(rest.length ? rest : list);
    last.current = p;
    return { p, pics: pickImages(p, imagesForExam(p, exam)) };
  }, [pool, exam]);

  const [task, setTask] = useState(make);
  const [rec, setRec] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [done, setDone] = useState(false);
  const [, force] = useState(0);
  const taskRef = useRef(task);
  taskRef.current = task;

  useEffect(() => () => stopListening(), []);

  const next = () => {
    stopListening();
    setRec(false);
    setResult(null);
    setDone(false);
    setTask(make());
  };

  const reveal = () => {
    stopListening();
    setRec(false);
    if (!done) score.n++;
    setDone(true);
  };

  const startMic = () => {
    if (!task || rec || done) return;
    const t = task;
    setRec(true);
    setResult(null);
    let gotResult = false;
    listen(
      (alts) => {
        if (taskRef.current !== t) return;
        gotResult = true;
        const r = judge(alts, t.p);
        setResult(r);
        if (r.verdict === "hit") {
          score.ok++;
          score.n++;
          setDone(true);
        }
      },
      (err) => {
        if (taskRef.current === t && !gotResult) setResult({ err });
      },
      () => {
        setRec(false);
        force((x) => x + 1);
      }
    );
  };

  // Leertaste = Aufnahme, Enter = weiter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select, button")) return;
      if (e.code === "Space") {
        e.preventDefault();
        startMic();
      } else if (e.key === "Enter" && done) next();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!task)
    return (
      <p className="empty">
        Für diese Übung werden Bilder benötigt. Lege Bilder in <code>public/pflanzen-bilder/</code> ab oder wähle andere
        Gruppen.
      </p>
    );

  let feedback = null;
  if (result && "err" in result) {
    feedback = (
      <p className="sp-fb miss" role="alert">
        ⚠️ {result.err}
      </p>
    );
  } else if (result) {
    const txt =
      result.verdict === "hit"
        ? "✔ Richtig!"
        : result.verdict === "close"
        ? result.note || "≈ Fast – achte auf die Aussprache und versuch es nochmal."
        : "✘ Das war es nicht – nochmal versuchen.";
    feedback = (
      <p className={`sp-fb ${result.verdict}`} role="status">
        Erkannt: „{result.heard}“ · <b>{txt}</b>
        {result.verdict === "hit" && result.note && (
          <>
            <br />
            <small>{result.note}</small>
          </>
        )}
      </p>
    );
  }

  return (
    <>
      <Tools />
      <p className="ex-score">
        Extra-Übung · Pflanze erkennen und aussprechen ·{" "}
        {score.n ? `${score.ok} von ${score.n} richtig` : "noch keine Pflanze bewertet"}
      </p>
      <div className="card">
        <Pics urls={task.pics} alt="Gesuchte Pflanze" />
        <p className="ex-q">Wie heißt diese Pflanze?</p>
        <p className="mut">
          Sprich den botanischen Namen (z. B. „Acer campestre“) – der deutsche Name zählt auch.
          {!done && " · Leertaste = Aufnahme"}
        </p>
        <div className="sp">
          {!speechSupported() ? (
            <p className="sp-fb miss">
              ⚠️ Spracherkennung wird von diesem Browser nicht unterstützt – bitte Google Chrome oder Edge verwenden.
            </p>
          ) : (
            !done && (
              <button className={`mic ${rec ? "rec" : ""}`} disabled={rec} onClick={startMic}>
                {rec ? "🔴 Höre zu …" : "🎤 Pflanze aussprechen"}
              </button>
            )
          )}
          {feedback}
        </div>
        {done && (
          <div className="x-sol">
            <div className="lat">{task.p.b}</div>
            <div className="deu">{displayName(task.p)}</div>
            <Merkmal p={task.p} />
          </div>
        )}
      </div>
      <div className="bar">
        {done ? (
          <button className="pri" onClick={next}>
            Nächste Pflanze
          </button>
        ) : (
          <>
            <button onClick={reveal}>Lösung zeigen</button>
            <button className="ghost" onClick={next}>
              Überspringen
            </button>
          </>
        )}
      </div>
    </>
  );
}
