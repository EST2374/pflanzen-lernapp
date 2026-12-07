import { useState } from "react";
import { normalizeKey, plants, Plant } from "../data";
import { EXAM_ICON, EXAM_LABEL, plantInExam, seasonalMerkmal } from "../features";
import { deleteImage, moveImage, shiftImage } from "../images";
import { useApp } from "./context";
import { displayName, inGroup } from "../util";

type Sel = { p: Plant; i: number } | null;

/** Pflanzenliste als Karten, nach Gruppen gegliedert, mit Bildverwaltung. */
export function PlantList() {
  const { groups, exam, setMsg, openLightbox, upload } = useApp();
  const [q, setQ] = useState("");
  const [mv, setMv] = useState<Sel>(null);
  const [drag, setDrag] = useState<Sel>(null);
  const [dropOn, setDropOn] = useState<string | null>(null);

  const nq = normalizeKey(q);
  const filtered = plants.filter(
    (p) =>
      inGroup(p, groups) &&
      plantInExam(p, exam) &&
      (!nq || p.k.includes(nq) || p.al.some((x) => normalizeKey(x).includes(nq)))
  );
  const withImg = filtered.filter((p) => p.images.length).length;
  const byGroup = new Map<string, Plant[]>();
  for (const p of filtered) byGroup.set(p.c, [...(byGroup.get(p.c) || []), p]);

  const moveTo = (src: NonNullable<Sel>, dst: Plant, at?: number) => {
    moveImage(src.p, src.i, dst, at);
    setMsg(dst === src.p ? "Reihenfolge geändert." : `Bild verschoben nach: ${dst.d}.`);
  };

  return (
    <>
      <div className="list-head">
        <div className="search">
          <span aria-hidden="true">🔍</span>
          <input
            type="text"
            placeholder="Pflanze suchen – botanisch oder deutsch"
            aria-label="Suchen"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <p className="mut">
          {filtered.length} Pflanzen · {withImg} mit Bild
          {exam !== "alle" && ` · ${EXAM_ICON[exam]} ${EXAM_LABEL[exam]}`}
        </p>
      </div>
      <details className="tip">
        <summary>Bilder verwalten</summary>
        <p className="mut">
          Ziehe ein Bild auf eine andere Pflanze oder nutze ‹ ⇄ › unter dem Bild. Beim Lernen erscheinen je Durchgang
          zufällig 1–5 Bilder.
        </p>
      </details>
      {mv && (
        <div className="banner">
          <b>Bild ausgewählt ({mv.p.d}).</b> Tippe bei der Zielpflanze auf „Hierher“.{" "}
          <button onClick={() => setMv(null)}>Abbrechen</button>
        </div>
      )}
      {!filtered.length && <p className="empty">Keine Pflanze gefunden.</p>}

      {[...byGroup].map(([g, list]) => (
        <section key={g}>
          <h3 className="grp-h">
            {g} <small>{list.length}</small>
          </h3>
          <div className="plist">
            {list.map((p) => (
              <article
                key={p.b}
                className={`pcard ${dropOn === p.b ? "drop" : ""}`}
                onDragOver={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  setDropOn(p.b);
                }}
                onDragLeave={() => setDropOn(null)}
                onDrop={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  const thumb = (e.target as HTMLElement).closest<HTMLElement>("[data-i]");
                  moveTo(drag, p, thumb ? Number(thumb.dataset.i) : undefined);
                  setDrag(null);
                  setDropOn(null);
                }}
              >
                <div className="cover">
                  {p.images.length ? (
                    <img src={p.images[0].url} alt={p.d} loading="lazy" onClick={() => openLightbox(p.images[0].url)} />
                  ) : (
                    <div className="ph">
                      🌿<small>noch kein Bild</small>
                    </div>
                  )}
                  {p.images.length > 1 && <span className="count">{p.images.length} Bilder</span>}
                </div>
                <div className="t">
                  <div className="pname">
                    <i>{p.b}</i>
                  </div>
                  <div className="dname">{displayName(p)}</div>
                  <div className="tags">
                    {p.seasons.map((s) => (
                      <span key={s} className={`tag ${s}`}>
                        {s === "winter" ? "❄️ Winter" : "☀️ Sommer"}
                      </span>
                    ))}
                  </div>
                  {p.mk && (
                    <p className="info">
                      <b>Merkmal</b>
                      <span dangerouslySetInnerHTML={{ __html: seasonalMerkmal(p.mk, exam) }} />
                    </p>
                  )}
                  {p.vw && (
                    <p className="info">
                      <b>Verwendung</b>
                      {p.vw}
                    </p>
                  )}
                  {p.images.length > 0 && (
                    <div className="th">
                      {p.images.map((img, i) => (
                        <span
                          key={img.url}
                          data-i={i}
                          draggable
                          className={mv && mv.p === p && mv.i === i ? "sel" : ""}
                          onDragStart={(e) => {
                            setDrag({ p, i });
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", "bild");
                          }}
                          onDragEnd={() => {
                            setDrag(null);
                            setDropOn(null);
                          }}
                        >
                          <img src={img.url} alt="" draggable={false} loading="lazy" onClick={() => openLightbox(img.url)} />
                          {!img.isStatic && (
                            <button aria-label="Bild entfernen" onClick={() => deleteImage(p, i)}>
                              ✕
                            </button>
                          )}
                          <div className="ctl">
                            <button className="mb" aria-label="Nach links" onClick={() => shiftImage(p, i, -1)}>
                              ‹
                            </button>
                            <button
                              className="mb"
                              aria-label="Zu anderer Pflanze verschieben"
                              onClick={() => setMv(mv && mv.p === p && mv.i === i ? null : { p, i })}
                            >
                              ⇄
                            </button>
                            <button className="mb" aria-label="Nach rechts" onClick={() => shiftImage(p, i, 1)}>
                              ›
                            </button>
                          </div>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="acts">
                    <a href={`https://www.naturadb.de/pflanzen/${p.slug}/`} target="_blank" rel="noopener">
                      NaturaDB ↗
                    </a>
                    {mv && (
                      <button
                        className="pri"
                        onClick={() => {
                          moveTo(mv, p);
                          setMv(null);
                        }}
                      >
                        Hierher
                      </button>
                    )}
                    <button className="ghost" onClick={() => upload(p)}>
                      ＋ Bild
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
