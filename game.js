// =====================================================================
// SPIELDATEN
// =====================================================================

// Die Computergegner: Name, Profilbild (Emoji) und Hintergrundfarbe des Bildes
const BOTS = [
  { name: "Elena", avatar: "🦊", color: "#e07a3f" },
  { name: "Bruno", avatar: "🐻", color: "#8a5a3b" },
  { name: "Maja",  avatar: "🦉", color: "#6b5ca5" },
  { name: "Lukas", avatar: "🐯", color: "#d9a326" },
  { name: "Tara",  avatar: "🐸", color: "#3f9a5a" }
];

// Profilbilder, aus denen der menschliche Spieler eines auswählen kann
const HUMAN_AVATARS = ["😎", "🐼", "🦁", "🐧", "🦄", "🐙", "🤠", "👽", "🐲", "🐨"];

// Hintergrundfarbe für das Profilbild des Menschen
const HUMAN_COLOR = "#2f7fc1";

// Das Profilbild, das der Mensch gerade ausgewählt hat
let chosenAvatar = HUMAN_AVATARS[0];

// Wartezeit, bevor ein Computergegner seinen Zug macht (in Millisekunden)
const BOT_DELAY = 2500;

// Wartezeit zwischen den Spielern beim Aufdecken
const REVEAL_DELAY = 2000;

// true = alle Würfel beim nächsten Zeichnen mit Animation anzeigen (nur Anzeige)
let animateDice = false;

// Nummer des Spielers, dessen Würfel gerade aufgedeckt werden (nur Anzeige)
let animatePlayerIndex = null;

// true = die neueste Sprechblase beim nächsten Zeichnen aufspringen lassen (nur Anzeige)
let animateSpeech = false;

// Der ganze Spielzustand an einem Ort
const state = {
  players: [],
  rules: { pacos: false, calza: false, palifico: false },
  turnIndex: 0,          // Wer ist gerade am Zug?
  starterIndex: 0,       // Wer hat die Runde begonnen?
  currentBid: null,      // Letztes Gebot: { qty, face, playerIndex }
  isPalificoRound: false,
  revealAll: false,      // true = es wird gerade aufgedeckt, niemand darf ziehen
  gameOver: false,
  nextRound: null,       // Wer beginnt nach «Weiter»: { starter, palifico }
  lastSpeaker: null      // Wer hat zuletzt etwas gesagt? (für die Sprechblase)
};

// Alle HTML-Elemente, die wir brauchen
const el = {
  setupScreen: document.getElementById("setupScreen"),
  gameScreen: document.getElementById("gameScreen"),
  btnReset: document.getElementById("btnReset"),
  playerCount: document.getElementById("playerCount"),
  avatarChoice: document.getElementById("avatarChoice"),
  rulePacos: document.getElementById("rulePacos"),
  ruleCalza: document.getElementById("ruleCalza"),
  rulePalifico: document.getElementById("rulePalifico"),
  btnStart: document.getElementById("btnStart"),
  btnAllRules: document.getElementById("btnAllRules"),
  currentBidText: document.getElementById("currentBidText"),
  turnInfo: document.getElementById("turnInfo"),
  roundTags: document.getElementById("roundTags"),
  humanControls: document.getElementById("humanControls"),
  bidQty: document.getElementById("bidQty"),
  bidFace: document.getElementById("bidFace"),
  btnBid: document.getElementById("btnBid"),
  btnDudo: document.getElementById("btnDudo"),
  btnCalza: document.getElementById("btnCalza"),
  errorMsg: document.getElementById("errorMsg"),
  resultPopup: document.getElementById("resultPopup"),
  popupTitle: document.getElementById("popupTitle"),
  popupText: document.getElementById("popupText"),
  btnContinue: document.getElementById("btnContinue"),
  btnRules: document.getElementById("btnRules"),
  btnSound: document.getElementById("btnSound"),
  rulesPopup: document.getElementById("rulesPopup"),
  btnCloseRules: document.getElementById("btnCloseRules"),
  playersBoard: document.getElementById("playersBoard"),
  logBox: document.getElementById("logBox")
};

// =====================================================================
// SPIELLOGIK (Regeln prüfen, Würfel zählen – ändert kein HTML)
// =====================================================================

// Wirft eine bestimmte Anzahl Würfel und gibt sie als Liste zurück
function rollDice(count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(Math.floor(Math.random() * 6) + 1);
  }
  return result;
}

