/* Aussprache-Check per Mikrofon (Web Speech API, Deutsch). */

export type SpeechVerdict = "hit" | "close" | "miss";

/** Normalisiert für den Aussprachevergleich: Umlaute, Schreibvarianten und Lautähnlichkeiten angleichen. */
export function phoneticKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/'[^']*'/g, " ")
    .replace(/\b(subsp|ssp|var|sect|in sorten)\b\.?/g, " ")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/c(?=[eiy])/g, "z").replace(/s(?=[aeiou])/g, "z")
    .replace(/(?:er|ah|ar)\b/g, "a") // deutsche Endung: "Acer" klingt wie "Aza"
    .replace(/[^a-z]/g, "")
    .replace(/ae/g, "e").replace(/oe/g, "e").replace(/ue/g, "i")
    .replace(/ph/g, "f").replace(/th/g, "t").replace(/rh/g, "r")
    .replace(/sch/g, "s").replace(/ch/g, "k").replace(/ck/g, "k").replace(/qu/g, "kw")
    .replace(/c(?=[eiy])/g, "z").replace(/c/g, "k")
    .replace(/tz/g, "z").replace(/ts/g, "z").replace(/x/g, "ks")
    .replace(/y/g, "i").replace(/v/g, "f").replace(/w/g, "f").replace(/dt/g, "t").replace(/d$/, "t")
    .replace(/h/g, "")
    .replace(/(.)\1+/g, "$1");
}

const lev = (a: string, b: string): number => {
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length];
};

/** Ähnlichkeit 0–1 zweier Begriffe nach Lautangleichung. */
export function similarity(a: string, b: string): number {
  const x = phoneticKey(a);
  const y = phoneticKey(b);
  return !x || !y ? 0 : 1 - lev(x, y) / Math.max(x.length, y.length);
}

/** Bester Treffer über alle Erkennungs-Alternativen und Zielbegriffe. */
export function bestMatch(alternatives: string[], targets: string[]) {
  let best = { score: 0, heard: alternatives[0] || "", target: targets[0] || "" };
  for (const h of alternatives) {
    // auch einzelne Wörter / Wortpaare prüfen, falls jemand "äh, Acer" sagt
    const words = h.split(/\s+/);
    const parts = [h, ...words, ...words.slice(1).map((w, i) => `${words[i]} ${w}`)];
    for (const part of parts)
      for (const t of targets) {
        const score = similarity(part, t);
        if (score > best.score) best = { score, heard: h, target: t };
      }
  }
  return best;
}

export const verdictOf = (score: number): SpeechVerdict => (score >= 0.85 ? "hit" : score >= 0.6 ? "close" : "miss");

const SRClass: any =
  typeof window !== "undefined" ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;

export const speechSupported = (): boolean => !!SRClass;

let active: any = null;

const isChromeOrEdge = (): boolean => {
  const brands: string[] = ((navigator as any).userAgentData?.brands || []).map((b: any) => b.brand);
  return brands.some((b) => /Google Chrome|Microsoft Edge/.test(b)) || /Edg\//.test(navigator.userAgent);
};

const ERRORS: Record<string, string> = {
  "not-allowed": "Kein Zugriff aufs Mikrofon. Bitte über das Schloss-Symbol in der Adressleiste erlauben.",
  "service-not-allowed": "Spracherkennung ist in diesem Browser blockiert.",
  "no-speech": "Nichts gehört. Bitte noch einmal deutlich sprechen.",
  "audio-capture": "Kein Mikrofon gefunden. Eingabegerät prüfen.",
  aborted: "Aufnahme abgebrochen.",
  "language-not-supported": "Deutsch wird von der Spracherkennung nicht unterstützt.",
};

/** Startet die Spracherkennung (de-DE) und liefert alle Alternativen oder eine verständliche Fehlermeldung. */
export function listen(onResult: (alts: string[]) => void, onError: (msg: string) => void, onEnd: () => void): void {
  if (!SRClass) {
    onError("Spracherkennung wird von diesem Browser nicht unterstützt – bitte Google Chrome oder Edge verwenden.");
    return onEnd();
  }
  if (!window.isSecureContext) {
    onError("Mikrofon funktioniert nur über https:// oder localhost.");
    return onEnd();
  }
  stopListening();
  const r = new SRClass();
  active = r;
  r.lang = "de-DE";
  r.interimResults = false;
  r.maxAlternatives = 5;
  let got = false;
  r.onresult = (e: any) => {
    got = true;
    const res = e.results[0];
    const alts: string[] = [];
    for (let i = 0; i < res.length; i++) alts.push(res[i].transcript.trim());
    onResult(alts);
  };
  r.onerror = (e: any) => {
    got = true;
    onError(
      e.error === "network"
        ? isChromeOrEdge()
          ? "Spracherkennungs-Dienst nicht erreichbar. Internet, VPN oder Adblocker prüfen."
          : "Dieser Browser hat keinen Zugang zum Google-Spracherkennungs-Dienst. Bitte Google Chrome oder Edge verwenden."
        : ERRORS[e.error] || `Fehler bei der Spracherkennung (${e.error}).`
    );
  };
  r.onend = () => {
    active = null;
    if (!got) onError("Nichts erkannt. Bitte erneut versuchen.");
    onEnd();
  };
  try {
    r.start();
  } catch {
    onError("Spracherkennung konnte nicht gestartet werden.");
    onEnd();
  }
}

export function stopListening(): void {
  try {
    active?.abort();
  } catch {}
  active = null;
}
