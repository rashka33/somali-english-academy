// Recorder (teacher end). One item per screen, controls in the thumb zone.
// R1 spoken welcome (only with a welcome message or teacher photo) → R3 teleprompter cards in sets of 5 (R2 Game Kit early in the order)
// → R4 done screen. "+ Add your own word" is a headline button on every card.

import { getPack, putPack, listPacks, listItems, putItem, putBlob, saveClip, newId } from "../db.js";
import { sequence, firstUnfinished, nextUnfinished, recordedCount, customItem, isLong, SET_SIZE } from "../pack.js";
import { getMic, micSupported, Take, playBlob, playStored, stopPlayback, compressPhoto, photoUrl, forgetPhoto,
  speak, stopSpeaking, voiceOn, setVoiceOn } from "../media.js";
import { GAME_KIT } from "../template.js";
import { iconSvg } from "../icons.js";
import { h, go, pickImage, toast, hearts } from "../ui.js";

const WORD_MAX_MS = 30000;
const LONG_MAX_MS = 5 * 60000;
const KIT = Object.fromEntries(GAME_KIT.map(g => [g.key, g]));

export async function render(root, { packId, teacherId }) {
  const pack = await getPack(packId);
  const teacher = pack && pack.teachers.find(t => t.id === teacherId);
  if (!teacher) { go("#/"); return; }

  let items = await listItems(packId);
  let seq = sequence(items, teacherId);
  let idx = 0;
  let take = null, pending = null, prompter = null, micBlocked = false;
  let alive = true;

  const screen = h("div", { class: "rec" });
  root.append(screen);

  function refresh(updated) {
    if (updated) {
      const i = items.findIndex(x => x.id === updated.id);
      if (i >= 0) items[i] = updated; else items.push(updated);
    }
    seq = sequence(items, teacherId);
  }

  function label(item) {
    if (item.kit) return KIT[item.kit].cue;
    return item.word;
  }
  // The device voice speaks instructions only. It never speaks the card's word: a phone voice
  // mispronounces Somali, and the teacher's own voice is the only one that says family words.
  // Game Kit cues are the app's own English guidance, not card words.
  function promptFor(item) {
    if (item.kit) return "Say: " + KIT[item.kit].cue;
    if (item.word && isLong(item.word)) return "Read it aloud. The words move as you speak.";
    if (item.word) return "Read the word on the card aloud.";
    return "Say the word for this picture.";
  }

  async function pictureEl(item, cls) {
    const box = h("div", { class: cls });
    const url = await photoUrl(item.photo);
    if (url) box.append(h("img", { src: url, alt: "" }));
    else box.innerHTML = iconSvg(item.icon);
    return box;
  }

  /* ================= R1 welcome ================= */

  async function showWelcome() {
    clear();
    const done = recordedCount(seq);
    const returning = done > 0 || teacher.welcomed;
    const face = h("div", { class: "face face-xl" });
    const url = await photoUrl(teacher.photo);
    if (url) face.append(h("img", { src: url, alt: "" })); else face.innerHTML = iconSvg("teacher");
    const from = pack.inviterName || "your family";

    const start = async () => {
      startBtn.disabled = true;
      if (pack.welcome && !returning) {
        face.classList.add("speaking");
        await playStored(pack.welcome);
        face.classList.remove("speaking");
        if (!alive) return;
      }
      if (!teacher.welcomed) { teacher.welcomed = true; await putPack(pack); }
      if (!returning) await speak("Each card shows a picture. Tap the red button, say the word, then tap again.");
      if (!alive) return;
      begin();
    };
    const startBtn = h("button", { class: "btn btn-primary btn-huge", id: "startBtn", onclick: start },
      returning ? "Continue ›" : (pack.welcome ? "▶ Start" : "Start ›"));

    screen.append(h("div", { class: "welcome" },
      face,
      h("h1", null, returning ? `Welcome back, ${teacher.name}` : `Welcome, ${teacher.name}`),
      h("p", { class: "lede" }, returning
        ? `You have recorded ${done}. We start at card ${idx + 1} of ${seq.length}.`
        : (pack.welcome ? `${from} left you a message. Tap Start to hear it.` : `Thank you for teaching the children of ${pack.name}.`)),
      h("div", { class: "spacer" }),
      startBtn,
      returning && pack.welcome
        ? h("button", { class: "btn btn-link", onclick: () => playStored(pack.welcome) }, `▶ Hear ${from}'s welcome again`)
        : null,
    ));
  }

  function begin() {
    if (!seq.some(i => i.kind === "word")) return showAdd(true);
    const first = firstUnfinished(seq);
    if (first < 0) return showDone();
    idx = first;
    showCard(true);
  }

  /* ================= R3 card ================= */

  let els = {};
  async function showCard(speakPrompt) {
    clear();
    const item = seq[idx];
    const setNo = Math.floor(idx / SET_SIZE);
    const setLen = Math.min(SET_SIZE, seq.length - setNo * SET_SIZE);
    const done = recordedCount(seq);

    const dots = h("div", { class: "set-dots", "aria-label": `Set ${setNo + 1}` });
    for (let k = 0; k < setLen; k++) {
      const it = seq[setNo * SET_SIZE + k];
      dots.append(h("span", { class: "dot" + (it.clipId ? " done" : "") + (setNo * SET_SIZE + k === idx ? " here" : "") }));
    }

    const voiceBtn = h("button", { class: "icon-btn", "aria-label": "Spoken help on or off",
      onclick: () => { setVoiceOn(!voiceOn()); voiceBtn.textContent = voiceOn() ? "🔊" : "🔇"; } }, voiceOn() ? "🔊" : "🔇");

    const pic = await pictureEl(item, "picture");
    if (!alive) return;
    pic.append(h("button", { class: "photo-swap", "aria-label": "Use a family photo", onclick: () => swapPhoto(item) }, "📷"));

    const text = label(item);
    const wordEl = h("div", { class: "word" + (text ? "" : " placeholder") + (text && text.length > 14 ? " longish" : "") },
      text && !isLong(text) ? text : (text ? "" : "Say the word for this picture"));
    const meaning = item.kit ? KIT[item.kit].hint : item.meaning;

    prompter = text && isLong(text) ? makePrompter(text) : null;

    els.status = h("div", { class: "status", role: "status" });
    els.thumb = h("div", { class: "thumb" });

    screen.append(...[
      h("header", { class: "rec-top" },
        h("button", { class: "btn btn-link", id: "stopBtn", onclick: showDone }, "✕ Stop for today"),
        h("span", { class: "count", id: "count" }, `Card ${idx + 1} of ${seq.length}`),
        voiceBtn),
      h("div", { class: "progress" },
        dots,
        h("span", { class: "bar" }, h("span", { style: { width: (done / seq.length * 100) + "%" } }))),
      h("button", { class: "btn btn-add", id: "addBtn", onclick: () => showAdd(false) }, "＋ Add your own word"),
      pic,
      wordEl,
      meaning ? h("div", { class: "meaning" }, meaning) : null,
      prompter ? prompter.el : null,
      els.status,
      h("div", { class: "spacer" }),
      els.thumb,
      h("nav", { class: "rec-nav" },
        h("button", { class: "btn btn-link", onclick: () => move(-1), disabled: idx === 0 }, "‹ Back"),
        h("button", { class: "btn btn-link", id: "skipBtn", onclick: () => move(1) }, "Skip ›")),
    ].filter(Boolean));
    pending = null;
    drawControls();

    if (speakPrompt) {
      let say = promptFor(item);
      if (done === 0 && !micBlocked && !(await micAllowed())) say += " When your phone asks, tap Allow.";
      speak(say);
    }
  }

  function move(d) {
    stopAll();
    idx = Math.max(0, Math.min(seq.length - 1, idx + d));
    showCard(true);
  }

  async function micAllowed() {
    try {
      const p = await navigator.permissions.query({ name: "microphone" });
      return p.state === "granted";
    } catch (e) { return false; }
  }

  function drawControls(msg) {
    const item = seq[idx];
    if (msg !== undefined) els.status.textContent = msg;
    if (take && take.recording) {
      const stop = h("button", { class: "rec-btn recording", id: "recBtn", "aria-label": "Stop", onclick: finishTake }, "■");
      els.rec = stop;
      els.thumb.replaceChildren(stop, h("div", { class: "rec-label" }, "Recording… tap when done"));
    } else if (pending) {
      els.thumb.replaceChildren(h("div", { class: "review" },
        h("button", { class: "btn btn-ghost btn-big", id: "listenBtn", onclick: () => playBlob(pending.blob) }, "▶ Listen"),
        h("div", { class: "review-row" },
          h("button", { class: "btn btn-soft btn-big", id: "redoBtn", onclick: redo }, "↺ Redo"),
          h("button", { class: "btn btn-primary btn-big", id: "keepBtn", onclick: keep }, "Keep ✓"))));
    } else if (item.clipId) {
      els.thumb.replaceChildren(h("div", { class: "review" },
        h("div", { class: "recorded-badge" }, "✓ Recorded"),
        h("div", { class: "review-row" },
          h("button", { class: "btn btn-ghost btn-big", onclick: () => playStored(item.clipId) }, "▶ Listen"),
          h("button", { class: "btn btn-soft btn-big", onclick: startTake }, "↺ Record again")),
        h("button", { class: "btn btn-primary btn-big", onclick: () => advance() }, "Next ›")));
    } else {
      const rec = h("button", { class: "rec-btn", id: "recBtn", "aria-label": "Record", onclick: startTake }, "●");
      els.rec = rec;
      const first = recordedCount(seq) === 0;
      els.thumb.replaceChildren(...[
        micBlocked ? micHelp() : (first ? micCoach() : null),
        rec,
        h("div", { class: "rec-label" }, "Tap, say it, tap again")].filter(Boolean));
    }
  }

  // Mic-permission walk-through, built into the first real word (R3).
  function micCoach() {
    return h("div", { class: "coach" },
      h("div", { class: "coach-phone", html: '<div class="coach-dialog"><span>Use your microphone?</span><b>Allow</b></div>' }),
      h("span", null, "Your phone will ask. Tap “Allow”."));
  }
  function micHelp() {
    return h("div", { class: "coach coach-blocked" },
      h("div", { class: "coach-phone", html: '<div class="coach-bar">🔒 guriyo…</div><div class="coach-dialog"><span>Microphone</span><b>Allow</b></div>' }),
      h("span", null, "The microphone is blocked. Tap the 🔒 next to the web address, then Microphone → Allow. Then tap the red button again."));
  }

  async function startTake() {
    stopPlayback(); stopSpeaking();
    if (!micSupported()) { drawControls("This browser can't record. Please open the link in Chrome."); return; }
    let stream;
    try { stream = await getMic(); }
    catch (e) {
      micBlocked = true;
      drawControls("");
      speak("The microphone is blocked. Tap the lock next to the web address, choose Microphone, then Allow. Then tap the red button again.");
      return;
    }
    if (!alive) return;
    micBlocked = false;
    const item = seq[idx];
    pending = null;
    take = new Take(stream, {
      maxMs: isLong(label(item)) ? LONG_MAX_MS : WORD_MAX_MS,
      onAutoStop: finishTake,
      onLevel: v => { if (els.rec) els.rec.style.setProperty("--lvl", v.toFixed(2)); },
    });
    take.start();
    if (prompter) prompter.start();
    drawControls("");
  }

  async function finishTake() {
    if (!take || !take.recording) return;
    const r = await take.stop();
    take = null;
    if (prompter) prompter.pause();
    if (!alive) return;
    if (r.tooShort) { drawControls("That was too short — nothing saved. Tap, say it fully, then tap again."); return; }
    if (r.silent) { drawControls("We didn't hear anything — nothing saved. Hold the phone closer and try again."); return; }
    pending = r;
    drawControls("Listen — happy with it?");
    playBlob(r.blob);
  }

  function redo() {
    stopPlayback();
    pending = null;
    if (prompter) prompter.reset();
    drawControls("");
  }

  async function keep() {
    if (!pending) return;
    const btn = document.getElementById("keepBtn");
    if (btn) btn.disabled = true;
    stopPlayback();
    const saved = await saveClip(seq[idx], pending.blob, pending.ms);
    pending = null;
    refresh(saved);
    advance();
  }

  // Keep auto-advances to the next unrecorded card; a finished set of 5 gets a short break.
  function advance() {
    const next = nextUnfinished(seq, idx);
    if (next < 0) return showDone();
    const setChanged = Math.floor(next / SET_SIZE) !== Math.floor(idx / SET_SIZE);
    const finishedSet = seq.slice(Math.floor(idx / SET_SIZE) * SET_SIZE, Math.floor(idx / SET_SIZE) * SET_SIZE + SET_SIZE).every(i => i.clipId);
    idx = next;
    if (setChanged && finishedSet) showBreak(); else showCard(true);
  }

  async function swapPhoto(item) {
    const file = await pickImage();
    if (!file || !alive) return;
    try {
      const blob = await compressPhoto(file);
      const id = "photo_" + newId("");
      await putBlob(id, blob);
      if (item.photo) forgetPhoto(item.photo);
      const updated = { ...item, photo: id };
      await putItem(updated);
      refresh(updated);
      showCard(false);
    } catch (e) { toast("That file is not a photo we can use."); }
  }

  /* ---------- teleprompter for long items (dua, story page) ---------- */

  function makePrompter(text) {
    const lines = splitLines(text);
    let line = 0, running = false, speed = 1, timer = null;
    const box = h("div", { class: "prompter", "aria-label": "Tap to pause or continue" });
    const lineEls = lines.map(l => h("p", null, l));
    box.append(...lineEls);
    const speedLabel = h("span", null, "1.0×");
    const setSpeed = d => { speed = Math.max(0.6, Math.min(1.8, Math.round((speed + d) * 10) / 10)); speedLabel.textContent = speed.toFixed(1) + "×"; };
    const wrap = h("div", { class: "prompter-wrap" }, box,
      h("div", { class: "speed" },
        h("button", { class: "icon-btn", "aria-label": "Slower", onclick: () => setSpeed(-0.2) }, "−"),
        speedLabel,
        h("button", { class: "icon-btn", "aria-label": "Faster", onclick: () => setSpeed(0.2) }, "＋")));

    function paint() {
      lineEls.forEach((el, i) => el.classList.toggle("on", i === line));
      const el = lineEls[line];
      box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" });
    }
    function tick() {
      clearTimeout(timer);
      if (!running) return;
      const ms = Math.max(1200, lines[line].length * 75) / speed;
      timer = setTimeout(() => {
        if (line < lines.length - 1) { line++; paint(); tick(); } else running = false;
      }, ms);
    }
    box.addEventListener("click", () => { running = !running; box.classList.toggle("paused", !running); tick(); });
    paint();
    return {
      el: wrap,
      start() { running = true; box.classList.remove("paused"); paint(); tick(); },
      pause() { running = false; clearTimeout(timer); },
      reset() { running = false; clearTimeout(timer); line = 0; paint(); },
      stop() { running = false; clearTimeout(timer); },
    };
  }
  function splitLines(text) {
    if (text.includes("\n")) return text.split("\n").map(s => s.trim()).filter(Boolean);
    const out = []; let cur = "";
    for (const w of text.split(/\s+/)) {
      if ((cur + " " + w).trim().length > 30 && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim();
    }
    if (cur) out.push(cur);
    return out;
  }

  /* ================= set break ================= */

  function showBreak() {
    clear();
    const setsDone = Math.floor(idx / SET_SIZE);
    const box = h("div", { class: "welcome break" },
      h("div", { class: "stars" }, "★★★★★"),
      h("h1", null, `Set ${setsDone} done!`),
      h("p", { class: "lede" }, `${recordedCount(seq)} of ${seq.length} recorded. Next, 5 more.`),
      h("div", { class: "spacer" }),
      h("button", { class: "btn btn-primary btn-huge", id: "nextSetBtn", onclick: () => showCard(true) }, "Next 5 ›"),
      h("button", { class: "btn btn-link", onclick: showDone }, "Stop for today"));
    screen.append(box);
    hearts(box, 8);
  }

  /* ================= custom word ================= */

  function showAdd(firstWord) {
    stopAll();
    clear();
    let photoBlob = null, preview = null;
    const word = h("input", { type: "text", id: "newWord", maxlength: 400, placeholder: "The word, as you say it", autocomplete: "off" });
    const meaning = h("input", { type: "text", id: "newMeaning", maxlength: 80, placeholder: "What it means (optional)", autocomplete: "off" });
    const pic = h("button", { class: "picture picture-pick", type: "button", id: "newPhotoBtn", onclick: async () => {
      const file = await pickImage(); if (!file) return;
      try {
        photoBlob = await compressPhoto(file);
        if (preview) URL.revokeObjectURL(preview);
        preview = URL.createObjectURL(photoBlob);
        pic.replaceChildren(h("img", { src: preview, alt: "" }));
      } catch (e) { toast("That file is not a photo we can use."); }
    } }, h("span", null, "📷 Add a family photo (optional)"));
    const err = h("div", { class: "form-error", role: "alert" });

    const save = async () => {
      const w = word.value.trim();
      if (!w) { err.textContent = "Type the word first."; word.focus(); return; }
      saveBtn.disabled = true;
      let photo = null;
      if (photoBlob) { photo = "photo_" + newId(""); await putBlob(photo, photoBlob); }
      const item = customItem(packId, teacherId, { word: w, meaning: meaning.value.trim(), photo }, items.filter(i => i.teacherId === teacherId));
      await putItem(item);
      if (preview) URL.revokeObjectURL(preview);
      refresh(item);
      idx = seq.findIndex(i => i.id === item.id);
      showCard(true);
    };
    const saveBtn = h("button", { class: "btn btn-primary btn-big", id: "saveWordBtn", onclick: save }, "Add word");

    screen.append(h("div", { class: "add-word" },
      h("h1", null, firstWord ? "Start with a word your family loves" : "Add a word your family loves"),
      pic,
      h("label", { class: "field" }, h("span", null, "The word"), word),
      h("label", { class: "field" }, h("span", null, "Small line for the teacher"), meaning),
      err,
      h("div", { class: "spacer" }),
      h("div", { class: "review-row" },
        firstWord ? null : h("button", { class: "btn btn-soft btn-big", onclick: () => showCard(false) }, "Cancel"),
        saveBtn)));
    word.focus();
  }

  /* ================= R4 done ================= */

  async function showDone() {
    stopAll();
    clear();
    const done = recordedCount(seq);
    const left = seq.length - done;
    const nextIdx = firstUnfinished(seq);

    const list = h("div", { class: "done-list" });
    for (const item of seq) {
      if (!item.clipId) continue;
      const thumb = await pictureEl(item, "thumb-pic");
      list.append(h("div", { class: "done-row" },
        thumb,
        h("span", { class: "done-label" }, label(item) || ""),
        h("button", { class: "btn btn-ghost play-btn", onclick: () => playStored(item.clipId) }, "▶")));
    }
    if (!alive) return;

    const others = h("div", { class: "others" });
    const box = h("div", { class: "done" },
      h("div", { class: "hearts-big", "aria-hidden": "true" }, "❤ ❤ ❤"),
      h("h1", null, left ? `${done} recorded` : "You did it!"),
      h("p", { class: "lede" }, left
        ? `Thank you, ${teacher.name}. ${left} cards are still waiting — next time we start at card ${nextIdx + 1}.`
        : `Every card is in your voice, ${teacher.name}. The children can hear you now — even when you are far away.`),
      left ? h("button", { class: "btn btn-primary btn-big", id: "keepGoingBtn", onclick: () => { idx = nextIdx; showCard(true); } }, "Keep recording ›") : null,
      h("button", { class: "btn btn-ghost btn-big", id: "otherBtn", onclick: () => showOthers(others) }, "Record for my other grandchildren"),
      others,
      list,
      h("button", { class: "btn btn-link", onclick: () => go("#/pack/" + packId) }, "Close"));
    screen.append(box);
    hearts(box, 16);
  }

  // R4 "record for my other grandchildren". With links (Step 3) this attaches the same record
  // link to another family's pack; on one phone it can only list the other packs stored here.
  async function showOthers(box) {
    const packs = (await listPacks()).filter(p => p.id !== packId);
    if (!packs.length) {
      box.replaceChildren(h("p", { class: "hint" }, "When another family sends you their link, open it and you can record for them too."));
      return;
    }
    box.replaceChildren(...packs.flatMap(p => p.teachers.map(t =>
      h("button", { class: "btn btn-ghost", onclick: () => go(`#/rec/${p.id}/${t.id}`) }, `${p.name} — as ${t.name}`))));
  }

  /* ================= plumbing ================= */

  function stopAll() {
    if (take && take.recording) { take.stop(); take = null; }
    if (prompter) prompter.stop();
    stopPlayback(); stopSpeaking();
  }
  function clear() {
    if (prompter) { prompter.stop(); prompter = null; }
    els = {};
    screen.replaceChildren();
  }

  // Resume: open at the exact first unfinished card. The welcome face (R1) is a door only when
  // there is something to show: the inviter's recorded welcome or the teacher's photo.
  const first = firstUnfinished(seq);
  idx = first < 0 ? 0 : first;
  if (seq.length && first < 0 && seq.some(i => i.kind === "word")) showDone();
  else if (pack.welcome || teacher.photo) showWelcome();
  else begin();

  return () => { alive = false; stopAll(); };
}