// Gibt alle Spieler zurück, die noch Würfel haben
function activePlayers() {
  return state.players.filter(p => p.dice.length > 0);
}

// Gibt die Nummer des nächsten Spielers zurück, der noch Würfel hat
function nextActiveIndex(fromIdx) {
  const n = state.players.length;
  let idx = (fromIdx + 1) % n;
  while (state.players[idx].dice.length === 0) {
    idx = (idx + 1) % n;
  }
  return idx;
}

// Zählt alle Würfel auf dem Tisch
function totalDiceCount() {
  let total = 0;
  for (const p of state.players) {
    total += p.dice.length;
  }
  return total;
}

// Sind Einer in dieser Runde Joker? (Immer, ausser in der Palifico-Runde)
function onesAreWild() {
  return !state.isPalificoRound;
}

// Passt ein Würfel zur gebotenen Augenzahl? (Einer zählen als Joker mit)
function diceMatches(value, face) {
  if (value === face) return true;
  return value === 1 && face !== 1 && onesAreWild();
}

// Zählt, wie viele Würfel aller Spieler zur Augenzahl passen
function countMatchingDice(face) {
  let total = 0;
  for (const p of state.players) {
    for (const d of p.dice) {
      if (diceMatches(d, face)) total++;
    }
  }
  return total;
}

// Normales Erhöhen: höhere Anzahl, oder gleiche Anzahl und höhere Augenzahl
function isHigherBid(newQty, newFace, prev) {
  if (newQty > prev.qty) return true;
  return newQty === prev.qty && newFace > prev.face;
}

// Prüft ein Gebot. Gibt null zurück, wenn es erlaubt ist, sonst eine Fehlermeldung
function isBidValid(newQty, newFace, playerIdx) {
  if (!Number.isInteger(newQty) || newQty < 1) return "Anzahl muss mindestens 1 sein.";
  if (![1, 2, 3, 4, 5, 6].includes(newFace)) return "Ungültige Augenzahl.";

  const prev = state.currentBid;

  // Palifico-Runde: Einer sind keine Joker, die Augenzahl ist festgelegt
  if (state.isPalificoRound) {
    if (!prev) return null; // Der Startspieler darf alles bieten, auch Einer
    const hasOneDie = state.players[playerIdx].dice.length === 1;
    if (newFace !== prev.face && !hasOneDie) {
      return `In Palifico darf die Augenzahl (${faceName(prev.face)}) nicht geändert werden.`;
    }
    if (isHigherBid(newQty, newFace, prev)) return null;
    return "Gebot muss höher sein als das bisherige Gebot.";
  }

  // Gebote auf Einer gibt es nur mit der Zusatzregel «Pacos»
  if (newFace === 1 && !state.rules.pacos) {
    return "Gebote auf Einer sind nur mit der Zusatzregel «Pacos» erlaubt.";
  }

  // Erstes Gebot einer Runde
  if (!prev) {
    if (newFace === 1) return "Das erste Gebot einer Runde darf nicht auf Einer sein.";
    return null;
  }

  const prevIsOne = prev.face === 1;
  const newIsOne = newFace === 1;

  // Wechsel auf Einer: Anzahl halbieren und aufrunden
  if (!prevIsOne && newIsOne) {
    const minOnes = Math.ceil(prev.qty / 2);
    if (newQty >= minOnes) return null;
    return `Für den Wechsel auf Einer sind mindestens ${minOnes} Einer nötig.`;
  }

  // Wechsel von Einern zurück auf eine andere Zahl: Anzahl verdoppeln plus 1
  if (prevIsOne && !newIsOne) {
    const minOther = prev.qty * 2 + 1;
    if (newQty >= minOther) return null;
    return `Nach ${prev.qty} Einern sind mindestens ${minOther} andere Würfel nötig.`;
  }

  // Beide Gebote auf Einer: Anzahl muss steigen
  if (prevIsOne && newIsOne) {
    if (newQty > prev.qty) return null;
    return "Anzahl der Einer muss erhöht werden.";
  }

  // Normales Erhöhen
  if (isHigherBid(newQty, newFace, prev)) return null;
  return "Neues Gebot muss eine höhere Anzahl oder bei gleicher Anzahl eine höhere Augenzahl haben.";
}

