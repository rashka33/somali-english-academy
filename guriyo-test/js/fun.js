// The fun layer for the child end, ported from play prototype v2: tap pop, chime, star
// sparkles, music notes on the playing card, and the music box. All sounds are made on the
// phone (no files). It applies to every card automatically, family-added ones included.

let ac = null;
function ctx() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === "suspended") ac.resume();
  return ac;
}

export function pop() {
  try {
    const c = ctx(), o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(180, c.currentTime + 0.09);
    g.gain.setValueAtTime(0.25, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.1);
  } catch (e) { /* no audio */ }
}

export function chime(notes = [880, 1174]) {
  try {
    const c = ctx();
    notes.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = "triangle"; o.frequency.value = f;
      const t = c.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.55);
    });
  } catch (e) { /* no audio */ }
}
export const fanfare = () => chime([784, 988, 1175, 1568]);

/* music box: Twinkle Twinkle (traditional, public domain), looped softly */
const TUNE = [523,523,784,784,880,880,784, 698,698,659,659,587,587,523, 784,784,698,698,659,659,587,
  784,784,698,698,659,659,587, 523,523,784,784,880,880,784, 698,698,659,659,587,587,523];
let musicTimer = null, noteIdx = 0;
function musicNote(f) {
  const c = ctx(), o = c.createOscillator(), g = c.createGain();
  o.type = "sine"; o.frequency.value = f;
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.95);
}
export function musicOn() { return !!musicTimer; }
export function setMusic(on) {
  clearInterval(musicTimer); musicTimer = null;
  if (!on) return;
  try {
    musicNote(TUNE[0]); noteIdx = 1;
    musicTimer = setInterval(() => { musicNote(TUNE[noteIdx % TUNE.length]); noteIdx++; }, 430);
  } catch (e) { musicTimer = null; }
}

export function burst(x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "spark"; s.textContent = "★";
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.setProperty("--dx", (Math.random() * 130 - 65) + "px");
    s.style.setProperty("--dy", (Math.random() * -110 - 20) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 750);
  }
}
export function burstAt(el, n) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n);
}

// Music notes rise from a card while it has the "playing" class.
export function floatNotes(card) {
  const iv = setInterval(() => {
    if (!card.isConnected || !card.classList.contains("playing")) { clearInterval(iv); return; }
    const n = document.createElement("span");
    n.className = "note-float"; n.textContent = "♪";
    n.style.right = (10 + Math.random() * 30) + "px"; n.style.top = "6px";
    card.appendChild(n);
    setTimeout(() => n.remove(), 1650);
  }, 450);
}

export function starShower(container, n = 24) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "star-fall"; s.textContent = "★";
    s.style.left = Math.random() * 95 + "%";
    s.style.animationDelay = Math.random() * 1.2 + "s";
    s.style.fontSize = 18 + Math.random() * 26 + "px";
    container.appendChild(s);
    setTimeout(() => s.remove(), 3600);
  }
}
