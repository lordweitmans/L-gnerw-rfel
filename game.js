const BOT_NAMES = ["Elena", "Bruno", "Maja", "Lukas", "Tara"];

const state = {
  players: [],
  rules: { pacos: false, calza: false, palifico: false },
  turnIndex: 0,
  starterIndex: 0,
  currentBid: null, // { qty, face, playerIndex }
  isPalificoRound: false,
  palificoLockedFace: null,
  revealAll: false,
  gameOver: false
};

const el = {
  setupScreen: document.getElementById("setupScreen"),
  gameScreen: document.getElementById("gameScreen"),
  btnReset: document.getElementById("btnReset"),
  playerCount: document.getElementById("playerCount"),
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
  playersBoard: document.getElementById("playersBoard"),
  logBox: document.getElementById("logBox")
};

el.btnAllRules.addEventListener("click", () => {
  el.rulePacos.checked = true;
  el.ruleCalza.checked = true;
  el.rulePalifico.checked = true;
});

el.btnStart.addEventListener("click", startGame);
el.btnReset.addEventListener("click", () => location.reload());
el.btnBid.addEventListener("click", onHumanBid);
el.btnDudo.addEventListener("click", () => resolveChallenge("dudo", 0));
el.btnCalza.addEventListener("click", () => resolveChallenge("calza", 0));

function log(msg, highlight = false) {
  const p = document.createElement("p");
  p.textContent = msg;
  if (highlight) p.classList.add("highlight");
  el.logBox.prepend(p);
}

function rollDice(count) {
  return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
}

function startGame() {
  const total = Number(el.playerCount.value);
  state.rules = {
    pacos: el.rulePacos.checked,
    calza: el.ruleCalza.checked,
    palifico: el.rulePalifico.checked
  };
  state.players = Array.from({ length: total }, (_, i) => ({
    id: i,
    name: i === 0 ? "Du" : BOT_NAMES[i - 1],
    isBot: i !== 0,
    dice: rollDice(5),
    usedPalifico: false
  }));
  state.starterIndex = 0;
  state.gameOver = false;
  el.setupScreen.classList.add("hidden");
  el.gameScreen.classList.remove("hidden");
  el.btnReset.classList.remove("hidden");
  log("Neues Spiel gestartet! Jeder Spieler hat 5 Würfel.", true);
  startRound(0, false);
}

function activePlayers() {
  return state.players.filter(p => p.dice.length > 0);
}

function nextActiveIndex(fromIdx) {
  const n = state.players.length;
  let idx = (fromIdx + 1) % n;
  while (state.players[idx].dice.length === 0) {
    idx = (idx + 1) % n;
  }
  return idx;
}

function startRound(starterIdx, palifico) {
  if (state.players[starterIdx].dice.length === 0) {
    starterIdx = nextActiveIndex(starterIdx);
  }
  state.starterIndex = starterIdx;
  state.turnIndex = starterIdx;
  state.currentBid = null;
  state.revealAll = false;
  state.isPalificoRound = Boolean(state.rules.palifico && palifico);
  state.palificoLockedFace = null;

  state.players.forEach(p => {
    if (p.dice.length > 0) p.dice = rollDice(p.dice.length);
  });

  log(
    `--- Neue Runde startet ${state.players[starterIdx].name}${state.isPalificoRound ? " (PALIFICO!)" : ""} ---`,
    true
  );
  render();
  scheduleBotIfNeeded();
}

function faceName(face) {
  const names = { 1: "Einer", 2: "Zweier", 3: "Dreier", 4: "Vierer", 5: "Fünfer", 6: "Sechser" };
  return names[face];
}

function formatBid(bid) {
  if (!bid) return "Noch kein Gebot";
  return `${bid.qty} × ${faceName(bid.face)} (von ${state.players[bid.playerIndex].name})`;
}

function onesAreWild() {
  if (!state.rules.pacos) return false;
  if (state.isPalificoRound) return false;
  return true;
}

