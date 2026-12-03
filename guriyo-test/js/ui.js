// Tiny DOM helpers. No framework: the whole app must load fast on a cheap phone over 3G.

export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? "" : v);
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function go(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = hash;
}

// Picks one image from the gallery or camera. Resolves the File, or null if cancelled.
export function pickImage() {
  return new Promise(resolve => {
    const input = h("input", { type: "file", accept: "image/*", style: { display: "none" } });
    input.addEventListener("change", () => { resolve(input.files[0] || null); input.remove(); });
    document.body.append(input);
    input.click();
  });
}

let toastTimer = null;
export function toast(text) {
  let t = document.getElementById("toast");
  if (!t) { t = h("div", { id: "toast", role: "status" }); document.body.append(t); }
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

export function hearts(container, n = 14) {
  for (let i = 0; i < n; i++) {
    const s = h("span", { class: "heart-fly" }, "❤");
    s.style.left = Math.random() * 90 + 5 + "%";
    s.style.animationDelay = Math.random() * 0.8 + "s";
    s.style.fontSize = 20 + Math.random() * 22 + "px";
    container.append(s);
    setTimeout(() => s.remove(), 3200);
  }
}
