// Pack rules: building a pack's items and the recorder's card order.

import { newId } from "./db.js";
import { STARTER_SLOTS, STARTER_TEXT, GAME_KIT } from "./template.js";

export const SET_SIZE = 5;
const CUSTOM_ORDER_BASE = 1000;

// Every teacher gets their own copy of each card, so each family voice is kept separately.
export function itemsForTeacher(packId, teacherId, template) {
  const now = Date.now();
  const items = GAME_KIT.map((g, i) => ({
    id: newId("i_"), packId, teacherId, kind: g.kind, kit: g.key, icon: g.icon,
    word: "", meaning: "", order: i, created: now,
  }));
  if (template === "starter") {
    for (const s of STARTER_SLOTS) {
      const text = STARTER_TEXT[s.slot] || {};
      items.push({
        id: newId("i_"), packId, teacherId, kind: "word", slot: s.slot, icon: s.icon,
        word: text.word || "", meaning: text.meaning || "", order: s.slot, created: now,
      });
    }
  }
  return items;
}

export function customItem(packId, teacherId, { word, meaning, photo }, existing) {
  const maxOrder = existing.filter(i => i.kind === "word").reduce((m, i) => Math.max(m, i.order), CUSTOM_ORDER_BASE - 1);
  return {
    id: newId("i_"), packId, teacherId, kind: "word", custom: true, icon: "custom",
    word, meaning: meaning || "", photo: photo || null, order: maxOrder + 1, created: Date.now(),
  };
}

// Recorder order (R2 + R3): the first card is a REAL word, so the mic walk-through happens
// on something meaningful; then the Game Kit; then the remaining words.
export function sequence(items, teacherId) {
  const mine = items.filter(i => i.teacherId === teacherId);
  const words = mine.filter(i => i.kind === "word").sort((a, b) => a.order - b.order);
  const kit = mine.filter(i => i.kit).sort((a, b) => a.order - b.order);
  if (!words.length) return kit;
  return [words[0], ...kit, ...words.slice(1)];
}

export function firstUnfinished(seq) {
  return seq.findIndex(i => !i.clipId);
}

// Next card without a recording, looking forward from `from` and wrapping round.
export function nextUnfinished(seq, from) {
  for (let k = 1; k <= seq.length; k++) {
    const i = (from + k) % seq.length;
    if (!seq[i].clipId) return i;
  }
  return -1;
}

export function recordedCount(seq) {
  return seq.filter(i => i.clipId).length;
}

export function isLong(text) {
  return !!text && (text.length > 40 || text.includes("\n"));
}
