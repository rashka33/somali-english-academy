// P1, after creating: the pack and its teachers. In Step 1 everything is on one phone, so
// "Record as …" hands the phone to that teacher. Step 3 (P2) replaces it with a record link per teacher.

import { getPack, listItems, getBlob, putBlob, putPack } from "../db.js";
import { sequence, recordedCount } from "../pack.js";
import { photoUrl, getMic, Take, playBlob, stopPlayback, micSupported } from "../media.js";
import { iconSvg } from "../icons.js";
import { h, go } from "../ui.js";

const WELCOME_MAX_MS = 15000;

export async function render(root, { packId }) {
  const pack = await getPack(packId);
  if (!pack) { go("#/"); return; }
  const items = await listItems(packId);

  const rows = [];
  for (const t of pack.teachers) {
    const seq = sequence(items, t.id);
    const done = recordedCount(seq);
    const face = h("span", { class: "face face-md" });
    const url = await photoUrl(t.photo);
    if (url) face.append(h("img", { src: url, alt: "" })); else face.innerHTML = iconSvg("teacher");
    rows.push(h("div", { class: "teacher-card" },
      face,
      h("div", { class: "teacher-card-body" },
        h("strong", null, t.name),
        h("span", { class: "meta" }, `${done} of ${seq.length} recorded`),
        h("span", { class: "bar" }, h("span", { style: { width: (seq.length ? done / seq.length * 100 : 0) + "%" } })),
      ),
      h("button", { class: "btn btn-primary", onclick: () => go(`#/rec/${packId}/${t.id}`) }, done ? "Continue ›" : "Record ›"),
    ));
  }

  const inviterInput = h("input", { type: "text", id: "inviterName", value: pack.inviterName, maxlength: 40, placeholder: "e.g. Amina (Mum)", autocomplete: "off" });

  let welcome = pack.welcome ? await getBlob(pack.welcome) : null;
  /* ---- welcome (R1 source) ---- */
  const welcomeBox = h("div", { class: "welcome-rec" });
  let take = null;
  function drawWelcome(msg) {
    const status = h("div", { class: "small-status" }, msg || "");
    if (take && take.recording) {
      welcomeBox.replaceChildren(h("button", { type: "button", class: "btn btn-rec-small recording", onclick: stopWelcome }, "■ Stop"), status);
    } else if (welcome) {
      welcomeBox.replaceChildren(
        h("button", { type: "button", class: "btn btn-ghost", onclick: () => playBlob(welcome) }, "▶ Listen"),
        h("button", { type: "button", class: "btn btn-soft", onclick: () => { welcome = null; drawWelcome(); } }, "↺ Redo"),
        status);
    } else {
      welcomeBox.replaceChildren(h("button", { type: "button", class: "btn btn-rec-small", onclick: startWelcome }, "● Record welcome"), status);
    }
  }
  async function startWelcome() {
    if (!micSupported()) return drawWelcome("This browser can't record. Try Chrome.");
    let stream;
    try { stream = await getMic(); }
    catch (e) { return drawWelcome("The microphone is blocked. Allow it for this site, then try again."); }
    take = new Take(stream, { maxMs: WELCOME_MAX_MS, onAutoStop: stopWelcome });
    take.start();
    drawWelcome("Recording… up to 15 seconds.");
  }
  async function stopWelcome() {
    if (!take || !take.recording) return;
    const r = await take.stop();
    take = null;
    if (r.tooShort || r.silent) { drawWelcome(r.silent ? "We didn't hear anything. Try again." : "Too short. Try again."); return; }
    const key = pack.welcome || "welcome_" + packId;
    await putBlob(key, r.blob);
    pack.welcome = key;
    pack.inviterName = inviterInput.value.trim();
    await putPack(pack);
    welcome = r.blob;
    drawWelcome("Saved. Teachers hear this first.");
  }

  drawWelcome();
  root.append(h("main", { class: "page" },
    h("button", { class: "back", onclick: () => go("#/") }, "‹ Packs"),
    h("h1", null, pack.name),
    h("p", { class: "hint" }, "Hand this phone to a teacher and tap their name. Everything stays on this phone."),
    ...rows,
    h("h2", { class: "section" }, "For the children"),
    h("button", { class: "btn btn-primary btn-big", id: "playBtn", onclick: () => go("#/play/" + packId) }, "▶ Open children's play"),
    h("p", { class: "hint" }, "Only recorded cards appear. To come back here, hold the 🏠 button for two seconds."),
    h("h2", { class: "section" }, "Welcome message — record or re-record"),
    h("p", { class: "hint" }, "Optional. Up to 15 seconds in your own voice — teachers hear it before they start."),
    h("label", { class: "field" }, h("span", null, "Your name"), inviterInput),
    welcomeBox,
  ));

  return () => {
    if (take && take.recording) take.stop();
    stopPlayback();
  };
}