// Prüft, ob ein Spieler jetzt eine Palifico-Runde auslöst (zum ersten Mal nur 1 Würfel)
function checkPalifico(playerIdx) {
  const player = state.players[playerIdx];
  if (!state.rules.palifico) return false;
  if (player.dice.length !== 1 || player.usedPalifico) return false;
  player.usedPalifico = true;
  return true;
}

// =====================================================================
// COMPUTERGEGNER (entscheidet nur, ändert kein HTML)
// =====================================================================

// Zählt, wie viele eigene Würfel des Bots zur Augenzahl passen
function countOwnMatching(bot, face) {
  return bot.dice.filter(d => diceMatches(d, face)).length;
}

// Wählt das erste Gebot einer Runde: die Augenzahl, von der der Bot viele hat
function chooseFirstBid(bot) {
  const foreignDice = totalDiceCount() - bot.dice.length;
  let bestFace = 2;
  let bestScore = -1;
  for (let f = 1; f <= 6; f++) {
    if (f === 1 && !state.isPalificoRound) continue; // Erstes Gebot nicht auf Einer
    const score = countOwnMatching(bot, f) + Math.random() * 1.2;
    if (score > bestScore) {
      bestScore = score;
      bestFace = f;
    }
  }
  const own = bot.dice.filter(d => d === bestFace).length || 1;
  const bluff = Math.random() < 0.25 ? 1 : 0;
  const qty = Math.max(1, Math.round(own + foreignDice / 3 + bluff));
  return { type: "bid", qty: qty, face: bestFace };
}

// Sucht ein erlaubtes höheres Gebot, bevorzugt auf eine Augenzahl, von der der Bot viele hat
function chooseRaise(bot) {
  const bid = state.currentBid;
  const botIdx = bot.id;

  // In Palifico (mit mehr als 1 Würfel) nur die Anzahl erhöhen
  if (state.isPalificoRound && bot.dice.length > 1) {
    return { type: "bid", qty: bid.qty + 1, face: bid.face };
  }

  let best = null;
  let bestScore = -Infinity;
  for (let f = 1; f <= 6; f++) {
    for (let q = bid.qty; q <= bid.qty + 3; q++) {
      if (isBidValid(q, f, botIdx) !== null) continue; // Gebot nicht erlaubt
      const score = countOwnMatching(bot, f) - q * 0.4 + Math.random();
      if (score > bestScore) {
        bestScore = score;
        best = { type: "bid", qty: q, face: f };
      }
    }
  }
  return best;
}

// Entscheidet den Zug eines Bots: { type: "bid" | "dudo" | "calza", ... }
function chooseBotAction(bot) {
  if (!state.currentBid) return chooseFirstBid(bot);

  const bid = state.currentBid;
  const foreignDice = totalDiceCount() - bot.dice.length;
  const wild = onesAreWild() && bid.face !== 1;
  const prob = wild ? 2 / 6 : 1 / 6;
  const expected = countOwnMatching(bot, bid.face) + foreignDice * prob;
  const bluffFactor = (Math.random() - 0.45) * 1.4; // Zufall & Bluff

  // Calza, wenn das Gebot genau der Erwartung entspricht (selten)
  if (state.rules.calza && bid.qty === Math.round(expected) && Math.random() < 0.15) {
    return { type: "calza" };
  }

  // Dudo, wenn das Gebot deutlich über der Erwartung liegt
  if (bid.qty > expected + 1.15 + bluffFactor) {
    return { type: "dudo" };
  }

  // Sonst erhöhen (oder Dudo, wenn kein Gebot möglich ist)
  return chooseRaise(bot) || { type: "dudo" };
}

// =====================================================================
// SPIELABLAUF (verbindet Logik und Anzeige)
// =====================================================================

// Startet ein neues Spiel mit den Einstellungen aus dem Formular
function startGame() {
  const total = Number(el.playerCount.value);
  state.rules = {
    pacos: el.rulePacos.checked,
    calza: el.ruleCalza.checked,
    palifico: el.rulePalifico.checked
  };
  state.players = [];
  for (let i = 0; i < total; i++) {
    const bot = BOTS[i - 1]; // Für den Menschen (i = 0) gibt es keinen Eintrag
    state.players.push({
      id: i,
      name: i === 0 ? "Du" : bot.name,
      avatar: i === 0 ? chosenAvatar : bot.avatar,
      color: i === 0 ? HUMAN_COLOR : bot.color,
      speech: "",         // Was der Spieler zuletzt gesagt hat (Sprechblase)
      isBot: i !== 0,
      dice: rollDice(5),
      usedPalifico: false,
      revealed: false     // true = Becher ist hochgehoben, Würfel sind sichtbar
    });
  }
  state.gameOver = false;
  el.setupScreen.classList.add("hidden");
  el.gameScreen.classList.remove("hidden");
  el.btnReset.classList.remove("hidden");
  log("Neues Spiel gestartet! Jeder Spieler hat 5 Würfel.", true);
  startRound(0, false);
}

