"""Erzeugt public/pflanzen-bilder/wiki/GALERIE.md: alle Bilder je Pflanze als Vorschau.
Aufruf im Projektordner: python3 scripts/galerie.py"""
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W = ROOT / "public/pflanzen-bilder/wiki"

# Quellenangaben je Datei
meta = {
    f: (q, l)
    for f, q, _u, l in re.findall(
        r"^(\S+\.jpg)\n  Quelle: (.*)\n  Urheber: (.*)\n  Lizenz: (.*)$", (W / "QUELLEN.txt").read_text(), re.M
    )
}


def slug(t: str) -> str:
    t = t.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


# Pflanzen aus src/data.ts: Gruppe, botanischer und deutscher Name
D = re.search(r"const D: Record<string, string> = \{(.*?)\n\};", (ROOT / "src/data.ts").read_text(), re.S).group(1)
plants = []
for grp, body in re.findall(r'"([^"]+)": `([^`]*)`', D):
    for item in body.split(";"):
        b, d = (x.strip() for x in item.split("=")[:2])
        plants.append((grp, b, d, f"{slug(d)}-{slug(b)}"))

files_by_key = defaultdict(list)
for f in sorted(W.glob("*.jpg")):
    files_by_key[f.name.split("--")[0]].append(f.name)
total = sum(map(len, files_by_key.values()))

out = [
    "# Bildergalerie",
    "",
    f"{len(plants)} Pflanzen · {total} Bilder. Klick auf ein Bild öffnet die Datei – dort kannst du sie über "
    "**⋯ → Delete file** löschen oder über den Stift umbenennen. Anleitung: [BILDER.md](BILDER.md).",
    "",
    "❄️ = nur Winterprüfung · ☀️ = nur Sommerprüfung · ohne Zeichen = beide · "
    "Tipp: mit **Strg+F** nach einer Pflanze suchen.",
    "",
    "> Diese Seite wird nicht automatisch aktualisiert. Nach Änderungen neu erzeugen mit `python3 scripts/galerie.py`.",
    "",
]
missing = [(grp, b, d) for grp, b, d, key in plants if key not in files_by_key]
if missing:
    out += [f"## Noch ohne Bild ({len(missing)})", "",
            "Für diese Pflanzen gibt es noch kein Bild (bisher gesucht: Wikimedia Commons und iNaturalist, CC0/Public Domain sowie CC BY/BY-SA).", ""]
    out += [f"- {d} – *{b}* ({grp})" for grp, b, d in missing] + [""]
last = None
for grp, b, d, key in plants:
    files = files_by_key.pop(key, [])
    if grp != last:
        out += [f"## {grp}", ""]
        last = grp
    out += [f"### {d} – *{b}* ({len(files)})", ""]
    if not files:
        out += ["⚠️ noch kein Bild", ""]
        continue
    out.append("<table><tr>")
    for f in files:
        mark = " ❄️" if "-winter" in f else " ☀️" if "-sommer" in f else ""
        q, l = meta.get(f, ("", ""))
        link = f' · <a href="{q}">Quelle</a>' if q.startswith("http") else (" · eigenes Foto" if q else "")
        out.append(
            f'<td align="center" valign="top"><a href="{f}"><img src="{f}" width="150" alt="{d}"></a>'
            f"<br><sub>{l}{mark}{link}</sub></td>"
        )
    out += ["</tr></table>", ""]

rest = [f for fs in files_by_key.values() for f in fs]
if rest:
    out += ["## Nicht zugeordnet", "", "Diese Dateinamen passen zu keiner Pflanze:", ""]
    out += [f"- [{f}]({f})" for f in rest] + [""]

(W / "GALERIE.md").write_text("\n".join(out))
print(f"GALERIE.md: {len(plants)} Pflanzen, {total} Bilder, nicht zugeordnet: {len(rest)}")
