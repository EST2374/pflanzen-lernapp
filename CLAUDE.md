# Pflanzen-Lernapp – Hinweise für Claude

Lern-App für die Pflanzenkenntnis (GaLaBau, komplette sächsische Pflanzenliste; Z-Pflanzen = Zwischenprüfung, Filter Z/ohne Z).
React 19 + TypeScript + Vite, keine weiteren Abhängigkeiten, kein Backend.
Live: https://est2374.github.io/pflanzen-lernapp/ (GitHub Pages, deployt automatisch bei Push auf `main`).

**Sprache:** UI-Texte, Commits und Antworten an den Nutzer auf **Deutsch**. Code-Bezeichner englisch/kurz wie im Bestand.

## Befehle

| Zweck | Befehl |
|---|---|
| Dev-Server (Port 5173) | `npm run dev` |
| Typecheck | `npm run check` |
| Tests (Logik & Daten) | `npm test` |
| Produktions-Build (= CI) | `npm run build` |
| Galerie neu erzeugen | `npm run galerie` (nach Bildänderungen in `public/pflanzen-bilder/wiki/`) |

Tests: `tests/*.test.ts` mit dem eingebauten `node:test` (keine Extra-Abhängigkeit; `tests/hooks.mjs` übersetzt TS mit dem vorhandenen `typescript`). Sie prüfen Datenintegrität (M/V positionsgleich, keine Dubletten), Namens-/Antwortlogik (`src/names.ts`), Bildzuordnung per Dateiname, Saisons, Bildauswahl, Aussprache-Vergleich und localStorage-Robustheit. Neue reine Logik gehört in `src/*.ts` (nicht in `.tsx`), damit sie testbar ist. „Fertig“ heißt: `npm test` und `npm run build` laufen fehlerfrei; bei UI-Änderungen zusätzlich im Browser (auch Handy-Breite 375 px) angeschaut – siehe Skill `pruefen`.

## Struktur

- `src/data.ts` – **Pflanzendaten** als kompakte Strings je Gruppe: `D` (botanisch=deutsch, `;`-getrennt), `X` (Alternativnamen), `M` (Merkmale), `V` (Verwendung) – `M`/`V` sind **positionsgleich** zu `D` (Index!). Zwischenprüfungspflanzen tragen in `D` das Suffix `=Z` (`Acer campestre=Feld-Ahorn=Z`).
- `src/features.ts` – Prüfungsmodus Winter/Sommer, Saison-Ableitung, `SEASON_OVERRIDE`.
- `src/images.ts` – Bildzuordnung über Dateinamen, Uploads in IndexedDB.
- `src/util.ts` – Hilfen (`mix`, `rnd`, `withImages`, `variedImages`, `distractorsFor`, `loadChoice`/`loadKnown`, …).
- `src/credits.ts` – Bildnachweise aus `QUELLEN.txt` (alle Bilder), als `virtual:bildnachweise` bereitgestellt, erst beim Öffnen der Lightbox nachgeladen und dort angezeigt. Test prüft: jedes Bild hat einen Eintrag.
- `src/names.ts` – Namenslogik: `checkTyped` (Eintipp-Antworten), `shortBot`, `parseBotanicalParts`, `cleanPart`, `judgeSpeech`.
- `src/app/App.tsx` – Navigation, Filter, Quiz-Arten-Auswahl (`QuizType`).
- `src/app/games.tsx` – Quiz-Spiele (Suchspiel, Gattungsvergleich, Namensteile, Zuordnen), `Collage`.
- `src/app/cards.tsx` – Karteikarten + Namen-raten-Quiz; `extra.tsx` – Mikrofon-Übung; `list.tsx` – Pflanzenliste.
- `src/app/common.tsx` – gemeinsame Bausteine (`Pics`, `Tools`, `Verdict`, `NoImages`, `Select`).
- `src/style.css` – gesamtes Styling; Mobile-Regeln in `@media (max-width: 860px)` und `(hover: none)`.
- `public/pflanzen-bilder/wiki/` – Wikimedia-Bilder, Quellen in `QUELLEN.txt` (Pflicht bei neuen Bildern!), Anleitung `BILDER.md`, generierte `GALERIE.md`.
- `public/sw.js` – Service Worker (Offline). `vite.config.ts` – stellt Bildliste als `virtual:pflanzen-bilder` bereit.

## Konventionen

- Jedes Spiel bekommt `typeSelect` und rendert ihn in `<Tools>`; neue Runde über `make()` + `useState(make)`.
- Bilder immer mit Lupe/Lightbox vergrößerbar (`onZoom={openLightbox}` bzw. `Pics`) – auch mobil.
- Prüfungsmodus (`exam`) respektieren: Bilder über `imagesForExam` / `variedImages` holen.
- Mobile zuerst mitdenken: Touch hat kein Hover, Tap-Ziele ≥ 34 px.
- CSS-Selektoren eng halten (z. B. `.tile > span` statt `.tile span`), damit verschachtelte Elemente nicht erben.
- Keine neuen npm-Abhängigkeiten ohne Rückfrage.

## Workflow

- Nach abgeschlossener Änderung: `npm test` und `npm run build`, dann **direkt committen und auf `main` pushen** (keine Rückfrage nötig). Commit-Nachricht auf Deutsch.
- README.md „Funktionen“ aktualisieren, wenn eine sichtbare Funktion dazukommt.
- Skills in `.claude/skills/`: `neue-quiz-art`, `pflanze-hinzufuegen`, `bilder-ergaenzen`, `pruefen`. Agent `mobil-tester` für UI-Checks im Browser.