// Startet eine neue Runde: alle würfeln neu
function startRound(starterIdx, palifico) {
  if (state.players[starterIdx].dice.length === 0) {
    starterIdx = nextActiveIndex(starterIdx);
  }
  state.starterIndex = starterIdx;
  state.turnIndex = starterIdx;
  state.currentBid = null;
  state.revealAll = false;
  state.isPalificoRound = palifico;

  for (const p of state.players) {
    if (p.dice.length > 0) p.dice = rollDice(p.dice.length);
    p.revealed = false;
    p.speech = ""; // Sprechblasen der letzten Runde löschen
  }
  state.lastSpeaker = null;

  animateDice = true;
  soundRoll();
  const palificoText = state.isPalificoRound ? " (PALIFICO!)" : "";
  log(`--- Neue Runde, es beginnt: ${state.players[starterIdx].name}${palificoText} ---`, true);
  render();
  scheduleBotIfNeeded();
}

// Merkt sich, was ein Spieler sagt, damit es als Sprechblase erscheint
function setSpeech(playerIdx, text) {
  state.players[playerIdx].speech = text;
  state.lastSpeaker = playerIdx;
  animateSpeech = true;
}

// Gibt ein Gebot ab. Gibt eine Fehlermeldung zurück, wenn es nicht erlaubt ist
function applyBid(qty, face, playerIdx) {
  const err = isBidValid(qty, face, playerIdx);
  if (err) return err;

  const player = state.players[playerIdx];
  state.currentBid = { qty, face, playerIndex: playerIdx };
  setSpeech(playerIdx, `${qty} × ${faceName(face)}`);
  soundBid();
  log(say(player, "Du bietest", `${player.name} bietet`) + `: ${qty} × ${faceName(face)}.`);
  state.turnIndex = nextActiveIndex(playerIdx);
  render();
  scheduleBotIfNeeded();
  return null;
}

// Gibt den Text zurück, wer Dudo oder Calza ruft, z. B. «Maja ruft DUDO!»
function callText(type, challenger) {
  const word = type === "dudo" ? "DUDO" : "CALZA";
  return say(challenger, "Du rufst", `${challenger.name} ruft`) + ` ${word}!`;
}

// Dudo oder Calza wurde gerufen: Aufdecken beginnt
function resolveChallenge(type, challengerIdx) {
  if (!state.currentBid) return;
  state.revealAll = true;
  setSpeech(challengerIdx, type === "dudo" ? "Dudo!" : "Calza!");
  if (type === "dudo") soundDudo();
  else soundCalza();
  const bid = state.currentBid;
  log(`${callText(type, state.players[challengerIdx])} (Gebot: ${bid.qty} × ${faceName(bid.face)})`, true);
  render();

  // Reihenfolge: alle Computergegner, die noch Würfel haben
  const order = [];
  state.players.forEach((p, idx) => {
    if (p.isBot && p.dice.length > 0) order.push(idx);
  });
  setTimeout(() => revealNextPlayer(order, type, challengerIdx), REVEAL_DELAY);
}

// Deckt die Würfel des nächsten Spielers auf; danach wieder warten
function revealNextPlayer(order, type, challengerIdx) {
  if (order.length === 0) {
    finishChallenge(type, challengerIdx); // Alle aufgedeckt: Ergebnis zeigen
    return;
  }
  const idx = order.shift(); // Ersten Spieler aus der Liste nehmen
  state.players[idx].revealed = true;
  soundReveal();
  animatePlayerIndex = idx;
  render();
  setTimeout(() => revealNextPlayer(order, type, challengerIdx), REVEAL_DELAY);
}

