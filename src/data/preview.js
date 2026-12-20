export const colors = Object.freeze({
  emerald: "#059669",
  teal: "#0f766e",
  blue: "#0284c7",
  purple: "#9333ea",
  indigo: "#4f46e5",
  rose: "#e11d48",
  amber: "#d97706",
  pink: "#db2777",
  orange: "#ea580c",
  slate: "#64748b",
});
export const categories = Object.freeze(
  [
    ["food", "emerald", "utensils"],
    ["transport", "blue", "car"],
    ["shopping", "purple", "bag"],
    ["bills", "amber", "receipt"],
    ["health", "rose", "heart"],
    ["education", "indigo", "cap"],
    ["entertainment", "pink", "game"],
    ["other", "slate", "dots"],
  ].map(([id, color, icon]) =>
    Object.freeze({ id, color, icon, isDefault: true }),
  ),
);
export const methods = ["cash", "card", "bank-transfer", "other"];
export function calendar(d = new Date()) {
  return [
    String(d.getFullYear()).padStart(4, "0"),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(date, days) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + days);
  return calendar(d);
}
