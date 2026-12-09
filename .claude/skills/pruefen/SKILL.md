---
name: pruefen
description: Änderung an der Pflanzen-Lernapp prüfen – Build, und bei UI-Änderungen Sichtprüfung im Browser auf Desktop und Handy-Breite. Nach jeder Code-Änderung vor dem Commit verwenden.
---

1. `npm test` und `npm run build` – müssen fehlerfrei durchlaufen (entspricht der CI für GitHub Pages). Bei neuer/geänderter Logik in `src/*.ts` passende Tests in `tests/` ergänzen.
2. Nur bei UI-/CSS-Änderungen:
   - Dev-Server über Konfiguration `dev` aus `.claude/launch.json` starten (Port 5173).
   - Betroffene Ansicht öffnen (Navigation: Karten, Quiz, Zuordnen, Liste; Quiz-Art über „Quiz-Art“-Auswahl).
   - Desktop-Screenshot, dann Viewport `mobile` (375×812), neu laden, erneut prüfen. Danach Viewport zurück auf `desktop`.
   - Achten auf: Lupe 🔍 sichtbar und antippbar, nichts abgeschnitten, Bottom-Navigation verdeckt nichts, Konsole ohne Fehler.
   - Für aufwendige Checks den Agenten `mobil-tester` nutzen.
3. Ergebnis knapp berichten; was nicht geprüft werden konnte, ausdrücklich nennen.
