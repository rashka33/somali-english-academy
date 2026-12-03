// P1 Create pack: name the pack, add teachers (name + optional photo), record the welcome
// the teachers hear first (R1), and pick the starter template or start blank.

import { createPack, putBlob, newId } from "../db.js";
import { itemsForTeacher } from "../pack.js";
import { getMic, Take, playBlob, stopPlayback, compressPhoto, micSupported } from "../media.js";
import { STARTER_SLOTS } from "../template.js";
import { iconSvg } from "../icons.js";
import { pop, chime, burstAt, floatNotes } from "../fun.js";
import { h, go, pickImage, toast } from "../ui.js";

const WELCOME_MAX_MS = 15000;
const DEMO_MAX_MS = 10000;

export async function render(root) {
  const teachers = [];       // { id, name, photoBlob, photoUrl }
  let template = "starter";
  let welcome = null;        // Blob

  const nameInput = h("input", { type: "text", id: "packName", maxlength: 60, placeholder: "e.g. Amina and Yusuf's words", autocomplete: "off" });
  const inviterInput = h("input", { type: "text", id: "inviterName", maxlength: 40, placeholder: "e.g. Amina (Mum)", autocomplete: "off" });

  /* ---- teachers ---- */
  const teacherList = h("div", { class: "teacher-list" });
  function addTeacher() {
    const t = { id: newId("t_"), name: "", photoBlob: null, photoUrl: null };
    teachers.push(t);
    drawTeachers();
    const inputs = teacherList.querySelectorAll("input");
    inputs[inputs.length - 1].focus();
  }
  function drawTeachers() {
    teacherList.replaceChildren(...teachers.map((t, i) => {
      const face = h("button", { class: "face-btn", type: "button", "aria-label": "Add a photo",
        onclick: async () => {
          const file = await pickImage(); if (!file) return;
          try {
            t.photoBlob = await compressPhoto(file);
            if (t.photoUrl) URL.revokeObjectURL(t.photoUrl);
            t.photoUrl = URL.createObjectURL(t.photoBlob);
            drawTeachers();
          } catch (e) { toast("That file is not a photo we can use."); }
        } });
      if (t.photoUrl) face.append(h("img", { src: t.photoUrl, alt: "" }));
      else face.innerHTML = iconSvg("teacher") + '<span class="face-plus">📷</span>';
      const input = h("input", { type: "text", maxlength: 30, placeholder: i === 0 ? "e.g. Grandma" : "Name", value: t.name, "aria-label": "Teacher name" });
      input.addEventListener("input", () => { t.name = input.value; showDemoIfReady(); });
      const remove = teachers.length > 1
        ? h("button", { class: "icon-btn", type: "button", "aria-label": "Remove", onclick: () => { teachers.splice(i, 1); drawTeachers(); } }, "✕")
        : null;
      return h("div", { class: "teacher-row" }, face, input, remove);
    }));
    showDemoIfReady();
  }

  /* ---- setup demo moment: record one word, see it on a child's card ---- */
  // A try-out only: the word is not saved into the pack (the pack does not exist yet).
  const demoBox = h("div", { class: "demo", id: "demoBox", hidden: true });
  let demoTake = null, demoClip = null;
  function showDemoIfReady() {
    const ready = teachers.some(t => t.name.trim());
    demoBox.hidden = !ready;
    if (ready && !demoBox.childElementCount) drawDemo();
  }
  function drawDemo(msg) {
    const status = h("div", { class: "small-status" }, msg || "");
    if (demoTake && demoTake.recording) {
      demoBox.replaceChildren(
        h("strong", null, "Say one word your child knows"),
        h("button", { type: "button", class: "btn btn-rec-small recording", id: "demoStop", onclick: stopDemo }, "■ Stop"), status);
      return;
    }
    if (demoClip) {
      const t = teachers.find(x => x.name.trim());
      const card = h("button", { type: "button", class: "kid-card demo-card", id: "demoCard", "aria-label": "Play the word" });
      if (t && t.photoUrl) card.append(h("img", { class: "photo", src: t.photoUrl, alt: "" }));
      else card.innerHTML = iconSvg("custom");
      const playCard = async () => {
        pop(); chime(); burstAt(card, 9);
        card.classList.add("playing"); floatNotes(card);
        await playBlob(demoClip);
        card.classList.remove("playing");
      };
      card.addEventListener("click", playCard);
      demoBox.replaceChildren(
        h("strong", null, "This is what your child sees and hears"),
        card,
        h("p", { class: "hint" }, "Tap the card to hear it again. This is a try-out: the word isn't saved."),
        h("button", { type: "button", class: "btn btn-soft", onclick: () => { stopPlayback(); demoClip = null; drawDemo(); } }, "↺ Try another word"));
      playCard();
      return;
    }
    demoBox.replaceChildren(
      h("strong", null, "See the magic first"),
      h("p", { class: "hint" }, "Record one word now and hear it the way your child will."),
      h("button", { type: "button", class: "btn btn-rec-small", id: "demoRec", onclick: startDemo }, "● Record one word now"), status);
  }
  async function startDemo() {
    if (!micSupported()) return drawDemo("This browser can't record. Try Chrome.");
    let stream;
    try { stream = await getMic(); }
    catch (e) { return drawDemo("The microphone is blocked. Allow it for this site, then try again."); }
    demoTake = new Take(stream, { maxMs: DEMO_MAX_MS, onAutoStop: stopDemo });
    demoTake.start();
    drawDemo();
  }
  async function stopDemo() {
    if (!demoTake || !demoTake.recording) return;
    const r = await demoTake.stop();
    demoTake = null;
    if (r.tooShort || r.silent) { drawDemo(r.silent ? "We didn't hear anything. Try again." : "Too short. Try again."); return; }
    demoClip = r.blob;
    drawDemo();
  }

  /* ---- template ---- */
  const tplStarter = h("button", { type: "button", class: "choice", onclick: () => pickTemplate("starter") },
    h("span", { class: "choice-icons", html: STARTER_SLOTS.slice(8, 12).map(s => iconSvg(s.icon)).join("") }),
    h("strong", null, `Starter pack — ${STARTER_SLOTS.length} everyday pictures`),
    h("span", null, "Family, food, home, body, animals, greetings. Teachers say the word for each picture. Written words are added once a teacher has checked them."));
  const tplBlank = h("button", { type: "button", class: "choice", onclick: () => pickTemplate("blank") },
    h("span", { class: "choice-icons", html: iconSvg("custom") }),
    h("strong", null, "Start blank"),
    h("span", null, "Only your own words and photos."));
  function pickTemplate(t) {
    template = t;
    tplStarter.classList.toggle("on", t === "starter");
    tplBlank.classList.toggle("on", t === "blank");
  }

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
    welcome = r.blob;
    drawWelcome("Saved. Teachers hear this first.");
  }

  /* ---- create ---- */
  const err = h("div", { class: "form-error", role: "alert" });
  async function create() {
    const name = nameInput.value.trim();
    const named = teachers.filter(t => t.name.trim());
    if (!name) { err.textContent = "Give the pack a name."; nameInput.focus(); return; }
    if (!named.length) { err.textContent = "Add at least one teacher."; teacherList.querySelector("input").focus(); return; }
    if (take && take.recording) await stopWelcome();
    err.textContent = "";
    createBtn.disabled = true;

    const packId = newId("p_");
    const pack = { id: packId, name, inviterName: inviterInput.value.trim(), template, teachers: [], created: Date.now() };
    for (const t of named) {
      const entry = { id: t.id, name: t.name.trim() };
      if (t.photoBlob) { entry.photo = "photo_" + t.id; await putBlob(entry.photo, t.photoBlob); }
      pack.teachers.push(entry);
    }
    if (welcome) { pack.welcome = "welcome_" + packId; await putBlob(pack.welcome, welcome); }
    const items = pack.teachers.flatMap(t => itemsForTeacher(packId, t.id, template));
    await createPack(pack, items);
    go("#/pack/" + packId);
  }
  const createBtn = h("button", { class: "btn btn-primary btn-big", type: "button", id: "createBtn", onclick: create }, "Create pack");

  addTeacher();
  pickTemplate("starter");
  drawWelcome();

  root.append(h("main", { class: "page" },
    h("button", { class: "back", onclick: () => go("#/") }, "‹ Back"),
    h("h1", null, "Create a pack"),
    h("label", { class: "field" }, h("span", null, "Pack name"), nameInput),
    h("h2", { class: "section" }, "Who will teach?"),
    h("p", { class: "hint" }, "Grandparents, aunties, the madrasa teacher — anyone whose voice the children should hear. A photo becomes the face the children tap."),
    teacherList,
    h("button", { class: "btn btn-ghost", type: "button", id: "addTeacherBtn", onclick: addTeacher }, "＋ Add another teacher"),
    demoBox,
    h("h2", { class: "section" }, "Start with"),
    h("div", { class: "choices" }, tplStarter, tplBlank),
    h("h2", { class: "section" }, "A welcome for your teachers"),
    h("p", { class: "hint" }, "Optional. Up to 15 seconds in your own voice — teachers hear it before they start."),
    h("label", { class: "field" }, h("span", null, "Your name"), inviterInput),
    welcomeBox,
    err,
    createBtn,
  ));

  return () => {
    if (take && take.recording) take.stop();
    if (demoTake && demoTake.recording) demoTake.stop();
    stopPlayback();
  };
}
