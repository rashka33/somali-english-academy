// P1 entry: the parent's packs on this phone, and "Create a pack".

import { listPacks, listItems } from "../db.js";
import { sequence, recordedCount } from "../pack.js";
import { h, go } from "../ui.js";

export async function render(root) {
  const packs = await listPacks();
  const list = h("div", { class: "pack-list" });
  for (const p of packs) {
    const items = await listItems(p.id);
    let done = 0, total = 0;
    for (const t of p.teachers) { const seq = sequence(items, t.id); done += recordedCount(seq); total += seq.length; }
    list.append(h("button", { class: "pack-row", onclick: () => go("#/pack/" + p.id) },
      h("span", { class: "pack-row-name" }, p.name),
      h("span", { class: "pack-row-meta" }, `${p.teachers.length} ${p.teachers.length === 1 ? "teacher" : "teachers"} · ${done} of ${total} recorded`),
    ));
  }

  root.append(h("main", { class: "page" },
    h("h1", { class: "brand" }, "Guriyo"),
    h("p", { class: "lede" }, "Your family's voices, teaching your children at home."),
    h("button", { class: "btn btn-primary btn-big", onclick: () => go("#/new") }, "＋ Create a pack"),
    packs.length ? h("h2", { class: "section" }, "Your packs") : null,
    list,
  ));
}
