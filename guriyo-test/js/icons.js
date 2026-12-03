// Built-in picture set. Every picture is inline SVG (viewBox 0 0 100 100): no image files,
// tiny on the wire, crisp on any screen. Ids are English so no Somali text enters the build
// through the icon set. The first 10 drawings are ported from the prototypes.

const SKIN = "#c98d5e", SKIN2 = "#a8714a", HAIR = "#2b2b2b", GREY = "#b9b4aa";
const INK = "#1d2b26", GOLD = "#E9B44C", TEAL = "#0E7C66", DEEP = "#0A5C4C", BLUE = "#3E92CC", RED = "#d43a2f", WOOD = "#a9743f", WOOD2 = "#8a5a2e";

function person(o = {}) {
  const skin = o.skin || SKIN;
  let s = "";
  if (o.scarf) {
    s += `<path d="M18 100 q4 -34 32 -36 q28 2 32 36 z" fill="${o.scarf}"/>`;
    s += `<ellipse cx="50" cy="42" rx="23" ry="26" fill="${o.scarf}"/>`;
    s += `<circle cx="50" cy="44" r="14" fill="${skin}"/>`;
  } else {
    s += `<path d="M20 100 q6 -28 30 -28 q24 0 30 28 z" fill="${o.shirt || TEAL}"/>`;
    s += `<circle cx="50" cy="40" r="18" fill="${skin}"/>`;
    if (o.hair !== "none") s += `<path d="M32 38 a18 18 0 0 1 36 0 q-4 -10 -18 -11 q-14 1 -18 11 z" fill="${o.hair || HAIR}"/>`;
    if (o.cap) s += `<path d="M33 32 a17 11 0 0 1 34 0 z" fill="#ffffff" stroke="#cbbfa4" stroke-width="2"/>`;
  }
  const ey = o.scarf ? 42 : 38;
  s += `<circle cx="44" cy="${ey}" r="2.4" fill="${INK}"/><circle cx="56" cy="${ey}" r="2.4" fill="${INK}"/>`;
  if (o.glasses) s += `<g fill="none" stroke="${INK}" stroke-width="1.6"><circle cx="44" cy="${ey}" r="5"/><circle cx="56" cy="${ey}" r="5"/><path d="M49 ${ey} h2"/></g>`;
  if (o.beard) s += `<path d="M36 44 q14 18 28 0 q-2 12 -14 14 q-12 -2 -14 -14 z" fill="${o.beard}"/>`;
  s += `<path d="M44 ${ey + 9} q6 5 12 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (o.cane) s += `<path d="M84 62 v36 M84 62 q0 -6 -6 -6" stroke="${WOOD2}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (o.scale) s = `<g transform="translate(${o.dx || 0} 0) translate(50 100) scale(${o.scale}) translate(-50 -100)">${s}</g>`;
  return s;
}

