# Perudo – Spielregeln

## Material und Ziel
- 2–6 Spieler, jeder hat zu Beginn 5 Würfel
- Ziel: als letzter Spieler noch Würfel zu haben

## Ablauf einer Runde
1. Alle Spieler würfeln gleichzeitig verdeckt. Jeder sieht nur seine eigenen Würfel.
2. Der Startspieler macht ein Gebot: eine **Anzahl** und eine **Augenzahl**, z. B. «vier Dreier».
   Das bedeutet: Auf dem ganzen Tisch (alle Spieler zusammen) liegen **mindestens** vier Dreier.
3. Danach ist der nächste Spieler im Uhrzeigersinn dran. Er kann:
   - **Erhöhen** (siehe unten), oder
   - **«Dudo!»** rufen: Er glaubt, das letzte Gebot stimmt nicht.
4. Die Runde endet mit Dudo (oder Calza, siehe Zusatzregeln).

## Einer sind Joker («Pacos»)
- Würfel mit einer 1 zählen bei jedem Gebot als die gebotene Augenzahl mit.
- Beispiel: Gebot «vier Dreier». Auf dem Tisch liegen zwei Dreier und zwei Einer → 4 → das Gebot stimmt.

## Erhöhen
Ein neues Gebot muss höher sein als das alte. Erlaubt ist:
- **höhere Anzahl**, Augenzahl frei wählbar (z. B. «vier Dreier» → «fünf Zweier»), oder
- **gleiche Anzahl, höhere Augenzahl** (z. B. «vier Dreier» → «vier Fünfer»)

## Dudo – Aufdecken
- Alle Würfel werden aufgedeckt. Gezählt werden die gebotene Augenzahl plus alle Einer.
- **Weniger als geboten:** Der Spieler, der das Gebot gemacht hat, verliert einen Würfel.
- **Gleich viele oder mehr:** Der Spieler, der Dudo gerufen hat, verliert einen Würfel.
- Wer einen Würfel verloren hat, beginnt die nächste Runde.
- Wer keine Würfel mehr hat, scheidet aus. Ist der Startspieler ausgeschieden, beginnt der nächste Spieler.

## Spielende
Der letzte Spieler mit Würfeln gewinnt.

---

# Zusatzregeln (erst später einbauen)

## Gebote auf Pacos (Einer)
- Das erste Gebot einer Runde darf **nicht** auf Einer sein (Ausnahme: Palifico).
- Wechsel **auf** Einer: Anzahl halbieren und aufrunden.
  Beispiel: «sieben Vierer» → mindestens «vier Einer».
- Wechsel **von** Einern zurück auf eine andere Zahl: Anzahl verdoppeln plus 1.
  Beispiel: «drei Einer» → mindestens «sieben Vierer».
- Bei Geboten auf Einer werden nur Einer gezählt.

## Calza
- Statt Dudo kann ein Spieler «Calza» rufen: Er glaubt, das Gebot stimmt **genau**.
- Calza darf nicht der Spieler rufen, der das Gebot gemacht hat.
- **Genau richtig:** Der Calza-Rufer bekommt einen Würfel zurück (höchstens 5).
- **Falsch:** Der Calza-Rufer verliert einen Würfel.
- Der Calza-Rufer beginnt die nächste Runde.

## Palifico
- Wenn ein Spieler zum ersten Mal auf **einen einzigen Würfel** fällt, wird die nächste Runde eine Palifico-Runde. Er beginnt sie.
- In der Palifico-Runde:
  - Einer sind **keine** Joker.
  - Der Startspieler darf auch auf Einer bieten.
  - Die Augenzahl darf nicht gewechselt werden, nur die Anzahl wird erhöht.
    (Ausnahme: Spieler, die selbst nur noch einen Würfel haben, dürfen die Augenzahl ändern.)
- Jeder Spieler löst Palifico nur einmal pro Spiel aus.

---

# Computergegner (einfache Strategie)
- Ein Bot zählt seine eigenen passenden Würfel (gebotene Zahl + Einer).
- Für fremde Würfel schätzt er: Anzahl fremde Würfel ÷ 3 (Wahrscheinlichkeit für «passt» ist 1/3).
- Erwartung = eigene passende Würfel + fremde Würfel ÷ 3
- Ist das letzte Gebot deutlich höher als die Erwartung → **Dudo**.
- Sonst → **erhöhen**, bevorzugt auf eine Augenzahl, von der er selbst viele hat.
- Etwas Zufall einbauen, damit die Bots nicht immer gleich spielen und auch mal bluffen.
