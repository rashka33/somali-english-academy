// Microphone, playback, photos and spoken prompts. All on-device.

import { getBlob } from "./db.js";

/* ---------- microphone ---------- */

let micStream = null;
export async function getMic() {
  if (micStream && micStream.getAudioTracks().some(t => t.readyState === "live")) return micStream;
  micStream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  return micStream;
}
export function micSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
}

function pickMime() {
  const options = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4", "audio/webm"];
  for (const m of options) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
  return "";
}

let ctx = null;
function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export const MIN_MS = 400;          // R3: recordings under 0.4 s never save
const VOICE_RMS = 0.02;             // level that counts as voice, not room hiss
const VOICE_FRAMES = 3;             // ~150 ms above that level, or the take counts as silent

// One take: start() begins recording; stop() resolves { blob, ms, silent, tooShort }.
// onLevel(0..1) is called ~20×/s for the live meter. maxMs auto-stops long takes.
export class Take {
  constructor(stream, { onLevel, maxMs, onAutoStop } = {}) {
    this.stream = stream; this.onLevel = onLevel; this.maxMs = maxMs; this.onAutoStop = onAutoStop;
  }
  start() {
    const mime = pickMime();
    // 32 kbps Opus keeps a 2-second word near 8 KB (Cheap-Phone Rule: whole pack well under 10 MB).
    const opts = { audioBitsPerSecond: 32000 };
    if (mime) opts.mimeType = mime;
    this.rec = new MediaRecorder(this.stream, opts);
    this.chunks = [];
    this.rec.ondataavailable = e => { if (e.data && e.data.size) this.chunks.push(e.data); };

    this.voiced = 0;
    try {
      const c = audioCtx();
      this.src = c.createMediaStreamSource(this.stream);
      this.an = c.createAnalyser();
      this.an.fftSize = 1024;
      this.src.connect(this.an);
      const buf = new Uint8Array(this.an.fftSize);
      this.meter = setInterval(() => {
        this.an.getByteTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
        const rms = Math.sqrt(sum / buf.length);
        if (rms > VOICE_RMS) this.voiced++;
        if (this.onLevel) this.onLevel(Math.min(1, rms * 6));
      }, 50);
    } catch (e) {
      this.voiced = VOICE_FRAMES; // no analyser on this browser: fall back to the length check only
    }

    this.rec.start(500);
    this.t0 = performance.now();
    if (this.maxMs) this.auto = setTimeout(() => { if (this.onAutoStop) this.onAutoStop(); }, this.maxMs);
  }
  get recording() { return !!this.rec && this.rec.state === "recording"; }
  stop() {
    clearTimeout(this.auto);
    return new Promise(resolve => {
      this.rec.onstop = () => {
        clearInterval(this.meter);
        try { this.src.disconnect(); } catch (e) { /* already gone */ }
        const ms = Math.round(performance.now() - this.t0);
        const blob = new Blob(this.chunks, { type: this.rec.mimeType || "audio/webm" });
        const tooShort = ms < MIN_MS;
        // Silence compresses to almost nothing, so a near-empty file also counts as silent.
        const silent = !tooShort && (this.voiced < VOICE_FRAMES || blob.size < 200);
        resolve({ blob, ms, tooShort, silent });
      };
      this.rec.stop();
    });
  }
}

/* ---------- playback ---------- */

let current = null;
export function stopPlayback() {
  if (current) { current.audio.pause(); URL.revokeObjectURL(current.url); current.resolve(); current = null; }
}
// Plays a Blob; resolves when it ends (or is stopped / fails).
export function playBlob(blob) {
  stopPlayback();
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    const me = { audio, url, resolve };
    current = me;
    const end = () => { if (current === me) { URL.revokeObjectURL(url); current = null; } resolve(); };
    audio.onended = end;
    audio.onerror = end;
    audio.play().catch(end);
  });
}
// Announces each stored clip as it starts ("guriyo:play", detail = clip id), so a test can tell
// which family recording was played. Nothing listens in the app itself.
export async function playStored(id) {
  const blob = await getBlob(id);
  if (!blob) return false;
  const done = playBlob(blob);
  document.dispatchEvent(new CustomEvent("guriyo:play", { detail: id }));
  await done;
  return true;
}

/* ---------- photos ---------- */

// Shrinks a photo on the phone before storing it: long side 720 px, JPEG 0.8 (~60–120 KB).
export async function compressPhoto(file, max = 720, quality = 0.8) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im); im.onerror = () => rej(new Error("not an image"));
      im.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d").drawImage(img, 0, 0, w, h);
    return await new Promise(res => canvas.toBlob(res, "image/jpeg", quality));
  } finally {
    URL.revokeObjectURL(url);
  }
}

const photoUrls = new Map();
export async function photoUrl(id) {
  if (!id) return null;
  if (photoUrls.has(id)) return photoUrls.get(id);
  const blob = await getBlob(id);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  photoUrls.set(id, url);
  return url;
}
export function forgetPhoto(id) {
  const url = photoUrls.get(id);
  if (url) { URL.revokeObjectURL(url); photoUrls.delete(id); }
}

/* ---------- spoken prompts (R1) ---------- */
// The device's own speech voice reads the recorder's instructions to the teacher.
// It never speaks family content and nothing it says is saved into a pack.

const VOICE_KEY = "guriyo.promptVoice";
export function voiceOn() {
  try { return localStorage.getItem(VOICE_KEY) !== "off"; } catch (e) { return true; }
}
export function setVoiceOn(on) {
  try { localStorage.setItem(VOICE_KEY, on ? "on" : "off"); } catch (e) { /* private mode */ }
  if (!on) stopSpeaking();
}
export function stopSpeaking() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}
export function speak(text, lang = "en") {
  return new Promise(resolve => {
    if (!voiceOn() || !window.speechSynthesis || !text) return resolve();
    stopSpeaking();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.95;
    const t = setTimeout(resolve, 8000); // some engines never fire onend
    u.onend = u.onerror = () => { clearTimeout(t); resolve(); };
    window.speechSynthesis.speak(u);
  });
}
