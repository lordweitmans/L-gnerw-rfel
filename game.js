// ===== Spieldaten =====

// Anzahl Würfel, die jeder Spieler zu Beginn hat
const START_DICE = 5;

// Liste aller Spieler: Spieler 0 ist der Mensch, die anderen sind Computergegner
const players = [
  { name: "Du", dice: [] },
  { name: "Computer 1", dice: [] },
  { name: "Computer 2", dice: [] },
  { name: "Computer 3", dice: [] }
];

// ===== Spiellogik =====

// Wirft einen einzelnen Würfel und gibt eine Zahl von 1 bis 6 zurück
function rollDie() {
  return Math.floor(Math.random() * 6) + 1;
}

// Wirft eine bestimmte Anzahl Würfel und gibt sie als Liste zurück
function rollDice(count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(rollDie());
  }
  return result;
}

// Lässt alle Spieler neu würfeln
function rollAllPlayers() {
  for (const player of players) {
    player.dice = rollDice(START_DICE);
  }
}

// ===== Anzeige =====

// Zeigt die eigenen Würfel (Spieler 0) auf der Seite an
function showMyDice() {
  const container = document.getElementById("my-dice");
  container.innerHTML = "";
  for (const value of players[0].dice) {
    const dieElement = document.createElement("span");
    dieElement.className = "die";
    dieElement.textContent = value;
    container.appendChild(dieElement);
  }
}

// Zeigt die Gegner an, aber nur wie viele Würfel sie haben (nicht welche)
function showOpponents() {
  const container = document.getElementById("opponents");
  container.innerHTML = "";
  for (let i = 1; i < players.length; i++) {
    const opponentElement = document.createElement("div");
    opponentElement.className = "opponent";
    opponentElement.textContent = players[i].name + ": " + players[i].dice.length + " Würfel (verdeckt)";
    container.appendChild(opponentElement);
  }
}

// Wird beim Klick auf «Würfeln» ausgeführt: würfeln und Anzeige erneuern
function onRollClick() {
  rollAllPlayers();
  showMyDice();
  showOpponents();
}

// ===== Start =====

document.getElementById("roll-button").addEventListener("click", onRollClick);
