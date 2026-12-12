// On-device storage (IndexedDB). No server in Step 1.
// Stores: packs (metadata), items (one row per card, per teacher), blobs (audio + photos).
// Blobs are kept as ArrayBuffer + type, which older Android/iOS IndexedDB handle more reliably than Blob.

const DB_NAME = "guriyo";
const DB_VERSION = 1;

let dbPromise = null;
function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("packs")) db.createObjectStore("packs", { keyPath: "id" });
      if (!db.objectStoreNames.contains("items")) {
        const items = db.createObjectStore("items", { keyPath: "id" });
        items.createIndex("packId", "packId");
      }
      if (!db.objectStoreNames.contains("blobs")) db.createObjectStore("blobs");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function done(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
function result(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function newId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return prefix + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

// Ask the browser not to evict our data under storage pressure.
export async function requestPersistence() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); }
  catch (e) { /* not supported */ }
  return false;
}

/* ---- packs ---- */
export async function listPacks() {
  const db = await open();
  const packs = await result(db.transaction("packs").objectStore("packs").getAll());
  return packs.sort((a, b) => b.created - a.created);
}
// Only packs added from this faces home belong to the same child.
export const FACE_LIMIT = 6;
export async function facePacks(pack) {
  const home = pack.homeId || pack.id;
  return (await listPacks()).reverse().filter(p => (p.homeId || p.id) === home);
}

export async function getPack(id) {
  const db = await open();
  return result(db.transaction("packs").objectStore("packs").get(id));
}
export async function putPack(pack) {
  const db = await open();
  const tx = db.transaction("packs", "readwrite");
  tx.objectStore("packs").put(pack);
  return done(tx);
}

// Saves a new pack and all its items in one transaction, so a half-made pack never exists.
export async function createPack(pack, items) {
  const db = await open();
  const tx = db.transaction(["packs", "items"], "readwrite");
  tx.objectStore("packs").put(pack);
  const store = tx.objectStore("items");
  for (const it of items) store.put(it);
  return done(tx);
}

/* ---- items ---- */
export async function listItems(packId) {
  const db = await open();
  const idx = db.transaction("items").objectStore("items").index("packId");
  return result(idx.getAll(packId));
}
export async function putItem(item) {
  const db = await open();
  const tx = db.transaction("items", "readwrite");
  tx.objectStore("items").put(item);
  return done(tx);
}

/* ---- blobs ---- */
export async function putBlob(id, blob) {
  const data = await blob.arrayBuffer();
  const db = await open();
  const tx = db.transaction("blobs", "readwrite");
  tx.objectStore("blobs").put({ type: blob.type, data }, id);
  return done(tx);
}
export async function getBlob(id) {
  if (!id) return null;
  const db = await open();
  const rec = await result(db.transaction("blobs").objectStore("blobs").get(id));
  return rec ? new Blob([rec.data], { type: rec.type }) : null;
}

// Saves a clip and marks its item recorded in one transaction: an item is never "recorded" without audio.
export async function saveClip(item, blob, ms) {
  const data = await blob.arrayBuffer();
  const clipId = "clip_" + item.id;
  const db = await open();
  const tx = db.transaction(["blobs", "items"], "readwrite");
  tx.objectStore("blobs").put({ type: blob.type, data }, clipId);
  const updated = { ...item, clipId, clipMs: ms, recordedAt: Date.now() };
  tx.objectStore("items").put(updated);
  await done(tx);
  return updated;
}