// Nach dem Aufdecken: zählen, Würfel verlieren oder gewinnen, Popup zeigen
function finishChallenge(type, challengerIdx) {
  const bid = state.currentBid;
  const actual = countMatchingDice(bid.face);
  const bidder = state.players[bid.playerIndex];
  const challenger = state.players[challengerIdx];
  let loserIdx = null;   // Wer verliert einen Würfel?
  let resultText = "";
  const title = callText(type, challenger);
  const countText = `Gebot: ${bid.qty} × ${faceName(bid.face)}. Gezählt: ${actual}.`;
  log(countText, true);

  if (type === "dudo") {
    if (actual < bid.qty) {
      loserIdx = bid.playerIndex;
      resultText = say(bidder, "Du hattest zu wenig und verlierst einen Würfel!",
        `${bidder.name} hatte zu wenig und verliert einen Würfel!`);
    } else {
      loserIdx = challengerIdx;
      resultText = say(challenger, "Du lagst falsch und verlierst einen Würfel!",
        `${challenger.name} lag falsch und verliert einen Würfel!`);
    }
  } else {
    if (actual === bid.qty && challenger.dice.length < 5) {
      challenger.dice.push(1);
      resultText = say(challenger, "Du lagst genau richtig und erhältst einen Würfel zurück!",
        `${challenger.name} lag genau richtig und erhält einen Würfel zurück!`);
    } else if (actual === bid.qty) {
      resultText = say(challenger, "Du lagst genau richtig (du hast bereits 5 Würfel).",
        `${challenger.name} lag genau richtig (hat bereits 5 Würfel).`);
    } else {
      loserIdx = challengerIdx;
      resultText = say(challenger, "Du lagst daneben und verlierst einen Würfel!",
        `${challenger.name} lag daneben und verliert einen Würfel!`);
    }
  }

  // Würfel abgeben; wer verloren hat, beginnt. Bei Calza beginnt immer der Rufer
  let nextStarter = challengerIdx;
  let palificoNext = false;
  if (loserIdx !== null) {
    state.players[loserIdx].dice.pop();
    if (type === "dudo") nextStarter = loserIdx;
    palificoNext = checkPalifico(loserIdx);
  }
  log(resultText);
  const popupLines = [countText, resultText];
  if (loserIdx !== null) soundLoseDie();
  else soundGainDie(); // Calza genau richtig

  // Spielende?
  const alive = activePlayers();
  if (alive.length === 1) {
    state.gameOver = true;
    const winText = "🏆 " + say(alive[0], "Du hast das Spiel gewonnen!", `${alive[0].name} hat das Spiel gewonnen!`);
    log(winText, true);
    popupLines.push(winText);
    if (alive[0].isBot) setTimeout(soundGameLost, 900);
    else setTimeout(soundWin, 900);
    showPopup(title, popupLines, "Neues Spiel");
    return;
  }

  // Die nächste Runde beginnt erst nach dem Klick auf «Weiter»
  state.nextRound = { starter: nextStarter, palifico: palificoNext };
  showPopup(title, popupLines, "Weiter");
}

// Wird beim Klick auf «Weiter» im Popup ausgeführt
function onContinueClick() {
  hidePopup();
  if (state.gameOver) {
    location.reload(); // Zurück zum Einrichten eines neuen Spiels
    return;
  }
  startRound(state.nextRound.starter, state.nextRound.palifico);
}

// Lässt einen Bot nach einer kurzen Pause ziehen, wenn er an der Reihe ist
function scheduleBotIfNeeded() {
  if (state.gameOver || state.revealAll) return;
  const current = state.players[state.turnIndex];
  if (!current.isBot) return;
  setTimeout(() => runBotTurn(current), BOT_DELAY);
}

// Führt den Zug aus, den der Bot gewählt hat
function runBotTurn(bot) {
  if (state.gameOver || state.revealAll) return;
  const action = chooseBotAction(bot);
  if (action.type === "bid") {
    applyBid(action.qty, action.face, bot.id);
  } else {
    resolveChallenge(action.type, bot.id);
  }
}

// Wird beim Klick auf «Gebot abgeben» ausgeführt
function onHumanBid() {
  el.errorMsg.textContent = "";
  const qty = Number(el.bidQty.value);
  const face = Number(el.bidFace.value);
  const err = applyBid(qty, face, 0);
  if (err) el.errorMsg.textContent = err;
}

// Wird beim Klick auf ein Profilbild ausgeführt: merkt sich die Auswahl
function onAvatarClick(avatar) {
  chosenAvatar = avatar;
  renderAvatarChoice();
}