function countMatchingDice(face) {
  const wild = onesAreWild() && face !== 1;
  let total = 0;
  for (const p of state.players) {
    for (const d of p.dice) {
      if (d === face || (wild && d === 1)) total++;
    }
  }
  return total;
}

function isBidValid(newQty, newFace, playerIdx) {
  if (!Number.isInteger(newQty) || newQty < 1) return "Anzahl muss mindestens 1 sein.";
  if (![1, 2, 3, 4, 5, 6].includes(newFace)) return "Ungültige Augenzahl.";

  const prev = state.currentBid;

  // Erstes Gebot einer Runde
  if (!prev) {
    if (newFace === 1 && state.rules.pacos && !state.isPalificoRound) {
      return "Das erste Gebot einer Runde darf nicht auf Einer sein (außer in Palifico).";
    }
    return null;
  }

  // Palifico-Regel: Augenzahl darf nicht geändert werden, außer Spieler hat selbst nur 1 Würfel
  if (state.isPalificoRound) {
    const playerDiceCount = state.players[playerIdx].dice.length;
    if (newFace !== prev.face && playerDiceCount > 1) {
      return `In Palifico darf die Augenzahl (${faceName(prev.face)}) nicht geändert werden.`;
    }
    if (newFace === prev.face && newQty <= prev.qty) {
      return `Die Anzahl muss höher als ${prev.qty} sein.`;
    }
    return null;
  }

  // Ohne Paco-Sonderregeln (Einer sind normale Augenzahlen)
  if (!state.rules.pacos) {
    if (newQty > prev.qty) return null;
    if (newQty === prev.qty && newFace > prev.face) return null;
    return "Neues Gebot muss eine höhere Anzahl oder bei gleicher Anzahl eine höhere Augenzahl haben.";
  }

  // Mit Pacos-Regeln
  const prevIsOne = prev.face === 1;
  const newIsOne = newFace === 1;

  if (!prevIsOne && !newIsOne) {
    if (newQty > prev.qty) return null;
    if (newQty === prev.qty && newFace > prev.face) return null;
    return "Gebot muss höher sein als das bisherige Gebot.";
  }

  if (!prevIsOne && newIsOne) {
    // Wechsel auf Einer: Anzahl halbieren und aufrunden
    const minOnes = Math.ceil(prev.qty / 2);
    if (newQty >= minOnes) return null;
    return `Für den Wechsel auf Einer sind mindestens ${minOnes} Einer nötig.`;
  }

  if (prevIsOne && !newIsOne) {
    // Wechsel von Einern zurück auf eine andere Zahl: Anzahl verdoppeln plus 1
    const minOther = prev.qty * 2 + 1;
    if (newQty >= minOther) return null;
    return `Nach ${prev.qty} Einern sind mindestens ${minOther} andere Würfel nötig.`;
  }

  // Beide Gebote auf Einer
  if (newQty > prev.qty) return null;
  return "Anzahl der Einer muss erhöht werden.";
}

function applyBid(qty, face, playerIdx) {
  const err = isBidValid(qty, face, playerIdx);
  if (err) return err;

  state.currentBid = { qty, face, playerIndex: playerIdx };
  log(`${state.players[playerIdx].name} bietet: ${qty} × ${faceName(face)}.`);
  state.turnIndex = nextActiveIndex(playerIdx);
  render();
  scheduleBotIfNeeded();
  return null;
}

function onHumanBid() {
  el.errorMsg.textContent = "";
  const qty = Number(el.bidQty.value);
  const face = Number(el.bidFace.value);
  const err = applyBid(qty, face, 0);
  if (err) el.errorMsg.textContent = err;
}

