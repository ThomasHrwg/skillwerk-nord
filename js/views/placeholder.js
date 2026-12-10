import { esc } from "./util.js";

export function renderPlaceholder(el, { titel, schritt, text }) {
  el.innerHTML = `
    <h1>${esc(titel)}</h1>
    <div class="placeholder-step section">
      <strong>Kommt in Schritt ${schritt}</strong>
      <p>${esc(text)}</p>
    </div>`;
}