// Setzt bei «Alle Zusatzregeln aktivieren» alle Häkchen
function onAllRulesClick() {
  el.rulePacos.checked = true;
  el.ruleCalza.checked = true;
  el.rulePalifico.checked = true;
}

// =====================================================================
// ANZEIGE (ändert das HTML)
// =====================================================================

// Wählt den Text: «Du»-Form für den Menschen, sonst die Form mit dem Namen
function say(player, youText, otherText) {
  return player.isBot ? otherText : youText;
}

// Gibt den Namen einer Augenzahl zurück, z. B. 3 → «Dreier»
function faceName(face) {
  const names = { 1: "Einer", 2: "Zweier", 3: "Dreier", 4: "Vierer", 5: "Fünfer", 6: "Sechser" };
  return names[face];
}

// Macht aus einem Gebot einen Text, z. B. «4 × Dreier (von Maja)»
function formatBid(bid) {
  if (!bid) return "Noch kein Gebot";
  const player = state.players[bid.playerIndex];
  const from = say(player, "dir", player.name);
  return `${bid.qty} × ${faceName(bid.face)} (von ${from})`;
}

// Schreibt eine Zeile ins Protokoll (neueste Zeile oben)
function log(msg, highlight = false) {
  const p = document.createElement("p");
  p.textContent = msg;
  if (highlight) p.classList.add("highlight");
  el.logBox.prepend(p);
}

// Zeigt das Popup mit dem Ergebnis vom Aufdecken
function showPopup(title, lines, buttonText) {
  el.popupTitle.textContent = title;
  el.popupText.innerHTML = "";
  for (const line of lines) {
    const p = document.createElement("p");
    p.textContent = line;
    el.popupText.appendChild(p);
  }
  el.btnContinue.textContent = buttonText;
  el.resultPopup.classList.remove("hidden");
}

// Schaltet den Ton ein oder aus und ändert die Beschriftung des Knopfs
function toggleSound() {
  soundOn = !soundOn;
  el.btnSound.textContent = soundOn ? "🔊 Ton an" : "🔇 Ton aus";
}

// Zeigt das Fenster mit den Spielregeln
function showRules() {
  el.rulesPopup.classList.remove("hidden");
}

// Versteckt das Fenster mit den Spielregeln
function hideRules() {
  el.rulesPopup.classList.add("hidden");
}

// Versteckt das Popup wieder
function hidePopup() {
  el.resultPopup.classList.add("hidden");
}

// Zeigt die Knöpfe zum Auswählen des Profilbilds; das gewählte ist markiert
function renderAvatarChoice() {
  el.avatarChoice.innerHTML = "";
  for (const avatar of HUMAN_AVATARS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "avatar-option";
    if (avatar === chosenAvatar) button.classList.add("selected");
    button.textContent = avatar;
    button.addEventListener("click", () => onAvatarClick(avatar));
    el.avatarChoice.appendChild(button);
  }
}

// Zeigt das aktuelle Gebot und wer am Zug ist
function renderBidBox() {
  el.currentBidText.textContent = formatBid(state.currentBid);
  if (state.gameOver) {
    el.turnInfo.textContent = "Spiel beendet.";
  } else if (state.revealAll) {
    el.turnInfo.textContent = "Aufdeckung läuft...";
  } else {
    el.turnInfo.textContent = `Am Zug: ${state.players[state.turnIndex].name}`;
  }
}

// Zeigt die Schilder oben rechts (Palifico, Pacos)
function renderTags() {
  el.roundTags.innerHTML = "";
  const texts = [];
  if (state.isPalificoRound) texts.push("PALIFICO-RUNDE");
  texts.push(onesAreWild() ? "1 = Paco (Joker)" : "Einer keine Joker (Palifico)");
  for (const text of texts) {
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = text;
    el.roundTags.appendChild(b);
  }
}

// Schaltet die Knöpfe ein oder aus, je nachdem ob der Mensch dran ist
function renderControls() {
  const isHumanTurn = !state.gameOver && !state.revealAll && state.turnIndex === 0;
  el.humanControls.style.opacity = isHumanTurn ? "1" : "0.5";
  el.btnBid.disabled = !isHumanTurn;
  el.btnDudo.disabled = !isHumanTurn || !state.currentBid;
  el.btnCalza.disabled =
    !isHumanTurn || !state.rules.calza || !state.currentBid || state.currentBid.playerIndex === 0;
}

