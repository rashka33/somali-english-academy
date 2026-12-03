// P1, after creating: the pack and its teachers. In Step 1 everything is on one phone, so
// "Record as …" hands the phone to that teacher. Step 3 (P2) replaces it with a record link per teacher.

import { getPack, listItems } from "../db.js";
import { sequence, recordedCount } from "../pack.js";
import { photoUrl } from "../media.js";
import { iconSvg } from "../icons.js";
import { h, go } from "../ui.js";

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

  root.append(h("main", { class: "page" },
    h("button", { class: "back", onclick: () => go("#/") }, "‹ Packs"),
    h("h1", null, pack.name),
    h("p", { class: "hint" }, "Hand this phone to a teacher and tap their name. Everything stays on this phone."),
    ...rows,
    h("h2", { class: "section" }, "For the children"),
    h("button", { class: "btn btn-primary btn-big", id: "playBtn", onclick: () => go("#/play/" + packId) }, "▶ Open children's play"),
    h("p", { class: "hint" }, "Only recorded cards appear. To come back here, hold the 🏠 button for two seconds."),
  ));
}