function resolveChallenge(type, challengerIdx) {
  if (!state.currentBid) return;
  state.revealAll = true;
  render();

  const bid = state.currentBid;
  const actual = countMatchingDice(bid.face);
  const bidder = state.players[bid.playerIndex];
  const challenger = state.players[challengerIdx];

  let nextStarter = challengerIdx;
  let triggeredPalificoFor = null;

  if (type === "dudo") {
    log(`${challenger.name} ruft DUDO! Gezählt wurden ${actual} passende Würfel (Gebot: ${bid.qty}).`, true);
    if (actual < bid.qty) {
      bidder.dice.pop();
      nextStarter = bid.playerIndex;
      log(`${bidder.name} hatte zu wenig und verliert einen Würfel!`);
      if (bidder.dice.length === 1 && !bidder.usedPalifico) {
        bidder.usedPalifico = true;
        triggeredPalificoFor = bid.playerIndex;
      }
    } else {
      challenger.dice.pop();
      nextStarter = challengerIdx;
      log(`${challenger.name} lag falsch und verliert einen Würfel!`);
      if (challenger.dice.length === 1 && !challenger.usedPalifico) {
        challenger.usedPalifico = true;
        triggeredPalificoFor = challengerIdx;
      }
    }
  } else if (type === "calza") {
    log(`${challenger.name} ruft CALZA! Gezählt wurden ${actual} passende Würfel (Gebot: ${bid.qty}).`, true);
    if (actual === bid.qty) {
      if (challenger.dice.length < 5) {
        challenger.dice.push(1);
        log(`${challenger.name} lag exakt richtig und erhält einen Würfel zurück!`);
      } else {
        log(`${challenger.name} lag exakt richtig (hat bereits 5 Würfel).`);
      }
    } else {
      challenger.dice.pop();
      log(`${challenger.name} lag daneben und verliert einen Würfel!`);
      if (challenger.dice.length === 1 && !challenger.usedPalifico) {
        challenger.usedPalifico = true;
        triggeredPalificoFor = challengerIdx;
      }
    }
    nextStarter = challengerIdx;
  }

  const alive = activePlayers();
  if (alive.length === 1) {
    state.gameOver = true;
    log(`🏆 ${alive[0].name} hat das Spiel gewonnen!`, true);
    render();
    return;
  }

  setTimeout(() => {
    if (state.gameOver) return;
    const palificoNext = triggeredPalificoFor !== null;
    const starter = palificoNext ? triggeredPalificoFor : nextStarter;
    startRound(starter, palificoNext);
  }, 1700);
}

function scheduleBotIfNeeded() {
  if (state.gameOver || state.revealAll) return;
  const current = state.players[state.turnIndex];
  if (!current.isBot) return;

  setTimeout(() => {
    if (state.gameOver || state.revealAll) return;
    runBotTurn(current);
  }, 750);
}

function runBotTurn(bot) {
  const botIdx = bot.id;
  const totalDice = state.players.reduce((sum, p) => sum + p.dice.length, 0);
  const foreignDice = totalDice - bot.dice.length;

  // Erstes Gebot der Runde
  if (!state.currentBid) {
    const counts = {};
    for (const d of bot.dice) counts[d] = (counts[d] || 0) + 1;

    let bestFace = 2;
    let bestScore = -1;
    for (let f = 1; f <= 6; f++) {
      if (f === 1 && state.rules.pacos && !state.isPalificoRound) continue;
      const own = (counts[f] || 0) + (onesAreWild() && f !== 1 ? (counts[1] || 0) : 0);
      const score = own + Math.random() * 1.2;
      if (score > bestScore) {
        bestScore = score;
        bestFace = f;
      }
    }
    const qty = Math.max(1, Math.round((counts[bestFace] || 1) + foreignDice / 3 + (Math.random() < 0.25 ? 1 : 0)));
    applyBid(qty, bestFace, botIdx);
    return;
  }

  const bid = state.currentBid;
  const wild = onesAreWild() && bid.face !== 1;
  const ownMatching = bot.dice.filter(d => d === bid.face || (wild && d === 1)).length;
  const prob = wild ? 2 / 6 : 1 / 6;
  const expected = ownMatching + foreignDice * prob;
  const bluffFactor = (Math.random() - 0.45) * 1.4; // Zufall & Bluff

  // Calza prüfen, wenn Regel aktiv und Gebot exakt der Erwartung entspricht
  if (
    state.rules.calza &&
    bid.playerIndex !== botIdx &&
    Math.abs(bid.qty - Math.round(expected)) === 0 &&
    Math.random() < 0.15
  ) {
    resolveChallenge("calza", botIdx);
    return;
  }

  // Dudo, wenn Gebot deutlich über Erwartung liegt
  if (bid.qty > expected + 1.15 + bluffFactor) {
    resolveChallenge("dudo", botIdx);
    return;
  }

  // Sonst erhöhen: bevorzugte Augenzahl des Bots suchen
  const counts = {};
  for (const d of bot.dice) counts[d] = (counts[d] || 0) + 1;

  const candidates = [];
  if (state.isPalificoRound && bot.dice.length > 1) {
    candidates.push({ qty: bid.qty + 1, face: bid.face });
  } else {
    for (let f = 1; f <= 6; f++) {
      for (let q = bid.qty; q <= bid.qty + 3; q++) {
        if (!isBidValid(q, f, botIdx)) {
          const ownF = (counts[f] || 0) + (onesAreWild() && f !== 1 ? (counts[1] || 0) : 0);
          candidates.push({ qty: q, face: f, pref: ownF - q * 0.4 + Math.random() });
        }
      }
    }
  }

  if (candidates.length === 0) {
    resolveChallenge("dudo", botIdx);
    return;
  }

  candidates.sort((a, b) => (b.pref ?? 0) - (a.pref ?? 0));
  const pick = candidates[0];
  applyBid(pick.qty, pick.face, botIdx);
}

