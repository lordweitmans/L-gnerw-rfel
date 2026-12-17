// =====================================================================
// SOUNDS
// Alle Töne werden mit der Web Audio API direkt im Browser erzeugt.
// Es braucht keine Sounddateien.
// =====================================================================

// Der «Audio-Kontext» ist wie ein kleines Mischpult im Browser.
// Er wird erst beim ersten Ton erstellt, weil Browser Ton erst nach einem Klick erlauben.
let audioContext = null;

// Gibt das Mischpult zurück (und erstellt es beim ersten Mal)
function getAudio() {
  if (audioContext === null) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

// Spielt einen einzelnen Ton
// freq = Tonhöhe in Hertz, duration = Länge in Sekunden,
// type = Klangfarbe ("sine", "square", "triangle", "sawtooth"),
// volume = Lautstärke (0 bis 1), delay = Verzögerung in Sekunden,
// output = wohin der Ton geht (ohne Angabe: direkt zu den Lautsprechern)
function playTone(freq, duration, type, volume, delay, output) {
  const audio = getAudio();
  const start = audio.currentTime + delay;

  const oscillator = audio.createOscillator(); // erzeugt den Ton
  const gain = audio.createGain();             // regelt die Lautstärke
  oscillator.type = type;
  oscillator.frequency.value = freq;

  // Lautstärke: schnell lauter, dann langsam leiser (klingt weicher)
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  oscillator.connect(gain);
  gain.connect(output || audio.destination); // zu den Lautsprechern
  oscillator.start(start);
  oscillator.stop(start + duration);
}

// Spielt ein kurzes Rauschen (für Klacken, Rascheln, Rumpeln)
// filterFreq = welche Tonhöhe vom Rauschen übrig bleibt (tief = dumpf, hoch = hell)
function playNoise(duration, volume, delay, filterFreq, output) {
  const audio = getAudio();
  const start = audio.currentTime + delay;

  // Rauschen = viele zufällige Werte hintereinander
  const length = Math.floor(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(output || audio.destination);
  source.start(start);
}

// ===== Die einzelnen Sounds im Spiel =====

// Würfeln: Würfel klackern im Becher
function soundRoll() {
  for (let i = 0; i < 9; i++) {
    const delay = i * 0.06 + Math.random() * 0.03;
    playNoise(0.05, 0.5, delay, 1800 + Math.random() * 1500);
  }
}

// Gebot: kurzes, freundliches «Pling-Plong»
function soundBid() {
  playTone(660, 0.12, "sine", 0.25, 0);
  playTone(880, 0.15, "sine", 0.25, 0.08);
}

// Dudo: zwei tiefe, dramatische Töne
function soundDudo() {
  playTone(220, 0.35, "sawtooth", 0.15, 0);
  playTone(165, 0.6, "sawtooth", 0.15, 0.25);
}

// Calza: drei Töne aufwärts (gespannt)
function soundCalza() {
  playTone(523, 0.15, "triangle", 0.3, 0);
  playTone(659, 0.15, "triangle", 0.3, 0.12);
  playTone(784, 0.3, "triangle", 0.3, 0.24);
}

// Becher hochheben: dumpfes Rumpeln und ein leises Klacken
function soundReveal() {
  playNoise(0.25, 0.6, 0, 300);
  playNoise(0.05, 0.4, 0.15, 2500);
}

// Jemand verliert einen Würfel: Töne abwärts
function soundLoseDie() {
  playTone(440, 0.18, "square", 0.12, 0);
  playTone(349, 0.18, "square", 0.12, 0.15);
  playTone(262, 0.4, "square", 0.12, 0.3);
}

// Jemand bekommt einen Würfel zurück: Töne aufwärts
function soundGainDie() {
  playTone(523, 0.12, "square", 0.12, 0);
  playTone(659, 0.12, "square", 0.12, 0.1);
  playTone(1047, 0.35, "square", 0.12, 0.2);
}

// Du hast gewonnen: kleine Siegesmelodie
function soundWin() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((freq, i) => playTone(freq, 0.25, "triangle", 0.3, i * 0.15));
}

// Ein Bot hat gewonnen: traurige Melodie
function soundGameLost() {
  const notes = [392, 370, 349, 330];
  notes.forEach((freq, i) => playTone(freq, 0.45, "sawtooth", 0.1, i * 0.35));
}

// =====================================================================
// HINTERGRUNDMUSIK
// Eine kurze Melodie, die immer wieder von vorne gespielt wird (Schleife).
// =====================================================================

// Tonhöhen (in Hertz) der Noten, die in der Musik vorkommen
const NOTES = {
  E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81,
  G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0
};

// Länge eines Schritts (eine Achtelnote) in Sekunden
const STEP = 0.22;

// Die Melodie: 32 Achtelnoten (4 Takte). null = Pause
const MELODY = [
  "A4", "C5", "E5", "C5", "D5", "E5", "C5", "A4",
  "G4", "B4", "D5", "B4", "C5", "D5", "B4", "G4",
  "A4", "C5", "E5", "A5", "G5", "E5", "D5", "C5",
  "D5", "E5", "C5", "B4", "A4", null, "A4", null
];

// Die Basslinie: 16 Viertelnoten (4 Takte), jede dauert 2 Schritte
const BASS = [
  "A2", "E3", "A2", "E3",
  "G2", "D3", "G2", "D3",
  "F2", "C3", "F2", "C3",
  "E2", "B2", "E2", "E2"
];

// Lautstärkeregler nur für die Musik (damit man sie sofort stoppen kann)
let musicGain = null;

// Timer für die nächste Wiederholung der Schleife
let musicTimer = null;

// Zeitpunkt (Uhr des Mischpults), an dem die nächste Wiederholung beginnt
let nextLoopTime = 0;

// Startet die Hintergrundmusik (falls sie nicht schon läuft)
function startMusic() {
  if (musicTimer !== null) return;
  const audio = getAudio();
  musicGain = audio.createGain();
  musicGain.gain.value = 1;
  musicGain.connect(audio.destination);
  nextLoopTime = audio.currentTime + 0.1;
  playMusicLoop();
}

// Plant einen Durchgang der Melodie ein und stellt den Timer für den nächsten
function playMusicLoop() {
  const audio = getAudio();
  const offset = nextLoopTime - audio.currentTime; // so lange bis zum Start

  // Melodie
  MELODY.forEach((note, i) => {
    if (note !== null) playTone(NOTES[note], STEP * 0.9, "triangle", 0.07, offset + i * STEP, musicGain);
  });
  // Bass
  BASS.forEach((note, i) => {
    playTone(NOTES[note], STEP * 1.8, "sine", 0.12, offset + i * 2 * STEP, musicGain);
  });
  // Rhythmus: leises «Tss» auf jedem zweiten Schritt
  for (let i = 1; i < MELODY.length; i += 2) {
    playNoise(0.04, 0.12, offset + i * STEP, 7000, musicGain);
  }

  // Nächster Durchgang: kurz vor dem Ende dieses Durchgangs einplanen
  const loopLength = MELODY.length * STEP;
  nextLoopTime += loopLength;
  musicTimer = setTimeout(playMusicLoop, (offset + loopLength - 0.5) * 1000);
}

// Stoppt die Hintergrundmusik sofort
function stopMusic() {
  if (musicTimer === null) return;
  clearTimeout(musicTimer);
  musicTimer = null;
  musicGain.disconnect(); // schon eingeplante Töne sind nicht mehr zu hören
  musicGain = null;
}
