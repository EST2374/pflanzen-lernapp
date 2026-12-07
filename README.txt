PFLANZENKENNTNIS LERNPROGRAMM - ANLEITUNG

1. Voraussetzung:
   Node.js muss auf deinem Computer installiert sein (kostenlos unter https://nodejs.org).

2. Referenzbilder hinzufügen:
   Lege deine Pflanzenbilder einfach in den Ordner:
   public/pflanzen-bilder/
   (z.B. acer-campestre.jpg oder Feld-Ahorn.png)

3. Einmalig einrichten & starten:
   Öffne ein Terminal (Eingabeaufforderung / PowerShell) in diesem Ordner und gib ein:

   npm install
   npm run dev

4. Im Browser öffnen:
   Klicke auf den angezeigten Link im Terminal (meist http://localhost:5173).

5. Neue Funktionen:
   - Prüfungsmodus (Karteikarten, Quiz, Zuordnen): "Alle", "Winterprüfung" oder "Sommerprüfung".
     Die Auswahl wird gespeichert; mit "Wechseln" oder der Taste W springst du zwischen Winter und Sommer.
     Winter = Gehölze + immergrüne Pflanzen, Sommer = alles mit Laub/Blüte (Nadelgehölze nur, wenn sommergrün).
     Eigene Zuordnungen sind in src/features.ts (SEASON_OVERRIDE) möglich.
     Bilder mit "winter", "knospe", "rinde", "zweig" im Dateinamen gelten als Winterbilder,
     "sommer", "bluete", "blatt", "frucht", "beere" als Sommerbilder.
   - Extra-Übung: Bilder einer Pflanze ansehen und ihren Namen per Mikrofon aussprechen
     (Google Chrome oder Edge, Mikrofon erlauben; Leertaste = Aufnahme, Enter = weiter).
     Wird nach je 10 Karteikarten/Quizfragen angeboten oder über "✨ Extra-Übung" gestartet.
   - Pro Durchgang werden zufällig 1–5 Bilder einer Pflanze gezeigt, möglichst nicht dieselbe Auswahl wie zuvor.

6. Aufbau (React + TypeScript + Vite):
   src/main.tsx          Einstieg
   src/app/App.tsx       Layout, Seitenleiste, Filter, Navigation
   src/app/cards.tsx     Karteikarten, Quiz "Namen raten"
   src/app/games.tsx     Suchspiel, Namensteile, Zuordnen
   src/app/extra.tsx     Extra-Übung mit Mikrofon
   src/app/list.tsx      Pflanzenliste mit Bildverwaltung
   src/data.ts           Pflanzendaten
   src/features.ts       Prüfungsmodus, Bildauswahl
   src/speech.ts         Spracherkennung
   src/images.ts         Bilder zuordnen, hochladen, verschieben
   vite.config.ts        liest public/pflanzen-bilder/ (inkl. Unterordner) ein
