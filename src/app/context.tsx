import { createContext, useContext } from "react";
import { Plant } from "../data";
import { ExamMode } from "../features";
import { ZMode } from "../util";

export type View = "karte" | "quiz" | "zu" | "extra" | "liste";

export interface AppCtx {
  exam: ExamMode;
  groups: Set<string>;
  /** Filter Zwischenprüfung (Z) / ohne Z */
  zmode: ZMode;
  onlyImg: boolean;
  /** Pflanzen passend zu Gruppen, Prüfung und Bildfilter */
  pool: Plant[];
  /** Zählt bei jeder Bildänderung hoch, damit Ansichten neu rendern */
  imgVersion: number;
  setView: (v: View) => void;
  setMsg: (m: string) => void;
  openLightbox: (url: string) => void;
  /** Datei-Upload für eine bestimmte Pflanze (oder automatisch per Dateiname) öffnen */
  /** Reguläre Karte/Frage abgeschlossen (für das Extra-Übungs-Angebot) */
  countDone: () => void;
}

export const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);
