import { ReactNode } from "react";
import { Plant } from "../data";
import { EXAM_ICON, EXAM_LABEL, seasonalMerkmal } from "../features";
import { useApp } from "./context";

/** Bildraster für 1–5 Bilder; Klick öffnet die Großansicht. */
export function Pics({ urls, alt }: { urls: string[]; alt: string }) {
  const { openLightbox } = useApp();
  const n = Math.min(urls.length, 5);
  if (!n) return null;
  return (
    <div className="grid" data-n={n}>
      {urls.slice(0, 5).map((u) => (
        <img key={u} src={u} alt={alt} decoding="async" onClick={() => openLightbox(u)} />
      ))}
    </div>
  );
}

/** Merkmal-Hinweis; Teile, die zur aktiven Prüfung passen, sind hervorgehoben. */
export function Merkmal({ p }: { p: Plant }) {
  const { exam } = useApp();
  if (!p.mk) return null;
  return (
    <p className="mk">
      <b>Merkmal:</b> <span dangerouslySetInnerHTML={{ __html: seasonalMerkmal(p.mk, exam) }} />
    </p>
  );
}

export function Verwendung({ p }: { p: Plant }) {
  return p.vw ? (
    <p className="mk">
      <b>Verwendung:</b> {p.vw}
    </p>
  ) : null;
}

/** Werkzeugleiste mit Prüfungs-Abzeichen. */
export function Tools({ children }: { children?: ReactNode }) {
  const { exam } = useApp();
  return (
    <div className="bar tools">
      {exam !== "alle" && (
        <span className={`pill ${exam}`}>
          {EXAM_ICON[exam]} {EXAM_LABEL[exam]}
        </span>
      )}
      {children}
    </div>
  );
}

export function Verdict({ ok, children }: { ok: boolean; children?: ReactNode }) {
  return (
    <p>
      <b style={{ color: `var(--${ok ? "ok" : "bad"})` }}>{ok ? "Richtig." : "Leider falsch."}</b> {children}
    </p>
  );
}

export const NoImages = () => (
  <p className="mut">
    Für diese Übung werden Pflanzen mit Bildern benötigt. Lege Bilder in <code>public/pflanzen-bilder/</code> ab, lade
    welche hoch oder wähle andere Gruppen.
  </p>
);

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: [T, string][];
  label: string;
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map(([k, t]) => (
        <option key={k} value={k}>
          {t}
        </option>
      ))}
    </select>
  );
}
