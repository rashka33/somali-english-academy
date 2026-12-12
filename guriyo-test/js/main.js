// Hash router. The last screen is remembered, so reopening the app returns where you left off;
// the recorder itself then opens at the first unfinished card.

import { requestPersistence } from "./db.js";
import * as home from "./screens/home.js";
import * as create from "./screens/create.js";
import * as packview from "./screens/packview.js";
import * as recorder from "./screens/recorder.js";
import * as play from "./screens/play.js";

const LAST_KEY = "guriyo.lastRoute";
const routes = [
  [/^#\/$/, home, () => ({})],
  [/^#\/new\/([\w]+)$/, create, m => ({ fromPack: m[1] })],
  [/^#\/new$/, create, () => ({})],
  [/^#\/pack\/([\w]+)$/, packview, m => ({ packId: m[1] })],
  [/^#\/rec\/([\w]+)\/([\w]+)$/, recorder, m => ({ packId: m[1], teacherId: m[2] })],
  // Child end. Step 3 turns #/play/<pack> into the PLAY link.
  [/^#\/play\/([\w]+)$/, play, m => ({ packId: m[1] })],
  [/^#\/play\/([\w]+)\/bed$/, play, m => ({ packId: m[1], mode: "bed" })],
  [/^#\/play\/([\w]+)\/(t_[\w]+)$/, play, m => ({ packId: m[1], teacherId: m[2] })],
  [/^#\/play\/([\w]+)\/(t_[\w]+)\/(find|bed)$/, play, m => ({ packId: m[1], teacherId: m[2], mode: m[3] })],
];

const root = document.getElementById("app");
let cleanup = null;
let renderSeq = 0;

async function route() {
  const hash = location.hash || "#/";
  const match = routes.map(([re, screen, params]) => [hash.match(re), screen, params]).find(([m]) => m);
  if (!match) { location.replace("#/"); return; }
  const [m, screen, params] = match;

  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const mine = ++renderSeq;
  root.replaceChildren();
  window.scrollTo(0, 0);
  try { localStorage.setItem(LAST_KEY, hash); } catch (e) { /* private mode */ }

  try {
    const c = await screen.render(root, params(m));
    if (mine === renderSeq) cleanup = c || null; else if (c) c();
  } catch (e) {
    console.error(e);
    root.textContent = "Something went wrong. Please reload.";
  }
}

window.addEventListener("hashchange", route);

if (!location.hash || location.hash === "#") {
  let last = null;
  try { last = localStorage.getItem(LAST_KEY); } catch (e) { /* private mode */ }
  if (last && last !== "#/") history.replaceState(null, "", last);
}
requestPersistence();
route();