// Welche der 9 Felder (3 × 3) bei jeder Augenzahl ein Auge haben
// Felder:  0 1 2
//          3 4 5
//          6 7 8
const PIP_POSITIONS = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

// Erstellt einen Würfel mit Augen. animate = true: Würfel dreht sich hinein
function createDieElement(value, animate) {
  const d = document.createElement("div");
  d.className = "die";
  if (animate) d.classList.add("rolling");
  if (value === 1 && onesAreWild()) d.classList.add("paco");
  if (state.currentBid && diceMatches(value, state.currentBid.face)) d.classList.add("match");
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("span");
    if (PIP_POSITIONS[value].includes(i)) cell.className = "pip";
    d.appendChild(cell);
  }
  return d;
}

// Erstellt einen Würfelbecher, unter dem die Würfel versteckt sind
function createCupElement(diceCount) {
  const cup = document.createElement("div");
  cup.className = "cup";
  cup.textContent = diceCount;
  return cup;
}

// Erstellt die Kopfzeile eines Spielers: Profilbild, Name, Anzahl Würfel
function createPlayerHeader(p) {
  const header = document.createElement("div");
  header.className = "player-header";
  if (p.avatar) {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.style.background = p.color;
    avatar.textContent = p.avatar;
    header.appendChild(avatar);
  }
  const name = document.createElement("div");
  name.innerHTML = `<strong>${p.name}</strong> <span class="sub">(${p.dice.length} Würfel)</span>`;
  header.appendChild(name);
  return header;
}

// Erstellt die Sprechblase mit dem, was der Spieler zuletzt gesagt hat
function createSpeechBubble(p, idx) {
  const area = document.createElement("div");
  area.className = "speech-area"; // Platzhalter, damit die Karte nicht springt
  if (p.speech === "") return area;
  const bubble = document.createElement("div");
  bubble.className = "speech";
  if (idx === state.lastSpeaker) bubble.classList.add("newest");
  if (idx === state.lastSpeaker && animateSpeech) bubble.classList.add("pop");
  bubble.textContent = p.speech;
  area.appendChild(bubble);
  return area;
}

// Erstellt die Karte eines Spielers mit Name und Würfeln
function createPlayerCard(p, idx) {
  const card = document.createElement("div");
  card.className = "player-card";
  if (idx === state.turnIndex && !state.gameOver) card.classList.add("active");
  if (p.dice.length === 0) card.classList.add("eliminated");

  card.appendChild(createPlayerHeader(p));
  card.appendChild(createSpeechBubble(p, idx));

  const diceRow = document.createElement("div");
  diceRow.className = "dice-row";
  const showFaces = !p.isBot || p.revealed || state.gameOver;
  const animate = animateDice || idx === animatePlayerIndex;
  if (p.dice.length === 0) {
    diceRow.innerHTML = `<span class="sub">Ausgeschieden</span>`;
  }
  if (p.dice.length > 0 && !showFaces) {
    diceRow.appendChild(createCupElement(p.dice.length));
  }
  if (p.dice.length > 0 && showFaces) {
    for (const value of p.dice) {
      diceRow.appendChild(createDieElement(value, animate));
    }
  }
  card.appendChild(diceRow);
  return card;
}

// Zeichnet die ganze Spielanzeige neu
function render() {
  renderBidBox();
  renderTags();
  renderControls();
  el.playersBoard.innerHTML = "";
  state.players.forEach((p, idx) => {
    el.playersBoard.appendChild(createPlayerCard(p, idx));
  });
  animateDice = false; // Animation nur einmal abspielen
  animatePlayerIndex = null;
  animateSpeech = false;
}

// =====================================================================
// START: Knöpfe mit Funktionen verbinden
// =====================================================================

el.btnAllRules.addEventListener("click", onAllRulesClick);
el.btnStart.addEventListener("click", startGame);
el.btnReset.addEventListener("click", () => location.reload());
el.btnBid.addEventListener("click", onHumanBid);
el.btnDudo.addEventListener("click", () => resolveChallenge("dudo", 0));
el.btnCalza.addEventListener("click", () => resolveChallenge("calza", 0));
el.btnContinue.addEventListener("click", onContinueClick);
el.btnRules.addEventListener("click", showRules);
el.btnSound.addEventListener("click", toggleSound);
el.btnCloseRules.addEventListener("click", hideRules);
renderAvatarChoice();
