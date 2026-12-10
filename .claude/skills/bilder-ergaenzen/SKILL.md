---
name: bilder-ergaenzen
description: Pflanzenbilder für die Lern-App hinzufügen, umbenennen oder entfernen (public/pflanzen-bilder/wiki).
---

Regeln stehen in `public/pflanzen-bilder/wiki/BILDER.md` – zuerst lesen.

- Nur eigene Fotos (`--fotoN`, Quelle „eigenes Foto“, EXIF/GPS mit `-strip` entfernen) oder frei nutzbare Bilder (Wikimedia Commons, iNaturalist → `--inatN`): bevorzugt **CC0/Public Domain**, nur wenn es keins gibt **CC BY** oder **CC BY-SA** (Lizenz genau mit Version eintragen) – kein CC BY-NC/BY-ND, keine ohne Lizenzangabe, keine Duplikate. Für **jedes** Bild Eintrag in `QUELLEN.txt` im bestehenden Format (Datei, Quelle, Urheber, Lizenz).
- Dateiname: `deutsch-botanisch--id-840sq.jpg` wie im Bestand; `--winter`/`--sommer` für Prüfungsmodus.
- Quadratisch zuschneiden, ca. 840 px, < 500 KB.
- Heruntergeladene Dateien in eigenes leeres Verzeichnis im Scratchpad, erst prüfen, dann verschieben.
- Danach `npm run galerie` und prüfen, dass jedes Bild genau einer Pflanze zugeordnet wird (in der App unter Liste).
- Dann committen und pushen.
