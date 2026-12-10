// Eigene Hinweis- und Bestätigungsdialoge (alert/confirm sind auf claude.ai blockiert).

let toastEl;
export function toast(text, ms = 3500) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast"; toastEl.setAttribute("role", "status");
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove("show"), ms);
}

// Bestätigung: liefert ein Promise<boolean>
export function ask(text, { ok = "Ja", cancel = "Abbrechen", danger = false } = {}) {
  return new Promise((resolve) => {
    const back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
      <p></p>
      <div class="modal-actions">
        <button class="btn secondary" data-a="no"></button>
        <button class="btn ${danger ? "danger" : ""}" data-a="yes"></button>
      </div></div>`;
    back.querySelector("p").textContent = text;
    back.querySelector('[data-a="no"]').textContent = cancel;
    back.querySelector('[data-a="yes"]').textContent = ok;
    const done = (v) => { back.remove(); document.removeEventListener("keydown", key); resolve(v); };
    const key = (e) => { if (e.key === "Escape") done(false); if (e.key === "Enter") done(true); };
    back.addEventListener("click", (e) => {
      if (e.target === back) done(false);
      const a = e.target.closest("[data-a]"); if (a) done(a.dataset.a === "yes");
    });
    document.addEventListener("keydown", key);
    document.body.appendChild(back);
    back.querySelector('[data-a="yes"]').focus();
  });
}
