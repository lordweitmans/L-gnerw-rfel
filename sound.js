// =====================================================================
// SOUNDS
// Alle Töne werden mit der Web Audio API direkt im Browser erzeugt.
// Es braucht keine Sounddateien.
// =====================================================================

// Ist der Ton eingeschaltet?
let soundOn = true;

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
// volume = Lautstärke (0 bis 1), delay = Verzögerung in Sekunden
function playTone(freq, duration, type, volume, delay) {
  if (!soundOn) return;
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
  gain.connect(audio.destination); // zu den Lautsprechern
  oscillator.start(start);
  oscillator.stop(start + duration);
}

// Spielt ein kurzes Rauschen (für Klacken, Rascheln, Rumpeln)
// filterFreq = welche Tonhöhe vom Rauschen übrig bleibt (tief = dumpf, hoch = hell)
function playNoise(duration, volume, delay, filterFreq) {
  if (!soundOn) return;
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
  gain.connect(audio.destination);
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