// Face with one part ringed in gold, for the body words.
function face(part) {
  let s = `<circle cx="16" cy="52" r="7" fill="${SKIN2}"/><circle cx="84" cy="52" r="7" fill="${SKIN2}"/>`;
  s += `<circle cx="50" cy="52" r="34" fill="${SKIN}"/>`;
  s += `<path d="M17 46 a33 33 0 0 1 66 0 q-8 -22 -33 -24 q-25 2 -33 24 z" fill="${HAIR}"/>`;
  s += `<circle cx="38" cy="50" r="4" fill="${INK}"/><circle cx="62" cy="50" r="4" fill="${INK}"/>`;
  s += `<path d="M50 54 l-5 12 h9" stroke="${SKIN2}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M39 73 q11 8 22 0" stroke="${RED}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const ring = { head: [50, 50, 44], eye: [38, 50, 10], ear: [84, 52, 12], nose: [49, 61, 10], mouth: [50, 74, 13] }[part];
  if (ring) s += `<circle cx="${ring[0]}" cy="${ring[1]}" r="${ring[2]}" fill="none" stroke="${GOLD}" stroke-width="5"/>`;
  return s;
}

function hand(ringFinger) {
  let s = `<rect x="30" y="46" width="40" height="40" rx="15" fill="${SKIN}"/>`;
  [31, 41, 51, 61].forEach((x, i) => { s += `<rect x="${x}" y="${i === 1 || i === 2 ? 14 : 20}" width="9" height="40" rx="4.5" fill="${SKIN}"/>`; });
  s += `<rect x="16" y="50" width="9" height="28" rx="4.5" fill="${SKIN}" transform="rotate(-40 20 64)"/>`;
  if (ringFinger) s += `<rect x="38" y="9" width="15" height="34" rx="7.5" fill="none" stroke="${GOLD}" stroke-width="4"/>`;
  return s;
}
function wave(x, y) {
  return `<path d="M${x} ${y} q-6 8 0 16 M${x - 7} ${y - 4} q-8 12 0 24" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
function steam(xs, y) {
  return xs.map(x => `<path d="M${x} ${y} q4 -8 0 -14" stroke="#9db8ad" stroke-width="4" fill="none" stroke-linecap="round"/>`).join("");
}
const MOON = `<circle cx="50" cy="50" r="46" fill="${DEEP}"/><path d="M60 22 a28 28 0 1 0 18 46 a22 22 0 1 1 -18 -46 z" fill="#ffe9a8"/><path d="M28 30 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1 z M74 74 l1.5 3.5 3.5 .5 -3 2 1 3.5 -3 -2 -3 2 1 -3.5 -3 -2 3.5 -.5 z" fill="#ffe9a8"/>`;
const HEART = `<path d="M50 86 C20 64 12 48 12 34 a18 18 0 0 1 38 -6 a18 18 0 0 1 38 6 c0 14 -8 30 -38 52 z" fill="${RED}"/>`;

export const ICONS = {
  /* family */
  mother: person({ scarf: "#7a4fa0" }),
  father: person({ shirt: TEAL }),
  grandmother: person({ scarf: GOLD, glasses: true }),
  grandfather: person({ hair: GREY, beard: GREY, cap: true, shirt: "#5c6b64", cane: true }),
  sibling: person({ scale: 0.72, dx: -18, shirt: BLUE }) + person({ scale: 0.62, dx: 20, scarf: "#e07a5f" }),
  uncle: person({ shirt: BLUE, beard: HAIR }),
  aunt: person({ scarf: RED }),
  child: person({ scale: 0.8, shirt: GOLD }),

  /* food & drink */
  water: `<path d="M50 6 C50 6 22 40 22 58 a28 28 0 0 0 56 0 C78 40 50 6 50 6z" fill="${BLUE}"/>`,
  milk: `<rect x="38" y="26" width="24" height="12" rx="3" fill="#8a7c5f"/><path d="M34 38 h32 l4 50 a6 6 0 0 1 -6 6 H36 a6 6 0 0 1 -6 -6 z" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><rect x="30" y="52" width="40" height="10" fill="${BLUE}"/>`,
  tea: `<path d="M22 44 h52 l-4 34 a8 8 0 0 1 -8 7 H34 a8 8 0 0 1 -8 -7 z" fill="${RED}"/><path d="M74 50 q14 2 11 13 q-2 10 -14 9" fill="none" stroke="${RED}" stroke-width="6"/>` + steam([36, 50, 64], 32),
  coffee: `<path d="M24 42 h46 l-4 38 a8 8 0 0 1 -8 7 H36 a8 8 0 0 1 -8 -7 z" fill="#6b4226"/><path d="M70 50 q14 2 11 13 q-2 10 -14 9" fill="none" stroke="#6b4226" stroke-width="6"/><ellipse cx="47" cy="44" rx="21" ry="4" fill="#3b2314"/>` + steam([40, 54], 32),
  bread: `<ellipse cx="50" cy="58" rx="36" ry="24" fill="#d9a05b"/><path d="M34 48 q6 6 12 0 M50 44 q6 6 12 0 M64 48 q6 6 12 0" stroke="#b57e3a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  rice: `<path d="M26 50 q24 -26 48 0 z" fill="#ffffff" stroke="#e7ddc9" stroke-width="2"/><path d="M14 50 h72 q-4 34 -36 36 q-32 -2 -36 -36 z" fill="${TEAL}"/><g fill="#e7ddc9"><ellipse cx="40" cy="42" rx="3" ry="1.5"/><ellipse cx="52" cy="36" rx="3" ry="1.5"/><ellipse cx="60" cy="44" rx="3" ry="1.5"/><ellipse cx="47" cy="46" rx="3" ry="1.5"/></g>`,
  pasta: `<ellipse cx="50" cy="60" rx="42" ry="20" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><path d="M24 58 q8 -10 16 0 t16 0 t16 0 M30 64 q8 -10 16 0 t16 0 M32 52 q8 -8 16 0 t16 0" stroke="${GOLD}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="56" cy="56" r="5" fill="${RED}"/>`,
  sugar: `<rect x="22" y="34" width="24" height="24" rx="4" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><rect x="52" y="34" width="24" height="24" rx="4" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><rect x="37" y="58" width="24" height="24" rx="4" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/>`,
  salt: `<path d="M34 36 a16 14 0 0 1 32 0 z" fill="#9db8ad"/><rect x="32" y="36" width="36" height="52" rx="8" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><g fill="${INK}"><circle cx="44" cy="28" r="2"/><circle cx="50" cy="25" r="2"/><circle cx="56" cy="28" r="2"/></g><rect x="32" y="56" width="36" height="10" fill="${BLUE}"/>`,
  egg: `<ellipse cx="50" cy="54" rx="26" ry="34" fill="#fffaf0" stroke="#e7ddc9" stroke-width="3"/><ellipse cx="42" cy="42" rx="5" ry="8" fill="#ffffff"/>`,

  /* home */
  door: `<rect x="28" y="10" width="44" height="82" rx="4" fill="${WOOD}"/><rect x="35" y="18" width="30" height="28" fill="${WOOD2}"/><rect x="35" y="54" width="30" height="30" fill="${WOOD2}"/><circle cx="64" cy="52" r="3.6" fill="${GOLD}"/>`,
  window: `<rect x="18" y="16" width="64" height="66" rx="4" fill="#bfe0f2" stroke="${WOOD}" stroke-width="6"/><path d="M50 16 v66 M18 49 h64" stroke="${WOOD}" stroke-width="5"/><circle cx="34" cy="32" r="7" fill="${GOLD}"/><rect x="12" y="80" width="76" height="8" rx="3" fill="${WOOD2}"/>`,
  chair: `<rect x="30" y="12" width="10" height="44" fill="${WOOD}"/><rect x="60" y="12" width="10" height="44" fill="${WOOD}"/><rect x="30" y="30" width="40" height="8" fill="${WOOD2}"/><rect x="26" y="56" width="48" height="10" rx="3" fill="${WOOD}"/><rect x="30" y="66" width="8" height="26" fill="${WOOD2}"/><rect x="62" y="66" width="8" height="26" fill="${WOOD2}"/>`,
  table: `<rect x="10" y="34" width="80" height="10" rx="3" fill="${WOOD}"/><rect x="16" y="44" width="8" height="44" fill="${WOOD2}"/><rect x="76" y="44" width="8" height="44" fill="${WOOD2}"/><rect x="20" y="44" width="60" height="6" fill="${WOOD2}"/>`,
  bed: `<rect x="10" y="30" width="10" height="58" rx="3" fill="${WOOD}"/><rect x="80" y="52" width="10" height="36" rx="3" fill="${WOOD}"/><rect x="18" y="54" width="66" height="18" rx="4" fill="#ffffff" stroke="#cbbfa4" stroke-width="2"/><rect x="22" y="44" width="20" height="12" rx="5" fill="#ffffff" stroke="#cbbfa4" stroke-width="2"/><rect x="40" y="48" width="44" height="24" rx="5" fill="${TEAL}"/>`,
  cup: `<path d="M24 30 h48 l-5 56 a8 8 0 0 1 -8 7 H37 a8 8 0 0 1 -8 -7 z" fill="${GOLD}"/><path d="M72 40 q16 4 12 18 q-3 12 -17 11" fill="none" stroke="${GOLD}" stroke-width="7"/>`,
  plate: `<circle cx="50" cy="52" r="38" fill="#ffffff" stroke="#cbbfa4" stroke-width="3"/><circle cx="50" cy="52" r="24" fill="none" stroke="#e7ddc9" stroke-width="3"/>`,
  spoon: `<g transform="rotate(-35 50 50)"><ellipse cx="50" cy="26" rx="14" ry="18" fill="#c7ccd1" stroke="#9aa1a8" stroke-width="2"/><rect x="46" y="42" width="8" height="50" rx="4" fill="#9aa1a8"/></g>`,
  key: `<circle cx="30" cy="40" r="16" fill="none" stroke="${GOLD}" stroke-width="8"/><path d="M44 48 L84 72" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/><path d="M70 64 l-6 10 M78 69 l-6 10" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>`,
  book: `<path d="M50 26 C40 16 26 14 18 16 v62 c8 -2 22 0 32 10 c10 -10 24 -12 32 -10 V16 c-8 -2 -22 0 -32 10z" fill="${TEAL}"/><path d="M50 26 v62" stroke="${DEEP}" stroke-width="4"/>`,
  pen: `<path d="M66 8 L84 26 L44 66 L24 72 L30 52 z" fill="${BLUE}"/><path d="M60 14 L78 32" stroke="#2b6ea3" stroke-width="4"/><path d="M24 72 L22 84 L34 82" fill="${GOLD}"/>`,

  /* body */
  head: face("head"),
  eye: face("eye"),
  ear: face("ear"),
  nose: face("nose"),
  mouth: face("mouth"),
  hand: hand(false),
  leg: `<path d="M38 8 h22 l-2 44 l4 30 h18 a6 6 0 0 1 0 12 H40 l-2 -42 z" fill="${SKIN}"/><rect x="36" y="8" width="26" height="22" rx="4" fill="${BLUE}"/>`,
  finger: hand(true),

  /* animals */
  cat: `<path d="M72 78 q20 -4 14 -26" stroke="#e08a3c" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="54" cy="72" rx="24" ry="18" fill="#e08a3c"/><circle cx="40" cy="44" r="18" fill="#e08a3c"/><path d="M25 36 l2 -18 12 10 z M55 36 l-2 -18 -12 10 z" fill="#e08a3c"/><circle cx="34" cy="42" r="2.6" fill="${INK}"/><circle cx="46" cy="42" r="2.6" fill="${INK}"/><path d="M38 49 l2 2 2 -2" stroke="${INK}" stroke-width="2" fill="none"/><path d="M28 50 h-10 M28 53 l-9 4 M52 50 h10 M52 53 l9 4" stroke="${INK}" stroke-width="1.5"/>`,
  dog: `<ellipse cx="56" cy="70" rx="26" ry="16" fill="#b5835a"/><rect x="36" y="78" width="8" height="16" rx="3" fill="#b5835a"/><rect x="68" y="78" width="8" height="16" rx="3" fill="#b5835a"/><path d="M80 64 q14 -10 8 -22" stroke="#b5835a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="36" cy="44" r="18" fill="#b5835a"/><ellipse cx="22" cy="44" rx="7" ry="14" fill="#7a5236"/><ellipse cx="50" cy="44" rx="7" ry="14" fill="#7a5236"/><circle cx="31" cy="42" r="2.6" fill="${INK}"/><circle cx="41" cy="42" r="2.6" fill="${INK}"/><ellipse cx="36" cy="52" rx="5" ry="3.5" fill="${INK}"/>`,
  camel: `<path d="M20 60 q4 -30 22 -22 q8 -14 18 0 q16 -8 20 22 z" fill="#d9a05b"/><path d="M76 58 q8 -8 6 -26 h8 q4 4 0 8 q-2 16 -8 26 z" fill="#d9a05b"/><g fill="#b57e3a"><rect x="26" y="58" width="7" height="34" rx="3"/><rect x="38" y="58" width="7" height="34" rx="3"/><rect x="60" y="58" width="7" height="34" rx="3"/><rect x="70" y="58" width="7" height="34" rx="3"/></g><circle cx="86" cy="36" r="1.8" fill="${INK}"/>`,
  goat: `<rect x="24" y="48" width="48" height="26" rx="12" fill="#e9e4da" stroke="#b9b4aa" stroke-width="2"/><g fill="#b9b4aa"><rect x="28" y="70" width="6" height="22" rx="3"/><rect x="62" y="70" width="6" height="22" rx="3"/></g><ellipse cx="76" cy="40" rx="11" ry="13" fill="#e9e4da" stroke="#b9b4aa" stroke-width="2"/><path d="M70 30 q-6 -14 -16 -14 M80 30 q2 -14 -6 -18" stroke="#8a7c5f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M74 52 l2 10 4 -9" fill="#b9b4aa"/><circle cx="79" cy="38" r="2" fill="${INK}"/>`,
  cow: `<rect x="18" y="42" width="56" height="32" rx="12" fill="#ffffff" stroke="#b9b4aa" stroke-width="2"/><ellipse cx="34" cy="52" rx="8" ry="6" fill="${INK}"/><ellipse cx="58" cy="62" rx="7" ry="5" fill="${INK}"/><g fill="#b9b4aa"><rect x="24" y="70" width="7" height="22" rx="3"/><rect x="60" y="70" width="7" height="22" rx="3"/></g><ellipse cx="80" cy="44" rx="12" ry="14" fill="#ffffff" stroke="#b9b4aa" stroke-width="2"/><ellipse cx="82" cy="54" rx="9" ry="6" fill="#f2b8a8"/><path d="M72 32 q-4 -8 2 -12 M88 32 q4 -8 -2 -12" stroke="#8a7c5f" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="78" cy="42" r="2" fill="${INK}"/><circle cx="86" cy="42" r="2" fill="${INK}"/>`,
  bird: `<ellipse cx="48" cy="56" rx="28" ry="22" fill="${BLUE}"/><circle cx="68" cy="40" r="14" fill="${BLUE}"/><path d="M80 38 l12 4 -12 4 z" fill="${GOLD}"/><circle cx="70" cy="37" r="2.6" fill="${INK}"/><path d="M28 50 q18 -6 28 10 q-18 8 -28 -10 z" fill="#2b6ea3"/><path d="M42 78 v12 M54 78 v12" stroke="${GOLD}" stroke-width="3"/>`,
  fish: `<path d="M18 50 l-12 -16 v32 z" fill="#e07a5f"/><ellipse cx="50" cy="50" rx="34" ry="22" fill="#e07a5f"/><circle cx="68" cy="45" r="4" fill="#ffffff"/><circle cx="69" cy="45" r="2" fill="${INK}"/><path d="M40 36 q8 14 0 28" stroke="#c2563c" stroke-width="3" fill="none"/>`,

  /* greetings & feelings */
  hello: `<path d="M10 14 h80 a6 6 0 0 1 6 6 v48 a6 6 0 0 1 -6 6 H40 l-16 16 v-16 H10 a6 6 0 0 1 -6 -6 V20 a6 6 0 0 1 6 -6 z" fill="#ffffff" stroke="${TEAL}" stroke-width="4"/><g transform="translate(22 12) scale(.58)">${hand(false)}</g>` + wave(30, 34),
  good_morning: `<circle cx="50" cy="66" r="24" fill="${GOLD}"/><g stroke="${GOLD}" stroke-width="5" stroke-linecap="round"><path d="M50 30 v-14 M24 42 l-9 -9 M76 42 l9 -9 M14 66 h-10 M86 66 h10"/></g><rect x="0" y="66" width="100" height="34" fill="#9bd1a3"/>`,
  good_night: MOON,
  goodbye: `<rect x="50" y="10" width="40" height="82" rx="3" fill="${WOOD2}"/><path d="M50 10 l26 8 v82 l-26 -8 z" fill="${WOOD}"/><g transform="translate(-2 20) scale(.55)">${hand(false)}</g>` + wave(14, 30),
  thank_you: `<g transform="translate(25 6) scale(.5)">${HEART}</g><path d="M12 70 q20 -6 38 6 q18 -12 38 -6 l-6 20 H18 z" fill="${SKIN}"/>`,
  fine: `<circle cx="50" cy="50" r="42" fill="${GOLD}"/><circle cx="36" cy="40" r="5" fill="${INK}"/><circle cx="64" cy="40" r="5" fill="${INK}"/><path d="M30 58 q20 20 40 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  love: HEART,

  /* game kit */
  child_name: person({ scale: 0.75, shirt: GOLD }) + `<path d="M64 6 h30 v20 h-18 l-8 8 v-8 h-4 z" fill="#ffffff" stroke="${TEAL}" stroke-width="3"/><path d="M79 10 l2 4 4 .5 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -.5 z" fill="${GOLD}"/>`,
  where_is: `<circle cx="42" cy="42" r="26" fill="#bfe0f2" stroke="${DEEP}" stroke-width="8"/><path d="M62 62 l24 24" stroke="${DEEP}" stroke-width="12" stroke-linecap="round"/><path d="M34 34 q0 -10 9 -10 q9 0 9 9 q0 6 -9 9 v5" stroke="${DEEP}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="43" cy="57" r="3" fill="${DEEP}"/>`,
  yes: `<circle cx="50" cy="50" r="42" fill="${TEAL}"/><path d="M28 52 l14 14 l30 -30" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  try_again: `<path d="M74 36 a28 28 0 1 0 4 26" stroke="${GOLD}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M80 14 v26 h-26 z" fill="${GOLD}"/>`,
  bye_tomorrow: `<circle cx="72" cy="30" r="14" fill="${GOLD}"/><g stroke="${GOLD}" stroke-width="4" stroke-linecap="round"><path d="M72 8 v-4 M92 30 h4 M86 14 l3 -3 M86 46 l3 3"/></g><g transform="translate(6 30) scale(.6)">${hand(false)}</g>` + wave(14, 46),
  greeting: `<path d="M10 14 h80 a6 6 0 0 1 6 6 v48 a6 6 0 0 1 -6 6 H40 l-16 16 v-16 H10 a6 6 0 0 1 -6 -6 V20 a6 6 0 0 1 6 -6 z" fill="#ffffff" stroke="${TEAL}" stroke-width="4"/><g transform="translate(22 12) scale(.58)">${hand(false)}</g>` + wave(30, 34),
  praise: `<path d="M50 6 l12 26 28 3 -21 19 6 28 -25 -14 -25 14 6 -28 -21 -19 28 -3 z" fill="${GOLD}"/><path d="M84 66 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z M16 70 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="${TEAL}"/>`,
  goodnight: MOON,

  /* child-end controls (picture-only buttons) */
  home: `<path d="M50 14 L88 46 H78 V86 H22 V46 H12 Z" fill="${TEAL}"/><rect x="42" y="60" width="16" height="26" rx="3" fill="${GOLD}"/>`,
  music: `<path d="M38 22 L78 14 V64" stroke="${DEEP}" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M38 22 V72" stroke="${DEEP}" stroke-width="7"/><ellipse cx="28" cy="74" rx="12" ry="9" fill="${DEEP}"/><ellipse cx="68" cy="66" rx="12" ry="9" fill="${DEEP}"/>`,
  again: `<path d="M74 36 a28 28 0 1 0 4 26" stroke="${TEAL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M80 14 v26 h-26 z" fill="${TEAL}"/>`,
  sleep: `<circle cx="50" cy="50" r="46" fill="#1b3a32"/><path d="M60 22 a28 28 0 1 0 18 46 a22 22 0 1 1 -18 -46 z" fill="#ffe9a8"/><g fill="#ffe9a8"><circle cx="24" cy="30" r="2.5"/><circle cx="32" cy="72" r="2"/><circle cx="80" cy="78" r="2.5"/></g>`,

  /* fallbacks */
  custom: `<circle cx="50" cy="50" r="44" fill="${GOLD}"/><path d="M50 22 l8 18 20 2 -15 13 6 19 -19 -11 -19 11 6 -19 -15 -13 20 -2z" fill="#fff"/>`,
  teacher: person({ shirt: TEAL }),
};

export function iconSvg(id, cls = "") {
  const body = ICONS[id] || ICONS.custom;
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
}
