// Starter template + Game Kit.
//
// SOMALI TEXT GATE: the starter list (reference/starter-pack-50-draft.md) enters the build ONLY
// after Zamzam's check is recorded. Until then every slot ships with an icon and EMPTY text.
// To open the gate: add a STARTER_TEXT entry per checked slot ({ word, meaning }) together with
// a note of who checked it and when. Nothing else needs to change.
export const STARTER_TEXT = {
  // Slots 1–20: checked by Zamzam on Dec 3, 2026 (sheets 1–2) — all correct, cleared for the build.
  // Slots 21–50 are not checked yet and stay picture-only.
  1:  { word: "Hooyo",   meaning: "mother" },
  2:  { word: "Aabbe",   meaning: "father" },
  3:  { word: "Ayeeyo",  meaning: "grandmother" },
  4:  { word: "Awoowe",  meaning: "grandfather" },
  5:  { word: "Walaal",  meaning: "brother/sister" },
  6:  { word: "Adeer",   meaning: "uncle" },
  7:  { word: "Eedo",    meaning: "aunt" },
  8:  { word: "Cunug",   meaning: "child" },
  9:  { word: "Biyo",    meaning: "water" },
  10: { word: "Caano",   meaning: "milk" },
  11: { word: "Shaah",   meaning: "tea" },
  12: { word: "Qaxwo",   meaning: "coffee" },
  13: { word: "Rooti",   meaning: "bread" },
  14: { word: "Bariis",  meaning: "rice" },
  15: { word: "Baasto",  meaning: "pasta" },
  16: { word: "Sonkor",  meaning: "sugar" },
  17: { word: "Cusbo",   meaning: "salt" },
  18: { word: "Ukun",    meaning: "egg" },
  19: { word: "Albaab",  meaning: "door" },
  20: { word: "Daaqad",  meaning: "window" },
};

// Slot order follows the draft list (1–50). Text comes only from STARTER_TEXT above.
export const STARTER_SLOTS = [
  // family (1–8)
  "mother", "father", "grandmother", "grandfather", "sibling", "uncle", "aunt", "child",
  // food & drink (9–18)
  "water", "milk", "tea", "coffee", "bread", "rice", "pasta", "sugar", "salt", "egg",
  // home (19–28)
  "door", "window", "chair", "table", "bed", "cup", "plate", "spoon", "key", "book",
  // body (29–36)
  "head", "eye", "ear", "nose", "mouth", "hand", "leg", "finger",
  // animals (37–43)
  "cat", "dog", "camel", "goat", "cow", "bird", "fish",
  // greetings & feelings (44–50)
  "hello", "good_morning", "good_night", "goodbye", "thank_you", "fine", "love",
].map((icon, i) => ({ slot: i + 1, icon }));

// R2 Game Kit: the phrases the kids' games speak. The cue is English guidance for the teacher;
// the teacher says it in their own language. Kids' games use ONLY these real recordings.
export const GAME_KIT = [
  { key: "child_name",   icon: "child_name",   kind: "gamekit", cue: "The child's name",         hint: "Say it the way you call them." },
  { key: "greeting",     icon: "greeting",     kind: "gamekit", cue: "Hello!",                   hint: "Your warm greeting when they open the app." },
  { key: "where_is",     icon: "where_is",     kind: "gamekit", cue: "Where is the…?",           hint: "Stop after “the” — the game adds the word." },
  { key: "yes",          icon: "yes",          kind: "praise",  cue: "Yes!",                     hint: "Happy and proud." },
  { key: "praise",       icon: "praise",       kind: "praise",  cue: "Well done!",               hint: "Your favourite praise." },
  { key: "try_again",    icon: "try_again",    kind: "gamekit", cue: "Try again",                hint: "Gentle and warm — never a scold." },
  { key: "bye_tomorrow", icon: "bye_tomorrow", kind: "gamekit", cue: "Bye, see you tomorrow",    hint: "How you say goodbye." },
  { key: "goodnight",    icon: "goodnight",    kind: "bedtime", cue: "Goodnight",                hint: "Soft and slow." },
];