function render() {
  el.currentBidText.textContent = formatBid(state.currentBid);

  const current = state.players[state.turnIndex];
  if (state.gameOver) {
    el.turnInfo.textContent = "Spiel beendet.";
  } else if (state.revealAll) {
    el.turnInfo.textContent = "Aufdeckung läuft...";
  } else {
    el.turnInfo.textContent = `Am Zug: ${current.name}`;
  }

  el.roundTags.innerHTML = "";
  if (state.isPalificoRound) {
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = "PALIFICO-RUNDE";
    el.roundTags.appendChild(b);
  }
  if (state.rules.pacos) {
    const b = document.createElement("span");
    b.className = "badge";
    b.textContent = state.isPalificoRound ? "Pacos inaktiv (Palifico)" : "1 = Paco (Joker)";
    el.roundTags.appendChild(b);
  }

  const isHumanTurn = !state.gameOver && !state.revealAll && state.turnIndex === 0;
  el.humanControls.style.opacity = isHumanTurn ? "1" : "0.5";
  el.btnBid.disabled = !isHumanTurn;
  el.btnDudo.disabled = !isHumanTurn || !state.currentBid;
  el.btnCalza.disabled =
    !isHumanTurn || !state.rules.calza || !state.currentBid || state.currentBid.playerIndex === 0;

  el.playersBoard.innerHTML = "";
  state.players.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "player-card";
    if (idx === state.turnIndex && !state.gameOver) card.classList.add("active");
    if (p.dice.length === 0) card.classList.add("eliminated");

    const title = document.createElement("div");
    title.innerHTML = `<strong>${p.name}</strong> <span class="sub">(${p.dice.length} Würfel)</span>`;
    card.appendChild(title);

    const diceRow = document.createElement("div");
    diceRow.className = "dice-row";

    const showFaces = !p.isBot || state.revealAll || state.gameOver;
    if (p.dice.length === 0) {
      diceRow.innerHTML = `<span class="sub">Ausgeschieden</span>`;
    } else if (!showFaces) {
      p.dice.forEach(() => {
        const d = document.createElement("div");
        d.className = "die";
        d.textContent = "?";
        diceRow.appendChild(d);
      });
    } else {
      p.dice.forEach(val => {
        const d = document.createElement("div");
        d.className = "die";
        if (val === 1 && onesAreWild()) d.classList.add("paco");
        if (state.currentBid && (val === state.currentBid.face || (val === 1 && onesAreWild()))) {
          d.classList.add("match");
        }
        d.textContent = val;
        diceRow.appendChild(d);
      });
    }

    card.appendChild(diceRow);
    el.playersBoard.appendChild(card);
  });
}
