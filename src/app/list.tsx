import { useState } from "react";
import { normalizeKey, plants, Plant } from "../data";
import { EXAM_ICON, EXAM_LABEL, plantInExam, seasonalMerkmal } from "../features";
import { useApp } from "./context";
import { displayName, inGroup, inZ } from "../util";

/** Pflanzenliste als Karten, nach Gruppen gegliedert. */
export function PlantList() {
  const { groups, zmode, exam, openLightbox } = useApp();
  const [q, setQ] = useState("");

  const nq = normalizeKey(q);
  const filtered = plants.filter(
    (p) =>
      inGroup(p, groups) &&
      inZ(p, zmode) &&
      plantInExam(p, exam) &&
      (!nq || p.k.includes(nq) || p.al.some((x) => normalizeKey(x).includes(nq)))
  );
  const withImg = filtered.filter((p) => p.images.length).length;
  const byGroup = new Map<string, Plant[]>();
  for (const p of filtered) byGroup.set(p.c, [...(byGroup.get(p.c) || []), p]);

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
      {!filtered.length && <p className="empty">Keine Pflanze gefunden.</p>}

      {[...byGroup].map(([g, list]) => (
        <section key={g}>
          <h3 className="grp-h">
            {g} <small>{list.length}</small>
          </h3>
          <div className="plist">
            {list.map((p) => (
              <article key={p.b} className="pcard">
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
                    {p.z && (
                      <span className="tag z" title="Zwischenprüfungspflanze">
                        Z
                      </span>
                    )}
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
                      {p.images.map((img) => (
                        <span key={img.url}>
                          <img src={img.url} alt="" loading="lazy" onClick={() => openLightbox(img.url)} />
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="acts">
                    <a href={`https://www.naturadb.de/pflanzen/${p.slug}/`} target="_blank" rel="noopener">
                      NaturaDB ↗
                    </a>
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
