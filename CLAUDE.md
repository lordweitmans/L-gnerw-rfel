# Perudo – Schulprojekt

Wir programmieren das Würfel-Bluffspiel Perudo als Browser-Spiel.
Die Spielregeln stehen in `regeln.md`. Halte dich genau an diese Regeln.

## Wer wir sind
- Schulklasse, wenig Programmiererfahrung
- Zeit: 10 Lektionen à 45 Minuten
- Wir wollen den Code verstehen, nicht nur benutzen

## Technik
- Nur HTML, CSS und JavaScript (Vanilla JS)
- Keine Frameworks, keine Libraries, kein npm, kein Build-Schritt
- Dateien: `index.html`, `style.css`, `game.js` (bei Bedarf weitere JS-Dateien)
- Das Spiel muss durch Öffnen von `index.html` im Browser laufen
- Veröffentlichung über GitHub Pages (Hauptbranch, Root-Ordner)

## Spielaufbau
- 1 menschlicher Spieler gegen 3 Computergegner (Anzahl später einstellbar: 1–5)
- Nur die eigenen Würfel sind sichtbar, die der Gegner erst beim Aufdecken
- Computergegner machen ihre Züge mit Pause (ca. 2,5 Sekunden), damit man mitlesen kann
- Nach dem Aufdecken zeigt ein Popup, was passiert ist; die nächste Runde beginnt erst nach Klick auf «Weiter»
- Ein Protokoll zeigt alle Gebote und Ergebnisse des ganzen Spiels

## Code-Regeln
- Alle Texte im Spiel auf Deutsch
- Variablen und Funktionen auf Englisch, Kommentare auf Deutsch
- Kurze, einfache Funktionen mit einem Kommentar, was sie tun
- Spiellogik (Regeln prüfen, Würfel zählen) getrennt von der Anzeige (HTML ändern)
- Lieber einfacher und verständlicher Code als besonders cleverer Code

## Arbeitsweise
- Immer nur den Schritt umsetzen, der verlangt wird. Keine Zusatzfunktionen ohne Nachfrage
- Nach jeder Änderung kurz und einfach erklären, was geändert wurde und wo
- Bei Unklarheiten bei den Regeln nachfragen, nicht raten
- Änderungen mit einer kurzen deutschen Commit-Nachricht committen

## Reihenfolge (Lektionenplan)
1. Grundgerüst: Würfeln, eigene Würfel anzeigen
2. Gebote abgeben und erhöhen, Dudo, Einer als Joker, Würfel verlieren, Gewinner
3. Computergegner mit einfacher Strategie
4. Design: Würfel-Grafiken, Becher, Spieltisch
5. Zusatzregeln: Gebote auf Pacos, Calza, Palifico
6. Testen und Fehler beheben
7. Veröffentlichen auf GitHub Pages
