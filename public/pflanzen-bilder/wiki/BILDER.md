# Bilder verwalten

👉 **Alle Bilder auf einen Blick: [GALERIE.md](GALERIE.md)**

Alles geht direkt hier auf GitHub im Browser. Nach jedem Commit ist die Lern-App nach ca. 2 Minuten aktualisiert:
https://est2374.github.io/pflanzen-lernapp/

## Bild hinzufügen

1. In diesem Ordner (`public/pflanzen-bilder/wiki/`) oben rechts auf **Add file → Upload files** klicken.
2. Bilder hineinziehen.
3. Unten auf **Commit changes** klicken.

## Dateiname = Zuordnung

Die App ordnet ein Bild über den Dateinamen der Pflanze zu (Groß-/Kleinschreibung egal):

| Beispiel | Bedeutung |
|---|---|
| `acer-campestre.jpg` | botanischer Name |
| `Acer campestre 2.jpg` | mehrere Bilder einer Pflanze: einfach durchnummerieren |
| `feldahorn.jpg` | deutscher Name geht auch |
| `acer-campestre--winter.jpg` | nur in der **Winterprüfung** zeigen (Knospen, Rinde, Habitus) |
| `acer-campestre--sommer.jpg` | nur in der **Sommerprüfung** zeigen (Blätter, Blüten, Früchte) |

Ohne `--winter`/`--sommer` erscheint das Bild in beiden Prüfungsmodi.

## Bild löschen oder umbenennen

- **Löschen:** Datei anklicken → oben rechts **⋯ → Delete file** → committen.
- **Falsch zugeordnet:** Datei anklicken → Stift-Symbol → Dateinamen ändern → committen.

## Kontrolle

In der App unter **Liste** stehen alle Bilder je Pflanze. Ein Bild, das dort nirgends auftaucht, hat keinen eindeutigen Dateinamen. Dann den Namen genauer machen, z. B. die Art mit angeben.

## Bitte beachten

- **Urheberrecht:** Die Seite ist öffentlich. Nur eigene Fotos oder frei nutzbare Bilder verwenden (z. B. von Wikimedia Commons oder iNaturalist): bevorzugt **CC0** oder **Public Domain**, wenn es keins gibt auch **CC BY** oder **CC BY-SA** – keine CC BY-NC, CC BY-ND oder Bilder ohne Lizenzangabe. Urheber, Quelle und Lizenz in `QUELLEN.txt` nachtragen. Keine doppelten Bilder (gleiche Datei unter anderem Namen).
- **Größe:** möglichst unter ca. 500 KB (z. B. 1200 px breit), sonst lädt die App auf dem Handy langsam.
- **Format:** `.jpg`, `.png` oder `.webp`.
