---
name: neue-quiz-art
description: Neue Quiz-Art bzw. neues Lernspiel zur Pflanzen-Lernapp hinzufügen (z. B. "füge ein Spiel hinzu, bei dem…").
---

1. Vorlage suchen in `src/app/games.tsx` (`SearchGame` für Bildkacheln, `PartsQuiz` für Eingabe, `GenusGame` für Gruppenvergleich).
2. Neue Komponente `export function XyzGame({ typeSelect }: { typeSelect: React.ReactNode })` in `games.tsx`:
   - `const { pool, exam, openLightbox } = useApp();`
   - Runde über `make()` erzeugen, `useState(make)`, nach „Weiter“ `setRound(make())`.
   - `<Tools>{typeSelect}</Tools>` oben, leerer Pool → `<NoImages />` oder Hinweis-Karte.
   - Bilder: `variedImages(p, exam, n)` + `<Collage … onZoom={openLightbox} />` oder `<Pics>`.
   - Auswertung mit `<Verdict ok={…} />`, „Weiter“-Button `className="pri" autoFocus`.
3. In `src/app/App.tsx`: Kürzel zu `type QuizType` hinzufügen, Option in `typeSelect`, Zweig im `quizType`-Ternary, Import ergänzen.
4. README.md „Funktionen“ ergänzen.
5. Skill `pruefen` ausführen, dann committen und pushen.
