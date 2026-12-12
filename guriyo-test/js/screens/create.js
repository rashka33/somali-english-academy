import { FACE_LIMIT, facePacks, getPack, createPack, putBlob, newId } from "../db.js";
import { itemsForTeacher } from "../pack.js";
import { compressPhoto } from "../media.js";
import { STARTER_SLOTS } from "../template.js";
import { iconSvg } from "../icons.js";
import { h, go, pickImage, toast } from "../ui.js";

export async function render(root, { fromPack } = {}) {
  const back = fromPack ? "#/play/" + fromPack : "#/";
  const source = fromPack && await getPack(fromPack);
  async function full() {
    return (await facePacks(source)).flatMap(p => p.teachers).length >= FACE_LIMIT;
  }
  if (fromPack && (!source || await full())) { go(back); return; }
  const teachers = [];       // { id, name, photoBlob, photoUrl }
  let template = "starter";
  const nameInput = h("input", { type: "text", id: "packName", maxlength: 60, placeholder: "e.g. Amina and Yusuf's words", autocomplete: "off" });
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
      input.addEventListener("input", () => { t.name = input.value; updateStart(); });
      const remove = teachers.length > 1
        ? h("button", { class: "icon-btn", type: "button", "aria-label": "Remove", onclick: () => { teachers.splice(i, 1); drawTeachers(); } }, "✕")
        : null;
      return h("div", { class: "teacher-row" }, face, input, remove);
    }));
    updateStart();
  }

  function updateStart() {
    createBtn.disabled = !teachers.some(t => t.name.trim());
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

  /* ---- create ---- */
  const err = h("div", { class: "form-error", role: "alert" });
  async function create() {
    const named = teachers.filter(t => t.name.trim());
    if (!named.length) { err.textContent = "Add at least one teacher."; teacherList.querySelector("input").focus(); return; }
    err.textContent = "";
    createBtn.disabled = true;

    if (source && await full()) { go(back); return; }
    const name = nameInput.value.trim() || named[0].name.trim() + "'s pack";
    const packId = newId("p_");
    const pack = { id: packId, name, inviterName: "", template, teachers: [], created: Date.now() };
    if (source) pack.homeId = source.homeId || source.id;
    for (const t of named) {
      const entry = { id: t.id, name: t.name.trim() };
      if (t.photoBlob) { entry.photo = "photo_" + t.id; await putBlob(entry.photo, t.photoBlob); }
      pack.teachers.push(entry);
    }
    const items = pack.teachers.flatMap(t => itemsForTeacher(packId, t.id, template));
    await createPack(pack, items);
    go(`#/rec/${packId}/${named[0].id}`);
  }
  const createBtn = h("button", { class: "btn btn-primary btn-big", type: "button", id: "createBtn", onclick: create }, "● Start recording");

  addTeacher();
  pickTemplate("starter");

  root.append(h("main", { class: "page" },
    h("button", { class: "back", onclick: () => go(back) }, "‹ Back"),
    h("h1", null, "Create a pack"),
    h("label", { class: "field" }, h("span", null, "Pack name (optional)"), nameInput),
    h("h2", { class: "section" }, "Who will teach?"),
    h("p", { class: "hint" }, "Grandparents, aunties, the madrasa teacher — anyone whose voice the children should hear. A photo becomes the face the children tap."),
    teacherList,
    !source && h("button", { class: "btn btn-ghost", type: "button", id: "addTeacherBtn", onclick: addTeacher }, "＋ Add another teacher"),
    h("h2", { class: "section" }, "Start with"),
    h("div", { class: "choices" }, tplStarter, tplBlank),
    err,
    createBtn,
  ));

  return () => {
    for (const t of teachers) if (t.photoUrl) URL.revokeObjectURL(t.photoUrl);
  };
}
