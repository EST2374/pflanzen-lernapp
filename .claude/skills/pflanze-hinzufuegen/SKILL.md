---
name: pflanze-hinzufuegen
description: Pflanze in der Pflanzen-Lernapp hinzufügen, umbenennen oder Merkmale/Verwendung/Alternativnamen ändern (src/data.ts).
---

Daten liegen in `src/data.ts` als `;`- bzw. `|`-getrennte Strings je Gruppe.

**Wichtig – Positionsgleichheit:** `M[gruppe]` (Merkmale) und `V[gruppe]` (Verwendung) sind `|`-Listen, deren n-ter Eintrag zur n-ten Pflanze in `D[gruppe]` gehört. Wer in `D` einfügt/löscht, muss an **derselben Stelle** in `M` und `V` einfügen/löschen.

1. `D[gruppe]`: `Botanischer Name=Deutscher Name` alphabetisch an der richtigen Stelle einfügen.
2. Gleiche Position in `M[gruppe]` und `V[gruppe]` ergänzen.
3. Optional `X`: `Botanisch=Alternativ1/Alternativ2`. Zwischenprüfungspflanzen (in der Liste mit „Z“) bekommen in `D` das Suffix `=Z`, z. B. `Acer campestre=Feld-Ahorn=Z`.
4. Saison wird automatisch aus Merkmalen abgeleitet; sonst `SEASON_OVERRIDE` in `src/features.ts`.
5. Kontrolle: kleines Node-/Python-Snippet, das je Gruppe die Anzahl der Einträge in D, M, V vergleicht – müssen gleich sein.
6. Bilder ergänzen → Skill `bilder-ergaenzen`. Dann `pruefen`, committen, pushen.
