// Kleine Helfer für sicheres HTML
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("de-DE") : "–";
