# Pflanzenkenntnis – Lernapp (GaLaBau)

Lernprogramm für die Pflanzenkenntnis im Garten- und Landschaftsbau
(alle 391 Pflanzen der sächsischen Pflanzenliste, Stand 1. Oktober 2017; die 152 Z-Pflanzen sind Stoff der Zwischenprüfung).

> Dieses Projekt habe ich für einen Kollegen gebaut, damit er sich auf seine Prüfung im
> Garten- und Landschaftsbau vorbereiten kann.

**Online nutzen:** https://est2374.github.io/pflanzen-lernapp/ – ohne Installation, einfach im Browser öffnen.

**Funktionen:** Karteikarten mit „Kann ich“-/„Kann ich nicht“-Stapeln, Quiz (Namen raten, Suchspiel, Arten einer Gattung vergleichen, Namensteile), Zuordnen,
Extra-Übung mit Aussprache per Mikrofon, Pflanzenliste mit Bildverwaltung,
Prüfungsmodus Winter/Sommer, Filter Z-Pflanzen (Zwischenprüfung) / ohne Z (Abschlussprüfung).

## Starten

```bash
npm install
npm run dev
```

Die Mikrofon-Übung braucht Google Chrome oder Microsoft Edge.

Tests (Pflanzendaten, Antwort- und Namenslogik, Bildzuordnung) laufen ohne Zusatzpakete mit `npm test`
(Node ≥ 22.15) und automatisch vor jedem Deploy.

Hallo hier ist Jakob

## Bilder

- `public/pflanzen-bilder/wiki/` – Bilder von Wikimedia Commons und iNaturalist – vorrangig
  gemeinfrei (CC0 oder Public Domain), sonst CC BY oder CC BY-SA, dazu eigene Fotos (`--foto`), ebenfalls unter CC0. Urheber, Quelle und Lizenz jedes Bildes stehen in
  [`QUELLEN.txt`](public/pflanzen-bilder/wiki/QUELLEN.txt). Die Bilder wurden zugeschnitten und verkleinert. Bei CC-BY-Bildern zeigt die App Urheber, Lizenz und Quelle in der Großansicht (Daten aus `QUELLEN.txt`, `src/credits.ts`).
  Sie stehen **nicht** unter der Lizenz des Codes, sondern unter ihrer jeweiligen Lizenz.
- Eigene Bilder direkt in `public/pflanzen-bilder/` werden automatisch zugeordnet,
  aber per `.gitignore` **nicht** ins Repository übernommen.

Mehr Details in [`README.txt`](README.txt).

