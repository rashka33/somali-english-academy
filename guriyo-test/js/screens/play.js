// Child end (Toba Standard): faces and pictures only, zero readable text, no fail states.
// C1 faces home · C2 a teacher's cards · C3 Listen & Find · C5 bedtime.
// Every sound a child hears from a person is that person's own recording.
// A picture-only HOME button sits in the same spot on every child screen; holding it for
// two seconds is the grown-up way out (back to the pack).

import { FACE_LIMIT, facePacks, getPack, listItems } from "../db.js";
import { playStored, stopPlayback, photoUrl } from "../media.js";
import { iconSvg } from "../icons.js";
import { pop, chime, fanfare, setMusic, musicOn, burst, burstAt, floatNotes, starShower } from "../fun.js";
import { h, go } from "../ui.js";

const ROUNDS = 5;
const MAX_CHOICES = 4;
const GROWN_UP_HOLD_MS = 2000;

export async function render(root, { packId, teacherId, mode }) {
  const pack = await getPack(packId);
  if (!pack) { go("#/"); return; }
  const items = await listItems(packId);

  let alive = true;
  let token = 0;
  const timers = new Set();
  const wait = ms => new Promise(r => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });

  // Plays clips one after another. A newer say() (or leaving the screen) cancels the rest.
  async function say(...ids) {
    const my = ++token;
    for (const id of ids) {
      if (!id) continue;
      if (my !== token || !alive) return false;
      await playStored(id);
    }
    return my === token && alive;
  }
  function hush() { token++; stopPlayback(); }

  /* ---- per-teacher view of the pack ---- */
  function voice(tid, entries = items) {
    const mine = entries.filter(i => i.teacherId === tid && i.clipId);
    const kit = Object.fromEntries(mine.filter(i => i.kit).map(i => [i.kit, i.clipId]));
    return {
      words: mine.filter(i => i.kind === "word").sort((a, b) => a.order - b.order),
      bedtime: mine.filter(i => i.kind === "bedtime").sort((a, b) => a.order - b.order),
      kit,
      any: mine.length > 0,
    };
  }
  const teachers = pack.teachers;
  const teacher = teacherId ? teachers.find(t => t.id === teacherId) : null;
  if (teacherId && !teacher) { go("#/play/" + packId); return; }

  async function faceEl(t, cls) {
    const el = h("span", { class: "face " + cls });
    const url = await photoUrl(t.photo);
    if (url) el.append(h("img", { src: url, alt: "" })); else el.innerHTML = iconSvg("teacher");
    return el;
  }
  function iconBtn(icon, label, cls, onclick) {
    return h("button", { class: "kid-btn " + cls, "aria-label": label, html: iconSvg(icon), onclick });
  }

  /* ---- the frame every child screen shares ---- */
  const screen = h("div", { class: "child" });
  const homeBtn = iconBtn("home", "Home", "home-btn", e => {
    if (held) { held = false; return; }
    pop(); burst(e.clientX, e.clientY, 5);
    if (!teacherId && !mode) { homeBtn.classList.remove("bounce"); void homeBtn.offsetWidth; homeBtn.classList.add("bounce"); return; }
    go("#/play/" + packId);
  });
  let held = false, holdTimer = null;
  homeBtn.addEventListener("pointerdown", () => { held = false; holdTimer = setTimeout(() => { held = true; go("#/pack/" + packId); }, GROWN_UP_HOLD_MS); });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) homeBtn.addEventListener(ev, () => clearTimeout(holdTimer));
  const musicBtn = iconBtn("music", "Music", "music-btn" + (musicOn() ? " on" : ""), e => {
    pop(); burst(e.clientX, e.clientY);
    setMusic(!musicOn());
    musicBtn.classList.toggle("on", musicOn());
  });
  screen.append(homeBtn, musicBtn);
  root.append(screen);

  if (mode === "bed") await bedtime();
  else if (mode === "find") await listenAndFind();
  else if (teacher) await cards();
  else await faces();

  /* ================= C1 faces home ================= */

  async function faces() {
    screen.classList.add("c1");
    const grid = h("div", { class: "faces" });
    let i = 0;
    const slots = (await facePacks(pack)).flatMap(p =>
      p.teachers.map(t => ({ t, owner: p.id }))).slice(0, FACE_LIMIT);
    const byPack = new Map([[packId, items]]);
    for (const { t, owner } of slots) {
      if (!byPack.has(owner)) byPack.set(owner, await listItems(owner));
      const v = voice(t.id, byPack.get(owner));
      const face = await faceEl(t, "face-kid" + (v.any ? "" : " quiet"));
      face.style.animationDelay = (i++ * 0.4) + "s";
      const btn = h("button", { class: "face-btn-kid", "aria-label": t.name, "data-teacher": t.id }, face);
      let going = false;
      btn.addEventListener("click", async e => {
        pop(); burst(e.clientX, e.clientY);
        if (!v.any) { face.classList.remove("wobble"); void face.offsetWidth; face.classList.add("wobble"); return; }
        if (going) { go(`#/play/${owner}/${t.id}`); return; }   // second tap: straight in
        going = true;
        face.classList.add("speaking");
        // Hear that person immediately: their greeting, then their cards.
        await say(v.kit.greeting);
        if (alive) go(`#/play/${owner}/${t.id}`);
      });
      grid.append(btn);
    }
    if (slots.length < FACE_LIMIT) {
      grid.append(h("button", {
        class: "face face-kid add-face", "aria-label": "Add a teacher",
        onclick: () => go("#/new/" + packId),
        html: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 26v48M26 50h48" stroke="currentColor" stroke-width="10" stroke-linecap="round"/></svg>',
      }));
    }
    const anyBed = teachers.some(t => voice(t.id).bedtime.length || voice(t.id).kit.bye_tomorrow);
    screen.append(grid,
      h("div", { class: "kid-bottom" },
        anyBed ? iconBtn("good_night", "Bedtime", "moon-btn", e => { pop(); burst(e.clientX, e.clientY); go(`#/play/${packId}/bed`); }) : null));
  }

  /* ================= C2 a teacher's cards ================= */

  async function cards() {
    screen.classList.add("c2");
    const v = voice(teacher.id);
    const face = await faceEl(teacher, "face-kid face-top");
    const faceBtn = h("button", { class: "face-btn-kid top", "aria-label": teacher.name, onclick: e => {
      pop(); burst(e.clientX, e.clientY); face.classList.add("speaking");
      say(v.kit.greeting).then(() => face.classList.remove("speaking"));
    } }, face);

    const grid = h("div", { class: "kid-grid" });
    let playing = null;
    v.words.forEach((w, i) => {
      const card = h("button", { class: "kid-card", "aria-label": "Picture", "data-item": w.id });
      card.style.animationDelay = (i * 0.35) + "s";
      card.style.animationDuration = (2.6 + (i % 3) * 0.5) + "s";
      fillPicture(card, w);
      card.addEventListener("click", async e => {
        pop(); burst(e.clientX, e.clientY);
        if (playing) playing.classList.remove("playing");
        chime();
        playing = card; card.classList.add("playing"); floatNotes(card);
        await say(w.clipId);
        card.classList.remove("playing");
        if (playing === card) playing = null;
      });
      grid.append(card);
    });

    const canFind = v.words.length >= 2 && v.kit.where_is && (v.kit.praise || v.kit.yes);
    const canBed = v.bedtime.length || v.kit.bye_tomorrow;
    screen.append(faceBtn, grid, h("div", { class: "kid-bottom" },
      canFind ? iconBtn("where_is", "Listen and find", "find-btn", e => { pop(); burst(e.clientX, e.clientY); go(`#/play/${packId}/${teacher.id}/find`); }) : null,
      canBed ? iconBtn("good_night", "Bedtime", "moon-btn", e => { pop(); burst(e.clientX, e.clientY); go(`#/play/${packId}/${teacher.id}/bed`); }) : null));
  }

  async function fillPicture(el, item) {
    const url = await photoUrl(item.photo);
    if (url) el.prepend(h("img", { class: "photo", src: url, alt: "" }));
    else el.insertAdjacentHTML("afterbegin", iconSvg(item.icon));
  }

  /* ================= C3 Listen & Find ================= */

  async function listenAndFind() {
    screen.classList.add("c3");
    const v = voice(teacher.id);
    if (!(v.words.length >= 2 && v.kit.where_is && (v.kit.praise || v.kit.yes))) { go(`#/play/${packId}/${teacher.id}`); return; }
    const praise = [v.kit.yes, v.kit.praise].filter(Boolean);

    const face = await faceEl(teacher, "face-kid face-top");
    const faceBtn = h("button", { class: "face-btn-kid top", "aria-label": teacher.name, onclick: () => { if (!busy) ask(); } }, face);
    const stars = h("div", { class: "kid-stars", "aria-hidden": "true" }, ...Array.from({ length: ROUNDS }, () => h("span", null, "★")));
    const grid = h("div", { class: "kid-grid find" });
    const bottom = h("div", { class: "kid-bottom" });
    screen.append(faceBtn, stars, grid, bottom);

    let round = 0, target = null, last = null, busy = false;

    function pickRound() {
      const pool = v.words.filter(w => w !== last || v.words.length === 1);
      target = pool[Math.floor(Math.random() * pool.length)];
      last = target;
      const others = shuffle(v.words.filter(w => w !== target)).slice(0, Math.min(MAX_CHOICES, v.words.length) - 1);
      const choices = shuffle([target, ...others]);
      grid.replaceChildren();
      for (const w of choices) {
        const card = h("button", { class: "kid-card", "aria-label": "Picture", "data-item": w.id });
        fillPicture(card, w);
        card.addEventListener("click", () => tap(card, w));
        grid.append(card);
      }
    }
    async function ask() {
      face.classList.add("speaking");
      await say(v.kit.where_is, target.clipId);
      face.classList.remove("speaking");
    }
    async function tap(card, w) {
      if (busy) return;
      pop();
      if (w === target) {
        busy = true; hush();
        card.classList.add("playing"); floatNotes(card);
        burstAt(card, 12); fanfare();
        stars.children[round].classList.add("lit");
        await say(praise[round % praise.length]);
        if (!alive) return;
        card.classList.remove("playing");
        round++;
        await wait(400);
        if (!alive) return;
        busy = false;
        if (round >= ROUNDS) return finish();
        pickRound(); ask();
      } else {
        // No wrong-answer state: the picture gives a soft wiggle and the teacher asks again, warmly.
        card.classList.remove("wiggle"); void card.offsetWidth; card.classList.add("wiggle");
        face.classList.add("speaking");
        await say(v.kit.try_again, v.kit.where_is, target.clipId);
        face.classList.remove("speaking");
      }
    }
    async function finish() {
      busy = true;
      grid.replaceChildren();
      screen.classList.add("won");
      face.classList.add("speaking", "dance");
      starShower(screen); fanfare();
      await say(v.kit.child_name, v.kit.praise || v.kit.yes);
      face.classList.remove("speaking");
      if (!alive) return;
      bottom.replaceChildren(
        iconBtn("again", "Play again", "again-btn", () => {
          pop();
          round = 0; busy = false; bottom.replaceChildren();
          screen.classList.remove("won"); face.classList.remove("dance");
          for (const s of stars.children) s.classList.remove("lit");
          pickRound(); ask();
        }),
        iconBtn("custom", "Cards", "cards-btn", () => { pop(); go(`#/play/${packId}/${teacher.id}`); }));
    }

    pickRound();
    // Browsers need a tap before sound; the very first ask waits for one if needed.
    ask();
  }

  /* ================= C5 bedtime ================= */

  async function bedtime() {
    screen.classList.add("c5");
    setMusic(false); musicBtn.classList.remove("on");
    const who = teacher ? [teacher] : teachers.filter(t => voice(t.id).any);
    const dim = h("div", { class: "dim" });
    const moon = h("div", { class: "bed-moon", html: iconSvg("good_night") });
    const faceRow = h("div", { class: "bed-faces" });
    const faceEls = {};
    for (const t of who) { faceEls[t.id] = await faceEl(t, "face-kid face-small"); faceRow.append(faceEls[t.id]); }
    screen.append(dim, moon, faceRow);
    document.body.classList.add("bedtime");

    // The Bedtime set, slowly: goodnight, bedtime dua, a story if recorded — then the recorded goodbye.
    const steps = [];
    for (const t of who) for (const b of voice(t.id).bedtime) steps.push([t, b.clipId]);
    const byeFrom = [...who].reverse().find(t => voice(t.id).kit.bye_tomorrow);
    if (byeFrom) steps.push([byeFrom, voice(byeFrom.id).kit.bye_tomorrow]);

    await wait(900);
    for (let i = 0; i < steps.length && alive; i++) {
      const [t, clip] = steps[i];
      dim.style.opacity = String(0.25 + 0.55 * (i / Math.max(1, steps.length)));
      faceEls[t.id].classList.add("speaking");
      await say(clip);
      faceEls[t.id].classList.remove("speaking");
      await wait(1400);
    }
    if (!alive) return;
    dim.style.opacity = "0.85";
    screen.classList.add("asleep");
    moon.innerHTML = iconSvg("sleep");
  }

  return () => {
    alive = false;
    hush();
    for (const t of timers) clearTimeout(t);
    clearTimeout(holdTimer);
    document.body.classList.remove("bedtime");
    // Music keeps playing between child screens, and stops when a grown-up leaves play.
    setTimeout(() => { if (!location.hash.startsWith("#/play/")) setMusic(false); }, 0);
  };
}

function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
