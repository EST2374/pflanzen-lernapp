import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { plants } from "../data";
import { EXAM_ICON, EXAM_LABEL, ExamMode, loadExam, saveExam } from "../features";
import { onImagesChanged } from "../images";
import { creditFor, licenseLabel, licenseUrl, sourceLabel, type Credit as CreditData } from "../credits";
import { inZ, poolOf, Z_LABEL, Z_MODES, ZMode } from "../util";
import { Ctx, View } from "./context";
import { Select } from "./common";
import { Flashcards, NameQuiz, usePersistent } from "./cards";
import { GenusGame, MatchGame, PartsQuiz, SearchGame } from "./games";
import { EXTRA_EVERY, ExtraSpeech } from "./extra";
import { PlantList } from "./list";

type QuizType = "std" | "such" | "gatt" | "teile";

const NAV: [View, string, string, string][] = [
  ["karte", "🗂️", "Karteikarten", "Karten"],
  ["quiz", "❓", "Quiz", "Quiz"],
  ["zu", "🧩", "Zuordnen", "Zuordnen"],
  ["extra", "✨", "Extra-Übung", "Extra"],
  ["liste", "📋", "Pflanzenliste", "Liste"],
];
const GROUPS = [...new Set(plants.map((p) => p.c))];

export function App({ initialMsg }: { initialMsg: string }) {
  const [view, setView] = usePersistent<View>("pl-view", "karte", NAV.map(([v]) => v));
  const [quizType, setQuizType] = usePersistent<QuizType>("pl-qt", "std", ["std", "such", "gatt", "teile"]);
  const [exam, setExamState] = useState<ExamMode>(loadExam);
  const [zmode, setZmode] = usePersistent<ZMode>("pl-z", "alle", Z_MODES);
  const [groups, setGroups] = useState<Set<string>>(new Set());
  const [onlyImg, setOnlyImg] = useState(false);
  const [msg, setMsg] = useState(initialMsg);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [imgVersion, setImgVersion] = useState(0);
  const [done, setDone] = useState(0);
  const [menu, setMenu] = useState(false); // Filtermenü auf dem Handy

  useEffect(() => onImagesChanged(() => setImgVersion((v) => v + 1)), []);

  const setExam = (e: ExamMode) => {
    saveExam(e);
    setExamState(e);
  };

  // Taste W wechselt Winter/Sommer, Escape schließt die Großansicht
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
        setMenu(false);
      }
      const typing = (e.target as HTMLElement).closest("input, textarea, select");
      if (!typing && (e.key === "w" || e.key === "W") && view !== "liste")
        setExam(exam === "winter" ? "sommer" : "winter");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [exam, view]);

  // Pool nur bei Filteränderung neu berechnen (nicht bei jeder Bildänderung – sonst springen laufende Übungen)
  const pool = useMemo(() => poolOf({ groups, onlyImg, exam, z: zmode }), [groups, onlyImg, exam, zmode]);
  const zPlants = plants.filter((p) => inZ(p, zmode));

  const ctx = {
    exam,
    groups,
    zmode,
    onlyImg,
    pool,
    imgVersion,
    setView,
    setMsg,
    openLightbox: setLightbox,
    countDone: () => setDone((d) => d + 1),
  };

  const toggleGroup = (g: string) => {
    const n = new Set(groups);
    n.has(g) ? n.delete(g) : n.add(g);
    setGroups(n);
  };

  const typeSelect = (
    <Select
      label="Quiz-Art"
      value={quizType}
      onChange={setQuizType}
      options={[
        ["std", "Namen raten"],
        ["such", "Suchspiel mit 5 Pflanzen"],
        ["gatt", "Arten einer Gattung vergleichen"],
        ["teile", "Namensteile eintragen"],
      ]}
    />
  );

  // Übungen bei Filterwechsel neu starten
  const resetKey = `${view}|${quizType}|${exam}|${zmode}|${[...groups].join(",")}|${onlyImg}`;

  let content;
  if (view === "karte") content = <Flashcards />;
  else if (view === "quiz")
    content =
      quizType === "such" ? (
        <SearchGame typeSelect={typeSelect} />
      ) : quizType === "gatt" ? (
        <GenusGame typeSelect={typeSelect} />
      ) : quizType === "teile" ? (
        <PartsQuiz typeSelect={typeSelect} />
      ) : (
        <NameQuiz typeSelect={typeSelect} />
      );
  else if (view === "zu") content = <MatchGame />;
  else if (view === "extra") content = <ExtraSpeech />;
  else content = <PlantList />;

  const offerExtra = done >= EXTRA_EVERY && (view === "karte" || view === "quiz");

  return (
    <Ctx.Provider value={ctx}>
      <header className="mtop">
        <span className="logo" aria-hidden="true">
          🌱
        </span>
        <b>Pflanzenkenntnis</b>
        <button className={`mfilter ${exam}`} onClick={() => setMenu(true)} aria-label="Filter öffnen">
          {EXAM_ICON[exam]} {exam === "alle" ? "Alle" : exam === "winter" ? "Winter" : "Sommer"}
          {zmode !== "alle" && <small> · {Z_LABEL[zmode]}</small>}
          {groups.size > 0 && <small> · {groups.size} Gr.</small>} ☰
        </button>
      </header>
      {menu && <div className="backdrop" onClick={() => setMenu(false)} />}
      <div className="shell">
        <aside className={`side ${menu ? "open" : ""}`} aria-label="Filter und Navigation">
          <button className="mclose" onClick={() => setMenu(false)} aria-label="Menü schließen">
            ✕
          </button>
          <div className="brand">
            <span className="logo" aria-hidden="true">
              🌱
            </span>
            <div>
              <h1>Pflanzenkenntnis</h1>
              <p className="sub">GaLaBau · Sächsische Pflanzenliste</p>
            </div>
          </div>

          <nav aria-label="Bereiche" className="snav">
            {NAV.map(([k, i, t]) => (
              <button key={k} className={view === k ? "on" : ""} onClick={() => setView(k)}>
                {i} {t}
              </button>
            ))}
          </nav>

          <section className="panel">
            <h2>Prüfung</h2>
            <div className="seg" role="group" aria-label="Prüfungsmodus">
              {(["alle", "winter", "sommer"] as ExamMode[]).map((k) => (
                <button
                  key={k}
                  className={exam === k ? `on ${k}` : ""}
                  aria-pressed={exam === k}
                  onClick={() => setExam(k)}
                >
                  {EXAM_ICON[k]} {k === "alle" ? "Alle" : k === "winter" ? "Winter" : "Sommer"}
                </button>
              ))}
            </div>
            <p className={`exam-state ${exam}`}>
              <b>{EXAM_LABEL[exam]}</b> · {pool.length} Pflanzen
            </p>
            <p className="mut">
              {exam === "winter"
                ? "Gehölze & Immergrüne – achte auf Knospen, Rinde, Triebe und Habitus."
                : exam === "sommer"
                ? "Belaubte & blühende Pflanzen – achte auf Blätter, Blüten und Früchte."
                : (
                  <>
                    Taste <kbd>W</kbd> wechselt zwischen Winter und Sommer.
                  </>
                )}
            </p>
          </section>

          <section className="panel">
            <h2>Pflanzenliste</h2>
            <div className="seg" role="group" aria-label="Zwischenprüfung">
              {Z_MODES.map((k) => (
                <button key={k} className={zmode === k ? "on" : ""} aria-pressed={zmode === k} onClick={() => setZmode(k)}>
                  {Z_LABEL[k]} <small>{plants.filter((p) => inZ(p, k)).length}</small>
                </button>
              ))}
            </div>
            <p className="mut">
              {zmode === "z"
                ? "Nur Z-Pflanzen – Stoff der Zwischenprüfung."
                : zmode === "nz"
                ? "Nur Pflanzen ohne Z – kommen erst zur Abschlussprüfung dazu."
                : "Alle Pflanzen der Liste. Z = schon Stoff der Zwischenprüfung."}
            </p>
          </section>

          <section className="panel">
            <h2>Gruppen</h2>
            <div id="grp" role="group" aria-label="Gruppen">
              <button className={groups.size ? "" : "on"} onClick={() => setGroups(new Set())}>
                <span>Alle</span>
                <small>{zPlants.length}</small>
              </button>
              {GROUPS.map((g) => (
                <button key={g} className={groups.has(g) ? "on" : ""} aria-pressed={groups.has(g)} onClick={() => toggleGroup(g)}>
                  <span>{g}</span>
                  <small>{zPlants.filter((p) => p.c === g).length}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="panel">
            <label className="check">
              <input type="checkbox" checked={onlyImg} onChange={(e) => setOnlyImg(e.target.checked)} /> nur Pflanzen mit
              Bild
            </label>
          </section>

          <button className="pri mdone" onClick={() => setMenu(false)}>
            Fertig – {pool.length} Pflanzen
          </button>

          <p className="mut foot">
            Sächsische Pflanzenliste GaLaBau (Stand 1. Oktober 2017), Z = Zwischenprüfung. Bilder aus{" "}
            <code>public/pflanzen-bilder/</code> werden automatisch zugeordnet (z. B. <i>acer-campestre.jpg</i>).
          </p>
        </aside>

        <main>
          <div id="msg" role="status" className={msg === initialMsg ? "boot" : ""}>
            {msg}
          </div>
          <div id="app">
            {offerExtra && (
              <div className="banner extra-offer">
                <span>
                  ✨ <b>{done} Karten geschafft!</b> Lust auf eine kurze Extra-Übung zur Vertiefung?
                </span>
                <span>
                  <button className="pri" onClick={() => setView("extra")}>
                    Extra-Übung starten
                  </button>{" "}
                  <button className="ghost" onClick={() => setDone(0)}>
                    Später
                  </button>
                </span>
              </div>
            )}
            <div key={resetKey}>{content}</div>
          </div>
        </main>
      </div>

      <nav className="bnav" aria-label="Bereiche">
        {NAV.map(([k, i, , short]) => (
          <button key={k} className={view === k ? "on" : ""} aria-current={view === k} onClick={() => setView(k)}>
            <span aria-hidden="true">{i}</span>
            {short}
          </button>
        ))}
      </nav>

      {lightbox && (
        <div id="lb" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" />
          <Credit url={lightbox} />
        </div>
      )}
    </Ctx.Provider>
  );
}

// Bildnachweise erst beim ersten Öffnen der Großansicht nachladen (eigener Chunk, hält das Haupt-Bundle klein).
type CreditMap = Record<string, CreditData>;
let creditMap: CreditMap | null = null;
let creditLoad: Promise<CreditMap> | null = null;
function useCredits(): CreditMap | null {
  const [m, setM] = useState(creditMap);
  useEffect(() => {
    if (m) return;
    let alive = true;
    (creditLoad ??= import("virtual:bildnachweise").then((x) => (creditMap = x.default)))
      .then((v) => alive && setM(v))
      .catch(() => (creditLoad = null));
    return () => {
      alive = false;
    };
  }, [m]);
  return m;
}

/** Bildnachweis unter dem vergrößerten Bild: Urheber, Lizenz und Quelle (für alle Bilder aus QUELLEN.txt). */
function Credit({ url }: { url: string }) {
  const map = useCredits();
  const c = map && creditFor(url, map);
  if (!c) return null;
  const lu = licenseUrl(c.l);
  const ll = licenseLabel(c.l);
  const stop = (e: MouseEvent) => e.stopPropagation();
  return (
    <p className="lb-credit" onClick={stop}>
      Foto: <span title={c.a}>{c.a.length > 60 ? c.a.slice(0, 57) + "…" : c.a}</span> · Lizenz:{" "}
      {lu ? <a href={lu} target="_blank" rel="noopener noreferrer">{ll}</a> : ll} ·{" "}
      {c.q.startsWith("http") ? (
        <a href={c.q} target="_blank" rel="noopener noreferrer">{sourceLabel(c.q)}</a>
      ) : (
        c.q
      )}
      {" "}· zugeschnitten
    </p>
  );
}
